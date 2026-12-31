import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  DEFAULT_KOMI,
  applyGoMove,
  applyGoPass,
  applyGoResign,
  chooseGoAI,
  createGoState,
  getStarPoints,
  isLegalGoMove,
  type GoBoardSize,
  type GoDifficulty,
  type GoState,
} from './engine';

interface GoPrefs {
  mode: 'ai' | 'pvp';
  difficulty: GoDifficulty;
  size: GoBoardSize;
  showCoords: boolean;
}

// Standard Go column letters (skips 'I')
const GO_COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'];
const BOARD_SIZES: GoBoardSize[] = [9, 13, 19];

function getDefaultBoardSize(): GoBoardSize {
  if (typeof window !== 'undefined' && window.innerWidth >= 768) {
    return 19;
  }
  return 9;
}

export function AppGo() {
  const t = useT();
  const [prefs, setPrefs] = useState<GoPrefs>(() =>
    loadGamePrefs<GoPrefs>('go', {
      mode: 'ai',
      difficulty: 'medium',
      size: getDefaultBoardSize(),
      showCoords: true,
    }),
  );

  const saved = useSaved('go');
  const [history, setHistory] = useState<GoState[]>(() => saved.get<GoState[]>('history', () => [createGoState(prefs.size, DEFAULT_KOMI)]));
  const [hoverPos, setHoverPos] = useState<[number, number] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const state = history[history.length - 1];
  const isAiTurn = prefs.mode === 'ai' && !state.over && state.turn === 2;

  const restart = useCallback(
    (nextSize?: GoBoardSize) => {
      const targetSize = nextSize ?? prefs.size;
      setHistory([createGoState(targetSize, DEFAULT_KOMI)]);
      setHoverPos(null);
      setNotice(null);
      setBannerDismissed(false);
      sfx.tap();
    },
    [prefs.size],
  );

  const updatePrefs = (patch: Partial<GoPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('go', next);
    if ((patch.size && patch.size !== prefs.size) || (patch.mode && patch.mode !== prefs.mode)) {
      setHistory([createGoState(next.size, DEFAULT_KOMI)]);
      setHoverPos(null);
      setNotice(null);
      setBannerDismissed(false);
    }
  };

  const recordFinish = useCallback(
    (next: GoState) => {
      if (!next.over) return;
      const winner: 1 | 2 = next.resignedBy
        ? next.resignedBy === 1
          ? 2
          : 1
        : (next.score?.winner ?? 2);
      const won = prefs.mode === 'ai' ? winner === 1 : true;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      const scoreVal = next.score ? Math.round(next.score.blackTotal) : next.captures.black;
      recordGameResult('go', { won, score: scoreVal });
    },
    [prefs.mode],
  );

  const handleIntersectionClick = (r: number, c: number) => {
    if (state.over || isAiTurn) return;

    const check = isLegalGoMove(state, r, c);
    if (!check.legal) {
      if (check.reason === 'ko') {
        setNotice('Ko rule: cannot immediately recreate the previous board state.');
        sfx.lose();
      } else if (check.reason === 'suicide') {
        setNotice('Illegal move: suicide is not allowed.');
        sfx.lose();
      }
      return;
    }

    setNotice(null);
    setHistory((prev) => {
      const curr = prev[prev.length - 1];
      const next = applyGoMove(curr, r, c);
      if (next === curr) return prev;
      const captured =
        next.captures.black > curr.captures.black || next.captures.white > curr.captures.white;
      if (captured) {
        sfx.merge();
        vibrate(18);
      } else {
        sfx.flip();
        vibrate(10);
      }
      return [...prev, next];
    });
  };

  const handlePass = () => {
    if (state.over || isAiTurn) return;
    setNotice(null);
    setHistory((prev) => {
      const curr = prev[prev.length - 1];
      const next = applyGoPass(curr);
      sfx.tap();
      if (next.over) {
        setBannerDismissed(false);
        recordFinish(next);
      } else {
        setNotice(`${curr.turn === 1 ? 'Black' : 'White'} passed.`);
      }
      return [...prev, next];
    });
  };

  const handleResign = () => {
    if (state.over || isAiTurn) return;
    setNotice(null);
    setBannerDismissed(false);
    setHistory((prev) => {
      const curr = prev[prev.length - 1];
      const next = applyGoResign(curr, curr.turn);
      recordFinish(next);
      return [...prev, next];
    });
  };

  const handleUndo = () => {
    if (history.length <= 1 || isAiTurn) return;
    setNotice(null);
    setBannerDismissed(false);
    sfx.tap();
    setHistory((prev) => {
      if (prev.length <= 1) return prev;
      if (prefs.mode === 'ai') {
        const steps = prev.length >= 3 && prev[prev.length - 1].turn === 1 ? 2 : 1;
        return prev.slice(0, Math.max(1, prev.length - steps));
      }
      return prev.slice(0, prev.length - 1);
    });
  };

  // AI turn effect
  useEffect(() => {
    if (!isAiTurn) return;
    const id = window.setTimeout(() => {
      const pick = chooseGoAI(state, prefs.difficulty);
      setHistory((prev) => {
        const curr = prev[prev.length - 1];
        if (curr.over || curr.turn !== 2) return prev;
        if (pick.type === 'pass') {
          const next = applyGoPass(curr);
          sfx.tap();
          if (next.over) {
            setBannerDismissed(false);
            recordFinish(next);
          } else {
            setNotice('White (AI) passed.');
          }
          return [...prev, next];
        }
        const next = applyGoMove(curr, pick.r, pick.c);
        if (next === curr) {
          const fallback = applyGoPass(curr);
          if (fallback.over) {
            setBannerDismissed(false);
            recordFinish(fallback);
          }
          return [...prev, fallback];
        }
        const captured = next.captures.white > curr.captures.white;
        if (captured) sfx.merge();
        else sfx.flip();
        setNotice(null);
        return [...prev, next];
      });
    }, 220);
    return () => window.clearTimeout(id);
  }, [isAiTurn, state, prefs.difficulty, recordFinish]);

  const starPoints = useMemo(() => getStarPoints(state.size), [state.size]);
  const bestWins = loadGameStat('go').wins;

  // SVG coordinate layout
  const pad = prefs.showCoords ? 36 : 20;
  const cell = state.size === 19 ? 34 : state.size === 13 ? 44 : 56;
  const boardSpan = (state.size - 1) * cell;
  const viewSize = boardSpan + pad * 2;
  const stoneR = cell * 0.46;
  const starR = state.size === 19 ? 3.5 : 4.2;

  const winnerColor: 1 | 2 | null = state.over
    ? state.resignedBy
      ? state.resignedBy === 1
        ? 2
        : 1
      : (state.score?.winner ?? null)
    : null;

  const diffLabel = (d: GoDifficulty) =>
    d === 'easy' ? t('ui.easy') : d === 'medium' ? t('ui.medium') : t('ui.hard');

  const winnerName = winnerColor === 1 ? t('ui.black') : t('ui.white');

  const bannerTitle = !state.over
    ? ''
    : state.resignedBy
      ? t('ui.winnerWins', { winner: winnerName })
      : `${t('ui.winnerWins', { winner: winnerName })} (+${state.score?.margin ?? 0})`;

  const statusText = (() => {
    if (notice) return notice;
    if (state.over) {
      if (state.resignedBy) {
        return t('ui.winnerWins', { winner: winnerName });
      }
      if (state.score) {
        return `${t('ui.black')} ${state.score.blackTotal} — ${t('ui.white')} ${state.score.whiteTotal} (${t('ui.komi')} ${state.komi})`;
      }
    }
    if (prefs.mode === 'ai') {
      return state.turn === 1
        ? `${t('ui.yourTurn')} (${t('ui.black')})`
        : `${t('ui.aiThinking')} (${t('ui.white')})`;
    }
    return t('ui.turnOf', { player: state.turn === 1 ? t('ui.black') : t('ui.white') });
  })();

  useSave('go', history.length > 1 && !state.over, { history: history });
  return (
    <GameShell
      title="Go"
      accent="#84cc16"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Black Cap', value: state.captures.black },
        { label: 'White Cap', value: state.captures.white },
        { label: 'Move', value: state.moveCount },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="go-hud-controls">
          <div className="seg-group" role="group" aria-label={t('ui.boardSize')}>
            {BOARD_SIZES.map((sz) => (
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
      onRestart={() => restart()}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.boardSize')}</span>
            <div className="seg-group">
              {BOARD_SIZES.map((sz) => (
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
              {(['easy', 'medium', 'hard'] as GoDifficulty[]).map((d) => (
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
            <span>Show coordinates (A–T, 1–19)</span>
            <input
              type="checkbox"
              checked={prefs.showCoords}
              onChange={(e) => updatePrefs({ showCoords: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Place Black and White stones on intersections to surround territory and capture opposing
            groups with zero liberties. Play on 9×9, 13×13, or the full 19×19 desktop board!
          </p>
          <ul>
            <li><strong>Capture:</strong> Surround all adjacent orthogonal intersections (liberties) of an opponent&apos;s group to remove it.</li>
            <li><strong>No Suicide &amp; Ko:</strong> You cannot place a stone with 0 liberties unless it captures, nor immediately recreate the exact previous board position.</li>
            <li><strong>Scoring:</strong> Two consecutive passes end the game. Scored by Chinese Area Rules (stones + enclosed territory, plus 6.5 Komi for White).</li>
          </ul>
        </>
      }
    >
      <div className="go-status-row">
        <span className={`go-turn-dot ${state.turn === 1 ? 'black' : 'white'}`} />
        <span className="go-status-text">{statusText}</span>
      </div>

      {state.size === 19 && (
        <div className="go-mobile-tip">19×19 full board — pan horizontally on small screens or play on desktop</div>
      )}

      <div className={`go-board-scroll size-${state.size}`}>
        <div className={`go-board-wrap size-${state.size}`}>
          <svg
            viewBox={`0 0 ${viewSize} ${viewSize}`}
            className="go-svg"
            role="grid"
            aria-label={`${state.size} by ${state.size} Go board`}
            onMouseLeave={() => setHoverPos(null)}
          >
            <defs>
              <radialGradient id="go-stone-b" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="55%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#020617" />
              </radialGradient>
              <radialGradient id="go-stone-w" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="72%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </radialGradient>
              <filter id="go-stone-shadow" x="-15%" y="-15%" width="140%" height="140%">
                <feDropShadow dx="1" dy="1.8" stdDeviation="1.6" floodColor="#1c1105" floodOpacity="0.38" />
              </filter>
            </defs>

            {/* Grid lines */}
            <g stroke="#4a3219" strokeWidth={state.size === 19 ? 1.2 : 1.5} opacity="0.85">
              {Array.from({ length: state.size }, (_, i) => {
                const pos = pad + i * cell;
                return (
                  <g key={i}>
                    <line x1={pad} y1={pos} x2={pad + boardSpan} y2={pos} />
                    <line x1={pos} y1={pad} x2={pos} y2={pad + boardSpan} />
                  </g>
                );
              })}
            </g>

            {/* Outer border frame */}
            <rect
              x={pad}
              y={pad}
              width={boardSpan}
              height={boardSpan}
              fill="none"
              stroke="#3b2611"
              strokeWidth={state.size === 19 ? 2 : 2.4}
            />

            {/* Star points (Hoshi) */}
            {starPoints.map(([sr, sc]) => (
              <circle
                key={`star-${sr}-${sc}`}
                cx={pad + sc * cell}
                cy={pad + sr * cell}
                r={starR}
                fill="#3b2611"
              />
            ))}

            {/* Coordinate labels */}
            {prefs.showCoords && (
              <g
                fill="#4a3219"
                fontSize={state.size === 19 ? 12 : 13}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="central"
                opacity="0.82"
              >
                {Array.from({ length: state.size }, (_, i) => {
                  const pos = pad + i * cell;
                  const rankNum = state.size - i;
                  return (
                    <g key={`coord-${i}`}>
                      <text x={pos} y={pad - 20}>
                        {GO_COLS[i]}
                      </text>
                      <text x={pos} y={pad + boardSpan + 20}>
                        {GO_COLS[i]}
                      </text>
                      <text x={pad - 20} y={pos}>
                        {rankNum}
                      </text>
                      <text x={pad + boardSpan + 20} y={pos}>
                        {rankNum}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Hover ghost stone preview */}
            {hoverPos &&
              !state.over &&
              !isAiTurn &&
              state.board[hoverPos[0]][hoverPos[1]] === 0 && (
                <circle
                  cx={pad + hoverPos[1] * cell}
                  cy={pad + hoverPos[0] * cell}
                  r={stoneR}
                  fill={state.turn === 1 ? '#0f172a' : '#ffffff'}
                  opacity={state.turn === 1 ? 0.35 : 0.55}
                  pointerEvents="none"
                />
              )}

            {/* Placed stones & territory markers */}
            {state.board.flatMap((row, r) =>
              row.map((stone, c) => {
                const cx = pad + c * cell;
                const cy = pad + r * cell;
                const isLast =
                  state.lastMove?.type === 'place' &&
                  state.lastMove.r === r &&
                  state.lastMove.c === c;
                const terr = state.over ? state.score?.territoryMap[r][c] : 0;

                return (
                  <g key={`pt-${r}-${c}`}>
                    {stone !== 0 && (
                      <>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={stoneR}
                          fill={stone === 1 ? 'url(#go-stone-b)' : 'url(#go-stone-w)'}
                          stroke={stone === 2 ? '#94a3b8' : 'none'}
                          strokeWidth={stone === 2 ? 0.9 : 0}
                          filter="url(#go-stone-shadow)"
                          pointerEvents="none"
                        />
                        {isLast && (
                          <circle
                            cx={cx}
                            cy={cy}
                            r={stoneR * 0.42}
                            fill="none"
                            stroke={stone === 1 ? '#a3e635' : '#4d7c0f'}
                            strokeWidth={state.size === 19 ? 2.2 : 2.6}
                            pointerEvents="none"
                          />
                        )}
                      </>
                    )}

                    {stone === 0 && terr !== 0 && (
                      <rect
                        x={cx - cell * 0.16}
                        y={cy - cell * 0.16}
                        width={cell * 0.32}
                        height={cell * 0.32}
                        rx={2}
                        fill={terr === 1 ? '#0f172a' : '#ffffff'}
                        stroke={terr === 1 ? '#f8fafc' : '#334155'}
                        strokeWidth={1.2}
                        opacity={0.92}
                        pointerEvents="none"
                      />
                    )}

                    {/* Interactive hit target */}
                    <rect
                      x={cx - cell / 2}
                      y={cy - cell / 2}
                      width={cell}
                      height={cell}
                      fill="transparent"
                      className={!state.over && !isAiTurn && stone === 0 ? 'go-hit' : undefined}
                      onMouseEnter={() => setHoverPos([r, c])}
                      onClick={() => handleIntersectionClick(r, c)}
                      role="button"
                      tabIndex={-1}
                      aria-label={`${GO_COLS[c]}${state.size - r}`}
                    />
                  </g>
                );
              }),
            )}
          </svg>

          {state.over && !bannerDismissed && (
            <div className="board-banner">
              <h2>{bannerTitle}</h2>
              {state.score && (
                <div className="go-score-breakdown">
                  <div>
                    <strong>{t('ui.black')}:</strong> {state.score.blackStones} +{' '}
                    {state.score.blackTerritory} = <strong>{state.score.blackTotal}</strong>
                  </div>
                  <div>
                    <strong>{t('ui.white')}:</strong> {state.score.whiteStones} +{' '}
                    {state.score.whiteTerritory} + {state.komi} ({t('ui.komi')}) ={' '}
                    <strong>{state.score.whiteTotal}</strong>
                  </div>
                </div>
              )}
              <div className="board-banner-actions">
                <button type="button" className="btn-primary" onClick={() => restart()}>
                  {t('ui.playAgain')}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setBannerDismissed(true)}
                >
                  {t('ui.continue')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="go-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={handlePass}
          disabled={state.over || isAiTurn}
        >
          {t('ui.pass')}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={handleUndo}
          disabled={history.length <= 1 || isAiTurn}
        >
          {t('ui.undo')}
        </button>
        <button
          type="button"
          className="btn-secondary go-resign-btn"
          onClick={handleResign}
          disabled={state.over || isAiTurn}
        >
          {t('ui.resign')}
        </button>
        {state.over && bannerDismissed && (
          <button type="button" className="btn-primary" onClick={() => restart()}>
            {t('ui.newGame')}
          </button>
        )}
      </div>
    </GameShell>
  );
}
