import { useMemo } from 'react';
import { emptyNums, hintNums, LogicGame, NumBoard, type BoardProps, type LogicSpec, type NumState } from '../../shared/logic';
import { generateJigsaw, jigsawErrors, jigsawSolved, regionTints, type Jigsaw } from './engine';

function Board({ p, s, set, showErrors }: BoardProps<Jigsaw, NumState>) {
  const { n, region } = p;
  const bad = showErrors ? jigsawErrors(p, s.v) : new Set<number>();
  const tints = useMemo(() => regionTints(n, region), [n, region]);
  return (
    <NumBoard
      cols={n}
      max={n}
      s={s}
      set={set}
      given={(i) => p.given[i] > 0}
      error={(i) => bad.has(i)}
      className={(i) =>
        `js-${tints[region[i]]}${i % n < n - 1 && region[i] !== region[i + 1] ? ' er' : ''}${i + n < n * n && region[i] !== region[i + n] ? ' eb' : ''}`
      }
    />
  );
}

const spec: LogicSpec<Jigsaw, NumState> = {
  id: 'jigsawsudoku',
  title: 'Jigsaw Sudoku',
  accent: '#0284c7',
  sizes: [
    [6, '6×6'],
    [7, '7×7'],
    [9, '9×9'],
  ],
  defaultSize: 7,
  generate: (n, rng) => generateJigsaw(n, rng),
  init: (p) => emptyNums(p.given),
  solved: (p, s) => jigsawSolved(p, s.v),
  hint: (p, s) => hintNums(p.solution, s),
  Board,
};

export const AppJigsawSudoku = () => <LogicGame spec={spec} />;
