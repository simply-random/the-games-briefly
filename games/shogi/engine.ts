export type ShogiColor = 'b' | 'w'; // 'b' = Sente (Black, moves first), 'w' = Gote (White)
export type ShogiBaseType = 'k' | 'r' | 'b' | 'g' | 's' | 'n' | 'l' | 'p';
export type ShogiHandType = Exclude<ShogiBaseType, 'k'>;
export type ShogiDifficulty = 'easy' | 'medium' | 'hard';
export type ShogiStatus = 'playing' | 'checkmate' | 'stalemate';

export interface ShogiPiece {
  type: ShogiBaseType;
  color: ShogiColor;
  promoted: boolean;
}

export type ShogiBoard = (ShogiPiece | null)[][];
export type ShogiHand = Record<ShogiHandType, number>;

export type ShogiMove =
  | {
      kind: 'move';
      from: [number, number];
      to: [number, number];
      promote: boolean;
      captured?: ShogiBaseType;
      capturedPromoted?: boolean;
    }
  | {
      kind: 'drop';
      piece: ShogiHandType;
      to: [number, number];
    };

export interface ShogiState {
  board: ShogiBoard;
  hands: { b: ShogiHand; w: ShogiHand };
  turn: ShogiColor;
  status: ShogiStatus;
  winner: ShogiColor | null;
  inCheck: boolean;
  lastMove: ShogiMove | null;
  moveCount: number;
}

export const SHOGI_SIZE = 9;
export const HAND_ORDER: ShogiHandType[] = ['r', 'b', 'g', 's', 'n', 'l', 'p'];

export const SHOGI_PIECE_VALUES: Record<ShogiBaseType, number> = {
  k: 10000,
  r: 10,
  b: 8,
  g: 5,
  s: 5,
  n: 3,
  l: 3,
  p: 1,
};

export const SHOGI_KANJI: Record<
  ShogiBaseType,
  { base: string; senteKing?: string; promoted?: string }
> = {
  k: { base: '王', senteKing: '玉' },
  r: { base: '飛', promoted: '龍' },
  b: { base: '角', promoted: '馬' },
  g: { base: '金' },
  s: { base: '銀', promoted: '全' },
  n: { base: '桂', promoted: '圭' },
  l: { base: '香', promoted: '杏' },
  p: { base: '歩', promoted: 'と' },
};

export const SHOGI_ENGLISH: Record<
  ShogiBaseType,
  { short: string; promotedShort?: string; name: string; promotedName?: string }
> = {
  k: { short: 'K', name: 'King' },
  r: { short: 'R', promotedShort: '+R', name: 'Rook', promotedName: 'Dragon' },
  b: { short: 'B', promotedShort: '+B', name: 'Bishop', promotedName: 'Horse' },
  g: { short: 'G', name: 'Gold' },
  s: { short: 'S', promotedShort: '+S', name: 'Silver', promotedName: 'Pro. Silver' },
  n: { short: 'N', promotedShort: '+N', name: 'Knight', promotedName: 'Pro. Knight' },
  l: { short: 'L', promotedShort: '+L', name: 'Lance', promotedName: 'Pro. Lance' },
  p: { short: 'P', promotedShort: '+P', name: 'Pawn', promotedName: 'Tokin' },
};

const EVAL_BASE: Record<ShogiBaseType, number> = {
  k: 15000,
  r: 1000,
  b: 850,
  g: 540,
  s: 490,
  n: 350,
  l: 330,
  p: 100,
};

const EVAL_PROMOTED: Record<ShogiBaseType, number> = {
  k: 15000,
  r: 1300,
  b: 1120,
  g: 540,
  s: 550,
  n: 530,
  l: 520,
  p: 540,
};

const EVAL_HAND: Record<ShogiHandType, number> = {
  r: 1080,
  b: 910,
  g: 580,
  s: 520,
  n: 380,
  l: 350,
  p: 115,
};

export function opponent(color: ShogiColor): ShogiColor {
  return color === 'b' ? 'w' : 'b';
}

export function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < SHOGI_SIZE && c >= 0 && c < SHOGI_SIZE;
}

export function inPromotionZone(r: number, color: ShogiColor): boolean {
  return color === 'b' ? r <= 2 : r >= 6;
}

export function canPromote(piece: ShogiPiece, fromR: number, toR: number): boolean {
  if (piece.promoted || piece.type === 'k' || piece.type === 'g') return false;
  return inPromotionZone(fromR, piece.color) || inPromotionZone(toR, piece.color);
}

