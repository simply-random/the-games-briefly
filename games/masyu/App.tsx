import { useRef, useState } from 'react';
import { svgPoint } from '../../shared/kit';
import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { generateMasyu, masyuEdges, masyuErrors, masyuSolved, type Masyu } from './engine';

function Board({ p, s, set, done, showErrors }: BoardProps<Masyu, number[]>) {
  const { n, pearls } = p;
  const { dots } = masyuEdges(n);
  const [draft, setDraft] = useState<number[] | null>(null);
  const drag = useRef<{ cell: number; marks: number[]; moved: boolean } | null>(null);
  const shown = draft ?? s;
  const bad = showErrors ? masyuErrors(p, shown) : new Set<number>();
  const at = (i: number): [number, number] => [(i % n) + 0.5, Math.floor(i / n) + 0.5];
  const cycle = (marks: number[], e: number) => marks.map((m, k) => (k === e ? (m + 1) % 3 : m));

  const cellOf = (e: React.PointerEvent<SVGSVGElement>) => {
    const [x, y] = svgPoint(e, n).map((v) => Math.min(n - 1, Math.max(0, Math.floor(v))));
    return y * n + x;
  };
  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    if (done) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // The pointer is already gone.
    }
    drag.current = { cell: cellOf(e), marks: s, moved: false };
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d) return;
    const to = cellOf(e);
    // Draw a line between neighbouring squares, or rub out the one that is there.
    while (d.cell !== to) {
      const dr = Math.floor(to / n) - Math.floor(d.cell / n);
      const dc = (to % n) - (d.cell % n);
      const next = d.cell + (Math.abs(dc) > Math.abs(dr) ? Math.sign(dc) : Math.sign(dr) * n);
      const edge = dots.findIndex(([a, b]) => a === Math.min(next, d.cell) && b === Math.max(next, d.cell));
      d.marks = d.marks.map((m, k) => (k === edge ? (m === 1 ? 0 : 1) : m));
      d.cell = next;
      d.moved = true;
    }
    if (d.moved) setDraft(d.marks);
  };
  const up = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    drag.current = null;
    setDraft(null);
    if (!d) return;
    if (d.moved) {
      if (d.marks.some((m, k) => m !== s[k])) set(d.marks);
      return;
    }
    // A tap changes the nearest connection, unless it is right in the middle of a square.
    const [x, y] = svgPoint(e, n);
    const gap = (k: number) => {
      const [[x1, y1], [x2, y2]] = dots[k].map(at);
      return Math.hypot(x - (x1 + x2) / 2, y - (y1 + y2) / 2);
    };
    const nearest = dots.reduce((best, _, k) => (gap(k) < gap(best) ? k : best), 0);
    if (gap(nearest) < 0.45) set(cycle(s, nearest));
  };

  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      className="ms-board"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        drag.current = null;
        setDraft(null);
      }}
    >
      <path d={Array.from({ length: n - 1 }, (_, i) => `M${i + 1} 0V${n}M0 ${i + 1}H${n}`).join('')} className="ms-grid" />
      {pearls.map(
        (k, i) =>
          k > 0 && (
            <circle key={i} cx={at(i)[0]} cy={at(i)[1]} r="0.34" className={`pearl ${k === 1 ? 'white' : 'black'}${bad.has(i) ? ' bad' : ''}`} />
          ),
      )}
      {dots.map(([a, b], e) => {
        const [[x1, y1], [x2, y2]] = [at(a), at(b)];
        const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
        return (
          <g
            key={e}
            role="button"
            tabIndex={0}
            aria-label={`${Math.floor(a / n) + 1}, ${(a % n) + 1} – ${Math.floor(b / n) + 1}, ${(b % n) + 1}: ${['–', '┃', '×'][shown[e]]}`}
            onKeyDown={(ev) => {
              if (done || (ev.key !== 'Enter' && ev.key !== ' ')) return;
              ev.preventDefault();
              set(cycle(s, e));
            }}
          >
            <circle cx={mx} cy={my} r="0.22" className="hit" />
            {shown[e] === 1 && <line x1={x1} y1={y1} x2={x2} y2={y2} className={bad.has(a) || bad.has(b) ? 'bad' : ''} />}
            {shown[e] === 2 && <path d={`M${mx - 0.09} ${my - 0.09}l0.18 0.18m0 -0.18l-0.18 0.18`} className="cross" />}
          </g>
        );
      })}
    </svg>
  );
}

const spec: LogicSpec<Masyu, number[]> = {
  id: 'masyu',
  title: 'Masyu',
  accent: '#0d9488',
  sizes: [
    [6, '6×6'],
    [7, '7×7'],
    [8, '8×8'],
  ],
  defaultSize: 6,
  generate: (n, rng) => generateMasyu(n, rng),
  init: (p) => p.loop.map(() => 0),
  solved: masyuSolved,
  hint: (p, s) => {
    const wrong = s.findIndex((m, e) => m > 0 && (m === 1) !== p.loop[e]);
    const e = wrong >= 0 ? wrong : s.findIndex((m, k) => m !== 1 && p.loop[k]);
    return e < 0 ? null : s.map((m, k) => (k === e ? (p.loop[e] ? 1 : 2) : m));
  },
  Board,
};

export const AppMasyu = () => <LogicGame spec={spec} />;
