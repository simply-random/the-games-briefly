import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { generateStarBattle, starErrors, starSolved, type StarBattle } from './engine';

/** Classes that draw a thick line where the region changes. */
function edge({ n, region }: StarBattle, i: number): string {
  const right = i % n < n - 1 && region[i] !== region[i + 1];
  const below = i + n < n * n && region[i] !== region[i + n];
  return `${right ? ' er' : ''}${below ? ' eb' : ''}`;
}

function Board({ p, s, set, done, showErrors }: BoardProps<StarBattle, number[]>) {
  const bad = showErrors && !done ? starErrors(p, s) : new Set<number>();
  return (
    <div className="k-grid" style={{ gridTemplateColumns: `repeat(${p.n}, minmax(0, 1fr))`, '--n': p.n } as React.CSSProperties}>
      {s.map((m, i) => (
        <button
          key={i}
          type="button"
          className={`k-cell m${m}${bad.has(i) ? ' err' : ''}${edge(p, i)} g${p.region[i]}`}
          aria-label={`${Math.floor(i / p.n) + 1}, ${(i % p.n) + 1}: ${`${p.region[i] + 1} ${['', '×', '★'][m]}`}`}
          onClick={() => set(s.map((x, k) => (k === i ? (x + 1) % 3 : x)))}
        >
          {['', '×', '★'][m]}
        </button>
      ))}
    </div>
  );
}

const spec: LogicSpec<StarBattle, number[]> = {
  id: 'starbattle',
  title: 'Star Battle',
  accent: '#f59e0b',
  sizes: [
    [6, '6×6'],
    [8, '8×8'],
    [9, '9×9'],
  ],
  defaultSize: 6,
  daily: 8,
  generate: (n, rng) => generateStarBattle(n, rng),
  init: (p) => p.region.map(() => 0),
  solved: (p, s) => starSolved(p, s),
  hint: (p, s) => {
    const isStar = (i: number) => p.stars[Math.floor(i / p.n)] === i % p.n;
    const wrong = s.findIndex((m, i) => (m === 2 && !isStar(i)) || (m === 1 && isStar(i)));
    const i = wrong >= 0 ? wrong : s.findIndex((m, k) => m !== 2 && isStar(k));
    return i < 0 ? null : s.map((m, k) => (k === i ? (isStar(i) ? 2 : 1) : m));
  },
  Board,
};

export const AppStarBattle = () => <LogicGame spec={spec} />;
