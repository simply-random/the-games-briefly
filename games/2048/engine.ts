export type Direction = 'up' | 'down' | 'left' | 'right';
export type Grid = number[][];

export interface State2048 {
  size: number;
  target: number;
  grid: Grid;
  score: number;
  won: boolean;
  keepPlaying: boolean;
  over: boolean;
}

export const GRID_SIZE = 4;

export function createEmptyGrid(size = GRID_SIZE): Grid {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

export function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

export function spawnTile(grid: Grid, rng: () => number = Math.random): Grid {
  const size = grid.length;
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return grid;
  const next = cloneGrid(grid);
  const [r, c] = empty[Math.floor(rng() * empty.length)];
  next[r][c] = rng() < 0.9 ? 2 : 4;
  return next;
}

export function createInitialState(
  rng: () => number = Math.random,
  size = GRID_SIZE,
  target = 2048,
): State2048 {
  let grid = createEmptyGrid(size);
  grid = spawnTile(grid, rng);
  grid = spawnTile(grid, rng);
  return { size, target, grid, score: 0, won: false, keepPlaying: false, over: false };
}

function slideLine(line: number[], size: number): { line: number[]; gained: number; moved: boolean } {
  const nonZero = line.filter((n) => n !== 0);
  const merged: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2;
      merged.push(val);
      gained += val;
      i++;
    } else {
      merged.push(nonZero[i]);
    }
  }
  while (merged.length < size) merged.push(0);
  const moved = merged.some((v, idx) => v !== line[idx]);
  return { line: merged, gained, moved };
}

export function hasMoves(grid: Grid): boolean {
  const size = grid.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const val = grid[r][c];
      if (val === 0) return true;
      if (c + 1 < size && grid[r][c + 1] === val) return true;
      if (r + 1 < size && grid[r + 1][c] === val) return true;
    }
  }
  return false;
}

export function move(
  state: State2048,
  dir: Direction,
  rng: () => number = Math.random,
): { state: State2048; moved: boolean; gained: number } {
  if (state.over || (state.won && !state.keepPlaying)) {
    return { state, moved: false, gained: 0 };
  }

  const size = state.size ?? state.grid.length;
  const target = state.target ?? 2048;
  const next = createEmptyGrid(size);
  let moved = false;
  let gained = 0;

  for (let i = 0; i < size; i++) {
    const line: number[] = [];
    for (let j = 0; j < size; j++) {
      if (dir === 'left') line.push(state.grid[i][j]);
      else if (dir === 'right') line.push(state.grid[i][size - 1 - j]);
      else if (dir === 'up') line.push(state.grid[j][i]);
      else line.push(state.grid[size - 1 - j][i]);
    }

    const res = slideLine(line, size);
    if (res.moved) moved = true;
    gained += res.gained;

    for (let j = 0; j < size; j++) {
      if (dir === 'left') next[i][j] = res.line[j];
      else if (dir === 'right') next[i][size - 1 - j] = res.line[j];
      else if (dir === 'up') next[j][i] = res.line[j];
      else next[size - 1 - j][i] = res.line[j];
    }
  }

  if (!moved) return { state, moved: false, gained: 0 };

  const withSpawn = spawnTile(next, rng);
  const reachedTarget = state.won || withSpawn.some((row) => row.some((v) => v >= target));
  const over = !hasMoves(withSpawn);

  return {
    state: {
      size,
      target,
      grid: withSpawn,
      score: state.score + gained,
      won: reachedTarget,
      keepPlaying: state.keepPlaying,
      over,
    },
    moved: true,
    gained,
  };
}