export function mustPromote(piece: ShogiPiece, toR: number): boolean {
  if (piece.promoted) return false;
  if (piece.type === 'p' || piece.type === 'l') {
    return piece.color === 'b' ? toR === 0 : toR === 8;
  }
  if (piece.type === 'n') {
    return piece.color === 'b' ? toR <= 1 : toR >= 7;
  }
  return false;
}

export function createEmptyHand(): ShogiHand {
  return { r: 0, b: 0, g: 0, s: 0, n: 0, l: 0, p: 0 };
}

export function cloneShogiBoard(board: ShogiBoard): ShogiBoard {
  return board.map((row) => row.map((p) => (p ? { ...p } : null)));
}

function cloneHands(hands: { b: ShogiHand; w: ShogiHand }): { b: ShogiHand; w: ShogiHand } {
  return { b: { ...hands.b }, w: { ...hands.w } };
}

export function createShogiBoard(): ShogiBoard {
  const board: ShogiBoard = Array.from({ length: SHOGI_SIZE }, () =>
    Array.from({ length: SHOGI_SIZE }, () => null),
  );

  const backRank: ShogiBaseType[] = ['l', 'n', 's', 'g', 'k', 'g', 's', 'n', 'l'];
  for (let c = 0; c < SHOGI_SIZE; c++) {
    board[0][c] = { type: backRank[c], color: 'w', promoted: false };
    board[8][c] = { type: backRank[c], color: 'b', promoted: false };
    board[2][c] = { type: 'p', color: 'w', promoted: false };
    board[6][c] = { type: 'p', color: 'b', promoted: false };
  }

  board[1][1] = { type: 'r', color: 'w', promoted: false };
  board[1][7] = { type: 'b', color: 'w', promoted: false };
  board[7][1] = { type: 'b', color: 'b', promoted: false };
  board[7][7] = { type: 'r', color: 'b', promoted: false };

  return board;
}

export function createShogiState(): ShogiState {
  return {
    board: createShogiBoard(),
    hands: { b: createEmptyHand(), w: createEmptyHand() },
    turn: 'b',
    status: 'playing',
    winner: null,
    inCheck: false,
    lastMove: null,
    moveCount: 1,
  };
}

export function findKing(board: ShogiBoard, color: ShogiColor): [number, number] | null {
  for (let r = 0; r < SHOGI_SIZE; r++) {
    for (let c = 0; c < SHOGI_SIZE; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') return [r, c];
    }
  }
  return null;
}

function isGoldMover(p: ShogiPiece): boolean {
  return (
    p.type === 'g' ||
    (p.promoted && (p.type === 's' || p.type === 'n' || p.type === 'l' || p.type === 'p'))
  );
}

const ORTHO_DIRS: ReadonlyArray<[number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const DIAG_DIRS: ReadonlyArray<[number, number]> = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

export function isSquareAttacked(
  board: ShogiBoard,
  tr: number,
  tc: number,
  byColor: ShogiColor,
): boolean {
  const fwd = byColor === 'b' ? -1 : 1;
  const fromFwd = -fwd; // direction from target back to an attacker moving forward

  // 1. Orthogonal rays
  for (const [dr, dc] of ORTHO_DIRS) {
    let r = tr + dr;
    let c = tc + dc;
    let dist = 1;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor) {
          if (p.type === 'r') return true;
          if (p.type === 'l' && !p.promoted && dc === 0 && dr === fromFwd) return true;
          if (dist === 1) {
            if (p.type === 'k') return true;
            if (p.type === 'b' && p.promoted) return true;
            if (isGoldMover(p)) return true;
            if (!p.promoted && (p.type === 'p' || p.type === 's') && dc === 0 && dr === fromFwd) {
              return true;
            }
          }
        }
        break;
      }
      r += dr;
      c += dc;
      dist++;
    }
  }

  // 2. Diagonal rays
  for (const [dr, dc] of DIAG_DIRS) {
    let r = tr + dr;
    let c = tc + dc;
    let dist = 1;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor) {
          if (p.type === 'b') return true;
          if (dist === 1) {
            if (p.type === 'k') return true;
            if (p.type === 'r' && p.promoted) return true;
            if (p.type === 's' && !p.promoted) return true;
            if (isGoldMover(p) && dr === fromFwd) return true;
          }
        }
        break;
      }
      r += dr;
      c += dc;
      dist++;
    }
  }

  // 3. Knight jumps
  const kr = tr + 2 * fromFwd;
  for (const dc of [-1, 1]) {
    const kc = tc + dc;
    if (inBounds(kr, kc)) {
      const p = board[kr][kc];
      if (p && p.color === byColor && p.type === 'n' && !p.promoted) return true;
    }
  }

  return false;
}

