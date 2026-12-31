import { LogicGame, logicTutorial, markCell, type BoardProps, type LogicSpec } from '../../shared/logic';
import { generateHitori, hitoriErrors, hitoriSolved, type Hitori } from './engine';
import { PUZZLE, START, STEPS } from './tutorial';

function Board({ p, s, set, done, showErrors }: BoardProps<Hitori, number[]>) {
  const bad = showErrors && !done ? hitoriErrors(p, s) : new Set<number>();
  return (
    <div className="k-grid" style={{ gridTemplateColumns: `repeat(${p.n}, minmax(0, 1fr))`, '--n': p.n } as React.CSSProperties}>
      {s.map((m, i) => (
        <button
          key={i}
          type="button"
          className={`k-cell m${m}${bad.has(i) ? ' err' : ''}`}
          aria-label={`${Math.floor(i / p.n) + 1}, ${(i % p.n) + 1}: ${`${p.digits[i]} ${m === 2 ? '■' : m === 1 ? '○' : ''}`}`}
          onClick={() => set(s.map((x, k) => (k === i ? (x + 1) % 3 : x)))}
        >
          <span>{p.digits[i]}</span>
        </button>
      ))}
    </div>
  );
}

const spec: LogicSpec<Hitori, number[]> = {
  id: 'hitori',
  title: 'Hitori',
  accent: '#64748b',
  sizes: [
    [5, '5×5'],
    [6, '6×6'],
    [8, '8×8'],
  ],
  defaultSize: 5,
  generate: (n) => generateHitori(n),
  init: (p) => p.digits.map(() => 0),
  solved: (p, s) => s.includes(2) && hitoriSolved(p, s),
  hint: (p, s) => {
    const wrong = s.findIndex((m, i) => m > 0 && (m === 2) !== p.shaded[i]);
    const i = wrong >= 0 ? wrong : s.findIndex((m, k) => m !== 2 && p.shaded[k]);
    return i < 0 ? null : s.map((m, k) => (k === i ? (p.shaded[i] ? 2 : 1) : m));
  },
  Board,
  tutorial: logicTutorial(PUZZLE, START, STEPS, Board, markCell),
};

export const AppHitori = () => <LogicGame spec={spec} />;
