export const ROWS = 6;
export const COLS = 7;

export type Disc = 0 | 1 | 2; // 0 empty, 1 Red (Player 1), 2 Yellow (Player 2 / AI)
export type AIDifficulty = 'easy' | 'medium' | 'hard';

export interface Connect4State {
  board: Disc[][];
  turn: 1 | 2;
  winner: 0 | 1 | 2 | 'draw';
  winCells: Array<[number, number]>;
  lastMove: [number, number] | null;
}

export function createConnect4State(firstTurn: 1 | 2 = 1): Connect4State {
  return {
    board: Array.from({ length: ROWS }, () => Array<Disc>(COLS).fill(0)),
    turn: firstTurn,
    winner: 0,
    winCells: [],
    lastMove: null,
  };
}

export function getDropRow(board: Disc[][], col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === 0) return r;
  }
  return -1;
}

export function findWin(board: Disc[][], player: 1 | 2): Array<[number, number]> | null {
  const dirs: Array<[number, number]> = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c] !== player) continue;
      for (const [dr, dc] of dirs) {
        const cells: Array<[number, number]> = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || board[nr][nc] !== player) break;
          cells.push([nr, nc]);
        }
        if (cells.length === 4) return cells;
      }
    }
  }
  return null;
}

export function getValidCols(board: Disc[][]): number[] {
  const cols: number[] = [];
  for (let c = 0; c < COLS; c++) {
    if (board[0][c] === 0) cols.push(c);
  }
  return cols;
}

export function dropDisc(state: Connect4State, col: number): Connect4State {
  if (state.winner !== 0 || col < 0 || col >= COLS) return state;
  const row = getDropRow(state.board, col);
  if (row === -1) return state;

  const board = state.board.map((r) => [...r]);
  board[row][col] = state.turn;

  const winCells = findWin(board, state.turn);
  if (winCells) {
    return { board, turn: state.turn, winner: state.turn, winCells, lastMove: [row, col] };
  }
  if (getValidCols(board).length === 0) {
    return { board, turn: state.turn, winner: 'draw', winCells: [], lastMove: [row, col] };
  }
  return {
    board,
    turn: state.turn === 1 ? 2 : 1,
    winner: 0,
    winCells: [],
    lastMove: [row, col],
  };
}

function scoreWindow(window: Disc[], ai: 1 | 2): number {
  const opp: 1 | 2 = ai === 1 ? 2 : 1;
  let aiCount = 0;
  let oppCount = 0;
  let empty = 0;
  for (const d of window) {
    if (d === ai) aiCount++;
    else if (d === opp) oppCount++;
    else empty++;
  }
  if (aiCount === 4) return 1000;
  if (aiCount === 3 && empty === 1) return 12;
  if (aiCount === 2 && empty === 2) return 3;
  if (oppCount === 3 && empty === 1) return -16;
  if (oppCount === 2 && empty === 2) return -2;
  return 0;
}

function evaluateBoard(board: Disc[][], ai: 1 | 2): number {
  let score = 0;
  const center = Math.floor(COLS / 2);
  for (let r = 0; r < ROWS; r++) {
    if (board[r][center] === ai) score += 4;
  }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      score += scoreWindow([board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]], ai);
    }
  }
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      score += scoreWindow([board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]], ai);
    }
  }
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      score += scoreWindow(
        [board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]],
        ai,
      );
      score += scoreWindow(
        [board[r + 3][c], board[r + 2][c + 1], board[r + 1][c + 2], board[r][c + 3]],
        ai,
      );
    }
  }
  return score;
}

const COL_ORDER = [3, 2, 4, 1, 5, 0, 6];

function minimax(
  board: Disc[][],
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  ai: 1 | 2,
): { col: number; score: number } {
  const opp: 1 | 2 = ai === 1 ? 2 : 1;
  const valid = COL_ORDER.filter((c) => board[0][c] === 0);

  if (findWin(board, ai)) return { col: -1, score: 100000 + depth };
  if (findWin(board, opp)) return { col: -1, score: -100000 - depth };
  if (valid.length === 0) return { col: -1, score: 0 };
  if (depth === 0) return { col: -1, score: evaluateBoard(board, ai) };

  if (maximizing) {
    let bestScore = -Infinity;
    let bestCol = valid[0];
    for (const c of valid) {
      const r = getDropRow(board, c);
      board[r][c] = ai;
      const { score } = minimax(board, depth - 1, alpha, beta, false, ai);
      board[r][c] = 0;
      if (score > bestScore) {
        bestScore = score;
        bestCol = c;
      }
      alpha = Math.max(alpha, bestScore);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: bestScore };
  } else {
    let bestScore = Infinity;
    let bestCol = valid[0];
    for (const c of valid) {
      const r = getDropRow(board, c);
      board[r][c] = opp;
      const { score } = minimax(board, depth - 1, alpha, beta, true, ai);
      board[r][c] = 0;
      if (score < bestScore) {
        bestScore = score;
        bestCol = c;
      }
      beta = Math.min(beta, bestScore);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: bestScore };
  }
}

export function chooseAIMove(
  board: Disc[][],
  ai: 1 | 2,
  difficulty: AIDifficulty,
  rng: () => number = Math.random,
): number {
  const valid = getValidCols(board);
  if (valid.length === 0) return -1;

  if (difficulty === 'easy') {
    // Take immediate win if available, otherwise 65% random
    for (const c of valid) {
      const r = getDropRow(board, c);
      const copy = board.map((row) => [...row]);
      copy[r][c] = ai;
      if (findWin(copy, ai)) return c;
    }
    if (rng() < 0.65) return valid[Math.floor(rng() * valid.length)];
  }

  const depth = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 5;
  const copy = board.map((row) => [...row]);
  return minimax(copy, depth, -Infinity, Infinity, true, ai).col;
}
