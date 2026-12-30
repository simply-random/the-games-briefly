export type Direction = 'up' | 'down' | 'left' | 'right';
export type Grid = number[][];

export interface State2048 {
  grid: Grid;
  score: number;
  won: boolean;
  keepPlaying: boolean;
  over: boolean;
}

export const GRID_SIZE = 4;

export function createEmptyGrid(): Grid {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
}

export function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

export function spawnTile(grid: Grid, rng: () => number = Math.random): Grid {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return grid;
  const next = cloneGrid(grid);
  const [r, c] = empty[Math.floor(rng() * empty.length)];
  next[r][c] = rng() < 0.9 ? 2 : 4;
  return next;
}

export function createInitialState(rng: () => number = Math.random): State2048 {
  let grid = createEmptyGrid();
  grid = spawnTile(grid, rng);
  grid = spawnTile(grid, rng);
  return { grid, score: 0, won: false, keepPlaying: false, over: false };
}

function slideLine(line: number[]): { line: number[]; gained: number; moved: boolean } {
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
  while (merged.length < GRID_SIZE) merged.push(0);
  const moved = merged.some((v, idx) => v !== line[idx]);
  return { line: merged, gained, moved };
}

export function hasMoves(grid: Grid): boolean {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const val = grid[r][c];
      if (val === 0) return true;
      if (c + 1 < GRID_SIZE && grid[r][c + 1] === val) return true;
      if (r + 1 < GRID_SIZE && grid[r + 1][c] === val) return true;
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

  const next = createEmptyGrid();
  let moved = false;
  let gained = 0;

  for (let i = 0; i < GRID_SIZE; i++) {
    const line: number[] = [];
    for (let j = 0; j < GRID_SIZE; j++) {
      if (dir === 'left') line.push(state.grid[i][j]);
      else if (dir === 'right') line.push(state.grid[i][GRID_SIZE - 1 - j]);
      else if (dir === 'up') line.push(state.grid[j][i]);
      else line.push(state.grid[GRID_SIZE - 1 - j][i]);
    }

    const res = slideLine(line);
    if (res.moved) moved = true;
    gained += res.gained;

    for (let j = 0; j < GRID_SIZE; j++) {
      if (dir === 'left') next[i][j] = res.line[j];
      else if (dir === 'right') next[i][GRID_SIZE - 1 - j] = res.line[j];
      else if (dir === 'up') next[j][i] = res.line[j];
      else next[GRID_SIZE - 1 - j][i] = res.line[j];
    }
  }

  if (!moved) return { state, moved: false, gained: 0 };

  const withSpawn = spawnTile(next, rng);
  const reached2048 = state.won || withSpawn.some((row) => row.some((v) => v >= 2048));
  const over = !hasMoves(withSpawn);

  return {
    state: {
      grid: withSpawn,
      score: state.score + gained,
      won: reached2048,
      keepPlaying: state.keepPlaying,
      over,
    },
    moved: true,
    gained,
  };
}
