import { randInt, range, type Rng } from '../../shared/util';

/** Steps along a token's own route: -1 = yard, 0–50 = shared track, 51–55 = home lane, 56 = finished. */
export const YARD = -1;
export const HOME = 56;
/** Shared-track squares where tokens cannot be captured. */
export const SAFE = [0, 8, 13, 21, 26, 34, 39, 47];

export interface LudoState {
  /** Colour (0–3) of each player; two players sit opposite each other. */
  colors: number[];
  tokens: number[][];
  turn: number;
  die: number | null;
  sixes: number;
  winner: number;
}

const line = (r: number, c: number, dr: number, dc: number, n: number) =>
  range(n).map((k) => [r + dr * k, c + dc * k] as const);
/** Shared track as [row, column] on a 15 × 15 grid, from the first colour's starting square. */
export const TRACK = [
  ...line(6, 1, 0, 1, 5), ...line(5, 6, -1, 0, 6), [0, 7] as const, ...line(0, 8, 1, 0, 6), ...line(6, 9, 0, 1, 6),
  [7, 14] as const, ...line(8, 14, 0, -1, 6), ...line(9, 8, 1, 0, 6), [14, 7] as const, ...line(14, 6, -1, 0, 6),
  ...line(8, 5, 0, -1, 6), [7, 0] as const, [6, 0] as const,
];
const LANES = [line(7, 1, 0, 1, 6), line(1, 7, 1, 0, 6), line(7, 13, 0, -1, 6), line(13, 7, -1, 0, 6)];

export const trackIndex = (color: number, step: number): number => (color * 13 + step) % 52;
export const squareOf = (color: number, step: number): readonly [number, number] =>
  step > 50 ? LANES[color][step - 51] : TRACK[trackIndex(color, step)];

export const newLudo = (players: number, tokens: number): LudoState => ({
  colors: players === 2 ? [0, 2] : [0, 1, 2, 3],
  tokens: range(players).map(() => range(tokens).map(() => YARD)),
  turn: 0,
  die: null,
  sixes: 0,
  winner: -1,
});

export function movable(s: LudoState): number[] {
  const { die } = s;
  if (die === null || s.winner >= 0) return [];
  return range(s.tokens[s.turn].length).filter((k) => {
    const step = s.tokens[s.turn][k];
    return step === YARD ? die === 6 : step + die <= HOME;
  });
}

const pass = (s: LudoState): LudoState => ({ ...s, die: null, sixes: 0, turn: (s.turn + 1) % s.tokens.length });

/** Rolls the die. A third six in a row ends the turn. */
export function rollLudo(s: LudoState, rng: Rng = Math.random): LudoState {
  const die = 1 + randInt(6, rng);
  return { ...s, die, sixes: die === 6 ? s.sixes + 1 : 0 };
}
export const mustPass = (s: LudoState): boolean => s.die !== null && (s.sixes >= 3 || !movable(s).length);
export const passLudo = (s: LudoState): LudoState => (s.die === 6 && s.sixes < 3 ? { ...s, die: null } : pass(s));

export function moveLudo(s: LudoState, k: number): { next: LudoState; captured: boolean } {
  const me = s.turn;
  const from = s.tokens[me][k];
  const to = from === YARD ? 0 : from + s.die!;
  let captured = false;
  const square = to <= 50 ? trackIndex(s.colors[me], to) : -1;
  const tokens = s.tokens.map((own, p) =>
    own.map((step, j) => {
      if (p === me) return j === k ? to : step;
      if (square < 0 || SAFE.includes(square) || step < 0 || step > 50) return step;
      if (trackIndex(s.colors[p], step) !== square) return step;
      captured = true;
      return YARD;
    }),
  );
  const winner = tokens[me].every((x) => x === HOME) ? me : -1;
  const moved = { ...s, tokens, winner };
  return { next: s.die === 6 ? { ...moved, die: null } : pass(moved), captured };
}

/** Squares behind a token from which an opponent could reach it with one roll. */
function threats(s: LudoState, me: number, step: number): number {
  if (step < 0 || step > 50) return 0;
  const square = trackIndex(s.colors[me], step);
  if (SAFE.includes(square)) return 0;
  let count = 0;
  s.tokens.forEach((own, p) => {
    if (p === me) return;
    for (const x of own) {
      if (x < 0 || x > 50) continue;
      const gap = (square - trackIndex(s.colors[p], x) + 52) % 52;
      if (gap > 0 && gap < 7 && x + gap <= 50) count++;
    }
  });
  return count;
}

export function chooseLudo(s: LudoState): number {
  const value = (k: number) => {
    const from = s.tokens[s.turn][k];
    const { next, captured } = moveLudo(s, k);
    const to = next.tokens[s.turn][k];
    return (
      (captured ? 60 : 0) + (to === HOME ? 40 : 0) + (from === YARD ? 35 : 0) + (to > 50 && from <= 50 ? 25 : 0) +
      (threats(s, s.turn, from) - threats(next, s.turn, to)) * (10 + from * 0.5) + to * 0.2
    );
  };
  return movable(s).reduce((a, b) => (value(b) > value(a) ? b : a));
}
