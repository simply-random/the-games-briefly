export type TaflSize = 7 | 9;
export type TaflSide = 'attackers' | 'defenders';
/** 0 = empty, 1 = Attacker, 2 = Defender, 3 = King */
export type TaflPiece = 0 | 1 | 2 | 3;
export type TaflDifficulty = 'easy' | 'medium' | 'hard';

export interface TaflMove {
  from: [number, number];
  to: [number, number];
}

export interface TaflState {
  size: TaflSize;
  board: TaflPiece[][];
  turn: TaflSide;
  over: boolean;
  winner: TaflSide | null;
  lastMove: TaflMove | null;
  capturedCount: { attackers: number; defenders: number };
}

const ORTHO: ReadonlyArray<[number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function isCorner(size: TaflSize, r: number, c: number): boolean {
  const last = size - 1;
  return (r === 0 || r === last) && (c === 0 || c === last);
}

export function isThrone(size: TaflSize, r: number, c: number): boolean {
  const mid = (size - 1) >> 1;
  return r === mid && c === mid;
}

export function isRestricted(size: TaflSize, r: number, c: number): boolean {
  return isCorner(size, r, c) || isThrone(size, r, c);
}

export function pieceSide(piece: TaflPiece): TaflSide | null {
  if (piece === 1) return 'attackers';
  if (piece === 2 || piece === 3) return 'defenders';
  return null;
}

export function createHnefataflState(size: TaflSize = 7): TaflState {
  const board: TaflPiece[][] = Array.from({ length: size }, () => Array<TaflPiece>(size).fill(0));
  const mid = (size - 1) >> 1;

  board[mid][mid] = 3; // King

  if (size === 7) {
    // 7x7 Brandubh: 4 Defenders + King vs 8 Attackers
    const defenders: Array<[number, number]> = [
      [mid - 1, mid],
      [mid + 1, mid],
      [mid, mid - 1],
      [mid, mid + 1],
    ];
    for (const [r, c] of defenders) board[r][c] = 2;

    const attackers: Array<[number, number]> = [
      [0, mid], [1, mid],
      [6, mid], [5, mid],
      [mid, 0], [mid, 1],
      [mid, 6], [mid, 5],
    ];
    for (const [r, c] of attackers) board[r][c] = 1;
  } else {
    // 9x9 Tablut: 8 Defenders + King vs 16 Attackers
    const defenders: Array<[number, number]> = [
      [mid - 2, mid], [mid - 1, mid],
      [mid + 1, mid], [mid + 2, mid],
      [mid, mid - 2], [mid, mid - 1],
      [mid, mid + 1], [mid, mid + 2],
    ];
    for (const [r, c] of defenders) board[r][c] = 2;

    const attackers: Array<[number, number]> = [
      [0, 3], [0, 4], [0, 5], [1, 4],
      [8, 3], [8, 4], [8, 5], [7, 4],
      [3, 0], [4, 0], [5, 0], [4, 1],
      [3, 8], [4, 8], [5, 8], [4, 7],
    ];
    for (const [r, c] of attackers) board[r][c] = 1;
  }

  return {
    size,
    board,
    turn: 'attackers',
    over: false,
    winner: null,
    lastMove: null,
    capturedCount: { attackers: 0, defenders: 0 },
  };
}

export function findKing(board: ReadonlyArray<ReadonlyArray<TaflPiece>>): [number, number] | null {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      if (board[r][c] === 3) return [r, c];
    }
  }
  return null;
}

export function countTaflPieces(board: ReadonlyArray<ReadonlyArray<TaflPiece>>): {
  attackers: number;
  defenders: number;
} {
  let attackers = 0;
  let defenders = 0;
  for (const row of board) {
    for (const p of row) {
      if (p === 1) attackers++;
      else if (p === 2 || p === 3) defenders++;
    }
  }
  return { attackers, defenders };
}

export function getValidMovesFrom(
  board: ReadonlyArray<ReadonlyArray<TaflPiece>>,
  size: TaflSize,
  r: number,
  c: number,
): Array<[number, number]> {
  const piece = board[r]?.[c] ?? 0;
  if (piece === 0) return [];
  const isKing = piece === 3;
  const dests: Array<[number, number]> = [];

  for (const [dr, dc] of ORTHO) {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === 0) {
      // Only King may land on restricted squares (corners & throne),
      // though any piece may pass through the empty throne.
      if (isKing || !isRestricted(size, nr, nc)) {
        dests.push([nr, nc]);
      }
      nr += dr;
      nc += dc;
    }
  }
  return dests;
}

export function getAllLegalMoves(
  board: ReadonlyArray<ReadonlyArray<TaflPiece>>,
  size: TaflSize,
  side: TaflSide,
): TaflMove[] {
  const moves: TaflMove[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (pieceSide(board[r][c]) !== side) continue;
      for (const to of getValidMovesFrom(board, size, r, c)) {
        moves.push({ from: [r, c], to });
      }
    }
  }
  return moves;
}

