export type PipesSize = 5 | 7 | 9;

export const DIR_N = 1;
export const DIR_E = 2;
export const DIR_S = 4;
export const DIR_W = 8;

export interface PipeTile {
  mask: number;
  solutionMask: number;
  locked: boolean;
  powered: boolean;
}

export interface PipesState {
  size: PipesSize;
  center: [number, number];
  grid: PipeTile[][];
  moves: number;
  poweredCount: number;
  totalCount: number;
  solved: boolean;
}

const DIR_DELTAS: Array<{ bit: number; opp: number; dr: number; dc: number }> = [
  { bit: DIR_N, opp: DIR_S, dr: -1, dc: 0 },
  { bit: DIR_E, opp: DIR_W, dr: 0, dc: 1 },
  { bit: DIR_S, opp: DIR_N, dr: 1, dc: 0 },
  { bit: DIR_W, opp: DIR_E, dr: 0, dc: -1 },
];

export function oppositeDir(bit: number): number {
  if (bit === DIR_N) return DIR_S;
  if (bit === DIR_S) return DIR_N;
  if (bit === DIR_E) return DIR_W;
  if (bit === DIR_W) return DIR_E;
  return 0;
}

export function rotateMaskCW(mask: number, times = 1): number {
  let m = mask & 15;
  const steps = ((times % 4) + 4) % 4;
  for (let i = 0; i < steps; i++) {
    m = ((m << 1) & 15) | ((m & DIR_W) ? DIR_N : 0);
  }
  return m;
}

function bitCount(mask: number): number {
  let c = 0;
  let m = mask & 15;
  while (m) {
    c += m & 1;
    m >>= 1;
  }
  return c;
}

export function computePower(
  grid: PipeTile[][],
  center: [number, number],
): { grid: PipeTile[][]; poweredCount: number } {
  const n = grid.length;
  const powered: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  const [sr, sc] = center;
  const queue: [number, number][] = [[sr, sc]];
  powered[sr][sc] = true;
  let head = 0;
  let poweredCount = 1;

  while (head < queue.length) {
    const [r, c] = queue[head++];
    const mask = grid[r][c].mask;
    for (const { bit, opp, dr, dc } of DIR_DELTAS) {
      if ((mask & bit) === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= n || nc < 0 || nc >= n || powered[nr][nc]) continue;
      if ((grid[nr][nc].mask & opp) !== 0) {
        powered[nr][nc] = true;
        poweredCount++;
        queue.push([nr, nc]);
      }
    }
  }

  const nextGrid = grid.map((row, r) =>
    row.map((tile, c) =>
      tile.powered === powered[r][c] ? tile : { ...tile, powered: powered[r][c] },
    ),
  );
  return { grid: nextGrid, poweredCount };
}

export function generatePipesPuzzle(
  size: PipesSize = 7,
  rng: () => number = Math.random,
): PipesState {
  const center: [number, number] = [Math.floor(size / 2), Math.floor(size / 2)];
  const masks: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
  const inTree: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  inTree[center[0]][center[1]] = true;
  interface Edge {
    r: number;
    c: number;
    nr: number;
    nc: number;
    bit: number;
    opp: number;
  }
  const frontier: Edge[] = [];
  const addFrontier = (r: number, c: number) => {
    for (const { bit, opp, dr, dc } of DIR_DELTAS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !inTree[nr][nc]) {
        frontier.push({ r, c, nr, nc, bit, opp });
      }
    }
  };
  addFrontier(center[0], center[1]);

  while (frontier.length > 0) {
    // Prefer frontier edges where source has degree < 3 so 4-way crosses stay rare
    const lowDegIndices: number[] = [];
    for (let i = 0; i < frontier.length; i++) {
      const e = frontier[i];
      if (!inTree[e.nr][e.nc] && bitCount(masks[e.r][e.c]) < 3) {
        lowDegIndices.push(i);
      }
    }
    const idx =
      lowDegIndices.length > 0
        ? lowDegIndices[Math.floor(rng() * lowDegIndices.length)]
        : Math.floor(rng() * frontier.length);
    const edge = frontier[idx];
    frontier.splice(idx, 1);
    if (inTree[edge.nr][edge.nc]) continue;

    inTree[edge.nr][edge.nc] = true;
    masks[edge.r][edge.c] |= edge.bit;
    masks[edge.nr][edge.nc] |= edge.opp;
    addFrontier(edge.nr, edge.nc);
  }

  const rawGrid: PipeTile[][] = masks.map((row) =>
    row.map((solutionMask) => {
      const rot = Math.floor(rng() * 4);
      const mask = rotateMaskCW(solutionMask, rot);
      return {
        mask,
        solutionMask,
        locked: false,
        powered: false,
      };
    }),
  );

  // Ensure puzzle isn't already solved on generation
  const totalCount = size * size;
  let { grid, poweredCount } = computePower(rawGrid, center);
  if (poweredCount === totalCount) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const m = grid[r][c].mask;
        if (rotateMaskCW(m, 1) !== m) {
          grid[r][c] = { ...grid[r][c], mask: rotateMaskCW(m, 1) };
          break;
        }
      }
      const res = computePower(grid, center);
      grid = res.grid;
      poweredCount = res.poweredCount;
      if (poweredCount < totalCount) break;
    }
  }

  return {
    size,
    center,
    grid,
    moves: 0,
    poweredCount,
    totalCount,
    solved: poweredCount === totalCount,
  };
}

export function rotatePipeTile(state: PipesState, r: number, c: number): PipesState {
  if (state.solved) return state;
  const tile = state.grid[r]?.[c];
  if (!tile || tile.locked) return state;

  const nextRaw = state.grid.map((row, rr) =>
    rr !== r
      ? row
      : row.map((t, cc) => (cc !== c ? t : { ...t, mask: rotateMaskCW(t.mask, 1) })),
  );
  const { grid, poweredCount } = computePower(nextRaw, state.center);
  return {
    ...state,
    grid,
    moves: state.moves + 1,
    poweredCount,
    solved: poweredCount === state.totalCount,
  };
}

export function togglePipeLock(state: PipesState, r: number, c: number): PipesState {
  if (state.solved) return state;
  const tile = state.grid[r]?.[c];
  if (!tile) return state;

  const nextGrid = state.grid.map((row, rr) =>
    rr !== r
      ? row
      : row.map((t, cc) => (cc !== c ? t : { ...t, locked: !t.locked })),
  );
  return {
    ...state,
    grid: nextGrid,
  };
}
