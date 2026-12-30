export type HexSize = 7 | 9 | 11;
export type HexCell = 0 | 1 | 2; // 0 empty, 1 Orange (Top–Bottom), 2 Blue (Left–Right)
export type HexDifficulty = 'easy' | 'medium' | 'hard';

export type HexHistoryEntry = { type: 'move'; r: number; c: number } | { type: 'swap' };

export interface HexState {
  size: HexSize;
  board: HexCell[][];
  turn: 1 | 2;
  winner: 0 | 1 | 2;
  winPath: Array<[number, number]>;
  over: boolean;
  lastMove: [number, number] | null;
  moveCount: number;
  swapped: boolean;
  pieRule: boolean;
  history: HexHistoryEntry[];
}

const HEX_DIRS: Array<[number, number]> = [
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
];

// Bridge templates: [targetDr, targetDc, shared1Dr, shared1Dc, shared2Dr, shared2Dc]
const BRIDGES: Array<[number, number, number, number, number, number]> = [
  [-1, 2, -1, 1, 0, 1],
  [1, 1, 0, 1, 1, 0],
  [2, -1, 1, 0, 1, -1],
  [1, -2, 1, -1, 0, -1],
  [-1, -1, 0, -1, -1, 0],
  [-2, 1, -1, 0, -1, 1],
];

export function createHexState(size: HexSize = 9, pieRule = true): HexState {
  return {
    size,
    board: Array.from({ length: size }, () => Array<HexCell>(size).fill(0)),
    turn: 1,
    winner: 0,
    winPath: [],
    over: false,
    lastMove: null,
    moveCount: 0,
    swapped: false,
    pieRule,
    history: [],
  };
}

export function getHexNeighbors(size: number, r: number, c: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const [dr, dc] of HEX_DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
      out.push([nr, nc]);
    }
  }
  return out;
}

export function findHexWinPath(board: HexCell[][], player: 1 | 2): Array<[number, number]> {
  const size = board.length;
  const total = size * size;
  const visited = new Uint8Array(total);
  const parent = new Int16Array(total).fill(-1);
  const queue: number[] = [];

  for (let i = 0; i < size; i++) {
    const r = player === 1 ? 0 : i;
    const c = player === 1 ? i : 0;
    if (board[r][c] === player) {
      const idx = r * size + c;
      visited[idx] = 1;
      queue.push(idx);
    }
  }

  let head = 0;
  let endIdx = -1;
  while (head < queue.length) {
    const cur = queue[head++];
    const r = Math.floor(cur / size);
    const c = cur % size;
    if ((player === 1 && r === size - 1) || (player === 2 && c === size - 1)) {
      endIdx = cur;
      break;
    }
    for (const [dr, dc] of HEX_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      if (board[nr][nc] !== player) continue;
      const nIdx = nr * size + nc;
      if (visited[nIdx]) continue;
      visited[nIdx] = 1;
      parent[nIdx] = cur;
      queue.push(nIdx);
    }
  }

  if (endIdx === -1) return [];

  const path: Array<[number, number]> = [];
  let cur = endIdx;
  while (cur !== -1) {
    path.push([Math.floor(cur / size), cur % size]);
    cur = parent[cur];
  }
  path.reverse();
  return path;
}

export function canSwapPie(state: HexState): boolean {
  return (
    state.pieRule &&
    !state.over &&
    !state.swapped &&
    state.moveCount === 1 &&
    state.turn === 2 &&
    state.lastMove !== null
  );
}

export function applyHexSwap(state: HexState): HexState {
  if (!canSwapPie(state) || !state.lastMove) return state;
  const [r, c] = state.lastMove;
  const board = state.board.map((row) => [...row]);
  board[r][c] = 0;
  // Transpose (r, c) -> (c, r) and flip color to Player 2 (mathematically equivalent to swapping sides)
  board[c][r] = 2;

  return {
    ...state,
    board,
    turn: 1,
    swapped: true,
    lastMove: [c, r],
    history: [...state.history, { type: 'swap' }],
  };
}

