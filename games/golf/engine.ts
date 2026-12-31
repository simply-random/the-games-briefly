import { lowRank, newDeck, type Card } from '../../shared/cards';
import { range, sum, type Rng } from '../../shared/util';

export interface GolfState {
  columns: Card[][];
  stock: Card[];
  pile: Card[];
  /** Whether kings and aces are neighbours. */
  wrap: boolean;
}

/** Whether some order of play clears the deal; gives up as "no" after `maxStates` positions. */
export function golfWinnable(s: GolfState, maxStates = 60000): boolean {
  const columns = s.columns.map((c) => c.map(lowRank));
  const stock = s.stock.map(lowRank);
  const height = columns.map((c) => c.length);
  const seen = new Set<number>();
  const visit = (left: number, drawn: number, top: number): boolean => {
    if (!left) return true;
    const key = height.reduce((k, h) => k * 6 + h, drawn * 16 + top);
    if (seen.has(key) || seen.size >= maxStates) return false;
    seen.add(key);
    for (let c = 0; c < 7; c++) {
      if (!height[c]) continue;
      const rank = columns[c][height[c] - 1];
      const gap = Math.abs(rank - top);
      if (gap !== 1 && !(s.wrap && gap === 12)) continue;
      height[c]--;
      const won = visit(left - 1, drawn, rank);
      height[c]++;
      if (won) return true;
    }
    return drawn < stock.length && visit(left, drawn + 1, stock[stock.length - 1 - drawn]);
  };
  return visit(golfLeft(s), 0, lowRank(s.pile[s.pile.length - 1]));
}

/** Deals until the game can be won. */
export function newGolf(wrap: boolean, rng: Rng = Math.random): GolfState {
  for (let k = 1; ; k++) {
    const deck = newDeck(rng);
    const s = { columns: range(7).map((c) => deck.slice(c * 5, c * 5 + 5)), pile: [deck[35]], stock: deck.slice(36), wrap };
    if (k === 40 || golfWinnable(s)) return s;
  }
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
