import { useRef, useState } from 'react';
import { svgPoint } from '../../shared/kit';
import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { range } from '../../shared/util';
import { generateYajilin, linksOf, startYajilin, yajilinErrors, yajilinSolved, type Yajilin } from './engine';

function Board({ p, s, set, done, showErrors }: BoardProps<Yajilin, number[]>) {
  const { n, clues } = p;
  const size = n * n;
  const { dots } = linksOf(n);
  const [draft, setDraft] = useState<number[] | null>(null);
  const drag = useRef<{ cell: number; marks: number[]; moved: boolean } | null>(null);
  const shown = draft ?? s;
  const bad = showErrors && !done ? yajilinErrors(p, shown) : new Set<number>();
  const at = (i: number): [number, number] => [(i % n) + 0.5, Math.floor(i / n) + 0.5];
  const tap = (i: number) => !done && !clues[i] && set(s.map((m, k) => (k === i ? (m + 1) % 3 : m)));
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
      const link = dots.findIndex(([a, b]) => a === Math.min(next, d.cell) && b === Math.max(next, d.cell));
      if (!clues[d.cell] && !clues[next]) d.marks = d.marks.map((m, k) => (k === size + link ? 1 - m : m));
      d.cell = next;
      d.moved = true;
    }
    if (d.moved) setDraft(d.marks);
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    setDraft(null);
    if (!d) return;
    if (!d.moved) tap(d.cell);
    else if (d.marks.some((m, k) => m !== s[k])) set(d.marks);
  };
  /** Keyboard: an arrow key with Shift draws a line to the next square. */
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const dir = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key);
    if (e.key === 'Enter' || e.key === ' ') tap(i);
    else if (dir >= 0) {
      const [r, c] = [Math.floor(i / n) + [-1, 0, 1, 0][dir], (i % n) + [0, 1, 0, -1][dir]];
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      const j = r * n + c;
      if (e.shiftKey && !done && !clues[i] && !clues[j]) {
        const link = dots.findIndex(([a, b]) => a === Math.min(i, j) && b === Math.max(i, j));
        set(s.map((m, k) => (k === size + link ? 1 - m : m)));
      }
      (e.currentTarget.parentElement?.children[j] as SVGElement | undefined)?.focus();
    } else return;
    e.preventDefault();
  };

  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      className="yj-board"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        drag.current = null;
        setDraft(null);
      }}
    >
      <g>
        {clues.map((clue, i) => {
          const [x, y] = at(i);
          return (
            <g
              key={i}
              role="button"
              tabIndex={0}
              className={`sq${clue ? ' clue' : ` m${shown[i]}`}${bad.has(i) ? ' bad' : ''}`}
              aria-label={`${Math.floor(i / n) + 1}, ${(i % n) + 1}: ${clue ? `${clue.count} ${'↑→↓←'[clue.dir]}` : ['–', '■', '·'][shown[i]]}`}
              onKeyDown={(e) => onKey(e, i)}
            >
              <rect x={x - 0.5} y={y - 0.5} width="1" height="1" />
              {clue && (
                <>
                  <text x={x + (clue.dir % 2 ? 0 : -0.14)} y={y + (clue.dir % 2 ? 0.32 : 0.2)}>
                    {clue.count}
                  </text>
                  <path
                    d="M0 .26V-.2M-.11 -.1L0 -.24L.11 -.1"
                    transform={`translate(${x + (clue.dir % 2 ? 0 : 0.26)} ${y - (clue.dir % 2 ? 0.28 : 0)}) rotate(${clue.dir * 90})`}
                  />
                </>
              )}
              {!clue && shown[i] === 2 && <circle cx={x} cy={y} r="0.1" />}
            </g>
          );
        })}
      </g>
      <path d={range(n - 1).map((i) => `M${i + 1} 0V${n}M0 ${i + 1}H${n}`).join('')} className="grid" />
      {dots.map(([a, b], e) => {
        if (shown[size + e] !== 1) return null;
        const [[x1, y1], [x2, y2]] = [at(a), at(b)];
        return <line key={e} x1={x1} y1={y1} x2={x2} y2={y2} className={bad.has(a) || bad.has(b) ? 'bad' : ''} />;
      })}
    </svg>
  );
}

const spec: LogicSpec<Yajilin, number[]> = {
  id: 'yajilin',
  title: 'Yajilin',
  accent: '#0d9488',
  sizes: [
    [5, '5×5'],
    [6, '6×6'],
    [7, '7×7'],
  ],
  defaultSize: 6,
  generate: (n, rng) => generateYajilin(n, rng),
  init: startYajilin,
  solved: yajilinSolved,
  hint: (p, s) => {
    const size = p.n * p.n;
    const right = (k: number) => (k < size ? p.shaded[k] : p.loop[k - size]);
    const wrong = s.findIndex((m, k) => m > 0 && (m === 1) !== right(k));
    const k = wrong >= 0 ? wrong : s.findIndex((m, j) => m !== 1 && right(j));
    return k < 0 ? null : s.map((m, j) => (j === k ? (right(k) ? 1 : k < size ? 2 : 0) : m));
  },
  Board,
};

export const AppYajilin = () => <LogicGame spec={spec} />;
