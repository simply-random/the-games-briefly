import { useRef, useState } from 'react';
import { svgPoint } from '../../shared/kit';
import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { extend, generateNumberLink, grab, isLinked, linkSolved, type NumberLink } from './engine';

type Lines = number[][];
const COLORS = [
  '#dc2626', '#2563eb', '#16a34a', '#d97706', '#9333ea', '#0891b2', '#db2777', '#65a30d', '#7c2d12', '#475569', '#4f46e5', '#0f766e',
];
const STEPS: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
const same = (a: Lines, b: Lines) => JSON.stringify(a) === JSON.stringify(b);

function Board({ p, s, set, done }: BoardProps<NumberLink, Lines>) {
  const { n } = p;
  const [draft, setDraft] = useState<Lines | null>(null);
  const [cursor, setCursor] = useState(-1);
  /** Line being drawn with the pointer, or held with the keyboard. */
  const drag = useRef<{ k: number; paths: Lines } | null>(null);
  const [active, setActive] = useState(-1);
  const [held, setHeld] = useState(false);
  const shown = draft ?? s;

  const cellOf = (e: React.PointerEvent<SVGSVGElement>) => {
    const [x, y] = svgPoint(e, n).map((v) => Math.min(n - 1, Math.max(0, Math.floor(v))));
    return y * n + x;
  };
  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    if (done) return;
    const i = cellOf(e);
    setCursor(-1);
    setHeld(false);
    const open = !s.some((path) => path.includes(i));
    const longer = open && active >= 0 && s[active].length ? extend(p, s, active, i) : null;
    const next = longer ? { k: active, paths: longer } : grab(p, s, i);
    if (!next) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // The pointer is already gone.
    }
    drag.current = next;
    setActive(next.k);
    setDraft(next.paths);
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag.current) return;
    const to = cellOf(e);
    const { k } = drag.current;
    let { paths } = drag.current;
    // Fill in the squares that a fast pointer skipped.
    for (let guard = 0; guard < n * 2; guard++) {
      const tip = paths[k][paths[k].length - 1];
      const dr = Math.floor(to / n) - Math.floor(tip / n);
      const dc = (to % n) - (tip % n);
      if (!dr && !dc) break;
      const options = [dr ? tip + Math.sign(dr) * n : -1, dc ? tip + Math.sign(dc) : -1];
      if (Math.abs(dc) > Math.abs(dr)) options.reverse();
      const next = options.map((x) => extend(p, paths, k, x)).find(Boolean);
      if (!next) break;
      paths = next;
    }
    drag.current = { k, paths };
    setDraft(paths);
  };
  const up = () => {
    const end = drag.current;
    drag.current = null;
    setDraft(null);
    if (end && !same(end.paths, s)) set(end.paths);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (done || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ' || e.key === 'Enter') {
      const next = held ? null : grab(p, s, cursor);
      setHeld(Boolean(next));
      if (next) {
        setActive(next.k);
        if (!same(next.paths, s)) set(next.paths);
      }
    } else if (STEPS[e.key]) {
      const [dr, dc] = STEPS[e.key];
      const from = Math.max(0, cursor);
      const [r, c] = [Math.floor(from / n) + dr, (from % n) + dc];
      if (cursor < 0) setCursor(0);
      else if (r >= 0 && r < n && c >= 0 && c < n) {
        const next = held ? extend(p, s, active, r * n + c) : null;
        if (next) set(next);
        if (next || !held) setCursor(r * n + c);
      }
    } else return;
    e.preventDefault();
  };

  const xy = (i: number) => `${(i % n) + 0.5} ${Math.floor(i / n) + 0.5}`;
  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      className="nl-board"
      role="application"
      aria-label={p.ends.map((_, k) => `${k + 1}: ${isLinked(p, k, shown[k]) ? '✓' : '–'}`).join(', ')}
      tabIndex={0}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={onKey}
    >
      {shown.map((path, k) => path.map((i) => <rect key={i} x={i % n} y={Math.floor(i / n)} width="1" height="1" fill={COLORS[k]} opacity="0.2" />))}
      <path d={Array.from({ length: n - 1 }, (_, i) => `M${i + 1} 0V${n}M0 ${i + 1}H${n}`).join('')} className="nl-grid" />
      {shown.map((path, k) => path.length > 1 && <path key={k} d={`M${path.map(xy).join('L')}`} stroke={COLORS[k]} className="nl-line" />)}
      {p.ends.map((ends, k) =>
        ends.map((i) => (
          <g key={i}>
            <circle cx={(i % n) + 0.5} cy={Math.floor(i / n) + 0.5} r="0.36" fill={COLORS[k]} />
            <text x={(i % n) + 0.5} y={Math.floor(i / n) + 0.645}>
              {k + 1}
            </text>
          </g>
        )),
      )}
      {cursor >= 0 && (
        <rect x={(cursor % n) + 0.06} y={Math.floor(cursor / n) + 0.06} width="0.88" height="0.88" rx="0.1" className={`nl-cursor${held ? ' held' : ''}`} />
      )}
    </svg>
  );
}

const spec: LogicSpec<NumberLink, Lines> = {
  id: 'numberlink',
  title: 'Number Link',
  accent: '#2563eb',
  sizes: [
    [5, '5×5'],
    [6, '6×6'],
    [7, '7×7'],
    [8, '8×8'],
  ],
  defaultSize: 6,
  generate: (n, rng) => generateNumberLink(n, rng),
  init: (p) => p.ends.map(() => []),
  solved: linkSolved,
  hint: (p, s) => {
    const right = (k: number) => {
      const path = [...s[k]];
      if (path[0] !== p.paths[k][0]) path.reverse();
      return path.join() === p.paths[k].join();
    };
    const k = p.paths.findIndex((_, j) => !right(j));
    if (k < 0) return null;
    return s.map((path, j) => {
      if (j === k) return p.paths[k];
      const cut = path.findIndex((i) => p.paths[k].includes(i));
      return cut < 0 ? path : path.slice(0, cut);
    });
  },
  pills: (p, s) => [{ label: 'Pairs', value: `${s.filter((path, k) => isLinked(p, k, path)).length} / ${p.ends.length}` }],
  Board,
};

export const AppNumberLink = () => <LogicGame spec={spec} />;
