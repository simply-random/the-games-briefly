import { emptyNums, hintNums, LogicGame, NumBoard, type BoardProps, type LogicSpec, type NumState } from '../../shared/logic';
import { generateKakuro, kakuroErrors, kakuroSolved, type Kakuro } from './engine';

function Board({ p, s, set, showErrors }: BoardProps<Kakuro, NumState>) {
  const bad = showErrors ? kakuroErrors(p, s.v) : new Set<number>();
  return (
    <NumBoard
      cols={p.n}
      max={9}
      s={s}
      set={set}
      given={(i) => p.given[i] > 0}
      blocked={(i) => !p.white[i]}
      error={(i) => bad.has(i)}
      className={(i) => (p.white[i] ? '' : 'ka-black')}
      extra={(i) => {
        if (p.white[i]) return null;
        const across = p.runs.find((r) => r.clue === i && r.across);
        const down = p.runs.find((r) => r.clue === i && !r.across);
        if (!across && !down) return null;
        return (
          <span className="ka-clue">
            <b className="across">{across?.sum}</b>
            <b className="down">{down?.sum}</b>
          </span>
        );
      }}
    />
  );
}

const spec: LogicSpec<Kakuro, NumState> = {
  id: 'kakuro',
  title: 'Kakuro',
  accent: '#14b8a6',
  sizes: [
    [6, '6×6'],
    [8, '8×8'],
    [10, '10×10'],
  ],
  defaultSize: 6,
  daily: 8,
  generate: (n, rng) => generateKakuro(n, rng),
  init: (p) => emptyNums(p.given),
  solved: (p, s) => kakuroSolved(p, s.v),
  hint: (p, s) => hintNums(p.solution, s),
  Board,
};

export const AppKakuro = () => <LogicGame spec={spec} />;
