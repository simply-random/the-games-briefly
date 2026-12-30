import { useCallback, useEffect, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { Icon } from '../../shared/Icon';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import {
  countFlags,
  createBoard,
  DIFFICULTIES,
  revealCell,
  toggleFlag,
  type Difficulty,
  type MineState,
} from './engine';

interface MinePrefs {
  difficulty: Difficulty;
  chordClick: boolean;
}

export function AppMinesweeper() {
  const [prefs, setPrefs] = useState<MinePrefs>(() =>
    loadGamePrefs<MinePrefs>('minesweeper', { difficulty: 'easy', chordClick: true }),
  );
  const difficulty = prefs.difficulty;
  const [state, setState] = useState<MineState>(() => createBoard(prefs.difficulty));
  const [flagMode, setFlagMode] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [bestTime, setBestTime] = useState(() => loadGameStat('minesweeper').bestTimeSec);

  const updatePrefs = (patch: Partial<MinePrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('minesweeper', next);
    if (patch.difficulty && patch.difficulty !== prefs.difficulty) {
      setState(createBoard(patch.difficulty));
      setElapsed(0);
    }
  };

  useEffect(() => {
    if (state.status !== 'playing') return;
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [state.status]);

  const restart = useCallback(
    (diff: Difficulty = difficulty) => {
      if (diff !== difficulty) {
        const next = { ...prefs, difficulty: diff };
        setPrefs(next);
        saveGamePrefs('minesweeper', next);
      }
      setState(createBoard(diff));
      setElapsed(0);
      sfx.tap();
    },
    [difficulty, prefs],
  );

  const handleCellClick = (r: number, c: number) => {
    if (flagMode) {
      setState((curr) => {
        const next = toggleFlag(curr, r, c);
        if (next !== curr) {
          sfx.flag();
          vibrate(10);
        }
        return next;
      });
      return;
    }
    if (!prefs.chordClick && state.board[r]?.[c]?.revealed) return;
    setState((curr) => {
      const next = revealCell(curr, r, c);
      if (next === curr) return curr;
      if (next.status === 'won' && curr.status !== 'won') {
        sfx.win();
        vibrate([30, 40, 60]);
        const updated = recordGameResult('minesweeper', { won: true, timeSec: elapsed });
        setBestTime(updated.bestTimeSec);
      } else if (next.status === 'lost' && curr.status !== 'lost') {
        sfx.lose();
        vibrate(80);
        recordGameResult('minesweeper', { won: false });
      } else {
        sfx.tap();
      }
      return next;
    });
  };

  const handleRightClick = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    setState((curr) => {
      const next = toggleFlag(curr, r, c);
      if (next !== curr) sfx.flag();
      return next;
    });
  };

  const minesLeft = state.mines - countFlags(state);

  return (
    <GameShell
      title="Minesweeper"
      accent="#ef4444"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Mines', value: minesLeft },
        { label: 'Time', value: formatTime(elapsed) },
        ...(bestTime !== undefined ? [{ label: 'Best', value: formatTime(bestTime) }] : []),
      ]}
      controls={
        <div className="mine-toolbar">
          <div className="seg-group" role="group" aria-label="Difficulty">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                className="seg-btn"
                aria-pressed={difficulty === d}
                onClick={() => restart(d)}
              >
                {DIFFICULTIES[d].label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn-secondary"
            aria-pressed={flagMode}
            onClick={() => setFlagMode((m) => !m)}
            style={
              flagMode
                ? { borderColor: '#ef4444', color: '#ef4444' }
                : undefined
            }
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Icon name="flag" size={14} /> {flagMode ? 'Flagging' : 'Digging'}
            </span>
          </button>
        </div>
      }
      onRestart={() => restart(difficulty)}
      settingsContent={
        <>
          <div className="setting-row">
            <span>Board size</span>
            <div className="seg-group">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  className="seg-btn"
                  aria-pressed={difficulty === d}
                  onClick={() => updatePrefs({ difficulty: d })}
                >
                  {DIFFICULTIES[d].label}
                </button>
              ))}
            </div>
          </div>
          <label className="setting-row setting-toggle">
            <span>Tap revealed number to chord</span>
            <input
              type="checkbox"
              checked={prefs.chordClick}
              onChange={(e) => updatePrefs({ chordClick: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>Uncover all safe squares without detonating a hidden mine. Numbers tell you how many mines touch that square.</p>
          <ul>
            <li><strong>First click is always safe</strong> and opens a clear starting pocket.</li>
            <li><strong>Flagging:</strong> Right-click on desktop, or toggle <strong>Flagging</strong> mode on mobile.</li>
            <li><strong>Quick chord:</strong> Click a revealed number once you&apos;ve placed that many adjacent flags to clear its remaining neighbors.</li>
          </ul>
        </>
      }
    >
      <div className="mine-board-wrap">
        <div
          className="mine-grid"
          style={{ gridTemplateColumns: `repeat(${state.cols}, minmax(0, 1fr))` }}
        >
          {state.board.flatMap((row, r) =>
            row.map((cell, c) => {
              let content: React.ReactNode = '';
              if (cell.revealed) {
                if (cell.mine) content = '●';
                else if (cell.adjacent > 0) content = cell.adjacent;
              } else if (cell.flagged) {
                content = <Icon name="flag" size={13} />;
              }

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`mine-cell${cell.revealed ? ' revealed' : ''}${cell.flagged ? ' flagged' : ''}${cell.exploded ? ' exploded' : ''}`}
                  data-n={cell.revealed && !cell.mine && cell.adjacent > 0 ? cell.adjacent : undefined}
                  onClick={() => handleCellClick(r, c)}
                  onContextMenu={(e) => handleRightClick(e, r, c)}
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                >
                  {content}
                </button>
              );
            }),
          )}
        </div>

        {(state.status === 'won' || state.status === 'lost') && (
          <div className="board-banner">
            <h2>{state.status === 'won' ? 'Field Cleared!' : 'Boom!'}</h2>
            <p>
              {state.status === 'won'
                ? `Solved in ${formatTime(elapsed)}`
                : 'You uncovered a hidden mine.'}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => restart(difficulty)}>
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
