import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyDotsBoxesMove,
  chooseDotsBoxesAI,
  countScores,
  createDotsBoxesState,
  type DotsBoxesDifficulty,
  type DotsBoxesState,
  type EdgeMove,
  type GridSize,
} from './engine';

interface DotsBoxesPrefs {
  mode: 'ai' | 'pvp';
  difficulty: DotsBoxesDifficulty;
  size: GridSize;
}

const UNIT = 64;
const PAD = 24;

export function AppDotsBoxes() {
  const t = useT();
  const [prefs, setPrefs] = useState<DotsBoxesPrefs>(() =>
    loadGamePrefs<DotsBoxesPrefs>('dotsboxes', {
      mode: 'ai',
      difficulty: 'medium',
      size: 4,
    }),
  );
  const saved = useSaved('dotsboxes');
  const [state, setState] = useState<DotsBoxesState>(() => saved.get<DotsBoxesState>('state', () =>
    createDotsBoxesState(prefs.size)));
  const [history, setHistory] = useState<DotsBoxesState[]>(() => saved.get<DotsBoxesState[]>('history', () => []));

  const updatePrefs = (patch: Partial<DotsBoxesPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('dotsboxes', next);
    if (
      (patch.mode && patch.mode !== prefs.mode) ||
      (patch.size && patch.size !== prefs.size)
    ) {
      setState(createDotsBoxesState(next.size));
      setHistory([]);
    }
  };

  const restart = useCallback(() => {
    setState(createDotsBoxesState(prefs.size));
    setHistory([]);
    sfx.tap();
  }, [prefs.size]);

  const finishCheck = useCallback(
    (next: DotsBoxesState) => {
      if (!next.over) return;
      const { p1, p2 } = countScores(next);
      const won = prefs.mode === 'ai' ? p1 > p2 : p1 !== p2;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      recordGameResult('dotsboxes', { won, score: p1 });
    },
    [prefs.mode],
  );

  const handleEdgeClick = (move: EdgeMove) => {
    if (state.over) return;
    if (prefs.mode === 'ai' && state.turn === 2) return;
    const next = applyDotsBoxesMove(state, move);
    if (next === state) return;
    setHistory((h) => [...h, state]);
    setState(next);
    if (next.lastClaimed.length > 0) {
      sfx.merge();
      vibrate(16);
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
      const pick = chooseDotsBoxesAI(state, prefs.difficulty);
      if (!pick) return;
      setState((curr) => {
        if (curr.over || curr.turn !== 2) return curr;
        const next = applyDotsBoxesMove(curr, pick);
        if (next.lastClaimed.length > 0) sfx.merge();
        else sfx.flip();
        finishCheck(next);
        return next;
      });
    }, 320);
    return () => window.clearTimeout(id);
  }, [prefs.mode, prefs.difficulty, state, finishCheck]);

  const scores = useMemo(() => countScores(state), [state]);
  const bestWins = loadGameStat('dotsboxes').wins;
  const viewSize = PAD * 2 + state.size * UNIT;
  const canInteract = !state.over && !(prefs.mode === 'ai' && state.turn === 2);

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

  const isLastEdge = (o: 'h' | 'v', r: number, c: number) =>
    state.lastEdge?.orientation === o &&
    state.lastEdge.r === r &&
    state.lastEdge.c === c;

  useSave('dotsboxes', state.lastEdge !== null && !state.over, { state, history: history });
  return (
    <GameShell
      title="Dots & Boxes"
      accent="#8b5cf6"
      iconUrl="./icon.svg"
      pills={[
        { label: prefs.mode === 'ai' ? 'You' : 'P1', value: scores.p1 },
        { label: prefs.mode === 'ai' ? 'AI' : 'P2', value: scores.p2 },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="dab-controls">
          <button
            type="button"
            className="btn-secondary dab-undo-btn"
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
            <span>{t('ui.gridSize')}</span>
            <div className="seg-group">
              {([4, 5, 6] as GridSize[]).map((sz) => (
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
              {(['easy', 'medium', 'hard'] as DotsBoxesDifficulty[]).map((d) => (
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
            Take turns connecting two adjacent dots with a horizontal or vertical line.
          </p>
          <ul>
            <li>
              <strong>Claiming boxes:</strong> Completing the 4th side of a box claims it in your
              color and grants you an extra turn!
            </li>
            <li>
              <strong>Strategy:</strong> Avoid drawing the 3rd side of a box unless you have to —
              otherwise your opponent can sweep an entire chain.
            </li>
            <li>
              <strong>Winning:</strong> Whoever claims the most boxes when the grid is full wins.
            </li>
          </ul>
        </>
      }
    >
      <div className="dab-status">
        <span className={`dab-turn-dot p${state.turn}`} />
        <span>{turnText}</span>
        {state.notice && <span className="dab-notice">{state.notice}</span>}
      </div>

      <div className="dab-board-wrap">
        <svg
          className="dab-svg"
          viewBox={`0 0 ${viewSize} ${viewSize}`}
          role="img"
          aria-label={`${state.size} by ${state.size} Dots and Boxes board`}
        >
          {/* Claimed Boxes */}
          {state.boxes.map((row, r) =>
            row.map((owner, c) => {
              if (owner === 0) return null;
              const x = PAD + c * UNIT;
              const y = PAD + r * UNIT;
              const isFresh = state.lastClaimed.some(([cr, cc]) => cr === r && cc === c);
              const label =
                prefs.mode === 'ai' ? (owner === 1 ? 'Y' : 'AI') : owner === 1 ? '1' : '2';
              return (
                <g key={`box-${r}-${c}`}>
                  <rect
                    x={x + 5}
                    y={y + 5}
                    width={UNIT - 10}
                    height={UNIT - 10}
                    rx={10}
                    className={`dab-box p${owner}${isFresh ? ' fresh' : ''}`}
                  />
                  <text
                    x={x + UNIT / 2}
                    y={y + UNIT / 2 + 1}
                    className={`dab-box-label p${owner}`}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {label}
                  </text>
                </g>
              );
            }),
          )}

          {/* Horizontal Edges */}
          {state.hEdges.map((row, r) =>
            row.map((owner, c) => {
              const x1 = PAD + c * UNIT;
              const y1 = PAD + r * UNIT;
              const x2 = x1 + UNIT;
              const move: EdgeMove = { orientation: 'h', r, c };
              const last = isLastEdge('h', r, c);
              const interactive = owner === 0 && canInteract;
              return (
                <g
                  key={`h-${r}-${c}`}
                  className={`dab-edge-group${interactive ? ' interactive' : ''}`}
                  onClick={() => interactive && handleEdgeClick(move)}
                  onKeyDown={(e) => {
                    if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      handleEdgeClick(move);
                    }
                  }}
                  role={interactive ? 'button' : undefined}
                  tabIndex={interactive ? 0 : undefined}
                  aria-label={
                    interactive ? `Draw horizontal line at row ${r + 1}, column ${c + 1}` : undefined
                  }
                >
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y1}
                    className={
                      owner === 0
                        ? 'dab-edge-empty'
                        : `dab-edge-claimed p${owner}${last ? ' last' : ''}`
                    }
                  />
                  {interactive && (
                    <rect
                      x={x1 + 8}
                      y={y1 - 15}
                      width={UNIT - 16}
                      height={30}
                      className="dab-hitbox"
                    />
                  )}
                </g>
              );
            }),
          )}

          {/* Vertical Edges */}
          {state.vEdges.map((row, r) =>
            row.map((owner, c) => {
              const x1 = PAD + c * UNIT;
              const y1 = PAD + r * UNIT;
              const y2 = y1 + UNIT;
              const move: EdgeMove = { orientation: 'v', r, c };
              const last = isLastEdge('v', r, c);
              const interactive = owner === 0 && canInteract;
              return (
                <g
                  key={`v-${r}-${c}`}
                  className={`dab-edge-group${interactive ? ' interactive' : ''}`}
                  onClick={() => interactive && handleEdgeClick(move)}
                  onKeyDown={(e) => {
                    if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      handleEdgeClick(move);
                    }
                  }}
                  role={interactive ? 'button' : undefined}
                  tabIndex={interactive ? 0 : undefined}
                  aria-label={
                    interactive ? `Draw vertical line at row ${r + 1}, column ${c + 1}` : undefined
                  }
                >
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x1}
                    y2={y2}
                    className={
                      owner === 0
                        ? 'dab-edge-empty'
                        : `dab-edge-claimed p${owner}${last ? ' last' : ''}`
                    }
                  />
                  {interactive && (
                    <rect
                      x={x1 - 15}
                      y={y1 + 8}
                      width={30}
                      height={UNIT - 16}
                      className="dab-hitbox"
                    />
                  )}
                </g>
              );
            }),
          )}

          {/* Dots */}
          {Array.from({ length: state.size + 1 }, (_, r) =>
            Array.from({ length: state.size + 1 }, (_, c) => (
              <circle
                key={`dot-${r}-${c}`}
                cx={PAD + c * UNIT}
                cy={PAD + r * UNIT}
                r={6.5}
                className="dab-dot"
              />
            )),
          )}
        </svg>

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
