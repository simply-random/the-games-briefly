export type NonoSize = 5 | 8 | 10;
export type MarkState = 0 | 1 | 2; // 0 empty, 1 filled, 2 crossed (X)

export interface NonogramPuzzle {
  size: NonoSize;
  solution: boolean[][];
  rowClues: number[][];
  colClues: number[][];
  grid: MarkState[][];
}

export function computeLineClues(line: boolean[]): number[] {
  const clues: number[] = [];
  let run = 0;
  for (const cell of line) {
    if (cell) {
      run++;
    } else if (run > 0) {
      clues.push(run);
      run = 0;
    }
  }
  if (run > 0) clues.push(run);
  return clues.length > 0 ? clues : [0];
}

export function cluesEqual(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export function generateNonogram(
  size: NonoSize = 5,
  rng: () => number = Math.random,
): NonogramPuzzle {
  const density = size === 5 ? 0.58 : size === 8 ? 0.55 : 0.52;
  const solution: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => rng() < density),
  );

  // Ensure every row and column has at least 1 filled cell
  for (let r = 0; r < size; r++) {
    if (!solution[r].some(Boolean)) {
      solution[r][Math.floor(rng() * size)] = true;
    }
  }
  for (let c = 0; c < size; c++) {
    if (!solution.some((row) => row[c])) {
      solution[Math.floor(rng() * size)][c] = true;
    }
  }

  const rowClues = solution.map((row) => computeLineClues(row));
  const colClues = Array.from({ length: size }, (_, c) =>
    computeLineClues(solution.map((row) => row[c])),
  );
  const grid: MarkState[][] = Array.from({ length: size }, () => Array<MarkState>(size).fill(0));
  return { size, solution, rowClues, colClues, grid };
}

export function isRowSatisfied(puzzle: NonogramPuzzle, r: number): boolean {
  const current = computeLineClues(puzzle.grid[r].map((v) => v === 1));
  return cluesEqual(current, puzzle.rowClues[r]);
}

export function isColSatisfied(puzzle: NonogramPuzzle, c: number): boolean {
  const current = computeLineClues(puzzle.grid.map((row) => row[c] === 1));
  return cluesEqual(current, puzzle.colClues[c]);
}

export function isNonogramSolved(puzzle: NonogramPuzzle): boolean {
  for (let r = 0; r < puzzle.size; r++) {
    if (!isRowSatisfied(puzzle, r)) return false;
  }
  for (let c = 0; c < puzzle.size; c++) {
    if (!isColSatisfied(puzzle, c)) return false;
  }
  return true;
}

export function toggleNonoCell(
  puzzle: NonogramPuzzle,
  r: number,
  c: number,
  tool: 'fill' | 'cross',
  autoCross: boolean,
): NonogramPuzzle {
  const grid = puzzle.grid.map((row) => [...row]);
  const cur = grid[r][c];
  if (tool === 'fill') {
    grid[r][c] = cur === 1 ? 0 : 1;
  } else {
    grid[r][c] = cur === 2 ? 0 : 2;
  }

  const next: NonogramPuzzle = { ...puzzle, grid };

  if (autoCross && grid[r][c] === 1) {
    if (isRowSatisfied(next, r)) {
      for (let cc = 0; cc < puzzle.size; cc++) {
        if (grid[r][cc] === 0) grid[r][cc] = 2;
      }
    }
    if (isColSatisfied(next, c)) {
      for (let rr = 0; rr < puzzle.size; rr++) {
        if (grid[rr][c] === 0) grid[rr][c] = 2;
      }
    }
  }

  return next;
}
