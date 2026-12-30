export type PegVariant = 'english' | 'european';
/** -1 = off-board, 0 = empty hole, 1 = peg */
export type PegCell = -1 | 0 | 1;

export interface PegMove {
  from: [number, number];
  over: [number, number];
  to: [number, number];
}

export interface PegState {
  variant: PegVariant;
  board: PegCell[][];
  moves: number;
  pegsLeft: number;
  status: 'playing' | 'won' | 'lost';
  centerWin: boolean;
  lastMove: PegMove | null;
}

const BOARD_SIZE = 7;
const CENTER: [number, number] = [3, 3];
const DIRS: [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function isValidHole(variant: PegVariant, r: number, c: number): boolean {
  if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return false;
  if (variant === 'english') {
    return !((r < 2 || r > 4) && (c < 2 || c > 4));
  }
  // European 37-hole octagon
  return Math.abs(r - 3) + Math.abs(c - 3) < 5;
}

export function countPegs(board: PegCell[][]): number {
  let count = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell === 1) count++;
    }
  }
  return count;
}

export function createPegState(variant: PegVariant = 'english'): PegState {
  const board: PegCell[][] = Array.from({ length: BOARD_SIZE }, (_, r) =>
    Array.from({ length: BOARD_SIZE }, (_, c) => {
      if (!isValidHole(variant, r, c)) return -1;
      if (r === CENTER[0] && c === CENTER[1]) return 0;
      return 1;
    }),
  );
  return {
    variant,
    board,
    moves: 0,
    pegsLeft: countPegs(board),
    status: 'playing',
    centerWin: false,
    lastMove: null,
  };
}

export function getMovesFrom(board: PegCell[][], r: number, c: number): PegMove[] {
  if (board[r]?.[c] !== 1) return [];
  const moves: PegMove[] = [];
  for (const [dr, dc] of DIRS) {
    const mr = r + dr;
    const mc = c + dc;
    const tr = r + dr * 2;
    const tc = c + dc * 2;
    if (
      tr >= 0 &&
      tr < BOARD_SIZE &&
      tc >= 0 &&
      tc < BOARD_SIZE &&
      board[mr][mc] === 1 &&
      board[tr][tc] === 0
    ) {
      moves.push({
        from: [r, c],
        over: [mr, mc],
        to: [tr, tc],
      });
    }
  }
  return moves;
}

export function getValidPegMoves(board: PegCell[][]): PegMove[] {
  const all: PegMove[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === 1) {
        all.push(...getMovesFrom(board, r, c));
      }
    }
  }
  return all;
}

export function applyPegMove(state: PegState, move: PegMove): PegState {
  if (state.status !== 'playing') return state;
  const [fr, fc] = move.from;
  const [mr, mc] = move.over;
  const [tr, tc] = move.to;

  if (
    state.board[fr]?.[fc] !== 1 ||
    state.board[mr]?.[mc] !== 1 ||
    state.board[tr]?.[tc] !== 0
  ) {
    return state;
  }

  const nextBoard = state.board.map((row) => [...row]) as PegCell[][];
  nextBoard[fr][fc] = 0;
  nextBoard[mr][mc] = 0;
  nextBoard[tr][tc] = 1;

  const pegsLeft = state.pegsLeft - 1;
  const hasMoves = getValidPegMoves(nextBoard).length > 0;
  const status: PegState['status'] = hasMoves ? 'playing' : pegsLeft === 1 ? 'won' : 'lost';
  const centerWin = status === 'won' && nextBoard[CENTER[0]][CENTER[1]] === 1;

  return {
    ...state,
    board: nextBoard,
    moves: state.moves + 1,
    pegsLeft,
    status,
    centerWin,
    lastMove: move,
  };
}