export function applyHexMove(state: HexState, r: number, c: number): HexState {
  if (state.over) return state;
  if (r < 0 || r >= state.size || c < 0 || c >= state.size) return state;
  if (state.board[r][c] !== 0) return state;

  const board = state.board.map((row) => [...row]);
  board[r][c] = state.turn;
  const moveCount = state.moveCount + 1;
  const history: HexHistoryEntry[] = [...state.history, { type: 'move', r, c }];

  const winPath = findHexWinPath(board, state.turn);
  if (winPath.length > 0) {
    return {
      ...state,
      board,
      winner: state.turn,
      winPath,
      over: true,
      lastMove: [r, c],
      moveCount,
      history,
    };
  }

  return {
    ...state,
    board,
    turn: state.turn === 1 ? 2 : 1,
    winner: 0,
    winPath: [],
    over: false,
    lastMove: [r, c],
    moveCount,
    history,
  };
}

export function undoHexMove(state: HexState, steps = 1): HexState {
  if (state.history.length === 0 || steps <= 0) return state;
  const keep = state.history.slice(0, Math.max(0, state.history.length - steps));
  let cur = createHexState(state.size, state.pieRule);
  for (const entry of keep) {
    if (entry.type === 'swap') {
      cur = applyHexSwap(cur);
    } else {
      cur = applyHexMove(cur, entry.r, entry.c);
    }
  }
  return cur;
}

const INF = 9999;

/**
 * 0-1 BFS distance array from one edge of the board for `player`.
 * `fromEnd = false`: from start edge (row 0 for P1, col 0 for P2).
 * `fromEnd = true`: from end edge (row N-1 for P1, col N-1 for P2).
 */
function bfsEdgeDistances(board: HexCell[][], player: 1 | 2, fromEnd: boolean): Int16Array {
  const size = board.length;
  const total = size * size;
  const dist = new Int16Array(total).fill(INF);
  // Circular deque of size 2 * total + 4
  const cap = total * 2 + 4;
  const deque = new Int16Array(cap);
  let head = total;
  let tail = total;

  const pushFront = (v: number) => {
    deque[--head] = v;
  };
  const pushBack = (v: number) => {
    deque[tail++] = v;
  };

  for (let i = 0; i < size; i++) {
    const r = player === 1 ? (fromEnd ? size - 1 : 0) : i;
    const c = player === 1 ? i : fromEnd ? size - 1 : 0;
    const cell = board[r][c];
    if (cell === player) {
      const idx = r * size + c;
      dist[idx] = 0;
      pushFront(idx);
    } else if (cell === 0) {
      const idx = r * size + c;
      dist[idx] = 1;
      pushBack(idx);
    }
  }

  while (head < tail) {
    const cur = deque[head++];
    const d = dist[cur];
    const r = Math.floor(cur / size);
    const c = cur % size;

    for (const [dr, dc] of HEX_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const cell = board[nr][nc];
      if (cell !== 0 && cell !== player) continue;
      const w = cell === player ? 0 : 1;
      const nd = d + w;
      const nIdx = nr * size + nc;
      if (nd < dist[nIdx]) {
        dist[nIdx] = nd;
        if (w === 0) pushFront(nIdx);
        else pushBack(nIdx);
      }
    }
  }

  return dist;
}

export function shortestConnectionDistance(board: HexCell[][], player: 1 | 2): number {
  const size = board.length;
  const dist = bfsEdgeDistances(board, player, false);
  let best = INF;
  for (let i = 0; i < size; i++) {
    const r = player === 1 ? size - 1 : i;
    const c = player === 1 ? i : size - 1;
    const d = dist[r * size + c];
    if (d < best) best = d;
  }
  return best;
}

