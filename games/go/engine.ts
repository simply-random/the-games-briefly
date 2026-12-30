export type GoBoardSize = 9 | 13 | 19;
export type Stone = 0 | 1 | 2; // 0 empty, 1 Black, 2 White
export type GoDifficulty = 'easy' | 'medium' | 'hard';

export const DEFAULT_KOMI = 6.5;

export interface GoScore {
  blackStones: number;
  whiteStones: number;
  blackTerritory: number;
  whiteTerritory: number;
  komi: number;
  blackTotal: number;
  whiteTotal: number;
  winner: 1 | 2;
  margin: number;
  territoryMap: Stone[][];
}

export type GoMove = { type: 'place'; r: number; c: number } | { type: 'pass' };

export interface GoState {
  size: GoBoardSize;
  board: Stone[][];
  turn: 1 | 2;
  captures: { black: number; white: number };
  koBoardKey: string | null;
  previousBoardKey: string;
  consecutivePasses: number;
  lastMove: GoMove | null;
  moveCount: number;
  over: boolean;
  resignedBy: 1 | 2 | null;
  komi: number;
  score: GoScore | null;
}

const ORTHO: Array<[number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const DIAG: Array<[number, number]> = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

export function getStarPoints(size: GoBoardSize): Array<[number, number]> {
  if (size === 9) {
    return [
      [2, 2],
      [2, 6],
      [4, 4],
      [6, 2],
      [6, 6],
    ];
  }
  if (size === 13) {
    return [
      [3, 3],
      [3, 9],
      [6, 6],
      [9, 3],
      [9, 9],
    ];
  }
  // Standard 19x19: all 9 hoshi points
  return [
    [3, 3],
    [3, 9],
    [3, 15],
    [9, 3],
    [9, 9],
    [9, 15],
    [15, 3],
    [15, 9],
    [15, 15],
  ];
}

export function boardToKey(board: Stone[][]): string {
  let out = '';
  for (let r = 0; r < board.length; r++) {
    const row = board[r];
    for (let c = 0; c < row.length; c++) {
      out += row[c];
    }
  }
  return out;
}

export function createGoState(size: GoBoardSize = 9, komi = DEFAULT_KOMI): GoState {
  const board: Stone[][] = Array.from({ length: size }, () => Array<Stone>(size).fill(0));
  return {
    size,
    board,
    turn: 1,
    captures: { black: 0, white: 0 },
    koBoardKey: null,
    previousBoardKey: boardToKey(board),
    consecutivePasses: 0,
    lastMove: null,
    moveCount: 0,
    over: false,
    resignedBy: null,
    komi,
    score: null,
  };
}

export function getGroupAndLiberties(
  board: Stone[][],
  startR: number,
  startC: number,
): { stones: Array<[number, number]>; liberties: Array<[number, number]> } {
  const size = board.length;
  const color = board[startR]?.[startC];
  if (!color) return { stones: [], liberties: [] };

  const visited = new Uint8Array(size * size);
  const libSeen = new Uint8Array(size * size);
  const stones: Array<[number, number]> = [];
  const liberties: Array<[number, number]> = [];
  const stack: Array<[number, number]> = [[startR, startC]];
  visited[startR * size + startC] = 1;

  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    stones.push([r, c]);
    for (const [dr, dc] of ORTHO) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const idx = nr * size + nc;
      const v = board[nr][nc];
      if (v === 0) {
        if (!libSeen[idx]) {
          libSeen[idx] = 1;
          liberties.push([nr, nc]);
        }
      } else if (v === color && !visited[idx]) {
        visited[idx] = 1;
        stack.push([nr, nc]);
      }
    }
  }

  return { stones, liberties };
}

function simulatePlace(
  board: Stone[][],
  r: number,
  c: number,
  player: 1 | 2,
): { nextBoard: Stone[][]; capturedCount: number; ownLiberties: number } {
  const size = board.length;
  const opp: 1 | 2 = player === 1 ? 2 : 1;
  const nextBoard = board.map((row) => row.slice());
  nextBoard[r][c] = player;

  let capturedCount = 0;
  for (const [dr, dc] of ORTHO) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
    if (nextBoard[nr][nc] === opp) {
      const group = getGroupAndLiberties(nextBoard, nr, nc);
      if (group.liberties.length === 0) {
        for (const [sr, sc] of group.stones) {
          nextBoard[sr][sc] = 0;
          capturedCount++;
        }
      }
    }
  }

  const ownGroup = getGroupAndLiberties(nextBoard, r, c);
  return { nextBoard, capturedCount, ownLiberties: ownGroup.liberties.length };
}

