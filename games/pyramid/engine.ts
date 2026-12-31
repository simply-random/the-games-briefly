import { lowRank, newDeck, type Card } from '../../shared/cards';
import { range, type Rng } from '../../shared/util';

export interface PyramidState {
  /** 28 cards row by row, null once removed. */
  cards: (Card | null)[];
  stock: Card[];
  waste: Card[];
  redeals: number;
  removed: number;
}

export const ROW_OF = range(7).flatMap((r) => range(r + 1).map(() => r));
export const isFree = (cards: readonly (Card | null)[], i: number): boolean =>
  cards[i] !== null && (i >= 21 || (cards[i + ROW_OF[i] + 1] === null && cards[i + ROW_OF[i] + 2] === null));

export function newPyramid(redeals = 2, rng: Rng = Math.random): PyramidState {
  const deck = newDeck(rng);
  return { cards: deck.slice(0, 28), stock: deck.slice(28), waste: [], redeals, removed: 0 };
}

/** 0–27 is a pyramid card, -1 the top of the waste pile. */
export type Spot = number;
export const cardAt = (s: PyramidState, spot: Spot): Card | null =>
  spot === -1 ? (s.waste[s.waste.length - 1] ?? null) : isFree(s.cards, spot) ? s.cards[spot] : null;

/** Removes a king alone or two cards adding up to 13; null when that is not allowed. */
export function removeCards(s: PyramidState, a: Spot, b?: Spot): PyramidState | null {
  const spots = b === undefined ? [a] : [a, b];
  const cards = spots.map((x) => cardAt(s, x));
  if (a === b || cards.some((c) => c === null)) return null;
  if (cards.reduce((n: number, c) => n + lowRank(c!), 0) !== 13) return null;
  return {
    ...s,
    cards: s.cards.map((c, i) => (spots.includes(i) ? null : c)),
    waste: spots.includes(-1) ? s.waste.slice(0, -1) : s.waste,
    removed: s.removed + spots.length,
  };
}

export function drawPyramid(s: PyramidState): PyramidState | null {
  if (s.stock.length) return { ...s, stock: s.stock.slice(0, -1), waste: [...s.waste, s.stock[s.stock.length - 1]] };
  if (!s.redeals || !s.waste.length) return null;
  return { ...s, stock: [...s.waste].reverse(), waste: [], redeals: s.redeals - 1 };
}

export const pyramidWon = (s: PyramidState): boolean => s.cards.every((c) => c === null);

export function findPair(s: PyramidState): Spot[] | null {
  const spots = [...range(28), -1].filter((x) => cardAt(s, x) !== null);
  for (const a of spots) {
    if (lowRank(cardAt(s, a)!) === 13) return [a];
    for (const b of spots) if (b > a && lowRank(cardAt(s, a)!) + lowRank(cardAt(s, b)!) === 13) return [a, b];
    if (a !== -1 && s.waste.length && lowRank(cardAt(s, a)!) + lowRank(cardAt(s, -1)!) === 13) return [a, -1];
  }
  return null;
}
export const pyramidStuck = (s: PyramidState): boolean =>
  !pyramidWon(s) && !findPair(s) && !s.stock.length && (!s.redeals || !s.waste.length);
