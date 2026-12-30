export type MorrisPlayer = 1 | 2;
export type MorrisCell = 0 | MorrisPlayer;
export type MorrisPhase = 'placing' | 'moving' | 'capture';
export type MorrisDifficulty = 'easy' | 'medium' | 'hard';

export type MorrisAction =
  | { type: 'place'; to: number }
  | { type: 'move'; from: number; to: number }
  | { type: 'capture'; target: number };

export interface MorrisState {
  board: MorrisCell[];
  turn: MorrisPlayer;
  unplaced: { 1: number; 2: number };
  phase: MorrisPhase;
  allowFlying: boolean;
  winner: MorrisPlayer | null;
  over: boolean;
  lastMove: { from?: number; to: number; captured?: number } | null;
  lastMill: [number, number, number] | null;
}

/** 24 board intersections mapped onto a 0..6 x 0..6 coordinate grid. */
export const MORRIS_POINTS: ReadonlyArray<[number, number]> = [
  // Outer square (0..7)
  [0, 0], [3, 0], [6, 0], [6, 3], [6, 6], [3, 6], [0, 6], [0, 3],
  // Middle square (8..15)
  [1, 1], [3, 1], [5, 1], [5, 3], [5, 5], [3, 5], [1, 5], [1, 3],
  // Inner square (16..23)
  [2, 2], [3, 2], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [2, 3],
];

/** Adjacent points for each of the 24 intersections. */
export const MORRIS_ADJACENCY: ReadonlyArray<ReadonlyArray<number>> = [
  [1, 7],           // 0
  [0, 2, 9],        // 1
  [1, 3],           // 2
  [2, 4, 11],       // 3
  [3, 5],           // 4
  [4, 6, 13],       // 5
  [5, 7],           // 6
  [6, 0, 15],       // 7
  [9, 15],          // 8
  [8, 10, 1, 17],   // 9
  [9, 11],          // 10
  [10, 12, 3, 19],  // 11
  [11, 13],         // 12
  [12, 14, 5, 21],  // 13
  [13, 15],         // 14
  [14, 8, 7, 23],   // 15
  [17, 23],         // 16
  [16, 18, 9],      // 17
  [17, 19],         // 18
  [18, 20, 11],     // 19
  [19, 21],         // 20
  [20, 22, 13],     // 21
  [21, 23],         // 22
  [22, 16, 15],     // 23
];

/** All 16 possible 3-in-a-row mills. */
export const MORRIS_MILLS: ReadonlyArray<[number, number, number]> = [
  // Outer square
  [0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 0],
  // Middle square
  [8, 9, 10], [10, 11, 12], [12, 13, 14], [14, 15, 8],
  // Inner square
  [16, 17, 18], [18, 19, 20], [20, 21, 22], [22, 23, 16],
  // Midpoint spokes
  [1, 9, 17], [3, 11, 19], [5, 13, 21], [7, 15, 23],
];

const POINT_TO_MILLS: ReadonlyArray<ReadonlyArray<[number, number, number]>> = Array.from(
  { length: 24 },
  (_, idx) => MORRIS_MILLS.filter((m) => m[0] === idx || m[1] === idx || m[2] === idx),
);

const INTERSECTION_WEIGHT = [
  2, 3, 2, 3, 2, 3, 2, 3,
  2, 5, 2, 5, 2, 5, 2, 5,
  2, 3, 2, 3, 2, 3, 2, 3,
];

export function createMorrisState(allowFlying = true): MorrisState {
  return {
    board: Array<MorrisCell>(24).fill(0),
    turn: 1,
    unplaced: { 1: 9, 2: 9 },
    phase: 'placing',
    allowFlying,
    winner: null,
    over: false,
    lastMove: null,
    lastMill: null,
  };
}

export function countPieces(board: ReadonlyArray<MorrisCell>): { p1: number; p2: number } {
  let p1 = 0;
  let p2 = 0;
  for (let i = 0; i < board.length; i++) {
    if (board[i] === 1) p1++;
    else if (board[i] === 2) p2++;
  }
  return { p1, p2 };
}

export function getFormedMill(
  board: ReadonlyArray<MorrisCell>,
  index: number,
  player: MorrisPlayer,
): [number, number, number] | null {
  for (const mill of POINT_TO_MILLS[index]) {
    if (board[mill[0]] === player && board[mill[1]] === player && board[mill[2]] === player) {
      return mill;
    }
  }
  return null;
}

