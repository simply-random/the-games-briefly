import { newDeck, rankOf, suitOf, type Card } from '../../shared/cards';
import { range, type Rng } from '../../shared/util';
import type { LastPlay } from '../../shared/shed';

/** Clubs, diamonds, spades and hearts rank 2nd, 1st, 4th and 3rd. */
const SUIT_ORDER = [1, 0, 3, 2];
/** 0 = three of diamonds … 51 = two of spades. */
export const power = (c: Card): number => ((rankOf(c) + 12) % 13) * 4 + SUIT_ORDER[suitOf(c)];
const level = (c: Card) => power(c) >> 2;
const TWO = 12;
/** The card that opens the first round. */
export const LOWEST: Card = 14;

export interface Combo {
  size: 1 | 2 | 3 | 5;
  /** Comparable between combinations of the same size. */
  strength: number;
}
/** What these cards are worth together, or null if they do not form a combination. */
export function comboOf(cards: readonly Card[]): Combo | null {
  const sorted = [...cards].sort((a, b) => power(b) - power(a));
  const levels = sorted.map(level);
  const top = power(sorted[0]);
  if (!cards.length) return null;
  if (cards.length <= 3) return levels.every((l) => l === levels[0]) ? { size: cards.length as 1 | 2 | 3, strength: top } : null;
  if (cards.length !== 5) return null;
  const five = (kind: number, high: number): Combo => ({ size: 5, strength: kind * 100 + high });
  const flush = sorted.every((c) => suitOf(c) === suitOf(sorted[0]));
  const straight = levels[0] < TWO && levels.every((l, i) => l === levels[0] - i);
  if (flush && straight) return five(5, top);
  if (levels[0] === levels[3] || levels[1] === levels[4]) return five(4, levels[2]);
  if ((levels[0] === levels[2] || levels[2] === levels[4]) && levels[0] === levels[1] && levels[3] === levels[4]) return five(3, levels[2]);
  return flush ? five(2, top) : straight ? five(1, top) : null;
}
export function beatsCombo(cards: readonly Card[], table: readonly Card[] | null): boolean {
  const mine = comboOf(cards);
  const other = table && comboOf(table);
  return !!mine && (!other || (mine.size === other.size && mine.strength > other.strength));
}

export interface BigTwoState {
  hands: Card[][];
  turn: number;
  /** Cards to beat and who played them; null = free lead. */
  table: readonly Card[] | null;
  by: number;
  passes: number;
  /** What everyone did since the last free lead. */
  plays: LastPlay[];
  /** The first play of a deal must use the three of diamonds. */
  opening: boolean;
  /** Penalty points; the lowest total wins. */
  scores: number[];
  gained: number[];
  limit: number;
  phase: 'play' | 'handEnd' | 'over';
}

const byPower = (hand: readonly Card[]) => [...hand].sort((a, b) => power(a) - power(b));
function deal(scores: number[], limit: number, rng: Rng): BigTwoState {
  const deck = newDeck(rng);
  const hands = range(4).map((p) => byPower(deck.slice(p * 13, (p + 1) * 13)));
  const turn = hands.findIndex((h) => h.includes(LOWEST));
  return {
    hands, turn, table: null, by: turn, passes: 0, plays: [null, null, null, null], opening: true, scores, gained: [0, 0, 0, 0], limit, phase: 'play',
  };
}
export const newBigTwo = (limit = 25, rng: Rng = Math.random): BigTwoState => deal([0, 0, 0, 0], limit, rng);
export const nextBigTwo = (s: BigTwoState, rng: Rng = Math.random): BigTwoState => deal(s.scores, s.limit, rng);

export const mayPlay = (s: BigTwoState, cards: readonly Card[]): boolean =>
  beatsCombo(cards, s.table) && (!s.opening || cards.includes(LOWEST));

/** One point per card left, doubled from ten cards and tripled for a full hand. */
export const penalty = (left: number): number => left * (left === 13 ? 3 : left >= 10 ? 2 : 1);

