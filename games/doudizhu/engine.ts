import { BIG_JOKER, isJoker, rankOf, SMALL_JOKER, type Card } from '../../shared/cards';
import { range, shuffled, type Rng } from '../../shared/util';
import type { LastPlay } from '../../shared/shed';

/** 0 = three … 11 = ace, 12 = two, 13 and 14 = jokers. */
export const level = (c: Card): number => (isJoker(c) ? c - SMALL_JOKER + 13 : (rankOf(c) + 12) % 13);
const ACE = 11;
const TWO = 12;

export type Kind = 'single' | 'pair' | 'triple' | 'straight' | 'pairs' | 'plane' | 'four' | 'bomb' | 'rocket';
export interface Combo {
  kind: Kind;
  /** Lowest level of the main part. */
  rank: number;
  /** How many neighbouring levels the main part spans. */
  len: number;
  /** Attached to each triple or to the four: 0 nothing, 1 single cards, 2 pairs. */
  wings: 0 | 1 | 2;
}

const countLevels = (cards: readonly Card[]): number[] => {
  const counts = Array<number>(15).fill(0);
  for (const c of cards) counts[level(c)]++;
  return counts;
};
/** What these cards form, or null if they may not be played together. */
export function comboOf(cards: readonly Card[]): Combo | null {
  const n = cards.length;
  if (!n) return null;
  const counts = countLevels(cards);
  const used = range(15).filter((l) => counts[l]);
  const combo = (kind: Kind, rank: number, len = 1, wings: 0 | 1 | 2 = 0): Combo => ({ kind, rank, len, wings });
  const low = used[0];
  if (n === 2 && counts[13] && counts[14]) return combo('rocket', 13);
  if (used.length === 1) return combo((['single', 'pair', 'triple', 'bomb'] as const)[n - 1], low);
  const inRow = used[used.length - 1] <= ACE && used.every((l, i) => l === low + i);
  if (inRow && n >= 5 && used.every((l) => counts[l] === 1)) return combo('straight', low, n);
  if (inRow && n >= 6 && used.every((l) => counts[l] === 2)) return combo('pairs', low, n / 2);
  for (const wings of [0, 1, 2] as const) {
    const len = n / (3 + wings);
    if (!Number.isInteger(len)) continue;
    for (let rank = (len > 1 ? ACE : TWO) - len + 1; rank >= 0; rank--) {
      if (!range(len).every((k) => counts[rank + k] >= 3)) continue;
      const rest = counts.map((x, l) => (l >= rank && l < rank + len ? x - 3 : x));
      if (wings === 2 && rest.some((x) => x % 2)) continue;
      return combo(len > 1 ? 'plane' : 'triple', rank, len, wings);
    }
  }
  const four = counts.lastIndexOf(4);
  if (four >= 0 && n === 6) return combo('four', four, 1, 1);
  if (four >= 0 && n === 8 && counts.every((x) => x % 2 === 0)) return combo('four', four, 1, 2);
  return null;
}
export function beatsCombo(a: Combo | null, b: Combo | null): boolean {
  if (!a || !b) return !!a;
  if (a.kind === 'rocket') return true;
  if (b.kind === 'rocket') return false;
  if (a.kind === 'bomb' && b.kind !== 'bomb') return true;
  return a.kind === b.kind && a.len === b.len && a.wings === b.wings && a.rank > b.rank;
}

export interface DouState {
  hands: Card[][];
  /** The three cards that go to the landlord. */
  kitty: Card[];
  phase: 'bid' | 'play' | 'over';
  turn: number;
  /** Bids of this deal; null = not asked yet, 0 = passed. */
  bids: (number | null)[];
  landlord: number;
  /** Points at stake: the winning bid, doubled by every bomb and rocket. */
  stake: number;
  table: readonly Card[] | null;
  by: number;
  plays: LastPlay[];
  /** How often each seat has played, for the spring bonus. */
  played: number[];
  scores: number[];
  gained: number[];
}

const sortHand = (hand: readonly Card[]) => [...hand].sort((a, b) => level(b) - level(a) || b - a);
export function newDou(scores: number[] = [0, 0, 0], rng: Rng = Math.random): DouState {
  const deck = shuffled(range(BIG_JOKER + 1), rng);
  return {
    hands: range(3).map((p) => sortHand(deck.slice(p * 17, p * 17 + 17))), kitty: sortHand(deck.slice(51)), phase: 'bid', turn: Math.floor(rng() * 3),
    bids: [null, null, null], landlord: -1, stake: 0, table: null, by: -1, plays: [null, null, null], played: [0, 0, 0], scores, gained: [0, 0, 0],
  };
}