function isHostileTo(
  board: ReadonlyArray<ReadonlyArray<TaflPiece>>,
  size: TaflSize,
  r: number,
  c: number,
  victimSide: TaflSide,
): boolean {
  if (r < 0 || r >= size || c < 0 || c >= size) return false;
  const cell = board[r][c];
  if (victimSide === 'attackers') {
    if (cell === 2 || cell === 3) return true;
    return isCorner(size, r, c) || (isThrone(size, r, c) && cell === 0);
  } else {
    if (cell === 1) return true;
    return isCorner(size, r, c) || (isThrone(size, r, c) && cell === 0);
  }
}

export function isKingCaptured(
  board: ReadonlyArray<ReadonlyArray<TaflPiece>>,
  size: TaflSize,
): boolean {
  const king = findKing(board);
  if (!king) return true;
  const [kr, kc] = king;

  let hostileSides = 0;
  for (const [dr, dc] of ORTHO) {
    const nr = kr + dr;
    const nc = kc + dc;
    if (nr < 0 || nr >= size || nc < 0 || nc >= size) {
      // Board edge alone does not act as an attacker
      return false;
    }
    const cell = board[nr][nc];
    const isHostileSpecial = isThrone(size, nr, nc) || isCorner(size, nr, nc);
    if (cell === 1 || isHostileSpecial) {
      hostileSides++;
    } else {
      return false;
    }
  }
  return hostileSides === 4;
}

export function applyHnefataflMove(state: TaflState, move: TaflMove): TaflState {
  if (state.over) return state;
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  const piece = state.board[fr]?.[fc] ?? 0;
  if (pieceSide(piece) !== state.turn) return state;

  const valid = getValidMovesFrom(state.board, state.size, fr, fc);
  if (!valid.some(([r, c]) => r === tr && c === tc)) return state;

  const board = state.board.map((row) => [...row]);
  board[fr][fc] = 0;
  board[tr][tc] = piece;

  const enemySide: TaflSide = state.turn === 'attackers' ? 'defenders' : 'attackers';
  const capturedCount = { ...state.capturedCount };

  // Custodial capture of regular enemy pieces adjacent to (tr, tc)
  for (const [dr, dc] of ORTHO) {
    const nr = tr + dr;
    const nc = tc + dc;
    if (nr < 0 || nr >= state.size || nc < 0 || nc >= state.size) continue;
    const adj = board[nr][nc];
    // King is never captured by a 2-sided sandwich
    if (adj === 0 || adj === 3) continue;
    if (pieceSide(adj) !== enemySide) continue;

    const br = nr + dr;
    const bc = nc + dc;
    if (isHostileTo(board, state.size, br, bc, enemySide)) {
      board[nr][nc] = 0;
      capturedCount[enemySide] += 1;
    }
  }

  // Check Defender win: King reached a corner refuge
  if (piece === 3 && isCorner(state.size, tr, tc)) {
    return {
      ...state,
      board,
      turn: enemySide,
      over: true,
      winner: 'defenders',
      lastMove: move,
      capturedCount,
    };
  }

  // Check Attacker win: King captured
  if (state.turn === 'attackers' && isKingCaptured(board, state.size)) {
    const king = findKing(board);
    if (king) board[king[0]][king[1]] = 0;
    return {
      ...state,
      board,
      turn: enemySide,
      over: true,
      winner: 'attackers',
      lastMove: move,
      capturedCount,
    };
  }

  // Check if next player has any legal moves
  const nextMoves = getAllLegalMoves(board, state.size, enemySide);
  if (nextMoves.length === 0) {
    return {
      ...state,
      board,
      turn: enemySide,
      over: true,
      winner: state.turn,
      lastMove: move,
      capturedCount,
    };
  }

  return {
    ...state,
    board,
    turn: enemySide,
    over: false,
    winner: null,
    lastMove: move,
    capturedCount,
  };
}

function countOpenKingEscapeLanes(board: ReadonlyArray<ReadonlyArray<TaflPiece>>, size: TaflSize, kr: number, kc: number): number {
  const last = size - 1;
  let open = 0;

  // If king is on an outer edge, check clear horizontal/vertical path to a corner
  if (kr === 0 || kr === last) {
    let clearLeft = true;
    for (let c = kc - 1; c >= 0; c--) {
      if (board[kr][c] !== 0) {
        clearLeft = false;
        break;
      }
    }
    if (clearLeft) open++;

    let clearRight = true;
    for (let c = kc + 1; c <= last; c++) {
      if (board[kr][c] !== 0) {
        clearRight = false;
        break;
      }
    }
    if (clearRight) open++;
  }

  if (kc === 0 || kc === last) {
    let clearUp = true;
    for (let r = kr - 1; r >= 0; r--) {
      if (board[r][kc] !== 0) {
        clearUp = false;
        break;
      }
    }
    if (clearUp) open++;

    let clearDown = true;
    for (let r = kr + 1; r <= last; r++) {
      if (board[r][kc] !== 0) {
        clearDown = false;
        break;
      }
    }
    if (clearDown) open++;
  }

  return open;
}