export function playBigTwo(s: BigTwoState, cards: readonly Card[]): BigTwoState {
  const hands = s.hands.map((h, p) => (p === s.turn ? h.filter((c) => !cards.includes(c)) : h));
  const plays = (s.table ? s.plays : [null, null, null, null]).map((x, p) => (p === s.turn ? cards : x));
  const next: BigTwoState = { ...s, hands, plays, table: cards, by: s.turn, passes: 0, opening: false, turn: (s.turn + 1) % 4 };
  if (hands[s.turn].length) return next;
  const gained = hands.map((h) => penalty(h.length));
  const scores = s.scores.map((x, p) => x + gained[p]);
  return { ...next, turn: s.turn, gained, scores, phase: Math.max(...scores) >= s.limit ? 'over' : 'handEnd' };
}
export function passBigTwo(s: BigTwoState): BigTwoState {
  const plays = s.plays.map((x, p) => (p === s.turn ? 'pass' : x));
  const turn = (s.turn + 1) % 4;
  // After three passes the last player leads again.
  return s.passes === 2 ? { ...s, plays, passes: 0, turn, table: null } : { ...s, plays, passes: s.passes + 1, turn };
}

/** Bit masks over a sorted hand for every combination in it. */
function combosIn(hand: readonly Card[]): { mask: number; cards: Card[] }[] {
  const out: { mask: number; cards: Card[] }[] = [];
  const add = (ids: number[]) => {
    const cards = ids.map((i) => hand[i]);
    if (comboOf(cards)) out.push({ mask: ids.reduce((m, i) => m | (1 << i), 0), cards });
  };
  const n = hand.length;
  for (let a = 0; a < n; a++) {
    add([a]);
    for (let b = a + 1; b < n; b++) {
      if (level(hand[a]) === level(hand[b])) {
        add([a, b]);
        for (let c = b + 1; c < n && level(hand[c]) === level(hand[a]); c++) add([a, b, c]);
      }
      for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) for (let e = d + 1; e < n; e++) add([a, b, c, d, e]);
    }
  }
  return out;
}

/** Weights found by playing many deals against simple opponents. */
const TUNE = { calm: 0.6, mid: 2, hot: 5, two: 0.45, ace: 0.16, low: 0.06, five: 1.5 };

/** The AI's play, or null to pass. */
export function chooseBigTwo(s: BigTwoState): Card[] | null {
  const hand = s.hands[s.turn];
  const all = combosIn(hand);
  const options = all.filter((o) => mayPlay(s, o.cards));
  if (!options.length) return null;
  const full = (1 << hand.length) - 1;
  const fives = all.filter((o) => o.cards.length === 5).map((o) => o.mask);
  const memo = new Map<number, number>([[0, 0]]);
  /** Fewest plays that empty these cards, low singles counting a little more. */
  const turns = (mask: number): number => {
    const known = memo.get(mask);
    if (known !== undefined) return known;
    let best = 0;
    for (let l = 0; l <= TWO; l++) {
      let count = 0;
      for (let i = 0; i < hand.length; i++) if (mask & (1 << i) && level(hand[i]) === l) count++;
      if (count) best += count === 1 ? 1.25 - l * 0.055 : count === 4 ? 2 : 1;
    }
    for (const f of fives) if ((mask & f) === f) best = Math.min(best, TUNE.five + turns(mask ^ f));
    memo.set(mask, best);
    return best;
  };
  const others = s.hands.filter((_, p) => p !== s.turn).map((h) => h.length);
  const danger = Math.min(...others);
  const next = s.hands[(s.turn + 1) % 4].length;
  const cost = ({ mask, cards }: { mask: number; cards: Card[] }) => {
    if (mask === full) return -99;
    const high = cards.reduce((n, c) => n + (level(c) === TWO ? TUNE.two : level(c) === TWO - 1 ? TUNE.ace : 0), 0);
    let v = turns(full ^ mask) + high * (danger <= 3 ? 0.4 : 1) + level(cards[cards.length - 1]) * TUNE.low;
    // Someone about to go out must not get an easy single.
    if (next === 1 && cards.length === 1) v += 3 - level(cards[0]) * 0.2;
    return v;
  };
  const best = options.map((o) => ({ o, v: cost(o) })).sort((a, b) => a.v - b.v)[0];
  if (!s.table) return best.o.cards;
  const patience = danger <= 2 ? TUNE.hot : danger <= 5 ? TUNE.mid : TUNE.calm;
  return best.v <= turns(full) + patience ? best.o.cards : null;
}
