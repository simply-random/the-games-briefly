import { emptyNums, hintNums, LogicGame, NumBoard, type BoardProps, type LogicSpec, type NumState } from '../../shared/logic';
import { generateSkyscrapers, isFrame, skyErrors, skySolved, type Skyscrapers } from './engine';

function Board({ p, s, set, showErrors }: BoardProps<Skyscrapers, NumState>) {
  const bad = showErrors ? skyErrors(p, s.v) : new Set<number>();
  return (
    <NumBoard
      cols={p.n + 2}
      max={p.n}
      s={s}
      set={set}
      given={(i) => p.given[i] > 0}
      blocked={(i) => isFrame(p.n, i)}
      error={(i) => bad.has(i)}
      className={(i) => (isFrame(p.n, i) ? `clue${bad.has(i) ? ' bad' : ''}` : '')}
      extra={(i) => p.clues[i] > 0 && p.clues[i]}
    />
  );
}

const spec: LogicSpec<Skyscrapers, NumState> = {
  id: 'skyscrapers',
  title: 'Skyscrapers',
  accent: '#0891b2',
  sizes: [
    [4, '4×4'],
    [5, '5×5'],
    [6, '6×6'],
  ],
  defaultSize: 4,
  generate: (n, rng) => generateSkyscrapers(n, rng),
  init: (p) => emptyNums(p.given),
  solved: (p, s) => skySolved(p, s.v),
  hint: (p, s) => hintNums(p.solution, s),
  Board,
};

export const AppSkyscrapers = () => <LogicGame spec={spec} />;
