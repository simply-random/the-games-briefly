import { bestMove, type Rules } from '../../shared/search';
import { range, type Rng } from '../../shared/util';

export const N = 7;
export interface AtaxxState {
  /** 7 × 7 squares; 0 = empty, 1 and 2 = players, 3 = blocked. */
  cells: readonly number[];
  turn: 1 | 2;
  result: 0 | 1 | 2 | 3;
  last: AtaxxMove | null;
  /** Jumps in a row; the game is counted when they reach JUMP_LIMIT. */
  jumps: number;
  /** Whether the other side just had to pass. */
  passed: boolean;
}
export interface AtaxxMove {
  from: number;
  to: number;
}
export const JUMP_LIMIT = 50;

/** Blocked squares of the selectable boards, each symmetrical for both players. */
export const BOARDS: readonly (readonly number[])[] = [[], [17, 23, 25, 31], [3, 10, 21, 22, 26, 27, 38, 45], [8, 12, 24, 36, 40]];

const ring = (i: number, d: number) => {
  const [r, c] = [Math.floor(i / N), i % N];
  return range(N * N).filter((j) => Math.max(Math.abs(Math.floor(j / N) - r), Math.abs((j % N) - c)) === d);
};
const NEAR = range(N * N).map((i) => ring(i, 1));
const FAR = range(N * N).map((i) => ring(i, 2));
export const isJump = (m: AtaxxMove): boolean => !NEAR[m.from].includes(m.to);

export function newAtaxx(board = 0): AtaxxState {
  const cells: number[] = range(N * N).map((i) => (BOARDS[board].includes(i) ? 3 : 0));
  cells[0] = cells[48] = 1;
  cells[6] = cells[42] = 2;
  return { cells, turn: 1, result: 0, last: null, jumps: 0, passed: false };
}
export const countOf = (cells: readonly number[], side: number): number => cells.reduce((n, x) => n + (x === side ? 1 : 0), 0);

const canMove = (cells: readonly number[], side: number) =>
  cells.some((x, i) => x === side && (NEAR[i].some((j) => !cells[j]) || FAR[i].some((j) => !cells[j])));

/** All moves; growing onto the same square from different pieces counts once. */
export function ataxxMoves(s: AtaxxState): AtaxxMove[] {
  if (s.result) return [];
  const out: [number, AtaxxMove][] = [];
  s.cells.forEach((x, to) => {
    if (x) return;
    const gain = NEAR[to].filter((j) => s.cells[j] === 3 - s.turn).length;
    const parent = NEAR[to].find((j) => s.cells[j] === s.turn);
    if (parent !== undefined) out.push([gain * 2 + 2, { from: parent, to }]);
    for (const from of FAR[to]) if (s.cells[from] === s.turn) out.push([gain * 2 - (parent === undefined ? 0 : 1), { from, to }]);
  });
  return out.sort((a, b) => b[0] - a[0]).map(([, m]) => m);
}

export function moveAtaxx(s: AtaxxState, m: AtaxxMove): AtaxxState {
  const cells = [...s.cells];
  const jump = isJump(m);
  if (jump) cells[m.from] = 0;
  cells[m.to] = s.turn;
  const other = s.turn === 1 ? 2 : 1;
  for (const j of NEAR[m.to]) if (cells[j] === other) cells[j] = s.turn;
  const jumps = jump ? s.jumps + 1 : 0;
  const reply = canMove(cells, other);
  const over = jumps >= JUMP_LIMIT || !cells.includes(0) || !cells.includes(other) || (!reply && !canMove(cells, s.turn));
  const lead = countOf(cells, 1) - countOf(cells, 2);
  return {
    cells, last: m, jumps, turn: reply || over ? other : s.turn, passed: !reply && !over, result: !over ? 0 : lead > 0 ? 1 : lead < 0 ? 2 : 3,
  };
}

const RULES: Rules<AtaxxState, AtaxxMove> = {
  moves: ataxxMoves,
  play: moveAtaxx,
  worth: (s) => {
    let v = 0;
    s.cells.forEach((x, i) => {
      if (x !== 1 && x !== 2) return;
      // Pieces next to empty squares can still be converted.
      let open = 0;
      for (const j of NEAR[i]) if (!s.cells[j]) open++;
      v += (x === s.turn ? 1 : -1) * (100 - open * 4);
    });
    return v;
  },
};
export function ataxxAI(s: AtaxxState, level: number, rng: Rng = Math.random, budget = 700): AtaxxMove {
  const moves = ataxxMoves(s);
  if (level === 1 && rng() < 0.4) return moves[Math.floor(rng() * moves.length)];
  return bestMove(RULES, s, { depth: [0, 1, 2, 10][level], budget, rng });
}
