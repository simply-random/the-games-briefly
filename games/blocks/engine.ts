export const COLS = 10;
export const ROWS = 20;

export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export const PIECE_COLORS: Record<PieceType, string> = {
  I: '#38bdf8',
  O: '#facc15',
  T: '#a855f7',
  S: '#22c55e',
  Z: '#ef4444',
  J: '#3b82f6',
  L: '#f97316',
};

const SHAPES: Record<PieceType, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

export interface ActivePiece {
  type: PieceType;
  matrix: number[][];
  x: number;
  y: number;
}

export interface BlocksState {
  board: (PieceType | null)[][];
  active: ActivePiece;
  nextType: PieceType;
  bag: PieceType[];
  score: number;
  lines: number;
  level: number;
  status: 'ready' | 'playing' | 'paused' | 'over';
}

const ALL_TYPES: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

function makeBag(rng: () => number): PieceType[] {
  const bag = [...ALL_TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function pullFromBag(bag: PieceType[], rng: () => number): { type: PieceType; bag: PieceType[] } {
  const nextBag = bag.length > 0 ? [...bag] : makeBag(rng);
  const type = nextBag.pop()!;
  return { type, bag: nextBag };
}

export function spawnPiece(type: PieceType): ActivePiece {
  const matrix = SHAPES[type].map((r) => [...r]);
  const x = Math.floor((COLS - matrix[0].length) / 2);
  return { type, matrix, x, y: 0 };
}

export function rotateMatrixCW(m: number[][]): number[][] {
  const n = m.length;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => m[n - 1 - c][r]),
  );
}

export function collides(
  board: (PieceType | null)[][],
  piece: ActivePiece,
  dx = 0,
  dy = 0,
  matrix = piece.matrix,
): boolean {
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (!matrix[r][c]) continue;
      const nx = piece.x + c + dx;
      const ny = piece.y + r + dy;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx] !== null) return true;
    }
  }
  return false;
}

export function createBlocksState(
  rng: () => number = Math.random,
  startLevel = 1,
): BlocksState {
  const board = Array.from({ length: ROWS }, () => Array<PieceType | null>(COLS).fill(null));
  const first = pullFromBag([], rng);
  const second = pullFromBag(first.bag, rng);
  return {
    board,
    active: spawnPiece(first.type),
    nextType: second.type,
    bag: second.bag,
    score: 0,
    lines: 0,
    level: Math.max(1, startLevel),
    status: 'ready',
  };
}

export function movePiece(state: BlocksState, dx: number, dy: number): BlocksState {
  if (state.status !== 'playing') return state;
  if (!collides(state.board, state.active, dx, dy)) {
    return {
      ...state,
      active: { ...state.active, x: state.active.x + dx, y: state.active.y + dy },
    };
  }
  return state;
}

export function rotatePiece(state: BlocksState): BlocksState {
  if (state.status !== 'playing') return state;
  const rotated = rotateMatrixCW(state.active.matrix);
  for (const kick of [0, -1, 1, -2, 2]) {
    if (!collides(state.board, state.active, kick, 0, rotated)) {
      return {
        ...state,
        active: { ...state.active, x: state.active.x + kick, matrix: rotated },
      };
    }
  }
  return state;
}

export function getGhostY(state: BlocksState): number {
  let dy = 0;
  while (!collides(state.board, state.active, 0, dy + 1)) dy++;
  return state.active.y + dy;
}

function lockAndAdvance(
  state: BlocksState,
  bonusScore: number,
  rng: () => number,
): { state: BlocksState; cleared: number; over: boolean } {
  const board = state.board.map((row) => [...row]);
  const { matrix, x, y, type } = state.active;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (!matrix[r][c]) continue;
      const ny = y + r;
      const nx = x + c;
      if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
        board[ny][nx] = type;
      }
    }
  }

  const remaining = board.filter((row) => row.some((cell) => cell === null));
  const cleared = ROWS - remaining.length;
  while (remaining.length < ROWS) {
    remaining.unshift(Array<PieceType | null>(COLS).fill(null));
  }

  const lineScores = [0, 100, 300, 500, 800];
  const scoreGain = (lineScores[cleared] ?? 800) * state.level + bonusScore;
  const totalLines = state.lines + cleared;
  const level = Math.floor(totalLines / 10) + 1;

  const nextActive = spawnPiece(state.nextType);
  const pulled = pullFromBag(state.bag, rng);
  const over = collides(remaining, nextActive, 0, 0);

  return {
    state: {
      board: remaining,
      active: nextActive,
      nextType: pulled.type,
      bag: pulled.bag,
      score: state.score + scoreGain,
      lines: totalLines,
      level,
      status: over ? 'over' : 'playing',
    },
    cleared,
    over,
  };
}

export function stepGravity(
  state: BlocksState,
  rng: () => number = Math.random,
): { state: BlocksState; cleared: number; locked: boolean; over: boolean } {
  if (state.status !== 'playing') return { state, cleared: 0, locked: false, over: false };
  if (!collides(state.board, state.active, 0, 1)) {
    return {
      state: { ...state, active: { ...state.active, y: state.active.y + 1 } },
      cleared: 0,
      locked: false,
      over: false,
    };
  }
  const res = lockAndAdvance(state, 0, rng);
  return { ...res, locked: true };
}

export function hardDrop(
  state: BlocksState,
  rng: () => number = Math.random,
): { state: BlocksState; cleared: number; over: boolean } {
  if (state.status !== 'playing') return { state, cleared: 0, over: false };
  const targetY = getGhostY(state);
  const dropped = targetY - state.active.y;
  const moved: BlocksState = {
    ...state,
    active: { ...state.active, y: targetY },
  };
  return lockAndAdvance(moved, dropped * 2, rng);
}

export function getDropMs(level: number): number {
  return Math.max(110, 720 - (level - 1) * 55);
}

export function getShapePreview(type: PieceType): number[][] {
  return SHAPES[type];
}
