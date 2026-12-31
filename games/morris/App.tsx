import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyMorrisAction,
  canFly,
  chooseMorrisAI,
  countPieces,
  createMorrisState,
  getCapturableTargets,
  getValidDestinations,
  MORRIS_POINTS,
  type MorrisAction,
  type MorrisDifficulty,
  type MorrisState,
} from './engine';

interface MorrisPrefs {
  mode: 'ai' | 'pvp';
  difficulty: MorrisDifficulty;
  allowFlying: boolean;
}

// SVG board coordinate mapping: grid 0..6 -> SVG 14..186 (viewBox 0 0 200 200)
const pt = (idx: number): [number, number] => {
  const [gx, gy] = MORRIS_POINTS[idx];
  return [18 + gx * 27.333, 18 + gy * 27.333];
};

const BOARD_LINES: ReadonlyArray<[number, number]> = [
  // Outer square
  [0, 2], [2, 4], [4, 6], [6, 0],
  // Middle square
  [8, 10], [10, 12], [12, 14], [14, 8],
  // Inner square
  [16, 18], [18, 20], [20, 22], [22, 16],
  // Spokes
  [1, 17], [3, 19], [5, 21], [7, 23],
];

export function AppMorris() {
  const t = useT();
  const [prefs, setPrefs] = useState<MorrisPrefs>(() =>
    loadGamePrefs<MorrisPrefs>('morris', { mode: 'ai', difficulty: 'medium', allowFlying: true }),
  );
  const saved = useSaved('morris');
  const [state, setState] = useState<MorrisState>(() => saved.get<MorrisState>('state', () => createMorrisState(prefs.allowFlying)));
  const [history, setHistory] = useState<MorrisState[]>(() => saved.get<MorrisState[]>('history', () => []));
  const [selected, setSelected] = useState<number | null>(null);

  const updatePrefs = (patch: Partial<MorrisPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('morris', next);
    if (patch.mode !== undefined && patch.mode !== prefs.mode) {
      setState(createMorrisState(next.allowFlying));
      setHistory([]);
      setSelected(null);
    } else if (patch.allowFlying !== undefined && patch.allowFlying !== prefs.allowFlying) {
      setState((curr) => ({ ...curr, allowFlying: next.allowFlying }));
    }
  };

  const restart = useCallback(() => {
    setState(createMorrisState(prefs.allowFlying));
    setHistory([]);
    setSelected(null);
    sfx.tap();
  }, [prefs.allowFlying]);

  const finishCheck = useCallback(
    (next: MorrisState) => {
      if (!next.over || !next.winner) return;
      const won = prefs.mode === 'ai' ? next.winner === 1 : true;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      const counts = countPieces(next.board);
      recordGameResult('morris', { won, score: counts.p1 });
    },
    [prefs.mode],
  );

  const commitAction = useCallback(
    (action: MorrisAction, recordUndo: boolean) => {
      setState((curr) => {
        const next = applyMorrisAction(curr, action);
        if (next === curr) return curr;
        if (recordUndo) {
          setHistory((h) => [...h.slice(-30), curr]);
        }
        if (action.type === 'capture') {
          sfx.clear();
          vibrate(18);
        } else if (next.phase === 'capture') {
          sfx.merge();
          vibrate([15, 25, 15]);
        } else {
          sfx.flip();
          vibrate(10);
        }
        finishCheck(next);
        return next;
      });
      setSelected(null);
    },
    [finishCheck],
  );

  const isAITurn = prefs.mode === 'ai' && state.turn === 2 && !state.over;

  useEffect(() => {
    if (!isAITurn) return;
    const delay = state.phase === 'capture' ? 420 : 380;
    const id = window.setTimeout(() => {
      const action = chooseMorrisAI(state, prefs.difficulty);
      if (!action) return;
      commitAction(action, false);
    }, delay);
    return () => window.clearTimeout(id);
  }, [isAITurn, state, prefs.difficulty, commitAction]);

  const handlePointClick = (idx: number) => {
    if (state.over || isAITurn) return;

    if (state.phase === 'capture') {
      const opp = state.turn === 1 ? 2 : 1;
      const targets = getCapturableTargets(state.board, opp);
      if (targets.includes(idx)) {
        commitAction({ type: 'capture', target: idx }, true);
      }
      return;
    }

    if (state.phase === 'placing') {
      if (state.board[idx] === 0) {
        commitAction({ type: 'place', to: idx }, true);
      }
      return;
    }

    // Moving phase
    if (state.board[idx] === state.turn) {
      const dests = getValidDestinations(state, idx);
      if (dests.length > 0) {
        setSelected((prev) => (prev === idx ? null : idx));
        sfx.tap();
      }
      return;
    }

    if (selected !== null && state.board[idx] === 0) {
      const dests = getValidDestinations(state, selected);
      if (dests.includes(idx)) {
        commitAction({ type: 'move', from: selected, to: idx }, true);
      }
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || isAITurn) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelected(null);
    sfx.tap();
  };

  const counts = useMemo(() => countPieces(state.board), [state.board]);

  const validDestinations = useMemo(() => {
    if (state.over || isAITurn || state.phase !== 'moving' || selected === null) {
      return new Set<number>();
    }
    return new Set(getValidDestinations(state, selected));
  }, [state, isAITurn, selected]);

  const capturableSet = useMemo(() => {
    if (state.over || isAITurn || state.phase !== 'capture') return new Set<number>();
    const opp = state.turn === 1 ? 2 : 1;
    return new Set(getCapturableTargets(state.board, opp));
  }, [state, isAITurn]);

  const bestWins = loadGameStat('morris').wins;

  const diffLabel = (d: MorrisDifficulty) =>
    d === 'easy' ? t('ui.easy') : d === 'medium' ? t('ui.medium') : t('ui.hard');

  const p1Label = prefs.mode === 'ai' ? `${t('ui.light')} (${t('ui.you')})` : t('ui.light');
  const p2Label = prefs.mode === 'ai' ? `${t('ui.dark')} (${t('ui.ai')})` : t('ui.dark');
  const currentLabel = state.turn === 1 ? p1Label : p2Label;
  const isFlyingNow = !state.over && state.phase === 'moving' && canFly(state, state.turn);

  const winnerText =
    state.winner === 1
      ? prefs.mode === 'ai'
        ? t('ui.youWin')
        : t('ui.winnerWins', { winner: t('ui.light') })
      : prefs.mode === 'ai'
        ? t('ui.aiWins')
        : t('ui.winnerWins', { winner: t('ui.dark') });

  const statusText = state.over
    ? winnerText
    : isAITurn
      ? t('ui.aiThinking')
      : state.phase === 'capture'
        ? `${currentLabel}: Mill formed! Tap an opponent piece to remove`
        : state.phase === 'placing'
          ? `${t('ui.turnOf', { player: currentLabel })} (${state.unplaced[state.turn]})`
          : isFlyingNow
            ? `${t('ui.turnOf', { player: currentLabel })}`
            : t('ui.turnOf', { player: currentLabel });

  useSave('morris', state.lastMove !== null && !state.over, { state, history: history });
  return (
    <GameShell
      title="Nine Men's Morris"
      accent="#ca8a04"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Gold', value: counts.p1 + state.unplaced[1] },
        { label: 'Dark', value: counts.p2 + state.unplaced[2] },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="morris-actions-bar">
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
            className="btn-secondary"
            onClick={handleUndo}
            disabled={history.length === 0 || isAITurn}
          >
            {t('ui.undo')}
          </button>
        </div>
      }
      onRestart={restart}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.difficulty')}</span>
            <div className="seg-group">
              {(['easy', 'medium', 'hard'] as MorrisDifficulty[]).map((d) => (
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
            <span>Flying rule (jump anywhere with 3 pieces)</span>
            <input
              type="checkbox"
              checked={prefs.allowFlying}
              onChange={(e) => updatePrefs({ allowFlying: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Form <strong>Mills</strong> (3 of your pieces in a straight line) to remove your
            opponent&apos;s pieces from the board.
          </p>
          <ul>
            <li>
              <strong>Phase 1 — Placing:</strong> Players take turns placing 9 pieces on any empty
              intersection.
            </li>
            <li>
              <strong>Phase 2 — Moving:</strong> Once all 9 pieces are placed, slide a piece along a
              line to an adjacent empty point.
            </li>
            <li>
              <strong>Phase 3 — Flying:</strong> When reduced to 3 pieces (if enabled in Settings),
              you may jump to any empty intersection.
            </li>
            <li>
              <strong>Capturing:</strong> Completing a Mill lets you remove any opponent piece not
              currently in a Mill (or any piece if all are in Mills).
            </li>
            <li>
              <strong>Winning:</strong> Reduce your opponent to 2 pieces or block all their legal
              moves.
            </li>
          </ul>
        </>
      }
    >
      <div className={`morris-status${state.phase === 'capture' ? ' capture' : ''}`}>
        {statusText}
      </div>

      <div className="morris-trays">
        <div className={`morris-tray${state.turn === 1 && !state.over ? ' active' : ''}`}>
          <span className="morris-tray-label">
            <span className="morris-swatch p1" />
            {p1Label}
          </span>
          <div className="morris-tray-pips" aria-label={`${state.unplaced[1]} unplaced gold pieces`}>
            {Array.from({ length: state.unplaced[1] }).map((_, i) => (
              <span key={i} className="morris-pip p1" />
            ))}
          </div>
        </div>
        <div className={`morris-tray${state.turn === 2 && !state.over ? ' active' : ''}`}>
          <span className="morris-tray-label">
            <span className="morris-swatch p2" />
            {p2Label}
          </span>
          <div className="morris-tray-pips" aria-label={`${state.unplaced[2]} unplaced dark pieces`}>
            {Array.from({ length: state.unplaced[2] }).map((_, i) => (
              <span key={i} className="morris-pip p2" />
            ))}
          </div>
        </div>
      </div>

      <div className="morris-board-wrap">
        <svg viewBox="0 0 200 200" className="morris-svg" role="img" aria-label="Nine Men's Morris board">
          <defs>
            <radialGradient id="morris-p1-grad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="60%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#a16207" />
            </radialGradient>
            <radialGradient id="morris-p2-grad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="60%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
          </defs>

          {BOARD_LINES.map(([a, b]) => {
            const [x1, y1] = pt(a);
            const [x2, y2] = pt(b);
            return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} className="morris-line" />;
          })}

          {state.lastMill && (() => {
            const [x1, y1] = pt(state.lastMill[0]);
            const [x2, y2] = pt(state.lastMill[2]);
            return <line x1={x1} y1={y1} x2={x2} y2={y2} className="morris-line mill-highlight" />;
          })()}

          {MORRIS_POINTS.map((_, idx) => {
            const [cx, cy] = pt(idx);
            const cell = state.board[idx];
            const isSelected = selected === idx;
            const isDest = validDestinations.has(idx);
            const isCapturable = capturableSet.has(idx);
            const isPlaceable = !state.over && !isAITurn && state.phase === 'placing' && cell === 0;
            const isMovablePiece =
              !state.over &&
              !isAITurn &&
              state.phase === 'moving' &&
              cell === state.turn &&
              getValidDestinations(state, idx).length > 0;
            const interactive = isPlaceable || isDest || isCapturable || isMovablePiece;
            const isLast = state.lastMove?.to === idx;

            return (
              <g key={idx} onClick={() => handlePointClick(idx)}>
                <circle cx={cx} cy={cy} r={3.2} className="morris-dot" />
                {isDest && <circle cx={cx} cy={cy} r={9.5} className="morris-target" />}
                {cell !== 0 && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={9.5}
                    className={`morris-piece p${cell}${isSelected ? ' selected' : ''}${isCapturable ? ' capturable' : ''}${isLast ? ' last' : ''}`}
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={14}
                  className={`morris-hit${interactive ? ' interactive' : ''}`}
                />
              </g>
            );
          })}
        </svg>

        {state.over && (
          <div className="board-banner">
            <h2>{winnerText}</h2>
            <p>
              {t('ui.light')} {counts.p1} — {t('ui.dark')} {counts.p2}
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
