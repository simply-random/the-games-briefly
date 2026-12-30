import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/Icon';
import { vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import {
  createAsteroidsState,
  HEIGHT,
  SHIP_RADIUS,
  stepAsteroids,
  WIDTH,
  type AsteroidsState,
} from './engine';

type ControlKey = 'left' | 'right' | 'thrust' | 'fire' | 'hyperspace';

export function AppAsteroids() {
  const t = useT();
  const stateRef = useRef<AsteroidsState>(createAsteroidsState());
  const [hud, setHud] = useState({
    score: 0,
    lives: 3,
    wave: 1,
    status: 'ready' as AsteroidsState['status'],
  });
  const [best, setBest] = useState(() => loadGameStat('asteroids').bestScore ?? 0);
  const bestRef = useRef(best);
  bestRef.current = best;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<Record<ControlKey, boolean>>({
    left: false,
    right: false,
    thrust: false,
    fire: false,
    hyperspace: false,
  });
  const [activeBtn, setActiveBtn] = useState<Record<ControlKey, boolean>>({
    left: false,
    right: false,
    thrust: false,
    fire: false,
    hyperspace: false,
  });

  const syncHud = useCallback(() => {
    const s = stateRef.current;
    setHud({ score: s.score, lives: s.lives, wave: s.wave, status: s.status });
  }, []);

  const restart = useCallback(() => {
    stateRef.current = createAsteroidsState({ status: 'playing' });
    syncHud();
    sfx.tap();
  }, [syncHud]);

  const togglePlayPause = useCallback(() => {
    const s = stateRef.current;
    if (s.status === 'ready' || s.status === 'paused') {
      stateRef.current = { ...s, status: 'playing' };
      syncHud();
      sfx.tap();
    } else if (s.status === 'playing') {
      stateRef.current = { ...s, status: 'paused' };
      syncHud();
    }
  }, [syncHud]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        inputRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        inputRef.current.right = true;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        inputRef.current.thrust = true;
      } else if (e.key === ' ') {
        e.preventDefault();
        if (stateRef.current.status === 'ready') togglePlayPause();
        else inputRef.current.fire = true;
      } else if (e.key === 'h' || e.key === 'H' || e.key === 'Shift') {
        e.preventDefault();
        inputRef.current.hyperspace = true;
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePlayPause();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') inputRef.current.thrust = false;
      else if (e.key === ' ') inputRef.current.fire = false;
      else if (e.key === 'h' || e.key === 'H' || e.key === 'Shift')
        inputRef.current.hyperspace = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [togglePlayPause]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (stateRef.current.status === 'playing') {
        const res = stepAsteroids(stateRef.current, inputRef.current);
        stateRef.current = res.state;
        // Consume one-shot hyperspace trigger
        if (inputRef.current.hyperspace) {
          inputRef.current.hyperspace = false;
        }

        let hudDirty = false;
        for (const ev of res.events) {
          if (ev === 'shoot') {
            sfx.tap();
          } else if (ev === 'split') {
            sfx.flip();
            vibrate(8);
            hudDirty = true;
          } else if (ev === 'hyperspace') {
            sfx.merge();
            vibrate(15);
          } else if (ev === 'shipHit') {
            sfx.lose();
            vibrate(50);
            hudDirty = true;
          } else if (ev === 'waveClear') {
            sfx.win();
            vibrate([20, 30, 35]);
            hudDirty = true;
          } else if (ev === 'gameOver') {
            sfx.lose();
            vibrate(85);
            recordGameResult('asteroids', {
              won: res.state.wave >= 2,
              score: res.state.score,
            });
            hudDirty = true;
          }
        }

        if (res.state.score > bestRef.current) {
          setBest(res.state.score);
          recordHighScore('asteroids', res.state.score);
        }
        if (hudDirty) syncHud();
      }

      // Render crisp vector graphics
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== WIDTH * dpr || canvas.height !== HEIGHT * dpr) {
          canvas.width = WIDTH * dpr;
          canvas.height = HEIGHT * dpr;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        ctx.fillStyle = '#060a12';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        // Starfield
        ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
        for (let i = 0; i < 42; i++) {
          const sx = (i * 113 + 29) % WIDTH;
          const sy = (i * 179 + 61) % HEIGHT;
          ctx.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
        }

        const cur = stateRef.current;

        // Warp flash overlay
        if (cur.warpFlash > 0) {
          ctx.fillStyle = `rgba(168, 85, 247, ${(cur.warpFlash / 14) * 0.24})`;
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
        }

        // Vector Asteroids
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        for (const a of cur.asteroids) {
          ctx.save();
          ctx.translate(a.x, a.y);
          ctx.rotate(a.angle);
          ctx.beginPath();
          const n = a.vertices.length;
          for (let i = 0; i < n; i++) {
            const theta = (i / n) * Math.PI * 2;
            const r = a.radius * a.vertices[i];
            const vx = Math.cos(theta) * r;
            const vy = Math.sin(theta) * r;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Laser bullets
        ctx.fillStyle = '#38bdf8';
        for (const b of cur.bullets) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Vector Ship
        const ship = cur.ship;
        const blink = ship.invulnTimer === 0 || Math.floor(ship.invulnTimer / 5) % 2 === 0;
        if (blink && cur.lives > 0) {
          ctx.save();
          ctx.translate(ship.x, ship.y);
          ctx.rotate(ship.angle);

          // Invulnerability shield ring
          if (ship.invulnTimer > 0) {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(0, 0, SHIP_RADIUS + 6, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Thruster flame
          if (ship.thrusting) {
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-SHIP_RADIUS * 0.65, -5);
            ctx.lineTo(-SHIP_RADIUS * 1.45, 0);
            ctx.lineTo(-SHIP_RADIUS * 0.65, 5);
            ctx.stroke();
          }

          // Ship hull
          ctx.strokeStyle = '#f8fafc';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(SHIP_RADIUS + 2, 0);
          ctx.lineTo(-SHIP_RADIUS * 0.85, -SHIP_RADIUS * 0.75);
          ctx.lineTo(-SHIP_RADIUS * 0.45, 0);
          ctx.lineTo(-SHIP_RADIUS * 0.85, SHIP_RADIUS * 0.75);
          ctx.closePath();
          ctx.fillStyle = 'rgba(248, 250, 252, 0.12)';
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [syncHud]);

  const bindBtn = (key: ControlKey) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      if (stateRef.current.status === 'ready') togglePlayPause();
      inputRef.current[key] = true;
      setActiveBtn((prev) => ({ ...prev, [key]: true }));
    },
    onPointerUp: () => {
      inputRef.current[key] = false;
      setActiveBtn((prev) => ({ ...prev, [key]: false }));
    },
    onPointerCancel: () => {
      inputRef.current[key] = false;
      setActiveBtn((prev) => ({ ...prev, [key]: false }));
    },
  });

  return (
    <GameShell
      title="Asteroids"
      accent="#94a3b8"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Score', value: hud.score.toLocaleString() },
        { label: 'Best', value: best.toLocaleString() },
        { label: 'Wave', value: hud.wave },
        { label: 'Lives', value: hud.lives },
      ]}
      controls={
        <button type="button" className="btn-secondary" onClick={togglePlayPause}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Icon name={hud.status === 'playing' ? 'pause' : 'play'} size={14} />
            {hud.status === 'playing'
              ? t('ui.pause')
              : hud.status === 'paused'
                ? t('ui.resume')
                : t('ui.start')}
          </span>
        </button>
      }
      onRestart={restart}
      helpContent={
        <>
          <p>Pilot your vector ship through the asteroid field, splitting giant rocks into smaller fragments until the sector is clear.</p>
          <ul>
            <li><strong>Rotate &amp; Thrust:</strong> Left/Right (or A/D) to rotate, Up (or W) to fire thrusters.</li>
            <li><strong>Weapons &amp; Warp:</strong> Space to shoot lasers, H (or Shift) for emergency Hyperspace warp.</li>
            <li><strong>Scoring:</strong> Large 20 pts · Medium 50 pts · Small 100 pts.</li>
          </ul>
        </>
      }
    >
      <div className="asteroids-wrap">
        <canvas ref={canvasRef} className="asteroids-canvas" />

        {hud.status === 'ready' && (
          <div className="board-banner">
            <h2>Asteroids</h2>
            <p>{t('ui.tapToStart')}</p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={togglePlayPause}>
                {t('ui.startGame')}
              </button>
            </div>
          </div>
        )}

        {hud.status === 'paused' && (
          <div className="board-banner">
            <h2>{t('ui.paused')}</h2>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={togglePlayPause}>
                {t('ui.resume')}
              </button>
            </div>
          </div>
        )}

        {hud.status === 'over' && (
          <div className="board-banner">
            <h2>{t('ui.gameOver')}</h2>
            <p>
              {t('ui.finalScore', { score: hud.score.toLocaleString() })} · Wave {hud.wave}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={restart}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="asteroids-controls" role="group" aria-label="Ship controls">
        <button
          type="button"
          className="asteroids-btn"
          data-active={activeBtn.left}
          aria-label="Rotate Left"
          {...bindBtn('left')}
        >
          ↺
        </button>
        <button
          type="button"
          className="asteroids-btn"
          data-active={activeBtn.right}
          aria-label="Rotate Right"
          {...bindBtn('right')}
        >
          ↻
        </button>
        <button
          type="button"
          className="asteroids-btn"
          data-active={activeBtn.thrust}
          aria-label="Thrust"
          {...bindBtn('thrust')}
        >
          ▲
        </button>
        <button
          type="button"
          className="asteroids-btn asteroids-btn--fire"
          data-active={activeBtn.fire}
          aria-label="Fire Laser"
          {...bindBtn('fire')}
        >
          {t('ui.fire')}
        </button>
        <button
          type="button"
          className="asteroids-btn asteroids-btn--warp"
          data-active={activeBtn.hyperspace}
          aria-label="Hyperspace Warp"
          {...bindBtn('hyperspace')}
        >
          WARP
        </button>
      </div>

      <p className="asteroids-hint">←/→ rotate · ↑ thrust · Space fire · H hyperspace · P pause</p>
    </GameShell>
  );
}
