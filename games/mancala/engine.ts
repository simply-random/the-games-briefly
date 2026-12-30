export const PITS_PER_SIDE = 6;
export const P1_STORE = 6;
export const P2_STORE = 13;

export type MancalaDifficulty = 'easy' | 'medium' | 'hard';
export type StonesPerPit = 3 | 4 | 5;

export interface MancalaState {
  // 0..5 = P1 pits (bottom left->right), 6 = P1 store (right),
  // 7..12 = P2 pits (top right->left), 13 = P2 store (left)
  pits: number[];
  turn: 1 | 2;
  over: boolean;
  stonesPerPit: StonesPerPit;
  lastPit: number | null;
  lastLanded: number | null;
  extraTurn: boolean;
  capturedCount: number;
  notice: string | null;
}

export function createMancalaState(stonesPerPit: StonesPerPit = 4): MancalaState {
  const pits = Array<number>(14).fill(stonesPerPit);
  pits[P1_STORE] = 0;
  pits[P2_STORE] = 0;
  return {
    pits,
    turn: 1,
    over: false,
    stonesPerPit,
    lastPit: null,
    lastLanded: null,
    extraTurn: false,
    capturedCount: 0,
    notice: null,
  };
}

export function isOwnPit(pitIndex: number, player: 1 | 2): boolean {
  return player === 1
    ? pitIndex >= 0 && pitIndex < P1_STORE
    : pitIndex > P1_STORE && pitIndex < P2_STORE;
}

export function getValidPits(state: MancalaState): number[] {
  if (state.over) return [];
  const start = state.turn === 1 ? 0 : P1_STORE + 1;
  const end = state.turn === 1 ? P1_STORE : P2_STORE;
  const valid: number[] = [];
  for (let i = start; i < end; i++) {
    if (state.pits[i] > 0) valid.push(i);
  }
  return valid;
}

export function getScores(pits: number[]): { p1: number; p2: number } {
  return { p1: pits[P1_STORE], p2: pits[P2_STORE] };
}

export function applyMancalaMove(state: MancalaState, pitIndex: number): MancalaState {
  if (state.over) return state;
  if (!isOwnPit(pitIndex, state.turn)) return state;
  if (state.pits[pitIndex] <= 0) return state;

  const pits = [...state.pits];
  let stones = pits[pitIndex];
  pits[pitIndex] = 0;

  const ownStore = state.turn === 1 ? P1_STORE : P2_STORE;
  const oppStore = state.turn === 1 ? P2_STORE : P1_STORE;

  let idx = pitIndex;
  while (stones > 0) {
    idx = (idx + 1) % 14;
    if (idx === oppStore) continue;
    pits[idx]++;
    stones--;
  }

  const lastLanded = idx;
  let extraTurn = lastLanded === ownStore;
  let capturedCount = 0;

  // Capture: last stone landed in an empty pit on own side (now has 1) and opposite pit has stones
  if (!extraTurn && isOwnPit(lastLanded, state.turn) && pits[lastLanded] === 1) {
    const opposite = 12 - lastLanded;
    if (pits[opposite] > 0) {
      capturedCount = pits[lastLanded] + pits[opposite];
      pits[ownStore] += capturedCount;
      pits[lastLanded] = 0;
      pits[opposite] = 0;
    }
  }

  // Check if either side's 6 pits are all empty
  let p1Side = 0;
  for (let i = 0; i < P1_STORE; i++) p1Side += pits[i];
  let p2Side = 0;
  for (let i = P1_STORE + 1; i < P2_STORE; i++) p2Side += pits[i];

  let over = false;
  if (p1Side === 0 || p2Side === 0) {
    over = true;
    extraTurn = false;
    pits[P1_STORE] += p1Side;
    pits[P2_STORE] += p2Side;
    for (let i = 0; i < P1_STORE; i++) pits[i] = 0;
    for (let i = P1_STORE + 1; i < P2_STORE; i++) pits[i] = 0;
  }

  const nextTurn: 1 | 2 = over ? state.turn : extraTurn ? state.turn : state.turn === 1 ? 2 : 1;

  let notice: string | null = null;
  if (!over) {
    if (capturedCount > 0) {
      notice = `Captured ${capturedCount} stones!`;
    } else if (extraTurn) {
      notice = 'Landed in store — Extra turn!';
    }
  }

  return {
    ...state,
    pits,
    turn: nextTurn,
    over,
    lastPit: pitIndex,
    lastLanded,
    extraTurn,
    capturedCount,
    notice,
  };
}

