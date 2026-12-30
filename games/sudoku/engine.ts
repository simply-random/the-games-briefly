export type SudokuDifficulty = 'easy' | 'medium' | 'hard';

export interface SudokuPuzzle {
  solution: number[][];
  given: boolean[][];
  board: number[][];
  notes: number[][][];
}

function shuffled<T>(arr: T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function isValidPlacement(board: number[][], r: number, c: number, num: number): boolean {
  for (let i = 0; i < 9; i++) {
    if (i !== c && board[r][i] === num) return false;
    if (i !== r && board[i][c] === num) return false;
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      const rr = br + dr;
      const cc = bc + dc;
      if ((rr !== r || cc !== c) && board[rr][cc] === num) return false;
    }
  }
  return true;
}

function solveFill(board: number[][], rng: () => number): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        const nums = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9], rng);
        for (const n of nums) {
          if (isValidPlacement(board, r, c, n)) {
            board[r][c] = n;
            if (solveFill(board, rng)) return true;
            board[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

export function generateSudoku(
  difficulty: SudokuDifficulty,
  rng: () => number = Math.random,
): SudokuPuzzle {
  const solution = Array.from({ length: 9 }, () => Array(9).fill(0));
  solveFill(solution, rng);

  const cluesMap: Record<SudokuDifficulty, number> = {
    easy: 38,
    medium: 30,
    hard: 24,
  };
  const removeCount = 81 - cluesMap[difficulty];

  const board = solution.map((row) => [...row]);
  const coords = shuffled(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9] as [number, number]),
    rng,
  );
  for (let i = 0; i < removeCount; i++) {
    const [r, c] = coords[i];
    board[r][c] = 0;
  }

  const given = board.map((row) => row.map((v) => v !== 0));
  const notes = Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [] as number[]));
  return { solution, given, board, notes };
}

export function getConflicts(board: number[][]): boolean[][] {
  const conflicts = Array.from({ length: 9 }, () => Array(9).fill(false));
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = board[r][c];
      if (val !== 0 && !isValidPlacement(board, r, c, val)) {
        conflicts[r][c] = true;
      }
    }
  }
  return conflicts;
}

export function isSolved(board: number[][]): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = board[r][c];
      if (val < 1 || val > 9 || !isValidPlacement(board, r, c, val)) return false;
    }
  }
  return true;
}
