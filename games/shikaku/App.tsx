import { useRef, useState } from 'react';
import { svgPoint } from '../../shared/kit';
import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { addRect, areaOf, fits, generateShikaku, overlap, shikakuSolved, spanned, type Rect, type Shikaku } from './engine';

const STEPS: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
const same = (a: Rect, b: Rect) => a.join() === b.join();

function Board({ p, s, set, done, showErrors }: BoardProps<Shikaku, Rect[]>) {
  const { n } = p;
  const from = useRef(-1);
  const [draft, setDraft] = useState<Rect | null>(null);
  const [cursor, setCursor] = useState(-1);
  /** Corner fixed with the keyboard. */
  const [anchor, setAnchor] = useState(-1);

  const cellOf = (e: React.PointerEvent<SVGSVGElement>) => {
    const [x, y] = svgPoint(e, n).map((v) => Math.min(n - 1, Math.max(0, Math.floor(v))));
    return y * n + x;
  };
  /** Draws a rectangle; a single square removes the rectangle that covers it. */
  const finish = (a: number, b: number) => {
    const rect = spanned(n, a, b);
    if (a === b) {
      if (s.some((x) => overlap(x, rect))) set(s.filter((x) => !overlap(x, rect)));
    } else if (!s.some((x) => same(x, rect))) set(addRect(s, rect));
  };
  const stop = () => {
    from.current = -1;
    setDraft(null);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (done || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ' || e.key === 'Enter') {
      if (cursor < 0) setCursor(0);
      else if (anchor < 0) setAnchor(cursor);
      else {
        finish(anchor, cursor);
        setAnchor(-1);
      }
    } else if (e.key === 'Escape' && anchor >= 0) setAnchor(-1);
    else if (STEPS[e.key]) {
      const [dr, dc] = STEPS[e.key];
      const [r, c] = [Math.floor(cursor / n) + dr, (cursor % n) + dc];
      if (cursor < 0) setCursor(0);
      else if (r >= 0 && r < n && c >= 0 && c < n) setCursor(r * n + c);
    } else return;
    e.preventDefault();
  };

  const shown = draft ?? (anchor >= 0 ? spanned(n, anchor, cursor) : null);
  const box = ([t, l, b, r]: Rect) => ({ x: l + 0.05, y: t + 0.05, width: r - l + 0.9, height: b - t + 0.9, rx: 0.14 });
  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      className="sh-board"
      role="application"
      aria-label={p.clues.flatMap((k, i) => (k ? [`${Math.floor(i / n) + 1}, ${(i % n) + 1}: ${k}`] : [])).join('; ')}
      tabIndex={0}
      onPointerDown={(e) => {
        if (done) return;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // The pointer is already gone.
        }
        from.current = cellOf(e);
        setCursor(-1);
        setAnchor(-1);
        setDraft(spanned(n, from.current, from.current));
      }}
      onPointerMove={(e) => from.current >= 0 && setDraft(spanned(n, from.current, cellOf(e)))}
      onPointerUp={(e) => {
        const a = from.current;
        stop();
        if (a >= 0) finish(a, cellOf(e));
      }}
      onPointerCancel={stop}
      onKeyDown={onKey}
    >
      <path d={Array.from({ length: n - 1 }, (_, i) => `M${i + 1} 0V${n}M0 ${i + 1}H${n}`).join('')} className="sh-grid" />
      {s.map((r) => {
        const ok = fits(p, r);
        return <rect key={r.join()} {...box(r)} className={`sh-rect${showErrors ? (ok ? ' fits' : ' bad') : ''}`} />;
      })}
      {shown && <rect {...box(shown)} className="sh-rect draft" />}
      {p.clues.map(
        (k, i) =>
          k > 0 && (
            <text key={i} x={(i % n) + 0.5} y={Math.floor(i / n) + 0.68}>
              {k}
            </text>
          ),
      )}
      {shown && areaOf(shown) > 1 && (
        <text x={shown[3] + 0.76} y={shown[2] + 0.9} className="sh-size">
          {areaOf(shown)}
        </text>
      )}
      {cursor >= 0 && <rect x={(cursor % n) + 0.1} y={Math.floor(cursor / n) + 0.1} width="0.8" height="0.8" rx="0.1" className="sh-cursor" />}
    </svg>
  );
}

const spec: LogicSpec<Shikaku, Rect[]> = {
  id: 'shikaku',
  title: 'Shikaku',
  accent: '#7c3aed',
  sizes: [
    [5, '5×5'],
    [7, '7×7'],
    [10, '10×10'],
  ],
  defaultSize: 7,
  generate: (n, rng) => generateShikaku(n, rng),
  init: () => [],
  solved: shikakuSolved,
  hint: (p, s) => {
    const next = p.solution.find((r) => !s.some((x) => same(x, r)));
    return next ? addRect(s, next) : null;
  },
  pills: (p, s) => [{ label: 'Left', value: p.n * p.n - s.reduce((total, r) => total + areaOf(r), 0) }],
  Board,
};

export const AppShikaku = () => <LogicGame spec={spec} />;