export function isLegalGoMove(
  state: GoState,
  r: number,
  c: number,
): { legal: boolean; reason?: 'occupied' | 'suicide' | 'ko' | 'over' } {
  if (state.over) return { legal: false, reason: 'over' };
  if (r < 0 || r >= state.size || c < 0 || c >= state.size) {
    return { legal: false, reason: 'occupied' };
  }
  if (state.board[r][c] !== 0) return { legal: false, reason: 'occupied' };

  const { nextBoard, ownLiberties } = simulatePlace(state.board, r, c, state.turn);
  if (ownLiberties === 0) return { legal: false, reason: 'suicide' };

  if (state.koBoardKey !== null && boardToKey(nextBoard) === state.koBoardKey) {
    return { legal: false, reason: 'ko' };
  }

  return { legal: true };
}

export function applyGoMove(state: GoState, r: number, c: number): GoState {
  if (state.over) return state;
  if (r < 0 || r >= state.size || c < 0 || c >= state.size) return state;
  if (state.board[r][c] !== 0) return state;

  const { nextBoard, capturedCount, ownLiberties } = simulatePlace(state.board, r, c, state.turn);
  if (ownLiberties === 0) return state; // Suicide forbidden

  const nextKey = boardToKey(nextBoard);
  if (state.koBoardKey !== null && nextKey === state.koBoardKey) {
    return state; // Simple Ko forbidden
  }

  const captures = {
    black: state.captures.black + (state.turn === 1 ? capturedCount : 0),
    white: state.captures.white + (state.turn === 2 ? capturedCount : 0),
  };

  return {
    ...state,
    board: nextBoard,
    turn: state.turn === 1 ? 2 : 1,
    captures,
    koBoardKey: state.previousBoardKey,
    previousBoardKey: nextKey,
    consecutivePasses: 0,
    lastMove: { type: 'place', r, c },
    moveCount: state.moveCount + 1,
  };
}

export function scoreGoBoard(board: Stone[][], komi = DEFAULT_KOMI): GoScore {
  const size = board.length;
  let blackStones = 0;
  let whiteStones = 0;
  let blackTerritory = 0;
  let whiteTerritory = 0;

  const territoryMap: Stone[][] = Array.from({ length: size }, () => Array<Stone>(size).fill(0));
  const visited = new Uint8Array(size * size);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = board[r][c];
      if (v === 1) {
        blackStones++;
      } else if (v === 2) {
        whiteStones++;
      } else if (!visited[r * size + c]) {
        // Flood-fill empty region
        const region: Array<[number, number]> = [];
        const stack: Array<[number, number]> = [[r, c]];
        visited[r * size + c] = 1;
        let touchesBlack = false;
        let touchesWhite = false;

        while (stack.length > 0) {
          const [cr, cc] = stack.pop()!;
          region.push([cr, cc]);
          for (const [dr, dc] of ORTHO) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
            const nv = board[nr][nc];
            if (nv === 1) {
              touchesBlack = true;
            } else if (nv === 2) {
              touchesWhite = true;
            } else if (!visited[nr * size + nc]) {
              visited[nr * size + nc] = 1;
              stack.push([nr, nc]);
            }
          }
        }

        if (touchesBlack && !touchesWhite) {
          blackTerritory += region.length;
          for (const [tr, tc] of region) territoryMap[tr][tc] = 1;
        } else if (touchesWhite && !touchesBlack) {
          whiteTerritory += region.length;
          for (const [tr, tc] of region) territoryMap[tr][tc] = 2;
        }
      }
    }
  }

  const blackTotal = blackStones + blackTerritory;
  const whiteTotal = whiteStones + whiteTerritory + komi;
  const winner: 1 | 2 = blackTotal > whiteTotal ? 1 : 2;
  const margin = Math.round(Math.abs(blackTotal - whiteTotal) * 10) / 10;

  return {
    blackStones,
    whiteStones,
    blackTerritory,
    whiteTerritory,
    komi,
    blackTotal,
    whiteTotal,
    winner,
    margin,
    territoryMap,
  };
}

export function applyGoPass(state: GoState): GoState {
  if (state.over) return state;
  const consecutivePasses = state.consecutivePasses + 1;
  const over = consecutivePasses >= 2;
  return {
    ...state,
    turn: state.turn === 1 ? 2 : 1,
    koBoardKey: null,
    consecutivePasses,
    lastMove: { type: 'pass' },
    moveCount: state.moveCount + 1,
    over,
    score: over ? scoreGoBoard(state.board, state.komi) : null,
  };
}

