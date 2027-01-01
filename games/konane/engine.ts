import { neighbors4, range, shuffled, type Rng } from '../../shared/util';

/** 8 × 8 board; 0 = empty, 1 = black, 2 = white. Black begins. */
export interface KonaneState {
  cells: readonly number[];
  turn: 1 | 2;
  /** Pieces taken off so far in the opening; play begins at 2. */
  opened: number;
  /** 0 = playing, otherwise the winner. */
  result: 0 | 1 | 2;
  last: KonaneMove | null;
}
/** Opening moves take a piece off the board and have `from` equal to `to`. */
export interface KonaneMove {
  from: number;
  to: number;
}

export const newKonane = (): KonaneState => ({
  cells: range(64).map((i) => (((i >> 3) + i) % 2 ? 2 : 1)),
  turn: 1, opened: 0, result: 0, last: null,
});

const CENTRE = [27, 28, 35, 36];
const CORNERS = [0, 7, 56, 63];
/** Squares in the four directions from every square, nearest first. */
const RAYS: number[][][] = range(64).map((i) =>
  [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([dr, dc]) => {
    const out: number[] = [];
    for (let r = (i >> 3) + dr, c = (i & 7) + dc; r >= 0 && r < 8 && c >= 0 && c < 8; r += dr, c += dc) out.push(r * 8 + c);
    return out;
  }),
);

function jumps(cells: readonly number[], turn: number): KonaneMove[] {
  const out: KonaneMove[] = [];
  for (let from = 0; from < 64; from++) {
    if (cells[from] !== turn) continue;
    for (const ray of RAYS[from]) {
      for (let k = 1; k < ray.length && cells[ray[k - 1]] === 3 - turn && !cells[ray[k]]; k += 2) out.push({ from, to: ray[k] });
    }
  }
  return out;
}

export function konaneMoves(s: KonaneState): KonaneMove[] {
  if (s.result) return [];
  if (s.opened === 2) return jumps(s.cells, s.turn);
  const spots = s.opened ? neighbors4(s.cells.indexOf(0), 8, 8) : [...CENTRE, ...CORNERS];
  return spots.filter((i) => s.cells[i] === s.turn).map((i) => ({ from: i, to: i }));
}

export function moveKonane(s: KonaneState, m: KonaneMove): KonaneState {
  const cells = [...s.cells];
  cells[m.from] = 0;
  if (m.to !== m.from) {
    const step = Math.sign(m.to - m.from) * (m.from >> 3 === m.to >> 3 ? 1 : 8);
    for (let i = m.from + step; i !== m.to; i += step) cells[i] = 0;
    cells[m.to] = s.turn;
  }
  const other = s.turn === 1 ? 2 : 1;
  const opened = Math.min(2, s.opened + 1);
  const stuck = opened === 2 && !jumps(cells, other).length;
  return { cells, turn: other, opened, result: stuck ? s.turn : 0, last: m };
}

/** From the point of view of the side to move. */
function search(s: KonaneState, depth: number, alpha: number, beta: number, clock: { end: number }): number {
  if (s.result) return -10000 - depth;
  if (depth === 0) return jumps(s.cells, s.turn).length - jumps(s.cells, 3 - s.turn).length;
  let best = -Infinity;
  for (const m of konaneMoves(s)) {
    const v = -search(moveKonane(s, m), depth - 1, -beta, -alpha, clock);
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta || Date.now() > clock.end) break;
  }
  return best;
}

export function konaneAI(s: KonaneState, level: number, rng: Rng = Math.random, budget = 700): KonaneMove {
  let order = shuffled(konaneMoves(s), rng);
  if (s.opened < 2 || (level === 1 && rng() < 0.35)) return order[0];
  const clock = { end: Date.now() + budget };
  let choice = order[0];
  for (let depth = 0; depth < [0, 1, 3, 12][level]; depth++) {
    let alpha = -Infinity;
    const rated: [KonaneMove, number][] = [];
    for (const m of order) {
      const v = -search(moveKonane(s, m), depth, -Infinity, -alpha, clock);
      if (Date.now() > clock.end) return choice;
      rated.push([m, v]);
      alpha = Math.max(alpha, v);
    }
    order = rated.sort((a, b) => b[1] - a[1]).map(([m]) => m);
    choice = order[0];
    if (Math.abs(rated[0][1]) > 9000) break;
  }
  return choice;
}
