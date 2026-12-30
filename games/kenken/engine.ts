export type KenKenSize = 4 | 5 | 6;
export type KenKenOp = '+' | '-' | '×' | '÷' | '';

export interface KenKenCage {
  id: number;
  cells: [number, number][];
  op: KenKenOp;
  target: number;
  labelCell: [number, number];
}

export interface KenKenPuzzle {
  size: KenKenSize;
  solution: number[][];
  cages: KenKenCage[];
  cageMap: number[][];
}

export type CageStatus = 'empty' | 'incomplete' | 'valid' | 'invalid';

export interface CageBorders {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateLatinSquare(size: KenKenSize, rng: () => number = Math.random): number[][] {
  const base: number[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => ((r + c) % size) + 1),
  );
  const rowOrder = shuffle(
    Array.from({ length: size }, (_, i) => i),
    rng,
  );
  const colOrder = shuffle(
    Array.from({ length: size }, (_, i) => i),
    rng,
  );
  const symMap = shuffle(
    Array.from({ length: size }, (_, i) => i + 1),
    rng,
  );

  return rowOrder.map((r) => colOrder.map((c) => symMap[base[r][c] - 1]));
}

function pickCageClue(values: number[], rng: () => number): { op: KenKenOp; target: number } {
  if (values.length === 1) {
    return { op: '', target: values[0] };
  }
  if (values.length === 2) {
    const [a, b] = values;
    const hi = Math.max(a, b);
    const lo = Math.min(a, b);
    const roll = rng();
    if (lo > 0 && hi % lo === 0 && hi !== lo && roll < 0.42) {
      return { op: '÷', target: hi / lo };
    }
    if (roll < 0.72) {
      return { op: '-', target: hi - lo };
    }
    if (roll < 0.88) {
      return { op: '×', target: a * b };
    }
    return { op: '+', target: a + b };
  }
  const prod = values.reduce((acc, v) => acc * v, 1);
  const sum = values.reduce((acc, v) => acc + v, 0);
  if (prod <= 180 && rng() < 0.45) {
    return { op: '×', target: prod };
  }
  return { op: '+', target: sum };
}

export function partitionCages(
  size: KenKenSize,
  solution: number[][],
  rng: () => number = Math.random,
): { cages: KenKenCage[]; cageMap: number[][] } {
  const cageMap: number[][] = Array.from({ length: size }, () => Array(size).fill(-1));
  const cages: KenKenCage[] = [];
  const dirs: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const allCells: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      allCells.push([r, c]);
    }
  }
  const order = shuffle(allCells, rng);

  for (const [sr, sc] of order) {
    if (cageMap[sr][sc] !== -1) continue;
    const cageId = cages.length;
    const roll = rng();
    const desiredSize = roll < 0.12 ? 1 : roll < 0.62 ? 2 : roll < 0.9 ? 3 : 4;
    const cells: [number, number][] = [[sr, sc]];
    cageMap[sr][sc] = cageId;

    while (cells.length < desiredSize) {
      const candidates: [number, number][] = [];
      for (const [cr, cc] of cells) {
        for (const [dr, dc] of dirs) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size && cageMap[nr][nc] === -1) {
            if (!candidates.some(([r0, c0]) => r0 === nr && c0 === nc)) {
              candidates.push([nr, nc]);
            }
          }
        }
      }
      if (candidates.length === 0) break;
      const pick = candidates[Math.floor(rng() * candidates.length)];
      cells.push(pick);
      cageMap[pick[0]][pick[1]] = cageId;
    }

    cells.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
    const values = cells.map(([r, c]) => solution[r][c]);
    const { op, target } = pickCageClue(values, rng);
    cages.push({
      id: cageId,
      cells,
      op,
      target,
      labelCell: cells[0],
    });
  }

  return { cages, cageMap };
}

export function generateKenKen(size: KenKenSize, rng: () => number = Math.random): KenKenPuzzle {
  const solution = generateLatinSquare(size, rng);
  const { cages, cageMap } = partitionCages(size, solution, rng);
  return { size, solution, cages, cageMap };
}

