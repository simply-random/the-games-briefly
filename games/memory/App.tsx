import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  closeMismatched,
  createMemoryState,
  flipCard,
  type MemoryMode,
  type MemoryState,
} from './engine';

interface MemoryPrefs {
  mode: MemoryMode;
  flipDelayMs: 450 | 700 | 1050;
}

export function AppMemory() {
  const t = useT();
  const [prefs, setPrefs] = useState<MemoryPrefs>(() =>
    loadGamePrefs<MemoryPrefs>('memory', { mode: '4x4', flipDelayMs: 700 }),
  );
  const mode = prefs.mode;
  const saved = useSaved('memory');
  const [state, setState] = useState<MemoryState>(() => saved.get<MemoryState>('state', () => createMemoryState(prefs.mode)));
  const [elapsed, setElapsed] = useState(() => saved.get('sec', () => 0));
  const [best, setBest] = useState(() => loadGameStat('memory').bestScore ?? 0);

  const updatePrefs = (patch: Partial<MemoryPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('memory', next);
    if (patch.mode && patch.mode !== prefs.mode) {
      setState(createMemoryState(patch.mode));
      setElapsed(0);
    }
  };

  useEffect(() => {
    if (state.won || state.moves === 0) return;
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [state.won, state.moves]);

  useEffect(() => {
    if (state.openIndices.length !== 2) return;
    const id = window.setTimeout(() => {
      setState((curr) => closeMismatched(curr));
    }, prefs.flipDelayMs);
    return () => window.clearTimeout(id);
  }, [state.openIndices, prefs.flipDelayMs]);

  const restart = useCallback(
    (nextMode: MemoryMode = mode) => {
      if (nextMode !== mode) {
        const next = { ...prefs, mode: nextMode };
        setPrefs(next);
        saveGamePrefs('memory', next);
      }
      setState(createMemoryState(nextMode));
      setElapsed(0);
      sfx.tap();
    },
    [mode, prefs],
  );

  const handleFlip = (idx: number) => {
    setState((curr) => {
      const res = flipCard(curr, idx);
      if (res.result === 'none') return curr;
      if (res.result === 'open') {
        sfx.flip();
      } else if (res.result === 'match') {
        if (res.state.won) {
          sfx.win();
          vibrate([30, 40, 60]);
          const finalScore = res.state.score + Math.max(0, 300 - elapsed * 2);
          if (finalScore > best) {
            setBest(finalScore);
            recordHighScore('memory', finalScore);
          }
          recordGameResult('memory', { won: true, score: finalScore, timeSec: elapsed });
          return { ...res.state, score: finalScore };
        }
        sfx.merge();
        vibrate(14);
      } else if (res.result === 'mismatch') {
        sfx.tap();
      }
      return res.state;
    });
  };

  useSave('memory', state.moves > 0 && !state.won, { state, sec: elapsed });
  return (
    <GameShell
      title="Memory Match"
      accent="#ec4899"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Score', value: state.score.toLocaleString() },
        { label: 'Best', value: best.toLocaleString() },
        { label: 'Moves', value: state.moves },
        { label: 'Time', value: formatTime(elapsed) },
      ]}
      controls={
        <div className="seg-group" role="group" aria-label={t('ui.boardSize')}>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={mode === '4x4'}
            onClick={() => restart('4x4')}
          >
            4×4
          </button>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={mode === '6x4'}
            onClick={() => restart('6x4')}
          >
            6×4
          </button>
        </div>
      }
      onRestart={() => restart(mode)}
      settingsContent={
        <div className="setting-row">
          <span>{t('ui.speed')}</span>
          <div className="seg-group">
            {(
              [
                { v: 450, label: t('ui.fast') },
                { v: 700, label: t('ui.normal') },
                { v: 1050, label: t('ui.slow') },
              ] as const
            ).map((opt) => (
              <button
                key={opt.v}
                type="button"
                className="seg-btn"
                aria-pressed={prefs.flipDelayMs === opt.v}
                onClick={() => updatePrefs({ flipDelayMs: opt.v })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      }
      helpContent={
        <>
          <p>Flip two cards at a time to uncover matching pairs.</p>
          <ul>
            <li><strong>Combos:</strong> Consecutive matches multiply your points (100×, 200×, 300×...).</li>
            <li><strong>Speed bonus:</strong> Finish quickly for an extra completion bonus!</li>
          </ul>
        </>
      }
    >
      <div className="memory-board-wrap">
        <div className={`memory-grid ${mode === '4x4' ? 'm4x4' : 'm6x4'}`}>
          {state.cards.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              className={`memory-card${card.flipped ? ' flipped' : ''}${card.matched ? ' matched' : ''}`}
              style={{ '--card-color': card.color, color: card.color } as CSSProperties}
              onClick={() => handleFlip(idx)}
              aria-label={card.flipped || card.matched ? card.symbol : 'Hidden card'}
            >
              {card.flipped || card.matched ? card.symbol : <span className="memory-back-dot" />}
            </button>
          ))}
        </div>

        {state.won && (
          <div className="board-banner">
            <h2>{t('ui.youWin')}</h2>
            <p>
              {t('ui.finalScore', { score: state.score.toLocaleString() })} · {t('ui.movesCount', { moves: state.moves })} · {formatTime(elapsed)}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => restart(mode)}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
