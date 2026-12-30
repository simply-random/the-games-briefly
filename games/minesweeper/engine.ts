export type Difficulty = 'easy' | 'medium' | 'hard';

export interface DifficultyConfig {
  rows: number;
  cols: number;
  mines: number;
  label: string;
}

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: { rows: 9, cols: 9, mines: 10, label: '9×9' },
  medium: { rows: 12, cols: 12, mines: 24, label: '12×12' },
  hard: { rows: 16, cols: 16, mines: 48, label: '16×16' },
};

export interface MineCell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
  exploded?: boolean;
}

export interface MineState {
  difficulty: Difficulty;
  rows: number;
  cols: number;
  mines: number;
  initialized: boolean;
  status: 'ready' | 'playing' | 'won' | 'lost';
  board: MineCell[][];
}

export function createBoard(difficulty: Difficulty): MineState {
  const { rows, cols, mines } = DIFFICULTIES[difficulty];
  const board: MineCell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    })),
  );
  return { difficulty, rows, cols, mines, initialized: false, status: 'ready', board };
}

function neighbors(rows: number, cols: number, r: number, c: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push([nr, nc]);
    }
  }
  return out;
}

function cloneBoard(board: MineCell[][]): MineCell[][] {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

function placeMines(
  board: MineCell[][],
  rows: number,
  cols: number,
  mineCount: number,
  safeR: number,
  safeC: number,
  rng: () => number,
): void {
  const safeSet = new Set<string>([`${safeR},${safeC}`]);
  for (const [nr, nc] of neighbors(rows, cols, safeR, safeC)) {
    safeSet.add(`${nr},${nc}`);
  }
  const candidates: Array<[number, number]> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!safeSet.has(`${r},${c}`)) candidates.push([r, c]);
    }
  }
  // Fisher-Yates shuffle
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const limit = Math.min(mineCount, candidates.length);
  for (let i = 0; i < limit; i++) {
    const [r, c] = candidates[i];
    board[r][c].mine = true;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].mine) continue;
      let count = 0;
      for (const [nr, nc] of neighbors(rows, cols, r, c)) {
        if (board[nr][nc].mine) count++;
      }
      board[r][c].adjacent = count;
    }
  }
}

function checkWin(board: MineCell[][]): boolean {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.mine && !cell.revealed) return false;
    }
  }
  return true;
}

export function revealCell(
  state: MineState,
  r: number,
  c: number,
  rng: () => number = Math.random,
): MineState {
  if (state.status === 'won' || state.status === 'lost') return state;
  const target = state.board[r]?.[c];
  if (!target || target.flagged) return state;

  const board = cloneBoard(state.board);
  let initialized = state.initialized;
  if (!initialized) {
    placeMines(board, state.rows, state.cols, state.mines, r, c, rng);
    initialized = true;
  }

  // Chord reveal if clicking an already revealed numbered cell
  if (board[r][c].revealed) {
    const cell = board[r][c];
    if (cell.adjacent === 0) return state;
    const adj = neighbors(state.rows, state.cols, r, c);
    const flagCount = adj.filter(([nr, nc]) => board[nr][nc].flagged).length;
    if (flagCount !== cell.adjacent) return state;
    let nextState: MineState = { ...state, board, initialized, status: 'playing' };
    for (const [nr, nc] of adj) {
      if (!nextState.board[nr][nc].revealed && !nextState.board[nr][nc].flagged) {
        nextState = revealCell(nextState, nr, nc, rng);
        if (nextState.status === 'lost') return nextState;
      }
    }
    return nextState;
  }

  if (board[r][c].mine) {
    board[r][c].revealed = true;
    board[r][c].exploded = true;
    for (const row of board) {
      for (const cell of row) {
        if (cell.mine) cell.revealed = true;
      }
    }
    return { ...state, board, initialized, status: 'lost' };
  }

  // Flood fill BFS
  const queue: Array<[number, number]> = [[r, c]];
  board[r][c].revealed = true;
  while (queue.length > 0) {
    const [cr, cc] = queue.shift()!;
    if (board[cr][cc].adjacent === 0) {
      for (const [nr, nc] of neighbors(state.rows, state.cols, cr, cc)) {
        const n = board[nr][nc];
        if (!n.revealed && !n.flagged && !n.mine) {
          n.revealed = true;
          queue.push([nr, nc]);
        }
      }
    }
  }

  const won = checkWin(board);
  if (won) {
    for (const row of board) {
      for (const cell of row) {
        if (cell.mine) cell.flagged = true;
      }
    }
  }
  return { ...state, board, initialized, status: won ? 'won' : 'playing' };
}

export function toggleFlag(state: MineState, r: number, c: number): MineState {
  if (state.status === 'won' || state.status === 'lost') return state;
  const target = state.board[r]?.[c];
  if (!target || target.revealed) return state;
  const board = cloneBoard(state.board);
  board[r][c].flagged = !board[r][c].flagged;
  return { ...state, board };
}

export function countFlags(state: MineState): number {
  let flags = 0;
  for (const row of state.board) {
    for (const cell of row) {
      if (cell.flagged) flags++;
    }
  }
  return flags;
}