export function formatCageLabel(cage: KenKenCage): string {
  if (cage.op === '-') return `${cage.target}−`;
  return `${cage.target}${cage.op}`;
}

export function evaluateCage(cage: KenKenCage, grid: number[][]): CageStatus {
  const vals = cage.cells.map(([r, c]) => grid[r]?.[c] ?? 0);
  const filled = vals.filter((v) => v > 0);
  if (filled.length === 0) return 'empty';
  if (filled.length < vals.length) return 'incomplete';

  switch (cage.op) {
    case '':
      return vals[0] === cage.target ? 'valid' : 'invalid';
    case '+':
      return vals.reduce((a, b) => a + b, 0) === cage.target ? 'valid' : 'invalid';
    case '×':
      return vals.reduce((a, b) => a * b, 1) === cage.target ? 'valid' : 'invalid';
    case '-':
      return vals.length === 2 && Math.abs(vals[0] - vals[1]) === cage.target ? 'valid' : 'invalid';
    case '÷': {
      if (vals.length !== 2) return 'invalid';
      const hi = Math.max(vals[0], vals[1]);
      const lo = Math.min(vals[0], vals[1]);
      return lo > 0 && hi % lo === 0 && hi / lo === cage.target ? 'valid' : 'invalid';
    }
  }
}

export function getRowColConflicts(grid: number[][]): boolean[][] {
  const n = grid.length;
  const conflicts: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));

  for (let r = 0; r < n; r++) {
    const counts = new Map<number, number>();
    for (let c = 0; c < n; c++) {
      const v = grid[r][c];
      if (v > 0) counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    for (let c = 0; c < n; c++) {
      const v = grid[r][c];
      if (v > 0 && (counts.get(v) ?? 0) > 1) conflicts[r][c] = true;
    }
  }

  for (let c = 0; c < n; c++) {
    const counts = new Map<number, number>();
    for (let r = 0; r < n; r++) {
      const v = grid[r][c];
      if (v > 0) counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    for (let r = 0; r < n; r++) {
      const v = grid[r][c];
      if (v > 0 && (counts.get(v) ?? 0) > 1) conflicts[r][c] = true;
    }
  }

  return conflicts;
}

export function isKenKenSolved(puzzle: KenKenPuzzle, grid: number[][]): boolean {
  const { size, cages } = puzzle;
  if (grid.length !== size) return false;
  for (let r = 0; r < size; r++) {
    if (grid[r].length !== size) return false;
    for (let c = 0; c < size; c++) {
      const v = grid[r][c];
      if (v < 1 || v > size) return false;
    }
  }
  const conflicts = getRowColConflicts(grid);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (conflicts[r][c]) return false;
    }
  }
  return cages.every((cage) => evaluateCage(cage, grid) === 'valid');
}

export function getKenKenHint(
  puzzle: KenKenPuzzle,
  grid: number[][],
  preferred?: [number, number] | null,
): { r: number; c: number; value: number } | null {
  if (preferred) {
    const [pr, pc] = preferred;
    if (
      pr >= 0 &&
      pr < puzzle.size &&
      pc >= 0 &&
      pc < puzzle.size &&
      grid[pr][pc] !== puzzle.solution[pr][pc]
    ) {
      return { r: pr, c: pc, value: puzzle.solution[pr][pc] };
    }
  }
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) {
      if (grid[r][c] === 0) {
        return { r, c, value: puzzle.solution[r][c] };
      }
    }
  }
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) {
      if (grid[r][c] !== puzzle.solution[r][c]) {
        return { r, c, value: puzzle.solution[r][c] };
      }
    }
  }
  return null;
}

export function getCageBorders(cageMap: number[][], r: number, c: number): CageBorders {
  const id = cageMap[r][c];
  const n = cageMap.length;
  return {
    top: r === 0 || cageMap[r - 1][c] !== id,
    right: c === n - 1 || cageMap[r][c + 1] !== id,
    bottom: r === n - 1 || cageMap[r + 1][c] !== id,
    left: c === 0 || cageMap[r][c - 1] !== id,
  };
}
