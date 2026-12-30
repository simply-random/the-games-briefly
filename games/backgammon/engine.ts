export type BackgammonPlayer = 1 | 2;
export type BackgammonDifficulty = 'easy' | 'medium' | 'hard';
export type BackgammonSource = number | 'bar';
export type BackgammonDest = number | 'off';

export interface BackgammonMove {
  from: BackgammonSource;
  to: BackgammonDest;
  die: number;
}

export interface BackgammonState {
  /** 24 points (0..23). Positive = Player 1 (moves 23 -> 0), Negative = Player 2 (moves 0 -> 23). */
  points: number[];
  bar: { 1: number; 2: number };
  borneOff: { 1: number; 2: number };
  turn: BackgammonPlayer;
  dice: [number, number] | null;
  remainingDice: number[];
  phase: 'roll' | 'move';
  over: boolean;
  winner: BackgammonPlayer | null;
  notice: string | null;
  lastMove: BackgammonMove | null;
}

export function createBackgammonState(): BackgammonState {
  const points = Array<number>(24).fill(0);
  // Player 1 (+): moves 23 -> 0, home board 0..5
  points[23] = 2;
  points[12] = 5;
  points[7] = 3;
  points[5] = 5;
  // Player 2 (-): moves 0 -> 23, home board 18..23
  points[0] = -2;
  points[11] = -5;
  points[16] = -3;
  points[18] = -5;

  return {
    points,
    bar: { 1: 0, 2: 0 },
    borneOff: { 1: 0, 2: 0 },
    turn: 1,
    dice: null,
    remainingDice: [],
    phase: 'roll',
    over: false,
    winner: null,
    notice: null,
    lastMove: null,
  };
}

export function getPipCounts(state: Pick<BackgammonState, 'points' | 'bar'>): { p1: number; p2: number } {
  let p1 = state.bar[1] * 25;
  let p2 = state.bar[2] * 25;
  for (let i = 0; i < 24; i++) {
    const v = state.points[i];
    if (v > 0) p1 += v * (i + 1);
    else if (v < 0) p2 += -v * (24 - i);
  }
  return { p1, p2 };
}

export function canBearOff(
  points: ReadonlyArray<number>,
  bar: { 1: number; 2: number },
  player: BackgammonPlayer,
): boolean {
  if (bar[player] > 0) return false;
  if (player === 1) {
    for (let i = 6; i < 24; i++) {
      if (points[i] > 0) return false;
    }
    return true;
  } else {
    for (let i = 0; i < 18; i++) {
      if (points[i] < 0) return false;
    }
    return true;
  }
}

function isPointOpenFor(points: ReadonlyArray<number>, idx: number, player: BackgammonPlayer): boolean {
  const v = points[idx];
  return player === 1 ? v >= -1 : v <= 1;
}

function getSingleDieMoves(
  points: ReadonlyArray<number>,
  bar: { 1: number; 2: number },
  player: BackgammonPlayer,
  die: number,
): BackgammonMove[] {
  const moves: BackgammonMove[] = [];

  if (bar[player] > 0) {
    const dest = player === 1 ? 24 - die : die - 1;
    if (isPointOpenFor(points, dest, player)) {
      moves.push({ from: 'bar', to: dest, die });
    }
    return moves;
  }

  const bearingOff = canBearOff(points, bar, player);

  if (player === 1) {
    // Furthest occupied home point for Player 1
    let furthest = -1;
    if (bearingOff) {
      for (let i = 5; i >= 0; i--) {
        if (points[i] > 0) {
          furthest = i;
          break;
        }
      }
    }

    for (let i = 23; i >= 0; i--) {
      if (points[i] <= 0) continue;
      const dest = i - die;
      if (dest >= 0) {
        if (isPointOpenFor(points, dest, 1)) {
          moves.push({ from: i, to: dest, die });
        }
      } else if (bearingOff) {
        if (dest === -1 || i === furthest) {
          moves.push({ from: i, to: 'off', die });
        }
      }
    }
  } else {
    // Furthest occupied home point for Player 2
    let furthest = 24;
    if (bearingOff) {
      for (let i = 18; i < 24; i++) {
        if (points[i] < 0) {
          furthest = i;
          break;
        }
      }
    }

    for (let i = 0; i < 24; i++) {
      if (points[i] >= 0) continue;
      const dest = i + die;
      if (dest < 24) {
        if (isPointOpenFor(points, dest, 2)) {
          moves.push({ from: i, to: dest, die });
        }
      } else if (bearingOff) {
        if (dest === 24 || i === furthest) {
          moves.push({ from: i, to: 'off', die });
        }
      }
    }
  }

  return moves;
}

