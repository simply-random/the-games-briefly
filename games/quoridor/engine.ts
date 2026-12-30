export const BOARD_SIZE = 9;
export const WALL_GRID_SIZE = BOARD_SIZE - 1; // 8x8 intersections
export const INITIAL_WALLS = 10;

export type QuoridorPlayer = 0 | 1;
export type WallOrientation = 'H' | 'V';
export type QuoridorDifficulty = 'easy' | 'medium' | 'hard';

export interface Pos {
  r: number;
  c: number;
}

export interface Wall {
  r: number;
  c: number;
  orientation: WallOrientation;
  owner?: QuoridorPlayer;
}

export type QuoridorAction =
  | { type: 'move'; to: Pos }
  | { type: 'wall'; wall: Wall };

export interface QuoridorState {
  pawns: [Pos, Pos];
  walls: Wall[];
  wallsLeft: [number, number];
  turn: QuoridorPlayer;
  winner: QuoridorPlayer | null;
  over: boolean;
  moveCount: number;
  lastAction: QuoridorAction | null;
}

const DIRS: readonly [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function goalRowFor(player: QuoridorPlayer): number {
  return player === 0 ? 0 : BOARD_SIZE - 1;
}

export function createQuoridorState(): QuoridorState {
  return {
    pawns: [
      { r: BOARD_SIZE - 1, c: 4 },
      { r: 0, c: 4 },
    ],
    walls: [],
    wallsLeft: [INITIAL_WALLS, INITIAL_WALLS],
    turn: 0,
    winner: null,
    over: false,
    moveCount: 0,
    lastAction: null,
  };
}

export function inBoard(r: number, c: number): boolean {
  return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
}

export function isBlockedByWall(
  walls: readonly Wall[],
  r1: number,
  c1: number,
  r2: number,
  c2: number,
): boolean {
  const dr = Math.abs(r1 - r2);
  const dc = Math.abs(c1 - c2);
  if (dr + dc !== 1) return true;

  if (c1 === c2) {
    // Moving vertically between topR and topR + 1 at column c1
    const topR = Math.min(r1, r2);
    for (const w of walls) {
      if (w.orientation === 'H' && w.r === topR && (w.c === c1 || w.c + 1 === c1)) {
        return true;
      }
    }
    return false;
  }

  // Moving horizontally between leftC and leftC + 1 at row r1
  const leftC = Math.min(c1, c2);
  for (const w of walls) {
    if (w.orientation === 'V' && w.c === leftC && (w.r === r1 || w.r + 1 === r1)) {
      return true;
    }
  }
  return false;
}

export function shortestPathLength(
  walls: readonly Wall[],
  start: Pos,
  goalRow: number,
): number {
  if (start.r === goalRow) return 0;

  const visited = new Uint8Array(BOARD_SIZE * BOARD_SIZE);
  const queueR = new Int8Array(BOARD_SIZE * BOARD_SIZE);
  const queueC = new Int8Array(BOARD_SIZE * BOARD_SIZE);
  const dist = new Int16Array(BOARD_SIZE * BOARD_SIZE);

  let head = 0;
  let tail = 0;
  queueR[tail] = start.r;
  queueC[tail] = start.c;
  dist[tail] = 0;
  tail++;
  visited[start.r * BOARD_SIZE + start.c] = 1;

  while (head < tail) {
    const r = queueR[head];
    const c = queueC[head];
    const d = dist[head];
    head++;

    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBoard(nr, nc)) continue;
      const idx = nr * BOARD_SIZE + nc;
      if (visited[idx]) continue;
      if (isBlockedByWall(walls, r, c, nr, nc)) continue;
      if (nr === goalRow) return d + 1;
      visited[idx] = 1;
      queueR[tail] = nr;
      queueC[tail] = nc;
      dist[tail] = d + 1;
      tail++;
    }
  }

  return Infinity;
}

function getShortestPathCells(
  walls: readonly Wall[],
  start: Pos,
  goalRow: number,
): Pos[] {
  if (start.r === goalRow) return [start];
  const visited = new Uint8Array(BOARD_SIZE * BOARD_SIZE);
  const parent = new Int16Array(BOARD_SIZE * BOARD_SIZE).fill(-1);
  const queue: number[] = [];

  const startIdx = start.r * BOARD_SIZE + start.c;
  visited[startIdx] = 1;
  queue.push(startIdx);

  let foundIdx = -1;
  let head = 0;
  while (head < queue.length) {
    const idx = queue[head++];
    const r = Math.floor(idx / BOARD_SIZE);
    const c = idx % BOARD_SIZE;

    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBoard(nr, nc)) continue;
      const nIdx = nr * BOARD_SIZE + nc;
      if (visited[nIdx]) continue;
      if (isBlockedByWall(walls, r, c, nr, nc)) continue;
      visited[nIdx] = 1;
      parent[nIdx] = idx;
      if (nr === goalRow) {
        foundIdx = nIdx;
        break;
      }
      queue.push(nIdx);
    }
    if (foundIdx !== -1) break;
  }

  if (foundIdx === -1) return [];
  const path: Pos[] = [];
  let cur = foundIdx;
  while (cur !== -1) {
    path.push({ r: Math.floor(cur / BOARD_SIZE), c: cur % BOARD_SIZE });
    cur = parent[cur];
  }
  path.reverse();
  return path;
}