export function isInMill(
  board: ReadonlyArray<MorrisCell>,
  index: number,
  player: MorrisPlayer,
): boolean {
  return getFormedMill(board, index, player) !== null;
}

export function canFly(state: MorrisState, player: MorrisPlayer): boolean {
  if (!state.allowFlying || state.unplaced[player] > 0) return false;
  const counts = countPieces(state.board);
  const mine = player === 1 ? counts.p1 : counts.p2;
  return mine === 3;
}

export function getCapturableTargets(
  board: ReadonlyArray<MorrisCell>,
  opponent: MorrisPlayer,
): number[] {
  const nonMill: number[] = [];
  const all: number[] = [];
  for (let i = 0; i < 24; i++) {
    if (board[i] === opponent) {
      all.push(i);
      if (!isInMill(board, i, opponent)) {
        nonMill.push(i);
      }
    }
  }
  return nonMill.length > 0 ? nonMill : all;
}

export function getValidDestinations(state: MorrisState, from: number): number[] {
  if (state.over || state.phase !== 'moving') return [];
  if (state.board[from] !== state.turn) return [];

  if (canFly(state, state.turn)) {
    const empty: number[] = [];
    for (let i = 0; i < 24; i++) {
      if (state.board[i] === 0) empty.push(i);
    }
    return empty;
  }

  return MORRIS_ADJACENCY[from].filter((n) => state.board[n] === 0);
}

function hasAnyLegalMove(
  board: ReadonlyArray<MorrisCell>,
  player: MorrisPlayer,
  unplacedCount: number,
  allowFlying: boolean,
): boolean {
  if (unplacedCount > 0) {
    return board.some((c) => c === 0);
  }
  let count = 0;
  let hasEmpty = false;
  for (let i = 0; i < 24; i++) {
    if (board[i] === player) count++;
    else if (board[i] === 0) hasEmpty = true;
  }
  if (count < 3) return false;
  if (allowFlying && count === 3) return hasEmpty;
  for (let i = 0; i < 24; i++) {
    if (board[i] === player) {
      for (const n of MORRIS_ADJACENCY[i]) {
        if (board[n] === 0) return true;
      }
    }
  }
  return false;
}

export function getAllLegalMoves(state: MorrisState): MorrisAction[] {
  if (state.over) return [];

  if (state.phase === 'capture') {
    const opp: MorrisPlayer = state.turn === 1 ? 2 : 1;
    return getCapturableTargets(state.board, opp).map((target) => ({ type: 'capture', target }));
  }

  if (state.phase === 'placing') {
    const actions: MorrisAction[] = [];
    for (let i = 0; i < 24; i++) {
      if (state.board[i] === 0) actions.push({ type: 'place', to: i });
    }
    return actions;
  }

  const actions: MorrisAction[] = [];
  const flying = canFly(state, state.turn);
  for (let from = 0; from < 24; from++) {
    if (state.board[from] !== state.turn) continue;
    if (flying) {
      for (let to = 0; to < 24; to++) {
        if (state.board[to] === 0) actions.push({ type: 'move', from, to });
      }
    } else {
      for (const to of MORRIS_ADJACENCY[from]) {
        if (state.board[to] === 0) actions.push({ type: 'move', from, to });
      }
    }
  }
  return actions;
}

function finalizeTurn(
  board: MorrisCell[],
  mover: MorrisPlayer,
  unplaced: { 1: number; 2: number },
  allowFlying: boolean,
  lastMove: { from?: number; to: number; captured?: number } | null,
): MorrisState {
  const nextPlayer: MorrisPlayer = mover === 1 ? 2 : 1;
  const counts = countPieces(board);
  const oppCount = nextPlayer === 1 ? counts.p1 : counts.p2;

  const oppHasUnplaced = unplaced[nextPlayer] > 0;
  const oppEliminated = !oppHasUnplaced && oppCount < 3;
  const oppTrapped = !oppHasUnplaced && !hasAnyLegalMove(board, nextPlayer, 0, allowFlying);

  if (oppEliminated || oppTrapped) {
    return {
      board,
      turn: nextPlayer,
      unplaced,
      phase: 'moving',
      allowFlying,
      winner: mover,
      over: true,
      lastMove,
      lastMill: null,
    };
  }

  return {
    board,
    turn: nextPlayer,
    unplaced,
    phase: oppHasUnplaced ? 'placing' : 'moving',
    allowFlying,
    winner: null,
    over: false,
    lastMove,
    lastMill: null,
  };
}

