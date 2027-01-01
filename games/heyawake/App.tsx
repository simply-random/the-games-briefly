import { LogicGame, type BoardProps, type LogicSpec } from '../../shared/logic';
import { generateHeyawake, heyawakeErrors, heyawakeSolved, type Heyawake } from './engine';

function Board({ p, s, set, done, showErrors }: BoardProps<Heyawake, number[]>) {
  const { n, room, clue } = p;
  const bad = showErrors && !done ? heyawakeErrors(p, s) : new Set<number>();
  const edge = (i: number) =>
    `${i % n < n - 1 && room[i] !== room[i + 1] ? ' er' : ''}${i + n < n * n && room[i] !== room[i + n] ? ' eb' : ''}`;
  return (
    <div className="k-grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, '--n': n } as React.CSSProperties}>
      {s.map((m, i) => {
        const first = room.indexOf(room[i]) === i && clue[room[i]] >= 0;
        return (
          <button
            key={i}
            type="button"
            className={`k-cell m${m}${bad.has(i) ? ' err' : ''}${edge(i)}`}
            aria-label={`${Math.floor(i / n) + 1}, ${(i % n) + 1}: ${first ? `${clue[room[i]]} ` : ''}${['–', '·', '■'][m]}`}
            onClick={() => set(s.map((x, k) => (k === i ? (x + 2) % 3 : x)))}
          >
            {first && <span className="hw-clue">{clue[room[i]]}</span>}
            {m === 1 && <span className="hw-dot" />}
          </button>
        );
      })}
    </div>
  );
}

const spec: LogicSpec<Heyawake, number[]> = {
  id: 'heyawake',
  title: 'Heyawake',
  accent: '#4f46e5',
  sizes: [
    [6, '6×6'],
    [8, '8×8'],
    [9, '9×9'],
  ],
  defaultSize: 6,
  generate: (n, rng) => generateHeyawake(n, rng),
  init: (p) => p.room.map(() => 0),
  solved: heyawakeSolved,
  hint: (p, s) => {
    const wrong = s.findIndex((m, i) => m > 0 && (m === 2) !== p.shaded[i]);
    const i = wrong >= 0 ? wrong : s.findIndex((m, k) => m !== 2 && p.shaded[k]);
    return i < 0 ? null : s.map((m, k) => (k === i ? (p.shaded[i] ? 2 : 1) : m));
  },
  Board,
};

export const AppHeyawake = () => <LogicGame spec={spec} />;