/** Bids 1 to 3, or 0 to pass. A new deal follows when everyone passes. */
export function bidDou(s: DouState, bid: number, rng: Rng = Math.random): DouState {
  const bids = s.bids.map((b, p) => (p === s.turn ? bid : b));
  const best = Math.max(...bids.map((b) => b ?? 0));
  if (best < 3 && bids.includes(null)) return { ...s, bids, turn: (s.turn + 1) % 3 };
  if (!best) return newDou(s.scores, rng);
  const landlord = bids.indexOf(best);
  return {
    ...s, bids, landlord, stake: best, phase: 'play', turn: landlord,
    hands: s.hands.map((h, p) => (p === landlord ? sortHand([...h, ...s.kitty]) : h)),
  };
}
export const mayPlay = (s: DouState, cards: readonly Card[]): boolean => beatsCombo(comboOf(cards), s.table && comboOf(s.table));

export function playDou(s: DouState, cards: readonly Card[]): DouState {
  const kind = comboOf(cards)!.kind;
  const hands = s.hands.map((h, p) => (p === s.turn ? h.filter((c) => !cards.includes(c)) : h));
  const next: DouState = {
    ...s, hands, table: cards, by: s.turn, turn: (s.turn + 1) % 3, stake: s.stake * (kind === 'bomb' || kind === 'rocket' ? 2 : 1),
    plays: (s.table ? s.plays : [null, null, null]).map((x, p) => (p === s.turn ? cards : x)),
    played: s.played.map((x, p) => (p === s.turn ? x + 1 : x)),
  };
  if (hands[s.turn].length) return next;
  const lordWon = s.turn === s.landlord;
  const farmers = [0, 1, 2].filter((p) => p !== s.landlord);
  // A spring: the losing side never really got to play.
  const spring = lordWon ? farmers.every((p) => !next.played[p]) : next.played[s.landlord] === 1;
  const stake = next.stake * (spring ? 2 : 1);
  const gained = s.hands.map((_, p) => (p === s.landlord ? 2 : 1) * stake * ((p === s.landlord) === lordWon ? 1 : -1));
  return { ...next, stake, gained, scores: s.scores.map((x, p) => x + gained[p]), turn: s.turn, phase: 'over' };
}
export function passDou(s: DouState): DouState {
  const turn = (s.turn + 1) % 3;
  return { ...s, turn, plays: s.plays.map((x, p) => (p === s.turn ? 'pass' : x)), table: turn === s.by ? null : s.table };
}

/** Plays worth considering. Attached cards are chosen here: loose low cards first. */
export function plansFor(hand: readonly Card[], target: Combo | null): Card[][] {
  const groups: Card[][] = range(15).map(() => []);
  for (const c of hand) groups[level(c)].push(c);
  const out: Card[][] = [];
  const attach = (main: readonly number[], count: number, size: number): Card[] | null => {
    const free = range(15).filter((l) => !main.includes(l) && groups[l].length >= size && groups[l].length < 4);
    free.sort((a, b) => Number(groups[a].length !== size) - Number(groups[b].length !== size) || Number(a >= TWO) - Number(b >= TWO) || groups[a].length - groups[b].length || a - b);
    const picked: Card[] = [];
    for (const l of free) {
      if (picked.length === count * size) break;
      // Keep the rocket together.
      if (l >= 13 && groups[13].length && groups[14].length) continue;
      picked.push(...groups[l].slice(0, size));
    }
    return picked.length === count * size ? picked : null;
  };
  const add = (kind: Kind, copies: number, rank: number, len: number, wings: 0 | 1 | 2) => {
    if (target && (target.kind !== kind || target.len !== len || target.wings !== wings || rank <= target.rank)) return;
    const main = range(len).map((k) => rank + k);
    if (main.some((l) => groups[l].length < copies)) return;
    const extra = wings ? attach(main, kind === 'four' ? 2 : len, wings) : [];
    if (extra) out.push([...main.flatMap((l) => groups[l].slice(0, copies)), ...extra]);
  };
  for (let l = 0; l < 15; l++) {
    add('single', 1, l, 1, 0);
    add('pair', 2, l, 1, 0);
    for (const w of [0, 1, 2] as const) add('triple', 3, l, 1, w);
    for (const w of [1, 2] as const) add('four', 4, l, 1, w);
    for (let len = 2; l + len - 1 <= ACE; len++) {
      if (len >= 5) add('straight', 1, l, len, 0);
      if (len >= 3) add('pairs', 2, l, len, 0);
      for (const w of [0, 1, 2] as const) add('plane', 3, l, len, w);
    }
    if (groups[l].length === 4 && (target?.kind !== 'bomb' || l > target.rank) && target?.kind !== 'rocket') out.push(groups[l]);
  }
  if (groups[13].length && groups[14].length && target?.kind !== 'rocket') out.push([groups[14][0], groups[13][0]]);
  return out;
}