export function applyMorrisAction(state: MorrisState, action: MorrisAction): MorrisState {
  if (state.over) return state;
  const player = state.turn;
  const opp: MorrisPlayer = player === 1 ? 2 : 1;

  if (action.type === 'place') {
    if (state.phase !== 'placing') return state;
    if (action.to < 0 || action.to >= 24 || state.board[action.to] !== 0) return state;
    const board = [...state.board];
    board[action.to] = player;
    const unplaced = { ...state.unplaced, [player]: state.unplaced[player] - 1 };
    const mill = getFormedMill(board, action.to, player);
    if (mill && getCapturableTargets(board, opp).length > 0) {
      return {
        board,
        turn: player,
        unplaced,
        phase: 'capture',
        allowFlying: state.allowFlying,
        winner: null,
        over: false,
        lastMove: { to: action.to },
        lastMill: mill,
      };
    }
    return finalizeTurn(board, player, unplaced, state.allowFlying, { to: action.to });
  }

  if (action.type === 'move') {
    if (state.phase !== 'moving') return state;
    if (state.board[action.from] !== player || state.board[action.to] !== 0) return state;
    const flying = canFly(state, player);
    if (!flying && !MORRIS_ADJACENCY[action.from].includes(action.to)) return state;

    const board = [...state.board];
    board[action.from] = 0;
    board[action.to] = player;
    const mill = getFormedMill(board, action.to, player);
    if (mill && getCapturableTargets(board, opp).length > 0) {
      return {
        board,
        turn: player,
        unplaced: { ...state.unplaced },
        phase: 'capture',
        allowFlying: state.allowFlying,
        winner: null,
        over: false,
        lastMove: { from: action.from, to: action.to },
        lastMill: mill,
      };
    }
    return finalizeTurn(board, player, { ...state.unplaced }, state.allowFlying, {
      from: action.from,
      to: action.to,
    });
  }

  if (action.type === 'capture') {
    if (state.phase !== 'capture') return state;
    const targets = getCapturableTargets(state.board, opp);
    if (!targets.includes(action.target)) return state;

    const board = [...state.board];
    board[action.target] = 0;
    const lastMove = state.lastMove
      ? { ...state.lastMove, captured: action.target }
      : { to: action.target, captured: action.target };
    return finalizeTurn(board, player, { ...state.unplaced }, state.allowFlying, lastMove);
  }

  return state;
}

function evaluateState(state: MorrisState, ai: MorrisPlayer): number {
  const opp: MorrisPlayer = ai === 1 ? 2 : 1;
  if (state.over) {
    if (state.winner === ai) return 100000;
    if (state.winner === opp) return -100000;
    return 0;
  }

  const { board, unplaced } = state;
  const counts = countPieces(board);
  const aiPieces = (ai === 1 ? counts.p1 : counts.p2) + unplaced[ai];
  const oppPieces = (opp === 1 ? counts.p1 : counts.p2) + unplaced[opp];

  let score = (aiPieces - oppPieces) * 140;

  let aiMills = 0;
  let oppMills = 0;
  let aiTwo = 0;
  let oppTwo = 0;

  for (const [a, b, c] of MORRIS_MILLS) {
    const va = board[a];
    const vb = board[b];
    const vc = board[c];
    const aiCnt = (va === ai ? 1 : 0) + (vb === ai ? 1 : 0) + (vc === ai ? 1 : 0);
    const oppCnt = (va === opp ? 1 : 0) + (vb === opp ? 1 : 0) + (vc === opp ? 1 : 0);
    if (aiCnt === 3) aiMills++;
    else if (oppCnt === 3) oppMills++;
    else if (aiCnt === 2 && oppCnt === 0) aiTwo++;
    else if (oppCnt === 2 && aiCnt === 0) oppTwo++;
  }

  score += (aiMills - oppMills) * 55;
  score += (aiTwo - oppTwo) * 28;

  // Positional value & mobility
  let aiMob = 0;
  let oppMob = 0;
  for (let i = 0; i < 24; i++) {
    if (board[i] === ai) {
      score += INTERSECTION_WEIGHT[i] * 3;
      for (const n of MORRIS_ADJACENCY[i]) {
        if (board[n] === 0) aiMob++;
      }
    } else if (board[i] === opp) {
      score -= INTERSECTION_WEIGHT[i] * 3;
      for (const n of MORRIS_ADJACENCY[i]) {
        if (board[n] === 0) oppMob++;
      }
    }
  }
  score += (aiMob - oppMob) * 7;

  // Bonus if currently holding a pending capture
  if (state.phase === 'capture') {
    score += state.turn === ai ? 110 : -110;
  }

  return score;
}

