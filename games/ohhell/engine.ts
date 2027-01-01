import { dealUnseen, followSuit, newDeck, rankOf, sortHand, suitOf, trickWinner, type Card } from '../../shared/cards';
import { range, sum, type Rng } from '../../shared/util';

export interface OhHellState {
  hands: Card[][];
  phase: 'bid' | 'play' | 'trickEnd' | 'handEnd' | 'over';
  /** Cards per player in every round. */
  sizes: readonly number[];
  round: number;
  dealer: number;
  turn: number;
  leader: number;
  trick: Card[];
  /** The card turned up after the deal; its suit is trump. */
  upcard: Card;
  bids: (number | null)[];
  won: number[];
  scores: number[];
  gained: number[];
  /** Cards already played in this round. */
  gone: Card[];
  /** voids[seat][suit]: the seat has shown that it has none of the suit. */
  voids: boolean[][];
}

/** Short games count down from seven cards; long ones come back up again. */
export const roundSizes = (long: boolean): number[] => (long ? [7, 6, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1]);

function deal(sizes: readonly number[], round: number, dealer: number, scores: number[], rng: Rng): OhHellState {
  const deck = newDeck(rng);
  const n = sizes[round];
  const first = (dealer + 1) % 4;
  return {
    hands: range(4).map((p) => sortHand(deck.slice(p * n, (p + 1) * n))), phase: 'bid', sizes, round, dealer, turn: first, leader: first,
    trick: [], upcard: deck[4 * n], bids: [null, null, null, null], won: [0, 0, 0, 0], scores, gained: [0, 0, 0, 0], gone: [],
    voids: range(4).map(() => [false, false, false, false]),
  };
}
export const newOhHell = (long = false, rng: Rng = Math.random): OhHellState => deal(roundSizes(long), 0, 3, [0, 0, 0, 0], rng);
export const nextOhHell = (s: OhHellState, rng: Rng = Math.random): OhHellState => deal(s.sizes, s.round + 1, (s.dealer + 1) % 4, s.scores, rng);

/** The bid that the dealer may not make, because then everyone could be right; -1 for other seats. */
export function bannedBid(s: OhHellState): number {
  return s.turn === s.dealer ? s.sizes[s.round] - sum(s.bids.map((b) => b ?? 0)) : -1;
}
export function bidOhHell(s: OhHellState, bid: number): OhHellState {
  const bids = s.bids.map((b, p) => (p === s.turn ? bid : b));
  const done = s.turn === s.dealer;
  return { ...s, bids, turn: (s.turn + 1) % 4, phase: done ? 'play' : 'bid' };
}
export const legalOhHell = (s: OhHellState): Card[] => followSuit(s.hands[s.turn], s.trick);

export function playOhHell(s: OhHellState, card: Card): OhHellState {
  const trick = [...s.trick, card];
  const full = trick.length === 4;
  const led = suitOf(trick[0]);
  return {
    ...s,
    trick,
    hands: s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h)),
    gone: [...s.gone, card],
    voids: suitOf(card) === led ? s.voids : s.voids.map((v, p) => (p === s.turn ? v.map((x, k) => x || k === led) : v)),
    turn: full ? s.turn : (s.turn + 1) % 4,
    phase: full ? 'trickEnd' : 'play',
  };
}
/** Ten points and the bid for hitting it exactly, otherwise nothing. */
export const scoreOhHell = (bid: number, won: number): number => (bid === won ? 10 + bid : 0);

export function collectOhHell(s: OhHellState): OhHellState {
  const winner = (s.leader + trickWinner(s.trick, suitOf(s.upcard))) % 4;
  const won = s.won.map((x, p) => (p === winner ? x + 1 : x));
  const next: OhHellState = { ...s, won, trick: [], leader: winner, turn: winner, phase: 'play' };
  if (s.hands[winner].length) return next;
  const gained = won.map((w, p) => scoreOhHell(s.bids[p]!, w));
  return { ...next, gained, scores: s.scores.map((x, p) => x + gained[p]), phase: s.round + 1 < s.sizes.length ? 'handEnd' : 'over' };
}

/** A quick sensible card for someone who does or does not want this trick. */
function policy(hand: readonly Card[], trick: readonly Card[], trump: number, want: boolean): Card {
  const legal = followSuit(hand, trick);
  const worth = (c: Card) => rankOf(c) + (suitOf(c) === trump ? 13 : 0);
  legal.sort((a, b) => worth(a) - worth(b));
  const top = legal[legal.length - 1];
  if (!trick.length) return want ? top : legal[0];
  const wins = legal.filter((c) => trickWinner([...trick, c], trump) === trick.length);
  if (want) return !wins.length ? legal[0] : trick.length === 3 ? wins[0] : wins[wins.length - 1];
  const loses = legal.filter((c) => !wins.includes(c));
  return loses.length ? loses[loses.length - 1] : trick.length === 3 ? top : legal[0];
}

/** Plays a deal to the end; returns the tricks won per seat. `need` null means that everyone goes for tricks. */
function playout(hands: Card[][], trick: Card[], leader: number, won: number[], trump: number, bids: readonly number[] | null): number[] {
  let lead = leader;
  let cards = trick;
  for (;;) {
    while (cards.length < 4) {
      const p = (lead + cards.length) % 4;
      const c = policy(hands[p], cards, trump, !bids || won[p] < bids[p]);
      hands[p].splice(hands[p].indexOf(c), 1);
      cards.push(c);
    }
    lead = (lead + trickWinner(cards, trump)) % 4;
    won[lead]++;
    cards = [];
    if (!hands[lead].length) return won;
  }
}
/** A possible deal as seen from the seat to act. */
function imagine(s: OhHellState, rng: Rng): Card[][] {
  const known = new Set([...s.hands[s.turn], ...s.gone, s.upcard]);
  const need = s.hands.map((h, p) => (p === s.turn ? 0 : h.length));
  const hands = dealUnseen(range(52).filter((c) => !known.has(c)), need, (p, c) => !s.voids[p][suitOf(c)], rng);
  hands[s.turn] = [...s.hands[s.turn]];
  return hands;
}

export function chooseBid(s: OhHellState, rng: Rng = Math.random, samples = 60): number {
  const trump = suitOf(s.upcard);
  let total = 0;
  for (let k = 0; k < samples; k++) total += playout(imagine(s, rng), [], s.leader, [0, 0, 0, 0], trump, null)[s.turn];
  const mean = total / samples;
  const options = range(s.sizes[s.round] + 1).filter((b) => b !== bannedBid(s));
  return options.sort((a, b) => Math.abs(a - mean) - Math.abs(b - mean))[0];
}

export function chooseOhHell(s: OhHellState, rng: Rng = Math.random, samples = 30): Card {
  const legal = legalOhHell(s);
  if (legal.length === 1) return legal[0];
  const me = s.turn;
  const bids = s.bids.map((b) => b ?? 0);
  const value = legal.map(() => 0);
  for (let k = 0; k < samples; k++) {
    const deal = imagine(s, rng);
    legal.forEach((c, i) => {
      const hands = deal.map((h, p) => (p === me ? h.filter((x) => x !== c) : [...h]));
      const won = playout(hands, [...s.trick, c], s.leader, [...s.won], suitOf(s.upcard), bids);
      value[i] += won[me] === bids[me] ? 10 : -Math.abs(won[me] - bids[me]);
    });
  }
  return legal[value.indexOf(Math.max(...value))];
}