interface RawBoard {
  points: number[];
  bar: { 1: number; 2: number };
  borneOff: { 1: number; 2: number };
}

function applyRawMove(board: RawBoard, player: BackgammonPlayer, move: BackgammonMove): RawBoard {
  const points = [...board.points];
  const bar = { ...board.bar };
  const borneOff = { ...board.borneOff };
  const opp: BackgammonPlayer = player === 1 ? 2 : 1;

  if (move.from === 'bar') {
    bar[player] -= 1;
  } else {
    points[move.from] += player === 1 ? -1 : 1;
  }

  if (move.to === 'off') {
    borneOff[player] += 1;
  } else {
    // Hit opponent blot?
    if ((player === 1 && points[move.to] === -1) || (player === 2 && points[move.to] === 1)) {
      points[move.to] = 0;
      bar[opp] += 1;
    }
    points[move.to] += player === 1 ? 1 : -1;
  }

  return { points, bar, borneOff };
}

function boardKey(board: RawBoard, remaining: number[]): string {
  return `${board.points.join(',')}|${board.bar[1]},${board.bar[2]}|${remaining.join(',')}`;
}

export interface TurnSequence {
  moves: BackgammonMove[];
  result: RawBoard;
}

/**
 * Generates all maximal legal turn sequences for the current remaining dice.
 * Enforces official Backgammon rules:
 *  - Must use the maximum number of dice possible.
 *  - If only one of two distinct dice can be played, must play the higher die.
 */
export function getAllTurnSequences(state: BackgammonState): TurnSequence[] {
  if (state.over || state.phase !== 'move' || state.remainingDice.length === 0) return [];

  const initial: RawBoard = {
    points: state.points,
    bar: state.bar,
    borneOff: state.borneOff,
  };

  const results: TurnSequence[] = [];
  const visited = new Set<string>();

  const dfs = (board: RawBoard, remaining: number[], path: BackgammonMove[]) => {
    const key = boardKey(board, remaining);
    if (visited.has(key)) return;
    visited.add(key);

    if (remaining.length === 0 || board.borneOff[state.turn] >= 15) {
      if (path.length > 0) {
        results.push({ moves: path, result: board });
      }
      return;
    }

    const triedDice = new Set<number>();
    let anyMove = false;

    for (let i = 0; i < remaining.length; i++) {
      const die = remaining[i];
      if (triedDice.has(die)) continue;
      triedDice.add(die);

      const moves = getSingleDieMoves(board.points, board.bar, state.turn, die);
      if (moves.length === 0) continue;

      anyMove = true;
      const nextRem = [...remaining.slice(0, i), ...remaining.slice(i + 1)];
      for (const m of moves) {
        const nextBoard = applyRawMove(board, state.turn, m);
        dfs(nextBoard, nextRem, [...path, m]);
      }
    }

    if (!anyMove && path.length > 0) {
      results.push({ moves: path, result: board });
    }
  };

  dfs(initial, state.remainingDice, []);
  if (results.length === 0) return [];

  let maxLen = 0;
  for (const seq of results) {
    if (seq.moves.length > maxLen) maxLen = seq.moves.length;
  }

  let filtered = results.filter((s) => s.moves.length === maxLen);

  // If only 1 die can be played out of 2 distinct dice, must play the higher die
  if (maxLen === 1 && state.remainingDice.length === 2 && state.remainingDice[0] !== state.remainingDice[1]) {
    const maxDie = Math.max(...filtered.map((s) => s.moves[0].die));
    filtered = filtered.filter((s) => s.moves[0].die === maxDie);
  }

  return filtered;
}

/** Returns all legal single-step moves available right now (respecting max-dice rules). */
export function getLegalMoves(state: BackgammonState): BackgammonMove[] {
  const sequences = getAllTurnSequences(state);
  const seen = new Set<string>();
  const moves: BackgammonMove[] = [];

  for (const seq of sequences) {
    const m = seq.moves[0];
    const key = `${m.from}->${m.to}:${m.die}`;
    if (!seen.has(key)) {
      seen.add(key);
      moves.push(m);
    }
  }
  return moves;
}

export function rollDice(
  state: BackgammonState,
  rng: () => number = Math.random,
): BackgammonState {
  if (state.over || state.phase !== 'roll') return state;

  const d1 = Math.floor(rng() * 6) + 1;
  const d2 = Math.floor(rng() * 6) + 1;
  const remainingDice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];

  const candidate: BackgammonState = {
    ...state,
    dice: [d1, d2],
    remainingDice,
    phase: 'move',
    notice: null,
  };

  if (getLegalMoves(candidate).length === 0) {
    const opp: BackgammonPlayer = state.turn === 1 ? 2 : 1;
    const who = state.turn === 1 ? 'Light' : 'Dark';
    return {
      ...candidate,
      turn: opp,
      remainingDice: [],
      phase: 'roll',
      notice: `${who} rolled ${d1}–${d2} with no legal moves — turn passed!`,
    };
  }

  return candidate;
}

