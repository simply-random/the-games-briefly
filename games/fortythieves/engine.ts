import { isRed, lowRank, suitOf } from '../../shared/cards';
import { range, shuffled, sum, type Rng } from '../../shared/util';

/** 0–103 for two decks; the face is the number modulo 52. */
export type Thief = number;
export const face = (c: Thief): number => c % 52;

export interface FortyState {
  cols: Thief[][];
  stock: Thief[];
  waste: Thief[];
  /** Two foundations per suit, built up from the ace. */
  home: number[];
  /** Columns are built in alternating colours instead of in suit. */
  easy: boolean;
  moves: number;
}
/** Cards move from a column, or from the waste (`col` = -1), to a column or to the foundations (`to` = -1). */
export interface FortyMove {
  col: number;
  at: number;
  to: number;
}
export const DEAL: FortyMove = { col: -2, at: 0, to: -2 };

export function newForty(easy: boolean, rng: Rng = Math.random): FortyState {
  const deck = shuffled(range(104), rng);
  return { cols: range(10).map((k) => deck.slice(k * 4, k * 4 + 4)), stock: deck.slice(40), waste: [], home: Array(8).fill(0), easy, moves: 0 };
}

export function fits(s: FortyState, upper: Thief, lower: Thief): boolean {
  const [a, b] = [face(upper), face(lower)];
  return lowRank(a) === lowRank(b) + 1 && (s.easy ? isRed(a) !== isRed(b) : suitOf(a) === suitOf(b));
}
/** Foundation that takes this card next, or -1. */
export function homeFor(s: FortyState, c: Thief): number {
  const k = suitOf(face(c)) * 2;
  const before = lowRank(face(c)) - 1;
  return s.home[k] === before ? k : s.home[k + 1] === before ? k + 1 : -1;
}
/** Cards from `at` down that hold together. */
const isRun = (s: FortyState, col: readonly Thief[], at: number) => col.slice(at + 1).every((c, i) => fits(s, col[at + i], c));
/** Cards that can move as one, because empty columns can hold them on the way. */
const limit = (s: FortyState, to: number) => 2 ** s.cols.filter((col, k) => !col.length && k !== to).length;

export function canMove(s: FortyState, { col, at, to }: FortyMove): boolean {
  if (col === -2) return s.stock.length > 0;
  const from = col < 0 ? s.waste.slice(-1) : s.cols[col].slice(at);
  if (!from.length || (to >= 0 && col === to)) return false;
  if (to < 0) return from.length === 1 && homeFor(s, from[0]) >= 0;
  if (col >= 0 && (!isRun(s, s.cols[col], at) || from.length > limit(s, to))) return false;
  const top = s.cols[to][s.cols[to].length - 1];
  return top === undefined || fits(s, top, from[0]);
}
export function moveForty(s: FortyState, m: FortyMove): FortyState | null {
  if (!canMove(s, m)) return null;
  if (m.col === -2) return { ...s, stock: s.stock.slice(0, -1), waste: [...s.waste, s.stock[s.stock.length - 1]], moves: s.moves + 1 };
  const moving = m.col < 0 ? s.waste.slice(-1) : s.cols[m.col].slice(m.at);
  const cols = s.cols.map((col, k) => (k === m.col ? col.slice(0, m.at) : k === m.to ? [...col, ...moving] : col));
  const home = m.to < 0 ? s.home.map((n, k) => (k === homeFor(s, moving[0]) ? n + 1 : n)) : s.home;
  return { ...s, cols, home, waste: m.col < 0 ? s.waste.slice(0, -1) : s.waste, moves: s.moves + 1 };
}

/** Useful moves, best first; dealing a card comes last. */
export function fortyMoves(s: FortyState): FortyMove[] {
  const rated: [number, FortyMove][] = [];
  const consider = (col: number, at: number) => {
    for (let to = -1; to < 10; to++) {
      const m = { col, at, to };
      if (!canMove(s, m)) continue;
      const whole = col >= 0 && at === 0;
      // Moving a whole column to an empty one changes nothing, and splitting a run rarely helps.
      if (to >= 0 && !s.cols[to].length && (whole || s.cols.findIndex((c) => !c.length) !== to)) continue;
      if (to >= 0 && col >= 0 && at > 0 && fits(s, s.cols[col][at - 1], s.cols[col][at])) continue;
      rated.push([to < 0 ? 5 : !s.cols[to].length ? 1 : whole ? 4 : col < 0 ? 2 : 3, m]);
    }
  };
  consider(-1, 0);
  s.cols.forEach((col, k) => col.forEach((_, at) => consider(k, at)));
  if (s.stock.length) rated.push([0, DEAL]);
  return rated.sort((a, b) => b[0] - a[0]).map(([, m]) => m);
}
export const fortyWon = (s: FortyState): boolean => sum(s.home) === 104;

/** The next card to put away when all the rest can follow without any other move, else null. */
export function autoForty(s: FortyState): FortyMove | null {
  if (s.stock.length) return null;
  const next = (x: FortyState) => [-1, ...range(10)].map((col) => ({ col, at: col < 0 ? 0 : x.cols[col].length - 1, to: -1 })).find((m) => canMove(x, m));
  const first = next(s);
  let cur = s;
  for (let m = first; m; m = next(cur)) cur = moveForty(cur, m)!;
  return first && fortyWon(cur) ? first : null;
}
