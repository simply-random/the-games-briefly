import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/Icon';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import { createInitialState, move, type Direction, type State2048 } from './engine';

interface Prefs2048 {
  size: 4 | 5;
  target: 1024 | 2048 | 4096;
}

export function App2048() {
  const t = useT();
  const [prefs, setPrefs] = useState<Prefs2048>(() =>
    loadGamePrefs<Prefs2048>('2048', { size: 4, target: 2048 }),
  );
  const saved = useSaved('2048');
  const [state, setState] = useState<State2048>(() => saved.get<State2048>('state', () =>
    createInitialState(Math.random, prefs.size, prefs.target)));
  const [prevState, setPrevState] = useState<State2048 | null>(() => saved.get<State2048 | null>('prevState', () => null));
  const [best, setBest] = useState(() => loadGameStat('2048').bestScore ?? 0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const updatePrefs = (patch: Partial<Prefs2048>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('2048', next);
    setState(createInitialState(Math.random, next.size, next.target));
    setPrevState(null);
  };

  const handleMove = useCallback(
    (dir: Direction) => {
      setState((curr) => {
        const res = move(curr, dir);
        if (!res.moved) return curr;
        setPrevState(curr);
        if (res.gained > 0) {
          sfx.merge();
          vibrate(14);
        } else {
          sfx.tap();
        }
        if (res.state.score > best) {
          setBest(res.state.score);
          recordHighScore('2048', res.state.score);
        }
        if (res.state.won && !curr.won) {
          sfx.win();
          vibrate([30, 40, 60]);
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
    setState(createInitialState(Math.random, prefs.size, prefs.target));
    setPrevState(null);
    sfx.tap();
  }, [prefs.size, prefs.target]);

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

  useSave('2048', state.score > 0 && !state.over, { state, prevState });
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
            <Icon name="undo" size={14} /> {t('ui.undo')}
          </span>
        </button>
      }
      onRestart={restart}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.gridSize')}</span>
            <div className="seg-group">
              {([4, 5] as const).map((sz) => (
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
            <span>{t('ui.targetTile')}</span>
            <div className="seg-group">
              {([1024, 2048, 4096] as const).map((target) => (
                <button
                  key={target}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.target === target}
                  onClick={() => updatePrefs({ target })}
                >
                  {target}
                </button>
              ))}
            </div>
          </div>
        </>
      }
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
        style={{
          gridTemplateColumns: `repeat(${state.size}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${state.size}, minmax(0, 1fr))`,
        }}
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
            <h2>{t('ui.youWin')}</h2>
            <p>{t('ui.finalScore', { score: state.score.toLocaleString() })}</p>
            <div className="board-banner-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => setState((s) => ({ ...s, keepPlaying: true }))}
              >
                {t('ui.keepPlaying')}
              </button>
              <button type="button" className="btn-secondary" onClick={restart}>
                {t('ui.newGame')}
              </button>
            </div>
          </div>
        )}

        {state.over && (
          <div className="board-banner">
            <h2>{t('ui.noMovesLeft')}</h2>
            <p>{t('ui.finalScore', { score: state.score.toLocaleString() })}</p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={restart}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="hint-2048">Use Arrow keys / WASD or swipe on the board</p>
    </GameShell>
  );
}