function bridgeScoreForCell(board: HexCell[][], r: number, c: number, player: 1 | 2): number {
  const size = board.length;
  const opp: 1 | 2 = player === 1 ? 2 : 1;
  let bonus = 0;

  // Bonus for forming a new bridge with an existing friendly stone
  for (const [tdr, tdc, s1r, s1c, s2r, s2c] of BRIDGES) {
    const tr = r + tdr;
    const tc = c + tdc;
    if (tr < 0 || tr >= size || tc < 0 || tc >= size) continue;
    if (board[tr][tc] !== player) continue;
    const r1 = r + s1r;
    const c1 = c + s1c;
    const r2 = r + s2r;
    const c2 = c + s2c;
    if (
      r1 >= 0 &&
      r1 < size &&
      c1 >= 0 &&
      c1 < size &&
      r2 >= 0 &&
      r2 < size &&
      c2 >= 0 &&
      c2 < size &&
      board[r1][c1] === 0 &&
      board[r2][c2] === 0
    ) {
      bonus += 0.35;
    }
  }

  // Urgent bonus for saving our bridge when opponent occupies the twin carrier
  for (const [dr, dc] of HEX_DIRS) {
    const sr = r + dr;
    const sc = c + dc;
    if (sr < 0 || sr >= size || sc < 0 || sc >= size) continue;
    if (board[sr][sc] !== opp) continue;
    // Check if (r,c) and (sr,sc) share two friendly neighbors of `player`
    let friendlyShared = 0;
    for (const [dr2, dc2] of HEX_DIRS) {
      const nr = r + dr2;
      const nc = c + dc2;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      if (board[nr][nc] !== player) continue;
      const ddr = nr - sr;
      const ddc = nc - sc;
      if (HEX_DIRS.some(([a, b]) => a === ddr && b === ddc)) {
        friendlyShared++;
      }
    }
    if (friendlyShared >= 2) {
      bonus += 2.2;
    }
  }

  return bonus;
}

function evaluateHexBoard(board: HexCell[][], ai: 1 | 2): number {
  const opp: 1 | 2 = ai === 1 ? 2 : 1;
  const aiDist = shortestConnectionDistance(board, ai);
  if (aiDist === 0) return 10_000;
  const oppDist = shortestConnectionDistance(board, opp);
  if (oppDist === 0) return -10_000;
  return (oppDist - aiDist) * 12;
}

function getScoredHexCandidates(
  board: HexCell[][],
  player: 1 | 2,
  rng: () => number,
): Array<{ r: number; c: number; score: number }> {
  const size = board.length;
  const opp: 1 | 2 = player === 1 ? 2 : 1;
  const pStart = bfsEdgeDistances(board, player, false);
  const pEnd = bfsEdgeDistances(board, player, true);
  const oStart = bfsEdgeDistances(board, opp, false);
  const oEnd = bfsEdgeDistances(board, opp, true);

  let minP = INF;
  let minO = INF;
  for (let i = 0; i < size * size; i++) {
    const r = Math.floor(i / size);
    const c = i % size;
    if (board[r][c] !== 0) continue;
    const lp = pStart[i] + pEnd[i] - 1;
    const lo = oStart[i] + oEnd[i] - 1;
    if (lp < minP) minP = lp;
    if (lo < minO) minO = lo;
  }

  const center = (size - 1) / 2;
  const list: Array<{ r: number; c: number; score: number }> = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] !== 0) continue;
      const idx = r * size + c;
      const lp = pStart[idx] + pEnd[idx] - 1;
      const lo = oStart[idx] + oEnd[idx] - 1;

      const pCrit = lp === minP ? 6 : lp === minP + 1 ? 2.5 : 0;
      const oCrit = lo === minO ? 6.2 : lo === minO + 1 ? 2.5 : 0;
      const bridge = bridgeScoreForCell(board, r, c, player);
      const centerBias = (size - (Math.abs(r - center) + Math.abs(c - center))) * 0.12;
      const score = pCrit + oCrit + bridge * 2 + centerBias + rng() * 0.08;
      list.push({ r, c, score });
    }
  }

  list.sort((a, b) => b.score - a.score);
  return list;
}

