import { newDeck, rankOf, suitOf, type Card } from '../../shared/cards';
import type { Rng } from '../../shared/util';

/** Hands from best to worst with the payout per credit (full-pay "9/6 Jacks or Better"). */
export const PAYS = [
  ['royal', 250],
  ['straightFlush', 50],
  ['four', 25],
  ['fullHouse', 9],
  ['flush', 6],
  ['straight', 4],
  ['three', 3],
  ['twoPair', 2],
  ['jacks', 1],
] as const;
export type PokerHand = (typeof PAYS)[number][0];

export function rankPoker(cards: readonly Card[]): PokerHand | null {
  const ranks = cards.map(rankOf).sort((a, b) => a - b);
  const counts = new Map<number, number>();
  for (const r of ranks) counts.set(r, (counts.get(r) ?? 0) + 1);
  const groups = [...counts.values()].sort((a, b) => b - a);
  const flush = cards.every((c) => suitOf(c) === suitOf(cards[0]));
  const wheel = ranks.join() === '0,1,2,3,12';
  const straight = groups.length === 5 && (ranks[4] - ranks[0] === 4 || wheel);
  if (flush && straight) return ranks[0] === 8 ? 'royal' : 'straightFlush';
  if (groups[0] === 4) return 'four';
  if (groups[0] === 3 && groups[1] === 2) return 'fullHouse';
  if (flush) return 'flush';
  if (straight) return 'straight';
  if (groups[0] === 3) return 'three';
  if (groups[0] === 2 && groups[1] === 2) return 'twoPair';
  if ([...counts].some(([r, n]) => n === 2 && r >= 9)) return 'jacks';
  return null;
}

/** Credits won; a royal flush pays 800 per credit when all five are bet. */
export function payout(hand: PokerHand | null, bet: number): number {
  if (!hand) return 0;
  if (hand === 'royal' && bet === 5) return 4000;
  return PAYS.find(([name]) => name === hand)![1] * bet;
}

export const dealPoker = (rng: Rng = Math.random): { hand: Card[]; rest: Card[] } => {
  const deck = newDeck(rng);
  return { hand: deck.slice(0, 5), rest: deck.slice(5, 10) };
};
export const drawPoker = (hand: readonly Card[], held: readonly boolean[], rest: readonly Card[]): Card[] =>
  hand.map((c, i) => (held[i] ? c : rest[i]));
