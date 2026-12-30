export type XiangqiColor = 'r' | 'b';
export type XiangqiPieceType = 'k' | 'a' | 'e' | 'h' | 'r' | 'c' | 's';
export type XiangqiDifficulty = 'easy' | 'medium' | 'hard';
export type XiangqiStatus = 'playing' | 'checkmate' | 'stalemate' | 'draw-moves';

export interface XiangqiPiece {
  type: XiangqiPieceType;
  color: XiangqiColor;
}

export type XiangqiBoard = (XiangqiPiece | null)[][];

export interface XiangqiMove {
  from: [number, number];
  to: [number, number];
  captured?: XiangqiPieceType;
}

export interface XiangqiState {
  board: XiangqiBoard;
  turn: XiangqiColor;
  status: XiangqiStatus;
  winner: XiangqiColor | null;
  inCheck: boolean;
  lastMove: XiangqiMove | null;
  capturedByRed: XiangqiPieceType[];
  capturedByBlack: XiangqiPieceType[];
  moveCount: number;
  halfMoveClock: number;
}

export const XIANGQI_ROWS = 10;
export const XIANGQI_COLS = 9;

export const XIANGQI_PIECE_VALUES: Record<XiangqiPieceType, number> = {
  k: 10000,
  r: 9,
  c: 4.5,
  h: 4,
  e: 2,
  a: 2,
  s: 1,
};

export const XIANGQI_CHARS: Record<XiangqiColor, Record<XiangqiPieceType, string>> = {
  r: { k: '帥', a: '仕', e: '相', h: '傌', r: '俥', c: '炮', s: '兵' },
  b: { k: '將', a: '士', e: '象', h: '馬', r: '車', c: '包', s: '卒' },
};

export const XIANGQI_ENGLISH: Record<XiangqiPieceType, { short: string; name: string }> = {
  k: { short: 'K', name: 'General' },
  a: { short: 'A', name: 'Advisor' },
  e: { short: 'E', name: 'Elephant' },
  h: { short: 'H', name: 'Horse' },
  r: { short: 'R', name: 'Chariot' },
  c: { short: 'C', name: 'Cannon' },
  s: { short: 'S', name: 'Soldier' },
};

const EVAL_VALUES: Record<XiangqiPieceType, number> = {
  k: 10000,
  r: 900,
  c: 460,
  h: 410,
  e: 210,
  a: 210,
  s: 100,
};

// Positional bonus tables from Red's perspective (row 0 = Black's back rank, row 9 = Red's back rank)
const PST_SOLDIER: number[][] = [
  [0, 3, 6, 9, 12, 9, 6, 3, 0],
  [18, 36, 56, 80, 120, 80, 56, 36, 18],
  [14, 26, 42, 60, 80, 60, 42, 26, 14],
  [10, 20, 30, 40, 50, 40, 30, 20, 10],
  [6, 12, 18, 24, 30, 24, 18, 12, 6],
  [2, 0, 8, 0, 10, 0, 8, 0, 2],
  [0, 0, -2, 0, 4, 0, -2, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
];

const PST_HORSE: number[][] = [
  [4, 8, 16, 12, 4, 12, 16, 8, 4],
  [4, 10, 28, 16, 8, 16, 28, 10, 4],
  [12, 14, 16, 20, 18, 20, 16, 14, 12],
  [8, 24, 18, 24, 20, 24, 18, 24, 8],
  [6, 16, 14, 18, 16, 18, 14, 16, 6],
  [4, 12, 16, 14, 12, 14, 16, 12, 4],
  [2, 6, 8, 6, 10, 6, 8, 6, 2],
  [4, 2, 8, 8, 4, 8, 8, 2, 4],
  [0, 2, 4, 4, -2, 4, 4, 2, 0],
  [0, -4, 0, 0, 0, 0, 0, -4, 0],
];

const PST_CANNON: number[][] = [
  [6, 4, 0, -10, -12, -10, 0, 4, 6],
  [2, 2, 0, -4, -14, -4, 0, 2, 2],
  [2, 2, 0, -10, -8, -10, 0, 2, 2],
  [0, 0, -2, 4, 10, 4, -2, 0, 0],
  [0, 0, 0, 2, 8, 2, 0, 0, 0],
  [-2, 0, 4, 2, 6, 2, 4, 0, -2],
  [0, 0, 0, 2, 4, 2, 0, 0, 0],
  [4, 0, 8, 6, 10, 6, 8, 0, 4],
  [0, 2, 4, 6, 6, 6, 4, 2, 0],
  [0, 0, 2, 6, 6, 6, 2, 0, 0],
];

const PST_CHARIOT: number[][] = [
  [14, 14, 12, 18, 16, 18, 12, 14, 14],
  [16, 20, 18, 24, 26, 24, 18, 20, 16],
  [12, 12, 12, 18, 18, 18, 12, 12, 12],
  [12, 18, 16, 22, 22, 22, 16, 18, 12],
  [12, 14, 12, 18, 18, 18, 12, 14, 12],
  [12, 16, 14, 20, 20, 20, 14, 16, 12],
  [6, 10, 8, 14, 14, 14, 8, 10, 6],
  [4, 8, 6, 14, 12, 14, 6, 8, 4],
  [8, 4, 8, 16, 8, 16, 8, 4, 8],
  [-2, 10, 6, 14, 12, 14, 6, 10, -2],
];

export function opponent(color: XiangqiColor): XiangqiColor {
  return color === 'r' ? 'b' : 'r';
}

export function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < XIANGQI_ROWS && c >= 0 && c < XIANGQI_COLS;
}

