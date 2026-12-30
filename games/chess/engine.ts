export type Color = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PromotionType = 'q' | 'r' | 'b' | 'n';
export type ChessDifficulty = 'easy' | 'medium' | 'hard';

export interface Piece {
  color: Color;
  type: PieceType;
}

export interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}

export interface ChessMove {
  from: [number, number];
  to: [number, number];
  piece: PieceType;
  captured?: PieceType;
  promotion?: PromotionType;
  isCastle?: 'K' | 'Q';
  isEnPassant?: boolean;
}

export type ChessStatus = 'playing' | 'checkmate' | 'stalemate' | 'draw-50' | 'draw-material';

export interface ChessState {
  board: (Piece | null)[][];
  turn: Color;
  castling: CastlingRights;
  enPassant: [number, number] | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  lastMove: ChessMove | null;
  capturedByWhite: PieceType[];
  capturedByBlack: PieceType[];
  inCheck: boolean;
  status: ChessStatus;
  winner: Color | null;
}

export const PIECE_VALUES: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const CP_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const PROMOTIONS: PromotionType[] = ['q', 'r', 'b', 'n'];

// Piece-square tables from White's perspective (row 0 = rank 8, row 7 = rank 1)
const PST: Record<PieceType, number[][]> = {
  p: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5, 5, 10, 27, 27, 10, 5, 5],
    [0, 0, 0, 24, 24, 0, 0, 0],
    [5, -5, -10, 0, 0, -10, -5, 5],
    [5, 10, 10, -20, -20, 10, 10, 5],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  n: [
    [-50, -40, -30, -30, -30, -30, -40, -50],
    [-40, -20, 0, 0, 0, 0, -20, -40],
    [-30, 0, 10, 15, 15, 10, 0, -30],
    [-30, 5, 15, 20, 20, 15, 5, -30],
    [-30, 0, 15, 20, 20, 15, 0, -30],
    [-30, 5, 10, 15, 15, 10, 5, -30],
    [-40, -20, 0, 5, 5, 0, -20, -40],
    [-50, -40, -30, -30, -30, -30, -40, -50],
  ],
  b: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 10, 10, 5, 0, -10],
    [-10, 5, 5, 10, 10, 5, 5, -10],
    [-10, 0, 10, 10, 10, 10, 0, -10],
    [-10, 10, 10, 10, 10, 10, 10, -10],
    [-10, 5, 0, 0, 0, 0, 5, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20],
  ],
  r: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [5, 10, 10, 10, 10, 10, 10, 5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [0, 0, 0, 5, 5, 0, 0, 0],
  ],
  q: [
    [-20, -10, -10, -5, -5, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 5, 5, 5, 0, -10],
    [-5, 0, 5, 5, 5, 5, 0, -5],
    [0, 0, 5, 5, 5, 5, 0, -5],
    [-10, 5, 5, 5, 5, 5, 0, -10],
    [-10, 0, 5, 0, 0, 0, 0, -10],
    [-20, -10, -10, -5, -5, -10, -10, -20],
  ],
  k: [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [20, 20, 0, 0, 0, 0, 20, 20],
    [20, 30, 10, 0, 0, 10, 30, 20],
  ],
};

const KNIGHT_DIRS: Array<[number, number]> = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2],
  [1, -2], [1, 2], [2, -1], [2, 1],
];

const BISHOP_DIRS: Array<[number, number]> = [
  [-1, -1], [-1, 1], [1, -1], [1, 1],
];

const ROOK_DIRS: Array<[number, number]> = [
  [-1, 0], [1, 0], [0, -1], [0, 1],
];

const QUEEN_DIRS: Array<[number, number]> = [...BISHOP_DIRS, ...ROOK_DIRS];

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function opponent(color: Color): Color {
  return color === 'w' ? 'b' : 'w';
}

export function cloneBoard(board: (Piece | null)[][]): (Piece | null)[][] {
  return board.map((row) => row.slice());
}

export function createChessState(): ChessState {
  const backRank: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  const board: (Piece | null)[][] = Array.from({ length: 8 }, () => Array<Piece | null>(8).fill(null));

  for (let c = 0; c < 8; c++) {
    board[0][c] = { color: 'b', type: backRank[c] };
    board[1][c] = { color: 'b', type: 'p' };
    board[6][c] = { color: 'w', type: 'p' };
    board[7][c] = { color: 'w', type: backRank[c] };
  }

  return {
    board,
    turn: 'w',
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    enPassant: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    lastMove: null,
    capturedByWhite: [],
    capturedByBlack: [],
    inCheck: false,
    status: 'playing',
    winner: null,
  };
}

