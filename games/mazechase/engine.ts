import { cue, NO_CUE, type ArcadeState } from '../../shared/arcade';
import type { Dir } from '../../shared/kit';
import { pick, range, type Rng } from '../../shared/util';

/** Left half of the maze including the middle column; the right half mirrors it. */
const HALF = [
  '#########',
  '#.......#',
  '#.##.##.#',
  '#o##.##..',
  '#........',
  '#.##.#.##',
  '#....#...',
  '####.##.#',
  '.........',
  '####.##.#',
  '#....#...',
  '#.##.#.##',
  '#........',
  '#o##.##..',
  '#.##.##.#',
  '#.......#',
  '#########',
];
export const SIZE = 17;
const MAZE = HALF.map((row) => row + [...row.slice(0, -1)].reverse().join(''));
export const isWall = (x: number, y: number): boolean => MAZE[y]?.[(x + SIZE) % SIZE] === '#';

export const VEC: Record<Dir, readonly [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const DIRS = Object.keys(VEC) as Dir[];
const BACK: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

/** Something moving from tile (x, y) towards the next tile in `dir`; `p` is the progress from 0 to 1. */
export interface Mover {
  x: number;
  y: number;
  dir: Dir | null;
  p: number;
}
export interface Cat extends Mover {
  id: number;
  /** Seconds before the cat starts moving. */
  wait: number;
}
export interface MazeState extends ArcadeState {
  mouse: Mover;
  want: Dir | null;
  cats: Cat[];
  /** Remaining food: 1 = crumb, 2 = cheese, keyed by y * SIZE + x. */
  food: ReadonlyMap<number, number>;
  scared: number;
  combo: number;
  lives: number;
  level: number;
}

const START = { x: 8, y: 12, dir: null, p: 0 };
const spawnCats = (level: number): Cat[] =>
  [[8, 8], [7, 8], [9, 8], [8, 6]].map(([x, y], id) => ({ id, x, y, dir: null, p: 0, wait: 1.2 + id * Math.max(1.5, 5 - level) }));
const allFood = () =>
  new Map(
    range(SIZE * SIZE).flatMap((i) => {
      const [x, y] = [i % SIZE, Math.floor(i / SIZE)];
      return isWall(x, y) || (x === START.x && y === START.y) ? [] : [[i, MAZE[y][x] === 'o' ? 2 : 1] as const];
    }),
  );

export const newMaze = (): MazeState => ({
  mouse: START, want: null, cats: spawnCats(1), food: allFood(), scared: 0, combo: 0, lives: 3, level: 1, score: 0, over: false, cue: NO_CUE,
});

const open = (m: Mover, dir: Dir) => !isWall(m.x + VEC[dir][0], m.y + VEC[dir][1]);
export const position = (m: Mover): [number, number] =>
  m.dir ? [m.x + VEC[m.dir][0] * m.p, m.y + VEC[m.dir][1] * m.p] : [m.x, m.y];

/** Advances a mover; `choose` picks the next direction at every tile centre. */
function advance<T extends Mover>(m: T, distance: number, choose: (m: T) => Dir | null): T {
  let cur = m;
  let left = distance;
  while (left > 0) {
    if (!cur.dir) {
      const dir = choose(cur);
      if (!dir) return cur;
      cur = { ...cur, dir, p: 0 };
    }
    const step = Math.min(left, 1 - cur.p);
    left -= step;
    if (cur.p + step >= 1 - 1e-9) {
      const [dx, dy] = VEC[cur.dir!];
      const arrived = { ...cur, x: (cur.x + dx + SIZE) % SIZE, y: cur.y + dy, p: 0 };
      cur = { ...arrived, dir: choose(arrived) };
      if (!cur.dir) return cur;
    } else cur = { ...cur, p: cur.p + step };
  }
  return cur;
}

export function turnMouse(s: MazeState, want: Dir): MazeState {
  const { mouse } = s;
  // Reversing works anywhere, other turns at the next tile centre.
  if (mouse.dir && BACK[mouse.dir] === want) {
    const [dx, dy] = VEC[mouse.dir];
    return { ...s, want, mouse: { x: (mouse.x + dx + SIZE) % SIZE, y: mouse.y + dy, dir: want, p: 1 - mouse.p } };
  }
  return { ...s, want };
}

function catChoice(s: MazeState, cat: Cat, rng: Rng): Dir | null {
  const exits = DIRS.filter((d) => open(cat, d));
  const forward = exits.filter((d) => !cat.dir || d !== BACK[cat.dir]);
  const options = forward.length ? forward : exits;
  if (s.scared > 0 || rng() < [0.1, 0.25, 0.4, 0.7][cat.id]) return pick(options, rng);
  // The second cat aims ahead of the mouse to cut it off.
  const lead = cat.id === 1 && s.mouse.dir ? VEC[s.mouse.dir].map((v) => v * 4) : [0, 0];
  const gap = (d: Dir) => Math.hypot(cat.x + VEC[d][0] - s.mouse.x - lead[0], cat.y + VEC[d][1] - s.mouse.y - lead[1]);
  return options.reduce((a, b) => (gap(b) < gap(a) ? b : a));
}

export function stepMaze(s: MazeState, dt: number, rng: Rng = Math.random): MazeState {
  const speed = 5.2 + Math.min(1.5, s.level * 0.15);
  const mouse = advance(s.mouse, speed * dt, (m) => (s.want && open(m, s.want) ? s.want : m.dir && open(m, m.dir) ? m.dir : null));
  let next: MazeState = { ...s, mouse, scared: Math.max(0, s.scared - dt) };
  const tile = mouse.y * SIZE + mouse.x;
  const eaten = s.food.get(tile);
  if (eaten) {
    const food = new Map(s.food);
    food.delete(tile);
    next = { ...next, food, score: next.score + (eaten === 2 ? 50 : 10), cue: cue(next, eaten === 2 ? 'flag' : 'tick') };
    if (eaten === 2) next = { ...next, scared: Math.max(3, 7 - s.level * 0.5), combo: 0 };
    if (!food.size) {
      return { ...next, food: allFood(), mouse: START, want: null, cats: spawnCats(s.level + 1), scared: 0, level: s.level + 1, score: next.score + 200, cue: cue(next, 'clear') };
    }
  }
  const catSpeed = next.scared > 0 ? 3 : speed * Math.min(0.97, 0.66 + s.level * 0.05);
  next.cats = s.cats.map((c) => (c.wait > 0 ? { ...c, wait: c.wait - dt } : advance(c, catSpeed * dt, (m) => catChoice(next, m, rng))));
  const [mx, my] = position(mouse);
  for (const cat of next.cats) {
    const [cx, cy] = position(cat);
    if (Math.hypot(cx - mx, cy - my) > 0.65) continue;
    if (next.scared > 0) {
      const combo = next.combo + 1;
      next = {
        ...next,
        combo,
        score: next.score + 100 * 2 ** Math.min(3, combo),
        cats: next.cats.map((c) => (c.id === cat.id ? { ...spawnCats(1)[0], id: c.id, wait: 3 } : c)),
        cue: cue(next, 'capture'),
      };
    } else if (cat.wait <= 0) {
      const lives = next.lives - 1;
      return { ...next, lives, over: lives === 0, mouse: START, want: null, cats: spawnCats(s.level), cue: cue(next, 'error') };
    }
  }
  return next;
}
