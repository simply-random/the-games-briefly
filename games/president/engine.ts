import { newDeck, rankOf, suitOf, type Card } from '../../shared/cards';
import type { LastPlay } from '../../shared/shed';
import { range, type Rng } from '../../shared/util';

/** 0 = three … 11 = ace, 12 = two. */
export const height = (c: Card): number => (rankOf(c) + 12) % 13;
const TWO = 12;
const byHeight = (hand: readonly Card[]) => [...hand].sort((a, b) => height(a) - height(b) || suitOf(a) - suitOf(b));
/** Points for finishing first to last. */
export const POINTS = [3, 2, 1, 0];

export interface PresidentState {
  hands: Card[][];
  turn: number;
  /** Cards to beat and who played them; null = free lead. */
  table: readonly Card[] | null;
  by: number;
  /** Who may no longer play until the next free lead. */
  passed: boolean[];
  plays: LastPlay[];
  /** Seats in the order in which they ran out of cards. */
  finished: number[];
  /** Order of the previous round. */
  before: number[] | null;
  /** Cards the player has to give away first. */
  give: number;
  /** What the player gave and got. */
  swapped: { gave: Card[]; got: Card[] } | null;
  scores: number[];
  round: number;
  rounds: number;
  phase: 'swap' | 'play' | 'roundEnd' | 'over';
}

const without = (hand: readonly Card[], cards: readonly Card[]) => hand.filter((c) => !cards.includes(c));

function deal(scores: number[], round: number, rounds: number, before: number[] | null, rng: Rng): PresidentState {
  const deck = newDeck(rng);
  const hands = range(4).map((p) => byHeight(deck.slice(p * 13, (p + 1) * 13)));
  // The first round is opened by the three of clubs, the others by the president.
  const s: PresidentState = {
    hands, turn: before ? before[0] : hands.findIndex((h) => h.includes(1)), table: null, by: 0, passed: [false, false, false, false],
    plays: [null, null, null, null], finished: [], before, give: 0, swapped: null, scores, round, rounds, phase: 'play',
  };
  if (!before) return s;
  // The last two hand over their best cards and get any cards back.
  for (const [high, low, n] of [[before[0], before[3], 2], [before[1], before[2], 1]]) {
    const best = hands[low].slice(-n);
    hands[low] = without(hands[low], best);
    hands[high] = byHeight([...hands[high], ...best]);
    if (high === 0) {
      s.give = n;
      s.swapped = { gave: [], got: best };
      s.phase = 'swap';
      continue;
    }
    const worst = chooseGift(hands[high], n);
    hands[high] = without(hands[high], worst);
    hands[low] = byHeight([...hands[low], ...worst]);
    if (low === 0) s.swapped = { gave: best, got: worst };
  }
  return s;
}
export const newPresident = (rounds = 3, rng: Rng = Math.random): PresidentState => deal([0, 0, 0, 0], 1, rounds, null, rng);
export const nextPresident = (s: PresidentState, rng: Rng = Math.random): PresidentState => deal(s.scores, s.round + 1, s.rounds, s.finished, rng);

/** Low cards that are not part of a pair or better come first. */
export function chooseGift(hand: readonly Card[], n: number): Card[] {
  const same = (c: Card) => hand.filter((x) => height(x) === height(c)).length;
  return [...hand].sort((a, b) => height(a) + same(a) * 2.5 - height(b) - same(b) * 2.5).slice(0, n);
}
/** The player's gift to the seat that gave its best cards. */
export function giveCards(s: PresidentState, cards: readonly Card[]): PresidentState {
  const to = s.before![s.give === 2 ? 3 : 2];
  const hands = s.hands.map((h, p) => (p === 0 ? without(h, cards) : p === to ? byHeight([...h, ...cards]) : h));
  return { ...s, hands, give: 0, swapped: { ...s.swapped!, gave: [...cards] }, phase: 'play' };
}

export const isSet = (cards: readonly Card[]): boolean => cards.length > 0 && cards.every((c) => height(c) === height(cards[0]));
export const mayPlay = (s: PresidentState, cards: readonly Card[]): boolean =>
  isSet(cards) && (!s.table || (cards.length === s.table.length && height(cards[0]) > height(s.table[0])));

/** Finds who is next, and clears the table once nobody else can answer. */
function advance(s: PresidentState): PresidentState {
  const active = (p: number) => s.hands[p].length > 0;
  for (let k = 1; k < 4; k++) {
    const p = (s.turn + k) % 4;
    if (active(p) && !s.passed[p] && p !== s.by) return { ...s, turn: p };
  }
  const lead = range(4).map((k) => (s.by + k) % 4).find(active)!;
  return { ...s, turn: lead, table: null, passed: [false, false, false, false] };
}
export function playPresident(s: PresidentState, cards: readonly Card[]): PresidentState {
  const p = s.turn;
  const hands = s.hands.map((h, k) => (k === p ? without(h, cards) : h));
  const plays = (s.table ? s.plays : [null, null, null, null]).map((x, k) => (k === p ? cards : x));
  let finished = hands[p].length ? s.finished : [...s.finished, p];
  const next = { ...s, hands, plays, table: cards, by: p, finished };
  if (finished.length < 3) return advance(next);
  finished = [...finished, range(4).find((k) => !finished.includes(k))!];
  return {
    ...next, finished, scores: s.scores.map((x, k) => x + POINTS[finished.indexOf(k)]), phase: s.round >= s.rounds ? 'over' : 'roundEnd',
  };
}
export const passPresident = (s: PresidentState): PresidentState =>
  advance({ ...s, passed: s.passed.map((x, p) => x || p === s.turn), plays: s.plays.map((x, p) => (p === s.turn ? 'pass' : x)) });

/** The AI's play, or null to pass. */
export function choosePresident(s: PresidentState): Card[] | null {
  const hand = s.hands[s.turn];
  const groups = range(13).map((h) => hand.filter((c) => height(c) === h));
  /** Plays needed for these cards; low ones are harder to get rid of. */
  const turns = (sizes: readonly number[]) => sizes.reduce((v, n, h) => v + (n ? 1.35 - h * 0.07 - (n - 1) * 0.06 : 0), 0);
  const sizes = groups.map((g) => g.length);
  const options = groups.flatMap((g) => range(g.length).map((k) => g.slice(0, k + 1))).filter((cards) => mayPlay(s, cards));
  if (!options.length) return null;
  const others = s.hands.filter((h, p) => p !== s.turn && h.length).map((h) => h.length);
  const danger = Math.min(...others);
  const cost = (cards: readonly Card[]) => {
    if (cards.length === hand.length) return -99;
    const h = height(cards[0]);
    const rest = turns(sizes.map((n, k) => (k === h ? n - cards.length : n)));
    return rest + (h === TWO ? 0.5 : h === TWO - 1 ? 0.2 : 0) * cards.length + (s.table ? 0 : h * 0.03);
  };
  const best = options.map((cards) => ({ cards, v: cost(cards) })).reduce((a, b) => (b.v < a.v ? b : a));
  if (!s.table) return best.cards;
  const patience = danger <= 2 ? 3 : danger <= 5 ? 0.9 : 0.35;
  return best.v <= turns(sizes) + patience ? best.cards : null;
}
