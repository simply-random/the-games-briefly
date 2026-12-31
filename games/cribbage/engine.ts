import { lowRank, newDeck, rankOf, suitOf, type Card } from '../../shared/cards';
import { range, sum, type Rng } from '../../shared/util';

export const pip = (c: Card): number => Math.min(10, lowRank(c));
const JACK = 9;

const subsets = <T>(items: readonly T[]): T[][] =>
  range(1 << items.length).map((bits) => items.filter((_, i) => bits & (1 << i)));

export interface HandScore {
  fifteens: number;
  pairs: number;
  runs: number;
  flush: number;
  nobs: number;
  total: number;
}

/** Points for four cards plus the starter; a crib flush needs all five cards. */
export function scoreHand(hand: readonly Card[], starter: Card, crib = false): HandScore {
  const five = [...hand, starter];
  const fifteens = subsets(five).filter((x) => sum(x.map(pip)) === 15).length * 2;
  const pairs = subsets(five).filter((x) => x.length === 2 && rankOf(x[0]) === rankOf(x[1])).length * 2;
  const counts = range(15).map((r) => five.filter((c) => lowRank(c) === r).length);
  let runs = 0;
  for (let r = 1; r <= 13; ) {
    let length = 0;
    let ways = 1;
    while (counts[r + length]) ways *= counts[r + length++];
    if (length >= 3) runs += length * ways;
    r += length + 1;
  }
  const same = hand.every((c) => suitOf(c) === suitOf(hand[0]));
  const flush = same ? (suitOf(starter) === suitOf(hand[0]) ? 5 : crib ? 0 : 4) : 0;
  const nobs = hand.some((c) => rankOf(c) === JACK && suitOf(c) === suitOf(starter)) ? 1 : 0;
  return { fifteens, pairs, runs, flush, nobs, total: fifteens + pairs + runs + flush + nobs };
}

/** Points for the card just added to the count (31 and "last card" are handled by the caller). */
export function pegPoints(pile: readonly Card[]): number {
  const total = sum(pile.map(pip));
  let points = total === 15 || total === 31 ? 2 : 0;
  let same = 1;
  while (same < pile.length && rankOf(pile[pile.length - 1 - same]) === rankOf(pile[pile.length - 1])) same++;
  points += same * (same - 1);
  for (let k = pile.length; k >= 3; k--) {
    const ranks = pile.slice(-k).map(lowRank).sort((a, b) => a - b);
    if (ranks.every((r, i) => i === 0 || r === ranks[i - 1] + 1)) return points + k;
  }
  return points;
}

export interface CribState {
  phase: 'discard' | 'peg' | 'show' | 'over';
  dealer: number;
  /** The kept cards; unchanged during pegging so they can be shown afterwards. */
  hands: [Card[], Card[]];
  left: [Card[], Card[]];
  crib: Card[];
  starter: Card;
  pile: Card[];
  played: Card[];
  turn: number;
  /** The player who last put down a card. */
  last: number;
  scores: [number, number];
  target: number;
  /** Most recent scoring event, for display. */
  note: { player: number; points: number } | null;
}

function dealHand(dealer: number, scores: [number, number], target: number, rng: Rng): CribState {
  const deck = newDeck(rng);
  const byRank = (cards: Card[]) => cards.sort((a, b) => lowRank(a) - lowRank(b));
  const hands: [Card[], Card[]] = [byRank(deck.slice(0, 6)), byRank(deck.slice(6, 12))];
  return {
    phase: 'discard', dealer, hands, left: hands, crib: [], starter: deck[12], pile: [], played: [],
    turn: 1 - dealer, last: -1, scores, target, note: null,
  };
}
export const newCrib = (target = 121, rng: Rng = Math.random): CribState => dealHand(rng() < 0.5 ? 0 : 1, [0, 0], target, rng);

function award(s: CribState, player: number, points: number): CribState {
  if (!points || s.phase === 'over') return s;
  const scores: [number, number] = [...s.scores];
  scores[player] = Math.min(s.target, scores[player] + points);
  return { ...s, scores, note: { player, points }, phase: scores[player] >= s.target ? 'over' : s.phase };
}