function orderActions(state: MorrisState, actions: MorrisAction[]): MorrisAction[] {
  const player = state.turn;
  const opp: MorrisPlayer = player === 1 ? 2 : 1;

  const quickScore = (a: MorrisAction): number => {
    if (a.type === 'capture') {
      // Prefer capturing pieces that threaten a mill or sit on 4-way intersections
      let s = INTERSECTION_WEIGHT[a.target] * 4;
      for (const m of POINT_TO_MILLS[a.target]) {
        const oppCnt =
          (state.board[m[0]] === opp ? 1 : 0) +
          (state.board[m[1]] === opp ? 1 : 0) +
          (state.board[m[2]] === opp ? 1 : 0);
        const emptyCnt =
          (state.board[m[0]] === 0 ? 1 : 0) +
          (state.board[m[1]] === 0 ? 1 : 0) +
          (state.board[m[2]] === 0 ? 1 : 0);
        if (oppCnt === 2 && emptyCnt === 1) s += 30;
      }
      return s;
    }

    const to = a.to;
    let s = INTERSECTION_WEIGHT[to];
    for (const m of POINT_TO_MILLS[to]) {
      const fromInMill = a.type === 'move' && (m[0] === a.from || m[1] === a.from || m[2] === a.from);
      const myCnt =
        (state.board[m[0]] === player ? 1 : 0) +
        (state.board[m[1]] === player ? 1 : 0) +
        (state.board[m[2]] === player ? 1 : 0) -
        (fromInMill ? 1 : 0);
      const oppCnt =
        (state.board[m[0]] === opp ? 1 : 0) +
        (state.board[m[1]] === opp ? 1 : 0) +
        (state.board[m[2]] === opp ? 1 : 0);
      if (myCnt === 2) s += 100; // forms a mill!
      if (oppCnt === 2) s += 45; // blocks opponent mill
    }
    return s;
  };

  return [...actions].sort((a, b) => quickScore(b) - quickScore(a));
}

function minimax(
  state: MorrisState,
  depth: number,
  alpha: number,
  beta: number,
  ai: MorrisPlayer,
): { action: MorrisAction | null; score: number } {
  if (depth <= 0 || state.over) {
    return { action: null, score: evaluateState(state, ai) };
  }

  const actions = orderActions(state, getAllLegalMoves(state));
  if (actions.length === 0) {
    return { action: null, score: evaluateState(state, ai) };
  }

  const maximizing = state.turn === ai;
  let bestAction = actions[0];
  let bestScore = maximizing ? -Infinity : Infinity;

  // Cap branching slightly during flying to keep UI responsive
  const limit = actions.length > 24 ? 18 : actions.length;

  for (let i = 0; i < limit; i++) {
    const action = actions[i];
    const next = applyMorrisAction(state, action);
    // Do not decrement depth for immediate capture sub-step
    const nextDepth = next.phase === 'capture' ? depth : depth - 1;
    const { score } = minimax(next, nextDepth, alpha, beta, ai);

    if (maximizing) {
      if (score > bestScore) {
        bestScore = score;
        bestAction = action;
      }
      alpha = Math.max(alpha, bestScore);
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestAction = action;
      }
      beta = Math.min(beta, bestScore);
    }
    if (alpha >= beta) break;
  }

  return { action: bestAction, score: bestScore };
}

export function chooseMorrisAI(
  state: MorrisState,
  difficulty: MorrisDifficulty,
  rng: () => number = Math.random,
): MorrisAction | null {
  const actions = getAllLegalMoves(state);
  if (actions.length === 0) return null;

  if (difficulty === 'easy') {
    if (rng() < 0.65) {
      return actions[Math.floor(rng() * actions.length)];
    }
    return orderActions(state, actions)[0];
  }

  const depth = difficulty === 'medium' ? 2 : 3;
  return minimax(state, depth, -Infinity, Infinity, state.turn).action ?? actions[0];
}