export function isInCheck(board: ShogiBoard, color: ShogiColor): boolean {
  const king = findKing(board, color);
  if (!king) return true;
  return isSquareAttacked(board, king[0], king[1], opponent(color));
}

function getPseudoMovesFromBoard(board: ShogiBoard, r: number, c: number): ShogiMove[] {
  const piece = board[r][c];
  if (!piece) return [];
  const moves: ShogiMove[] = [];
  const { type, color, promoted } = piece;
  const fwd = color === 'b' ? -1 : 1;

  const pushTarget = (nr: number, nc: number) => {
    if (!inBounds(nr, nc)) return;
    const target = board[nr][nc];
    if (target && target.color === color) return;

    const base = {
      kind: 'move' as const,
      from: [r, c] as [number, number],
      to: [nr, nc] as [number, number],
      ...(target ? { captured: target.type, capturedPromoted: target.promoted } : {}),
    };

    if (mustPromote(piece, nr)) {
      moves.push({ ...base, promote: true });
    } else if (canPromote(piece, r, nr)) {
      moves.push({ ...base, promote: true });
      moves.push({ ...base, promote: false });
    } else {
      moves.push({ ...base, promote: false });
    }
  };

  const pushSlide = (dirs: ReadonlyArray<[number, number]>) => {
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (target && target.color === color) break;
        pushTarget(nr, nc);
        if (target) break;
        nr += dr;
        nc += dc;
      }
    }
  };

  if (isGoldMover(piece)) {
    const goldDirs: ReadonlyArray<[number, number]> = [
      [fwd, -1],
      [fwd, 0],
      [fwd, 1],
      [0, -1],
      [0, 1],
      [-fwd, 0],
    ];
    for (const [dr, dc] of goldDirs) pushTarget(r + dr, c + dc);
    return moves;
  }

  switch (type) {
    case 'k':
      for (const [dr, dc] of [...ORTHO_DIRS, ...DIAG_DIRS]) pushTarget(r + dr, c + dc);
      break;
    case 'r':
      pushSlide(ORTHO_DIRS);
      if (promoted) {
        for (const [dr, dc] of DIAG_DIRS) pushTarget(r + dr, c + dc);
      }
      break;
    case 'b':
      pushSlide(DIAG_DIRS);
      if (promoted) {
        for (const [dr, dc] of ORTHO_DIRS) pushTarget(r + dr, c + dc);
      }
      break;
    case 's': {
      const silverDirs: ReadonlyArray<[number, number]> = [
        [fwd, -1],
        [fwd, 0],
        [fwd, 1],
        [-fwd, -1],
        [-fwd, 1],
      ];
      for (const [dr, dc] of silverDirs) pushTarget(r + dr, c + dc);
      break;
    }
    case 'n':
      pushTarget(r + 2 * fwd, c - 1);
      pushTarget(r + 2 * fwd, c + 1);
      break;
    case 'l':
      pushSlide([[fwd, 0]]);
      break;
    case 'p':
      pushTarget(r + fwd, c);
      break;
  }

  return moves;
}

function isBoardMoveLegal(board: ShogiBoard, move: Extract<ShogiMove, { kind: 'move' }>, color: ShogiColor): boolean {
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  const moving = board[fr][fc];
  if (!moving) return false;
  const captured = board[tr][tc];
  board[tr][tc] = move.promote ? { ...moving, promoted: true } : moving;
  board[fr][fc] = null;
  const legal = !isInCheck(board, color);
  board[fr][fc] = moving;
  board[tr][tc] = captured;
  return legal;
}

function hasUnpromotedPawnOnFile(board: ShogiBoard, col: number, color: ShogiColor): boolean {
  for (let r = 0; r < SHOGI_SIZE; r++) {
    const p = board[r][col];
    if (p && p.color === color && p.type === 'p' && !p.promoted) return true;
  }
  return false;
}

