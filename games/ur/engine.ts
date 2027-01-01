import { range, sum, type Rng } from '../../shared/util';

/** Steps along a player's path: 0 = not on the board yet, 1–14 = squares, 15 = home. Steps 5–12 are shared. */
export const HOME = 15;
export const PIECES = 7;
export const ROSETTES = [4, 8, 14];

export interface UrState {
  pieces: [number[], number[]];
  turn: 0 | 1;
  /** The four throwing sticks, each 0 or 1; null before the throw. */
  dice: number[] | null;
  winner: number;
}

/** Row and column of a step on the 3 × 8 board; the first player uses the bottom row. */
export function squareOf(player: number, step: number): [number, number] {
  const side = player === 0 ? 2 : 0;
  if (step <= 4) return [side, 4 - step];
  if (step <= 12) return [1, step - 5];
  return [side, 20 - step];
}

export const newUr = (): UrState => ({ pieces: [range(PIECES).map(() => 0), range(PIECES).map(() => 0)], turn: 0, dice: null, winner: -1 });
export const throwUr = (s: UrState, rng: Rng = Math.random): UrState => ({ ...s, dice: range(4).map(() => (rng() < 0.5 ? 0 : 1)) });
const isShared = (step: number) => step > 4 && step < 13;

/** Pieces that can move by `roll`; of several on the same step only the first is listed. */
export function urMoves(s: UrState, roll = sum(s.dice ?? [])): number[] {
  if (!roll || s.winner >= 0) return [];
  const own = s.pieces[s.turn];
  const other = s.pieces[1 - s.turn];
  return range(PIECES).filter((k) => {
    const to = own[k] + roll;
    if (own.indexOf(own[k]) !== k || to > HOME) return false;
    if (to === HOME) return true;
    // The rosette in the middle protects whoever stands on it.
    return !own.includes(to) && !(to === 8 && other.includes(8));
  });
}

export function moveUr(s: UrState, k: number): { next: UrState; captured: boolean } {
  const to = s.pieces[s.turn][k] + sum(s.dice!);
  const own = s.pieces[s.turn].map((x, i) => (i === k ? to : x));
  const captured = isShared(to) && s.pieces[1 - s.turn].includes(to);
  const other = s.pieces[1 - s.turn].map((x) => (captured && x === to ? 0 : x));
  const won = own.every((x) => x === HOME);
  return {
    captured,
    next: {
      pieces: s.turn ? [other, own] : [own, other],
      turn: won || ROSETTES.includes(to) ? s.turn : ((1 - s.turn) as 0 | 1),
      dice: null,
      winner: won ? s.turn : -1,
    },
  };
}
export const passUr = (s: UrState): UrState => ({ ...s, dice: null, turn: (1 - s.turn) as 0 | 1 });

/** Chances of throwing 0 to 4. */
const ODDS = [1 / 16, 4 / 16, 6 / 16, 4 / 16, 1 / 16];

/** Positive values favour the first player. */
function evaluate(s: UrState): number {
  if (s.winner >= 0) return s.winner ? -1000 : 1000;
  const side = (p: number) =>
    sum(
      s.pieces[p].map((x) => {
        let v = x + (x > 0 ? 1 : 0) + (x === HOME ? 4 : 0) + (x === 8 ? 3 : 0);
        if (isShared(x) && x !== 8) {
          // Chance of being hit on the next throw.
          for (let d = 1; d < 5; d++) if (s.pieces[1 - p].includes(x - d)) v -= ODDS[d] * x * 0.8;
        }
        return v;
      }),
    );
  return side(0) - side(1);
}

/** Average value before a throw. */
function expected(s: UrState, depth: number): number {
  if (s.winner >= 0 || depth === 0) return evaluate(s);
  return sum(
    ODDS.map((odds, roll) => {
      const thrown = { ...s, dice: [roll, 0, 0, 0] };
      const moves = urMoves(thrown);
      if (!moves.length) return odds * expected(passUr(thrown), depth - 1);
      const values = moves.map((k) => expected(moveUr(thrown, k).next, depth - 1));
      return odds * (s.turn ? Math.min(...values) : Math.max(...values));
    }),
  );
}

/** The piece the AI moves; there must be at least one legal move. */
export function chooseUr(s: UrState, level: number, rng: Rng = Math.random): number {
  const moves = urMoves(s);
  if (level === 1 && rng() < 0.45) return moves[Math.floor(rng() * moves.length)];
  const sign = s.turn ? -1 : 1;
  const value = (k: number) => sign * expected(moveUr(s, k).next, [0, 1, 3][level - 1]);
  return moves.map((k) => ({ k, v: value(k) })).sort((a, b) => b.v - a.v)[0].k;
}