export function inPalace(r: number, c: number, color: XiangqiColor): boolean {
  if (c < 3 || c > 5) return false;
  return color === 'r' ? r >= 7 && r <= 9 : r >= 0 && r <= 2;
}

export function isOnHomeSide(r: number, color: XiangqiColor): boolean {
  return color === 'r' ? r >= 5 : r <= 4;
}

export function cloneXiangqiBoard(board: XiangqiBoard): XiangqiBoard {
  return board.map((row) => row.map((p) => (p ? { ...p } : null)));
}

export function createXiangqiBoard(): XiangqiBoard {
  const board: XiangqiBoard = Array.from({ length: XIANGQI_ROWS }, () =>
    Array.from({ length: XIANGQI_COLS }, () => null),
  );

  const backRank: XiangqiPieceType[] = ['r', 'h', 'e', 'a', 'k', 'a', 'e', 'h', 'r'];
  for (let c = 0; c < XIANGQI_COLS; c++) {
    board[0][c] = { type: backRank[c], color: 'b' };
    board[9][c] = { type: backRank[c], color: 'r' };
  }

  board[2][1] = { type: 'c', color: 'b' };
  board[2][7] = { type: 'c', color: 'b' };
  board[7][1] = { type: 'c', color: 'r' };
  board[7][7] = { type: 'c', color: 'r' };

  for (let c = 0; c < XIANGQI_COLS; c += 2) {
    board[3][c] = { type: 's', color: 'b' };
    board[6][c] = { type: 's', color: 'r' };
  }

  return board;
}

export function createXiangqiState(): XiangqiState {
  return {
    board: createXiangqiBoard(),
    turn: 'r',
    status: 'playing',
    winner: null,
    inCheck: false,
    lastMove: null,
    capturedByRed: [],
    capturedByBlack: [],
    moveCount: 1,
    halfMoveClock: 0,
  };
}

export function findGeneral(board: XiangqiBoard, color: XiangqiColor): [number, number] | null {
  const rStart = color === 'r' ? 7 : 0;
  const rEnd = color === 'r' ? 9 : 2;
  for (let r = rStart; r <= rEnd; r++) {
    for (let c = 3; c <= 5; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') return [r, c];
    }
  }
  // Fallback full scan for custom test boards
  for (let r = 0; r < XIANGQI_ROWS; r++) {
    for (let c = 0; c < XIANGQI_COLS; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') return [r, c];
    }
  }
  return null;
}