function isDeadEndDrop(piece: ShogiHandType, r: number, color: ShogiColor): boolean {
  if (piece === 'p' || piece === 'l') {
    return color === 'b' ? r === 0 : r === 8;
  }
  if (piece === 'n') {
    return color === 'b' ? r <= 1 : r >= 7;
  }
  return false;
}

function hasAnyLegalResponse(
  board: ShogiBoard,
  hands: { b: ShogiHand; w: ShogiHand },
  color: ShogiColor,
): boolean {
  // Check board moves first
  for (let r = 0; r < SHOGI_SIZE; r++) {
    for (let c = 0; c < SHOGI_SIZE; c++) {
      const p = board[r][c];
      if (!p || p.color !== color) continue;
      const pseudo = getPseudoMovesFromBoard(board, r, c);
      for (const m of pseudo) {
        if (m.kind === 'move' && isBoardMoveLegal(board, m, color)) return true;
      }
    }
  }
  // Check drop moves (without recursive uchifuzume check)
  const hand = hands[color];
  for (const pt of HAND_ORDER) {
    if (hand[pt] <= 0) continue;
    for (let r = 0; r < SHOGI_SIZE; r++) {
      if (isDeadEndDrop(pt, r, color)) continue;
      for (let c = 0; c < SHOGI_SIZE; c++) {
        if (board[r][c] !== null) continue;
        if (pt === 'p' && hasUnpromotedPawnOnFile(board, c, color)) continue;
        board[r][c] = { type: pt, color, promoted: false };
        const safe = !isInCheck(board, color);
        board[r][c] = null;
        if (safe) return true;
      }
    }
  }
  return false;
}

function getLegalDropsInternal(
  board: ShogiBoard,
  hands: { b: ShogiHand; w: ShogiHand },
  color: ShogiColor,
  piece: ShogiHandType,
): ShogiMove[] {
  if (hands[color][piece] <= 0) return [];
  const moves: ShogiMove[] = [];
  const opp = opponent(color);

  for (let c = 0; c < SHOGI_SIZE; c++) {
    if (piece === 'p' && hasUnpromotedPawnOnFile(board, c, color)) continue;
    for (let r = 0; r < SHOGI_SIZE; r++) {
      if (board[r][c] !== null) continue;
      if (isDeadEndDrop(piece, r, color)) continue;

      board[r][c] = { type: piece, color, promoted: false };
      let legal = !isInCheck(board, color);

      // Uchifuzume: pawn drop cannot deliver immediate checkmate
      if (legal && piece === 'p' && isInCheck(board, opp)) {
        hands[color].p--;
        if (!hasAnyLegalResponse(board, hands, opp)) {
          legal = false;
        }
        hands[color].p++;
      }

      board[r][c] = null;

      if (legal) {
        moves.push({ kind: 'drop', piece, to: [r, c] });
      }
    }
  }

  return moves;
}

export function getLegalMovesFrom(state: ShogiState, r: number, c: number): ShogiMove[] {
  const p = state.board[r][c];
  if (!p || p.color !== state.turn) return [];
  const pseudo = getPseudoMovesFromBoard(state.board, r, c);
  return pseudo.filter((m) => m.kind === 'move' && isBoardMoveLegal(state.board, m, state.turn));
}

export function getLegalDropsFor(state: ShogiState, piece: ShogiHandType): ShogiMove[] {
  return getLegalDropsInternal(state.board, state.hands, state.turn, piece);
}

function getAllLegalMovesInternal(
  board: ShogiBoard,
  hands: { b: ShogiHand; w: ShogiHand },
  color: ShogiColor,
): ShogiMove[] {
  const moves: ShogiMove[] = [];

  for (let r = 0; r < SHOGI_SIZE; r++) {
    for (let c = 0; c < SHOGI_SIZE; c++) {
      const p = board[r][c];
      if (!p || p.color !== color) continue;
      const pseudo = getPseudoMovesFromBoard(board, r, c);
      for (const m of pseudo) {
        if (m.kind === 'move' && isBoardMoveLegal(board, m, color)) {
          moves.push(m);
        }
      }
    }
  }

  for (const pt of HAND_ORDER) {
    if (hands[color][pt] > 0) {
      moves.push(...getLegalDropsInternal(board, hands, color, pt));
    }
  }

  return moves;
}

export function getAllLegalMoves(state: ShogiState, color: ShogiColor = state.turn): ShogiMove[] {
  return getAllLegalMovesInternal(state.board, state.hands, color);
}

