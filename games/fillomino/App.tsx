import { emptyNums, hintNums, LogicGame, NumBoard, type BoardProps, type LogicSpec, type NumState } from '../../shared/logic';
import { fillominoErrors, fillominoSolved, generateFillomino, type Fillomino } from './engine';

function Board({ p, s, set, done, showErrors }: BoardProps<Fillomino, NumState>) {
  const { n } = p;
  const bad = showErrors && !done ? fillominoErrors(p, s.v) : new Set<number>();
  /** Draws a line between two different numbers. */
  const edge = (i: number) => {
    const split = (j: number) => s.v[i] > 0 && s.v[j] > 0 && s.v[i] !== s.v[j];
    return `${i % n < n - 1 && split(i + 1) ? ' er' : ''}${i + n < n * n && split(i + n) ? ' eb' : ''}`;
  };
  return (
    <NumBoard
      cols={n}
      max={p.max}
      s={s}
      set={set}
      given={(i) => p.given[i] > 0}
      error={(i) => bad.has(i)}
      className={(i) => `d${s.v[i]}${edge(i)}`}
    />
  );
}

const spec: LogicSpec<Fillomino, NumState> = {
  id: 'fillomino',
  title: 'Fillomino',
  accent: '#0d9488',
  sizes: [
    [5, '5×5'],
    [6, '6×6'],
    [8, '8×8'],
  ],
  defaultSize: 5,
  generate: (n, rng) => generateFillomino(n, rng),
  init: (p) => emptyNums(p.given),
  solved: (p, s) => fillominoSolved(p, s.v),
  hint: (p, s) => hintNums(p.solution, s),
  Board,
};

export const AppFillomino = () => <LogicGame spec={spec} />;
