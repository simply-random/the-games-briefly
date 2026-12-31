import { ArcadeGame, useArcade } from '../../shared/arcade';
import { DPad, keyDir, useKeys, useSwipe, type Dir } from '../../shared/kit';
import { range } from '../../shared/util';
import { isWall, newMaze, position, SIZE, stepMaze, turnMouse } from './engine';

const CATS = ['#f97316', '#a855f7', '#14b8a6', '#eab308'];
const ANGLE: Record<Dir, number> = { right: 0, down: 90, left: 180, up: 270 };
const WALLS = range(SIZE * SIZE).filter((i) => isWall(i % SIZE, Math.floor(i / SIZE)));

export function AppMazeChase() {
  const game = useArcade('mazechase', newMaze, (s, dt) => stepMaze(s, dt), (s) => s.level > 1);
  const { s, setS, phase } = game;
  const turn = (d: Dir) => phase === 'run' && setS((x) => turnMouse(x, d));
  useKeys((key) => {
    const d = keyDir(key);
    if (!d || phase !== 'run') return false;
    turn(d);
    return true;
  });
  const swipe = useSwipe(turn);
  const [mx, my] = position(s.mouse);

  return (
    <ArcadeGame
      id="mazechase"
      title="Maze Chase"
      accent="#eab308"
      game={game}
      pills={[
        { label: 'Level', value: s.level },
        { label: 'Lives', value: s.lives },
      ]}
      below={<DPad onDir={turn} />}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mc-board" role="img" aria-label="Maze Chase" {...swipe}>
        {WALLS.map((i) => (
          <rect key={i} x={(i % SIZE) - 0.01} y={Math.floor(i / SIZE) - 0.01} width="1.02" height="1.02" className="mc-wall" />
        ))}
        {[...s.food].map(([i, kind]) => {
          const [x, y] = [(i % SIZE) + 0.5, Math.floor(i / SIZE) + 0.5];
          return kind === 2 ? (
            <path key={i} d={`M${x - 0.35} ${y + 0.25}V${y}L${x + 0.35} ${y - 0.3}V${y + 0.25}Z`} className="mc-cheese" />
          ) : (
            <circle key={i} cx={x} cy={y} r="0.09" className="mc-crumb" />
          );
        })}
        <g transform={`translate(${mx + 0.5} ${my + 0.5}) rotate(${s.mouse.dir ? ANGLE[s.mouse.dir] : 0})`}>
          <path d="M-0.35 0q-0.25 0.2 -0.4 -0.1" className="mc-tail" />
          <ellipse rx="0.42" ry="0.3" className="mc-mouse" />
          <circle cx="0.05" cy="-0.27" r="0.15" className="mc-ear" />
          <circle cx="0.05" cy="0.27" r="0.15" className="mc-ear" />
          <circle cx="0.4" r="0.06" fill="#f472b6" />
        </g>
        {s.cats.map((cat) => {
          const [x, y] = position(cat);
          const scared = s.scared > 0;
          const fading = scared && s.scared < 2 && Math.floor(s.scared * 5) % 2 === 0;
          return (
            <g key={cat.id} transform={`translate(${x + 0.5} ${y + 0.5})`} opacity={cat.wait > 0 ? 0.5 : 1}>
              <path d="M-0.4 -0.45L-0.15 -0.25H0.15L0.4 -0.45V0.1A0.4 0.35 0 0 1 -0.4 0.1Z" fill={scared && !fading ? '#60a5fa' : CATS[cat.id]} />
              <circle cx="-0.15" cy="-0.02" r="0.08" fill="#fff" />
              <circle cx="0.15" cy="-0.02" r="0.08" fill="#fff" />
              <circle cx="-0.15" cy="-0.02" r="0.04" fill="#0f172a" />
              <circle cx="0.15" cy="-0.02" r="0.04" fill="#0f172a" />
            </g>
          );
        })}
      </svg>
    </ArcadeGame>
  );
}
