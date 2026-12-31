import { range, shuffled, withAt, type Rng } from '../../shared/util';

/** 0 = empty, 1 and 2 = the players' marbles on a 6 × 6 board of four 3 × 3 quadrants. */
export type Board = readonly number[];
export interface PentagoState {
  board: Board;
  turn: 1 | 2;
  /** A marble has been placed and a quadrant must now be turned. */
  twist: boolean;
  /** 0 = playing, 1 or 2 = that player won, 3 = draw. */
  result: number;
}

const LINES: number[][] = range(36).flatMap((i) => {
  const [r, c] = [Math.floor(i / 6), i % 6];
  return [[0, 1], [1, 0], [1, 1], [1, -1]].flatMap(([dr, dc]) => {
    const [r5, c5] = [r + dr * 4, c + dc * 4];
    return r5 < 6 && c5 >= 0 && c5 < 6 ? [range(5).map((k) => (r + dr * k) * 6 + c + dc * k)] : [];
  });
});

/** Board indices of a quadrant, row by row. */
export const quadrant = (q: number): number[] =>
  range(9).map((k) => (Math.floor(q / 2) * 3 + Math.floor(k / 3)) * 6 + (q % 2) * 3 + (k % 3));
const QUADS = range(4).map(quadrant);

export function twistBoard(board: Board, q: number, clockwise: boolean): Board {
  const next = [...board];
  const cells = QUADS[q];
  cells.forEach((cell, k) => {
    const [r, c] = [Math.floor(k / 3), k % 3];
    next[cell] = board[cells[clockwise ? (2 - c) * 3 + r : c * 3 + (2 - r)]];
  });
  return next;
}

/** Bit 1 set when player 1 has five in a row, bit 2 for player 2. */
export function fives(board: Board): number {
  let won = 0;
  for (const line of LINES) {
    const p = board[line[0]];
    if (p && line.every((i) => board[i] === p)) won |= p;
  }
  return won;
}

export const newPentago = (): PentagoState => ({ board: range(36).map(() => 0), turn: 1, twist: false, result: 0 });

export function placeMarble(s: PentagoState, i: number): PentagoState | null {
  if (s.result || s.twist || s.board[i]) return null;
  const board = withAt(s.board, i, s.turn);
  return { ...s, board, twist: true, result: fives(board) };
}

export function twistQuadrant(s: PentagoState, q: number, clockwise: boolean): PentagoState | null {
  if (s.result || !s.twist) return null;
  const board = twistBoard(s.board, q, clockwise);
  const won = fives(board);
  return { board, turn: s.turn === 1 ? 2 : 1, twist: false, result: won || (board.every(Boolean) ? 3 : 0) };
}

const WEIGHTS = [0, 1, 6, 30, 120, 100000];
function evaluate(board: Board, me: number): number {
  let score = 0;
  for (const line of LINES) {
    let mine = 0;
    let theirs = 0;
    for (const i of line) {
      if (board[i] === me) mine++;
      else if (board[i]) theirs++;
    }
    if (!theirs) score += WEIGHTS[mine];
    else if (!mine) score -= WEIGHTS[theirs] * 1.1;
  }
  return score;
}

export interface PentagoMove {
  cell: number;
  q: number;
  clockwise: boolean;
}

function rated(board: Board, me: number, rng: Rng): { move: PentagoMove; board: Board; score: number }[] {
  const out: { move: PentagoMove; board: Board; score: number }[] = [];
  const seen = new Set<string>();
  for (const cell of shuffled(range(36).filter((i) => !board[i]), rng)) {
    const placed = withAt(board, cell, me);
    if (fives(placed) & me) return [{ move: { cell, q: 0, clockwise: true }, board: placed, score: 1e6 }];
    for (const q of range(4)) {
      for (const clockwise of [true, false]) {
        const next = twistBoard(placed, q, clockwise);
        const key = next.join('');
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ move: { cell, q, clockwise }, board: next, score: evaluate(next, me) });
      }
    }
  }
  return out.sort((a, b) => b.score - a.score);
}

/** `level` 1 plays loosely, 2 weighs the opponent's best reply, 3 also its own best answer to that. */
export function choosePentago(s: PentagoState, level: number, rng: Rng = Math.random): PentagoMove {
  const me = s.turn;
  const options = rated(s.board, me, rng);
  if (options[0].score >= 1e5) return options[0].move;
  if (level === 1) return options[Math.floor(rng() ** 2 * Math.min(12, options.length))].move;
  const other = 3 - me;
  // Level 3 first keeps the options with the best worst case, then looks one move further.
  const depth = level === 2 ? 4 : 24;
  const safe: { option: (typeof options)[number]; replies: typeof options; score: number }[] = [];
  let best = options[0];
  let bestScore = -Infinity;
  for (const option of options.slice(0, depth)) {
    if (fives(option.board)) {
      if (option.score > bestScore) [best, bestScore] = [option, option.score];
      continue;
    }
    const replies = rated(option.board, other, rng);
    const score = option.score * 0.3 - (replies[0]?.score ?? 0);
    safe.push({ option, replies, score });
    if (score > bestScore) [best, bestScore] = [option, score];
  }
  if (level < 3 || bestScore > 1e4) return best.move;
  bestScore = -Infinity;
  for (const { option, replies } of safe.sort((a, b) => b.score - a.score).slice(0, 8)) {
    if (replies[0]?.score >= 1e4) continue;
    let worst = Infinity;
    for (const reply of replies.slice(0, 6)) {
      worst = Math.min(worst, rated(reply.board, me, rng)[0]?.score ?? 0);
      if (worst <= bestScore) break;
    }
    if (worst > bestScore) [best, bestScore] = [option, worst];
  }
  return best.move;
}
