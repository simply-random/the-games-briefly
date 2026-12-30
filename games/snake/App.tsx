import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/Icon';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import {
  createSnakeState,
  getTickMs,
  isOpposite,
  stepSnake,
  type SnakeDir,
  type SnakeSpeed,
  type SnakeState,
} from './engine';

interface SnakePrefs {
  wrapWalls: boolean;
  speed: SnakeSpeed;
  size: 15 | 20 | 25;
}

export function AppSnake() {
  const t = useT();
  const [prefs, setPrefs] = useState<SnakePrefs>(() =>
    loadGamePrefs<SnakePrefs>('snake', { wrapWalls: false, speed: 'normal', size: 20 }),
  );
  const wrapWalls = prefs.wrapWalls;
  const [state, setState] = useState<SnakeState>(() =>
    createSnakeState(prefs.wrapWalls, Math.random, prefs.size),
  );
  const [best, setBest] = useState(() => loadGameStat('snake').bestScore ?? 0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dirQueue = useRef<SnakeDir[]>([]);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const updatePrefs = (patch: Partial<SnakePrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('snake', next);
    if (patch.size !== undefined || patch.wrapWalls !== undefined) {
      dirQueue.current = [];
      setState(createSnakeState(next.wrapWalls, Math.random, next.size));
    }
  };

  const restart = useCallback(
    (wrap = wrapWalls) => {
      dirQueue.current = [];
      if (wrap !== prefs.wrapWalls) {
        const next = { ...prefs, wrapWalls: wrap };
        setPrefs(next);
        saveGamePrefs('snake', next);
      }
      setState({ ...createSnakeState(wrap, Math.random, prefs.size), status: 'playing' });
      sfx.tap();
    },
    [wrapWalls, prefs],
  );

  const queueDir = useCallback((next: SnakeDir) => {
    setState((curr) => {
      if (curr.status === 'ready') {
        dirQueue.current = [next];
        return { ...curr, status: 'playing' };
      }
      if (curr.status !== 'playing') return curr;
      const last = dirQueue.current[dirQueue.current.length - 1] ?? curr.dir;
      if (next !== last && !isOpposite(last, next) && dirQueue.current.length < 2) {
        dirQueue.current.push(next);
      }
      return curr;
    });
  }, []);

  const togglePause = useCallback(() => {
    setState((curr) => {
      if (curr.status === 'playing') return { ...curr, status: 'paused' };
      if (curr.status === 'paused' || curr.status === 'ready') return { ...curr, status: 'playing' };
      return curr;
    });
  }, []);

  useEffect(() => {
    if (state.status !== 'playing') return;
    const ms = getTickMs(state.score, prefs.speed);
    const id = window.setInterval(() => {
      const nextDir = dirQueue.current.shift();
      setState((curr) => {
        const res = stepSnake(curr, nextDir);
        if (res.ate) {
          sfx.merge();
          vibrate(14);
          if (res.state.score > best) {
            setBest(res.state.score);
            recordHighScore('snake', res.state.score);
          }
        } else if (res.died) {
          sfx.lose();
          vibrate(70);
          recordGameResult('snake', { won: res.state.score >= 100, score: res.state.score });
        }
        return res.state;
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [state.status, state.score, best, prefs.speed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === ' ') {
        e.preventDefault();
        togglePause();
        return;
      }
      const map: Record<string, SnakeDir> = {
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
        queueDir(dir);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [queueDir, togglePause]);

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const px = 420;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== px * dpr) {
      canvas.width = px * dpr;
      canvas.height = px * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cell = px / state.size;
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content;
    const dark = metaTheme === 'dark' || (metaTheme !== 'light' && isDark);

    ctx.fillStyle = dark ? '#0b1220' : '#f1f5f9';
    ctx.fillRect(0, 0, px, px);

    // Subtle grid
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.06)';
    ctx.lineWidth = 1;
    for (let i = 1; i < state.size; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cell, 0);
      ctx.lineTo(i * cell, px);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cell);
      ctx.lineTo(px, i * cell);
      ctx.stroke();
    }

    // Food
    const fx = (state.food.x + 0.5) * cell;
    const fy = (state.food.y + 0.5) * cell;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(fx, fy, cell * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(fx - cell * 0.12, fy - cell * 0.12, cell * 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Snake
    state.snake.forEach((seg, idx) => {
      const pad = idx === 0 ? 1.5 : 2.5;
      const x = seg.x * cell + pad;
      const y = seg.y * cell + pad;
      const s = cell - pad * 2;
      const alpha = Math.max(0.45, 1 - idx * 0.015);
      ctx.fillStyle = idx === 0 ? '#22c55e' : `rgba(34, 197, 94, ${alpha})`;
      ctx.beginPath();
      ctx.roundRect(x, y, s, s, idx === 0 ? 6 : 5);
      ctx.fill();

      if (idx === 0) {
        ctx.fillStyle = '#0b1220';
        const eye = cell * 0.1;
        ctx.beginPath();
        ctx.arc(x + s * 0.35, y + s * 0.35, eye, 0, Math.PI * 2);
        ctx.arc(x + s * 0.65, y + s * 0.35, eye, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }, [state]);

  return (
    <GameShell
      title="Snake"
      accent="#22c55e"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Score', value: state.score },
        { label: 'Best', value: best },
        { label: 'Length', value: state.snake.length },
      ]}
      controls={
        <div className="snake-controls-row">
          <div className="seg-group" role="group" aria-label="Wall mode">
            <button
              type="button"
              className="seg-btn"
              aria-pressed={!wrapWalls}
              onClick={() => restart(false)}
            >
              Walls
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={wrapWalls}
              onClick={() => restart(true)}
            >
              Wrap
            </button>
          </div>
          <button type="button" className="btn-secondary" onClick={togglePause}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Icon name={state.status === 'playing' ? 'pause' : 'play'} size={14} />
              {state.status === 'playing'
                ? t('ui.pause')
                : state.status === 'ready'
                  ? t('ui.start')
                  : t('ui.resume')}
            </span>
          </button>
        </div>
      }
      onRestart={() => restart(wrapWalls)}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.speed')}</span>
            <div className="seg-group">
              {(['chill', 'normal', 'fast'] as SnakeSpeed[]).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.speed === sp}
                  onClick={() => updatePrefs({ speed: sp })}
                >
                  {sp === 'chill' ? t('ui.slow') : sp === 'normal' ? t('ui.normal') : t('ui.fast')}
                </button>
              ))}
            </div>
          </div>
          <div className="setting-row">
            <span>{t('ui.gridSize')}</span>
            <div className="seg-group">
              {([15, 20, 25] as const).map((sz) => (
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
        </>
      }
      helpContent={
        <>
          <p>Guide the snake to eat red apples and grow longer without running into walls or your own tail.</p>
          <ul>
            <li><strong>Controls:</strong> Arrow keys, WASD, swipe on the board, or use the D-pad below.</li>
            <li><strong>Pause:</strong> Press Spacebar or click Pause.</li>
            <li><strong>Wrap mode:</strong> Pass through edges to emerge on the opposite side!</li>
          </ul>
        </>
      }
    >
      <div
        className="snake-stage"
        onPointerDown={(e) => {
          touchStart.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (!touchStart.current) return;
          const dx = e.clientX - touchStart.current.x;
          const dy = e.clientY - touchStart.current.y;
          touchStart.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
          if (Math.abs(dx) > Math.abs(dy)) queueDir(dx > 0 ? 'right' : 'left');
          else queueDir(dy > 0 ? 'down' : 'up');
        }}
      >
        <canvas ref={canvasRef} className="snake-canvas" />

        {state.status === 'ready' && (
          <div className="board-banner">
            <h2>{t('ui.readyToPlay')}</h2>
            <p>{t('ui.tapToStart')}</p>
            <div className="board-banner-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => setState((s) => ({ ...s, status: 'playing' }))}
              >
                {t('ui.startGame')}
              </button>
            </div>
          </div>
        )}

        {state.status === 'paused' && (
          <div className="board-banner">
            <h2>{t('ui.paused')}</h2>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={togglePause}>
                {t('ui.resume')}
              </button>
            </div>
          </div>
        )}

        {state.status === 'over' && (
          <div className="board-banner">
            <h2>{t('ui.gameOver')}</h2>
            <p>{t('ui.finalScore', { score: state.score })}</p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => restart(wrapWalls)}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="touch-dpad" aria-label="Directional controls">
        <div />
        <button type="button" className="touch-dpad-btn" onClick={() => queueDir('up')} aria-label={t('ui.up')}>
          ▲
        </button>
        <div />
        <button type="button" className="touch-dpad-btn" onClick={() => queueDir('left')} aria-label={t('ui.left')}>
          ◀
        </button>
        <button type="button" className="touch-dpad-btn" onClick={() => queueDir('down')} aria-label={t('ui.down')}>
          ▼
        </button>
        <button type="button" className="touch-dpad-btn" onClick={() => queueDir('right')} aria-label={t('ui.right')}>
          ▶
        </button>
      </div>
    </GameShell>
  );
}
