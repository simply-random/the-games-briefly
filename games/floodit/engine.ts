export type FloodSize = 10 | 14 | 18;

export interface FloodColorDef {
  id: number;
  name: string;
  hex: string;
  symbol: string;
}

export const FLOOD_COLORS: FloodColorDef[] = [
  { id: 0, name: 'Coral', hex: '#ef4444', symbol: '●' },
  { id: 1, name: 'Amber', hex: '#f59e0b', symbol: '▲' },
  { id: 2, name: 'Emerald', hex: '#10b981', symbol: '■' },
  { id: 3, name: 'Sky', hex: '#0ea5e9', symbol: '◆' },
  { id: 4, name: 'Violet', hex: '#8b5cf6', symbol: '★' },
  { id: 5, name: 'Rose', hex: '#ec4899', symbol: '✚' },
];

export interface FloodState {
  size: FloodSize;
  numColors: number;
  grid: number[][];
  moves: number;
  maxMoves: number;
  status: 'playing' | 'won' | 'lost';
}

export function getFloodMoveLimit(size: FloodSize, numColors = 6): number {
  if (numColors === 6) {
    if (size === 10) return 19;
    if (size === 14) return 25;
    return 32;
  }
  return Math.max(10, Math.floor((25 * (size + size) * numColors) / ((14 + 14) * 6)));
}

export function createFloodState(
  size: FloodSize = 14,
  numColors = 6,
  rng: () => number = Math.random,
): FloodState {
  const colors = Math.max(2, Math.min(FLOOD_COLORS.length, numColors));
  const grid: number[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => Math.floor(rng() * colors)),
  );
  // Ensure the board is not already completely flooded
  const first = grid[0][0];
  let allSame = true;
  for (let r = 0; r < size && allSame; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] !== first) {
        allSame = false;
        break;
      }
    }
  }
  if (allSame) {
    grid[size - 1][size - 1] = (first + 1) % colors;
  }

  return {
    size,
    numColors: colors,
    grid,
    moves: 0,
    maxMoves: getFloodMoveLimit(size, colors),
    status: 'playing',
  };
}

export function getFloodedRegion(grid: number[][]): boolean[][] {
  const n = grid.length;
  const visited: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  if (n === 0) return visited;
  const target = grid[0][0];
  const queue: [number, number][] = [[0, 0]];
  visited[0][0] = true;
  let head = 0;

  while (head < queue.length) {
    const [r, c] = queue[head++];
    const neighbors: [number, number][] = [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ];
    for (const [nr, nc] of neighbors) {
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !visited[nr][nc] && grid[nr][nc] === target) {
        visited[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  }
  return visited;
}

export function countFlooded(grid: number[][]): number {
  const region = getFloodedRegion(grid);
  let count = 0;
  for (const row of region) {
    for (const cell of row) {
      if (cell) count++;
    }
  }
  return count;
}

export function getFloodPercent(grid: number[][]): number {
  const total = grid.length * grid.length;
  if (total === 0) return 0;
  return Math.round((countFlooded(grid) / total) * 100);
}

export function applyFloodColor(state: FloodState, color: number): FloodState {
  if (state.status !== 'playing') return state;
  if (color < 0 || color >= state.numColors) return state;
  if (state.grid[0][0] === color) return state;

  const region = getFloodedRegion(state.grid);
  const nextGrid = state.grid.map((row, r) =>
    row.map((val, c) => (region[r][c] ? color : val)),
  );
  const nextMoves = state.moves + 1;
  const total = state.size * state.size;
  const flooded = countFlooded(nextGrid);
  const status: FloodState['status'] =
    flooded === total ? 'won' : nextMoves >= state.maxMoves ? 'lost' : 'playing';

  return {
    ...state,
    grid: nextGrid,
    moves: nextMoves,
    status,
  };
}
