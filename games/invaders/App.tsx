import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/Icon';
import { vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import {
  ALIEN_H,
  ALIEN_W,
  BUNKER_CELL,
  createInvadersState,
  HEIGHT,
  PLAYER_H,
  PLAYER_W,
  PLAYER_Y,
  stepInvaders,
  WIDTH,
  type AlienType,
  type InvadersState,
} from './engine';

const SPRITES: Record<AlienType, [string[], string[]]> = {
  squid: [
    [
      '...11...',
      '..1111..',
      '.111111.',
      '11.11.11',
      '11111111',
      '..1..1..',
      '.1.11.1.',
      '1.1..1.1',
    ],
    [
      '...11...',
      '..1111..',
      '.111111.',
      '11.11.11',
      '11111111',
      '.1.11.1.',
      '1......1',
      '.1....1.',
    ],
  ],
  crab: [
    [
      '..1.....1..',
      '...1...1...',
      '..1111111..',
      '.11.111.11.',
      '11111111111',
      '1.1111111.1',
      '1.1.....1.1',
      '...11.11...',
    ],
    [
      '..1.....1..',
      '1..1...1..1',
      '1.1111111.1',
      '111.111.111',
      '11111111111',
      '.111111111.',
      '..1.....1..',
      '.1.......1.',
    ],
  ],
  octopus: [
    [
      '....1111....',
      '.1111111111.',
      '111111111111',
      '111..11..111',
      '111111111111',
      '...11..11...',
      '..11.11.11..',
      '11........11',
    ],
    [
      '....1111....',
      '.1111111111.',
      '111111111111',
      '111..11..111',
      '111111111111',
      '..111..111..',
      '.11..11..11.',
      '..11....11..',
    ],
  ],
};

function drawSprite(
  ctx: CanvasRenderingContext2D,
  bitmap: string[],
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  const rows = bitmap.length;
  const cols = bitmap[0].length;
  const pw = w / cols;
  const ph = h / rows;
  ctx.fillStyle = color;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (bitmap[r][c] === '1') {
        ctx.fillRect(x + c * pw, y + r * ph, Math.ceil(pw), Math.ceil(ph));
      }
    }
  }
}