export function areGeneralsFacing(board: XiangqiBoard): boolean {
  const rk = findGeneral(board, 'r');
  const bk = findGeneral(board, 'b');
  if (!rk || !bk || rk[1] !== bk[1]) return false;
  const c = rk[1];
  const minR = Math.min(rk[0], bk[0]);
  const maxR = Math.max(rk[0], bk[0]);
  for (let r = minR + 1; r < maxR; r++) {
    if (board[r][c] !== null) return false;
  }
  return true;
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

const HORSE_STEPS: ReadonlyArray<[number, number, number, number]> = [
  [-2, -1, -1, 0],
  [-2, 1, -1, 0],
  [2, -1, 1, 0],
  [2, 1, 1, 0],
  [-1, -2, 0, -1],
  [1, -2, 0, -1],
  [-1, 2, 0, 1],
  [1, 2, 0, 1],
];

export function isSquareAttacked(
  board: XiangqiBoard,
  tr: number,
  tc: number,
  byColor: XiangqiColor,
): boolean {
  // 1. Orthogonal rays: Chariot (0 screens), Cannon (1 screen), General (1 step)
  for (const [dr, dc] of ORTHO_DIRS) {
    let r = tr + dr;
    let c = tc + dc;
    let screens = 0;
    let dist = 1;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (screens === 0) {
          if (p.color === byColor) {
            if (p.type === 'r') return true;
            if (dist === 1 && p.type === 'k' && inPalace(tr, tc, byColor)) return true;
          }
          screens = 1;
        } else {
          if (p.color === byColor && p.type === 'c') return true;
          break;
        }
      }
      r += dr;
      c += dc;
      dist++;
    }
  }

  // 2. Horse attacks (reverse-check via diagonal-adjacent leg squares)
  for (const [s1, s2] of DIAG_DIRS) {
    const legR = tr + s1;
    const legC = tc + s2;
    if (!inBounds(legR, legC) || board[legR][legC] !== null) continue;
    const h1r = tr + 2 * s1;
    const h1c = tc + s2;
    if (inBounds(h1r, h1c)) {
      const p = board[h1r][h1c];
      if (p && p.color === byColor && p.type === 'h') return true;
    }
    const h2r = tr + s1;
    const h2c = tc + 2 * s2;
    if (inBounds(h2r, h2c)) {
      const p = board[h2r][h2c];
      if (p && p.color === byColor && p.type === 'h') return true;
    }
  }

  // 3. Soldier attacks
  const soldierFromR = byColor === 'r' ? tr + 1 : tr - 1;
  if (inBounds(soldierFromR, tc)) {
    const p = board[soldierFromR][tc];
    if (p && p.color === byColor && p.type === 's') return true;
  }
  const crossed = !isOnHomeSide(tr, byColor);
  if (crossed) {
    for (const dc of [-1, 1]) {
      const sc = tc + dc;
      if (inBounds(tr, sc)) {
        const p = board[tr][sc];
        if (p && p.color === byColor && p.type === 's') return true;
      }
    }
  }

  // 4. Advisor attacks (only relevant inside byColor's palace)
  if (inPalace(tr, tc, byColor)) {
    for (const [dr, dc] of DIAG_DIRS) {
      const ar = tr + dr;
      const ac = tc + dc;
      if (inPalace(ar, ac, byColor)) {
        const p = board[ar][ac];
        if (p && p.color === byColor && p.type === 'a') return true;
      }
    }
  }

  // 5. Elephant attacks (only relevant on byColor's side of river)
  if (isOnHomeSide(tr, byColor)) {
    for (const [dr, dc] of DIAG_DIRS) {
      const eyeR = tr + dr;
      const eyeC = tc + dc;
      const er = tr + 2 * dr;
      const ec = tc + 2 * dc;
      if (inBounds(er, ec) && isOnHomeSide(er, byColor) && board[eyeR][eyeC] === null) {
        const p = board[er][ec];
        if (p && p.color === byColor && p.type === 'e') return true;
      }
    }
  }

  return false;
}

export function isInCheck(board: XiangqiBoard, color: XiangqiColor): boolean {
  if (areGeneralsFacing(board)) return true;
  const king = findGeneral(board, color);
  if (!king) return true;
  return isSquareAttacked(board, king[0], king[1], opponent(color));
}

