import { range, shuffled, type Rng } from '../../shared/util';

export interface Hole {
  q: number;
  r: number;
  x: number;
  y: number;
}

/** The 121 holes of the star, in axial hexagon coordinates. */
export const HOLES: readonly Hole[] = range(17 * 17).flatMap((k) => {
  const q = (k % 17) - 8;
  const r = Math.floor(k / 17) - 8;
  const s = -q - r;
  const star = (q >= -4 && r >= -4 && s >= -4) || (q <= 4 && r <= 4 && s <= 4);
  return star ? [{ q, r, x: q + r / 2, y: r * 0.866 }] : [];
});
const INDEX = new Map(HOLES.map((h, i) => [`${h.q},${h.r}`, i]));
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
const NEXT: number[][] = HOLES.map(({ q, r }) => DIRS.map(([dq, dr]) => INDEX.get(`${q + dq},${r + dr}`) ?? -1));

/** Player 1 starts at the bottom and heads for the top; player 2 the reverse. */
const TIPS = [
  range(HOLES.length).filter((i) => HOLES[i].r >= 5),
  range(HOLES.length).filter((i) => HOLES[i].r <= -5),
];
export const homeOf = (p: number): number[] => TIPS[p - 1];
export const goalOf = (p: number): number[] => TIPS[2 - p];

export interface StarState {
  /** 0 = empty, otherwise the player's number. */
  board: readonly number[];
  turn: 1 | 2;
  winner: number;
}

export const newStar = (): StarState => ({
  board: HOLES.map((_, i) => (homeOf(1).includes(i) ? 1 : homeOf(2).includes(i) ? 2 : 0)),
  turn: 1,
  winner: 0,
});

/** Reachable holes with the path taken: one step, or any chain of hops over single marbles. */
export function starMoves(board: readonly number[], from: number): Map<number, number[]> {
  const paths = new Map<number, number[]>();
  for (const n of NEXT[from]) if (n >= 0 && !board[n]) paths.set(n, [from, n]);
  const seen = new Set([from]);
  const queue = [[from]];
  for (const path of queue) {
    const cur = path[path.length - 1];
    DIRS.forEach((_, d) => {
      const over = NEXT[cur][d];
      const to = over >= 0 ? NEXT[over][d] : -1;
      if (to < 0 || over === from || !board[over] || board[to] || seen.has(to)) return;
      seen.add(to);
      const next = [...path, to];
      if (!paths.has(to)) paths.set(to, next);
      queue.push(next);
    });
  }
  return paths;
}

/** A goal counts as filled when any opponent stragglers in it are outnumbered. */
function hasWon(board: readonly number[], p: number): boolean {
  const goal = goalOf(p);
  return goal.every((i) => board[i]) && goal.filter((i) => board[i] === p).length >= 6;
}

export function moveStar(s: StarState, from: number, to: number): StarState {
  const board = [...s.board];
  board[from] = 0;
  board[to] = s.turn;
  return { board, turn: s.turn === 1 ? 2 : 1, winner: hasWon(board, s.turn) ? s.turn : 0 };
}

/** Marbles of a player that already reached the goal. */
export const starHome = (board: readonly number[], p: number): number => goalOf(p).filter((i) => board[i] === p).length;

const distance = (a: number, b: number): number => {
  const [dq, dr] = [HOLES[a].q - HOLES[b].q, HOLES[a].r - HOLES[b].r];
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr));
};
const depth = (i: number, p: number) => (p === 1 ? -HOLES[i].r : HOLES[i].r);

/** Remaining work for a player; lower is better. */
function cost(board: readonly number[], p: number): number {
  const open = goalOf(p).filter((i) => board[i] !== p);
  const deepest = open.length ? Math.max(...open.map((i) => depth(i, p))) : 0;
  const targets = open.filter((i) => depth(i, p) === deepest);
  let total = 0;
  board.forEach((x, i) => {
    if (x !== p) return;
    if (goalOf(p).includes(i)) total -= depth(i, p) * 0.05;
    else {
      const d = Math.min(...targets.map((g) => distance(i, g)));
      total += d + d * d * 0.03 + Math.abs(HOLES[i].x) * 0.05;
    }
  });
  return total;
}

function options(s: StarState): { from: number; to: number; next: StarState; gain: number }[] {
  const now = cost(s.board, s.turn);
  return s.board.flatMap((x, from) =>
    x !== s.turn
      ? []
      : [...starMoves(s.board, from).keys()].map((to) => {
          const next = moveStar(s, from, to);
          return { from, to, next, gain: next.winner ? 1000 : now - cost(next.board, s.turn) };
        }),
  );
}

export function chooseStar(s: StarState, level: number, rng: Rng = Math.random): { from: number; to: number } | null {
  const list = shuffled(options(s), rng).sort((a, b) => b.gain - a.gain);
  if (!list.length) return null;
  if (level === 1) return list[Math.floor(rng() ** 2 * Math.min(8, list.length))];
  if (level === 2 || list[0].gain >= 1000) return list[0];
  // Hard: also count the best follow-up move after skipping the opponent's turn.
  let best = list[0];
  let bestScore = -Infinity;
  for (const option of list.slice(0, 10)) {
    const follow = options({ ...option.next, turn: s.turn });
    const score = option.gain + Math.max(...follow.map((f) => Math.min(f.gain, 30))) * 0.8;
    if (score > bestScore) [best, bestScore] = [option, score];
  }
  return best;
}
