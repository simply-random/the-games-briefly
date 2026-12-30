export type GridSize = 4 | 5 | 6;
export type Owner = 0 | 1 | 2;
export type DotsBoxesDifficulty = 'easy' | 'medium' | 'hard';

export interface EdgeMove {
  orientation: 'h' | 'v';
  r: number;
  c: number;
}

export interface DotsBoxesState {
  size: GridSize;
  // Horizontal edges: (size + 1) rows x size cols
  hEdges: Owner[][];
  // Vertical edges: size rows x (size + 1) cols
  vEdges: Owner[][];
  // Claimed boxes: size rows x size cols
  boxes: Owner[][];
  turn: 1 | 2;
  over: boolean;
  lastEdge: EdgeMove | null;
  lastClaimed: Array<[number, number]>;
  notice: string | null;
}

export function createDotsBoxesState(size: GridSize = 4): DotsBoxesState {
  return {
    size,
    hEdges: Array.from({ length: size + 1 }, () => Array<Owner>(size).fill(0)),
    vEdges: Array.from({ length: size }, () => Array<Owner>(size + 1).fill(0)),
    boxes: Array.from({ length: size }, () => Array<Owner>(size).fill(0)),
    turn: 1,
    over: false,
    lastEdge: null,
    lastClaimed: [],
    notice: null,
  };
}

export function countBoxSides(
  hEdges: Owner[][],
  vEdges: Owner[][],
  r: number,
  c: number,
): number {
  let sides = 0;
  if (hEdges[r][c] !== 0) sides++;
  if (hEdges[r + 1][c] !== 0) sides++;
  if (vEdges[r][c] !== 0) sides++;
  if (vEdges[r][c + 1] !== 0) sides++;
  return sides;
}

export function getAdjacentBoxes(size: number, move: EdgeMove): Array<[number, number]> {
  const result: Array<[number, number]> = [];
  if (move.orientation === 'h') {
    if (move.r > 0) result.push([move.r - 1, move.c]);
    if (move.r < size) result.push([move.r, move.c]);
  } else {
    if (move.c > 0) result.push([move.r, move.c - 1]);
    if (move.c < size) result.push([move.r, move.c]);
  }
  return result;
}

export function getAvailableEdges(state: DotsBoxesState): EdgeMove[] {
  if (state.over) return [];
  const moves: EdgeMove[] = [];
  for (let r = 0; r <= state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (state.hEdges[r][c] === 0) {
        moves.push({ orientation: 'h', r, c });
      }
    }
  }
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c <= state.size; c++) {
      if (state.vEdges[r][c] === 0) {
        moves.push({ orientation: 'v', r, c });
      }
    }
  }
  return moves;
}

export function countScores(state: DotsBoxesState): {
  p1: number;
  p2: number;
  remaining: number;
} {
  let p1 = 0;
  let p2 = 0;
  let remaining = 0;
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      const b = state.boxes[r][c];
      if (b === 1) p1++;
      else if (b === 2) p2++;
      else remaining++;
    }
  }
  return { p1, p2, remaining };
}

export function applyDotsBoxesMove(state: DotsBoxesState, move: EdgeMove): DotsBoxesState {
  if (state.over) return state;

  if (move.orientation === 'h') {
    if (
      move.r < 0 ||
      move.r > state.size ||
      move.c < 0 ||
      move.c >= state.size ||
      state.hEdges[move.r][move.c] !== 0
    ) {
      return state;
    }
  } else {
    if (
      move.r < 0 ||
      move.r >= state.size ||
      move.c < 0 ||
      move.c > state.size ||
      state.vEdges[move.r][move.c] !== 0
    ) {
      return state;
    }
  }

  const hEdges = state.hEdges.map((row) => [...row]);
  const vEdges = state.vEdges.map((row) => [...row]);
  const boxes = state.boxes.map((row) => [...row]);

  if (move.orientation === 'h') {
    hEdges[move.r][move.c] = state.turn;
  } else {
    vEdges[move.r][move.c] = state.turn;
  }

  const claimed: Array<[number, number]> = [];
  for (const [br, bc] of getAdjacentBoxes(state.size, move)) {
    if (boxes[br][bc] === 0 && countBoxSides(hEdges, vEdges, br, bc) === 4) {
      boxes[br][bc] = state.turn;
      claimed.push([br, bc]);
    }
  }

  const totalBoxes = state.size * state.size;
  let totalClaimed = 0;
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (boxes[r][c] !== 0) totalClaimed++;
    }
  }
  const over = totalClaimed === totalBoxes;
  const extraTurn = !over && claimed.length > 0;
  const nextTurn: 1 | 2 = extraTurn ? state.turn : state.turn === 1 ? 2 : 1;

  let notice: string | null = null;
  if (extraTurn) {
    notice = claimed.length === 2 ? 'Double box! Extra turn!' : 'Box claimed! Extra turn!';
  }

  return {
    ...state,
    hEdges,
    vEdges,
    boxes,
    turn: nextTurn,
    over,
    lastEdge: move,
    lastClaimed: claimed,
    notice,
  };
}

