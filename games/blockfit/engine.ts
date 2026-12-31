import { pick, range, type Rng } from '../../shared/util';

export const N = 10;
/** Offsets [row, column] of the filled squares, starting at the top-left of the bounding box. */
export type Shape = readonly (readonly [number, number])[];

const parse = (rows: string): Shape =>
  rows.split('/').flatMap((row, r) => [...row].flatMap((ch, c) => (ch === '#' ? [[r, c] as const] : [])));

export const SHAPES: readonly Shape[] = [
  '#', '##', '#/#', '###', '#/#/#', '####', '#/#/#/#', '#####', '#/#/#/#/#', '##/##', '###/###/###',
  '#./##', '.#/##', '##/#.', '##/.#', '#../#../###', '..#/..#/###', '###/#../#..', '###/..#/..#',
  '###/.#.', '.#./###', '##./.##', '.##/##.',
].map(parse);

export interface FitState {
  /** Shape index + 1 for filled cells, 0 when empty. */
  board: readonly number[];
  tray: readonly (number | null)[];
  score: number;
  /** Cells emptied by the latest move. */
  cleared: readonly number[];
}

export const deal = (rng: Rng): number[] => range(3).map(() => pick(range(SHAPES.length), rng));

export const newFit = (rng: Rng = Math.random): FitState => ({
  board: range(N * N).map(() => 0),
  tray: deal(rng),
  score: 0,
  cleared: [],
});

/** Cells a shape would cover, or null when it does not fit there. */
export function cellsFor(board: readonly number[], shape: number, r: number, c: number): number[] | null {
  const cells: number[] = [];
  for (const [dr, dc] of SHAPES[shape]) {
    const [y, x] = [r + dr, c + dc];
    if (y < 0 || x < 0 || y >= N || x >= N || board[y * N + x]) return null;
    cells.push(y * N + x);
  }
  return cells;
}

export const fitsAnywhere = (board: readonly number[], shape: number): boolean =>
  range(N * N).some((i) => cellsFor(board, shape, Math.floor(i / N), i % N) !== null);

export const fitOver = (s: FitState): boolean => !s.tray.some((x) => x !== null && fitsAnywhere(s.board, x));

export function placeShape(s: FitState, slot: number, r: number, c: number, rng: Rng = Math.random): FitState | null {
  const shape = s.tray[slot];
  const cells = shape === null ? null : cellsFor(s.board, shape, r, c);
  if (shape === null || !cells) return null;
  const board = s.board.map((x, i) => (cells.includes(i) ? shape + 1 : x));
  const lines = range(N)
    .flatMap((k) => [range(N).map((j) => k * N + j), range(N).map((j) => j * N + k)])
    .filter((line) => line.every((i) => board[i]));
  const cleared = [...new Set(lines.flat())];
  cleared.forEach((i) => (board[i] = 0));
  const tray = s.tray.map((x, i) => (i === slot ? null : x));
  return {
    board,
    tray: tray.every((x) => x === null) ? deal(rng) : tray,
    // Clearing several lines at once is worth progressively more.
    score: s.score + cells.length + (lines.length * (lines.length + 1) * N) / 2,
    cleared,
  };
}
