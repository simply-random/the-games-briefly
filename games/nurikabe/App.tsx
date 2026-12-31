import { LogicGame, logicTutorial, markCell, type BoardProps, type LogicSpec } from '../../shared/logic';
import { generateNurikabe, nurikabeErrors, nurikabeSolved, type Nurikabe } from './engine';
import { PUZZLE, START, STEPS } from './tutorial';

function Board({ p, s, set, done, showErrors }: BoardProps<Nurikabe, number[]>) {
  const bad = showErrors && !done ? nurikabeErrors(p, s) : new Set<number>();
  return (
    <div className="k-grid" style={{ gridTemplateColumns: `repeat(${p.n}, minmax(0, 1fr))`, '--n': p.n } as React.CSSProperties}>
      {s.map((m, i) => (
        <button
          key={i}
          type="button"
          className={`k-cell m${m}${bad.has(i) ? ' err' : ''}${p.clues[i] ? ' clue' : ''}`}
          aria-label={`${Math.floor(i / p.n) + 1}, ${(i % p.n) + 1}: ${p.clues[i] || ['–', '■', '•'][m]}`}
          disabled={p.clues[i] > 0}
          onClick={() => set(s.map((x, k) => (k === i ? (x + 1) % 3 : x)))}
        >
          {p.clues[i] || (m === 2 ? '•' : '')}
        </button>
      ))}
    </div>
  );
}

const spec: LogicSpec<Nurikabe, number[]> = {
  id: 'nurikabe',
  title: 'Nurikabe',
  accent: '#0284c7',
  sizes: [
    [5, '5×5'],
    [6, '6×6'],
    [7, '7×7'],
  ],
  defaultSize: 5,
  generate: (n) => generateNurikabe(n),
  init: (p) => p.clues.map(() => 0),
  solved: (p, s) => nurikabeSolved(p, s),
  hint: (p, s) => {
    const wrong = s.findIndex((m, i) => m > 0 && (m === 1) !== p.sea[i]);
    const i = wrong >= 0 ? wrong : s.findIndex((m, k) => m === 0 && p.sea[k]);
    return i < 0 ? null : s.map((m, k) => (k === i ? (p.sea[i] ? 1 : 2) : m));
  },
  Board,
  tutorial: logicTutorial(PUZZLE, START, STEPS, Board, markCell),
};

export const AppNurikabe = () => <LogicGame spec={spec} />;
