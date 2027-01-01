import { cardOf, rankOf, suitOf, type Card } from '../../shared/cards';
import { range, shuffled, type Rng } from '../../shared/util';

const JACK = 9;
const ACE = 12;

/** Seats 0 and 2 (you and North) play against seats 1 and 3. */
export interface EuchreState {
  hands: Card[][];
  /** order: take the face-up card's suit as trump? name: name another suit. */
  phase: 'order' | 'name' | 'discard' | 'play' | 'trickEnd' | 'handEnd' | 'over';
  dealer: number;
  turn: number;
  /** The face-up card; its suit may not be named in the second round. */
  upcard: Card;
  trump: number;
  maker: number;
  alone: boolean;
  leader: number;
  trick: Card[];
  /** Who played each card of the trick. */
  by: number[];
  won: number[];
  scores: [number, number];
  /** Points that the last hand gave to each side. */
  gained: [number, number];
  target: number;
}

/** ♣ and ♠ are 0 and 2, ♦ and ♥ are 1 and 3. */
const sameColor = (suit: number) => suit ^ 2;
/** Suit that a card counts as: the jack of trump's colour belongs to trump. */
export const euchreSuit = (c: Card, trump: number): number =>
  rankOf(c) === JACK && trump >= 0 && suitOf(c) === sameColor(trump) ? trump : suitOf(c);

/** Strength within a trick; 0 = cannot win. */
export function power(c: Card, trump: number, led: number): number {
  if (c === cardOf(trump, JACK)) return 40;
  if (euchreSuit(c, trump) === trump) return suitOf(c) === trump ? 20 + rankOf(c) : 39;
  return suitOf(c) === led ? rankOf(c) : 0;
}
const sortEuchre = (hand: Card[], trump: number): Card[] =>
  [...hand].sort((a, b) => {
    const [x, y] = [euchreSuit(a, trump), euchreSuit(b, trump)];
    return x === y ? power(a, trump, x) - power(b, trump, y) : (x === trump ? 9 : x) - (y === trump ? 9 : y);
  });

function deal(dealer: number, scores: [number, number], target: number, rng: Rng): EuchreState {
  const deck = shuffled(range(52).filter((c) => rankOf(c) >= 7), rng);
  return {
    hands: range(4).map((p) => sortEuchre(deck.slice(p * 5, p * 5 + 5), -1)),
    phase: 'order', dealer, turn: (dealer + 1) % 4, upcard: deck[20], trump: -1, maker: -1, alone: false,
    leader: (dealer + 1) % 4, trick: [], by: [], won: [0, 0, 0, 0], scores, gained: [0, 0], target,
  };
}
export const newEuchre = (target = 10, rng: Rng = Math.random): EuchreState => deal(3, [0, 0], target, rng);
export const nextEuchreHand = (s: EuchreState, rng: Rng = Math.random): EuchreState => deal((s.dealer + 1) % 4, s.scores, s.target, rng);

/** Seat that stays out because its partner plays alone, or -1. */
export const idleSeat = (s: EuchreState): number => (s.alone ? (s.maker + 2) % 4 : -1);
const following = (s: EuchreState, seat: number): number => {
  const next = (seat + 1) % 4;
  return next === idleSeat(s) ? (next + 1) % 4 : next;
};

const beginPlay = (s: EuchreState): EuchreState => {
  const leader = following(s, s.dealer);
  return { ...s, phase: 'play', hands: s.hands.map((h) => sortEuchre(h, s.trump)), leader, turn: leader };
};

/** The dealer may not pass in the second round. */
export const mustName = (s: EuchreState): boolean => s.phase === 'name' && s.turn === s.dealer;
export function passEuchre(s: EuchreState): EuchreState {
  if (mustName(s)) return s;
  const turn = (s.turn + 1) % 4;
  return { ...s, turn, phase: s.phase === 'order' && s.turn === s.dealer ? 'name' : s.phase };
}
/** Makes `suit` trump; in the first round the dealer then picks up the face-up card. */
export function makeTrump(s: EuchreState, suit: number, alone: boolean): EuchreState {
  const next: EuchreState = { ...s, trump: suit, maker: s.turn, alone };
  if (s.phase === 'name') return beginPlay(next);
  if (idleSeat(next) === s.dealer) return beginPlay(next);
  const hands = s.hands.map((h, p) => (p === s.dealer ? sortEuchre([...h, s.upcard], suit) : h));
  return { ...next, hands, phase: 'discard', turn: s.dealer };
}
export const discardEuchre = (s: EuchreState, card: Card): EuchreState =>
  beginPlay({ ...s, hands: s.hands.map((h, p) => (p === s.dealer ? h.filter((c) => c !== card) : h)) });

export function legalEuchre(s: EuchreState): Card[] {
  const hand = s.hands[s.turn];
  if (!s.trick.length) return hand;
  const led = euchreSuit(s.trick[0], s.trump);
  const follow = hand.filter((c) => euchreSuit(c, s.trump) === led);
  return follow.length ? follow : hand;
}

export function playEuchre(s: EuchreState, card: Card): EuchreState {
  const trick = [...s.trick, card];
  const full = trick.length === (s.alone ? 3 : 4);
  return {
    ...s,
    trick,
    by: [...s.by, s.turn],
    hands: s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h)),
    turn: full ? s.turn : following(s, s.turn),
    phase: full ? 'trickEnd' : 'play',
  };
}