export function findKing(board: (Piece | null)[][], color: Color): [number, number] | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') return [r, c];
    }
  }
  return null;
}

export function isSquareAttacked(
  board: (Piece | null)[][],
  r: number,
  c: number,
  byColor: Color,
): boolean {
  // Pawns: a white pawn attacks upward (from r+1), a black pawn attacks downward (from r-1)
  const pawnRow = byColor === 'w' ? r + 1 : r - 1;
  if (pawnRow >= 0 && pawnRow < 8) {
    if (c - 1 >= 0) {
      const p = board[pawnRow][c - 1];
      if (p && p.color === byColor && p.type === 'p') return true;
    }
    if (c + 1 < 8) {
      const p = board[pawnRow][c + 1];
      if (p && p.color === byColor && p.type === 'p') return true;
    }
  }

  // Knights
  for (const [dr, dc] of KNIGHT_DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p && p.color === byColor && p.type === 'n') return true;
    }
  }

  // King
  for (const [dr, dc] of QUEEN_DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p && p.color === byColor && p.type === 'k') return true;
    }
  }

  // Diagonal sliders (bishop / queen)
  for (const [dr, dc] of BISHOP_DIRS) {
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Orthogonal sliders (rook / queen)
  for (const [dr, dc] of ROOK_DIRS) {
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

export function isInCheck(board: (Piece | null)[][], color: Color): boolean {
  const king = findKing(board, color);
  if (!king) return false;
  return isSquareAttacked(board, king[0], king[1], opponent(color));
}

function applyMoveToBoard(board: (Piece | null)[][], move: ChessMove, color: Color): (Piece | null)[][] {
  const next = cloneBoard(board);
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;

  next[fr][fc] = null;
  next[tr][tc] = { color, type: move.promotion ?? move.piece };

  if (move.isEnPassant) {
    next[fr][tc] = null;
  } else if (move.isCastle === 'K') {
    const row = color === 'w' ? 7 : 0;
    next[row][7] = null;
    next[row][5] = { color, type: 'r' };
  } else if (move.isCastle === 'Q') {
    const row = color === 'w' ? 7 : 0;
    next[row][0] = null;
    next[row][3] = { color, type: 'r' };
  }

  return next;
}

function generatePseudoMoves(
  board: (Piece | null)[][],
  turn: Color,
  castling: CastlingRights,
  enPassant: [number, number] | null,
  capturesOnly = false,
): ChessMove[] {
  const moves: ChessMove[] = [];
  const opp = opponent(turn);

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== turn) continue;

      if (piece.type === 'p') {
        const dir = turn === 'w' ? -1 : 1;
        const startRow = turn === 'w' ? 6 : 1;
        const promoRow = turn === 'w' ? 0 : 7;
        const nr = r + dir;

        // Forward push
        if (!capturesOnly && inBounds(nr, c) && !board[nr][c]) {
          if (nr === promoRow) {
            for (const promo of PROMOTIONS) {
              moves.push({ from: [r, c], to: [nr, c], piece: 'p', promotion: promo });
            }
          } else {
            moves.push({ from: [r, c], to: [nr, c], piece: 'p' });
            const nr2 = r + dir * 2;
            if (r === startRow && !board[nr2][c]) {
              moves.push({ from: [r, c], to: [nr2, c], piece: 'p' });
            }
          }
        }

        // Captures (diagonal + en passant)
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (!inBounds(nr, nc)) continue;
          const target = board[nr][nc];
          if (target && target.color === opp) {
            if (nr === promoRow) {
              for (const promo of PROMOTIONS) {
                moves.push({
                  from: [r, c],
                  to: [nr, nc],
                  piece: 'p',
                  captured: target.type,
                  promotion: promo,
                });
              }
            } else {
              moves.push({ from: [r, c], to: [nr, nc], piece: 'p', captured: target.type });
            }
          } else if (enPassant && enPassant[0] === nr && enPassant[1] === nc) {
            moves.push({
              from: [r, c],
              to: [nr, nc],
              piece: 'p',
              captured: 'p',
              isEnPassant: true,
            });
          }
        }
      } else if (piece.type === 'n') {
        for (const [dr, dc] of KNIGHT_DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (!inBounds(nr, nc)) continue;
          const target = board[nr][nc];
          if (!target) {
            if (!capturesOnly) moves.push({ from: [r, c], to: [nr, nc], piece: 'n' });
          } else if (target.color === opp) {
            moves.push({ from: [r, c], to: [nr, nc], piece: 'n', captured: target.type });
          }
        }
      } else if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
        const dirs = piece.type === 'b' ? BISHOP_DIRS : piece.type === 'r' ? ROOK_DIRS : QUEEN_DIRS;
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (inBounds(nr, nc)) {
            const target = board[nr][nc];
            if (!target) {
              if (!capturesOnly) moves.push({ from: [r, c], to: [nr, nc], piece: piece.type });
            } else {
              if (target.color === opp) {
                moves.push({ from: [r, c], to: [nr, nc], piece: piece.type, captured: target.type });
              }
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      } else if (piece.type === 'k') {
        for (const [dr, dc] of QUEEN_DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (!inBounds(nr, nc)) continue;
          const target = board[nr][nc];
          if (!target) {
            if (!capturesOnly) moves.push({ from: [r, c], to: [nr, nc], piece: 'k' });
          } else if (target.color === opp) {
            moves.push({ from: [r, c], to: [nr, nc], piece: 'k', captured: target.type });
          }
        }

        // Castling
        if (!capturesOnly) {
          const row = turn === 'w' ? 7 : 0;
          if (r === row && c === 4 && !isSquareAttacked(board, row, 4, opp)) {
            const canK = turn === 'w' ? castling.wK : castling.bK;
            const canQ = turn === 'w' ? castling.wQ : castling.bQ;

            if (
              canK &&
              !board[row][5] &&
              !board[row][6] &&
              board[row][7]?.color === turn &&
              board[row][7]?.type === 'r' &&
              !isSquareAttacked(board, row, 5, opp) &&
              !isSquareAttacked(board, row, 6, opp)
            ) {
              moves.push({ from: [row, 4], to: [row, 6], piece: 'k', isCastle: 'K' });
            }

            if (
              canQ &&
              !board[row][1] &&
              !board[row][2] &&
              !board[row][3] &&
              board[row][0]?.color === turn &&
              board[row][0]?.type === 'r' &&
              !isSquareAttacked(board, row, 3, opp) &&
              !isSquareAttacked(board, row, 2, opp)
            ) {
              moves.push({ from: [row, 4], to: [row, 2], piece: 'k', isCastle: 'Q' });
            }
          }
        }
      }
    }
  }

  return moves;
}

