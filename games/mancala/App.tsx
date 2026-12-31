import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyMancalaMove,
  chooseMancalaAI,
  createMancalaState,
  getScores,
  getValidPits,
  P1_STORE,
  P2_STORE,
  type MancalaDifficulty,
  type MancalaState,
  type StonesPerPit,
} from './engine';

interface MancalaPrefs {
  mode: 'ai' | 'pvp';
  difficulty: MancalaDifficulty;
  stonesPerPit: StonesPerPit;
}

const STONE_COLORS = ['#fbbf24', '#38bdf8', '#fb7185', '#34d399', '#c084fc', '#f97316'];

function StoneCluster({ count, maxVisible = 12 }: { count: number; maxVisible?: number }) {
  const shown = Math.min(count, maxVisible);
  return (
    <div className="man-stones" aria-hidden="true">
      {Array.from({ length: shown }, (_, i) => (
        <span
          key={i}
          className="man-stone"
          style={{ background: STONE_COLORS[i % STONE_COLORS.length] }}
        />
      ))}
    </div>
  );
}

export function AppMancala() {
  const t = useT();
  const [prefs, setPrefs] = useState<MancalaPrefs>(() =>
    loadGamePrefs<MancalaPrefs>('mancala', {
      mode: 'ai',
      difficulty: 'medium',
      stonesPerPit: 4,
    }),
  );
  const saved = useSaved('mancala');
  const [state, setState] = useState<MancalaState>(() => saved.get<MancalaState>('state', () =>
    createMancalaState(prefs.stonesPerPit)));
  const [history, setHistory] = useState<MancalaState[]>(() => saved.get<MancalaState[]>('history', () => []));

  const updatePrefs = (patch: Partial<MancalaPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('mancala', next);
    if (
      (patch.mode && patch.mode !== prefs.mode) ||
      (patch.stonesPerPit && patch.stonesPerPit !== prefs.stonesPerPit)
    ) {
      setState(createMancalaState(next.stonesPerPit));
      setHistory([]);
    }
  };

  const restart = useCallback(() => {
    setState(createMancalaState(prefs.stonesPerPit));
    setHistory([]);
    sfx.tap();
  }, [prefs.stonesPerPit]);

  const finishCheck = useCallback(
    (next: MancalaState) => {
      if (!next.over) return;
      const { p1, p2 } = getScores(next.pits);
      const won = prefs.mode === 'ai' ? p1 > p2 : p1 !== p2;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      recordGameResult('mancala', { won, score: p1 });
    },
    [prefs.mode],
  );

  const handlePitClick = (pitIndex: number) => {
    if (state.over) return;
    if (prefs.mode === 'ai' && state.turn === 2) return;
    const next = applyMancalaMove(state, pitIndex);
    if (next === state) return;
    setHistory((h) => [...h, state]);
    setState(next);
    if (next.capturedCount > 0) {
      sfx.clear();
      vibrate([15, 25, 25]);
    } else if (next.extraTurn) {
      sfx.merge();
      vibrate(14);
    } else {
      sfx.flip();
      vibrate(10);
    }
    finishCheck(next);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    if (prefs.mode === 'ai' && state.turn === 2 && !state.over) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    sfx.tap();
  };

  useEffect(() => {
    if (prefs.mode !== 'ai' || state.over || state.turn !== 2) return;
    const id = window.setTimeout(() => {
      const pit = chooseMancalaAI(state, prefs.difficulty);
      if (pit === null) return;
      setState((curr) => {
        if (curr.over || curr.turn !== 2) return curr;
        const next = applyMancalaMove(curr, pit);
        if (next.capturedCount > 0) sfx.clear();
        else if (next.extraTurn) sfx.merge();
        else sfx.flip();
        finishCheck(next);
        return next;
      });
    }, 440);
    return () => window.clearTimeout(id);
  }, [prefs.mode, prefs.difficulty, state, finishCheck]);

  const validSet = useMemo(() => {
    if (state.over || (prefs.mode === 'ai' && state.turn === 2)) return new Set<number>();
    return new Set(getValidPits(state));
  }, [state, prefs.mode]);

  const scores = getScores(state.pits);
  const bestWins = loadGameStat('mancala').wins;

  const winnerText =
    scores.p1 > scores.p2
      ? prefs.mode === 'ai'
        ? t('ui.youWin')
        : t('ui.winnerWins', { winner: t('ui.player1') })
      : scores.p2 > scores.p1
        ? prefs.mode === 'ai'
          ? t('ui.aiWins')
          : t('ui.winnerWins', { winner: t('ui.player2') })
        : t('ui.draw');

  const turnText = state.over
    ? `${winnerText} (${scores.p1}–${scores.p2})`
    : prefs.mode === 'ai'
      ? state.turn === 1
        ? t('ui.yourTurn')
        : t('ui.aiThinking')
      : state.turn === 1
        ? t('ui.turnOf', { player: t('ui.player1') })
        : t('ui.turnOf', { player: t('ui.player2') });

  // Top row displays P2 pits right-to-left: 12, 11, 10, 9, 8, 7
  const topPits = [12, 11, 10, 9, 8, 7];
  // Bottom row displays P1 pits left-to-right: 0, 1, 2, 3, 4, 5
  const bottomPits = [0, 1, 2, 3, 4, 5];

  useSave('mancala', state.lastPit !== null && !state.over, { state, history: history });
  return (
    <GameShell
      title="Mancala"
      accent="#d97706"
      iconUrl="./icon.svg"
      pills={[
        { label: prefs.mode === 'ai' ? 'You' : 'P1', value: scores.p1 },
        { label: prefs.mode === 'ai' ? 'AI' : 'P2', value: scores.p2 },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="man-controls">
          <button
            type="button"
            className="btn-secondary man-undo-btn"
            onClick={handleUndo}
            disabled={history.length === 0 || (prefs.mode === 'ai' && state.turn === 2 && !state.over)}
          >
            {t('ui.undo')}
          </button>
          <div className="seg-group" role="group" aria-label="Game mode">
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.mode === 'ai'}
              onClick={() => updatePrefs({ mode: 'ai' })}
            >
              {t('ui.vsAi')}
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.mode === 'pvp'}
              onClick={() => updatePrefs({ mode: 'pvp' })}
            >
              {t('ui.twoPlayers')}
            </button>
          </div>
        </div>
      }
      onRestart={restart}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.difficulty')}</span>
            <div className="seg-group">
              {(['easy', 'medium', 'hard'] as MancalaDifficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.difficulty === d}
                  onClick={() => updatePrefs({ difficulty: d })}
                >
                  {t(`ui.${d}`)}
                </button>
              ))}
            </div>
          </div>
          <div className="setting-row">
            <span>Stones per pit</span>
            <div className="seg-group">
              {([3, 4, 5] as StonesPerPit[]).map((n) => (
                <button
                  key={n}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.stonesPerPit === n}
                  onClick={() => updatePrefs({ stonesPerPit: n })}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      helpContent={
        <>
          <p>
            Pick up all stones from any pit on your side and sow them one-by-one counter-clockwise
            into each following pit and your own end store (skipping your opponent&apos;s store).
          </p>
          <ul>
            <li>
              <strong>Extra turn:</strong> If your last stone lands in your own store, take another
              turn immediately!
            </li>
            <li>
              <strong>Capture:</strong> If your last stone lands in an empty pit on your side and
              the opposite pit has stones, capture both into your store.
            </li>
            <li>
              <strong>End of game:</strong> When one side&apos;s 6 pits are empty, the other player
              sweeps their remaining stones into their store. Most stones wins!
            </li>
          </ul>
        </>
      }
    >
      <div className="man-status">
        <span>{turnText}</span>
        {state.notice && <span className="man-notice">{state.notice}</span>}
      </div>

      <div className="man-board-wrap">
        <div className="man-board">
          {/* Player 2 / AI Store (Left) */}
          <div
            className={`man-store p2${state.lastLanded === P2_STORE ? ' landed' : ''}${state.turn === 2 && !state.over ? ' active-side' : ''}`}
            aria-label={`${prefs.mode === 'ai' ? 'AI' : 'Player 2'} store: ${state.pits[P2_STORE]} stones`}
          >
            <span className="man-store-label">{prefs.mode === 'ai' ? t('ui.ai') : 'P2'}</span>
            <StoneCluster count={state.pits[P2_STORE]} maxVisible={18} />
            <span className="man-count">{state.pits[P2_STORE]}</span>
          </div>

          {/* Center Pits */}
          <div className="man-rows">
            <div className="man-row">
              {topPits.map((idx) => {
                const clickable = validSet.has(idx);
                const isLast = state.lastPit === idx;
                const isLanded = state.lastLanded === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`man-pit p2${clickable ? ' clickable' : ''}${isLast ? ' last-src' : ''}${isLanded ? ' landed' : ''}`}
                    onClick={() => handlePitClick(idx)}
                    disabled={!clickable}
                    aria-label={`Top pit ${13 - idx}: ${state.pits[idx]} stones`}
                  >
                    <StoneCluster count={state.pits[idx]} maxVisible={12} />
                    <span className="man-count">{state.pits[idx]}</span>
                  </button>
                );
              })}
            </div>

            <div className="man-divider">
              <span className="man-dir-hint">← {prefs.mode === 'ai' ? t('ui.ai') : 'P2'}</span>
              <span className="man-dir-hint">{prefs.mode === 'ai' ? t('ui.you') : 'P1'} →</span>
            </div>

            <div className="man-row">
              {bottomPits.map((idx) => {
                const clickable = validSet.has(idx);
                const isLast = state.lastPit === idx;
                const isLanded = state.lastLanded === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`man-pit p1${clickable ? ' clickable' : ''}${isLast ? ' last-src' : ''}${isLanded ? ' landed' : ''}`}
                    onClick={() => handlePitClick(idx)}
                    disabled={!clickable}
                    aria-label={`Bottom pit ${idx + 1}: ${state.pits[idx]} stones`}
                  >
                    <StoneCluster count={state.pits[idx]} maxVisible={12} />
                    <span className="man-count">{state.pits[idx]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Player 1 / You Store (Right) */}
          <div
            className={`man-store p1${state.lastLanded === P1_STORE ? ' landed' : ''}${state.turn === 1 && !state.over ? ' active-side' : ''}`}
            aria-label={`${prefs.mode === 'ai' ? 'Your' : 'Player 1'} store: ${state.pits[P1_STORE]} stones`}
          >
            <span className="man-store-label">{prefs.mode === 'ai' ? t('ui.you') : 'P1'}</span>
            <StoneCluster count={state.pits[P1_STORE]} maxVisible={18} />
            <span className="man-count">{state.pits[P1_STORE]}</span>
          </div>
        </div>

        {state.over && (
          <div className="board-banner">
            <h2>{winnerText}</h2>
            <p>
              {prefs.mode === 'ai' ? t('ui.you') : t('ui.player1')} {scores.p1} —{' '}
              {prefs.mode === 'ai' ? t('ui.ai') : t('ui.player2')} {scores.p2}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={restart}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
