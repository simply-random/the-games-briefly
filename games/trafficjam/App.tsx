import { useRef, useState } from 'react';
import { svgPoint } from '../../shared/kit';
import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { isFree, N, pickJam, slideRange, solveJam, type Jam, type JamState } from './engine';

const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#14b8a6', '#ec4899', '#84cc16', '#6366f1', '#06b6d4', '#a16207', '#64748b'];
const KEYS: Record<string, [boolean, number]> = { ArrowLeft: [false, -1], ArrowRight: [false, 1], ArrowUp: [true, -1], ArrowDown: [true, 1] };

function Board({ p, s, set, done }: BoardProps<Jam, JamState>) {
  const { cars } = p;
  const grab = useRef<{ k: number; from: number; range: [number, number] } | null>(null);
  const [drag, setDrag] = useState<{ k: number; at: number } | null>(null);
  const move = (k: number, to: number) => {
    if (to !== s.at[k]) set({ at: s.at.map((x, i) => (i === k ? to : x)), moves: s.moves + 1 });
  };
  const along = (e: React.PointerEvent<SVGSVGElement>, k: number) => svgPoint(e, N + 0.9)[cars[k].vertical ? 1 : 0];
  const stop = () => {
    grab.current = null;
    setDrag(null);
  };
  return (
    <svg
      viewBox={`-.2 -.2 ${N + 0.9} ${N + 0.4}`}
      className="tj-board"
      onPointerDown={(e) => {
        const k = Number((e.target as Element).closest('[data-car]')?.getAttribute('data-car') ?? -1);
        if (done || k < 0) return;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // The pointer is already gone.
        }
        grab.current = { k, from: along(e, k), range: slideRange(cars, s.at, k) };
      }}
      onPointerMove={(e) => {
        const g = grab.current;
        if (!g) return;
        const at = s.at[g.k] + along(e, g.k) - g.from;
        setDrag({ k: g.k, at: Math.min(g.range[1], Math.max(g.range[0], at)) });
      }}
      onPointerUp={() => {
        if (drag) move(drag.k, Math.round(drag.at));
        stop();
      }}
      onPointerCancel={stop}
    >
      <path d={`M-.1 -.1H${N + 0.1}V${cars[0].line}M${N + 0.1} ${cars[0].line + 1}V${N + 0.1}H-.1V-.1`} className="tj-wall" />
      <path d={Array.from({ length: N - 1 }, (_, i) => `M${i + 1} 0V${N}M0 ${i + 1}H${N}`).join('')} className="tj-lines" />
      <path d={`M${N + 0.2} ${cars[0].line + 0.5}h.35m-.14 -.14l.14 .14l-.14 .14`} className="tj-exit" />
      {cars.map((car, k) => {
        const at = drag?.k === k ? drag.at : s.at[k];
        const off = done && k === 0 ? 2.6 : 0;
        const [x, y] = car.vertical ? [car.line, at] : [at + off, car.line];
        const [w, h] = car.vertical ? [1, car.len] : [car.len, 1];
        return (
          <g
            key={k}
            data-car={k}
            className={`tj-car${drag?.k === k ? ' held' : ''}`}
            style={{ transform: `translate(${x}px, ${y}px)` }}
            role="button"
            tabIndex={done ? -1 : 0}
            aria-label={`${k + 1}: ${car.vertical ? '↕' : '↔'} ${s.at[k] + 1}`}
            onKeyDown={(e) => {
              const key = KEYS[e.key];
              if (!key || done || key[0] !== car.vertical) return;
              e.preventDefault();
              const [lo, hi] = slideRange(cars, s.at, k);
              const to = s.at[k] + key[1];
              if (to >= lo && to <= hi) move(k, to);
            }}
          >
            <rect x=".07" y=".07" width={w - 0.14} height={h - 0.14} rx=".2" fill={COLORS[k % COLORS.length]} />
            <rect
              x={car.vertical ? 0.2 : w * 0.28}
              y={car.vertical ? h * 0.28 : 0.2}
              width={car.vertical ? 0.6 : w * 0.44}
              height={car.vertical ? h * 0.44 : 0.6}
              rx=".12"
              className="roof"
            />
          </g>
        );
      })}
    </svg>
  );
}

const spec: LogicSpec<Jam, JamState> = {
  id: 'trafficjam',
  title: 'Traffic Jam',
  accent: '#dc2626',
  levels: true,
  defaultSize: 1,
  generate: (level, rng) => pickJam(level, rng),
  init: (p) => ({ at: p.start, moves: 0 }),
  solved: (p, s) => isFree(p.cars, s.at),
  hint: (p, s) => {
    const next = solveJam(p.cars, s.at)?.[0];
    return next ? { at: next, moves: s.moves + 1 } : null;
  },
  pills: (p, s) => [
    { label: 'Moves', value: s.moves },
    { label: 'Optimal', value: p.par },
  ],
  Board,
};

export const AppTrafficJam = () => <LogicGame spec={spec} />;