function getLegalMovesInternal(
  board: (Piece | null)[][],
  turn: Color,
  castling: CastlingRights,
  enPassant: [number, number] | null,
  capturesOnly = false,
): ChessMove[] {
  const pseudo = generatePseudoMoves(board, turn, castling, enPassant, capturesOnly);
  const legal: ChessMove[] = [];
  for (const move of pseudo) {
    const nextBoard = applyMoveToBoard(board, move, turn);
    if (!isInCheck(nextBoard, turn)) {
      legal.push(move);
    }
  }
  return legal;
}

export function getLegalMoves(state: ChessState): ChessMove[] {
  if (state.status !== 'playing') return [];
  return getLegalMovesInternal(state.board, state.turn, state.castling, state.enPassant, false);
}

export function getLegalMovesFrom(state: ChessState, r: number, c: number): ChessMove[] {
  if (state.status !== 'playing') return [];
  const p = state.board[r]?.[c];
  if (!p || p.color !== state.turn) return [];
  return getLegalMoves(state).filter((m) => m.from[0] === r && m.from[1] === c);
}

export function isInsufficientMaterial(board: (Piece | null)[][]): boolean {
  const minors: Array<{ color: Color; type: PieceType; squareColor: number }> = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.type === 'k') continue;
      if (p.type === 'p' || p.type === 'r' || p.type === 'q') return false;
      minors.push({ color: p.color, type: p.type, squareColor: (r + c) % 2 });
    }
  }
  if (minors.length <= 1) return true; // K vs K, K+B vs K, K+N vs K
  if (
    minors.length === 2 &&
    minors[0].type === 'b' &&
    minors[1].type === 'b' &&
    minors[0].color !== minors[1].color &&
    minors[0].squareColor === minors[1].squareColor
  ) {
    return true; // K+B vs K+B on same-colored squares
  }
  return false;
}