export function applyShogiMove(state: ShogiState, move: ShogiMove): ShogiState {
  if (state.status !== 'playing') return state;
  const color = state.turn;
  const board = cloneShogiBoard(state.board);
  const hands = cloneHands(state.hands);

  let recordedMove: ShogiMove = move;

  if (move.kind === 'move') {
    const [fr, fc] = move.from;
    const [tr, tc] = move.to;
    const moving = board[fr]?.[fc];
    if (!moving || moving.color !== color) return state;

    const target = board[tr][tc];
    if (target && target.color === color) return state;
    if (target && target.type !== 'k') {
      hands[color][target.type]++;
    }

    board[tr][tc] = {
      type: moving.type,
      color: moving.color,
      promoted: moving.promoted || move.promote,
    };
    board[fr][fc] = null;

    if (isInCheck(board, color)) return state;

    recordedMove = {
      kind: 'move',
      from: [fr, fc],
      to: [tr, tc],
      promote: move.promote,
      ...(target ? { captured: target.type, capturedPromoted: target.promoted } : {}),
    };
  } else {
    const [tr, tc] = move.to;
    if (hands[color][move.piece] <= 0 || board[tr][tc] !== null) return state;
    if (isDeadEndDrop(move.piece, tr, color)) return state;
    if (move.piece === 'p' && hasUnpromotedPawnOnFile(board, tc, color)) return state;

    board[tr][tc] = { type: move.piece, color, promoted: false };
    hands[color][move.piece]--;

    if (isInCheck(board, color)) return state;
  }

  const nextTurn = opponent(color);
  const inCheck = isInCheck(board, nextTurn);
  const moveCount = color === 'w' ? state.moveCount + 1 : state.moveCount;

  const nextState: ShogiState = {
    board,
    hands,
    turn: nextTurn,
    status: 'playing',
    winner: null,
    inCheck,
    lastMove: recordedMove,
    moveCount,
  };

  if (!hasAnyLegalResponse(board, hands, nextTurn)) {
    if (inCheck) {
      nextState.status = 'checkmate';
      nextState.winner = color;
    } else {
      nextState.status = 'stalemate';
      nextState.winner = null;
    }
  }

  return nextState;
}

export function getMaterialAdvantage(
  board: ShogiBoard,
  hands: { b: ShogiHand; w: ShogiHand },
): number {
  let score = 0;
  for (let r = 0; r < SHOGI_SIZE; r++) {
    for (let c = 0; c < SHOGI_SIZE; c++) {
      const p = board[r][c];
      if (!p || p.type === 'k') continue;
      const val = SHOGI_PIECE_VALUES[p.type] + (p.promoted ? 2 : 0);
      score += p.color === 'b' ? val : -val;
    }
  }
  for (const pt of HAND_ORDER) {
    score += hands.b[pt] * SHOGI_PIECE_VALUES[pt];
    score -= hands.w[pt] * SHOGI_PIECE_VALUES[pt];
  }
  return score;
}

export function evaluateShogi(
  board: ShogiBoard,
  hands: { b: ShogiHand; w: ShogiHand },
  perspective: ShogiColor,
): number {
  let score = 0;

  for (let r = 0; r < SHOGI_SIZE; r++) {
    for (let c = 0; c < SHOGI_SIZE; c++) {
      const p = board[r][c];
      if (!p) continue;
      let val = p.promoted ? EVAL_PROMOTED[p.type] : EVAL_BASE[p.type];

      // Advancement & center bonus
      const rankFromHome = p.color === 'b' ? 8 - r : r;
      const centerBonus = 4 - Math.abs(c - 4);
      if (p.type === 'k') {
        // Keep king tucked safely near home back ranks
        val += (8 - rankFromHome) * 6;
      } else if (p.type === 'p' && !p.promoted) {
        val += rankFromHome * 8 + centerBonus * 3;
      } else {
        val += rankFromHome * 4 + centerBonus * 4;
      }

      score += p.color === 'b' ? val : -val;
    }
  }

  for (const pt of HAND_ORDER) {
    score += hands.b[pt] * EVAL_HAND[pt];
    score -= hands.w[pt] * EVAL_HAND[pt];
  }

  return perspective === 'b' ? score : -score;
}

