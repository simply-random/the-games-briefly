export const BOARD_SIZE = 8;

// 0 = empty, 1 = Red man (P1, moves up), 2 = Slate man (P2/AI, moves down),
// 3 = Red king (P1), 4 = Slate king (P2/AI)
export type Piece = 0 | 1 | 2 | 3 | 4;
export type CheckersDifficulty = 'easy' | 'medium' | 'hard';

export interface CheckersMove {
  from: [number, number];
  to: [number, number];
  captured: [number, number] | null;
}

export interface CheckersState {
  board: Piece[][];
  turn: 1 | 2;
  over: boolean;
  winner: 0 | 1 | 2;
  activeJump: [number, number] | null;
  lastMove: { from: [number, number]; to: [number, number] } | null;
  forcedCaptures: boolean;
  movesWithoutCapture: number;
}

export function ownerOf(piece: Piece): 0 | 1 | 2 {
  if (piece === 1 || piece === 3) return 1;
  if (piece === 2 || piece === 4) return 2;
  return 0;
}

export function isKing(piece: Piece): boolean {
  return piece === 3 || piece === 4;
}

function getMoveDirs(piece: Piece): Array<[number, number]> {
  if (piece === 1) return [[-1, -1], [-1, 1]];
  if (piece === 2) return [[1, -1], [1, 1]];
  if (piece === 3 || piece === 4) {
    return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  }
  return [];
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
}

export function createCheckersState(forcedCaptures = true): CheckersState {
  const board: Piece[][] = Array.from({ length: BOARD_SIZE }, () =>
    Array<Piece>(BOARD_SIZE).fill(0),
  );
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if ((r + c) % 2 === 1) {
        if (r < 3) board[r][c] = 2;
        else if (r > 4) board[r][c] = 1;
      }
    }
  }
  return {
    board,
    turn: 1,
    over: false,
    winner: 0,
    activeJump: null,
    lastMove: null,
    forcedCaptures,
    movesWithoutCapture: 0,
  };
}

export function getPieceCaptures(board: Piece[][], r: number, c: number): CheckersMove[] {
  const piece = board[r]?.[c] ?? 0;
  const owner = ownerOf(piece);
  if (owner === 0) return [];
  const opp: 1 | 2 = owner === 1 ? 2 : 1;
  const captures: CheckersMove[] = [];

  for (const [dr, dc] of getMoveDirs(piece)) {
    const mr = r + dr;
    const mc = c + dc;
    const lr = r + dr * 2;
    const lc = c + dc * 2;
    if (inBounds(lr, lc) && ownerOf(board[mr][mc]) === opp && board[lr][lc] === 0) {
      captures.push({
        from: [r, c],
        to: [lr, lc],
        captured: [mr, mc],
      });
    }
  }
  return captures;
}

export function getPieceSteps(board: Piece[][], r: number, c: number): CheckersMove[] {
  const piece = board[r]?.[c] ?? 0;
  if (piece === 0) return [];
  const steps: CheckersMove[] = [];

  for (const [dr, dc] of getMoveDirs(piece)) {
    const nr = r + dr;
    const nc = c + dc;
    if (inBounds(nr, nc) && board[nr][nc] === 0) {
      steps.push({
        from: [r, c],
        to: [nr, nc],
        captured: null,
      });
    }
  }
  return steps;
}

export function getLegalMoves(state: CheckersState): CheckersMove[] {
  if (state.over) return [];

  if (state.activeJump) {
    const [jr, jc] = state.activeJump;
    return getPieceCaptures(state.board, jr, jc);
  }

  const captures: CheckersMove[] = [];
  const steps: CheckersMove[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (ownerOf(state.board[r][c]) !== state.turn) continue;
      captures.push(...getPieceCaptures(state.board, r, c));
      steps.push(...getPieceSteps(state.board, r, c));
    }
  }

  if (state.forcedCaptures && captures.length > 0) {
    return captures;
  }
  return [...captures, ...steps];
}

export function countPieces(board: Piece[][]): {
  p1: number;
  p2: number;
  p1Kings: number;
  p2Kings: number;
} {
  let p1 = 0;
  let p2 = 0;
  let p1Kings = 0;
  let p2Kings = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const p = board[r][c];
      if (p === 1) p1++;
      else if (p === 3) {
        p1++;
        p1Kings++;
      } else if (p === 2) p2++;
      else if (p === 4) {
        p2++;
        p2Kings++;
      }
    }
  }
  return { p1, p2, p1Kings, p2Kings };
}