export function getMaterialAdvantage(board: (Piece | null)[][]): number {
  let diff = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const val = PIECE_VALUES[p.type];
      diff += p.color === 'w' ? val : -val;
    }
  }
  return diff;
}

function nextCastlingRights(castling: CastlingRights, move: ChessMove, color: Color): CastlingRights {
  const next = { ...castling };
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;

  if (move.piece === 'k') {
    if (color === 'w') {
      next.wK = false;
      next.wQ = false;
    } else {
      next.bK = false;
      next.bQ = false;
    }
  }
  if (fr === 7 && fc === 7) next.wK = false;
  if (fr === 7 && fc === 0) next.wQ = false;
  if (fr === 0 && fc === 7) next.bK = false;
  if (fr === 0 && fc === 0) next.bQ = false;

  if (tr === 7 && tc === 7) next.wK = false;
  if (tr === 7 && tc === 0) next.wQ = false;
  if (tr === 0 && tc === 7) next.bK = false;
  if (tr === 0 && tc === 0) next.bQ = false;

  return next;
}

export function applyChessMove(state: ChessState, move: ChessMove): ChessState {
  if (state.status !== 'playing') return state;
  const color = state.turn;
  const opp = opponent(color);

  const nextBoard = applyMoveToBoard(state.board, move, color);
  const castling = nextCastlingRights(state.castling, move, color);

  let enPassant: [number, number] | null = null;
  if (move.piece === 'p' && Math.abs(move.to[0] - move.from[0]) === 2) {
    enPassant = [(move.from[0] + move.to[0]) / 2, move.from[1]];
  }

  const halfMoveClock = move.piece === 'p' || move.captured ? 0 : state.halfMoveClock + 1;
  const fullMoveNumber = color === 'b' ? state.fullMoveNumber + 1 : state.fullMoveNumber;

  const capturedByWhite = state.capturedByWhite.slice();
  const capturedByBlack = state.capturedByBlack.slice();
  if (move.captured) {
    if (color === 'w') capturedByWhite.push(move.captured);
    else capturedByBlack.push(move.captured);
  }

  const inCheck = isInCheck(nextBoard, opp);
  const oppLegalMoves = getLegalMovesInternal(nextBoard, opp, castling, enPassant, false);

  let status: ChessStatus = 'playing';
  let winner: Color | null = null;

  if (oppLegalMoves.length === 0) {
    if (inCheck) {
      status = 'checkmate';
      winner = color;
    } else {
      status = 'stalemate';
    }
  } else if (halfMoveClock >= 100) {
    status = 'draw-50';
  } else if (isInsufficientMaterial(nextBoard)) {
    status = 'draw-material';
  }

  return {
    board: nextBoard,
    turn: opp,
    castling,
    enPassant,
    halfMoveClock,
    fullMoveNumber,
    lastMove: move,
    capturedByWhite,
    capturedByBlack,
    inCheck,
    status,
    winner,
  };
}

// --- AI Engine (Alpha-Beta + MVV-LVA + PST + Quiescence) ---

function evaluateBoard(board: (Piece | null)[][]): number {
  let score = 0; // positive favors White
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const pstRow = p.color === 'w' ? r : 7 - r;
      const val = CP_VALUES[p.type] + PST[p.type][pstRow][c];
      score += p.color === 'w' ? val : -val;
    }
  }
  return score;
}

function moveOrderScore(move: ChessMove): number {
  let s = 0;
  if (move.captured) {
    s += 10 * CP_VALUES[move.captured] - CP_VALUES[move.piece] + 10000;
  }
  if (move.promotion) {
    s += CP_VALUES[move.promotion] + 5000;
  }
  if (move.isCastle) {
    s += 120;
  }
  return s;
}

function orderMoves(moves: ChessMove[]): ChessMove[] {
  return moves.sort((a, b) => moveOrderScore(b) - moveOrderScore(a));
}

interface SearchContext {
  nodes: number;
  maxNodes: number;
}