export function shouldHexAISwap(
  board: HexCell[][],
  difficulty: HexDifficulty,
  rng: () => number = Math.random,
): boolean {
  if (difficulty === 'easy') return false;
  const size = board.length;
  let openR = -1;
  let openC = -1;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 1) {
        openR = r;
        openC = c;
      }
    }
  }
  if (openR === -1) return false;
  const center = (size - 1) / 2;
  const dist = Math.max(Math.abs(openR - center), Math.abs(openC - center));
  const threshold = Math.max(1, Math.floor(size / 4));
  if (dist <= threshold) {
    return difficulty === 'hard' ? true : rng() < 0.7;
  }
  return false;
}

export function chooseHexAI(
  board: HexCell[][],
  ai: 1 | 2,
  difficulty: HexDifficulty,
  rng: () => number = Math.random,
): [number, number] | null {
  const size = board.length;
  const candidates = getScoredHexCandidates(board, ai, rng);
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return [candidates[0].r, candidates[0].c];

  // Empty board: play near center
  if (candidates.length === size * size) {
    const center = Math.floor(size / 2);
    return [center, center];
  }

  const opp: 1 | 2 = ai === 1 ? 2 : 1;
  const scratch = board.map((row) => [...row]);

  // Immediate 1-move win check
  for (const cand of candidates.slice(0, 16)) {
    scratch[cand.r][cand.c] = ai;
    const won = shortestConnectionDistance(scratch, ai) === 0;
    scratch[cand.r][cand.c] = 0;
    if (won) return [cand.r, cand.c];
  }

  if (difficulty === 'easy') {
    const pool = candidates.slice(0, Math.min(10, candidates.length));
    const pick = pool[Math.floor(rng() * pool.length)];
    return [pick.r, pick.c];
  }

  // Immediate 1-move loss block check
  for (const cand of candidates.slice(0, 16)) {
    scratch[cand.r][cand.c] = opp;
    const oppWon = shortestConnectionDistance(scratch, opp) === 0;
    scratch[cand.r][cand.c] = 0;
    if (oppWon) return [cand.r, cand.c];
  }

  if (difficulty === 'medium') {
    let bestMove: [number, number] = [candidates[0].r, candidates[0].c];
    let bestScore = -Infinity;
    for (const cand of candidates.slice(0, 16)) {
      scratch[cand.r][cand.c] = ai;
      const val =
        evaluateHexBoard(scratch, ai) +
        bridgeScoreForCell(board, cand.r, cand.c, ai) * 5 +
        cand.score * 0.4;
      scratch[cand.r][cand.c] = 0;
      if (val > bestScore) {
        bestScore = val;
        bestMove = [cand.r, cand.c];
      }
    }
    return bestMove;
  }

  // Hard: 2-ply minimax over pruned top candidates
  const topAi = candidates.slice(0, Math.min(10, candidates.length));
  let bestMove: [number, number] = [topAi[0].r, topAi[0].c];
  let bestVal = -Infinity;

  for (const cand of topAi) {
    scratch[cand.r][cand.c] = ai;
    const oppCands = getScoredHexCandidates(scratch, opp, rng).slice(0, 8);
    let worstReply = Infinity;

    if (oppCands.length === 0) {
      worstReply = evaluateHexBoard(scratch, ai);
    } else {
      for (const reply of oppCands) {
        scratch[reply.r][reply.c] = opp;
        const val = evaluateHexBoard(scratch, ai);
        scratch[reply.r][reply.c] = 0;
        if (val < worstReply) worstReply = val;
        if (worstReply <= bestVal) break; // alpha-beta cutoff
      }
    }

    const totalVal =
      worstReply + bridgeScoreForCell(board, cand.r, cand.c, ai) * 4 + cand.score * 0.25;
    scratch[cand.r][cand.c] = 0;

    if (totalVal > bestVal) {
      bestVal = totalVal;
      bestMove = [cand.r, cand.c];
    }
  }

  return bestMove;
}
