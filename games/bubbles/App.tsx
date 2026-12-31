import { useRef, useState } from 'react';
import { ArcadeGame, useArcade } from '../../shared/arcade';
import { useKeys } from '../../shared/kit';
import { centre, COLS, HEIGHT, LIMIT, newBubbles, shoot, SHOOTER, stepBubbles, trace } from './engine';

const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#f97316'];
const SIGNS = '●■▲★◆✚';

function Bubble({ x, y, k, r = 0.48 }: { x: number; y: number; k: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={COLORS[k]} stroke="rgba(15,23,42,0.45)" strokeWidth="0.03" />
      <text x={x} y={y + 0.17} className="bu-sign">
        {SIGNS[k]}
      </text>
    </g>
  );
}

export function AppBubbles() {
  const game = useArcade('bubbles', () => newBubbles(), stepBubbles, (s) => s.level > 1);
  const { s, setS, phase } = game;
  const [angle, setAngle] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const aim = (e: React.PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * COLS - SHOOTER.x;
    const y = SHOOTER.y - ((e.clientY - box.top) / box.height) * HEIGHT;
    const a = Math.max(-1.4, Math.min(1.4, Math.atan2(x, Math.max(0.05, y))));
    setAngle(a);
    return a;
  };
  useKeys((key) => {
    if (phase !== 'run') return false;
    if (key === 'ArrowLeft') setAngle((a) => Math.max(-1.4, a - 0.05));
    else if (key === 'ArrowRight') setAngle((a) => Math.min(1.4, a + 0.05));
    else if (key === ' ' || key === 'ArrowUp') setS((x) => shoot(x, angle));
    else return false;
    return true;
  });
  const guide = s.shot ? [] : trace(s, angle).path.filter((_, i) => i % 6 === 5);
  const flying = s.shot?.path[Math.min(s.shot.path.length - 1, Math.floor(s.shot.at))];

  return (
    <ArcadeGame id="bubbles" title="Bubble Shooter" accent="#3b82f6" game={game} pills={[{ label: 'Level', value: s.level }]} maxWidth={440}>
      <svg
        ref={svg}
        viewBox={`0 0 ${COLS} ${HEIGHT}`}
        className="bu-board"
        role="img"
        aria-label="Bubble Shooter"
        onPointerMove={aim}
        onPointerDown={aim}
        onPointerUp={(e) => {
          if (phase !== 'run') return;
          const a = aim(e);
          setS((x) => shoot(x, a));
        }}
      >
        <line x1="0" x2={COLS} y1={LIMIT * 0.866 + 0.05} y2={LIMIT * 0.866 + 0.05} className="bu-limit" />
        {s.rows.flatMap((row, r) =>
          row.map((k, c) => {
            if (k === null) return null;
            const p = centre(s.shifted, r, c);
            return <Bubble key={`${r}-${c}`} x={p.x} y={p.y} k={k} />;
          }),
        )}
        {guide.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="0.06" className="bu-guide" />
        ))}
        {flying ? <Bubble x={flying.x} y={flying.y} k={s.current} /> : <Bubble x={SHOOTER.x} y={SHOOTER.y} k={s.current} />}
        <Bubble x={SHOOTER.x - 1.6} y={SHOOTER.y + 0.15} k={s.next} r={0.32} />
      </svg>
    </ArcadeGame>
  );
}