const memo = new Map<string, number>();
/** Estimated number of plays needed to empty a hand with these counts per level. */
export function turnsFor(counts: readonly number[], carriers = 0): number {
  const key = counts.join('') + carriers;
  const known = memo.get(key);
  if (known !== undefined) return known;
  let single = 0;
  let pair = 0;
  let triple = 0;
  let bomb = 0;
  counts.forEach((x) => {
    if (x === 1) single++;
    else if (x === 2) pair++;
    else if (x === 3) triple++;
    else if (x === 4) bomb++;
  });
  const rocket = counts[13] && counts[14] ? 1 : 0;
  let best = triple + bomb + rocket + Math.max(0, single - rocket * 2 + pair - triple - carriers);
  for (const [copies, least] of [[1, 5], [2, 3], [3, 2]]) {
    for (let a = 0; a <= ACE - least + 1; a++) {
      let b = a;
      while (b <= ACE && counts[b] >= copies && counts[b] < 4) b++;
      for (let end = b; end - a >= least; end--) {
        const rest = counts.map((x, l) => (l >= a && l < end ? x - copies : x));
        best = Math.min(best, 1 + turnsFor(rest, carriers + (copies === 3 ? end - a : 0)));
      }
    }
  }
  if (memo.size > 200_000) memo.clear();
  memo.set(key, best);
  return best;
}
/** How much a hand can win back the lead. */
function control(counts: readonly number[]): number {
  let v = counts[14] * 2.2 + counts[13] * 1.6 + counts[TWO] * 1.1 + counts[ACE] * 0.3;
  if (counts[13] && counts[14]) v += 1.5;
  for (const x of counts) if (x === 4) v += 2.4;
  return v;
}

export function chooseDouBid(s: DouState): number {
  const counts = countLevels(s.hands[s.turn]);
  const v = control(counts) * 1.25 - turnsFor(counts) * 0.55 + 4;
  const bid = v >= 6 ? 3 : v >= 4.8 ? 2 : v >= 3.8 ? 1 : 0;
  return bid > Math.max(...s.bids.map((b) => b ?? 0)) ? bid : 0;
}

/** The AI's play, or null to pass. */
export function chooseDou(s: DouState): Card[] | null {
  const me = s.turn;
  const hand = s.hands[me];
  const now = countLevels(hand);
  const target = s.table && comboOf(s.table);
  const foe = (p: number) => (p === s.landlord) !== (me === s.landlord);
  const next = (me + 1) % 3;
  const danger = Math.min(...s.hands.map((h, p) => (foe(p) ? h.length : 99)));
  const worth = (counts: readonly number[]) => control(counts) * 0.75 - turnsFor(counts);
  let best: Card[] | null = null;
  let bestValue = -Infinity;
  for (const cards of plansFor(hand, target)) {
    if (cards.length === hand.length) return cards;
    const rest = [...now];
    for (const c of cards) rest[level(c)]--;
    const combo = comboOf(cards)!;
    let v = worth(rest) - combo.rank * 0.03;
    const loud = combo.kind === 'bomb' || combo.kind === 'rocket';
    if (loud && turnsFor(rest) > 2 && danger > 4) v -= 1.5;
    if (turnsFor(rest) === 1 && combo.rank >= TWO) v += 3;
    if (!target) {
      // Keep the enemy from going out on a single or a pair, and help a partner do so.
      if (combo.kind === 'single' && danger === 1) v -= 4 - combo.rank * 0.25;
      if (combo.kind === 'pair' && danger === 2) v -= 3 - combo.rank * 0.2;
      if (!foe(next) && s.hands[next].length === 1 && combo.kind === 'single') v += 4 - combo.rank * 0.25;
    }
    if (v > bestValue) [best, bestValue] = [cards, v];
  }
  if (!target || !best) return best;
  const partner = !foe(s.by);
  const patience = partner ? (target.rank >= 8 || s.hands[s.by].length <= 4 ? -2 : -0.35) : danger <= 2 ? 6 : danger <= 5 ? 1.6 : danger <= 9 ? 0.8 : 0.45;
  return bestValue >= worth(now) - patience ? best : null;
}
