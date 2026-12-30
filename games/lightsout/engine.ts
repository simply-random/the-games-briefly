export type LightsOutSize = 4 | 5 | 6;

export interface LightsOutState {
  size: LightsOutSize;
  grid: boolean[];
  initialGrid: boolean[];
  initialSolution: number[];
  remainingSolution: number[];
  par: number;
  moves: number;
  won: boolean;
}

export function getToggleTargets(size: LightsOutSize, index: number): number[] {
  const total = size * size;
  if (index < 0 || index >= total) return [];
  const r = Math.floor(index / size);
  const c = index % size;
  const targets = [index];
  if (r > 0) targets.push((r - 1) * size + c);
  if (r < size - 1) targets.push((r + 1) * size + c);
  if (c > 0) targets.push(r * size + (c - 1));
  if (c < size - 1) targets.push(r * size + (c + 1));
  return targets;
}

export function applyToggleToGrid(
  grid: readonly boolean[],
  size: LightsOutSize,
  index: number,
): boolean[] {
  const next = [...grid];
  for (const t of getToggleTargets(size, index)) {
    next[t] = !next[t];
  }
  return next;
}

export function isLightsOutSolved(grid: readonly boolean[]): boolean {
  return grid.length > 0 && grid.every((cell) => !cell);
}

export function countLitCells(grid: readonly boolean[]): number {
  let count = 0;
  for (const cell of grid) {
    if (cell) count++;
  }
  return count;
}

function toggleInSortedSet(list: readonly number[], value: number): number[] {
  const exists = list.includes(value);
  if (exists) {
    return list.filter((v) => v !== value);
  }
  return [...list, value].sort((a, b) => a - b);
}

export function createLightsOutState(
  size: LightsOutSize = 5,
  rng: () => number = Math.random,
): LightsOutState {
  const total = size * size;
  const minToggles = size === 4 ? 5 : size === 5 ? 6 : 8;
  const maxToggles = size === 4 ? 8 : size === 5 ? 11 : 14;

  for (let attempt = 0; attempt < 25; attempt++) {
    const toggleCount = minToggles + Math.floor(rng() * (maxToggles - minToggles + 1));
    const indices = Array.from({ length: total }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }

    const chosen = indices.slice(0, toggleCount).sort((a, b) => a - b);
    let grid = new Array<boolean>(total).fill(false);
    for (const idx of chosen) {
      grid = applyToggleToGrid(grid, size, idx);
    }

    if (!isLightsOutSolved(grid)) {
      return {
        size,
        grid,
        initialGrid: [...grid],
        initialSolution: [...chosen],
        remainingSolution: [...chosen],
        par: chosen.length,
        moves: 0,
        won: false,
      };
    }
  }

  // Deterministic fallback: toggle center cell
  const center = Math.floor(total / 2);
  const grid = applyToggleToGrid(new Array<boolean>(total).fill(false), size, center);
  return {
    size,
    grid,
    initialGrid: [...grid],
    initialSolution: [center],
    remainingSolution: [center],
    par: 1,
    moves: 0,
    won: false,
  };
}

export function toggleLightsOutCell(state: LightsOutState, index: number): LightsOutState {
  if (state.won) return state;
  if (index < 0 || index >= state.grid.length) return state;
  const nextGrid = applyToggleToGrid(state.grid, state.size, index);
  const nextRemaining = toggleInSortedSet(state.remainingSolution, index);
  const won = isLightsOutSolved(nextGrid);
  return {
    ...state,
    grid: nextGrid,
    remainingSolution: won ? [] : nextRemaining,
    moves: state.moves + 1,
    won,
  };
}

export function resetLightsOutBoard(state: LightsOutState): LightsOutState {
  return {
    ...state,
    grid: [...state.initialGrid],
    remainingSolution: [...state.initialSolution],
    moves: 0,
    won: false,
  };
}

export function getLightsOutHint(state: LightsOutState): number | null {
  if (state.won || state.remainingSolution.length === 0) return null;
  return state.remainingSolution[0];
}