export function getPseudoLegalMoves(board: XiangqiBoard, r: number, c: number): XiangqiMove[] {
  const piece = board[r][c];
  if (!piece) return [];
  const moves: XiangqiMove[] = [];
  const { type, color } = piece;

  const pushIfValid = (nr: number, nc: number) => {
    if (!inBounds(nr, nc)) return;
    const target = board[nr][nc];
    if (target && target.color === color) return;
    moves.push({
      from: [r, c],
      to: [nr, nc],
      ...(target ? { captured: target.type } : {}),
    });
  };

  switch (type) {
    case 'k':
      for (const [dr, dc] of ORTHO_DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (inPalace(nr, nc, color)) pushIfValid(nr, nc);
      }
      break;

    case 'a':
      for (const [dr, dc] of DIAG_DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (inPalace(nr, nc, color)) pushIfValid(nr, nc);
      }
      break;

    case 'e':
      for (const [dr, dc] of DIAG_DIRS) {
        const eyeR = r + dr;
        const eyeC = c + dc;
        const nr = r + 2 * dr;
        const nc = c + 2 * dc;
        if (inBounds(nr, nc) && isOnHomeSide(nr, color) && board[eyeR][eyeC] === null) {
          pushIfValid(nr, nc);
        }
      }
      break;

    case 'h':
      for (const [dr, dc, legR, legC] of HORSE_STEPS) {
        const lr = r + legR;
        const lc = c + legC;
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && board[lr][lc] === null) {
          pushIfValid(nr, nc);
        }
      }
      break;

    case 'r':
      for (const [dr, dc] of ORTHO_DIRS) {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          const target = board[nr][nc];
          if (!target) {
            moves.push({ from: [r, c], to: [nr, nc] });
          } else {
            if (target.color !== color) {
              moves.push({ from: [r, c], to: [nr, nc], captured: target.type });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
      break;

    case 'c':
      for (const [dr, dc] of ORTHO_DIRS) {
        let nr = r + dr;
        let nc = c + dc;
        let jumped = false;
        while (inBounds(nr, nc)) {
          const target = board[nr][nc];
          if (!jumped) {
            if (!target) {
              moves.push({ from: [r, c], to: [nr, nc] });
            } else {
              jumped = true;
            }
          } else if (target) {
            if (target.color !== color) {
              moves.push({ from: [r, c], to: [nr, nc], captured: target.type });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
      break;

    case 's': {
      const fwd = color === 'r' ? -1 : 1;
      pushIfValid(r + fwd, c);
      if (!isOnHomeSide(r, color)) {
        pushIfValid(r, c - 1);
        pushIfValid(r, c + 1);
      }
      break;
    }
  }

  return moves;
}

function isMoveLegal(board: XiangqiBoard, move: XiangqiMove, color: XiangqiColor): boolean {
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  const moving = board[fr][fc];
  const captured = board[tr][tc];
  board[tr][tc] = moving;
  board[fr][fc] = null;
  const legal = !isInCheck(board, color);
  board[fr][fc] = moving;
  board[tr][tc] = captured;
  return legal;
}

export function getLegalMovesFrom(state: XiangqiState, r: number, c: number): XiangqiMove[] {
  const p = state.board[r][c];
  if (!p || p.color !== state.turn) return [];
  const pseudo = getPseudoLegalMoves(state.board, r, c);
  return pseudo.filter((m) => isMoveLegal(state.board, m, state.turn));
}

export function getAllLegalMoves(state: XiangqiState, color: XiangqiColor = state.turn): XiangqiMove[] {
  const moves: XiangqiMove[] = [];
  for (let r = 0; r < XIANGQI_ROWS; r++) {
    for (let c = 0; c < XIANGQI_COLS; c++) {
      const p = state.board[r][c];
      if (!p || p.color !== color) continue;
      const pseudo = getPseudoLegalMoves(state.board, r, c);
      for (const m of pseudo) {
        if (isMoveLegal(state.board, m, color)) moves.push(m);
      }
    }
  }
  return moves;
}

export function applyXiangqiMove(state: XiangqiState, move: XiangqiMove): XiangqiState {
  if (state.status !== 'playing') return state;
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  const moving = state.board[fr]?.[fc];
  if (!moving || moving.color !== state.turn) return state;

  const board = cloneXiangqiBoard(state.board);
  const target = board[tr][tc];
  board[tr][tc] = moving;
  board[fr][fc] = null;

  if (isInCheck(board, state.turn)) return state;

  const nextTurn = opponent(state.turn);
  const capturedByRed = target && state.turn === 'r' ? [...state.capturedByRed, target.type] : state.capturedByRed;
  const capturedByBlack = target && state.turn === 'b' ? [...state.capturedByBlack, target.type] : state.capturedByBlack;
  const halfMoveClock = target ? 0 : state.halfMoveClock + 1;
  const moveCount = state.turn === 'b' ? state.moveCount + 1 : state.moveCount;
  const inCheck = isInCheck(board, nextTurn);

  const nextState: XiangqiState = {
    board,
    turn: nextTurn,
    status: 'playing',
    winner: null,
    inCheck,
    lastMove: { from: [fr, fc], to: [tr, tc], ...(target ? { captured: target.type } : {}) },
    capturedByRed,
    capturedByBlack,
    moveCount,
    halfMoveClock,
  };

  const nextMoves = getAllLegalMoves(nextState, nextTurn);
  if (nextMoves.length === 0) {
    if (inCheck) {
      nextState.status = 'checkmate';
      nextState.winner = state.turn;
    } else {
      nextState.status = 'stalemate';
      nextState.winner = null;
    }
  } else if (halfMoveClock >= 120) {
    nextState.status = 'draw-moves';
    nextState.winner = null;
  }

  return nextState;
}

export function getMaterialAdvantage(board: XiangqiBoard): number {
  let score = 0;
  for (let r = 0; r < XIANGQI_ROWS; r++) {
    for (let c = 0; c < XIANGQI_COLS; c++) {
      const p = board[r][c];
      if (!p || p.type === 'k') continue;
      const val = XIANGQI_PIECE_VALUES[p.type];
      score += p.color === 'r' ? val : -val;
    }
  }
  return Math.round(score * 10) / 10;
}

export function evaluateXiangqi(board: XiangqiBoard, perspective: XiangqiColor): number {
  let score = 0;
  for (let r = 0; r < XIANGQI_ROWS; r++) {
    for (let c = 0; c < XIANGQI_COLS; c++) {
      const p = board[r][c];
      if (!p) continue;
      const pr = p.color === 'r' ? r : 9 - r;
      let val = EVAL_VALUES[p.type];
      if (p.type === 's') {
        val += PST_SOLDIER[pr][c];
      } else if (p.type === 'h') {
        val += PST_HORSE[pr][c];
      } else if (p.type === 'c') {
        val += PST_CANNON[pr][c];
      } else if (p.type === 'r') {
        val += PST_CHARIOT[pr][c];
      }
      score += p.color === 'r' ? val : -val;
    }
  }
  return perspective === 'r' ? score : -score;
}

function scoreMoveOrder(board: XiangqiBoard, move: XiangqiMove): number {
  let s = 0;
  if (move.captured) {
    const attacker = board[move.from[0]][move.from[1]];
    s += 10 * EVAL_VALUES[move.captured] - (attacker ? EVAL_VALUES[attacker.type] : 0);
  }
  // Slight bonus for central columns
  s += 4 - Math.abs(move.to[1] - 4);
  return s;
}

function getAllLegalMovesBoard(board: XiangqiBoard, color: XiangqiColor): XiangqiMove[] {
  const moves: XiangqiMove[] = [];
  for (let r = 0; r < XIANGQI_ROWS; r++) {
    for (let c = 0; c < XIANGQI_COLS; c++) {
      const p = board[r][c];
      if (!p || p.color !== color) continue;
      const pseudo = getPseudoLegalMoves(board, r, c);
      for (const m of pseudo) {
        if (isMoveLegal(board, m, color)) moves.push(m);
      }
    }
  }
  return moves;
}

export function chooseXiangqiAI(state: XiangqiState, difficulty: XiangqiDifficulty): XiangqiMove | null {
  if (state.status !== 'playing') return null;
  const moves = getAllLegalMoves(state, state.turn);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  const board = cloneXiangqiBoard(state.board);
  const rootColor = state.turn;

  if (difficulty === 'easy') {
    const scored = moves.map((m) => {
      const [fr, fc] = m.from;
      const [tr, tc] = m.to;
      const moving = board[fr][fc];
      const cap = board[tr][tc];
      board[tr][tc] = moving;
      board[fr][fc] = null;
      const val = evaluateXiangqi(board, rootColor) + (Math.random() - 0.5) * 140;
      board[fr][fc] = moving;
      board[tr][tc] = cap;
      return { move: m, val };
    });
    scored.sort((a, b) => b.val - a.val);
    const topK = Math.min(4, scored.length);
    return scored[Math.floor(Math.random() * topK)].move;
  }

  const maxDepth = difficulty === 'medium' ? 2 : 3;
  const maxNodes = difficulty === 'medium' ? 8000 : 28000;
  let nodes = 0;

  const negamax = (
    depth: number,
    alpha: number,
    beta: number,
    color: XiangqiColor,
    ply: number,
  ): number => {
    nodes++;
    if (depth === 0 || nodes >= maxNodes) {
      return evaluateXiangqi(board, color);
    }

    const legal = getAllLegalMovesBoard(board, color);
    if (legal.length === 0) {
      return isInCheck(board, color) ? -20000 + ply : 0;
    }

    legal.sort((a, b) => scoreMoveOrder(board, b) - scoreMoveOrder(board, a));

    let best = -Infinity;
    for (const m of legal) {
      const [fr, fc] = m.from;
      const [tr, tc] = m.to;
      const moving = board[fr][fc];
      const cap = board[tr][tc];
      board[tr][tc] = moving;
      board[fr][fc] = null;

      const score = -negamax(depth - 1, -beta, -alpha, opponent(color), ply + 1);

      board[fr][fc] = moving;
      board[tr][tc] = cap;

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
    const [fr, fc] = m.from;
    const [tr, tc] = m.to;
    const moving = board[fr][fc];
    const cap = board[tr][tc];
    board[tr][tc] = moving;
    board[fr][fc] = null;

    const score = -negamax(maxDepth - 1, -beta, -alpha, opponent(rootColor), 1) + (Math.random() - 0.5) * 4;

    board[fr][fc] = moving;
    board[tr][tc] = cap;

    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
    if (score > alpha) alpha = score;
  }

  return bestMove;
}