function quiescence(
  board: (Piece | null)[][],
  turn: Color,
  castling: CastlingRights,
  enPassant: [number, number] | null,
  alpha: number,
  beta: number,
  qDepth: number,
  ctx: SearchContext,
): number {
  ctx.nodes++;
  const sign = turn === 'w' ? 1 : -1;
  const standPat = sign * evaluateBoard(board);

  if (standPat >= beta) return beta;
  if (standPat > alpha) alpha = standPat;
  if (qDepth <= 0 || ctx.nodes >= ctx.maxNodes) return alpha;

  const captures = orderMoves(getLegalMovesInternal(board, turn, castling, enPassant, true));
  const opp = opponent(turn);

  for (const move of captures) {
    const nextBoard = applyMoveToBoard(board, move, turn);
    const nextCastling = nextCastlingRights(castling, move, turn);
    const score = -quiescence(nextBoard, opp, nextCastling, null, -beta, -alpha, qDepth - 1, ctx);
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
    if (ctx.nodes >= ctx.maxNodes) break;
  }

  return alpha;
}

function negamax(
  board: (Piece | null)[][],
  turn: Color,
  castling: CastlingRights,
  enPassant: [number, number] | null,
  depth: number,
  alpha: number,
  beta: number,
  useQuiescence: boolean,
  ctx: SearchContext,
): number {
  ctx.nodes++;
  const legal = getLegalMovesInternal(board, turn, castling, enPassant, false);

  if (legal.length === 0) {
    if (isInCheck(board, turn)) {
      return -100000 - depth * 100; // prefer faster mates
    }
    return 0; // stalemate
  }

  if (depth <= 0 || ctx.nodes >= ctx.maxNodes) {
    if (useQuiescence && ctx.nodes < ctx.maxNodes) {
      return quiescence(board, turn, castling, enPassant, alpha, beta, 3, ctx);
    }
    return (turn === 'w' ? 1 : -1) * evaluateBoard(board);
  }

  orderMoves(legal);
  const opp = opponent(turn);
  let best = -Infinity;

  for (const move of legal) {
    const nextBoard = applyMoveToBoard(board, move, turn);
    const nextCastling = nextCastlingRights(castling, move, turn);
    const nextEp: [number, number] | null =
      move.piece === 'p' && Math.abs(move.to[0] - move.from[0]) === 2
        ? [(move.from[0] + move.to[0]) / 2, move.from[1]]
        : null;

    const score = -negamax(
      nextBoard,
      opp,
      nextCastling,
      nextEp,
      depth - 1,
      -beta,
      -alpha,
      useQuiescence,
      ctx,
    );

    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
    if (ctx.nodes >= ctx.maxNodes) break;
  }

  return best;
}

export function chooseChessAI(
  state: ChessState,
  difficulty: ChessDifficulty,
  rng: () => number = Math.random,
): ChessMove | null {
  const legal = getLegalMoves(state);
  if (legal.length === 0) return null;
  if (legal.length === 1) return legal[0];

  // Filter redundant underpromotions for AI speed (keep Queen & Knight promotions)
  const candidates = orderMoves(
    legal.filter((m) => !m.promotion || m.promotion === 'q' || m.promotion === 'n'),
  );

  const depth = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3;
  const useQuiescence = difficulty === 'hard';
  const noiseRange = difficulty === 'easy' ? 85 : difficulty === 'medium' ? 14 : 4;
  const ctx: SearchContext = {
    nodes: 0,
    maxNodes: difficulty === 'hard' ? 18000 : 8000,
  };

  const opp = opponent(state.turn);
  let bestMove = candidates[0];
  let bestScore = -Infinity;
  let alpha = -Infinity;
  const beta = Infinity;

  for (const move of candidates) {
    const nextBoard = applyMoveToBoard(state.board, move, state.turn);
    const nextCastling = nextCastlingRights(state.castling, move, state.turn);
    const nextEp: [number, number] | null =
      move.piece === 'p' && Math.abs(move.to[0] - move.from[0]) === 2
        ? [(move.from[0] + move.to[0]) / 2, move.from[1]]
        : null;

    let score = -negamax(
      nextBoard,
      opp,
      nextCastling,
      nextEp,
      depth - 1,
      -beta,
      -alpha,
      useQuiescence,
      ctx,
    );

    if (noiseRange > 0 && Math.abs(score) < 50000) {
      score += (rng() - 0.5) * noiseRange;
    }

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
    if (score > alpha) alpha = score;
  }

  return bestMove;
}
