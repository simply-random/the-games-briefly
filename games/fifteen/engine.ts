export type FifteenSize = 3 | 4 | 5;
export type SlideDirection = 'up' | 'down' | 'left' | 'right';

export interface FifteenState {
  size: FifteenSize;
  board: number[];
  moves: number;
  won: boolean;
}

export function createSolvedBoard(size: FifteenSize): number[] {
  const total = size * size;
  const board = new Array<number>(total);
  for (let i = 0; i < total - 1; i++) {
    board[i] = i + 1;
  }
  board[total - 1] = 0;
  return board;
}

export function countInversions(board: readonly number[]): number {
  let inv = 0;
  for (let i = 0; i < board.length; i++) {
    const a = board[i];
    if (a === 0) continue;
    for (let j = i + 1; j < board.length; j++) {
      const b = board[j];
      if (b !== 0 && a > b) inv++;
    }
  }
  return inv;
}

export function isSolvableBoard(board: readonly number[], size: FifteenSize): boolean {
  if (board.length !== size * size) return false;
  const blankIdx = board.indexOf(0);
  if (blankIdx === -1) return false;
  const inversions = countInversions(board);
  if (size % 2 === 1) {
    return inversions % 2 === 0;
  }
  const blankRowFromBottom = size - Math.floor(blankIdx / size);
  return (inversions + blankRowFromBottom) % 2 === 1;
}

export function isSolvedBoard(board: readonly number[]): boolean {
  if (board.length === 0) return false;
  for (let i = 0; i < board.length - 1; i++) {
    if (board[i] !== i + 1) return false;
  }
  return board[board.length - 1] === 0;
}

export function generateSolvableBoard(
  size: FifteenSize,
  rng: () => number = Math.random,
): number[] {
  const base = createSolvedBoard(size);

  for (let attempt = 0; attempt < 20; attempt++) {
    const board = [...base];
    for (let i = board.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = board[i];
      board[i] = board[j];
      board[j] = tmp;
    }

    if (!isSolvableBoard(board, size)) {
      // Swap first two non-zero tiles to flip inversion parity
      const i0 = board[0] !== 0 ? 0 : 1;
      const i1 = board[i0 + 1] !== 0 ? i0 + 1 : i0 + 2;
      const tmp = board[i0];
      board[i0] = board[i1];
      board[i1] = tmp;
    }

    if (!isSolvedBoard(board)) {
      return board;
    }
  }

  // Deterministic fallback (guaranteed solvable and unsolved): rotate last 3 tiles around blank
  const fallback = [...base];
  const n = fallback.length;
  fallback[n - 1] = fallback[n - 2];
  fallback[n - 2] = 0;
  return fallback;
}

export function createFifteenState(
  size: FifteenSize = 4,
  rng: () => number = Math.random,
): FifteenState {
  return {
    size,
    board: generateSolvableBoard(size, rng),
    moves: 0,
    won: false,
  };
}

export function canSlideIndex(
  board: readonly number[],
  size: FifteenSize,
  index: number,
): boolean {
  if (index < 0 || index >= board.length) return false;
  const blankIdx = board.indexOf(0);
  if (blankIdx === -1 || blankIdx === index) return false;
  const r = Math.floor(index / size);
  const c = index % size;
  const br = Math.floor(blankIdx / size);
  const bc = blankIdx % size;
  return r === br || c === bc;
}

export function slideTileAt(state: FifteenState, index: number): FifteenState {
  if (state.won) return state;
  const { size, board } = state;
  if (!canSlideIndex(board, size, index)) return state;

  const blankIdx = board.indexOf(0);
  const r = Math.floor(index / size);
  const c = index % size;
  const br = Math.floor(blankIdx / size);
  const bc = blankIdx % size;

  const next = [...board];
  let shifted = 0;

  if (r === br) {
    const step = c < bc ? -1 : 1;
    for (let col = bc; col !== c; col += step) {
      next[br * size + col] = next[br * size + (col + step)];
      shifted++;
    }
    next[index] = 0;
  } else {
    const step = r < br ? -1 : 1;
    for (let row = br; row !== r; row += step) {
      next[row * size + bc] = next[(row + step) * size + bc];
      shifted++;
    }
    next[index] = 0;
  }

  return {
    ...state,
    board: next,
    moves: state.moves + shifted,
    won: isSolvedBoard(next),
  };
}

export function slideDirection(state: FifteenState, dir: SlideDirection): FifteenState {
  if (state.won) return state;
  const { size, board } = state;
  const blankIdx = board.indexOf(0);
  if (blankIdx === -1) return state;
  const br = Math.floor(blankIdx / size);
  const bc = blankIdx % size;

  // Direction is the direction a tile moves INTO the blank
  let tr = br;
  let tc = bc;
  if (dir === 'up') tr = br + 1;
  else if (dir === 'down') tr = br - 1;
  else if (dir === 'left') tc = bc + 1;
  else if (dir === 'right') tc = bc - 1;

  if (tr < 0 || tr >= size || tc < 0 || tc >= size) return state;
  return slideTileAt(state, tr * size + tc);
}

export function countCorrectTiles(board: readonly number[]): number {
  let count = 0;
  for (let i = 0; i < board.length - 1; i++) {
    if (board[i] === i + 1) count++;
  }
  return count;
}
