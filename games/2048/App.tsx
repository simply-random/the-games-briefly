import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { Icon } from '../../shared/Icon';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import { createInitialState, move, type Direction, type State2048 } from './engine';

export function App2048() {
  const [state, setState] = useState<State2048>(() => createInitialState());
  const [prevState, setPrevState] = useState<State2048 | null>(null);
  const [best, setBest] = useState(() => loadGameStat('2048').bestScore ?? 0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const handleMove = useCallback(
    (dir: Direction) => {
      setState((curr) => {
        const res = move(curr, dir);
        if (!res.moved) return curr;
        setPrevState(curr);
        if (res.gained > 0) sfx.merge();
        else sfx.tap();
        if (res.state.score > best) {
          setBest(res.state.score);
          recordHighScore('2048', res.state.score);
        }
        if (res.state.won && !curr.won) {
          sfx.win();
          recordGameResult('2048', { won: true, score: res.state.score });
        } else if (res.state.over && !curr.over) {
          sfx.lose();
          recordGameResult('2048', { won: res.state.won, score: res.state.score });
        }
        return res.state;
      });
    },
    [best],
  );

  const restart = useCallback(() => {
    setState(createInitialState());
    setPrevState(null);
    sfx.tap();
  }, []);

  const undo = () => {
    if (!prevState) return;
    setState(prevState);
    setPrevState(null);
    sfx.tap();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const map: Record<string, Direction> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        w: 'up',
        s: 'down',
        a: 'left',
        d: 'right',
        W: 'up',
        S: 'down',
        A: 'left',
        D: 'right',
      };
      const dir = map[e.key];
      if (dir) {
        e.preventDefault();
        handleMove(dir);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleMove]);

  return (
    <GameShell
      title="2048"
      accent="#f59e0b"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Score', value: state.score.toLocaleString() },
        { label: 'Best', value: best.toLocaleString() },
      ]}
      controls={
        <button type="button" className="btn-secondary" onClick={undo} disabled={!prevState}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Icon name="undo" size={14} /> Undo
          </span>
        </button>
      }
      onRestart={restart}
      helpContent={
        <>
          <p>Slide numbered tiles across the 4×4 grid. When two tiles with the same number collide, they merge into one!</p>
          <ul>
            <li><strong>Desktop:</strong> Arrow keys or WASD.</li>
            <li><strong>Touch:</strong> Swipe anywhere on the board.</li>
            <li><strong>Goal:</strong> Reach the <strong>2048</strong> tile — or keep playing for a higher score.</li>
          </ul>
        </>
      }
    >
      <div
        className="board-2048"
        onPointerDown={(e) => {
          touchStart.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (!touchStart.current) return;
          const dx = e.clientX - touchStart.current.x;
          const dy = e.clientY - touchStart.current.y;
          touchStart.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? 'right' : 'left');
          else handleMove(dy > 0 ? 'down' : 'up');
        }}
      >
        {state.grid.flatMap((row, r) =>
          row.map((val, c) => (
            <div
              key={`${r}-${c}`}
              className="tile-2048"
              data-v={val > 2048 ? 'high' : val || undefined}
            >
              {val > 0 ? val : ''}
            </div>
          )),
        )}

        {state.won && !state.keepPlaying && (
          <div className="board-banner">
            <h2>You reached 2048!</h2>
            <p>Score: {state.score.toLocaleString()}</p>
            <div className="board-banner-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => setState((s) => ({ ...s, keepPlaying: true }))}
              >
                Keep Playing
              </button>
              <button type="button" className="btn-secondary" onClick={restart}>
                New Game
              </button>
            </div>
          </div>
        )}

        {state.over && (
          <div className="board-banner">
            <h2>No Moves Left</h2>
            <p>Final score: {state.score.toLocaleString()}</p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={restart}>
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="hint-2048">Use Arrow keys / WASD or swipe on the board</p>
    </GameShell>
  );
}