/**
 * Estimates how many boxes an opponent can immediately chain-claim
 * after `move` is played (used by Hard AI to pick minimal-chain sacrifices).
 */
function simulateChainOpened(state: DotsBoxesState, move: EdgeMove): number {
  let sim = applyDotsBoxesMove(state, move);
  let chainBoxes = 0;

  // Greedily claim all available 3-sided boxes
  while (!sim.over) {
    const edges = getAvailableEdges(sim);
    let scoringEdge: EdgeMove | null = null;
    for (const e of edges) {
      const adj = getAdjacentBoxes(sim.size, e);
      if (adj.some(([br, bc]) => countBoxSides(sim.hEdges, sim.vEdges, br, bc) === 3)) {
        scoringEdge = e;
        break;
      }
    }
    if (!scoringEdge) break;
    sim = applyDotsBoxesMove(sim, scoringEdge);
    chainBoxes += sim.lastClaimed.length;
  }

  return chainBoxes;
}

export function chooseDotsBoxesAI(
  state: DotsBoxesState,
  difficulty: DotsBoxesDifficulty,
  rng: () => number = Math.random,
): EdgeMove | null {
  const edges = getAvailableEdges(state);
  if (edges.length === 0) return null;

  const scoringDouble: EdgeMove[] = [];
  const scoringSingle: EdgeMove[] = [];
  const safe: EdgeMove[] = [];
  const risky: EdgeMove[] = [];

  for (const edge of edges) {
    const adj = getAdjacentBoxes(state.size, edge);
    const sideCounts = adj.map(([br, bc]) =>
      countBoxSides(state.hEdges, state.vEdges, br, bc),
    );
    const completes = sideCounts.filter((s) => s === 3).length;
    if (completes === 2) {
      scoringDouble.push(edge);
    } else if (completes === 1) {
      scoringSingle.push(edge);
    } else if (sideCounts.every((s) => s < 2)) {
      safe.push(edge);
    } else {
      risky.push(edge);
    }
  }

  // All difficulties immediately claim 3-sided boxes (preferring double-box captures)
  if (scoringDouble.length > 0) {
    return scoringDouble[Math.floor(rng() * scoringDouble.length)];
  }
  if (scoringSingle.length > 0) {
    return scoringSingle[Math.floor(rng() * scoringSingle.length)];
  }

  if (difficulty === 'easy') {
    return edges[Math.floor(rng() * edges.length)];
  }

  // Medium & Hard avoid creating 3-sided boxes when safe moves exist
  if (safe.length > 0) {
    return safe[Math.floor(rng() * safe.length)];
  }

  if (difficulty === 'medium') {
    return risky[Math.floor(rng() * risky.length)];
  }

  // Hard: forced sacrifice — choose the move that opens the smallest chain
  let bestChain = Infinity;
  let bestMoves: EdgeMove[] = [];
  for (const edge of risky) {
    const chain = simulateChainOpened(state, edge);
    if (chain < bestChain) {
      bestChain = chain;
      bestMoves = [edge];
    } else if (chain === bestChain) {
      bestMoves.push(edge);
    }
  }

  return bestMoves[Math.floor(rng() * bestMoves.length)];
}
