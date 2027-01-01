import { shuffled, type Rng } from './util';

export interface TwoPlayer {
  turn: 1 | 2;
  /** 0 = playing, 1 or 2 = winner, 3 = draw. */
  result: 0 | 1 | 2 | 3;
}
export interface Rules<S extends TwoPlayer, M> {
  /** Legal moves, the most promising ones first. */
  moves: (s: S) => M[];
  play: (s: S, m: M) => S;
  /** Estimated worth for the side to move. */
  worth: (s: S) => number;
  /** Moves worth following past the search depth, usually captures. */
  loud?: (s: S) => M[];
}
export const WIN = 100_000;
/** Scores beyond this are forced wins or losses. */
export const SURE = WIN - 1000;

/** Value for the side to move; quick wins are worth more than slow ones. */
export function negamax<S extends TwoPlayer, M>(g: Rules<S, M>, s: S, depth: number, alpha: number, beta: number, end: number, quiet = 4): number {
  if (s.result) return s.result === 3 ? 0 : (s.result === s.turn ? 1 : -1) * (WIN + depth);
  let best = -Infinity;
  let moves: M[];
  if (depth <= 0) {
    best = g.worth(s);
    if (!g.loud || !quiet || best >= beta) return best;
    alpha = Math.max(alpha, best);
    moves = g.loud(s);
  } else moves = g.moves(s);
  for (const m of moves) {
    const next = g.play(s, m);
    const rest = depth - 1;
    const left = depth <= 0 ? quiet - 1 : quiet;
    const v = next.turn === s.turn ? negamax(g, next, rest, alpha, beta, end, left) : -negamax(g, next, rest, -beta, -alpha, end, left);
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta || Date.now() > end) break;
  }
  return best;
}

/** Searches deeper and deeper until the time or depth runs out. `adjust` may correct the value of a move at the root. */
export function bestMove<S extends TwoPlayer, M>(
  g: Rules<S, M>,
  s: S,
  { depth: maxDepth, budget = 700, rng = Math.random, adjust }: { depth: number; budget?: number; rng?: Rng; adjust?: (m: M, v: number) => number },
): M {
  let order = shuffled(g.moves(s), rng);
  let choice = order[0];
  if (order.length < 2) return choice;
  const end = Date.now() + budget;
  for (let depth = 1; depth <= maxDepth; depth++) {
    let alpha = -Infinity;
    const rated: [M, number][] = [];
    for (const m of order) {
      const next = g.play(s, m);
      // A margin keeps `adjust` from mixing up moves that were cut off.
      const floor = adjust ? alpha - 200 : alpha;
      const raw = next.turn === s.turn ? negamax(g, next, depth - 1, floor, Infinity, end) : -negamax(g, next, depth - 1, -Infinity, -floor, end);
      if (Date.now() > end) return choice;
      const v = adjust ? adjust(m, raw) : raw;
      rated.push([m, v]);
      alpha = Math.max(alpha, v);
    }
    order = rated.sort((a, b) => b[1] - a[1]).map(([m]) => m);
    choice = order[0];
    if (Math.abs(rated[0][1]) > SURE) break;
  }
  return choice;
}
