import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { generateTents, tentErrors, tentsSolved, type Tents } from './engine';

function Board({ p, s, set, showErrors }: BoardProps<Tents, number[]>) {
  const { n } = p;
  const bad = tentErrors(p, s);
  const clue = (k: number, line: number[], wrong: boolean) => {
    const full = line.filter((i) => s[i] === 1).length === k;
    return <div className={`k-cell clue${showErrors && wrong ? ' bad' : full ? ' full' : ''}`}>{k}</div>;
  };
  const cells = s.map((m, i) =>
    p.trees[i] ? (
      <div key={i} className="k-cell tree" role="img" aria-label={`${Math.floor(i / n) + 1}, ${(i % n) + 1}: ♣`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M10.5 15h3v6h-3Z" fill="#92400e" />
          <circle cx="12" cy="9.5" r="7" fill="#16a34a" />
          <circle cx="9.8" cy="7.5" r="2" fill="#4ade80" />
        </svg>
      </div>
    ) : (
      <button
        key={i}
        type="button"
        className={`k-cell m${m}${showErrors && bad.cells.has(i) ? ' err' : ''}`}
        aria-label={`${Math.floor(i / n) + 1}, ${(i % n) + 1}: ${['–', '▲', '×'][m]}`}
        onClick={() => set(s.map((x, k) => (k === i ? (x + 1) % 3 : x)))}
      >
        {m === 1 && (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4L22 20H2Z" fill="#ea580c" />
            <path d="M12 9L16 20H8Z" fill="#7c2d12" />
          </svg>
        )}
      </button>
    ),
  );
  const line = Array.from({ length: n }, (_, k) => k);
  return (
    <div className="k-grid" style={{ gridTemplateColumns: `repeat(${n + 1}, minmax(0, 1fr))`, '--n': n + 1 } as React.CSSProperties}>
      <div className="k-cell clue" />
      {line.map((c) => (
        <div key={c} className="tent-slot">
          {clue(p.cols[c], line.map((r) => r * n + c), bad.cols.has(c))}
        </div>
      ))}
      {line.flatMap((r) => [
        <div key={`r${r}`} className="tent-slot">
          {clue(p.rows[r], line.map((c) => r * n + c), bad.rows.has(r))}
        </div>,
        ...cells.slice(r * n, r * n + n),
      ])}
    </div>
  );
}

const spec: LogicSpec<Tents, number[]> = {
  id: 'tents',
  title: 'Tents',
  accent: '#16a34a',
  sizes: [
    [6, '6×6'],
    [8, '8×8'],
    [10, '10×10'],
  ],
  defaultSize: 6,
  generate: (n, rng) => generateTents(n, rng),
  init: (p) => p.trees.map(() => 0),
  solved: tentsSolved,
  hint: (p, s) => {
    const wrong = s.findIndex((m, i) => m > 0 && (m === 1) !== p.tents[i]);
    const i = wrong >= 0 ? wrong : s.findIndex((m, k) => m !== 1 && p.tents[k]);
    return i < 0 ? null : s.map((m, k) => (k === i ? (p.tents[i] ? 1 : 2) : m));
  },
  Board,
};

export const AppTents = () => <LogicGame spec={spec} />;