function scoreMoveOrder(board: ShogiBoard, move: ShogiMove): number {
  if (move.kind === 'move') {
    let s = 0;
    if (move.captured) {
      const attacker = board[move.from[0]][move.from[1]];
      const capVal = move.capturedPromoted ? EVAL_PROMOTED[move.captured] : EVAL_BASE[move.captured];
      s += 10 * capVal - (attacker ? EVAL_BASE[attacker.type] : 0);
    }
    if (move.promote) s += 350;
    return s;
  }
  // Drop ordering: favor dropping stronger pieces or near center
  return 100 + EVAL_BASE[move.piece] * 0.25 + (4 - Math.abs(move.to[1] - 4)) * 5;
}

export function chooseShogiAI(state: ShogiState, difficulty: ShogiDifficulty): ShogiMove | null {
  if (state.status !== 'playing') return null;
  const moves = getAllLegalMoves(state, state.turn);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  const board = cloneShogiBoard(state.board);
  const hands = cloneHands(state.hands);
  const rootColor = state.turn;

  const makeMove = (m: ShogiMove, color: ShogiColor) => {
    if (m.kind === 'move') {
      const [fr, fc] = m.from;
      const [tr, tc] = m.to;
      const moving = board[fr][fc]!;
      const captured = board[tr][tc];
      if (captured && captured.type !== 'k') hands[color][captured.type]++;
      board[tr][tc] = {
        type: moving.type,
        color: moving.color,
        promoted: moving.promoted || m.promote,
      };
      board[fr][fc] = null;
      return { moving, captured };
    }
    const [tr, tc] = m.to;
    hands[color][m.piece]--;
    board[tr][tc] = { type: m.piece, color, promoted: false };
    return null;
  };

  const unmakeMove = (
    m: ShogiMove,
    color: ShogiColor,
    undo: { moving: ShogiPiece; captured: ShogiPiece | null } | null,
  ) => {
    if (m.kind === 'move' && undo) {
      const [fr, fc] = m.from;
      const [tr, tc] = m.to;
      board[fr][fc] = undo.moving;
      board[tr][tc] = undo.captured;
      if (undo.captured && undo.captured.type !== 'k') hands[color][undo.captured.type]--;
    } else if (m.kind === 'drop') {
      const [tr, tc] = m.to;
      board[tr][tc] = null;
      hands[color][m.piece]++;
    }
  };

  if (difficulty === 'easy') {
    const scored = moves.map((m) => {
      const undo = makeMove(m, rootColor);
      const val = evaluateShogi(board, hands, rootColor) + (Math.random() - 0.5) * 180;
      unmakeMove(m, rootColor, undo);
      return { move: m, val };
    });
    scored.sort((a, b) => b.val - a.val);
    const topK = Math.min(4, scored.length);
    return scored[Math.floor(Math.random() * topK)].move;
  }

  const maxDepth = difficulty === 'medium' ? 2 : 3;
  const maxNodes = difficulty === 'medium' ? 6000 : 20000;
  let nodes = 0;

  const negamax = (
    depth: number,
    alpha: number,
    beta: number,
    color: ShogiColor,
    ply: number,
  ): number => {
    nodes++;
    if (depth === 0 || nodes >= maxNodes) {
      return evaluateShogi(board, hands, color);
    }

    const legal = getAllLegalMovesInternal(board, hands, color);
    if (legal.length === 0) {
      return isInCheck(board, color) ? -25000 + ply : 0;
    }

    legal.sort((a, b) => scoreMoveOrder(board, b) - scoreMoveOrder(board, a));
    // Prune low-priority drops at deeper plies to keep branching fast
    const limit = depth >= 2 && legal.length > 48 ? 48 : legal.length;

    let best = -Infinity;
    for (let i = 0; i < limit; i++) {
      const m = legal[i];
      const undo = makeMove(m, color);
      const score = -negamax(depth - 1, -beta, -alpha, opponent(color), ply + 1);
      unmakeMove(m, color, undo);

      if (score > best) best = score;
      if (score > alpha) alpha = score;
      if (alpha >= beta) break;
    }
    return best;
  };

  moves.sort((a, b) => scoreMoveOrder(board, b) - scoreMoveOrder(board, a));

  let bestMove = moves[0];
  let bestScore = -Infinity;
  let alpha = -Infinity;
  const beta = Infinity;

  for (const m of moves) {
    const undo = makeMove(m, rootColor);
    const score = -negamax(maxDepth - 1, -beta, -alpha, opponent(rootColor), 1) + (Math.random() - 0.5) * 4;
    unmakeMove(m, rootColor, undo);

    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
    if (score > alpha) alpha = score;
  }

  return bestMove;
}
