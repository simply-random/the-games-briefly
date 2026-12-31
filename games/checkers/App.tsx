import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyCheckersMove,
  chooseCheckersAI,
  countPieces,
  createCheckersState,
  getLegalMoves,
  isKing,
  ownerOf,
  type CheckersDifficulty,
  type CheckersMove,
  type CheckersState,
} from './engine';

interface CheckersPrefs {
  mode: 'ai' | 'pvp';
  difficulty: CheckersDifficulty;
  forcedCaptures: boolean;
  showHints: boolean;
}

export function AppCheckers() {
  const t = useT();
  const [prefs, setPrefs] = useState<CheckersPrefs>(() =>
    loadGamePrefs<CheckersPrefs>('checkers', {
      mode: 'ai',
      difficulty: 'medium',
      forcedCaptures: true,
      showHints: true,
    }),
  );
  const saved = useSaved('checkers');
  const [state, setState] = useState<CheckersState>(() => saved.get<CheckersState>('state', () =>
    createCheckersState(prefs.forcedCaptures)));
  const [history, setHistory] = useState<CheckersState[]>(() => saved.get<CheckersState[]>('history', () => []));
  const [selected, setSelected] = useState<[number, number] | null>(null);

  const updatePrefs = (patch: Partial<CheckersPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('checkers', next);
    if (patch.mode && patch.mode !== prefs.mode) {
      setState(createCheckersState(next.forcedCaptures));
      setHistory([]);
      setSelected(null);
    } else if (patch.forcedCaptures !== undefined && patch.forcedCaptures !== prefs.forcedCaptures) {
      setState((curr) => ({ ...curr, forcedCaptures: patch.forcedCaptures! }));
    }
  };

  const restart = useCallback(() => {
    setState(createCheckersState(prefs.forcedCaptures));
    setHistory([]);
    setSelected(null);
    sfx.tap();
  }, [prefs.forcedCaptures]);

  const finishCheck = useCallback(
    (next: CheckersState) => {
      if (!next.over) return;
      const counts = countPieces(next.board);
      const won = prefs.mode === 'ai' ? next.winner === 1 : next.winner !== 0;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      recordGameResult('checkers', { won, score: counts.p1 });
    },
    [prefs.mode],
  );

  const legalMoves = useMemo(() => {
    if (state.over || (prefs.mode === 'ai' && state.turn === 2)) return [];
    return getLegalMoves(state);
  }, [state, prefs.mode]);

  // Auto-select the active jumping piece during a multi-jump chain
  const effectiveSelected = state.activeJump ?? selected;

  const movableFromSet = useMemo(() => {
    return new Set(legalMoves.map((m) => `${m.from[0]},${m.from[1]}`));
  }, [legalMoves]);

  const selectedDestinations = useMemo(() => {
    const map = new Map<string, CheckersMove>();
    if (!effectiveSelected) return map;
    for (const m of legalMoves) {
      if (m.from[0] === effectiveSelected[0] && m.from[1] === effectiveSelected[1]) {
        map.set(`${m.to[0]},${m.to[1]}`, m);
      }
    }
    return map;
  }, [legalMoves, effectiveSelected]);

  const handleCellClick = (r: number, c: number) => {
    if (state.over) return;
    if (prefs.mode === 'ai' && state.turn === 2) return;

    const destMove = selectedDestinations.get(`${r},${c}`);
    if (destMove) {
      const shouldPushHistory = !state.activeJump;
      const next = applyCheckersMove(state, destMove);
      if (next === state) return;
      if (shouldPushHistory) {
        setHistory((h) => [...h, state]);
      }
      setState(next);
      setSelected(next.activeJump);
      if (destMove.captured) {
        sfx.merge();
        vibrate(18);
      } else {
        sfx.flip();
        vibrate(10);
      }
      finishCheck(next);
      return;
    }

    // Cannot deselect or switch pieces mid-jump
    if (state.activeJump) return;

    const piece = state.board[r][c];
    if (ownerOf(piece) === state.turn && movableFromSet.has(`${r},${c}`)) {
      if (selected && selected[0] === r && selected[1] === c) {
        setSelected(null);
      } else {
        setSelected([r, c]);
        sfx.tap();
      }
    } else {
      setSelected(null);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    if (prefs.mode === 'ai' && state.turn === 2 && !state.over) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelected(null);
    sfx.tap();
  };

  useEffect(() => {
    if (prefs.mode !== 'ai' || state.over || state.turn !== 2) return;
    const id = window.setTimeout(() => {
      const pick = chooseCheckersAI(state, prefs.difficulty);
      if (!pick) return;
      setState((curr) => {
        if (curr.over || curr.turn !== 2) return curr;
        const next = applyCheckersMove(curr, pick);
        if (pick.captured) sfx.merge();
        else sfx.flip();
        finishCheck(next);
        return next;
      });
    }, 340);
    return () => window.clearTimeout(id);
  }, [prefs.mode, prefs.difficulty, state, finishCheck]);

  const counts = useMemo(() => countPieces(state.board), [state.board]);
  const bestWins = loadGameStat('checkers').wins;
  const mustJump = !state.over && legalMoves.some((m) => m.captured !== null) && state.forcedCaptures;

  const winnerText =
    state.winner === 1
      ? prefs.mode === 'ai'
        ? t('ui.youWin')
        : t('ui.winnerWins', { winner: t('ui.red') })
      : state.winner === 2
        ? prefs.mode === 'ai'
          ? t('ui.aiWins')
          : t('ui.winnerWins', { winner: t('ui.dark') })
        : t('ui.draw');

  const statusText = state.over
    ? winnerText
    : state.activeJump
      ? 'Multi-jump! Keep capturing'
      : prefs.mode === 'ai'
        ? state.turn === 1
          ? mustJump
            ? `${t('ui.yourTurn')} (${t('ui.red')}) — Capture required`
            : `${t('ui.yourTurn')} (${t('ui.red')})`
          : t('ui.aiThinking')
        : state.turn === 1
          ? mustJump
            ? `${t('ui.turnOf', { player: t('ui.red') })} — Capture required`
            : t('ui.turnOf', { player: t('ui.red') })
          : mustJump
            ? `${t('ui.turnOf', { player: t('ui.dark') })} — Capture required`
            : t('ui.turnOf', { player: t('ui.dark') });

  useSave('checkers', state.lastMove !== null && !state.over, { state, history: history });
  return (
    <GameShell
      title="Checkers"
      accent="#dc2626"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Red', value: counts.p1 },
        { label: 'Slate', value: counts.p2 },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="chk-controls">
          <button
            type="button"
            className="btn-secondary chk-undo-btn"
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
              {(['easy', 'medium', 'hard'] as CheckersDifficulty[]).map((d) => (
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
          <label className="setting-row setting-toggle">
            <span>Forced captures</span>
            <input
              type="checkbox"
              checked={prefs.forcedCaptures}
              onChange={(e) => updatePrefs({ forcedCaptures: e.target.checked })}
            />
          </label>
          <label className="setting-row setting-toggle">
            <span>{t('ui.showHints')}</span>
            <input
              type="checkbox"
              checked={prefs.showHints}
              onChange={(e) => updatePrefs({ showHints: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Move your Red pieces diagonally forward on dark squares. Jump diagonally over an
            opponent&apos;s piece to capture it.
          </p>
          <ul>
            <li>
              <strong>Multi-jump chains:</strong> If a piece can jump again after landing, it must
              continue jumping in the same turn.
            </li>
            <li>
              <strong>Kings:</strong> Reach the far edge to crown a piece. Kings move and jump
              diagonally in all 4 directions.
            </li>
            <li>
              <strong>Winning:</strong> Capture all of your opponent&apos;s pieces or leave them
              with no legal moves.
            </li>
          </ul>
        </>
      }
    >
      <div className="chk-status">{statusText}</div>

      <div className="chk-board-wrap">
        <div className="chk-grid">
          {state.board.flatMap((row, r) =>
            row.map((cell, c) => {
              const isDark = (r + c) % 2 === 1;
              const isSelected =
                effectiveSelected !== null &&
                effectiveSelected[0] === r &&
                effectiveSelected[1] === c;
              const isDest = selectedDestinations.has(`${r},${c}`);
              const isMovable = movableFromSet.has(`${r},${c}`);
              const isLastFrom =
                state.lastMove?.from[0] === r && state.lastMove?.from[1] === c;
              const isLastTo = state.lastMove?.to[0] === r && state.lastMove?.to[1] === c;
              const isJumpActive =
                state.activeJump !== null &&
                state.activeJump[0] === r &&
                state.activeJump[1] === c;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`chk-cell ${isDark ? 'dark' : 'light'}${isSelected ? ' selected' : ''}${isDest ? ' dest' : ''}${isLastFrom || isLastTo ? ' last' : ''}`}
                  onClick={() => handleCellClick(r, c)}
                  disabled={!isDark}
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                >
                  {cell !== 0 ? (
                    <span
                      className={`chk-piece ${ownerOf(cell) === 1 ? 'p1' : 'p2'}${isKing(cell) ? ' king' : ''}${isSelected ? ' selected' : ''}${isJumpActive ? ' jumping' : ''}${isMovable && prefs.showHints && !effectiveSelected ? ' movable' : ''}`}
                    >
                      {isKing(cell) && (
                        <svg
                          className="chk-crown"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M4 17h16l-1.5-9-4.5 3.5L12 6l-2 5.5L5.5 8 4 17z" />
                        </svg>
                      )}
                    </span>
                  ) : isDest && prefs.showHints ? (
                    <span className="chk-hint" />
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
              {t('ui.red')} {counts.p1} — {t('ui.dark')} {counts.p2}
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
