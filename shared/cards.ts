import { range, shuffled, type Rng } from './util';

/** 0–51: suit = floor(card / 13) in the order ♣ ♦ ♠ ♥, rank = card % 13 with 0 = two … 12 = ace. */
export type Card = number;

export const CLUBS = 0;
export const DIAMONDS = 1;
export const SPADES = 2;
export const HEARTS = 3;
export const SUITS = '♣♦♠♥';
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

/** Jokers, for games that add them to the deck. */
export const SMALL_JOKER = 52;
export const BIG_JOKER = 53;
export const isJoker = (c: Card): boolean => c >= SMALL_JOKER;

export const suitOf = (c: Card): number => Math.floor(c / 13);
/** Rank with aces high: 0 = two … 12 = ace. */
export const rankOf = (c: Card): number => c % 13;
/** Rank with aces low: 1 = ace … 13 = king. */
export const lowRank = (c: Card): number => (rankOf(c) === 12 ? 1 : rankOf(c) + 2);
export const cardOf = (suit: number, rank: number): Card => suit * 13 + rank;
export const cardName = (c: Card): string => (isJoker(c) ? (c === BIG_JOKER ? 'Joker ★' : 'Joker ☆') : RANKS[rankOf(c)] + SUITS[suitOf(c)]);
export const rankName = (c: Card): string => RANKS[rankOf(c)];
export const isRed = (c: Card): boolean => suitOf(c) === DIAMONDS || suitOf(c) === HEARTS || c === BIG_JOKER;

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

/** Cards of `hand` that may be played to this trick. */
export function followSuit(hand: readonly Card[], trick: readonly Card[]): Card[] {
  const same = trick.length ? hand.filter((c) => suitOf(c) === suitOf(trick[0])) : [];
  return same.length ? same : [...hand];
}

/** Deals unseen cards at random to seats that need `need[seat]` more, where `allowed` rules out known voids. */
export function dealUnseen(pool: readonly Card[], need: readonly number[], allowed: (seat: number, c: Card) => boolean, rng: Rng): Card[][] {
  const choices = new Map(pool.map((c) => [c, range(need.length).filter((p) => need[p] > 0 && allowed(p, c))]));
  for (let attempt = 0; ; attempt++) {
    const hands: Card[][] = need.map(() => []);
    // The cards with the fewest possible owners go first.
    const order = shuffled(pool, rng).sort((a, b) => choices.get(a)!.length - choices.get(b)!.length);
    let spare = pool.length - need.reduce((a, b) => a + b, 0);
    let ok = true;
    for (const c of order) {
      const open = (attempt < 20 ? choices.get(c)! : range(need.length)).filter((p) => hands[p].length < need[p]);
      const slots = open.reduce((n, p) => n + need[p] - hands[p].length, 0);
      let k = Math.floor(rng() * (slots + spare));
      if (k >= slots) {
        if (!spare) {
          ok = false;
          break;
        }
        spare--;
        continue;
      }
      for (const p of open) {
        k -= need[p] - hands[p].length;
        if (k < 0) {
          hands[p].push(c);
          break;
        }
      }
    }
    if (ok) return hands;
  }
}