/** Four cards to keep, judged by the average score over every starter and the value given to the crib. */
export function chooseCrib(hand: readonly Card[], ownCrib: boolean): Card[] {
  const unseen = range(52).filter((c) => !hand.includes(c));
  let best: Card[] = [];
  let bestValue = -Infinity;
  for (const toss of subsets(hand).filter((x) => x.length === 2)) {
    const keep = hand.filter((c) => !toss.includes(c));
    const average = sum(unseen.map((c) => scoreHand(keep, c).total)) / unseen.length;
    const gift = (rankOf(toss[0]) === rankOf(toss[1]) ? 2 : 0) + (pip(toss[0]) + pip(toss[1]) === 15 ? 2 : 0) + toss.filter((c) => pip(c) === 5).length * 1.5;
    const value = average + (ownCrib ? gift : -gift);
    if (value > bestValue) {
      bestValue = value;
      best = toss;
    }
  }
  return best;
}

export function discardToCrib(s: CribState, mine: readonly Card[]): CribState {
  const theirs = chooseCrib(s.hands[1], s.dealer === 1);
  const hands: [Card[], Card[]] = [s.hands[0].filter((c) => !mine.includes(c)), s.hands[1].filter((c) => !theirs.includes(c))];
  const next: CribState = { ...s, hands, left: hands, crib: [...mine, ...theirs], phase: 'peg' };
  // "His heels": the dealer scores two for a jack starter.
  return rankOf(s.starter) === JACK ? award(next, s.dealer, 2) : next;
}

export const pegCount = (s: CribState): number => sum(s.pile.map(pip));
export const pegOptions = (s: CribState, p = s.turn): Card[] => s.left[p].filter((c) => pegCount(s) + pip(c) <= 31);

export function pegPlay(s: CribState, card: Card): CribState {
  const me = s.turn;
  const left: [Card[], Card[]] = [...s.left];
  left[me] = left[me].filter((c) => c !== card);
  const pile = [...s.pile, card];
  let next: CribState = { ...s, left, pile, played: [...s.played, card], last: me, turn: 1 - me, note: null };
  next = award(next, me, pegPoints(pile));
  if (next.phase === 'over') return next;
  const reset = (n: CribState): CribState => ({ ...n, pile: [], turn: n.left[1 - me].length ? 1 - me : me });
  if (pegCount(next) === 31) next = reset(next);
  else if (!pegOptions(next, 1 - me).length) {
    // The opponent says "go": play on alone, or take one point for the last card.
    if (pegOptions(next, me).length) next = { ...next, turn: me };
    else {
      const earned = (next.note?.points ?? 0) + 1;
      next = reset(award(next, me, 1));
      next = { ...next, note: { player: me, points: earned } };
    }
  }
  if (next.phase !== 'over' && !next.left[0].length && !next.left[1].length) next = { ...next, phase: 'show' };
  return next;
}

/** Counts the hands in order (non-dealer, dealer, crib) and deals again unless someone has won. */
export function finishShow(s: CribState, rng: Rng = Math.random): CribState {
  const other = 1 - s.dealer;
  let next = award(s, other, scoreHand(s.hands[other], s.starter).total);
  next = award(next, s.dealer, scoreHand(s.hands[s.dealer], s.starter).total);
  next = award(next, s.dealer, scoreHand(s.crib, s.starter, true).total);
  return next.phase === 'over' ? next : dealHand(other, next.scores, s.target, rng);
}

export function choosePeg(s: CribState): Card {
  const count = pegCount(s);
  const value = (c: Card) => {
    const total = count + pip(c);
    let v = pegPoints([...s.pile, c]) * 3 + pip(c) * 0.1;
    if (total === 5 || total === 21) v -= 2;
    if (total < 15 && total > 4) v -= 0.5;
    return v;
  };
  return pegOptions(s).reduce((a, b) => (value(b) > value(a) ? b : a));
}
