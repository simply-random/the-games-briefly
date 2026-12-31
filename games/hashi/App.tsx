import { LogicGame, logicTutorial, type BoardProps, type LogicSpec } from '../../shared/logic';
import { bridgesAt, generateHashi, hashiSolved, type Hashi } from './engine';
import { PUZZLE, START, STEPS } from './tutorial';

function Board({ p, s, set, done, showErrors }: BoardProps<Hashi, number[]>) {
  const { n, islands, links, need } = p;
  const at = (i: number) => [(islands[i] % n) * 40 + 24, Math.floor(islands[i] / n) * 40 + 24];
  const size = n * 40 + 8;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="ha-board">
      {links.map(({ a, b, crosses }, k) => {
        const [x1, y1] = at(a);
        const [x2, y2] = at(b);
        const flat = y1 === y2;
        const free = crosses.every((x) => !s[x]);
        const toggle = () => free && set(s.map((d, i) => (i === k ? (d + 1) % 3 : d)));
        return (
          <g
            key={k}
            role="button"
            tabIndex={free ? 0 : -1}
            aria-disabled={!free}
            aria-label={`${need[a]}–${need[b]}: ${s[k]}`}
            onClick={toggle}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              toggle();
            }}
          >
            <line x1={x1} y1={y1} x2={x2} y2={y2} className="hit" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} className="guide" />
            {(s[k] === 1 ? [0] : s[k] === 2 ? [-4, 4] : []).map((o) => (
              <line key={o} x1={x1 + (flat ? 0 : o)} y1={y1 + (flat ? o : 0)} x2={x2 + (flat ? 0 : o)} y2={y2 + (flat ? o : 0)} className="bridge" />
            ))}
          </g>
        );
      })}
      {islands.map((_, i) => {
        const [x, y] = at(i);
        const have = bridgesAt(p, s, i);
        const state = have === need[i] ? 'full' : have > need[i] && showErrors && !done ? 'over' : '';
        return (
          <g key={i} className={`island ${state}`}>
            <circle cx={x} cy={y} r={16} />
            <text x={x} y={y + 6}>
              {need[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const spec: LogicSpec<Hashi, number[]> = {
  id: 'hashi',
  title: 'Hashi',
  accent: '#0891b2',
  sizes: [
    [7, '7×7'],
    [9, '9×9'],
    [11, '11×11'],
  ],
  defaultSize: 7,
  daily: 9,
  generate: (n, rng) => generateHashi(n, rng),
  init: (p) => p.links.map(() => 0),
  solved: hashiSolved,
  hint: (p, s) => {
    const over = s.findIndex((d, k) => d > p.solution[k]);
    const k = over >= 0 ? over : s.findIndex((d, i) => d < p.solution[i]);
    return k < 0 ? null : s.map((d, i) => (i === k ? p.solution[k] : d));
  },
  Board,
  tutorial: logicTutorial(PUZZLE, START, STEPS, Board, (k) => `g:nth-of-type(${k + 1}) .guide { stroke: var(--game-accent); stroke-width: 8; stroke-opacity: 0.45 }`),
};

export const AppHashi = () => <LogicGame spec={spec} />;
