export type UtttMark = 0 | 1 | 2; // 0 empty, 1 X (Player 1), 2 O (Player 2 / AI)
export type SubBoardStatus = 0 | 1 | 2 | 3; // 0 open, 1 X won, 2 O won, 3 draw
export type UtttDifficulty = 'easy' | 'medium' | 'hard';

export interface UtttMove {
  board: number; // 0..8 (br * 3 + bc)
  cell: number; // 0..8 (sr * 3 + sc)
}

export interface UtttState {
  boards: UtttMark[][];
  meta: SubBoardStatus[];
  activeBoard: number | null; // null means any open sub-board
  turn: 1 | 2;
  winner: 0 | 1 | 2;
  winLine: number[];
  over: boolean;
  lastMove: UtttMove | null;
  history: UtttMove[];
}

const LINES: Array<[number, number, number]> = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const POS_WEIGHTS = [3, 2, 3, 2, 5, 2, 3, 2, 3];

export function createUtttState(): UtttState {
  return {
    boards: Array.from({ length: 9 }, () => Array<UtttMark>(9).fill(0)),
    meta: Array<SubBoardStatus>(9).fill(0),
    activeBoard: null,
    turn: 1,
    winner: 0,
    winLine: [],
    over: false,
    lastMove: null,
    history: [],
  };
}

export function checkLine3(cells: readonly number[], player: 1 | 2): number[] | null {
  for (const [a, b, c] of LINES) {
    if (cells[a] === player && cells[b] === player && cells[c] === player) {
      return [a, b, c];
    }
  }
  return null;
}

export function getValidUtttMoves(state: UtttState): UtttMove[] {
  if (state.over) return [];
  const moves: UtttMove[] = [];

  if (state.activeBoard !== null && state.meta[state.activeBoard] === 0) {
    const sub = state.boards[state.activeBoard];
    for (let cell = 0; cell < 9; cell++) {
      if (sub[cell] === 0) moves.push({ board: state.activeBoard, cell });
    }
    return moves;
  }

  for (let board = 0; board < 9; board++) {
    if (state.meta[board] !== 0) continue;
    const sub = state.boards[board];
    for (let cell = 0; cell < 9; cell++) {
      if (sub[cell] === 0) moves.push({ board, cell });
    }
  }
  return moves;
}

export function applyUtttMove(state: UtttState, board: number, cell: number): UtttState {
  if (state.over) return state;
  if (board < 0 || board > 8 || cell < 0 || cell > 8) return state;
  if (state.meta[board] !== 0) return state;
  if (state.activeBoard !== null && state.activeBoard !== board) return state;
  if (state.boards[board][cell] !== 0) return state;

  const boards = state.boards.map((sub, idx) => (idx === board ? [...sub] : sub));
  boards[board][cell] = state.turn;

  const meta = [...state.meta];
  if (checkLine3(boards[board], state.turn)) {
    meta[board] = state.turn;
  } else if (boards[board].every((m) => m !== 0)) {
    meta[board] = 3;
  }

  const move: UtttMove = { board, cell };
  const history = [...state.history, move];

  const metaWin = checkLine3(meta, state.turn);
  if (metaWin) {
    return {
      boards,
      meta,
      activeBoard: null,
      turn: state.turn,
      winner: state.turn,
      winLine: metaWin,
      over: true,
      lastMove: move,
      history,
    };
  }

  const allDecided = meta.every((s) => s !== 0);
  if (allDecided) {
    return {
      boards,
      meta,
      activeBoard: null,
      turn: state.turn === 1 ? 2 : 1,
      winner: 0,
      winLine: [],
      over: true,
      lastMove: move,
      history,
    };
  }

  const nextActive = meta[cell] === 0 ? cell : null;
  return {
    boards,
    meta,
    activeBoard: nextActive,
    turn: state.turn === 1 ? 2 : 1,
    winner: 0,
    winLine: [],
    over: false,
    lastMove: move,
    history,
  };
}

export function undoUtttMove(state: UtttState, steps = 1): UtttState {
  if (state.history.length === 0 || steps <= 0) return state;
  const keep = state.history.slice(0, Math.max(0, state.history.length - steps));
  let cur = createUtttState();
  for (const m of keep) {
    cur = applyUtttMove(cur, m.board, m.cell);
  }
  return cur;
}

export function countSubBoards(meta: readonly SubBoardStatus[]): { x: number; o: number } {
  let x = 0;
  let o = 0;
  for (const s of meta) {
    if (s === 1) x++;
    else if (s === 2) o++;
  }
  return { x, o };
}

