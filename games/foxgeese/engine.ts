import { range, shuffled, type Rng } from '../../shared/util';

/** 7 × 7 cross-shaped board; 0 = empty, 1 = goose, 2 = fox. Geese start at the top and never move back up. */
export interface FoxState {
  cells: readonly number[];
  turn: 1 | 2;
  /** The fox has just captured and may jump again from here. */
  chain: boolean;
  /** Turns since the last capture. */
  quiet: number;
  /** 0 = playing, 1 = geese won, 2 = fox won, 3 = draw. */
  result: number;
}
export interface FoxMove {
  from: number;
  to: number;
  over?: number;
}

export const ON_BOARD: boolean[] = range(49).map((i) => {
  const [r, c] = [Math.floor(i / 7), i % 7];
  return (r > 1 && r < 5) || (c > 1 && c < 5);
});
const at = (i: number, dr: number, dc: number): number => {
  const [r, c] = [Math.floor(i / 7) + dr, (i % 7) + dc];
  const k = r * 7 + c;
  return r >= 0 && r < 7 && c >= 0 && c < 7 && ON_BOARD[k] ? k : -1;
};
const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]];
/** Fewer geese than this cannot surround the fox. */
export const MIN_GEESE = 5;

export const newFox = (): FoxState => ({
  cells: range(49).map((i) => (ON_BOARD[i] && i < 21 ? 1 : i === 31 ? 2 : 0)),
  turn: 1,
  chain: false,
  quiet: 0,
  result: 0,
});
export const geeseLeft = (s: FoxState): number => s.cells.filter((x) => x === 1).length;

export function foxMoves(s: FoxState): FoxMove[] {
  if (s.result) return [];
  const { cells } = s;
  const moves: FoxMove[] = [];
  cells.forEach((x, from) => {
    if (x !== s.turn) return;
    for (const [dr, dc] of DIRS) {
      if (s.turn === 1 && dr < 0) continue;
      const to = at(from, dr, dc);
      if (to < 0) continue;
      if (!cells[to]) {
        if (!s.chain) moves.push({ from, to });
      } else if (s.turn === 2) {
        const far = at(from, dr * 2, dc * 2);
        if (far >= 0 && !cells[far]) moves.push({ from, to: far, over: to });
      }
    }
  });
  return moves;
}

const settle = (s: FoxState): FoxState => {
  if (geeseLeft(s) < MIN_GEESE) return { ...s, result: 2 };
  if (!foxMoves(s).length) return { ...s, result: s.turn === 1 ? 2 : 1 };
  return s.quiet >= 80 ? { ...s, result: 3 } : s;
};

export function moveFox(s: FoxState, m: FoxMove): FoxState {
  const cells = [...s.cells];
  cells[m.from] = 0;
  cells[m.to] = s.turn;
  if (m.over !== undefined) {
    cells[m.over] = 0;
    const next: FoxState = { ...s, cells, chain: true, quiet: 0 };
    if (geeseLeft(next) >= MIN_GEESE && foxMoves(next).length) return next;
  }
  return settle({ cells, turn: s.turn === 1 ? 2 : 1, chain: false, quiet: m.over === undefined ? s.quiet + 1 : 0, result: 0 });
}
/** Ends a series of jumps early. */
export const stopJump = (s: FoxState): FoxState => settle({ ...s, turn: 1, chain: false });

/** Positive values favour the geese. */
function evaluate(s: FoxState): number {
  if (s.result) return s.result === 1 ? 10000 : s.result === 2 ? -10000 : 0;
  const fox = s.cells.indexOf(2);
  let score = geeseLeft(s) * 100;
  score -= foxMoves({ ...s, turn: 2, chain: false }).reduce((a, m) => a + (m.over === undefined ? 8 : 60), 0);
  s.cells.forEach((x, i) => {
    if (x !== 1) return;
    score += Math.floor(i / 7) * 8;
    // Unsupported geese are easy to jump.
    if ([[-1, 0], [0, 1], [0, -1]].every(([dr, dc]) => at(i, dr, dc) >= 0 && s.cells[at(i, dr, dc)] !== 1)) score -= 6;
    if (Math.floor(i / 7) > Math.floor(fox / 7)) score -= 8;
  });
  return score;
}

function search(s: FoxState, depth: number, alpha: number, beta: number): number {
  if (s.result || depth <= 0) return evaluate(s) + (s.result === 1 ? depth : s.result === 2 ? -depth : 0);
  const states = foxMoves(s)
    .sort((a, b) => (b.over === undefined ? 0 : 1) - (a.over === undefined ? 0 : 1))
    .map((m) => moveFox(s, m));
  if (s.chain) states.push(stopJump(s));
  const geese = s.turn === 1;
  let best = geese ? -Infinity : Infinity;
  for (const next of states) {
    const v = search(next, next.turn === s.turn ? depth : depth - 1, alpha, beta);
    if (geese) alpha = Math.max(alpha, (best = Math.max(best, v)));
    else beta = Math.min(beta, (best = Math.min(best, v)));
    if (alpha >= beta) break;
  }
  return best;
}

/** The state after the AI's move for the side to play. */
export function foxAI(s: FoxState, level: number, rng: Rng = Math.random): FoxState {
  const states = shuffled(foxMoves(s), rng).map((m) => moveFox(s, m));
  if (s.chain) states.push(stopJump(s));
  if (level === 1 && rng() < 0.3) return states[0];
  const sign = s.turn === 1 ? 1 : -1;
  let best = states[0];
  let bestScore = -Infinity;
  for (const next of states) {
    const v = sign * search(next, [1, 2, 4][level - 1], -Infinity, Infinity);
    if (v > bestScore) [best, bestScore] = [next, v];
  }
  return best;
}
