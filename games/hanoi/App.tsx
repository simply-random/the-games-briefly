import { useCallback, useEffect, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import {
  applyHanoiMove,
  canMoveDisc,
  createHanoiState,
  type HanoiPegIndex,
  type HanoiState,
} from './engine';

interface HanoiPrefs {
  numDiscs: number;
}

const DISC_COLORS = [
  '#f43f5e',
  '#f97316',
  '#eab308',
  '#10b981',
  '#06b6d4',
  '#3b82f6',
  '#6366f1',
  '#a855f7',
];

export function AppHanoi() {
  const [prefs, setPrefs] = useState<HanoiPrefs>(() =>
    loadGamePrefs<HanoiPrefs>('hanoi', { numDiscs: 4 }),
  );
  const [state, setState] = useState<HanoiState>(() => createHanoiState(prefs.numDiscs));
  const [history, setHistory] = useState<HanoiState[]>([]);
  const [selectedPeg, setSelectedPeg] = useState<HanoiPegIndex | null>(null);
  const [invalidPeg, setInvalidPeg] = useState<HanoiPegIndex | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const startNew = useCallback((numDiscs: number) => {
    setState(createHanoiState(numDiscs));
    setHistory([]);
    setSelectedPeg(null);
    setInvalidPeg(null);
    setElapsed(0);
  }, []);

  const restart = useCallback(() => {
    startNew(prefs.numDiscs);
    sfx.tap();
  }, [prefs.numDiscs, startNew]);

  const updatePrefs = (patch: Partial<HanoiPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('hanoi', next);
    if (patch.numDiscs !== undefined && patch.numDiscs !== prefs.numDiscs) {
      startNew(patch.numDiscs);
      sfx.tap();
    }
  };

  useEffect(() => {
    if (state.solved || state.moves === 0) return;
    const id = window.setInterval(() => {
      setElapsed((e) => e + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.solved, state.moves, state.numDiscs]);

  useEffect(() => {
    if (invalidPeg === null) return;
    const id = window.setTimeout(() => setInvalidPeg(null), 320);
    return () => window.clearTimeout(id);
  }, [invalidPeg]);

  const handlePegAction = useCallback(
    (pegIdx: HanoiPegIndex) => {
      if (state.solved) return;

      if (selectedPeg === null) {
        if (state.pegs[pegIdx].length > 0) {
          setSelectedPeg(pegIdx);
          sfx.tap();
          vibrate(8);
        }
        return;
      }

      if (selectedPeg === pegIdx) {
        setSelectedPeg(null);
        sfx.tap();
        return;
      }

      if (canMoveDisc(state, selectedPeg, pegIdx)) {
        const next = applyHanoiMove(state, selectedPeg, pegIdx);
        setHistory((h) => [...h, state]);
        setState(next);
        setSelectedPeg(null);
        if (next.solved) {
          sfx.win();
          vibrate([30, 40, 60]);
          recordGameResult('hanoi', { won: true, timeSec: elapsed, score: next.numDiscs });
        } else {
          sfx.flip();
          vibrate(12);
        }
      } else {
        setInvalidPeg(pegIdx);
        sfx.lose();
        vibrate(25);
        setSelectedPeg(null);
      }
    },
    [state, selectedPeg, elapsed],
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelectedPeg(null);
    sfx.tap();
  }, [history]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) return;

      if (e.key === '1' || e.key === '2' || e.key === '3') {
        e.preventDefault();
        handlePegAction((Number(e.key) - 1) as HanoiPegIndex);
      } else if (e.key === 'Escape') {
        setSelectedPeg(null);
      } else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePegAction, handleUndo]);

  const wins = loadGameStat('hanoi').wins;
  const isPerfect = state.solved && state.moves === state.optimalMoves;

  const statusText = state.solved
    ? isPerfect
      ? `Perfect! Solved in the minimum ${state.optimalMoves} moves!`
      : `Solved in ${state.moves} moves (optimal: ${state.optimalMoves})`
    : selectedPeg !== null
      ? `Holding top disc from Peg ${selectedPeg + 1} — choose a destination peg`
      : 'Move the entire stack to Peg 3 (click pegs or press 1, 2, 3)';

  return (
    <GameShell
      title="Towers of Hanoi"
      accent="#6366f1"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Moves', value: state.moves },
        { label: 'Optimal', value: state.optimalMoves },
        { label: 'Time', value: formatTime(elapsed) },
        { label: 'Wins', value: wins },
      ]}
      controls={
        <button
          type="button"
          className="btn-secondary han-undo-btn"
          onClick={handleUndo}
          disabled={history.length === 0 || state.solved}
        >
          Undo
        </button>
      }
      onRestart={restart}
      settingsContent={
        <div className="setting-row">
          <span>Number of discs</span>
          <div className="seg-group">
            {[3, 4, 5, 6, 7, 8].map((n) => (
              <button
                key={n}
                type="button"
                className="seg-btn"
                aria-pressed={prefs.numDiscs === n}
                onClick={() => updatePrefs({ numDiscs: n })}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      }
      helpContent={
        <>
          <p>
            Move all {state.numDiscs} discs from Peg 1 to Peg 3 following two simple rules:
          </p>
          <ul>
            <li>Only one top disc can be moved at a time.</li>
            <li>A larger disc can never be placed on top of a smaller disc.</li>
            <li>
              <strong>Optimal solution:</strong> With <em>n</em> discs, the minimum number of moves
              is 2<sup>n</sup> − 1 ({state.optimalMoves} for {state.numDiscs} discs).
            </li>
            <li>
              <strong>Shortcuts:</strong> Press <code>1</code>, <code>2</code>, or <code>3</code> to
              select source and destination pegs, or <code>Z</code> to undo.
            </li>
          </ul>
        </>
      }
    >
      <div className="han-status">{statusText}</div>

      <div className="han-board-wrap">
        <div className="han-pegs">
          {([0, 1, 2] as HanoiPegIndex[]).map((pegIdx) => {
            const discs = state.pegs[pegIdx];
            const isSelected = selectedPeg === pegIdx;
            const isValidTarget = selectedPeg !== null && canMoveDisc(state, selectedPeg, pegIdx);
            const isInvalid = invalidPeg === pegIdx;

            return (
              <button
                key={pegIdx}
                type="button"
                className={`han-peg${isSelected ? ' selected' : ''}${isValidTarget ? ' valid-target' : ''}${isInvalid ? ' invalid' : ''}${pegIdx === 2 ? ' goal' : ''}`}
                onClick={() => handlePegAction(pegIdx)}
                disabled={state.solved}
                aria-label={`Peg ${pegIdx + 1}, ${discs.length} discs${pegIdx === 2 ? ' (goal)' : ''}`}
              >
                <div className="han-peg-stage">
                  <div className="han-rod" aria-hidden="true" />
                  <div className="han-stack">
                    {discs.map((disc, idx) => {
                      const isTop = idx === discs.length - 1;
                      const widthPct = 28 + ((disc - 1) / Math.max(1, state.numDiscs - 1)) * 66;
                      const color = DISC_COLORS[(disc - 1) % DISC_COLORS.length];
                      return (
                        <div
                          key={disc}
                          className={`han-disc${isSelected && isTop ? ' lifted' : ''}`}
                          style={{
                            width: `${widthPct}%`,
                            background: `linear-gradient(180deg, color-mix(in srgb, ${color} 82%, white), ${color} 55%, color-mix(in srgb, ${color} 72%, black))`,
                          }}
                        >
                          <span className="han-disc-num">{disc}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="han-base-seg" />
                <span className="han-peg-label">
                  Peg {pegIdx + 1}
                  {pegIdx === 2 ? ' ★' : ''}
                </span>
              </button>
            );
          })}
        </div>

        {state.solved && (
          <div className="board-banner">
            <h2>{isPerfect ? 'Optimal Victory!' : 'Tower Complete!'}</h2>
            <p>
              {state.numDiscs} discs moved in {state.moves} moves (optimal: {state.optimalMoves}) ·{' '}
              {formatTime(elapsed)}
            </p>
            <div className="board-banner-actions">
              {state.numDiscs < 8 && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => updatePrefs({ numDiscs: state.numDiscs + 1 })}
                >
                  Try {state.numDiscs + 1} Discs
                </button>
              )}
              <button type="button" className="btn-primary" onClick={restart}>
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