export function applyBackgammonMove(state: BackgammonState, move: BackgammonMove): BackgammonState {
  if (state.over || state.phase !== 'move') return state;

  const legal = getLegalMoves(state);
  const matched = legal.find((m) => m.from === move.from && m.to === move.to && m.die === move.die);
  if (!matched) return state;

  const dieIdx = state.remainingDice.indexOf(matched.die);
  if (dieIdx === -1) return state;

  const nextBoard = applyRawMove(
    { points: state.points, bar: state.bar, borneOff: state.borneOff },
    state.turn,
    matched,
  );
  const nextRem = [
    ...state.remainingDice.slice(0, dieIdx),
    ...state.remainingDice.slice(dieIdx + 1),
  ];

  if (nextBoard.borneOff[state.turn] >= 15) {
    return {
      ...state,
      ...nextBoard,
      remainingDice: [],
      over: true,
      winner: state.turn,
      notice: null,
      lastMove: matched,
    };
  }

  const opp: BackgammonPlayer = state.turn === 1 ? 2 : 1;

  if (nextRem.length === 0) {
    return {
      ...state,
      ...nextBoard,
      turn: opp,
      remainingDice: [],
      phase: 'roll',
      notice: null,
      lastMove: matched,
    };
  }

  const midState: BackgammonState = {
    ...state,
    ...nextBoard,
    remainingDice: nextRem,
    notice: null,
    lastMove: matched,
  };

  if (getLegalMoves(midState).length === 0) {
    const who = state.turn === 1 ? 'Light' : 'Dark';
    return {
      ...midState,
      turn: opp,
      remainingDice: [],
      phase: 'roll',
      notice: `${who} had no more legal moves — turn passed!`,
    };
  }

  return midState;
}

function evaluateBoard(board: RawBoard, player: BackgammonPlayer): number {
  const opp: BackgammonPlayer = player === 1 ? 2 : 1;
  const pips = getPipCounts(board);
  const myPip = player === 1 ? pips.p1 : pips.p2;
  const oppPip = opp === 1 ? pips.p1 : pips.p2;

  let score = (oppPip - myPip) * 1.4;
  score += board.borneOff[player] * 35;
  score += board.bar[opp] * 48;
  score -= board.bar[player] * 55;

  let consecutive = 0;
  let maxPrime = 0;

  for (let i = 0; i < 24; i++) {
    const v = board.points[i];
    const mine = player === 1 ? v : -v;
    const isHome = player === 1 ? i <= 5 : i >= 18;

    if (mine >= 2) {
      // Made point (safe anchor / block)
      score += isHome ? 16 : 9;
      if (mine > 5) score -= (mine - 5) * 3; // avoid over-stacking
      consecutive++;
      if (consecutive > maxPrime) maxPrime = consecutive;
    } else {
      consecutive = 0;
      if (mine === 1) {
        // Exposed blot penalty (higher if opponent has checkers ahead that can hit it)
        let danger = false;
        if (player === 1) {
          if (board.bar[2] > 0 && i <= 5) danger = true;
          for (let j = 0; j < i; j++) {
            if (board.points[j] < 0) {
              danger = true;
              break;
            }
          }
        } else {
          if (board.bar[1] > 0 && i >= 18) danger = true;
          for (let j = i + 1; j < 24; j++) {
            if (board.points[j] > 0) {
              danger = true;
              break;
            }
          }
        }
        score -= danger ? (isHome ? 22 : 16) : 3;
      }
    }
  }

  // Prime bonus (consecutive made points block opponent)
  if (maxPrime >= 3) score += maxPrime * 8;

  return score;
}

/**
 * Evaluates full-turn sequences and returns the chosen sequence of moves for the AI.
 */
export function chooseBackgammonAI(
  state: BackgammonState,
  difficulty: BackgammonDifficulty,
  rng: () => number = Math.random,
): BackgammonMove[] {
  const sequences = getAllTurnSequences(state);
  if (sequences.length === 0) return [];

  if (difficulty === 'easy') {
    return sequences[Math.floor(rng() * sequences.length)].moves;
  }

  const scored = sequences.map((seq) => ({
    seq,
    score: evaluateBoard(seq.result, state.turn) + (difficulty === 'medium' ? (rng() - 0.5) * 18 : 0),
  }));
  scored.sort((a, b) => b.score - a.score);

  return scored[0].seq.moves;
}
