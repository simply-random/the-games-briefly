import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { akariSolved, akariState, generateAkari, type Akari } from './engine';

function Board({ p, s, set, showErrors }: BoardProps<Akari, number[]>) {
  const { lit, bad } = akariState(p, s);
  return (
    <div className="k-grid" style={{ gridTemplateColumns: `repeat(${p.n}, minmax(0, 1fr))`, '--n': p.n } as React.CSSProperties}>
      {p.cells.map((k, i) => {
        const err = showErrors && bad.has(i);
        if (k !== -2) {
          return (
            <div key={i} className={`k-cell wall${err ? ' bad' : ''}`}>
              {k >= 0 && k}
            </div>
          );
        }
        return (
          <button
            key={i}
            type="button"
            className={`k-cell${lit.has(i) ? ' lit' : ''}${err ? ' bad' : ''}`}
            aria-label={`${Math.floor(i / p.n) + 1}, ${(i % p.n) + 1}: ${['–', '●', '×'][s[i]]}${lit.has(i) ? ' ☼' : ''}`}
            onClick={() => set(s.map((m, j) => (j === i ? (m + 1) % 3 : m)))}
          >
            {s[i] === 1 && (
              <svg viewBox="0 0 24 24" className="bulb" aria-hidden="true">
                <path d="M12 3a6.5 6.5 0 0 0-3.6 11.9V17h7.2v-2.1A6.5 6.5 0 0 0 12 3Z" />
                <path d="M9 18.5h6M10 21h4" className="base" />
              </svg>
            )}
            {s[i] === 2 && <span className="cross">×</span>}
          </button>
        );
      })}
    </div>
  );
}

const spec: LogicSpec<Akari, number[]> = {
  id: 'akari',
  title: 'Light Up',
  accent: '#eab308',
  sizes: [
    [6, '6×6'],
    [8, '8×8'],
    [10, '10×10'],
  ],
  defaultSize: 6,
  generate: (n, rng) => generateAkari(n, rng),
  init: (p) => p.cells.map(() => 0),
  solved: akariSolved,
  hint: (p, s) => {
    const wrong = s.findIndex((m, i) => m > 0 && (m === 1) !== p.bulbs[i]);
    const i = wrong >= 0 ? wrong : s.findIndex((m, k) => m !== 1 && p.bulbs[k]);
    return i < 0 ? null : s.map((m, k) => (k === i ? (p.bulbs[i] ? 1 : 2) : m));
  },
  Board,
};

export const AppAkari = () => <LogicGame spec={spec} />;
