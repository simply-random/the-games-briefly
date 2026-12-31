import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyGomokuMove,
  chooseGomokuAI,
  createGomokuState,
  getStarPoints,
  undoGomokuMove,
  type GomokuDifficulty,
  type GomokuSize,
  type GomokuState,
} from './engine';

interface GomokuPrefs {
  mode: 'ai' | 'pvp';
  difficulty: GomokuDifficulty;
  size: GomokuSize;
}

export function AppGomoku() {
  const t = useT();
  const [prefs, setPrefs] = useState<GomokuPrefs>(() =>
    loadGamePrefs<GomokuPrefs>('gomoku', { mode: 'ai', difficulty: 'medium', size: 13 }),
  );
  const saved = useSaved('gomoku');
  const [state, setState] = useState<GomokuState>(() => saved.get<GomokuState>('state', () => createGomokuState(prefs.size)));

  const updatePrefs = (patch: Partial<GomokuPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('gomoku', next);
    if ((patch.mode && patch.mode !== prefs.mode) || (patch.size && patch.size !== prefs.size)) {
      setState(createGomokuState(next.size));
    }
  };

  const restart = useCallback(() => {
    setState(createGomokuState(prefs.size));
    sfx.tap();
  }, [prefs.size]);

  const finishCheck = useCallback(
    (next: GomokuState) => {
      if (!next.over) return;
      const won = prefs.mode === 'ai' ? next.winner === 1 : next.winner !== 0;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      recordGameResult('gomoku', { won, score: next.moveCount });
    },
    [prefs.mode],
  );

  const handleMove = (r: number, c: number) => {
    if (state.over) return;
    if (prefs.mode === 'ai' && state.turn === 2) return;
    setState((curr) => {
      const next = applyGomokuMove(curr, r, c);
      if (next === curr) return curr;
      sfx.tap();
      vibrate(10);
      finishCheck(next);
      return next;
    });
  };

  const handleUndo = () => {
    if (state.history.length === 0) return;
    if (prefs.mode === 'ai' && state.turn === 2 && !state.over) return;
    const steps = prefs.mode === 'ai' ? (state.turn === 1 && !state.over ? 2 : state.winner === 2 ? 2 : 1) : 1;
    setState((curr) => undoGomokuMove(curr, Math.min(steps, curr.history.length)));
    sfx.flip();
  };

  useEffect(() => {
    if (prefs.mode !== 'ai' || state.over || state.turn !== 2) return;
    const id = window.setTimeout(() => {
      const pick = chooseGomokuAI(state.board, 2, prefs.difficulty);
      if (!pick) return;
      setState((curr) => {
        if (curr.over || curr.turn !== 2) return curr;
        const next = applyGomokuMove(curr, pick[0], pick[1]);
        sfx.tap();
        finishCheck(next);
        return next;
      });
    }, 260);
    return () => window.clearTimeout(id);
  }, [prefs.mode, prefs.difficulty, state, finishCheck]);

  const starSet = useMemo(
    () => new Set(getStarPoints(state.size).map(([r, c]) => `${r},${c}`)),
    [state.size],
  );
  const winSet = useMemo(
    () => new Set(state.winLine.map(([r, c]) => `${r},${c}`)),
    [state.winLine],
  );

  const bestWins = loadGameStat('gomoku').wins;
  const winnerText =
    state.winner === 1
      ? prefs.mode === 'ai'
        ? t('ui.youWin')
        : t('ui.winnerWins', { winner: t('ui.black') })
      : state.winner === 2
        ? prefs.mode === 'ai'
          ? t('ui.aiWins')
          : t('ui.winnerWins', { winner: t('ui.white') })
        : t('ui.draw');

  const canUndo =
    state.history.length > 0 && !(prefs.mode === 'ai' && state.turn === 2 && !state.over);
  const humanTurn = !state.over && !(prefs.mode === 'ai' && state.turn === 2);

  useSave('gomoku', state.moveCount > 0 && !state.over, { state });
  return (
    <GameShell
      title="Gomoku"
      accent="#0ea5e9"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Board', value: `${state.size}×${state.size}` },
        { label: 'Moves', value: state.moveCount },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="gomoku-controls">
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
          <button
            type="button"
            className="btn-secondary gomoku-undo-btn"
            onClick={handleUndo}
            disabled={!canUndo}
          >
            {t('ui.undo')}
          </button>
        </div>
      }
      onRestart={restart}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.boardSize')}</span>
            <div className="seg-group">
              {([13, 15] as GomokuSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.size === sz}
                  onClick={() => updatePrefs({ size: sz })}
                >
                  {sz}×{sz}
                </button>
              ))}
            </div>
          </div>
          <div className="setting-row">
            <span>{t('ui.difficulty')}</span>
            <div className="seg-group">
              {(['easy', 'medium', 'hard'] as GomokuDifficulty[]).map((d) => (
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
        </>
      }
      helpContent={
        <>
          <p>
            Take turns placing black and white stones on the intersections of the grid. The first
            player to connect <strong>five stones in a row</strong> (horizontally, vertically, or
            diagonally) wins.
          </p>
          <ul>
            <li>
              <strong>Open Four:</strong> Four stones with both ends empty is unstoppable!
            </li>
            <li>
              <strong>Watch for Forks:</strong> Creating two open threes at once forces a win.
            </li>
          </ul>
        </>
      }
    >
      <div className="gomoku-status-row">
        <div className="gomoku-status">
          {!state.over && (
            <span className={`gomoku-turn-dot ${state.turn === 1 ? 'black' : 'white'}`} />
          )}
          <span>
            {state.over
              ? winnerText
              : prefs.mode === 'ai'
                ? state.turn === 1
                  ? `${t('ui.yourTurn')} (${t('ui.black')})`
                  : t('ui.aiThinking')
                : state.turn === 1
                  ? t('ui.turnOf', { player: t('ui.black') })
                  : t('ui.turnOf', { player: t('ui.white') })}
          </span>
        </div>
      </div>

      <div className="gomoku-board-wrap">
        <div
          className="gomoku-grid"
          style={{
            gridTemplateColumns: `repeat(${state.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${state.size}, minmax(0, 1fr))`,
          }}
        >
          {state.board.flatMap((row, r) =>
            row.map((cell, c) => {
              const key = `${r},${c}`;
              const isStar = starSet.has(key);
              const isLast = state.lastMove?.[0] === r && state.lastMove?.[1] === c;
              const isWin = winSet.has(key);
              const playable = cell === 0 && humanTurn;
              const edgeClasses = [
                r === 0 ? 'edge-t' : '',
                r === state.size - 1 ? 'edge-b' : '',
                c === 0 ? 'edge-l' : '',
                c === state.size - 1 ? 'edge-r' : '',
                playable ? 'playable' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={key}
                  type="button"
                  className={`gomoku-cell ${edgeClasses}`}
                  disabled={!playable}
                  onClick={() => handleMove(r, c)}
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                >
                  {isStar && cell === 0 && <span className="gomoku-star" />}
                  {cell !== 0 ? (
                    <span
                      className={`gomoku-stone ${cell === 1 ? 'black' : 'white'}${isLast ? ' last' : ''}${isWin ? ' win' : ''}`}
                    />
                  ) : playable ? (
                    <span className={`gomoku-ghost ${state.turn === 1 ? 'black' : 'white'}`} />
                  ) : null}
                </button>
              );
            }),
          )}
        </div>

        {state.over && (
          <div className="board-banner">
            <h2>{winnerText}</h2>
            <p>
              {state.winner !== 0
                ? t('ui.movesCount', { moves: state.moveCount })
                : t('ui.noMovesLeft')}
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
