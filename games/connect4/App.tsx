import { useCallback, useEffect, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/Icon';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  chooseAIMove,
  COLS,
  createConnect4State,
  dropDisc,
  ROWS,
  type AIDifficulty,
  type Connect4State,
} from './engine';

interface Connect4Prefs {
  mode: 'ai' | 'pvp';
  difficulty: AIDifficulty;
  firstTurn: 1 | 2;
}

export function AppConnect4() {
  const t = useT();
  const [prefs, setPrefs] = useState<Connect4Prefs>(() =>
    loadGamePrefs<Connect4Prefs>('connect4', { mode: 'ai', difficulty: 'medium', firstTurn: 1 }),
  );
  const saved = useSaved('connect4');
  const [state, setState] = useState<Connect4State>(() => saved.get<Connect4State>('state', () => createConnect4State(prefs.firstTurn)));
  const [history, setHistory] = useState<Connect4State[]>(() => saved.get<Connect4State[]>('history', () => []));
  const [stat, setStat] = useState(() => loadGameStat('connect4'));

  const updatePrefs = (patch: Partial<Connect4Prefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('connect4', next);
    setState(createConnect4State(next.firstTurn));
    setHistory([]);
  };

  const restart = useCallback(() => {
    setState(createConnect4State(prefs.firstTurn));
    setHistory([]);
    sfx.tap();
  }, [prefs.firstTurn]);

  const handleDrop = useCallback(
    (col: number) => {
      setState((curr) => {
        if (curr.winner !== 0) return curr;
        if (prefs.mode === 'ai' && curr.turn === 2) return curr;
        const next = dropDisc(curr, col);
        if (next === curr) return curr;
        setHistory((h) => [...h, curr]);
        sfx.tap();
        vibrate(12);
        if (next.winner === 1) {
          sfx.win();
          vibrate([30, 40, 60]);
          setStat(recordGameResult('connect4', { won: true }));
        } else if (next.winner === 2) {
          sfx.lose();
          setStat(recordGameResult('connect4', { won: prefs.mode === 'pvp' }));
        } else if (next.winner === 'draw') {
          setStat(recordGameResult('connect4', { won: false }));
        }
        return next;
      });
    },
    [prefs.mode],
  );

  // AI turn effect
  useEffect(() => {
    if (prefs.mode !== 'ai' || state.winner !== 0 || state.turn !== 2) return;
    const id = window.setTimeout(() => {
      const col = chooseAIMove(state.board, 2, prefs.difficulty);
      if (col < 0) return;
      setState((curr) => {
        if (curr.winner !== 0 || curr.turn !== 2) return curr;
        const next = dropDisc(curr, col);
        sfx.flip();
        if (next.winner === 2) {
          sfx.lose();
          vibrate(70);
          setStat(recordGameResult('connect4', { won: false }));
        } else if (next.winner === 'draw') {
          setStat(recordGameResult('connect4', { won: false }));
        }
        return next;
      });
    }, 320);
    return () => window.clearTimeout(id);
  }, [prefs.mode, prefs.difficulty, state]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key >= '1' && e.key <= '7') {
        handleDrop(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleDrop]);

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    sfx.tap();
  };

  const winSet = new Set(state.winCells.map(([r, c]) => `${r},${c}`));
  const turnLabel =
    prefs.mode === 'ai'
      ? state.turn === 1
        ? `${t('ui.yourTurn')} (${t('ui.red')})`
        : t('ui.aiThinking')
      : state.turn === 1
        ? t('ui.turnOf', { player: t('ui.red') })
        : t('ui.turnOf', { player: t('ui.yellow') });

  useSave('connect4', state.lastMove !== null && state.winner === 0, { state, history: history });
  return (
    <GameShell
      title="Connect 4"
      accent="#3b82f6"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Wins', value: stat.wins },
        { label: 'Streak', value: stat.streak },
      ]}
      controls={
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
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
          <button type="button" className="btn-secondary" onClick={undo} disabled={history.length === 0}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Icon name="undo" size={14} /> {t('ui.undo')}
            </span>
          </button>
        </div>
      }
      onRestart={restart}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.difficulty')}</span>
            <div className="seg-group">
              {(['easy', 'medium', 'hard'] as AIDifficulty[]).map((d) => (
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
            <span>{t('ui.firstPlayer')}</span>
            <div className="seg-group">
              <button
                type="button"
                className="seg-btn"
                aria-pressed={prefs.firstTurn === 1}
                onClick={() => updatePrefs({ firstTurn: 1 })}
              >
                {t('ui.red')}
              </button>
              <button
                type="button"
                className="seg-btn"
                aria-pressed={prefs.firstTurn === 2}
                onClick={() => updatePrefs({ firstTurn: 2 })}
              >
                {prefs.mode === 'ai' ? t('ui.ai') : t('ui.yellow')}
              </button>
            </div>
          </div>
        </>
      }
      helpContent={
        <>
          <p>Drop colored discs into any of the 7 columns. First player to connect 4 in a row horizontally, vertically, or diagonally wins!</p>
          <ul>
            <li><strong>Controls:</strong> Click/tap any column, or press keys <strong>1–7</strong>.</li>
            <li><strong>Settings:</strong> Switch between Easy/Medium/Hard AI or 2-Player pass-and-play.</li>
          </ul>
        </>
      }
    >
      <div className="c4-turn-bar">
        <span className={`c4-dot ${state.turn === 1 ? 'p1' : 'p2'}`} />
        <span>{turnLabel}</span>
      </div>

      <div className="c4-board-wrap">
        <div className="c4-grid">
          {Array.from({ length: COLS }, (_, c) => (
            <div
              key={c}
              className="c4-col"
              role="button"
              tabIndex={0}
              aria-label={`Drop in column ${c + 1}`}
              onClick={() => handleDrop(c)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleDrop(c);
                }
              }}
            >
              {Array.from({ length: ROWS }, (_, r) => {
                const disc = state.board[r][c];
                const isWin = winSet.has(`${r},${c}`);
                const isLast = state.lastMove?.[0] === r && state.lastMove?.[1] === c;
                return (
                  <div
                    key={r}
                    className={`c4-slot${disc === 1 ? ' p1' : disc === 2 ? ' p2' : ''}${isWin ? ' win' : ''}${isLast && !isWin ? ' last' : ''}`}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {state.winner !== 0 && (
          <div className="board-banner">
            <h2>
              {state.winner === 'draw'
                ? t('ui.draw')
                : state.winner === 1
                  ? prefs.mode === 'ai'
                    ? t('ui.youWin')
                    : t('ui.winnerWins', { winner: t('ui.red') })
                  : prefs.mode === 'ai'
                    ? t('ui.aiWins')
                    : t('ui.winnerWins', { winner: t('ui.yellow') })}
            </h2>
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