/** Index within the trick of the winning card. */
export function euchreWinner(trick: readonly Card[], trump: number): number {
  const led = euchreSuit(trick[0], trump);
  const strength = trick.map((c) => power(c, trump, led));
  return strength.indexOf(Math.max(...strength));
}

/** Points for the makers and the defenders. */
export function scoreEuchre(makerTricks: number, alone: boolean): [number, number] {
  if (makerTricks < 3) return [0, 2];
  return [makerTricks < 5 ? 1 : alone ? 4 : 2, 0];
}

export function collectEuchre(s: EuchreState): EuchreState {
  const winner = s.by[euchreWinner(s.trick, s.trump)];
  const won = s.won.map((x, p) => (p === winner ? x + 1 : x));
  const next: EuchreState = { ...s, won, trick: [], by: [], leader: winner, turn: winner, phase: 'play' };
  if (next.hands[winner].length) return next;
  const side = s.maker % 2;
  const points = scoreEuchre(won[side] + won[side + 2], s.alone);
  const gained: [number, number] = side ? [points[1], points[0]] : points;
  const scores: [number, number] = [s.scores[0] + gained[0], s.scores[1] + gained[1]];
  return { ...next, scores, gained, phase: Math.max(...scores) >= s.target ? 'over' : 'handEnd' };
}

/** Expected worth of a hand with this trump, in rough tricks. */
function worth(hand: readonly Card[], trump: number): number {
  const trumps = hand.filter((c) => euchreSuit(c, trump) === trump);
  let value = 0;
  for (const c of trumps) {
    const k = power(c, trump, trump);
    value += k === 40 ? 1.1 : k === 39 ? 0.95 : k === 20 + ACE ? 0.8 : k === 31 ? 0.65 : 0.5;
  }
  for (let suit = 0; suit < 4; suit++) {
    if (suit === trump) continue;
    const own = hand.filter((c) => euchreSuit(c, trump) === suit);
    if (own.some((c) => rankOf(c) === ACE)) value += own.length < 3 ? 0.65 : 0.4;
    if (!own.length && trumps.length > 1) value += 0.3;
  }
  return value;
}
/** The card the dealer should put away after picking up. */
export function chooseDiscard(hand: readonly Card[], trump: number): Card {
  return [...hand].sort((a, b) => {
    const cost = (c: Card) => {
      if (euchreSuit(c, trump) === trump) return 50 + power(c, trump, trump);
      const length = hand.filter((x) => euchreSuit(x, trump) === suitOf(c)).length;
      return (rankOf(c) === ACE ? 30 : rankOf(c)) + (length > 1 ? 3 : 0);
    };
    return cost(a) - cost(b);
  })[0];
}

/** The AI's call for the seat to act, or null to pass. */
export function chooseCall(s: EuchreState): { suit: number; alone: boolean } | null {
  const hand = s.hands[s.turn];
  const call = (suit: number, value: number, need: number) => (value >= need ? { suit, alone: value >= 3.7 } : null);
  if (s.phase === 'order') {
    const suit = suitOf(s.upcard);
    if (s.turn === s.dealer) {
      const full = [...hand, s.upcard];
      const drop = chooseDiscard(full, suit);
      return call(suit, worth(full.filter((c) => c !== drop), suit), 2.1);
    }
    // The face-up card strengthens whichever side deals.
    return call(suit, worth(hand, suit) + (s.turn % 2 === s.dealer % 2 ? 0.35 : -0.35), 2.2);
  }
  const options = range(4)
    .filter((x) => x !== suitOf(s.upcard))
    .map((suit) => ({ suit, value: worth(hand, suit) }))
    .sort((a, b) => b.value - a.value);
  return call(options[0].suit, options[0].value, mustName(s) ? -1 : 2);
}

export function chooseEuchre(s: EuchreState): Card {
  const { trump, trick, turn } = s;
  const legal = legalEuchre(s);
  const isTrump = (c: Card) => euchreSuit(c, trump) === trump;
  const cost = (c: Card) => (isTrump(c) ? power(c, trump, trump) : rankOf(c));
  const asc = [...legal].sort((a, b) => cost(a) - cost(b));
  if (!trick.length) {
    const high = asc[asc.length - 1];
    const making = turn % 2 === s.maker % 2;
    // The makers draw trump; everyone else cashes aces.
    if (making && isTrump(high) && (cost(high) >= 39 || legal.filter(isTrump).length > 2)) return high;
    return asc.find((c) => !isTrump(c) && rankOf(c) === ACE) ?? asc.filter((c) => !isTrump(c)).pop() ?? high;
  }
  const last = trick.length === (s.alone ? 2 : 3);
  const best = euchreWinner(trick, trump);
  const partnerHolds = s.by[best] === (turn + 2) % 4;
  const winners = asc.filter((c) => euchreWinner([...trick, c], trump) === trick.length);
  const holding = power(trick[best], trump, euchreSuit(trick[0], trump));
  if (!winners.length || (partnerHolds && (last || holding >= 11))) return asc[0];
  const led = winners.filter((c) => !isTrump(c));
  return last || !led.length ? winners[0] : led[led.length - 1];
}

/** One AI step for the seat to act. */
export function euchreAI(s: EuchreState): EuchreState {
  if (s.phase === 'discard') return discardEuchre(s, chooseDiscard(s.hands[s.turn], s.trump));
  if (s.phase === 'play') return playEuchre(s, chooseEuchre(s));
  const call = chooseCall(s);
  return call ? makeTrump(s, call.suit, call.alone) : passEuchre(s);
}
