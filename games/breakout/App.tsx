import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/Icon';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import {
  BALL_R,
  createBreakoutState,
  HEIGHT,
  PADDLE_H,
  PADDLE_Y,
  stepBreakout,
  WIDTH,
  type BreakoutSpeed,
  type BreakoutState,
  type PaddleSize,
} from './engine';

interface BreakoutPrefs {
  speed: BreakoutSpeed;
  paddleSize: PaddleSize;
  lives: 3 | 5;
}

export function AppBreakout() {
  const t = useT();
  const [prefs, setPrefs] = useState<BreakoutPrefs>(() =>
    loadGamePrefs<BreakoutPrefs>('breakout', { speed: 'normal', paddleSize: 'normal', lives: 3 }),
  );
  const stateRef = useRef<BreakoutState>(createBreakoutState(prefs));
  const [hud, setHud] = useState({
    score: 0,
    lives: prefs.lives as number,
    level: 1,
    status: 'ready' as BreakoutState['status'],
  });
  const [best, setBest] = useState(() => loadGameStat('breakout').bestScore ?? 0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });

  const syncHud = useCallback(() => {
    const s = stateRef.current;
    setHud({ score: s.score, lives: s.lives, level: s.level, status: s.status });
  }, []);

  const restart = useCallback(
    (nextPrefs = prefs) => {
      stateRef.current = createBreakoutState(nextPrefs);
      syncHud();
      sfx.tap();
    },
    [prefs, syncHud],
  );

  const updatePrefs = (patch: Partial<BreakoutPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('breakout', next);
    restart(next);
  };

  const launchOrPause = useCallback(() => {
    const s = stateRef.current;
    if (s.status === 'ready' || s.status === 'paused') {
      stateRef.current = { ...s, status: 'playing' };
      syncHud();
    } else if (s.status === 'playing') {
      stateRef.current = { ...s, status: 'paused' };
      syncHud();
    }
  }, [syncHud]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      else if (e.key === ' ') {
        e.preventDefault();
        launchOrPause();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [launchOrPause]);

  // Animation loop
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const s = stateRef.current;
      // Keyboard paddle movement
      if (s.status === 'playing' || s.status === 'ready') {
        let px = s.paddleX;
        if (keysRef.current.left) px -= 7;
        if (keysRef.current.right) px += 7;
        px = Math.max(0, Math.min(WIDTH - s.paddleW, px));
        if (px !== s.paddleX) {
          stateRef.current = {
            ...s,
            paddleX: px,
            ballX: s.status === 'ready' ? px + s.paddleW / 2 : s.ballX,
          };
        }
      }

      if (stateRef.current.status === 'playing') {
        const res = stepBreakout(stateRef.current, prefs.speed, prefs.paddleSize);
        stateRef.current = res.state;
        if (res.event === 'brick') {
          sfx.tap();
          vibrate(8);
          if (res.state.score > best) {
            setBest(res.state.score);
            recordHighScore('breakout', res.state.score);
          }
          syncHud();
        } else if (res.event === 'paddle') {
          sfx.flip();
        } else if (res.event === 'level') {
          sfx.clear();
          vibrate([20, 30, 40]);
          if (res.state.score > best) {
            setBest(res.state.score);
            recordHighScore('breakout', res.state.score);
          }
          syncHud();
        } else if (res.event === 'life') {
          sfx.lose();
          vibrate(40);
          syncHud();
        } else if (res.event === 'over') {
          sfx.lose();
          vibrate(80);
          recordGameResult('breakout', { won: res.state.level >= 2, score: res.state.score });
          syncHud();
        }
      }

      // Draw frame
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== WIDTH * dpr) {
          canvas.width = WIDTH * dpr;
          canvas.height = HEIGHT * dpr;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content;
        const dark = metaTheme === 'dark' || (metaTheme !== 'light' && isDark);

        ctx.fillStyle = dark ? '#0b1220' : '#f1f5f9';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        const cur = stateRef.current;
        for (const b of cur.bricks) {
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.roundRect(b.x, b.y, b.w, b.h, 5);
          ctx.fill();
          if (b.hp > 1) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }

        // Paddle
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.roundRect(cur.paddleX, PADDLE_Y, cur.paddleW, PADDLE_H, 6);
        ctx.fill();

        // Ball
        ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
        ctx.beginPath();
        ctx.arc(cur.ballX, cur.ballY, BALL_R, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [prefs.speed, prefs.paddleSize, best, syncHud]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const s = stateRef.current;
    const px = Math.max(0, Math.min(WIDTH - s.paddleW, x - s.paddleW / 2));
    stateRef.current = {
      ...s,
      paddleX: px,
      ballX: s.status === 'ready' ? px + s.paddleW / 2 : s.ballX,
    };
  };

  return (
    <GameShell
      title="Breakout"
      accent="#06b6d4"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Score', value: hud.score.toLocaleString() },
        { label: 'Best', value: best.toLocaleString() },
        { label: 'Lives', value: hud.lives },
        { label: 'Level', value: hud.level },
      ]}
      controls={
        <button type="button" className="btn-secondary" onClick={launchOrPause}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Icon name={hud.status === 'playing' ? 'pause' : 'play'} size={14} />
            {hud.status === 'playing'
              ? t('ui.pause')
              : hud.status === 'ready'
                ? t('ui.start')
                : t('ui.resume')}
          </span>
        </button>
      }
      onRestart={() => restart(prefs)}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.speed')}</span>
            <div className="seg-group">
              {(['chill', 'normal', 'fast'] as BreakoutSpeed[]).map((sp) => (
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
            <span>Paddle width</span>
            <div className="seg-group">
              {(['wide', 'normal', 'narrow'] as PaddleSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.paddleSize === sz}
                  onClick={() => updatePrefs({ paddleSize: sz })}
                >
                  {sz[0].toUpperCase() + sz.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="setting-row">
            <span>Lives</span>
            <div className="seg-group">
              {([3, 5] as const).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.lives === lv}
                  onClick={() => updatePrefs({ lives: lv })}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      helpContent={
        <>
          <p>Bounce the ball off your paddle to shatter all the bricks and advance to higher levels.</p>
          <ul>
            <li><strong>Controls:</strong> Move mouse or drag your finger across the board, or use Left/Right arrows.</li>
            <li><strong>Launch / Pause:</strong> Tap the board or press Spacebar.</li>
            <li><strong>Armored bricks:</strong> White-bordered bricks on level 2+ take two hits!</li>
          </ul>
        </>
      }
    >
      <div
        className="breakout-wrap"
        onPointerMove={handlePointerMove}
        onPointerDown={(e) => {
          handlePointerMove(e);
          if (stateRef.current.status === 'ready') launchOrPause();
        }}
      >
        <canvas ref={canvasRef} className="breakout-canvas" />

        {hud.status === 'ready' && (
          <div className="board-banner">
            <h2>{t('ui.readyToPlay')}</h2>
            <p>{t('ui.tapToStart')}</p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={launchOrPause}>
                {t('ui.startGame')}
              </button>
            </div>
          </div>
        )}

        {hud.status === 'paused' && (
          <div className="board-banner">
            <h2>{t('ui.paused')}</h2>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={launchOrPause}>
                {t('ui.resume')}
              </button>
            </div>
          </div>
        )}

        {hud.status === 'over' && (
          <div className="board-banner">
            <h2>{t('ui.gameOver')}</h2>
            <p>{t('ui.finalScore', { score: hud.score.toLocaleString() })}</p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => restart(prefs)}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="breakout-hint">Drag anywhere on the board or use Arrow keys / A &amp; D</p>
    </GameShell>
  );
}
