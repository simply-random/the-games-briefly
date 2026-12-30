export type GomokuSize = 13 | 15;
export type GomokuCell = 0 | 1 | 2; // 0 empty, 1 Black (Player 1), 2 White (Player 2 / AI)
export type GomokuDifficulty = 'easy' | 'medium' | 'hard';

export interface GomokuState {
  size: GomokuSize;
  board: GomokuCell[][];
  turn: 1 | 2;
  winner: 0 | 1 | 2;
  winLine: Array<[number, number]>;
  over: boolean;
  lastMove: [number, number] | null;
  moveCount: number;
  history: Array<[number, number]>;
}

const AXES: Array<[number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

export function createGomokuState(size: GomokuSize = 13): GomokuState {
  const board: GomokuCell[][] = Array.from({ length: size }, () => Array<GomokuCell>(size).fill(0));
  return {
    size,
    board,
    turn: 1,
    winner: 0,
    winLine: [],
    over: false,
    lastMove: null,
    moveCount: 0,
    history: [],
  };
}

export function getStarPoints(size: GomokuSize): Array<[number, number]> {
  if (size === 15) {
    return [
      [3, 3],
      [3, 11],
      [7, 7],
      [11, 3],
      [11, 11],
    ];
  }
  return [
    [3, 3],
    [3, 9],
    [6, 6],
    [9, 3],
    [9, 9],
  ];
}

export function findWinLine(
  board: GomokuCell[][],
  r: number,
  c: number,
  player: 1 | 2,
): Array<[number, number]> {
  const size = board.length;
  if (board[r]?.[c] !== player) return [];

  for (const [dr, dc] of AXES) {
    const line: Array<[number, number]> = [[r, c]];
    let nr = r - dr;
    let nc = c - dc;
    while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === player) {
      line.unshift([nr, nc]);
      nr -= dr;
      nc -= dc;
    }
    nr = r + dr;
    nc = c + dc;
    while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === player) {
      line.push([nr, nc]);
      nr += dr;
      nc += dc;
    }
    if (line.length >= 5) return line;
  }
  return [];
}

export function applyGomokuMove(state: GomokuState, r: number, c: number): GomokuState {
  if (state.over) return state;
  if (r < 0 || r >= state.size || c < 0 || c >= state.size) return state;
  if (state.board[r][c] !== 0) return state;

  const board = state.board.map((row) => [...row]);
  board[r][c] = state.turn;
  const moveCount = state.moveCount + 1;
  const history = [...state.history, [r, c] as [number, number]];
  const winLine = findWinLine(board, r, c, state.turn);

  if (winLine.length >= 5) {
    return {
      ...state,
      board,
      winner: state.turn,
      winLine,
      over: true,
      lastMove: [r, c],
      moveCount,
      history,
    };
  }

  if (moveCount >= state.size * state.size) {
    return {
      ...state,
      board,
      winner: 0,
      winLine: [],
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
    winLine: [],
    over: false,
    lastMove: [r, c],
    moveCount,
    history,
  };
}

export function undoGomokuMove(state: GomokuState, steps = 1): GomokuState {
  if (state.history.length === 0 || steps <= 0) return state;
  const targetLen = Math.max(0, state.history.length - steps);
  const board = state.board.map((row) => [...row]);
  for (let i = state.history.length - 1; i >= targetLen; i--) {
    const [r, c] = state.history[i];
    board[r][c] = 0;
  }
  const history = state.history.slice(0, targetLen);
  const lastMove = history.length > 0 ? history[history.length - 1] : null;
  const turn: 1 | 2 = targetLen % 2 === 0 ? 1 : 2;

  return {
    ...state,
    board,
    turn,
    winner: 0,
    winLine: [],
    over: false,
    lastMove,
    moveCount: targetLen,
    history,
  };
}

export function getCandidateMoves(board: GomokuCell[][], radius = 2): Array<[number, number]> {
  const size = board.length;
  const marked = new Uint8Array(size * size);
  let hasStone = false;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] !== 0) {
        hasStone = true;
        const rMin = Math.max(0, r - radius);
        const rMax = Math.min(size - 1, r + radius);
        const cMin = Math.max(0, c - radius);
        const cMax = Math.min(size - 1, c + radius);
        for (let nr = rMin; nr <= rMax; nr++) {
          for (let nc = cMin; nc <= cMax; nc++) {
            if (board[nr][nc] === 0) {
              marked[nr * size + nc] = 1;
            }
          }
        }
      }
    }
  }

  if (!hasStone) {
    const center = Math.floor(size / 2);
    return [[center, center]];
  }

  const moves: Array<[number, number]> = [];
  for (let i = 0; i < marked.length; i++) {
    if (marked[i] === 1) {
      moves.push([Math.floor(i / size), i % size]);
    }
  }
  return moves;
}

