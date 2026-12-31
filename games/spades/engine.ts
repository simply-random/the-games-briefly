import { newDeck, rankOf, sortHand, SPADES, suitOf, trickWinner, type Card } from '../../shared/cards';
import { range, type Rng } from '../../shared/util';

/** Seats 0 and 2 (you and North) play against seats 1 and 3. */
export interface SpadesState {
  hands: Card[][];
  phase: 'bid' | 'play' | 'trickEnd' | 'handEnd' | 'over';
  dealer: number;
  bids: (number | null)[];
  won: number[];
  leader: number;
  turn: number;
  trick: Card[];
  broken: boolean;
  scores: [number, number];
  bags: [number, number];
  target: number;
}

function dealHand(dealer: number, scores: [number, number], bags: [number, number], target: number, rng: Rng): SpadesState {
  const deck = newDeck(rng);
  const first = (dealer + 1) % 4;
  return {
    hands: range(4).map((p) => sortHand(deck.slice(p * 13, p * 13 + 13))),
    phase: 'bid', dealer, bids: [null, null, null, null], won: [0, 0, 0, 0], leader: first, turn: first,
    trick: [], broken: false, scores, bags, target,
  };
}

export const newSpades = (target = 250, rng: Rng = Math.random): SpadesState => dealHand(3, [0, 0], [0, 0], target, rng);
export const nextSpadesHand = (s: SpadesState, rng: Rng = Math.random): SpadesState =>
  dealHand((s.dealer + 1) % 4, s.scores, s.bags, s.target, rng);

export function chooseBid(hand: readonly Card[]): number {
  const suits = range(4).map((x) => hand.filter((c) => suitOf(c) === x).map(rankOf));
  let tricks = 0;
  suits.forEach((ranks, suit) => {
    if (suit === SPADES) {
      tricks += ranks.filter((r) => r >= 10).length + Math.max(0, ranks.length - 4) * 0.8;
      return;
    }
    if (ranks.includes(12)) tricks += 1;
    if (ranks.includes(11) && ranks.length > 1 && ranks.length < 6) tricks += 0.7;
    if (ranks.length <= 1 && suits[SPADES].length > 2) tricks += 0.6;
  });
  const safeNil = suits.every((r, x) => (x === SPADES ? r.length < 4 && r.every((k) => k < 9) : r.length < 2 || Math.min(...r) < 5));
  if (tricks < 0.8 && safeNil) return 0;
  return Math.max(1, Math.round(tricks));
}

export function placeBid(s: SpadesState, bid: number): SpadesState {
  const bids = s.bids.map((b, p) => (p === s.turn ? bid : b));
  const done = bids.every((b) => b !== null);
  const turn = (s.turn + 1) % 4;
  return { ...s, bids, turn, phase: done ? 'play' : 'bid' };
}

export function legalSpades(s: SpadesState): Card[] {
  const hand = s.hands[s.turn];
  if (!s.trick.length) {
    const plain = hand.filter((c) => suitOf(c) !== SPADES);
    return s.broken || !plain.length ? hand : plain;
  }
  const follow = hand.filter((c) => suitOf(c) === suitOf(s.trick[0]));
  return follow.length ? follow : hand;
}

export function playSpades(s: SpadesState, card: Card): SpadesState {
  const trick = [...s.trick, card];
  return {
    ...s,
    hands: s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h)),
    trick,
    broken: s.broken || suitOf(card) === SPADES,
    turn: (s.turn + 1) % 4,
    phase: trick.length === 4 ? 'trickEnd' : 'play',
  };
}

/** Points and overtricks for one side: contract, bags, and ±100 for each nil. */
export function scoreSide(bids: readonly number[], won: readonly number[]): { points: number; bags: number } {
  let points = 0;
  let bags = 0;
  bids.forEach((b, i) => {
    if (b === 0) points += won[i] === 0 ? 100 : -100;
  });
  const contract = bids[0] + bids[1];
  const tricks = won[0] + won[1];
  if (contract > 0) {
    if (tricks >= contract) {
      bags = tricks - contract;
      points += contract * 10 + bags;
    } else points -= contract * 10;
  } else bags = tricks;
  return { points, bags };
}

export function collectSpades(s: SpadesState): SpadesState {
  const winner = (s.leader + trickWinner(s.trick, SPADES)) % 4;
  const won = s.won.map((x, p) => (p === winner ? x + 1 : x));
  const next = { ...s, won, trick: [], leader: winner, turn: winner, phase: 'play' as SpadesState['phase'] };
  if (next.hands[0].length) return next;
  const scores: [number, number] = [...s.scores];
  const bags: [number, number] = [...s.bags];
  for (const side of [0, 1]) {
    const r = scoreSide([s.bids[side]!, s.bids[side + 2]!], [won[side], won[side + 2]]);
    scores[side] += r.points;
    bags[side] += r.bags;
    if (bags[side] >= 10) {
      bags[side] -= 10;
      scores[side] -= 100;
    }
  }
  const finished = scores[0] !== scores[1] && (Math.max(...scores) >= s.target || Math.min(...scores) <= -s.target);
  return { ...next, scores, bags, phase: finished ? 'over' : 'handEnd' };
}

export function chooseSpades(s: SpadesState): Card {
  const me = s.turn;
  const asc = [...legalSpades(s)].sort(
    (a, b) => (suitOf(a) === SPADES ? 20 : 0) + rankOf(a) - (suitOf(b) === SPADES ? 20 : 0) - rankOf(b),
  );
  const low = asc[0];
  const nil = s.bids[me] === 0;
  const partner = (me + 2) % 4;
  const wants = !nil && s.won[me] + s.won[partner] < s.bids[me]! + s.bids[partner]!;
  if (!s.trick.length) {
    if (nil || !wants) return low;
    const plain = asc.filter((c) => suitOf(c) !== SPADES);
    return plain.find((c) => rankOf(c) === 12) ?? plain[0] ?? asc[asc.length - 1];
  }
  const beats = (c: Card) => trickWinner([...s.trick, c], SPADES) === s.trick.length;
  const winners = asc.filter(beats);
  const losers = asc.filter((c) => !beats(c));
  if (nil) return losers[losers.length - 1] ?? low;
  const holder = (s.leader + trickWinner(s.trick, SPADES)) % 4;
  const holding = s.trick[trickWinner(s.trick, SPADES)];
  const partnerSafe =
    holder === partner && s.bids[partner] !== 0 && (s.trick.length === 3 || rankOf(holding) >= 10 || suitOf(holding) === SPADES);
  if (partnerSafe || !wants || !winners.length) return losers[wants ? 0 : losers.length - 1] ?? low;
  // Last to play: win as cheaply as possible; otherwise commit the strongest card of the led suit.
  const following = winners.filter((c) => suitOf(c) === suitOf(s.trick[0]));
  return s.trick.length === 3 || !following.length ? winners[0] : following[following.length - 1];
}
