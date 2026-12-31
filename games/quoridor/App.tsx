import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  BOARD_SIZE,
  WALL_GRID_SIZE,
  applyQuoridorAction,
  canPlaceWall,
  chooseQuoridorAI,
  createQuoridorState,
  getLegalPawnMoves,
  goalRowFor,
  shortestPathLength,
  type QuoridorDifficulty,
  type QuoridorState,
  type Wall,
  type WallOrientation,
} from './engine';

interface QuoridorPrefs {
  mode: 'ai' | 'pvp';
  difficulty: QuoridorDifficulty;
}

type ToolMode = 'move' | 'wallH' | 'wallV';

export function AppQuoridor() {
  const t = useT();
  const [prefs, setPrefs] = useState<QuoridorPrefs>(() =>
    loadGamePrefs<QuoridorPrefs>('quoridor', { mode: 'ai', difficulty: 'medium' }),
  );
  const saved = useSaved('quoridor');
  const [state, setState] = useState<QuoridorState>(() => saved.get<QuoridorState>('state', () => createQuoridorState()));
  const [history, setHistory] = useState<QuoridorState[]>(() => saved.get<QuoridorState[]>('history', () => []));
  const [tool, setTool] = useState<ToolMode>('move');
  const [hoverWall, setHoverWall] = useState<{ r: number; c: number } | null>(null);

  const updatePrefs = (patch: Partial<QuoridorPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('quoridor', next);
    if (patch.mode && patch.mode !== prefs.mode) {
      setState(createQuoridorState());
      setHistory([]);
      setTool('move');
      setHoverWall(null);
      sfx.tap();
    }
  };

  const restart = useCallback(() => {
    setState(createQuoridorState());
    setHistory([]);
    setTool('move');
    setHoverWall(null);
    sfx.tap();
  }, []);

  const finishCheck = useCallback(
    (next: QuoridorState) => {
      if (!next.over) return;
      const won = prefs.mode === 'ai' ? next.winner === 0 : next.winner !== null;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      recordGameResult('quoridor', { won, score: Math.max(1, 100 - next.moveCount) });
    },
    [prefs.mode],
  );

  const isHumanTurn = !state.over && (prefs.mode === 'pvp' || state.turn === 0);
  const activeWallsLeft = state.wallsLeft[state.turn];

  // Auto-switch back to move tool if active player runs out of walls
  const effectiveTool: ToolMode =
    tool !== 'move' && activeWallsLeft <= 0 ? 'move' : tool;

  const legalMoves = useMemo(() => {
    if (!isHumanTurn) return [];
    return getLegalPawnMoves(state);
  }, [state, isHumanTurn]);

  const legalMoveSet = useMemo(
    () => new Set(legalMoves.map((m) => `${m.r},${m.c}`)),
    [legalMoves],
  );

  const handleCellClick = (r: number, c: number) => {
    if (!isHumanTurn || effectiveTool !== 'move') return;
    if (!legalMoveSet.has(`${r},${c}`)) return;

    const next = applyQuoridorAction(state, { type: 'move', to: { r, c } });
    if (next === state) return;
    setHistory((h) => [...h, state]);
    setState(next);
    sfx.flip();
    vibrate(10);
    finishCheck(next);
  };

  const handleWallClick = (r: number, c: number) => {
    if (!isHumanTurn || effectiveTool === 'move') return;
    const orientation: WallOrientation = effectiveTool === 'wallH' ? 'H' : 'V';
    const wall: Wall = { r, c, orientation, owner: state.turn };
    if (!canPlaceWall(state, wall)) {
      sfx.lose();
      return;
    }

    const next = applyQuoridorAction(state, { type: 'wall', wall });
    if (next === state) return;
    setHistory((h) => [...h, state]);
    setState(next);
    setHoverWall(null);
    sfx.merge();
    vibrate(14);
    finishCheck(next);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    if (prefs.mode === 'ai' && state.turn === 1 && !state.over) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setHoverWall(null);
    sfx.tap();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'm' || e.key === 'M') setTool('move');
      else if (e.key === 'h' || e.key === 'H') {
        if (activeWallsLeft > 0) setTool('wallH');
      } else if (e.key === 'v' || e.key === 'V') {
        if (activeWallsLeft > 0) setTool('wallV');
      } else if (e.key === 'r' || e.key === 'R') {
        setTool((curr) => (curr === 'wallH' ? 'wallV' : curr === 'wallV' ? 'wallH' : curr));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeWallsLeft]);

  useEffect(() => {
    if (prefs.mode !== 'ai' || state.over || state.turn !== 1) return;
    const id = window.setTimeout(() => {
      const action = chooseQuoridorAI(state, prefs.difficulty);
      if (!action) return;
      setState((curr) => {
        if (curr.over || curr.turn !== 1) return curr;
        const next = applyQuoridorAction(curr, action);
        if (action.type === 'wall') sfx.merge();
        else sfx.flip();
        finishCheck(next);
        return next;
      });
    }, 380);
    return () => window.clearTimeout(id);
  }, [prefs.mode, prefs.difficulty, state, finishCheck]);

  const hoverPreviewWall: (Wall & { valid: boolean }) | null = useMemo(() => {
    if (!isHumanTurn || effectiveTool === 'move' || !hoverWall) return null;
    const orientation: WallOrientation = effectiveTool === 'wallH' ? 'H' : 'V';
    const wall: Wall = { r: hoverWall.r, c: hoverWall.c, orientation, owner: state.turn };
    return { ...wall, valid: canPlaceWall(state, wall) };
  }, [isHumanTurn, effectiveTool, hoverWall, state]);

  const p1Dist = useMemo(
    () => shortestPathLength(state.walls, state.pawns[0], goalRowFor(0)),
    [state.walls, state.pawns],
  );
  const p2Dist = useMemo(
    () => shortestPathLength(state.walls, state.pawns[1], goalRowFor(1)),
    [state.walls, state.pawns],
  );
  const wins = loadGameStat('quoridor').wins;

  const diffLabel = (d: QuoridorDifficulty) =>
    d === 'easy' ? t('ui.easy') : d === 'medium' ? t('ui.medium') : t('ui.hard');

  const winnerText =
    state.winner === 0
      ? prefs.mode === 'ai'
        ? t('ui.youWin')
        : t('ui.winnerWins', { winner: t('ui.player1') })
      : prefs.mode === 'ai'
        ? t('ui.aiWins')
        : t('ui.winnerWins', { winner: t('ui.player2') });

  const statusText = state.over
    ? winnerText
    : prefs.mode === 'ai'
      ? state.turn === 0
        ? `${t('ui.yourTurn')} — ${effectiveTool === 'move' ? t('ui.move') : t('ui.placeWall')}`
        : t('ui.aiThinking')
      : `${t('ui.turnOf', { player: state.turn === 0 ? t('ui.player1') : t('ui.player2') })} — ${effectiveTool === 'move' ? t('ui.move') : t('ui.placeWall')}`;

  const wallGridStyle = (w: Wall): CSSProperties =>
    w.orientation === 'H'
      ? {
          gridRow: `${w.r * 2 + 2} / span 1`,
          gridColumn: `${w.c * 2 + 1} / span 3`,
        }
      : {
          gridRow: `${w.r * 2 + 1} / span 3`,
          gridColumn: `${w.c * 2 + 2} / span 1`,
        };

  useSave('quoridor', state.moveCount > 0 && !state.over, { state, history: history });
  return (
    <GameShell
      title="Quoridor"
      accent="#d97706"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Amber Walls', value: state.wallsLeft[0] },
        { label: 'Sky Walls', value: state.wallsLeft[1] },
        { label: 'Path', value: `${p1Dist} vs ${p2Dist}` },
        { label: 'Wins', value: wins },
      ]}
      controls={
        <div className="qrd-controls">
          <button
            type="button"
            className="btn-secondary qrd-undo-btn"
            onClick={handleUndo}
            disabled={history.length === 0 || (prefs.mode === 'ai' && state.turn === 1 && !state.over)}
          >
            {t('ui.undo')}
          </button>
          <div className="seg-group" role="group" aria-label={t('ui.mode')}>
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
            <span>{t('ui.mode')}</span>
            <div className="seg-group" role="group" aria-label={t('ui.mode')}>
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
          <div className="setting-row">
            <span>{t('ui.difficulty')}</span>
            <div className="seg-group" role="group" aria-label={t('ui.difficulty')}>
              {(['easy', 'medium', 'hard'] as QuoridorDifficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.difficulty === d}
                  onClick={() => updatePrefs({ difficulty: d })}
                >
                  {diffLabel(d)}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      helpContent={
        <>
          <p>
            Race your pawn across the 9×9 board to the opposite edge while using walls to slow down
            your opponent.
          </p>
          <ul>
            <li>
              <strong>Move Pawn (M):</strong> Move 1 square orthogonally. When face-to-face with the
              other pawn, jump straight over it—or side-step diagonally if a wall or edge blocks the
              space behind.
            </li>
            <li>
              <strong>Place Wall (H / V):</strong> Each player has 10 two-cell walls. Walls cannot
              overlap, cross, or completely cut off either player&apos;s path to their goal row.
            </li>
            <li>
              <strong>Winning:</strong> Amber reaches the top row; Sky reaches the bottom row.
            </li>
          </ul>
        </>
      }
    >
      <div className="qrd-status">{statusText}</div>

      <div className="qrd-toolbar" role="group" aria-label="Action tool">
        <button
          type="button"
          className={`qrd-tool-btn${effectiveTool === 'move' ? ' active' : ''}`}
          onClick={() => {
            setTool('move');
            setHoverWall(null);
            sfx.tap();
          }}
        >
          {t('ui.move')}
        </button>
        <button
          type="button"
          className={`qrd-tool-btn${effectiveTool === 'wallH' ? ' active' : ''}`}
          disabled={activeWallsLeft <= 0 || !isHumanTurn}
          onClick={() => {
            setTool('wallH');
            sfx.tap();
          }}
        >
          {t('ui.wall')} —
        </button>
        <button
          type="button"
          className={`qrd-tool-btn${effectiveTool === 'wallV' ? ' active' : ''}`}
          disabled={activeWallsLeft <= 0 || !isHumanTurn}
          onClick={() => {
            setTool('wallV');
            sfx.tap();
          }}
        >
          {t('ui.wall')} |
        </button>
      </div>

      <div
        className="qrd-board-wrap"
        onMouseLeave={() => setHoverWall(null)}
      >
        <div className="qrd-board">
          {/* 9x9 cells placed at odd CSS grid coordinates (2*r + 1, 2*c + 1) */}
          {Array.from({ length: BOARD_SIZE }, (_, r) =>
            Array.from({ length: BOARD_SIZE }, (_, c) => {
              const isP1 = state.pawns[0].r === r && state.pawns[0].c === c;
              const isP2 = state.pawns[1].r === r && state.pawns[1].c === c;
              const isLegal = effectiveTool === 'move' && legalMoveSet.has(`${r},${c}`);
              const isGoalTop = r === 0;
              const isGoalBottom = r === BOARD_SIZE - 1;
              return (
                <button
                  key={`cell-${r}-${c}`}
                  type="button"
                  className={`qrd-cell${isGoalTop ? ' goal-p1' : ''}${isGoalBottom ? ' goal-p2' : ''}${isLegal ? ' legal' : ''}`}
                  style={{ gridRow: r * 2 + 1, gridColumn: c * 2 + 1 }}
                  onClick={() => handleCellClick(r, c)}
                  disabled={!isLegal}
                  aria-label={`Row ${r + 1} Column ${c + 1}${isP1 ? ', Amber pawn' : ''}${isP2 ? ', Sky pawn' : ''}`}
                >
                  {isP1 && <span className={`qrd-pawn p1${state.turn === 0 && !state.over ? ' active' : ''}`} />}
                  {isP2 && <span className={`qrd-pawn p2${state.turn === 1 && !state.over ? ' active' : ''}`} />}
                  {isLegal && !isP1 && !isP2 && <span className="qrd-move-dot" />}
                </button>
              );
            }),
          )}

          {/* Placed walls */}
          {state.walls.map((w, idx) => (
            <div
              key={`wall-${idx}-${w.r}-${w.c}-${w.orientation}`}
              className={`qrd-wall ${w.orientation === 'H' ? 'horiz' : 'vert'} owner-${w.owner ?? 0}`}
              style={wallGridStyle(w)}
            />
          ))}

          {/* Live wall hover preview */}
          {hoverPreviewWall && (
            <div
              className={`qrd-wall qrd-wall-preview ${hoverPreviewWall.orientation === 'H' ? 'horiz' : 'vert'} ${hoverPreviewWall.valid ? 'valid' : 'invalid'}`}
              style={wallGridStyle(hoverPreviewWall)}
            />
          )}

          {/* Interactive wall slots when in wall placement mode */}
          {isHumanTurn &&
            effectiveTool !== 'move' &&
            Array.from({ length: WALL_GRID_SIZE }, (_, r) =>
              Array.from({ length: WALL_GRID_SIZE }, (_, c) => {
                const isH = effectiveTool === 'wallH';
                return (
                  <button
                    key={`slot-${r}-${c}`}
                    type="button"
                    className={`qrd-wall-hitbox ${isH ? 'horiz' : 'vert'}`}
                    style={
                      isH
                        ? { gridRow: r * 2 + 2, gridColumn: `${c * 2 + 1} / span 2` }
                        : { gridRow: `${r * 2 + 1} / span 2`, gridColumn: c * 2 + 2 }
                    }
                    onMouseEnter={() => setHoverWall({ r, c })}
                    onFocus={() => setHoverWall({ r, c })}
                    onClick={() => handleWallClick(r, c)}
                    aria-label={`Place ${isH ? 'horizontal' : 'vertical'} wall at ${r + 1}, ${c + 1}`}
                  />
                );
              }),
            )}
        </div>

        {state.over && (
          <div className="board-banner">
            <h2>{winnerText}</h2>
            <p>{t('ui.movesCount', { moves: state.moveCount })}</p>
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