export function applyGoResign(state: GoState, player: 1 | 2): GoState {
  if (state.over) return state;
  return {
    ...state,
    over: true,
    resignedBy: player,
    score: scoreGoBoard(state.board, state.komi),
  };
}

// --- Fast Board Analysis & Go AI (scales smoothly to 19x19) ---

interface BoardAnalysis {
  groupId: Int32Array;
  groupColor: Stone[];
  groupSize: number[];
  groupLibCount: number[];
}

function analyzeBoard(board: Stone[][]): BoardAnalysis {
  const size = board.length;
  const groupId = new Int32Array(size * size).fill(-1);
  const groupColor: Stone[] = [];
  const groupSize: number[] = [];
  const groupLibCount: number[] = [];
  const libStamp = new Int32Array(size * size);
  let stamp = 0;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const color = board[r][c];
      const startIdx = r * size + c;
      if (color === 0 || groupId[startIdx] !== -1) continue;

      const id = groupColor.length;
      stamp++;
      let stones = 0;
      let libs = 0;
      const stack: number[] = [startIdx];
      groupId[startIdx] = id;

      while (stack.length > 0) {
        const idx = stack.pop()!;
        stones++;
        const cr = (idx / size) | 0;
        const cc = idx % size;
        for (const [dr, dc] of ORTHO) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
          const nIdx = nr * size + nc;
          const nv = board[nr][nc];
          if (nv === 0) {
            if (libStamp[nIdx] !== stamp) {
              libStamp[nIdx] = stamp;
              libs++;
            }
          } else if (nv === color && groupId[nIdx] === -1) {
            groupId[nIdx] = id;
            stack.push(nIdx);
          }
        }
      }

      groupColor.push(color);
      groupSize.push(stones);
      groupLibCount.push(libs);
    }
  }

  return { groupId, groupColor, groupSize, groupLibCount };
}

function isTrueOwnEye(board: Stone[][], r: number, c: number, player: 1 | 2): boolean {
  const size = board.length;
  for (const [dr, dc] of ORTHO) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
    if (board[nr][nc] !== player) return false;
  }

  let diagTotal = 0;
  let diagOwn = 0;
  for (const [dr, dc] of DIAG) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
    diagTotal++;
    if (board[nr][nc] === player) diagOwn++;
  }

  // On edge/corner all diagonals must be own; in center at least 3 of 4
  return diagTotal < 4 ? diagOwn === diagTotal : diagOwn >= 3;
}

