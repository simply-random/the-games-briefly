import { bestMove, type Rules } from '../../shared/search';
import { range, type Rng } from '../../shared/util';

export interface AmazonsState {
  n: number;
  /** 0 = empty, 1 and 2 = amazons, 3 = blocked by an arrow. */
  cells: readonly number[];
  turn: 1 | 2;
  result: 0 | 1 | 2;
  last: AmazonsMove | null;
}
export interface AmazonsMove {
  from: number;
  to: number;
  arrow: number;
}

/** Starting squares of the second player at the top as [row, column]; the first player's are the same from below. */
const START: Record<number, [number, number][]> = {
  6: [[0, 2], [2, 0], [1, 5]],
  8: [[0, 2], [0, 5], [2, 0], [2, 7]],
  10: [[0, 3], [0, 6], [3, 0], [3, 9]],
};
export function newAmazons(n = 8): AmazonsState {
  const cells = range(n * n).map(() => 0);
  for (const [r, c] of START[n]) {
    cells[r * n + c] = 2;
    cells[(n - 1 - r) * n + (n - 1 - c)] = 1;
  }
  return { n, cells, turn: 1, result: 0, last: null };
}

const rayCache = new Map<number, number[][][]>();
/** Per square, the squares in each of the eight directions, nearest first. */
function raysOf(n: number): number[][][] {
  const known = rayCache.get(n);
  if (known) return known;
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
  const rays = range(n * n).map((i) =>
    dirs.map(([dr, dc]) => {
      const out: number[] = [];
      for (let r = Math.floor(i / n) + dr, c = (i % n) + dc; r >= 0 && c >= 0 && r < n && c < n; r += dr, c += dc) out.push(r * n + c);
      return out;
    }),
  );
  rayCache.set(n, rays);
  return rays;
}

/** Squares that a queen on `from` reaches. */
export function reach(n: number, cells: ArrayLike<number>, from: number): number[] {
  const out: number[] = [];
  for (const ray of raysOf(n)[from]) {
    for (const j of ray) {
      if (cells[j]) break;
      out.push(j);
    }
  }
  return out;
}
const canMove = (n: number, cells: ArrayLike<number>, side: number) =>
  range(n * n).some((i) => cells[i] === side && raysOf(n)[i].some((ray) => ray.length && !cells[ray[0]]));

/** Places an arrow may land after moving from `from` to `to`. */
export function arrowsAt(s: AmazonsState, from: number, to: number): number[] {
  const cells = [...s.cells];
  cells[to] = cells[from];
  cells[from] = 0;
  return reach(s.n, cells, to);
}
export function amazonsMoves(s: AmazonsState): AmazonsMove[] {
  const out: AmazonsMove[] = [];
  if (s.result) return out;
  const cells = [...s.cells];
  s.cells.forEach((x, from) => {
    if (x !== s.turn) return;
    const targets = reach(s.n, cells, from);
    cells[from] = 0;
    for (const to of targets) {
      cells[to] = x;
      for (const arrow of reach(s.n, cells, to)) out.push({ from, to, arrow });
      cells[to] = 0;
    }
    cells[from] = x;
  });
  return out;
}
export function moveAmazons(s: AmazonsState, m: AmazonsMove): AmazonsState {
  const cells = [...s.cells];
  cells[m.to] = cells[m.from];
  cells[m.from] = 0;
  cells[m.arrow] = 3;
  const turn = s.turn === 1 ? 2 : 1;
  return { ...s, cells, turn, last: m, result: canMove(s.n, cells, turn) ? 0 : s.turn };
}

/** Distance in moves from the nearest amazon of `side` to every square. */
function distances(n: number, cells: ArrayLike<number>, side: number, out: Uint8Array): void {
  out.fill(99);
  const rays = raysOf(n);
  const queue: number[] = [];
  for (let i = 0; i < n * n; i++) {
    if (cells[i] !== side) continue;
    out[i] = 0;
    queue.push(i);
  }
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k];
    const d = out[i] + 1;
    for (const ray of rays[i]) {
      for (const j of ray) {
        if (cells[j] || out[j] < d) break;
        if (out[j] === d) continue;
        out[j] = d;
        queue.push(j);
      }
    }
  }
}
const near = new Uint8Array(100);
const far = new Uint8Array(100);
/** Who gets to each empty square first, for the side to move, plus some freedom for every amazon. */
function territory(n: number, cells: ArrayLike<number>, turn: number): number {
  distances(n, cells, turn, near);
  distances(n, cells, 3 - turn, far);
  const rays = raysOf(n);
  let v = 0;
  for (let i = 0; i < n * n; i++) {
    const x = cells[i];
    if (x === 3) continue;
    if (x) {
      let open = 0;
      for (const ray of rays[i]) if (ray.length && !cells[ray[0]]) open++;
      v += (x === turn ? 1 : -1) * (open === 0 ? -6 : open === 1 ? -2 : open * 0.15);
    } else if (near[i] !== far[i]) {
      const sure = near[i] === 99 || far[i] === 99;
      v += (near[i] < far[i] ? 1 : -1) * (sure ? 1.3 : 1);
    } else if (near[i] < 99) v += 0.2;
  }
  return v;
}

const RULES: Rules<AmazonsState, AmazonsMove> = {
  moves: amazonsMoves,
  play: moveAmazons,
  worth: (s) => territory(s.n, s.cells, s.turn),
};

/** Calls `visit` with the board after every move of `side`; a true result stops the search. */
function eachMove(n: number, cells: number[], side: number, visit: (m: AmazonsMove) => boolean | void): void {
  for (let from = 0; from < n * n; from++) {
    if (cells[from] !== side) continue;
    const targets = reach(n, cells, from);
    cells[from] = 0;
    let stop = false;
    for (const to of targets) {
      cells[to] = side;
      for (const arrow of reach(n, cells, to)) {
        cells[arrow] = 3;
        stop = visit({ from, to, arrow }) === true;
        cells[arrow] = 0;
        if (stop) break;
      }
      cells[to] = 0;
      if (stop) break;
    }
    cells[from] = side;
    if (stop) return;
  }
}

export function amazonsAI(s: AmazonsState, level: number, rng: Rng = Math.random, budget = 900): AmazonsMove {
  const { n, turn } = s;
  const other = 3 - turn;
  const cells = [...s.cells];
  const rated: { m: AmazonsMove; v: number }[] = [];
  eachMove(n, cells, turn, (m) => {
    rated.push({ m, v: -territory(n, cells, other) + rng() * 0.1 });
  });
  rated.sort((a, b) => b.v - a.v);
  if (level === 1) return rated[Math.floor(rng() ** 2 * rated.length * 0.5)].m;
  if (level === 2 || rated.length < 2) return rated[0].m;
  if (rated.length < 70) return bestMove(RULES, s, { depth: 8, budget, rng });
  // Look at the best answer to the most promising moves.
  const end = Date.now() + budget;
  let choice = rated[0].m;
  let best = -Infinity;
  for (const { m } of rated.slice(0, 40)) {
    cells[m.to] = turn;
    cells[m.from] = 0;
    cells[m.arrow] = 3;
    let worst = Infinity;
    eachMove(n, cells, other, () => {
      const v = territory(n, cells, turn);
      if (v < worst) worst = v;
      return worst <= best;
    });
    cells[m.arrow] = 0;
    cells[m.to] = 0;
    cells[m.from] = turn;
    if (worst > best) [best, choice] = [worst, m];
    if (Date.now() > end) break;
  }
  return choice;
}
