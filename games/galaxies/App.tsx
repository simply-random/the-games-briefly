import { useRef, useState } from 'react';
import { svgPoint } from '../../shared/kit';
import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { range } from '../../shared/util';
import { galaxiesSolved, galaxyErrors, generateGalaxies, paintGalaxy, startGalaxies, type Galaxies } from './engine';

function Board({ p, s, set, done, showErrors }: BoardProps<Galaxies, number[]>) {
  const { n, dots } = p;
  const [picked, setPicked] = useState({ p, g: -1 });
  const sel = picked.p === p && !done ? picked.g : -1;
  const [draft, setDraft] = useState<number[] | null>(null);
  const drag = useRef<{ g: number; cell: number; marks: number[] } | null>(null);
  const shown = draft ?? s;
  const bad = showErrors && !done ? galaxyErrors(p, shown) : new Set<number>();
  const pickGalaxy = (g: number) => setPicked({ p, g });

  /** A tap picks the galaxy of a square, adds a free square to the picked galaxy, or frees one of its squares. */
  const tap = (i: number) => {
    if (done) return;
    if (s[i] >= 0 && s[i] !== sel) return pickGalaxy(s[i]);
    const next = sel >= 0 && paintGalaxy(p, s, i, s[i] === sel ? -1 : sel);
    if (next) set(next);
    else if (s[i] >= 0) pickGalaxy(-1);
  };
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
    const cell = cellOf(e);
    drag.current = { g: s[cell] >= 0 ? s[cell] : sel, cell, marks: s };
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.g < 0) return;
    const to = cellOf(e);
    while (d.cell !== to) {
      const dr = Math.floor(to / n) - Math.floor(d.cell / n);
      const dc = (to % n) - (d.cell % n);
      if (d.marks[d.cell] !== d.g) d.marks = paintGalaxy(p, d.marks, d.cell, d.g) ?? d.marks;
      d.cell += Math.abs(dc) > Math.abs(dr) ? Math.sign(dc) : Math.sign(dr) * n;
      if (d.marks[d.cell] !== d.g) d.marks = paintGalaxy(p, d.marks, d.cell, d.g) ?? d.marks;
      if (sel !== d.g) pickGalaxy(d.g);
      setDraft(d.marks);
    }
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    setDraft(null);
    if (!d) return;
    if (draft) {
      if (d.marks.some((g, i) => g !== s[i])) set(d.marks);
    } else tap(d.cell);
  };

  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      className="gx-board"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        drag.current = null;
        setDraft(null);
      }}
    >
      {shown.map((g, i) => (
        <rect
          key={i}
          x={i % n}
          y={Math.floor(i / n)}
          width="1"
          height="1"
          className={`sq${g < 0 ? '' : ' own'}${g >= 0 && g === sel ? ' sel' : ''}${bad.has(i) ? ' bad' : ''}`}
          style={g < 0 ? undefined : ({ '--hue': (g * 137.5 + 200) % 360 } as React.CSSProperties)}
          role="button"
          tabIndex={0}
          aria-label={`${Math.floor(i / n) + 1}, ${(i % n) + 1}: ${g < 0 ? '–' : g + 1}`}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            tap(i);
          }}
        />
      ))}
      <path d={range(n - 1).map((i) => `M${i + 1} 0V${n}M0 ${i + 1}H${n}`).join('')} className="grid" />
      <path
        className="wall"
        d={shown
          .map((g, i) => {
            const [r, c] = [Math.floor(i / n), i % n];
            return (c < n - 1 && shown[i + 1] !== g ? `M${c + 1} ${r}v1` : '') + (r < n - 1 && shown[i + n] !== g ? `M${c} ${r + 1}h1` : '');
          })
          .join('')}
      />
      {dots.map(([r, c], g) => (
        <circle key={g} cx={c / 2} cy={r / 2} r={g === sel ? 0.24 : 0.17} className={`dot${g === sel ? ' sel' : ''}`} />
      ))}
    </svg>
  );
}

const spec: LogicSpec<Galaxies, number[]> = {
  id: 'galaxies',
  title: 'Galaxies',
  accent: '#7c3aed',
  sizes: [
    [5, '5×5'],
    [7, '7×7'],
    [9, '9×9'],
  ],
  defaultSize: 7,
  generate: (n, rng) => generateGalaxies(n, rng),
  init: startGalaxies,
  solved: galaxiesSolved,
  pills: (_, s) => [{ label: 'Left', value: s.filter((g) => g < 0).length }],
  hint: (p, s) => {
    const wrong = s.findIndex((g, i) => g >= 0 && g !== p.solution[i]);
    const i = wrong >= 0 ? wrong : s.indexOf(-1);
    return i < 0 ? null : paintGalaxy(p, s, i, p.solution[i]);
  },
  Board,
};

export const AppGalaxies = () => <LogicGame spec={spec} />;