function evalState(state: MancalaState, ai: 1 | 2): number {
  const aiStore = ai === 1 ? P1_STORE : P2_STORE;
  const oppStore = ai === 1 ? P2_STORE : P1_STORE;
  const storeDiff = state.pits[aiStore] - state.pits[oppStore];

  if (state.over) {
    if (storeDiff > 0) return 10000 + storeDiff * 10;
    if (storeDiff < 0) return -10000 + storeDiff * 10;
    return 0;
  }

  let aiSide = 0;
  let oppSide = 0;
  for (let i = 0; i < P1_STORE; i++) {
    if (ai === 1) aiSide += state.pits[i];
    else oppSide += state.pits[i];
  }
  for (let i = P1_STORE + 1; i < P2_STORE; i++) {
    if (ai === 2) aiSide += state.pits[i];
    else oppSide += state.pits[i];
  }

  return storeDiff * 12 + (aiSide - oppSide) * 2;
}

function minimax(
  state: MancalaState,
  depth: number,
  alpha: number,
  beta: number,
  ai: 1 | 2,
): { pit: number | null; score: number } {
  const valid = getValidPits(state);
  if (depth === 0 || state.over || valid.length === 0) {
    return { pit: null, score: evalState(state, ai) };
  }

  const maximizing = state.turn === ai;
  let bestPit = valid[0];
  let bestScore = maximizing ? -Infinity : Infinity;

  // Order pits closer to own store first (more likely to yield extra turns)
  const ordered = [...valid].reverse();

  for (const pit of ordered) {
    const next = applyMancalaMove(state, pit);
    const { score } = minimax(next, depth - 1, alpha, beta, ai);

    if (maximizing) {
      if (score > bestScore) {
        bestScore = score;
        bestPit = pit;
      }
      alpha = Math.max(alpha, bestScore);
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestPit = pit;
      }
      beta = Math.min(beta, bestScore);
    }
    if (alpha >= beta) break;
  }

  return { pit: bestPit, score: bestScore };
}

export function chooseMancalaAI(
  state: MancalaState,
  difficulty: MancalaDifficulty,
  rng: () => number = Math.random,
): number | null {
  const valid = getValidPits(state);
  if (valid.length === 0) return null;
  if (valid.length === 1) return valid[0];

  if (difficulty === 'easy') {
    // 40% chance to take an extra-turn pit if available, otherwise random
    const extraPits = valid.filter((p) => applyMancalaMove(state, p).extraTurn);
    if (extraPits.length > 0 && rng() < 0.4) {
      return extraPits[Math.floor(rng() * extraPits.length)];
    }
    return valid[Math.floor(rng() * valid.length)];
  }

  const depth = difficulty === 'medium' ? 3 : 6;
  const ai = state.turn;

  // Shuffle valid pits for variety on equal scores, then evaluate with alpha-beta
  const ordered = [...valid];
  for (let i = ordered.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
  }

  let bestPit = ordered[0];
  let bestScore = -Infinity;
  let alpha = -Infinity;
  const beta = Infinity;

  for (const pit of ordered) {
    const next = applyMancalaMove(state, pit);
    const { score } = minimax(next, depth - 1, alpha, beta, ai);
    if (score > bestScore) {
      bestScore = score;
      bestPit = pit;
    }
    alpha = Math.max(alpha, bestScore);
  }

  return bestPit;
}
