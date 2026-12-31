import { range, shuffled, type Rng } from './util';

/** 0–51: suit = floor(card / 13) in the order ♣ ♦ ♠ ♥, rank = card % 13 with 0 = two … 12 = ace. */
export type Card = number;

export const CLUBS = 0;
export const DIAMONDS = 1;
export const SPADES = 2;
export const HEARTS = 3;
export const SUITS = '♣♦♠♥';
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

export const suitOf = (c: Card): number => Math.floor(c / 13);
/** Rank with aces high: 0 = two … 12 = ace. */
export const rankOf = (c: Card): number => c % 13;
/** Rank with aces low: 1 = ace … 13 = king. */
export const lowRank = (c: Card): number => (rankOf(c) === 12 ? 1 : rankOf(c) + 2);
export const cardOf = (suit: number, rank: number): Card => suit * 13 + rank;
export const cardName = (c: Card): string => RANKS[rankOf(c)] + SUITS[suitOf(c)];
export const rankName = (c: Card): string => RANKS[rankOf(c)];
export const isRed = (c: Card): boolean => suitOf(c) === DIAMONDS || suitOf(c) === HEARTS;

export const newDeck = (rng: Rng = Math.random): Card[] => shuffled(range(52), rng);
export const sortHand = (hand: readonly Card[]): Card[] => [...hand].sort((a, b) => a - b);

/** Index within the trick of the winning card; card 0 set the suit. */
export function trickWinner(trick: readonly Card[], trump = -1): number {
  let best = 0;
  trick.forEach((c, i) => {
    const b = trick[best];
    if (suitOf(c) === suitOf(b) ? rankOf(c) > rankOf(b) : suitOf(c) === trump) best = i;
  });
  return best;
}
