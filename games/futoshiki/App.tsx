import { emptyNums, hintNums, LogicGame, NumBoard, type BoardProps, type LogicSpec, type NumState } from '../../shared/logic';
import { futoshikiErrors, futoshikiSolved, generateFutoshiki, type Futoshiki } from './engine';

function Board({ p, s, set, showErrors }: BoardProps<Futoshiki, NumState>) {
  const bad = showErrors ? futoshikiErrors(p, s.v) : new Set<number>();
  return (
    <NumBoard
      cols={p.n}
      max={p.n}
      s={s}
      set={set}
      given={(i) => p.given[i] > 0}
      error={(i) => bad.has(i)}
      extra={(i) =>
        p.signs
          .filter(({ lo, hi }) => Math.min(lo, hi) === i)
          .map(({ lo, hi }) => {
            const across = Math.abs(lo - hi) === 1;
            return (
              <span key={`${lo}-${hi}`} className={`fu-sign ${across ? 'across' : 'down'}`}>
                {across ? (lo < hi ? '<' : '>') : lo < hi ? '∧' : '∨'}
              </span>
            );
          })
      }
    />
  );
}

const spec: LogicSpec<Futoshiki, NumState> = {
  id: 'futoshiki',
  title: 'Futoshiki',
  accent: '#0ea5e9',
  sizes: [
    [4, '4×4'],
    [5, '5×5'],
    [6, '6×6'],
  ],
  defaultSize: 5,
  generate: (n) => generateFutoshiki(n),
  init: (p) => emptyNums(p.given),
  solved: (p, s) => futoshikiSolved(p, s.v),
  hint: (p, s) => hintNums(p.solution, s),
  Board,
};

export const AppFutoshiki = () => <LogicGame spec={spec} />;
