import { newDeck, rankOf, type Card } from '../../shared/cards';
import { range, type Rng } from '../../shared/util';

export interface PeaksState {
  /** 28 cards in rows of 3, 6, 9 and 10; null once removed. */
  cards: (Card | null)[];
  stock: Card[];
  pile: Card[];
  streak: number;
  score: number;
}

/** Cards that lie on top of each card. */
export const COVERS: number[][] = [
  ...range(3).map((p) => [3 + p * 2, 4 + p * 2]),
  ...range(6).map((i) => [9 + i + Math.floor(i / 2), 10 + i + Math.floor(i / 2)]),
  ...range(9).map((i) => [18 + i, 19 + i]),
  ...range(10).map(() => []),
];
/** Column of each card in half-card steps, for the layout. */
export const COLUMN: number[] = [
  ...range(3).map((p) => 3 + p * 6),
  ...range(6).map((i) => 2 + i * 2 + Math.floor(i / 2) * 2),
  ...range(9).map((i) => 1 + i * 2),
  ...range(10).map((i) => i * 2),
];
export const ROW: number[] = range(28).map((i) => (i < 3 ? 0 : i < 9 ? 1 : i < 18 ? 2 : 3));

export const isOpen = (cards: readonly (Card | null)[], i: number): boolean =>
  cards[i] !== null && COVERS[i].every((k) => cards[k] === null);

/** One rank up or down, with ace next to both king and two. */
export const adjacent = (a: Card, b: Card): boolean => [1, 12].includes(Math.abs(rankOf(a) - rankOf(b)));

export function newPeaks(rng: Rng = Math.random): PeaksState {
  const deck = newDeck(rng);
  return { cards: deck.slice(0, 28), pile: [deck[28]], stock: deck.slice(29), streak: 0, score: 0 };
}

export function takePeak(s: PeaksState, i: number): PeaksState | null {
  const card = s.cards[i];
  if (card === null || !isOpen(s.cards, i) || !adjacent(card, s.pile[s.pile.length - 1])) return null;
  const cards = s.cards.map((c, k) => (k === i ? null : c));
  const streak = s.streak + 1;
  const peak = i < 3 ? 15 * cards.slice(0, 3).filter((c) => c === null).length : 0;
  return { ...s, cards, pile: [...s.pile, card], streak, score: s.score + streak + peak };
}

export const drawPeak = (s: PeaksState): PeaksState | null =>
  s.stock.length
    ? { ...s, pile: [...s.pile, s.stock[s.stock.length - 1]], stock: s.stock.slice(0, -1), streak: 0, score: Math.max(0, s.score - 2) }
    : null;

export const peaksWon = (s: PeaksState): boolean => s.cards.every((c) => c === null);
export const peakMoves = (s: PeaksState): number[] => range(28).filter((i) => takePeak(s, i));
export const peaksStuck = (s: PeaksState): boolean => !peaksWon(s) && !s.stock.length && !peakMoves(s).length;