function scanDirection(
  board: GomokuCell[][],
  r: number,
  c: number,
  dr: number,
  dc: number,
  player: 1 | 2,
): { count: number; open: boolean; gapCount: number; gapOpen: boolean } {
  const size = board.length;
  let count = 0;
  let nr = r + dr;
  let nc = c + dc;
  while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === player) {
    count++;
    nr += dr;
    nc += dc;
  }
  const open = nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === 0;
  let gapCount = 0;
  let gapOpen = false;
  if (open) {
    nr += dr;
    nc += dc;
    while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === player) {
      gapCount++;
      nr += dr;
      nc += dc;
    }
    gapOpen = nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === 0;
  }
  return { count, open, gapCount, gapOpen };
}

function evaluateCellForPlayer(
  board: GomokuCell[][],
  r: number,
  c: number,
  player: 1 | 2,
): { score: number; isWin: boolean; isOpenFour: boolean; threatCount: number } {
  let score = 0;
  let isWin = false;
  let isOpenFour = false;
  let threatCount = 0;

  for (const [dr, dc] of AXES) {
    const pos = scanDirection(board, r, c, dr, dc, player);
    const neg = scanDirection(board, r, c, -dr, -dc, player);

    const len = 1 + pos.count + neg.count;
    const openEnds = (pos.open ? 1 : 0) + (neg.open ? 1 : 0);

    if (len >= 5) {
      isWin = true;
      score += 1_000_000;
      continue;
    }

    if (len === 4) {
      if (openEnds === 2) {
        isOpenFour = true;
        threatCount += 2;
        score += 120_000;
      } else if (openEnds === 1) {
        threatCount += 1;
        score += 14_000;
      }
    } else if (len === 3) {
      if (openEnds === 2) {
        threatCount += 1;
        score += 9_500;
      } else if (openEnds === 1) {
        score += 900;
      }
    } else if (len === 2) {
      if (openEnds === 2) score += 650;
      else if (openEnds === 1) score += 110;
    } else if (len === 1 && openEnds === 2) {
      score += 30;
    }

    // Detect split-4 (e.g. XX_X) and split-open-3 (e.g. _X_XX_)
    const posSplit = pos.gapCount > 0 ? len + pos.gapCount : 0;
    const negSplit = neg.gapCount > 0 ? len + neg.gapCount : 0;
    if (posSplit >= 4) {
      threatCount += 1;
      score += 11_000;
    } else if (posSplit === 3 && neg.open && pos.gapOpen) {
      threatCount += 1;
      score += 5_000;
    }
    if (negSplit >= 4) {
      threatCount += 1;
      score += 11_000;
    } else if (negSplit === 3 && pos.open && neg.gapOpen) {
      threatCount += 1;
      score += 5_000;
    }
  }

  // Fork bonus (double open-3, closed-4 + open-3, etc.)
  if (threatCount >= 2 && !isWin) {
    score += 30_000;
  }

  return { score, isWin, isOpenFour, threatCount };
}

