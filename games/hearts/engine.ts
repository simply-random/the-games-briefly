import { CLUBS, cardOf, HEARTS, newDeck, rankOf, sortHand, SPADES, suitOf, trickWinner, type Card } from '../../shared/cards';
import { range, sum, type Rng } from '../../shared/util';

export const QUEEN = cardOf(SPADES, 10);
const TWO_CLUBS = cardOf(CLUBS, 0);

export interface HeartsState {
  hands: Card[][];
  /** Cards pass this many seats to the left; 0 means no pass this hand. */
  passBy: number;
  phase: 'pass' | 'play' | 'trickEnd' | 'handEnd' | 'over';
  leader: number;
  turn: number;
  trick: Card[];
  broken: boolean;
  taken: Card[][];
  scores: number[];
  handNo: number;
  target: number;
}

export const points = (c: Card): number => (c === QUEEN ? 13 : suitOf(c) === HEARTS ? 1 : 0);
export const pointsIn = (cards: readonly Card[]): number => sum(cards.map(points));

const PASSES = [1, 3, 2, 0];

function dealHand(scores: number[], handNo: number, target: number, rng: Rng): HeartsState {
  const deck = newDeck(rng);
  const hands = range(4).map((p) => sortHand(deck.slice(p * 13, p * 13 + 13)));
  const passBy = PASSES[handNo % 4];
  const start = hands.findIndex((h) => h.includes(TWO_CLUBS));
  return {
    hands, passBy, phase: passBy ? 'pass' : 'play', leader: start, turn: start, trick: [], broken: false,
    taken: [[], [], [], []], scores, handNo, target,
  };
}

export const newHearts = (target = 50, rng: Rng = Math.random): HeartsState => dealHand([0, 0, 0, 0], 0, target, rng);
export const nextHeartsHand = (s: HeartsState, rng: Rng = Math.random): HeartsState =>
  dealHand(s.scores, s.handNo + 1, s.target, rng);

/** Three cards an AI gives away: dangerous spades first, then high cards from short suits. */
export function choosePass(hand: readonly Card[]): Card[] {
  const spades = hand.filter((c) => suitOf(c) === SPADES).length;
  const danger = (c: Card) => {
    const suit = suitOf(c);
    const length = hand.filter((x) => suitOf(x) === suit).length;
    if (suit === SPADES) return rankOf(c) >= 10 && spades < 5 ? 40 + (c === QUEEN ? 5 : 0) : -5;
    return rankOf(c) + (suit === HEARTS ? 4 : 0) + (6 - length) * 1.5;
  };
  return [...hand].sort((a, b) => danger(b) - danger(a)).slice(0, 3);
}

export function passCards(s: HeartsState, mine: readonly Card[]): HeartsState {
  const given = s.hands.map((h, p) => (p === 0 ? [...mine] : choosePass(h)));
  const hands = s.hands.map((h, p) =>
    sortHand([...h.filter((c) => !given[p].includes(c)), ...given[(p + 4 - s.passBy) % 4]]),
  );
  const start = hands.findIndex((h) => h.includes(TWO_CLUBS));
  return { ...s, hands, phase: 'play', leader: start, turn: start };
}

export function legalHearts(s: HeartsState): Card[] {
  const hand = s.hands[s.turn];
  const first = s.hands.every((h) => h.length >= 12) && s.taken.every((x) => !x.length);
  if (!s.trick.length) {
    if (hand.includes(TWO_CLUBS)) return [TWO_CLUBS];
    const safe = hand.filter((c) => suitOf(c) !== HEARTS);
    return s.broken || !safe.length ? hand : safe;
  }
  const follow = hand.filter((c) => suitOf(c) === suitOf(s.trick[0]));
  if (follow.length) return follow;
  const clean = first ? hand.filter((c) => !points(c)) : hand;
  return clean.length ? clean : hand;
}

export function playHearts(s: HeartsState, card: Card): HeartsState {
  const trick = [...s.trick, card];
  return {
    ...s,
    hands: s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h)),
    trick,
    broken: s.broken || suitOf(card) === HEARTS,
    turn: (s.turn + 1) % 4,
    phase: trick.length === 4 ? 'trickEnd' : 'play',
  };
}

/** Gives the finished trick to its winner and scores the hand after the last one. */
export function collectHearts(s: HeartsState): HeartsState {
  const winner = (s.leader + trickWinner(s.trick)) % 4;
  const taken = s.taken.map((x, p) => (p === winner ? [...x, ...s.trick] : x));
  const next = { ...s, taken, trick: [], leader: winner, turn: winner, phase: 'play' as HeartsState['phase'] };
  if (next.hands[0].length) return next;
  const earned = taken.map(pointsIn);
  const moon = earned.indexOf(26);
  const scores = s.scores.map((x, p) => x + (moon < 0 ? earned[p] : p === moon ? 0 : 26));
  const low = Math.min(...scores);
  const over = Math.max(...scores) >= s.target && scores.filter((x) => x === low).length === 1;
  return { ...next, scores, phase: over ? 'over' : 'handEnd' };
}

export function chooseHearts(s: HeartsState): Card {
  const legal = legalHearts(s);
  const asc = [...legal].sort((a, b) => rankOf(a) - rankOf(b));
  const highest = asc[asc.length - 1];
  const gone = [...s.taken.flat(), ...s.trick];
  const queenOut = !gone.includes(QUEEN) && !s.hands[s.turn].includes(QUEEN);
  if (!s.trick.length) {
    // Lead low, and stay off high spades while the queen is out.
    const safe = asc.filter((c) => !(queenOut && suitOf(c) === SPADES && rankOf(c) > 10) && c !== QUEEN);
    return safe[0] ?? asc[0];
  }
  const suit = suitOf(s.trick[0]);
  if (suitOf(legal[0]) !== suit) {
    if (legal.includes(QUEEN)) return QUEEN;
    return [...legal].sort((a, b) => points(b) * 5 + rankOf(b) - points(a) * 5 - rankOf(a))[0];
  }
  const top = Math.max(...s.trick.filter((c) => suitOf(c) === suit).map(rankOf));
  const under = asc.filter((c) => rankOf(c) < top);
  if (under.includes(QUEEN)) return QUEEN;
  if (under.length) return under[under.length - 1];
  const last = s.trick.length === 3;
  if (last && !pointsIn(s.trick)) return highest === QUEEN && asc.length > 1 ? asc[asc.length - 2] : highest;
  return asc[0] === QUEEN && asc.length > 1 ? asc[1] : asc[0];
}
