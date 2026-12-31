import { newDeck, rankOf, sortHand, suitOf, type Card } from '../../shared/cards';
import { range, shuffled, sum, type Rng } from '../../shared/util';

export const isEight = (c: Card): boolean => rankOf(c) === 6;
export const penalty = (c: Card): number => (isEight(c) ? 50 : rankOf(c) === 12 ? 1 : Math.min(10, rankOf(c) + 2));

export interface EightsState {
  hands: Card[][];
  stock: Card[];
  pile: Card[];
  suit: number;
  turn: number;
  /** The current player already drew this turn. */
  drew: boolean;
  /** Consecutive turns without a play, to detect a blocked game. */
  passes: number;
  winner: number;
}

export function newEights(players: number, rng: Rng = Math.random): EightsState {
  const deck = newDeck(rng);
  const size = players === 2 ? 7 : 5;
  const hands = range(players).map((p) => sortHand(deck.slice(p * size, (p + 1) * size)));
  const rest = deck.slice(players * size);
  const start = rest.findIndex((c) => !isEight(c));
  const [top] = rest.splice(start, 1);
  return { hands, stock: rest, pile: [top], suit: suitOf(top), turn: 0, drew: false, passes: 0, winner: -1 };
}

export const topCard = (s: EightsState): Card => s.pile[s.pile.length - 1];
export const canPlay = (s: EightsState, c: Card): boolean =>
  isEight(c) || suitOf(c) === s.suit || rankOf(c) === rankOf(topCard(s));

export function playEight(s: EightsState, card: Card, suit = suitOf(card)): EightsState {
  const hands = s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h));
  return {
    ...s,
    hands,
    pile: [...s.pile, card],
    suit,
    turn: (s.turn + 1) % s.hands.length,
    drew: false,
    passes: 0,
    winner: hands[s.turn].length ? -1 : s.turn,
  };
}

/** Draws one card, reshuffling the pile under its top card when the stock is empty. */
export function drawEight(s: EightsState, rng: Rng = Math.random): EightsState {
  let { stock, pile } = s;
  if (!stock.length && pile.length > 1) {
    stock = shuffled(pile.slice(0, -1), rng);
    pile = pile.slice(-1);
  }
  if (!stock.length) return { ...s, drew: true };
  const card = stock[stock.length - 1];
  return {
    ...s,
    stock: stock.slice(0, -1),
    pile,
    hands: s.hands.map((h, p) => (p === s.turn ? sortHand([...h, card]) : h)),
    drew: true,
  };
}

export function passEight(s: EightsState): EightsState {
  const passes = s.passes + 1;
  const next = { ...s, turn: (s.turn + 1) % s.hands.length, drew: false, passes };
  if (passes < s.hands.length * 2 || s.stock.length || s.pile.length > 1) return next;
  const costs = s.hands.map((h) => sum(h.map(penalty)));
  return { ...next, winner: costs.indexOf(Math.min(...costs)) };
}

export function eightsAI(s: EightsState, rng: Rng = Math.random): EightsState {
  const hand = s.hands[s.turn];
  const plays = hand.filter((c) => canPlay(s, c));
  const count = (suit: number) => hand.filter((c) => suitOf(c) === suit && !isEight(c)).length;
  const plain = plays.filter((c) => !isEight(c));
  if (plain.length) {
    const value = (c: Card) => count(suitOf(c)) * 3 + penalty(c);
    return playEight(s, plain.reduce((a, b) => (value(b) > value(a) ? b : a)));
  }
  if (plays.length) return playEight(s, plays[0], range(4).reduce((a, b) => (count(b) > count(a) ? b : a)));
  return s.drew ? passEight(s) : drawEight(s, rng);
}