function rankCandidates(
  board: GomokuCell[][],
  player: 1 | 2,
  candidates: Array<[number, number]>,
  rng: () => number,
): Array<{ r: number; c: number; total: number; attack: number; defense: number; win: boolean; oppWin: boolean }> {
  const opp: 1 | 2 = player === 1 ? 2 : 1;
  const center = (board.length - 1) / 2;

  return candidates
    .map(([r, c]) => {
      const atk = evaluateCellForPlayer(board, r, c, player);
      const def = evaluateCellForPlayer(board, r, c, opp);
      const centerBias = (board.length - (Math.abs(r - center) + Math.abs(c - center))) * 2;
      const total = atk.score * 1.08 + def.score + centerBias + rng() * 0.5;
      return {
        r,
        c,
        total,
        attack: atk.score,
        defense: def.score,
        win: atk.isWin,
        oppWin: def.isWin,
      };
    })
    .sort((a, b) => b.total - a.total);
}

export function chooseGomokuAI(
  board: GomokuCell[][],
  ai: 1 | 2,
  difficulty: GomokuDifficulty,
  rng: () => number = Math.random,
): [number, number] | null {
  const candidates = getCandidateMoves(board, 2);
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];

  const ranked = rankCandidates(board, ai, candidates, rng);
  const top = ranked[0];

  // Always take an immediate 5-in-a-row win
  if (top.win) return [top.r, top.c];

  if (difficulty === 'easy') {
    // Occasionally block immediate loss, otherwise pick from top 6 with randomness
    const mustBlock = ranked.find((m) => m.oppWin);
    if (mustBlock && rng() < 0.65) return [mustBlock.r, mustBlock.c];
    const pool = ranked.slice(0, Math.min(6, ranked.length));
    const pick = pool[Math.floor(rng() * pool.length)];
    return [pick.r, pick.c];
  }

  // Medium & Hard: always block an opponent's immediate winning move
  const mustBlock = ranked.find((m) => m.oppWin);
  if (mustBlock) return [mustBlock.r, mustBlock.c];

  if (difficulty === 'medium') {
    return [top.r, top.c];
  }

  // Hard: 2-ply tactical lookahead over top 10 candidates
  const opp: 1 | 2 = ai === 1 ? 2 : 1;
  const shortlist = ranked.slice(0, Math.min(10, ranked.length));
  const scratch = board.map((row) => [...row]);

  let bestMove: [number, number] = [shortlist[0].r, shortlist[0].c];
  let bestVal = -Infinity;

  for (const cand of shortlist) {
    // If this move creates an unstoppable open-4 (and opponent had no immediate win), take it
    if (cand.attack >= 120_000) return [cand.r, cand.c];

    scratch[cand.r][cand.c] = ai;
    const replyCandidates = getCandidateMoves(scratch, 2);
    const oppRanked = rankCandidates(scratch, opp, replyCandidates, rng);
    const oppBest = oppRanked[0];

    let val: number;
    if (!oppBest) {
      val = cand.total;
    } else if (oppBest.win) {
      val = -900_000;
    } else {
      // Simulate opponent's best reply and check our strongest follow-up
      scratch[oppBest.r][oppBest.c] = opp;
      const followRanked = rankCandidates(scratch, ai, replyCandidates.filter(([rr, cc]) => rr !== oppBest.r || cc !== oppBest.c).slice(0, 12), rng);
      const followBest = followRanked[0];
      scratch[oppBest.r][oppBest.c] = 0;

      const followBonus = followBest ? Math.min(followBest.attack, 120_000) * 0.45 : 0;
      val = cand.attack * 0.9 + cand.defense * 0.85 - oppBest.attack * 0.95 + followBonus;
    }

    scratch[cand.r][cand.c] = 0;

    if (val > bestVal) {
      bestVal = val;
      bestMove = [cand.r, cand.c];
    }
  }

  return bestMove;
}
