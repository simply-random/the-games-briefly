import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/Icon';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import {
  BALL_R,
  createPongState,
  DEFAULT_PONG_CONFIG,
  HEIGHT,
  PADDLE_H,
  PADDLE_MARGIN,
  PADDLE_W,
  stepPong,
  WIDTH,
  type PongConfig,
  type PongDifficulty,
  type PongMode,
  type PongSpeed,
  type PongState,
  type PongWinningScore,
} from './engine';

export function AppPong() {
  const t = useT();
  const [config, setConfig] = useState<PongConfig>(() =>
    loadGamePrefs<PongConfig>('pong', DEFAULT_PONG_CONFIG),
  );
  const configRef = useRef(config);
  configRef.current = config;

  const stateRef = useRef<PongState>(createPongState(config));
  const [hud, setHud] = useState({
    leftScore: 0,
    rightScore: 0,
    rally: 0,
    status: 'ready' as PongState['status'],
    winner: null as PongState['winner'],
  });
  const [bestRally, setBestRally] = useState(() => loadGameStat('pong').bestScore ?? 0);
  const bestRallyRef = useRef(bestRally);
  bestRallyRef.current = bestRally;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef({ w: false, s: false, up: false, down: false });
  const pointersRef = useRef<Map<number, { side: 'left' | 'right'; y: number }>>(new Map());

  const syncHud = useCallback(() => {
    const s = stateRef.current;
    setHud({
      leftScore: s.leftScore,
      rightScore: s.rightScore,
      rally: s.rally,
      status: s.status,
      winner: s.winner,
    });
  }, []);

  const restart = useCallback(
    (nextConfig = configRef.current) => {
      stateRef.current = createPongState(nextConfig);
      pointersRef.current.clear();
      syncHud();
      sfx.tap();
    },
    [syncHud],
  );

  const updateConfig = (patch: Partial<PongConfig>) => {
    const next = { ...config, ...patch };
    setConfig(next);
    configRef.current = next;
    saveGamePrefs('pong', next);
    restart(next);
  };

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
      if (e.key === 'w' || e.key === 'W') keysRef.current.w = true;
      else if (e.key === 's' || e.key === 'S') keysRef.current.s = true;
      else if (e.key === 'ArrowUp') {
        e.preventDefault();
        keysRef.current.up = true;
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        keysRef.current.down = true;
      } else if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        if (stateRef.current.status === 'over') restart();
        else togglePlayPause();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'w' || e.key === 'W') keysRef.current.w = false;
      else if (e.key === 's' || e.key === 'S') keysRef.current.s = false;
      else if (e.key === 'ArrowUp') keysRef.current.up = false;
      else if (e.key === 'ArrowDown') keysRef.current.down = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [togglePlayPause, restart]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const cfg = configRef.current;
      const keys = keysRef.current;

      let leftDir: -1 | 0 | 1 = 0;
      let rightDir: -1 | 0 | 1 = 0;

      if (cfg.mode === 'ai') {
        const up = keys.w || keys.up;
        const down = keys.s || keys.down;
        if (up && !down) leftDir = -1;
        else if (down && !up) leftDir = 1;
      } else {
        if (keys.w && !keys.s) leftDir = -1;
        else if (keys.s && !keys.w) leftDir = 1;
        if (keys.up && !keys.down) rightDir = -1;
        else if (keys.down && !keys.up) rightDir = 1;
      }

      let leftTargetY: number | null = null;
      let rightTargetY: number | null = null;
      for (const ptr of pointersRef.current.values()) {
        if (ptr.side === 'left') leftTargetY = ptr.y;
        else rightTargetY = ptr.y;
      }

      if (stateRef.current.status === 'playing') {
        const res = stepPong(
          stateRef.current,
          { leftDir, rightDir, leftTargetY, rightTargetY },
          cfg,
        );
        stateRef.current = res.state;

        if (res.event === 'wall') {
          sfx.tap();
        } else if (res.event === 'paddle') {
          sfx.flip();
          vibrate(8);
          if (res.state.bestRally > bestRallyRef.current) {
            setBestRally(res.state.bestRally);
            recordHighScore('pong', res.state.bestRally);
          }
          syncHud();
        } else if (res.event === 'scoreLeft' || res.event === 'scoreRight') {
          sfx.clear();
          vibrate(25);
          syncHud();
        } else if (res.event === 'winLeft' || res.event === 'winRight') {
          const leftWon = res.event === 'winLeft';
          const won = cfg.mode === 'ai' ? leftWon : true;
          if (won) sfx.win();
          else sfx.lose();
          vibrate(won ? [20, 30, 40] : 70);
          recordGameResult('pong', { won, score: res.state.bestRally });
          syncHud();
        }
      }

      // Render
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== WIDTH * dpr || canvas.height !== HEIGHT * dpr) {
          canvas.width = WIDTH * dpr;
          canvas.height = HEIGHT * dpr;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content;
        const dark = metaTheme === 'dark' || (metaTheme !== 'light' && isDark);

        ctx.fillStyle = dark ? '#080e1a' : '#f1f5f9';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        const cur = stateRef.current;

        // Score flash highlight
        if (cur.flashTimer > 0 && cur.flashSide) {
          const alpha = (cur.flashTimer / 22) * 0.24;
          ctx.fillStyle =
            cur.flashSide === 'left'
              ? `rgba(56, 189, 248, ${alpha})`
              : `rgba(244, 63, 94, ${alpha})`;
          ctx.fillRect(cur.flashSide === 'left' ? 0 : WIDTH / 2, 0, WIDTH / 2, HEIGHT);
        }

        // Center dashed net
        ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.25)' : 'rgba(15, 23, 42, 0.16)';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(WIDTH / 2, 12);
        ctx.lineTo(WIDTH / 2, HEIGHT - 12);
        ctx.stroke();
        ctx.setLineDash([]);

        // Watermark scores on court
        ctx.font = '800 54px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = dark ? 'rgba(248, 250, 252, 0.14)' : 'rgba(15, 23, 42, 0.12)';
        ctx.fillText(String(cur.leftScore), WIDTH * 0.25, 24);
        ctx.fillText(String(cur.rightScore), WIDTH * 0.75, 24);

        // Left paddle
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.roundRect(PADDLE_MARGIN, cur.leftY, PADDLE_W, PADDLE_H, 6);
        ctx.fill();

        // Right paddle
        ctx.fillStyle = cfg.mode === 'ai' ? '#f43f5e' : '#a855f7';
        ctx.beginPath();
        ctx.roundRect(WIDTH - PADDLE_MARGIN - PADDLE_W, cur.rightY, PADDLE_W, PADDLE_H, 6);
        ctx.fill();

        // Ball with subtle glow
        ctx.save();
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = dark ? 14 : 6;
        ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
        ctx.beginPath();
        ctx.arc(cur.ballX, cur.ballY, BALL_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [syncHud]);

  const updatePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * HEIGHT;
    const side: 'left' | 'right' =
      configRef.current.mode === '2p' && x > WIDTH / 2 ? 'right' : 'left';
    pointersRef.current.set(e.pointerId, { side, y });
  };

  const rightLabel = config.mode === 'ai' ? 'AI' : 'P2';
  const winnerLabel =
    hud.winner === 'left'
      ? config.mode === 'ai'
        ? t('ui.youWin')
        : t('ui.winnerWins', { winner: t('ui.player1') })
      : config.mode === 'ai'
        ? t('ui.aiWins')
        : t('ui.winnerWins', { winner: t('ui.player2') });

  return (
    <GameShell
      title="Pong"
      accent="#38bdf8"
      iconUrl="./icon.svg"
      pills={[
        { label: 'P1', value: hud.leftScore },
        { label: rightLabel, value: hud.rightScore },
        { label: 'Rally', value: hud.rally },
        { label: 'Best Rally', value: bestRally },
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
      onRestart={() => restart()}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.mode')}</span>
            <div className="seg-group">
              {(
                [
                  { id: 'ai', label: t('ui.vsAi') },
                  { id: '2p', label: t('ui.twoPlayers') },
                ] as Array<{ id: PongMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="seg-btn"
                  aria-pressed={config.mode === m.id}
                  onClick={() => updateConfig({ mode: m.id })}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {config.mode === 'ai' && (
            <div className="setting-row">
              <span>{t('ui.difficulty')}</span>
              <div className="seg-group">
                {(['easy', 'medium', 'hard'] as PongDifficulty[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="seg-btn"
                    aria-pressed={config.difficulty === d}
                    onClick={() => updateConfig({ difficulty: d })}
                  >
                    {t(`ui.${d}`)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="setting-row">
            <span>Winning Score</span>
            <div className="seg-group">
              {([5, 7, 11] as PongWinningScore[]).map((pts) => (
                <button
                  key={pts}
                  type="button"
                  className="seg-btn"
                  aria-pressed={config.winningScore === pts}
                  onClick={() => updateConfig({ winningScore: pts })}
                >
                  {pts}
                </button>
              ))}
            </div>
          </div>

          <div className="setting-row">
            <span>{t('ui.speed')}</span>
            <div className="seg-group">
              {(['slow', 'normal', 'fast'] as PongSpeed[]).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  className="seg-btn"
                  aria-pressed={config.ballSpeed === sp}
                  onClick={() => updateConfig({ ballSpeed: sp })}
                >
                  {t(`ui.${sp}`)}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      helpContent={
        <>
          <p>Deflect the ball past your opponent&apos;s paddle. First to {config.winningScore} points wins!</p>
          <ul>
            <li><strong>1P vs. AI:</strong> Move with W/S, Up/Down arrows, or drag on the court.</li>
            <li><strong>2P Local:</strong> Player 1 uses W/S (or left half drag); Player 2 uses Up/Down (or right half drag).</li>
            <li><strong>Spin:</strong> Hit near the paddle edges for steeper deflection angles and faster rallies.</li>
            <li><strong>Pause:</strong> Press Space or P.</li>
          </ul>
        </>
      }
    >
      <div
        className="pong-wrap"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updatePointer(e);
          if (stateRef.current.status === 'ready') togglePlayPause();
        }}
        onPointerMove={(e) => {
          if (pointersRef.current.has(e.pointerId)) {
            updatePointer(e);
          }
        }}
        onPointerUp={(e) => {
          pointersRef.current.delete(e.pointerId);
        }}
        onPointerCancel={(e) => {
          pointersRef.current.delete(e.pointerId);
        }}
      >
        <canvas ref={canvasRef} className="pong-canvas" />

        {hud.status === 'ready' && (
          <div className="board-banner">
            <h2>Pong</h2>
            <p>
              {config.mode === 'ai'
                ? `${config.winningScore} · ${t(`ui.${config.difficulty}`)} ${t('ui.ai')}`
                : `${t('ui.twoPlayers')} · ${config.winningScore}`}
            </p>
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
            <h2>{winnerLabel}</h2>
            <p>
              {t('ui.finalScore', { score: `${hud.leftScore} – ${hud.rightScore}` })}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => restart()}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="pong-hint">
        {config.mode === 'ai'
          ? 'Drag on the court or use W/S / Arrow keys · Space to pause'
          : 'P1: W/S (or left drag) · P2: ↑/↓ (or right drag) · Space to pause'}
      </p>
    </GameShell>
  );
}