export function getLegalPawnMoves(
  state: QuoridorState,
  player: QuoridorPlayer = state.turn,
): Pos[] {
  if (state.over) return [];
  const me = state.pawns[player];
  const opp = state.pawns[player === 0 ? 1 : 0];
  const moves: Pos[] = [];

  for (const [dr, dc] of DIRS) {
    const nr = me.r + dr;
    const nc = me.c + dc;
    if (!inBoard(nr, nc)) continue;
    if (isBlockedByWall(state.walls, me.r, me.c, nr, nc)) continue;

    if (nr === opp.r && nc === opp.c) {
      // Face-to-face: attempt straight jump over opponent
      const jr = opp.r + dr;
      const jc = opp.c + dc;
      if (inBoard(jr, jc) && !isBlockedByWall(state.walls, opp.r, opp.c, jr, jc)) {
        moves.push({ r: jr, c: jc });
      } else {
        // Straight jump blocked or out of bounds -> diagonal side-steps around opponent
        const perp: [number, number][] = [
          [dc, dr],
          [-dc, -dr],
        ];
        for (const [pr, pc] of perp) {
          const sr = opp.r + pr;
          const sc = opp.c + pc;
          if (inBoard(sr, sc) && !isBlockedByWall(state.walls, opp.r, opp.c, sr, sc)) {
            moves.push({ r: sr, c: sc });
          }
        }
      }
    } else {
      moves.push({ r: nr, c: nc });
    }
  }

  return moves;
}

export function wallsOverlapOrCross(existing: readonly Wall[], candidate: Wall): boolean {
  for (const w of existing) {
    if (w.r === candidate.r && w.c === candidate.c) return true;
    if (
      candidate.orientation === 'H' &&
      w.orientation === 'H' &&
      w.r === candidate.r &&
      Math.abs(w.c - candidate.c) === 1
    ) {
      return true;
    }
    if (
      candidate.orientation === 'V' &&
      w.orientation === 'V' &&
      w.c === candidate.c &&
      Math.abs(w.r - candidate.r) === 1
    ) {
      return true;
    }
  }
  return false;
}

export function canPlaceWall(
  state: QuoridorState,
  wall: Wall,
  player: QuoridorPlayer = state.turn,
): boolean {
  if (state.over) return false;
  if (state.wallsLeft[player] <= 0) return false;
  if (wall.r < 0 || wall.r >= WALL_GRID_SIZE || wall.c < 0 || wall.c >= WALL_GRID_SIZE) {
    return false;
  }
  if (wallsOverlapOrCross(state.walls, wall)) return false;

  const nextWalls = [...state.walls, wall];
  const p0Dist = shortestPathLength(nextWalls, state.pawns[0], goalRowFor(0));
  if (!Number.isFinite(p0Dist)) return false;
  const p1Dist = shortestPathLength(nextWalls, state.pawns[1], goalRowFor(1));
  if (!Number.isFinite(p1Dist)) return false;

  return true;
}

export function getLegalWalls(
  state: QuoridorState,
  player: QuoridorPlayer = state.turn,
): Wall[] {
  if (state.over || state.wallsLeft[player] <= 0) return [];
  const legal: Wall[] = [];
  for (let r = 0; r < WALL_GRID_SIZE; r++) {
    for (let c = 0; c < WALL_GRID_SIZE; c++) {
      for (const orientation of ['H', 'V'] as const) {
        const wall: Wall = { r, c, orientation, owner: player };
        if (canPlaceWall(state, wall, player)) {
          legal.push(wall);
        }
      }
    }
  }
  return legal;
}

export function applyQuoridorAction(
  state: QuoridorState,
  action: QuoridorAction,
): QuoridorState {
  if (state.over) return state;
  const player = state.turn;
  const nextTurn: QuoridorPlayer = player === 0 ? 1 : 0;

  if (action.type === 'move') {
    const legal = getLegalPawnMoves(state, player);
    const valid = legal.some((m) => m.r === action.to.r && m.c === action.to.c);
    if (!valid) return state;

    const nextPawns: [Pos, Pos] = [
      player === 0 ? { ...action.to } : { ...state.pawns[0] },
      player === 1 ? { ...action.to } : { ...state.pawns[1] },
    ];
    const won = action.to.r === goalRowFor(player);

    return {
      ...state,
      pawns: nextPawns,
      turn: won ? player : nextTurn,
      winner: won ? player : null,
      over: won,
      moveCount: state.moveCount + 1,
      lastAction: action,
    };
  }

  const wallWithOwner: Wall = { ...action.wall, owner: player };
  if (!canPlaceWall(state, wallWithOwner, player)) return state;

  const nextWallsLeft: [number, number] = [
    state.wallsLeft[0] - (player === 0 ? 1 : 0),
    state.wallsLeft[1] - (player === 1 ? 1 : 0),
  ];

  return {
    ...state,
    walls: [...state.walls, wallWithOwner],
    wallsLeft: nextWallsLeft,
    turn: nextTurn,
    moveCount: state.moveCount + 1,
    lastAction: { type: 'wall', wall: wallWithOwner },
  };
}

