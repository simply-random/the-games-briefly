import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { binairoErrors, binairoSolved, generateBinairo, type Binairo } from './engine';

function Board({ p, s, set, done, showErrors }: BoardProps<Binairo, number[]>) {
  const bad = showErrors && !done ? binairoErrors(p.n, s) : new Set<number>();
  return (
    <div className="k-grid" style={{ gridTemplateColumns: `repeat(${p.n}, minmax(0, 1fr))`, '--n': p.n } as React.CSSProperties}>
      {s.map((m, i) => (
        <button
          key={i}
          type="button"
          className={`k-cell m${m}${bad.has(i) ? ' err' : ''}${p.given[i] ? ' given' : ' entry'}`}
          aria-label={`${Math.floor(i / p.n) + 1}, ${(i % p.n) + 1}: ${m ? m - 1 : '–'}`}
          disabled={p.given[i] > 0}
          onClick={() => set(s.map((x, k) => (k === i ? (x + 1) % 3 : x)))}
        >
          {m ? m - 1 : ''}
        </button>
      ))}
    </div>
  );
}

const spec: LogicSpec<Binairo, number[]> = {
  id: 'binairo',
  title: 'Binairo',
  accent: '#6366f1',
  sizes: [
    [6, '6×6'],
    [8, '8×8'],
    [10, '10×10'],
  ],
  defaultSize: 6,
  generate: (n) => generateBinairo(n),
  init: (p) => p.given,
  solved: (p, s) => binairoSolved(p.n, s),
  hint: (p, s) => {
    const wrong = s.findIndex((m, i) => m > 0 && m !== p.solution[i]);
    const i = wrong >= 0 ? wrong : s.indexOf(0);
    return i < 0 ? null : s.map((m, k) => (k === i ? p.solution[i] : m));
  },
  Board,
};

export const AppBinairo = () => <LogicGame spec={spec} />;
