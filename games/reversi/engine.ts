export const SIZE = 8;
export type Cell = 0 | 1 | 2; // 0 empty, 1 Dark (Player 1), 2 Light (Player 2 / AI)
export type ReversiDifficulty = 'easy' | 'medium' | 'hard';

export interface ReversiState {
  board: Cell[][];
  turn: 1 | 2;
  over: boolean;
  lastMove: [number, number] | null;
  passedNotice: string | null;
}

const DIRS: Array<[number, number]> = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

const WEIGHTS = [
  [120, -20, 20,  5,  5, 20, -20, 120],
  [-20, -40, -5, -5, -5, -5, -40, -20],
  [ 20,  -5, 15,  3,  3, 15,  -5,  20],
  [  5,  -5,  3,  3,  3,  3,  -5,   5],
  [  5,  -5,  3,  3,  3,  3,  -5,   5],
  [ 20,  -5, 15,  3,  3, 15,  -5,  20],
  [-20, -40, -5, -5, -5, -5, -40, -20],
  [120, -20, 20,  5,  5, 20, -20, 120],
];

export function createReversiState(): ReversiState {
  const board: Cell[][] = Array.from({ length: SIZE }, () => Array<Cell>(SIZE).fill(0));
  board[3][3] = 2;
  board[4][4] = 2;
  board[3][4] = 1;
  board[4][3] = 1;
  return { board, turn: 1, over: false, lastMove: null, passedNotice: null };
}

export function getFlips(board: Cell[][], r: number, c: number, player: 1 | 2): Array<[number, number]> {
  if (board[r]?.[c] !== 0) return [];
  const opp: 1 | 2 = player === 1 ? 2 : 1;
  const flips: Array<[number, number]> = [];

  for (const [dr, dc] of DIRS) {
    const line: Array<[number, number]> = [];
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === opp) {
      line.push([nr, nc]);
      nr += dr;
      nc += dc;
    }
    if (line.length > 0 && nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) {
      flips.push(...line);
    }
  }
  return flips;
}

export function getValidMoves(board: Cell[][], player: 1 | 2): Array<[number, number]> {
  const moves: Array<[number, number]> = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (getFlips(board, r, c, player).length > 0) moves.push([r, c]);
    }
  }
  return moves;
}

export function countDiscs(board: Cell[][]): { dark: number; light: number } {
  let dark = 0;
  let light = 0;
  for (const row of board) {
    for (const v of row) {
      if (v === 1) dark++;
      else if (v === 2) light++;
    }
  }
  return { dark, light };
}

export function applyReversiMove(state: ReversiState, r: number, c: number): ReversiState {
  if (state.over) return state;
  const flips = getFlips(state.board, r, c, state.turn);
  if (flips.length === 0) return state;

  const board = state.board.map((row) => [...row]);
  board[r][c] = state.turn;
  for (const [fr, fc] of flips) board[fr][fc] = state.turn;

  const opp: 1 | 2 = state.turn === 1 ? 2 : 1;
  if (getValidMoves(board, opp).length > 0) {
    return { board, turn: opp, over: false, lastMove: [r, c], passedNotice: null };
  }
  if (getValidMoves(board, state.turn).length > 0) {
    return {
      board,
      turn: state.turn,
      over: false,
      lastMove: [r, c],
      passedNotice: `${opp === 1 ? 'Dark' : 'Light'} had no moves — turn passed!`,
    };
  }
  return { board, turn: opp, over: true, lastMove: [r, c], passedNotice: null };
}

function evalBoard(board: Cell[][], ai: 1 | 2): number {
  const opp: 1 | 2 = ai === 1 ? 2 : 1;
  let score = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === ai) score += WEIGHTS[r][c];
      else if (board[r][c] === opp) score -= WEIGHTS[r][c];
    }
  }
  score += (getValidMoves(board, ai).length - getValidMoves(board, opp).length) * 6;
  return score;
}

function minimax(
  board: Cell[][],
  depth: number,
  alpha: number,
  beta: number,
  player: 1 | 2,
  ai: 1 | 2,
): { move: [number, number] | null; score: number } {
  const moves = getValidMoves(board, player);
  const opp: 1 | 2 = player === 1 ? 2 : 1;

  if (depth === 0 || (moves.length === 0 && getValidMoves(board, opp).length === 0)) {
    return { move: null, score: evalBoard(board, ai) };
  }
  if (moves.length === 0) {
    return minimax(board, depth - 1, alpha, beta, opp, ai);
  }

  const maximizing = player === ai;
  let bestMove = moves[0];
  let bestScore = maximizing ? -Infinity : Infinity;

  for (const [r, c] of moves) {
    const flips = getFlips(board, r, c, player);
    const next = board.map((row) => [...row]);
    next[r][c] = player;
    for (const [fr, fc] of flips) next[fr][fc] = player;

    const { score } = minimax(next, depth - 1, alpha, beta, opp, ai);
    if (maximizing) {
      if (score > bestScore) {
        bestScore = score;
        bestMove = [r, c];
      }
      alpha = Math.max(alpha, bestScore);
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMove = [r, c];
      }
      beta = Math.min(beta, bestScore);
    }
    if (alpha >= beta) break;
  }

  return { move: bestMove, score: bestScore };
}

export function chooseReversiAI(
  board: Cell[][],
  ai: 1 | 2,
  difficulty: ReversiDifficulty,
  rng: () => number = Math.random,
): [number, number] | null {
  const moves = getValidMoves(board, ai);
  if (moves.length === 0) return null;
  if (difficulty === 'easy') {
    return moves[Math.floor(rng() * moves.length)];
  }
  if (difficulty === 'medium') {
    let best = moves[0];
    let bestScore = -Infinity;
    for (const [r, c] of moves) {
      const s = WEIGHTS[r][c] + getFlips(board, r, c, ai).length * 2;
      if (s > bestScore) {
        bestScore = s;
        best = [r, c];
      }
    }
    return best;
  }
  return minimax(board, 3, -Infinity, Infinity, ai, ai).move;
}
