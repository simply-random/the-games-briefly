import { useEffect, useRef } from 'react';
import { ArcadeGame, useArcade } from '../../shared/arcade';
import { useT } from '../../shared/i18n';
import { useKeys } from '../../shared/kit';
import { FUEL, groundAt, H, isSlow, newLunar, SAFE, stepLunar, W, type Controls } from './engine';

const KEYS: Record<string, keyof Controls> = {
  ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'thrust', w: 'thrust', ' ': 'thrust',
};

export function AppLunar() {
  const t = useT();
  const held = useRef<Controls>({ left: false, right: false, thrust: false });
  const game = useArcade('lunar', newLunar, (s, dt) => stepLunar(s, dt, held.current), (s) => s.level > 3);
  const { s, phase } = game;
  const release = () => (held.current = { left: false, right: false, thrust: false });
  useKeys((key) => {
    if (!KEYS[key] || phase !== 'run') return false;
    held.current[KEYS[key]] = true;
    return true;
  });
  useEffect(() => {
    const onUp = (e: KeyboardEvent) => {
      const control = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (control) held.current[control] = false;
    };
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', release);
    };
  }, []);
  useEffect(() => {
    if (phase !== 'run') release();
  }, [phase]);

  const pad = (control: keyof Controls, sign: string, label: string) => (
    <button
      type="button"
      className={`touch-dpad-btn ll-${control}`}
      aria-label={label}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        held.current[control] = true;
      }}
      onPointerUp={() => (held.current[control] = false)}
      onPointerCancel={() => (held.current[control] = false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {sign}
    </button>
  );
  const height = groundAt(s.ground, s.x) - s.y - 2.4;
  const readout = [
    { sign: '↓', value: s.vy, ok: s.vy <= SAFE.down },
    { sign: s.vx < 0 ? '←' : '→', value: Math.abs(s.vx), ok: Math.abs(s.vx) <= SAFE.side },
    { sign: '∠', value: Math.abs(s.angle), ok: Math.abs(s.angle) <= SAFE.tilt },
  ];

  return (
    <ArcadeGame
      id="lunar"
      title="Lunar Lander"
      accent="#64748b"
      game={game}
      maxWidth={640}
      pills={[
        { label: 'Level', value: s.level },
        { label: 'Lives', value: s.lives },
        { label: 'Fuel', value: Math.ceil(s.fuel) },
      ]}
      below={
        <div className="ll-pad">
          {pad('left', '↺', t('ui.left'))}
          {pad('thrust', '▲', t('ui.lunar.thrust'))}
          {pad('right', '↻', t('ui.right'))}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="ll-board" role="img" aria-label={t('game.lunar.name')}>
        {[7, 19, 31, 44, 58, 69, 83, 94].map((x, i) => (
          <circle key={x} cx={x} cy={9 + ((i * 17) % 40)} r="0.3" fill="#cbd5e1" />
        ))}
        <path d={`M0 ${H}${s.ground.map((y, i) => `L${i * 2} ${y}`).join('')}L${W} ${H}Z`} className="ll-ground" />
        {s.pads.map((p) => (
          <g key={p.x}>
            <rect x={p.x} y={p.y} width={p.width} height="0.9" className="ll-target" />
            <text x={p.x + p.width / 2} y={p.y + 4.4}>
              ×{p.bonus}
            </text>
          </g>
        ))}
        {s.note && !s.note.landed ? (
          <g transform={`translate(${s.x} ${s.y})`}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <path key={a} d={`M0 ${-1.5 - (2 - s.note!.wait) * 3}v-1.4`} transform={`rotate(${a})`} className="ll-spark" />
            ))}
          </g>
        ) : (
          <g transform={`translate(${s.x} ${s.y}) rotate(${s.angle})`}>
            {s.burning && <path d="M-0.8 1.3L0 4.6L0.8 1.3Z" fill="#fb923c" />}
            <path d="M-1.1 0.9L-2.2 2.4M1.1 0.9L2.2 2.4M-2.7 2.4h1M1.7 2.4h1" stroke="#e2e8f0" strokeWidth="0.35" />
            <circle cy="-0.7" r="1.5" fill="#e2e8f0" />
            <rect x="-1.5" y="0.2" width="3" height="1.2" fill="#fbbf24" />
            <circle cy="-0.8" r="0.6" fill="#0ea5e9" />
          </g>
        )}
        <rect x="2" y="2" width="22" height="1.6" rx="0.8" fill="#334155" />
        <rect x="2" y="2" width={(22 * s.fuel) / FUEL} height="1.6" rx="0.8" fill={s.fuel < 20 ? '#f87171' : '#4ade80'} />
        {readout.map(({ sign, value, ok }, i) => (
          <text key={i} x={W - 2 - (2 - i) * 13} y="5" className={`ll-read${ok ? '' : ' fast'}`}>
            {sign} {Math.round(value)}
          </text>
        ))}
        {!s.note && phase === 'run' && height < 14 && (
          <circle cx={s.x} cy={s.y} r="4.6" className={`ll-ring${isSlow(s) ? '' : ' fast'}`} />
        )}
        {s.note && (
          <text x={W / 2} y="26" className="ll-note">
            {s.note.landed ? `${t('ui.lunar.landed')} +${s.note.points}` : t('ui.lunar.crashed')}
          </text>
        )}
      </svg>
    </ArcadeGame>
  );
}
