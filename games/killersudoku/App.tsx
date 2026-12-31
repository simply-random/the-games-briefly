import { emptyNums, hintNums, LogicGame, NumBoard, type BoardProps, type LogicSpec, type NumState } from '../../shared/logic';
import { generateKiller, killerErrors, killerSolved, type KillerSudoku } from './engine';

function Board({ p, s, set, showErrors }: BoardProps<KillerSudoku, NumState>) {
  const bad = showErrors ? killerErrors(p, s.v) : new Set<number>();
  const differs = (i: number, j: number, sameLine: boolean) => !sameLine || p.cageOf[i] !== p.cageOf[j];
  return (
    <NumBoard
      cols={9}
      max={9}
      s={s}
      set={set}
      given={(i) => p.given[i] > 0}
      error={(i) => bad.has(i)}
      className={(i) => `${i % 9 === 2 || i % 9 === 5 ? 'box-r' : ''} ${[2, 5].includes(Math.floor(i / 9)) ? 'box-b' : ''}`}
      extra={(i) => {
        const cage = p.cages[p.cageOf[i]];
        const edges = [
          differs(i, i - 9, i >= 9) && 't',
          differs(i, i + 9, i < 72) && 'b',
          differs(i, i - 1, i % 9 > 0) && 'l',
          differs(i, i + 1, i % 9 < 8) && 'r',
        ];
        return (
          <>
            <span className={`ks-cage ${edges.filter(Boolean).join(' ')}`} />
            {cage.cells[0] === i && <span className="ks-sum">{cage.sum}</span>}
          </>
        );
      }}
    />
  );
}

const spec: LogicSpec<KillerSudoku, NumState> = {
  id: 'killersudoku',
  title: 'Killer Sudoku',
  accent: '#e11d48',
  levels: true,
  defaultSize: 1,
  daily: 2,
  generate: (level, rng) => generateKiller(level, rng),
  init: (p) => emptyNums(p.given),
  solved: (p, s) => killerSolved(p, s.v),
  hint: (p, s) => hintNums(p.solution, s),
  Board,
};

export const AppKillerSudoku = () => <LogicGame spec={spec} />;