function evaluateTafl(state: TaflState, aiSide: TaflSide): number {
  if (state.over) {
    if (state.winner === aiSide) return 100000;
    if (state.winner !== null) return -100000;
    return 0;
  }

  const { board, size } = state;
  const last = size - 1;
  const counts = countTaflPieces(board);
  const king = findKing(board);

  // Score from Defenders' perspective first, then flip if AI is Attackers
  let defScore = counts.defenders * 95 - counts.attackers * 55;

  if (king) {
    const [kr, kc] = king;
    // Distance to nearest corner
    const distCorner = Math.min(
      kr + kc,
      kr + (last - kc),
      (last - kr) + kc,
      (last - kr) + (last - kc),
    );
    defScore += (size * 2 - distCorner) * 14;

    // Immediate escape threats
    const openLanes = countOpenKingEscapeLanes(board, size, kr, kc);
    defScore += openLanes * 220;

    // King mobility
    const kingMoves = getValidMovesFrom(board, size, kr, kc).length;
    defScore += kingMoves * 10;

    // Danger: attackers adjacent to King
    let adjHostile = 0;
    for (const [dr, dc] of ORTHO) {
      const nr = kr + dr;
      const nc = kc + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        if (board[nr][nc] === 1 || isThrone(size, nr, nc)) adjHostile++;
      }
    }
    defScore -= adjHostile * adjHostile * 45;
  }

  return aiSide === 'defenders' ? defScore : -defScore;
}

function quickMoveScore(state: TaflState, move: TaflMove): number {
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  const piece = state.board[fr][fc];
  let s = 0;

  if (piece === 3) {
    if (isCorner(state.size, tr, tc)) return 10000;
    const last = state.size - 1;
    if (tr === 0 || tr === last || tc === 0 || tc === last) s += 80;
  }

  // Bonus for moving adjacent to an enemy piece (potential capture or king surround)
  const enemySide: TaflSide = state.turn === 'attackers' ? 'defenders' : 'attackers';
  for (const [dr, dc] of ORTHO) {
    const nr = tr + dr;
    const nc = tc + dc;
    if (nr >= 0 && nr < state.size && nc >= 0 && nc < state.size) {
      const adj = state.board[nr][nc];
      if (adj === 3 && state.turn === 'attackers') s += 70;
      else if (pieceSide(adj) === enemySide) s += 30;
    }
  }
  return s;
}

function alphaBeta(
  state: TaflState,
  depth: number,
  alpha: number,
  beta: number,
  aiSide: TaflSide,
): { move: TaflMove | null; score: number } {
  if (depth <= 0 || state.over) {
    return { move: null, score: evaluateTafl(state, aiSide) };
  }

  const rawMoves = getAllLegalMoves(state.board, state.size, state.turn);
  if (rawMoves.length === 0) {
    return { move: null, score: evaluateTafl(state, aiSide) };
  }

  const ordered = rawMoves.sort((a, b) => quickMoveScore(state, b) - quickMoveScore(state, a));
  const cap = state.size === 9 ? 22 : 28;
  const limit = Math.min(ordered.length, cap);

  const maximizing = state.turn === aiSide;
  let bestMove = ordered[0];
  let bestScore = maximizing ? -Infinity : Infinity;

  for (let i = 0; i < limit; i++) {
    const move = ordered[i];
    const next = applyHnefataflMove(state, move);
    const { score } = alphaBeta(next, depth - 1, alpha, beta, aiSide);

    if (maximizing) {
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
      alpha = Math.max(alpha, bestScore);
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMove = move;
      }
      beta = Math.min(beta, bestScore);
    }
    if (alpha >= beta) break;
  }

  return { move: bestMove, score: bestScore };
}

export function chooseHnefataflAI(
  state: TaflState,
  difficulty: TaflDifficulty,
  rng: () => number = Math.random,
): TaflMove | null {
  const moves = getAllLegalMoves(state.board, state.size, state.turn);
  if (moves.length === 0) return null;

  if (difficulty === 'easy') {
    if (rng() < 0.65) {
      return moves[Math.floor(rng() * moves.length)];
    }
    moves.sort((a, b) => quickMoveScore(state, b) - quickMoveScore(state, a));
    return moves[0];
  }

  const depth = difficulty === 'medium' ? 2 : state.size === 9 ? 2 : 3;
  return alphaBeta(state, depth, -Infinity, Infinity, state.turn).move ?? moves[0];
}
