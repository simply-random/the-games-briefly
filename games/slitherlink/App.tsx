import { LogicGame, logicTutorial, type BoardProps, type LogicSpec } from '../../shared/logic';
import { edgesOf, generateSlitherlink, slitherErrors, slitherSolved, type Slitherlink } from './engine';
import { isFlat, PUZZLE, START, STEPS } from './tutorial';

const GAP = 40;
const PAD = 16;

function Board({ p, s, set, showErrors }: BoardProps<Slitherlink, number[]>) {
  const { n, clues } = p;
  const { dots, ofDot } = edgesOf(n);
  const bad = slitherErrors(p, s);
  const xy = (d: number) => [PAD + (d % (n + 1)) * GAP, PAD + Math.floor(d / (n + 1)) * GAP];
  const size = n * GAP + PAD * 2;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="sl-board">
      {clues.map(
        (k, i) =>
          k >= 0 && (
            <text
              key={i}
              x={PAD + (i % n) * GAP + GAP / 2}
              y={PAD + Math.floor(i / n) * GAP + GAP / 2 + 7}
              className={showErrors && bad.cells.has(i) ? 'bad' : ''}
            >
              {k}
            </text>
          ),
      )}
      {dots.map(([a, b], e) => {
        const [x1, y1] = xy(a);
        const [x2, y2] = xy(b);
        const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
        const wrong = showErrors && s[e] === 1 && (bad.dots.has(a) || bad.dots.has(b));
        const toggle = () => set(s.map((m, k) => (k === e ? (m + 1) % 3 : m)));
        return (
          <g
            key={e}
            role="button"
            tabIndex={0}
            aria-label={`${e + 1}: ${['–', '┃', '×'][s[e]]}`}
            onClick={toggle}
            onKeyDown={(ev) => {
              if (ev.key !== 'Enter' && ev.key !== ' ') return;
              ev.preventDefault();
              toggle();
            }}
          >
            <polygon
              className="sl-hit"
              points={`${x1},${y1} ${mx + (y2 - y1) / 2},${my - (x2 - x1) / 2} ${x2},${y2} ${mx - (y2 - y1) / 2},${my + (x2 - x1) / 2}`}
            />
            {s[e] === 1 && <line x1={x1} y1={y1} x2={x2} y2={y2} className={wrong ? 'bad' : ''} />}
            {s[e] === 2 && <path d={`M${mx - 4} ${my - 4}l8 8m0 -8l-8 8`} />}
          </g>
        );
      })}
      {ofDot.map((_, d) => {
        const [x, y] = xy(d);
        return <circle key={d} cx={x} cy={y} r={3} />;
      })}
    </svg>
  );
}

const spec: LogicSpec<Slitherlink, number[]> = {
  id: 'slitherlink',
  title: 'Slitherlink',
  accent: '#22c55e',
  sizes: [
    [5, '5×5'],
    [7, '7×7'],
    [9, '9×9'],
  ],
  defaultSize: 5,
  daily: 7,
  generate: (n, rng) => generateSlitherlink(n, rng),
  init: (p) => p.loop.map(() => 0),
  solved: slitherSolved,
  hint: (p, s) => {
    const wrong = s.findIndex((m, e) => m > 0 && (m === 1) !== p.loop[e]);
    const e = wrong >= 0 ? wrong : s.findIndex((m, k) => m === 0 && p.loop[k]);
    return e < 0 ? null : s.map((m, k) => (k === e ? (p.loop[e] ? 1 : 2) : m));
  },
  Board,
  tutorial: logicTutorial(PUZZLE, START, STEPS, Board, (e) => `g:nth-of-type(${e + 1}) .sl-hit { fill: var(--game-accent); fill-opacity: 0.5; transform-box: fill-box; transform-origin: center; transform: ${isFlat(e) ? 'scaleY' : 'scaleX'}(0.25) }`),
};

export const AppSlitherlink = () => <LogicGame spec={spec} />;