function evaluateUttt(state: UtttState, ai: 1 | 2): number {
  const opp: 1 | 2 = ai === 1 ? 2 : 1;
  if (state.over) {
    if (state.winner === ai) return 100_000;
    if (state.winner === opp) return -100_000;
    return 0;
  }

  let score = 0;

  // 1. Meta-board line evaluation
  for (const [a, b, c] of LINES) {
    const vals = [state.meta[a], state.meta[b], state.meta[c]];
    let aiCount = 0;
    let oppCount = 0;
    let drawCount = 0;
    for (const v of vals) {
      if (v === ai) aiCount++;
      else if (v === opp) oppCount++;
      else if (v === 3) drawCount++;
    }
    if (drawCount === 0) {
      if (aiCount === 2 && oppCount === 0) score += 480;
      else if (oppCount === 2 && aiCount === 0) score -= 520;
      else if (aiCount === 1 && oppCount === 0) score += 85;
      else if (oppCount === 1 && aiCount === 0) score -= 85;
    }
  }

  // 2. Sub-board ownership + internal sub-board threats
  for (let b = 0; b < 9; b++) {
    const w = POS_WEIGHTS[b];
    if (state.meta[b] === ai) {
      score += w * 42;
      continue;
    }
    if (state.meta[b] === opp) {
      score -= w * 42;
      continue;
    }
    if (state.meta[b] === 3) continue;

    const sub = state.boards[b];
    for (let c = 0; c < 9; c++) {
      if (sub[c] === ai) score += POS_WEIGHTS[c] * 2;
      else if (sub[c] === opp) score -= POS_WEIGHTS[c] * 2;
    }
    for (const [a, bb, c] of LINES) {
      let aiC = 0;
      let oppC = 0;
      if (sub[a] === ai) aiC++;
      else if (sub[a] === opp) oppC++;
      if (sub[bb] === ai) aiC++;
      else if (sub[bb] === opp) oppC++;
      if (sub[c] === ai) aiC++;
      else if (sub[c] === opp) oppC++;

      if (aiC === 2 && oppC === 0) score += 14 * w;
      else if (oppC === 2 && aiC === 0) score -= 14 * w;
    }
  }

  // 3. Active-board freedom bonus
  if (state.activeBoard === null) {
    score += state.turn === ai ? 75 : -75;
  }

  return score;
}

function orderMoves(state: UtttState, moves: UtttMove[]): UtttMove[] {
  const player = state.turn;
  return [...moves].sort((m1, m2) => {
    const s1 = quickMovePriority(state, m1, player);
    const s2 = quickMovePriority(state, m2, player);
    return s2 - s1;
  });
}

function quickMovePriority(state: UtttState, m: UtttMove, player: 1 | 2): number {
  let p = POS_WEIGHTS[m.board] * 4 + POS_WEIGHTS[m.cell] * 3;
  const sub = state.boards[m.board];
  // Check if move wins sub-board
  const opp: 1 | 2 = player === 1 ? 2 : 1;
  for (const [a, b, c] of LINES) {
    if (a !== m.cell && b !== m.cell && c !== m.cell) continue;
    const o1 = a === m.cell ? b : a;
    const o2 = c === m.cell ? b : c;
    if (sub[o1] === player && sub[o2] === player) p += 120;
    else if (sub[o1] === opp && sub[o2] === opp) p += 80;
  }
  // Avoid sending opponent to an already decided board (free choice)
  if (state.meta[m.cell] !== 0) p -= 45;
  return p;
}

function minimaxUttt(
  state: UtttState,
  depth: number,
  alpha: number,
  beta: number,
  ai: 1 | 2,
): { move: UtttMove | null; score: number } {
  if (depth === 0 || state.over) {
    const base = evaluateUttt(state, ai);
    // Prefer quicker wins and slower losses
    if (base >= 90_000) return { move: null, score: base + depth * 100 };
    if (base <= -90_000) return { move: null, score: base - depth * 100 };
    return { move: null, score: base };
  }

  const rawMoves = getValidUtttMoves(state);
  if (rawMoves.length === 0) {
    return { move: null, score: evaluateUttt(state, ai) };
  }

  const moves = orderMoves(state, rawMoves);
  const maximizing = state.turn === ai;
  let bestMove = moves[0];
  let bestScore = maximizing ? -Infinity : Infinity;

  for (const m of moves) {
    const next = applyUtttMove(state, m.board, m.cell);
    const { score } = minimaxUttt(next, depth - 1, alpha, beta, ai);
    if (maximizing) {
      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
      alpha = Math.max(alpha, bestScore);
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMove = m;
      }
      beta = Math.min(beta, bestScore);
    }
    if (alpha >= beta) break;
  }

  return { move: bestMove, score: bestScore };
}

export function chooseUtttAI(
  state: UtttState,
  difficulty: UtttDifficulty,
  rng: () => number = Math.random,
): UtttMove | null {
  const moves = getValidUtttMoves(state);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  const ai = state.turn;

  // Immediate game-winning move check
  for (const m of moves) {
    const next = applyUtttMove(state, m.board, m.cell);
    if (next.winner === ai) return m;
  }

  if (difficulty === 'easy') {
    if (rng() < 0.6) {
      return moves[Math.floor(rng() * moves.length)];
    }
    return minimaxUttt(state, 1, -Infinity, Infinity, ai).move ?? moves[0];
  }

  if (difficulty === 'medium') {
    const depth = moves.length > 18 ? 2 : 2;
    const ordered = orderMoves(state, moves);
    let bestMove = ordered[0];
    let bestScore = -Infinity;
    for (const m of ordered.slice(0, 20)) {
      const next = applyUtttMove(state, m.board, m.cell);
      const { score } = minimaxUttt(next, depth - 1, -Infinity, Infinity, ai);
      const noisy = score + rng() * 12;
      if (noisy > bestScore) {
        bestScore = noisy;
        bestMove = m;
      }
    }
    return bestMove;
  }

  // Hard: adaptive depth (3 when free-choice with many moves, 4 when constrained to 1 board)
  const depth = moves.length > 14 ? 3 : 4;
  return minimaxUttt(state, depth, -Infinity, Infinity, ai).move ?? moves[0];
}