export function chooseGoAI(
  state: GoState,
  difficulty: GoDifficulty,
  rng: () => number = Math.random,
): GoMove {
  if (state.over) return { type: 'pass' };

  const { size, board, turn } = state;
  const analysis = analyzeBoard(board);
  const starSet = new Set(getStarPoints(size).map(([sr, sc]) => sr * size + sc));

  const lastR = state.lastMove?.type === 'place' ? state.lastMove.r : -1;
  const lastC = state.lastMove?.type === 'place' ? state.lastMove.c : -1;

  // If opponent just passed and we're already ahead in area score, pass to finish cleanly
  if (state.consecutivePasses === 1 && state.moveCount >= size * 2) {
    const currentScore = scoreGoBoard(board, state.komi);
    if (currentScore.winner === turn) {
      return { type: 'pass' };
    }
  }

  const candidates: Array<{ r: number; c: number; score: number }> = [];
  const noiseScale = difficulty === 'easy' ? 32 : difficulty === 'medium' ? 12 : 3;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] !== 0) continue;

      // Never fill own true eye
      if (isTrueOwnEye(board, r, c, turn)) continue;

      let emptyNeighbors = 0;
      const adjOwnGroups = new Set<number>();
      const adjOppGroups = new Set<number>();

      for (const [dr, dc] of ORTHO) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const nv = board[nr][nc];
        if (nv === 0) {
          emptyNeighbors++;
        } else {
          const gid = analysis.groupId[nr * size + nc];
          if (nv === turn) adjOwnGroups.add(gid);
          else adjOppGroups.add(gid);
        }
      }

      // 1. Captures
      let capturedStones = 0;
      let oppAtariBonus = 0;
      for (const gid of adjOppGroups) {
        const libs = analysis.groupLibCount[gid];
        const gSize = analysis.groupSize[gid];
        if (libs === 1) {
          capturedStones += gSize;
        } else if (libs === 2) {
          oppAtariBonus += 34 + gSize * 10;
        } else if (libs === 3) {
          oppAtariBonus += 8 + gSize * 2;
        }
      }

      // 2. Saving own groups in atari / extending liberties
      let saveAtariBonus = 0;
      let maxOwnGroupLibs = 0;
      let totalOwnAdjacentLibs = 0;
      for (const gid of adjOwnGroups) {
        const libs = analysis.groupLibCount[gid];
        const gSize = analysis.groupSize[gid];
        if (libs > maxOwnGroupLibs) maxOwnGroupLibs = libs;
        totalOwnAdjacentLibs += libs - 1; // subtract the shared liberty (r,c)
        if (libs === 1) {
          saveAtariBonus += 85 + gSize * 22;
        } else if (libs === 2) {
          saveAtariBonus += 16 + gSize * 3;
        }
      }

      const estimatedResultLibs = emptyNeighbors + totalOwnAdjacentLibs + (capturedStones > 0 ? 2 : 0);

      // Skip obvious suicide before expensive simulation
      if (capturedStones === 0 && emptyNeighbors === 0 && maxOwnGroupLibs <= 1) {
        continue;
      }

      let score = 0;

      // Tactical scoring
      if (capturedStones > 0) {
        score += 130 + capturedStones * 65;
      }
      if (saveAtariBonus > 0) {
        if (estimatedResultLibs >= 2) {
          score += saveAtariBonus;
        } else {
          // Extending into another atari without capturing is usually bad
          score -= 40;
        }
      }
      score += oppAtariBonus;

      // Self-atari penalty
      if (capturedStones === 0 && estimatedResultLibs <= 1) {
        score -= 90;
      }

      // Connecting own groups / cutting opponent groups
      if (adjOwnGroups.size >= 2) score += 22;
      if (adjOppGroups.size >= 2) score += 26;

      // Positional & opening heuristics
      const distEdge = Math.min(r, c, size - 1 - r, size - 1 - c);
      if (state.moveCount < size * 2) {
        if (starSet.has(r * size + c)) score += 34;
        if (distEdge === 2 || distEdge === 3) score += 16;
        else if (distEdge === 0) score -= 18;
        else if (distEdge === 1) score -= 4;
      } else {
        if (distEdge === 0 && capturedStones === 0 && oppAtariBonus === 0 && saveAtariBonus === 0) {
          score -= 14;
        }
      }

      // Prefer breathing room / open influence in early-mid game
      score += emptyNeighbors * 3;

      // Local fight responsiveness (proximity to opponent's last move)
      if (lastR >= 0) {
        const manhattan = Math.abs(r - lastR) + Math.abs(c - lastC);
        if (manhattan <= 2) score += 14;
        else if (manhattan === 3) score += 6;
      }

      // Avoid playing deep inside completely solid own territory
      if (adjOppGroups.size === 0 && emptyNeighbors <= 1 && adjOwnGroups.size > 0 && saveAtariBonus === 0) {
        score -= 35;
      }

      score += (rng() - 0.5) * noiseScale;
      candidates.push({ r, c, score });
    }
  }

  if (candidates.length === 0) return { type: 'pass' };

  candidates.sort((a, b) => b.score - a.score);

  // Verify legality on top candidates
  const verified: Array<{ r: number; c: number; score: number }> = [];
  const checkLimit = difficulty === 'hard' ? 16 : 12;

  for (const cand of candidates) {
    if (verified.length >= checkLimit) break;
    const legality = isLegalGoMove(state, cand.r, cand.c);
    if (!legality.legal) continue;

    let finalScore = cand.score;
    // Hard AI does a fast 1-ply tactical verification (avoiding snapback / self-atari)
    if (difficulty === 'hard' && verified.length < 8) {
      const sim = simulatePlace(board, cand.r, cand.c, turn);
      if (sim.ownLiberties === 1 && sim.capturedCount === 0) {
        finalScore -= 95;
      } else if (sim.ownLiberties >= 3) {
        finalScore += 8;
      }
      if (sim.capturedCount > 0) {
        finalScore += sim.capturedCount * 20;
      }
    }

    verified.push({ r: cand.r, c: cand.c, score: finalScore });
  }

  if (verified.length === 0) return { type: 'pass' };

  verified.sort((a, b) => b.score - a.score);

  // Pass if no beneficial moves remain
  const passThreshold = state.consecutivePasses === 1 ? 8 : -20;
  if (verified[0].score < passThreshold) {
    return { type: 'pass' };
  }

  if (difficulty === 'easy') {
    const poolSize = Math.min(5, verified.length);
    const pick = verified[Math.floor(rng() * poolSize)];
    return { type: 'place', r: pick.r, c: pick.c };
  }

  if (difficulty === 'medium') {
    const poolSize = Math.min(2, verified.length);
    const pick = verified[Math.floor(rng() * poolSize)];
    return { type: 'place', r: pick.r, c: pick.c };
  }

  return { type: 'place', r: verified[0].r, c: verified[0].c };
}