function evaluateState(state: QuoridorState, aiPlayer: QuoridorPlayer): number {
  const opp: QuoridorPlayer = aiPlayer === 0 ? 1 : 0;
  if (state.winner === aiPlayer) return 1000;
  if (state.winner === opp) return -1000;
  const myDist = shortestPathLength(state.walls, state.pawns[aiPlayer], goalRowFor(aiPlayer));
  const oppDist = shortestPathLength(state.walls, state.pawns[opp], goalRowFor(opp));
  const wallAdvantage = (state.wallsLeft[aiPlayer] - state.wallsLeft[opp]) * 0.22;
  return (oppDist - myDist) * 2.5 + wallAdvantage;
}

function getCandidateWallsForAI(state: QuoridorState, aiPlayer: QuoridorPlayer): Wall[] {
  if (state.wallsLeft[aiPlayer] <= 0) return [];
  const opp: QuoridorPlayer = aiPlayer === 0 ? 1 : 0;
  const oppPath = getShortestPathCells(state.walls, state.pawns[opp], goalRowFor(opp));

  const seen = new Set<string>();
  const candidates: Wall[] = [];

  const tryAdd = (r: number, c: number, orientation: WallOrientation) => {
    if (r < 0 || r >= WALL_GRID_SIZE || c < 0 || c >= WALL_GRID_SIZE) return;
    const key = `${r},${c},${orientation}`;
    if (seen.has(key)) return;
    seen.add(key);
    const wall: Wall = { r, c, orientation, owner: aiPlayer };
    if (canPlaceWall(state, wall, aiPlayer)) {
      candidates.push(wall);
    }
  };

  // Focus on walls touching the first 6 steps of the opponent's shortest path
  const slice = oppPath.slice(0, 6);
  for (const cell of slice) {
    for (let dr = -1; dr <= 0; dr++) {
      for (let dc = -1; dc <= 0; dc++) {
        tryAdd(cell.r + dr, cell.c + dc, 'H');
        tryAdd(cell.r + dr, cell.c + dc, 'V');
      }
    }
  }

  return candidates;
}

export function chooseQuoridorAI(
  state: QuoridorState,
  difficulty: QuoridorDifficulty,
  rng: () => number = Math.random,
): QuoridorAction | null {
  if (state.over) return null;
  const aiPlayer = state.turn;
  const opp: QuoridorPlayer = aiPlayer === 0 ? 1 : 0;

  const pawnMoves = getLegalPawnMoves(state, aiPlayer);
  if (pawnMoves.length === 0) return null;

  // Always take an immediate winning move
  const winMove = pawnMoves.find((m) => m.r === goalRowFor(aiPlayer));
  if (winMove) return { type: 'move', to: winMove };

  if (difficulty === 'easy') {
    const oppDist = shortestPathLength(state.walls, state.pawns[opp], goalRowFor(opp));
    if (state.wallsLeft[aiPlayer] > 0 && oppDist <= 4 && rng() < 0.3) {
      const walls = getCandidateWallsForAI(state, aiPlayer);
      if (walls.length > 0) {
        return { type: 'wall', wall: walls[Math.floor(rng() * walls.length)] };
      }
    }
    // Mostly move along shortest path
    const scored = pawnMoves.map((m) => ({
      action: { type: 'move', to: m } as QuoridorAction,
      score: -shortestPathLength(state.walls, m, goalRowFor(aiPlayer)) + rng() * 0.8,
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored[0].action;
  }

  const actions: QuoridorAction[] = pawnMoves.map((to) => ({ type: 'move', to }));
  const wallCandidates = getCandidateWallsForAI(state, aiPlayer);
  for (const wall of wallCandidates) {
    actions.push({ type: 'wall', wall });
  }

  let bestScore = -Infinity;
  let bestActions: QuoridorAction[] = [];

  for (const action of actions) {
    const next = applyQuoridorAction(state, action);
    let score: number;

    if (difficulty === 'hard') {
      // 1-ply opponent best pawn response lookahead
      const oppMoves = getLegalPawnMoves(next, opp);
      if (oppMoves.length === 0) {
        score = evaluateState(next, aiPlayer);
      } else {
        let worstForAi = Infinity;
        for (const om of oppMoves) {
          const afterOpp = applyQuoridorAction(next, { type: 'move', to: om });
          const val = evaluateState(afterOpp, aiPlayer);
          if (val < worstForAi) worstForAi = val;
        }
        score = worstForAi;
      }
    } else {
      // Medium: greedy evaluation with slight tie-breaking noise
      score = evaluateState(next, aiPlayer) + rng() * 0.35;
    }

    if (score > bestScore) {
      bestScore = score;
      bestActions = [action];
    } else if (Math.abs(score - bestScore) < 1e-6) {
      bestActions.push(action);
    }
  }

  return bestActions[Math.floor(rng() * bestActions.length)] ?? actions[0];
}
