import { range, shuffled, type Rng } from '../../shared/util';

/** 8 × 8 board; 0 = empty, 1 = black (top and bottom), 2 = white (sides). Black moves first. */
export interface LoaState {
  cells: readonly number[];
  turn: 1 | 2;
  /** 0 = playing, 1 or 2 = winner, 3 = draw. */
  result: number;
  moves: number;
  last: { from: number; to: number } | null;
}
export interface LoaMove {
  from: number;
  to: number;
}

const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]];
/** Squares in each direction from every square, nearest first. */
const RAYS: number[][][] = range(64).map((i) =>
  DIRS.map(([dr, dc]) => {
    const out: number[] = [];
    for (let r = Math.floor(i / 8) + dr, c = (i % 8) + dc; r >= 0 && r < 8 && c >= 0 && c < 8; r += dr, c += dc) out.push(r * 8 + c);
    return out;
  }),
);
const MAX_MOVES = 200;

export const newLoa = (): LoaState => ({
  cells: range(64).map((i) => {
    const [edgeRow, edgeCol] = [i < 8 || i > 55, i % 8 === 0 || i % 8 === 7];
    return edgeRow === edgeCol ? 0 : edgeRow ? 1 : 2;
  }),
  turn: 1, result: 0, moves: 0, last: null,
});

export function loaMoves(s: LoaState): LoaMove[] {
  const { cells, turn } = s;
  const out: LoaMove[] = [];
  if (s.result) return out;
  for (let from = 0; from < 64; from++) {
    if (cells[from] !== turn) continue;
    for (let d = 0; d < 8; d++) {
      const ray = RAYS[from][d];
      let steps = 1;
      for (const i of ray) if (cells[i]) steps++;
      for (const i of RAYS[from][(d + 4) % 8]) if (cells[i]) steps++;
      if (steps > ray.length || cells[ray[steps - 1]] === turn) continue;
      let clear = true;
      for (let k = 0; k < steps - 1 && clear; k++) clear = !cells[ray[k]] || cells[ray[k]] === turn;
      if (clear) out.push({ from, to: ray[steps - 1] });
    }
  }
  return out;
}

/** Number of separate groups, where touching corners count as connected. */
export function groups(cells: readonly number[], side: number): number {
  const seen = new Uint8Array(64);
  let count = 0;
  for (let i = 0; i < 64; i++) {
    if (cells[i] !== side || seen[i]) continue;
    count++;
    const stack = [i];
    seen[i] = 1;
    while (stack.length) {
      const cur = stack.pop()!;
      for (let d = 0; d < 8; d++) {
        const j = RAYS[cur][d][0];
        if (j !== undefined && cells[j] === side && !seen[j]) {
          seen[j] = 1;
          stack.push(j);
        }
      }
    }
  }
  return count;
}

export function moveLoa(s: LoaState, { from, to }: LoaMove): LoaState {
  const cells = [...s.cells];
  cells[to] = s.turn;
  cells[from] = 0;
  const other = s.turn === 1 ? 2 : 1;
  const moves = s.moves + 1;
  // When one move joins up both sides, the player who made it wins.
  const result = groups(cells, s.turn) < 2 ? s.turn : groups(cells, other) < 2 ? other : moves >= MAX_MOVES ? 3 : 0;
  const next: LoaState = { cells, turn: other, result, moves, last: { from, to } };
  // A player without a move has to pass.
  return result || loaMoves(next).length ? next : { ...next, turn: s.turn };
}

/** How scattered a side is: distances from its centre plus a penalty per group. */
function spread(cells: readonly number[], side: number): number {
  let n = 0;
  let r = 0;
  let c = 0;
  for (let i = 0; i < 64; i++) {
    if (cells[i] !== side) continue;
    n++;
    r += i >> 3;
    c += i & 7;
  }
  r /= n;
  c /= n;
  let far = 0;
  for (let i = 0; i < 64; i++) if (cells[i] === side) far += Math.max(Math.abs((i >> 3) - r), Math.abs((i & 7) - c)) ** 1.5;
  // Being gathered at the edge is worth less than in the centre.
  return (far / n) * 12 + groups(cells, side) * 5 + Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)) * 2;
}

/** From the point of view of the side to move. */
function search(s: LoaState, depth: number, alpha: number, beta: number, clock: { end: number }): number {
  if (s.result) return s.result === 3 ? 0 : s.result === s.turn ? 10000 + depth : -10000 - depth;
  if (depth === 0) return spread(s.cells, s.turn === 1 ? 2 : 1) - spread(s.cells, s.turn);
  let best = -Infinity;
  const moves = loaMoves(s).sort((a, b) => (s.cells[b.to] ? 1 : 0) - (s.cells[a.to] ? 1 : 0));
  for (const m of moves) {
    const next = moveLoa(s, m);
    const v = next.turn === s.turn ? search(next, depth - 1, alpha, beta, clock) : -search(next, depth - 1, -beta, -alpha, clock);
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta || Date.now() > clock.end) break;
  }
  return best;
}

export function loaAI(s: LoaState, level: number, rng: Rng = Math.random, budget = 1200): LoaMove {
  const moves = shuffled(loaMoves(s), rng);
  if (level === 1 && rng() < 0.3) return moves[0];
  const clock = { end: Date.now() + budget };
  let order = moves;
  let choice = moves[0];
  for (let depth = 0; depth < level; depth++) {
    let alpha = -Infinity;
    const rated: [LoaMove, number][] = [];
    for (const m of order) {
      const next = moveLoa(s, m);
      const v = next.turn === s.turn ? search(next, depth, alpha, Infinity, clock) : -search(next, depth, -Infinity, -alpha, clock);
      if (Date.now() > clock.end) return choice;
      rated.push([m, v]);
      alpha = Math.max(alpha, v);
    }
    order = rated.sort((a, b) => b[1] - a[1]).map(([m]) => m);
    choice = order[0];
    if (rated[0][1] > 9000) break;
  }
  return choice;
}