export function applyCheckersMove(state: CheckersState, move: CheckersMove): CheckersState {
  if (state.over) return state;
  const legal = getLegalMoves(state);
  const matched = legal.find(
    (m) =>
      m.from[0] === move.from[0] &&
      m.from[1] === move.from[1] &&
      m.to[0] === move.to[0] &&
      m.to[1] === move.to[1],
  );
  if (!matched) return state;

  const board = state.board.map((row) => [...row]);
  const [fr, fc] = matched.from;
  const [tr, tc] = matched.to;
  let piece = board[fr][fc];
  board[fr][fc] = 0;

  let crowned = false;
  if (piece === 1 && tr === 0) {
    piece = 3;
    crowned = true;
  } else if (piece === 2 && tr === BOARD_SIZE - 1) {
    piece = 4;
    crowned = true;
  }
  board[tr][tc] = piece;

  if (matched.captured) {
    const [cr, cc] = matched.captured;
    board[cr][cc] = 0;

    // Multi-jump continuation (standard rule: crowning ends the jump chain)
    if (!crowned && getPieceCaptures(board, tr, tc).length > 0) {
      return {
        ...state,
        board,
        activeJump: [tr, tc],
        lastMove: { from: [fr, fc], to: [tr, tc] },
        movesWithoutCapture: 0,
      };
    }
  }

  const opp: 1 | 2 = state.turn === 1 ? 2 : 1;
  const nextMovesWithoutCapture = matched.captured ? 0 : state.movesWithoutCapture + 1;

  const nextBase: CheckersState = {
    ...state,
    board,
    turn: opp,
    over: false,
    winner: 0,
    activeJump: null,
    lastMove: { from: [fr, fc], to: [tr, tc] },
    movesWithoutCapture: nextMovesWithoutCapture,
  };

  // Draw after 80 half-moves (40 full moves) without capture
  if (nextMovesWithoutCapture >= 80) {
    return { ...nextBase, over: true, winner: 0 };
  }

  const oppMoves = getLegalMoves(nextBase);
  if (oppMoves.length === 0) {
    return { ...nextBase, over: true, winner: state.turn };
  }

  return nextBase;
}

function evalBoard(state: CheckersState, ai: 1 | 2): number {
  const opp: 1 | 2 = ai === 1 ? 2 : 1;
  if (state.over) {
    if (state.winner === ai) return 10000;
    if (state.winner === opp) return -10000;
    return 0;
  }

  let score = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const p = state.board[r][c];
      if (p === 0) continue;
      const owner = ownerOf(p);
      const king = isKing(p);
      let val = king ? 175 : 100;

      if (!king) {
        // Advancement toward king row
        val += owner === 1 ? (7 - r) * 6 : r * 6;
        // Back row defense bonus
        if ((owner === 1 && r === 7) || (owner === 2 && r === 0)) {
          val += 10;
        }
      }
      // Center control bonus
      if (r >= 2 && r <= 5 && c >= 2 && c <= 5) {
        val += 8;
      }

      score += owner === ai ? val : -val;
    }
  }

  // Mobility
  const aiMobility = getLegalMoves({ ...state, turn: ai, activeJump: null }).length;
  const oppMobility = getLegalMoves({ ...state, turn: opp, activeJump: null }).length;
  score += (aiMobility - oppMobility) * 4;

  return score;
}

function minimax(
  state: CheckersState,
  depth: number,
  alpha: number,
  beta: number,
  ai: 1 | 2,
): { move: CheckersMove | null; score: number } {
  const moves = getLegalMoves(state);
  if (depth === 0 || state.over || moves.length === 0) {
    return { move: null, score: evalBoard(state, ai) };
  }

  const maximizing = state.turn === ai;
  let bestMove = moves[0];
  let bestScore = maximizing ? -Infinity : Infinity;

  for (const move of moves) {
    const next = applyCheckersMove(state, move);
    // Keep same depth if continuing a multi-jump chain so the AI sees full captures
    const nextDepth = next.activeJump ? depth : depth - 1;
    const { score } = minimax(next, nextDepth, alpha, beta, ai);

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

export function chooseCheckersAI(
  state: CheckersState,
  difficulty: CheckersDifficulty,
  rng: () => number = Math.random,
): CheckersMove | null {
  const moves = getLegalMoves(state);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  if (difficulty === 'easy') {
    const captures = moves.filter((m) => m.captured !== null);
    if (captures.length > 0 && rng() < 0.7) {
      return captures[Math.floor(rng() * captures.length)];
    }
    return moves[Math.floor(rng() * moves.length)];
  }

  const depth = difficulty === 'medium' ? 2 : 4;
  // Shuffle moves slightly so equal-value moves vary naturally
  const ordered = [...moves];
  for (let i = ordered.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
  }
  // Prefer captures first for better alpha-beta pruning
  ordered.sort((a, b) => (b.captured ? 1 : 0) - (a.captured ? 1 : 0));

  let bestMove = ordered[0];
  let bestScore = -Infinity;
  let alpha = -Infinity;
  const beta = Infinity;
  const ai = state.turn;

  for (const move of ordered) {
    const next = applyCheckersMove(state, move);
    const nextDepth = next.activeJump ? depth : depth - 1;
    const { score } = minimax(next, nextDepth, alpha, beta, ai);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
    alpha = Math.max(alpha, bestScore);
  }

  return bestMove;
}