export function AppInvaders() {
  const t = useT();
  const stateRef = useRef<InvadersState>(createInvadersState());
  const [hud, setHud] = useState({
    score: 0,
    lives: 3,
    wave: 1,
    status: 'ready' as InvadersState['status'],
  });
  const [best, setBest] = useState(() => loadGameStat('invaders').bestScore ?? 0);
  const bestRef = useRef(best);
  bestRef.current = best;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef({ left: false, right: false, fire: false });
  const [activeBtn, setActiveBtn] = useState<{ left: boolean; right: boolean; fire: boolean }>({
    left: false,
    right: false,
    fire: false,
  });

  const syncHud = useCallback(() => {
    const s = stateRef.current;
    setHud({ score: s.score, lives: s.lives, wave: s.wave, status: s.status });
  }, []);

  const restart = useCallback(() => {
    stateRef.current = createInvadersState({ status: 'playing' });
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
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        if (stateRef.current.status === 'ready') {
          togglePlayPause();
        } else {
          inputRef.current.fire = true;
        }
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePlayPause();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
      else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W')
        inputRef.current.fire = false;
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
        const res = stepInvaders(stateRef.current, inputRef.current);
        stateRef.current = res.state;

        let hudDirty = false;
        for (const ev of res.events) {
          if (ev === 'shoot') {
            sfx.tap();
          } else if (ev === 'alienHit') {
            sfx.flip();
            vibrate(8);
            hudDirty = true;
          } else if (ev === 'ufoHit') {
            sfx.clear();
            vibrate([15, 20, 25]);
            hudDirty = true;
          } else if (ev === 'playerHit') {
            sfx.lose();
            vibrate(45);
            hudDirty = true;
          } else if (ev === 'waveClear') {
            sfx.win();
            vibrate([20, 25, 35]);
            hudDirty = true;
          } else if (ev === 'gameOver') {
            sfx.lose();
            vibrate(85);
            recordGameResult('invaders', {
              won: res.state.wave >= 2,
              score: res.state.score,
            });
            hudDirty = true;
          }
        }

        if (res.state.score > bestRef.current) {
          setBest(res.state.score);
          recordHighScore('invaders', res.state.score);
        }
        if (hudDirty) syncHud();
      }

      // Render frame
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== WIDTH * dpr || canvas.height !== HEIGHT * dpr) {
          canvas.width = WIDTH * dpr;
          canvas.height = HEIGHT * dpr;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Deep arcade space backdrop
        ctx.fillStyle = '#070b14';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        // Subtle starfield
        ctx.fillStyle = 'rgba(226, 232, 240, 0.28)';
        for (let i = 0; i < 34; i++) {
          const sx = (i * 97 + 19) % WIDTH;
          const sy = (i * 151 + 43) % (HEIGHT - 60);
          ctx.fillRect(sx, sy, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
        }

        const cur = stateRef.current;

        // Ground baseline
        ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
        ctx.fillRect(12, HEIGHT - 16, WIDTH - 24, 2);

        // Bonus UFO
        if (cur.ufo.active) {
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.roundRect(cur.ufo.x + 8, cur.ufo.y, 24, 7, 4);
          ctx.roundRect(cur.ufo.x, cur.ufo.y + 6, 40, 9, 5);
          ctx.fill();
          ctx.fillStyle = '#fda4af';
          ctx.fillRect(cur.ufo.x + 8, cur.ufo.y + 9, 5, 3);
          ctx.fillRect(cur.ufo.x + 18, cur.ufo.y + 9, 5, 3);
          ctx.fillRect(cur.ufo.x + 28, cur.ufo.y + 9, 5, 3);
        }

        // Destructible pixel bunkers
        ctx.fillStyle = '#22c55e';
        for (const b of cur.bunkers) {
          for (let r = 0; r < b.rows; r++) {
            for (let c = 0; c < b.cols; c++) {
              if (b.cells[r * b.cols + c] === 1) {
                ctx.fillRect(
                  b.x + c * BUNKER_CELL,
                  b.y + r * BUNKER_CELL,
                  BUNKER_CELL,
                  BUNKER_CELL,
                );
              }
            }
          }
        }

        // Aliens
        for (const a of cur.aliens) {
          if (!a.alive) continue;
          const color =
            a.type === 'squid' ? '#f472b6' : a.type === 'crab' ? '#38bdf8' : '#4ade80';
          drawSprite(ctx, SPRITES[a.type][cur.alienFrame], a.x, a.y, ALIEN_W, ALIEN_H, color);
        }

        // Bullets
        for (const b of cur.bullets) {
          ctx.fillStyle = b.from === 'player' ? '#facc15' : '#fb7185';
          ctx.fillRect(b.x - 1.5, b.y - 6, 3, 12);
        }

        // Player cannon
        const showPlayer = cur.invulnTimer === 0 || Math.floor(cur.invulnTimer / 5) % 2 === 0;
        if (showPlayer && cur.lives > 0) {
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.roundRect(cur.playerX, PLAYER_Y + 7, PLAYER_W, PLAYER_H - 7, 3);
          ctx.fill();
          ctx.fillRect(cur.playerX + PLAYER_W / 2 - 7, PLAYER_Y + 3, 14, 6);
          ctx.fillRect(cur.playerX + PLAYER_W / 2 - 2.5, PLAYER_Y - 1, 5, 6);
        }
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [syncHud]);

  const bindTouch = (key: 'left' | 'right' | 'fire') => ({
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
      title="Space Invaders"
      accent="#22c55e"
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
          <p>Defend Earth from the descending alien fleet! Clear all 55 invaders to advance to the next wave.</p>
          <ul>
            <li><strong>Controls:</strong> Arrow Left/Right (or A/D) to move, Space (or Up) to fire, P to pause.</li>
            <li><strong>Scoring:</strong> Bottom rows 10 pts, middle rows 20 pts, top row 30 pts, mystery UFO 50–300 pts.</li>
            <li><strong>Bunkers:</strong> Take cover behind the 4 shields — both your shots and alien fire erode them.</li>
          </ul>
        </>
      }
    >
      <div className="invaders-wrap">
        <canvas ref={canvasRef} className="invaders-canvas" />

        {hud.status === 'ready' && (
          <div className="board-banner">
            <h2>Space Invaders</h2>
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

      <div className="invaders-touch-bar" role="group" aria-label="Arcade controls">
        <button
          type="button"
          className="invaders-touch-btn"
          data-active={activeBtn.left}
          aria-label="Move Left"
          {...bindTouch('left')}
        >
          ◀ {t('ui.left')}
        </button>
        <button
          type="button"
          className="invaders-touch-btn"
          data-active={activeBtn.right}
          aria-label="Move Right"
          {...bindTouch('right')}
        >
          {t('ui.right')} ▶
        </button>
        <button
          type="button"
          className="invaders-touch-btn invaders-touch-btn--fire"
          data-active={activeBtn.fire}
          aria-label="Fire Laser"
          {...bindTouch('fire')}
        >
          {t('ui.fire')}
        </button>
      </div>

      <p className="invaders-hint">Arrow keys / A &amp; D to move · Space to fire · P to pause</p>
    </GameShell>
  );
}
