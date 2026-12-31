import { lowRank, newDeck, type Card } from '../../shared/cards';
import { range, sum, type Rng } from '../../shared/util';

export interface GolfState {
  columns: Card[][];
  stock: Card[];
  pile: Card[];
  /** Whether kings and aces are neighbours. */
  wrap: boolean;
}

export function newGolf(wrap: boolean, rng: Rng = Math.random): GolfState {
  const deck = newDeck(rng);
  return { columns: range(7).map((c) => deck.slice(c * 5, c * 5 + 5)), pile: [deck[35]], stock: deck.slice(36), wrap };
}

export function takeGolf(s: GolfState, col: number): GolfState | null {
  const column = s.columns[col];
  if (!column.length) return null;
  const card = column[column.length - 1];
  const gap = Math.abs(lowRank(card) - lowRank(s.pile[s.pile.length - 1]));
  if (gap !== 1 && !(s.wrap && gap === 12)) return null;
  return { ...s, columns: s.columns.map((c, i) => (i === col ? c.slice(0, -1) : c)), pile: [...s.pile, card] };
}

export const drawGolf = (s: GolfState): GolfState | null =>
  s.stock.length ? { ...s, pile: [...s.pile, s.stock[s.stock.length - 1]], stock: s.stock.slice(0, -1) } : null;

export const golfLeft = (s: GolfState): number => sum(s.columns.map((c) => c.length));
export const golfMoves = (s: GolfState): number[] => range(7).filter((c) => takeGolf(s, c));
export const golfOver = (s: GolfState): boolean => golfLeft(s) === 0 || (!s.stock.length && !golfMoves(s).length);
