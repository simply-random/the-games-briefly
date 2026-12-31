import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyHexMove,
  applyHexSwap,
  canSwapPie,
  chooseHexAI,
  createHexState,
  shouldHexAISwap,
  undoHexMove,
  type HexDifficulty,
  type HexSize,
  type HexState,
} from './engine';

interface HexPrefs {
  mode: 'ai' | 'pvp';
  difficulty: HexDifficulty;
  size: HexSize;
  pieRule: boolean;
}

const HEX_R = 24;
const HEX_W = Math.sqrt(3) * HEX_R;
const HEX_DY = 1.5 * HEX_R;

function hexPolygonPoints(cx: number, cy: number, radius: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = ((60 * i - 90) * Math.PI) / 180;
    pts.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
}

export function AppHex() {
  const t = useT();
  const [prefs, setPrefs] = useState<HexPrefs>(() =>
    loadGamePrefs<HexPrefs>('hex', { mode: 'ai', difficulty: 'medium', size: 9, pieRule: true }),
  );
  const saved = useSaved('hex');
  const [state, setState] = useState<HexState>(() => saved.get<HexState>('state', () => createHexState(prefs.size, prefs.pieRule)));

  const updatePrefs = (patch: Partial<HexPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('hex', next);
    if (
      (patch.mode && patch.mode !== prefs.mode) ||
      (patch.size && patch.size !== prefs.size) ||
      (patch.pieRule !== undefined && patch.pieRule !== prefs.pieRule)
    ) {
      setState(createHexState(next.size, next.pieRule));
    }
  };

  const restart = useCallback(() => {
    setState(createHexState(prefs.size, prefs.pieRule));
    sfx.tap();
  }, [prefs.size, prefs.pieRule]);

  const finishCheck = useCallback(
    (next: HexState) => {
      if (!next.over) return;
      const won = prefs.mode === 'ai' ? next.winner === 1 : next.winner !== 0;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      recordGameResult('hex', { won, score: next.moveCount });
    },
    [prefs.mode],
  );

  const handleMove = (r: number, c: number) => {
    if (state.over) return;
    if (prefs.mode === 'ai' && state.turn === 2) return;
    setState((curr) => {
      const next = applyHexMove(curr, r, c);
      if (next === curr) return curr;
      sfx.tap();
      vibrate(10);
      finishCheck(next);
      return next;
    });
  };

  const handleSwap = () => {
    if (!canSwapPie(state)) return;
    if (prefs.mode === 'ai' && state.turn === 2) return;
    setState((curr) => applyHexSwap(curr));
    sfx.flip();
    vibrate(14);
  };

  const handleUndo = () => {
    if (state.history.length === 0) return;
    if (prefs.mode === 'ai' && state.turn === 2 && !state.over) return;
    const steps =
      prefs.mode === 'ai' ? (state.turn === 1 && !state.over ? 2 : state.winner === 2 ? 2 : 1) : 1;
    setState((curr) => undoHexMove(curr, Math.min(steps, curr.history.length)));
    sfx.flip();
  };

  useEffect(() => {
    if (prefs.mode !== 'ai' || state.over || state.turn !== 2) return;
    const id = window.setTimeout(() => {
      if (canSwapPie(state) && shouldHexAISwap(state.board, prefs.difficulty)) {
        setState((curr) => (canSwapPie(curr) ? applyHexSwap(curr) : curr));
        sfx.flip();
        return;
      }
      const pick = chooseHexAI(state.board, 2, prefs.difficulty);
      if (!pick) return;
      setState((curr) => {
        if (curr.over || curr.turn !== 2) return curr;
        const next = applyHexMove(curr, pick[0], pick[1]);
        sfx.tap();
        finishCheck(next);
        return next;
      });
    }, 280);
    return () => window.clearTimeout(id);
  }, [prefs.mode, prefs.difficulty, state, finishCheck]);

  const winSet = useMemo(
    () => new Set(state.winPath.map(([r, c]) => `${r},${c}`)),
    [state.winPath],
  );

  const geometry = useMemo(() => {
    const n = state.size;
    const padX = HEX_W * 1.05;
    const padY = HEX_R * 1.7;
    const width = padX * 2 + (n - 1) * 1.5 * HEX_W;
    const height = padY * 2 + (n - 1) * HEX_DY;
    const centerOf = (r: number, c: number) => ({
      x: padX + (c + r * 0.5) * HEX_W,
      y: padY + r * HEX_DY,
    });

    const tl = centerOf(0, 0);
    const tr = centerOf(0, n - 1);
    const bl = centerOf(n - 1, 0);
    const br = centerOf(n - 1, n - 1);

    return {
      width,
      height,
      centerOf,
      bars: {
        top: { x1: tl.x - HEX_W * 0.45, y1: tl.y - HEX_R * 1.2, x2: tr.x + HEX_W * 0.45, y2: tr.y - HEX_R * 1.2 },
        bottom: { x1: bl.x - HEX_W * 0.45, y1: bl.y + HEX_R * 1.2, x2: br.x + HEX_W * 0.45, y2: br.y + HEX_R * 1.2 },
        left: { x1: tl.x - HEX_W * 0.72, y1: tl.y - HEX_R * 0.55, x2: bl.x - HEX_W * 0.72, y2: bl.y + HEX_R * 0.55 },
        right: { x1: tr.x + HEX_W * 0.72, y1: tr.y - HEX_R * 0.55, x2: br.x + HEX_W * 0.72, y2: br.y + HEX_R * 0.55 },
      },
    };
  }, [state.size]);

  const diffLabel = (d: HexDifficulty) =>
    d === 'easy' ? t('ui.easy') : d === 'medium' ? t('ui.medium') : t('ui.hard');

  const bestWins = loadGameStat('hex').wins;
  const winnerText =
    state.winner === 1
      ? prefs.mode === 'ai'
        ? t('ui.youWin')
        : t('ui.winnerWins', { winner: t('ui.orange') })
      : state.winner === 2
        ? prefs.mode === 'ai'
          ? t('ui.aiWins')
          : t('ui.winnerWins', { winner: t('ui.blue') })
        : t('ui.gameOver');

  const canUndo =
    state.history.length > 0 && !(prefs.mode === 'ai' && state.turn === 2 && !state.over);
  const humanTurn = !state.over && !(prefs.mode === 'ai' && state.turn === 2);
  const showSwapButton = canSwapPie(state) && humanTurn;

  useSave('hex', state.moveCount > 0 && !state.over, { state });
  return (
    <GameShell
      title="Hex"
      accent="#f97316"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Board', value: `${state.size}×${state.size}` },
        { label: 'Moves', value: state.moveCount },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="hex-controls">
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
          <button
            type="button"
            className="btn-secondary hex-undo-btn"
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
              {([7, 9, 11] as HexSize[]).map((sz) => (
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
              {(['easy', 'medium', 'hard'] as HexDifficulty[]).map((d) => (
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
          <label className="setting-row setting-toggle">
            <span>Pie Rule (Swap on turn 2)</span>
            <input
              type="checkbox"
              checked={prefs.pieRule}
              onChange={(e) => updatePrefs({ pieRule: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Take turns claiming hexagons to build an unbroken bridge between your two colored edges.
            Hex can <strong>never end in a draw</strong>!
          </p>
          <ul>
            <li>
              <strong>Orange (Player 1):</strong> Connect the <strong>Top</strong> edge to the{' '}
              <strong>Bottom</strong> edge.
            </li>
            <li>
              <strong>Blue (Player 2 / AI):</strong> Connect the <strong>Left</strong> edge to the{' '}
              <strong>Right</strong> edge.
            </li>
            <li>
              <strong>Pie Rule:</strong> On turn 2, Player 2 may swap and claim Player 1&apos;s
              opening move (mirrored to Blue) for a fair start.
            </li>
          </ul>
        </>
      }
    >
      <div className="hex-status-row">
        <div className="hex-status">
          {!state.over && (
            <span className={`hex-turn-chip ${state.turn === 1 ? 'p1' : 'p2'}`} />
          )}
          <span>
            {state.over
              ? winnerText
              : state.swapped && state.moveCount === 1
                ? t('ui.turnOf', { player: t('ui.orange') })
                : prefs.mode === 'ai'
                  ? state.turn === 1
                    ? `${t('ui.yourTurn')} (${t('ui.orange')})`
                    : t('ui.aiThinking')
                  : state.turn === 1
                    ? t('ui.turnOf', { player: t('ui.orange') })
                    : t('ui.turnOf', { player: t('ui.blue') })}
          </span>
        </div>

        {showSwapButton && (
          <button type="button" className="hex-swap-btn" onClick={handleSwap}>
            Swap (Pie Rule)
          </button>
        )}
      </div>

      <div className="hex-board-wrap">
        <svg
          className="hex-svg"
          viewBox={`0 0 ${geometry.width.toFixed(1)} ${geometry.height.toFixed(1)}`}
          role="img"
          aria-label={`${state.size} by ${state.size} Hex board`}
        >
          {/* Colored target edge bars */}
          <line
            x1={geometry.bars.top.x1}
            y1={geometry.bars.top.y1}
            x2={geometry.bars.top.x2}
            y2={geometry.bars.top.y2}
            stroke="#f97316"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <line
            x1={geometry.bars.bottom.x1}
            y1={geometry.bars.bottom.y1}
            x2={geometry.bars.bottom.x2}
            y2={geometry.bars.bottom.y2}
            stroke="#f97316"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <line
            x1={geometry.bars.left.x1}
            y1={geometry.bars.left.y1}
            x2={geometry.bars.left.x2}
            y2={geometry.bars.left.y2}
            stroke="#3b82f6"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <line
            x1={geometry.bars.right.x1}
            y1={geometry.bars.right.y1}
            x2={geometry.bars.right.x2}
            y2={geometry.bars.right.y2}
            stroke="#3b82f6"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Hex cells */}
          {state.board.flatMap((row, r) =>
            row.map((cell, c) => {
              const { x, y } = geometry.centerOf(r, c);
              const key = `${r},${c}`;
              const isLast = state.lastMove?.[0] === r && state.lastMove?.[1] === c;
              const isWin = winSet.has(key);
              const playable = cell === 0 && humanTurn;
              const cls = [
                'hex-cell',
                cell === 1 ? 'p1' : cell === 2 ? 'p2' : '',
                playable ? 'playable' : '',
                isWin ? 'win' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <g
                  key={key}
                  onClick={playable ? () => handleMove(r, c) : undefined}
                  role={playable ? 'button' : undefined}
                  tabIndex={playable ? 0 : undefined}
                  aria-label={`Row ${r + 1} Column ${c + 1}${cell === 1 ? ' Orange' : cell === 2 ? ' Blue' : ''}`}
                  onKeyDown={
                    playable
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleMove(r, c);
                          }
                        }
                      : undefined
                  }
                >
                  <polygon
                    className={cls}
                    points={hexPolygonPoints(x, y, HEX_R - 1.6)}
                  />
                  {isLast && cell !== 0 && (
                    <circle cx={x} cy={y} r={5.5} fill="#ffffff" opacity={0.92} pointerEvents="none" />
                  )}
                </g>
              );
            }),
          )}
        </svg>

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

      <div className="hex-legend">
        <span className="hex-legend-item">
          <span className="hex-turn-chip p1" /> {t('ui.orange')}: ↕
        </span>
        <span className="hex-legend-item">
          <span className="hex-turn-chip p2" /> {t('ui.blue')}: ↔
        </span>
      </div>
    </GameShell>
  );
}
