import { BIG_JOKER, dealUnseen, isJoker, rankOf, SMALL_JOKER, suitOf } from '../../shared/cards';
import { range, shuffled, type Rng } from '../../shared/util';

/** 0–107: two decks with four jokers; the face is the number modulo 54. */
export type Tile = number;
export const face = (c: Tile): number => c % 54;
export const pointsOf = (c: Tile): number => {
  const f = face(c);
  if (isJoker(f)) return 0;
  return rankOf(f) === 3 ? 5 : rankOf(f) === 8 || rankOf(f) === 11 ? 10 : 0;
};
const total = (cards: readonly Tile[]) => cards.reduce((n, c) => n + pointsOf(c), 0);

export const TRUMPS = 4;
/** Which cards are trumps: a suit (or -1 for none) and the rank of the current level. */
export interface Trump {
  suit: number;
  level: number;
}
interface Order {
  group: number[];
  height: number[];
}
const orders = new Map<number, Order>();
/** Group (suit, or 4 for trumps) and height of all faces; neighbouring heights form tractors. */
function orderOf({ suit, level }: Trump): Order {
  const key = suit * 20 + level;
  const known = orders.get(key);
  if (known) return known;
  const top = suit < 0 ? 13 : 14;
  const order: Order = {
    group: range(54).map((f) => (isJoker(f) || rankOf(f) === level || suitOf(f) === suit ? TRUMPS : suitOf(f))),
    height: range(54).map((f) => {
      if (f === SMALL_JOKER) return top;
      if (f === BIG_JOKER) return top + 1;
      const r = rankOf(f);
      if (r === level) return suitOf(f) === suit ? 13 : 12;
      return r > level ? r - 1 : r;
    }),
  };
  orders.set(key, order);
  return order;
}
export const groupOf = (t: Trump, c: Tile): number => orderOf(t).group[face(c)];
export const heightOf = (t: Trump, c: Tile): number => orderOf(t).height[face(c)];

/** Both copies of a card, lowest first. */
export function pairsIn(t: Trump, cards: readonly Tile[]): Tile[][] {
  const first = new Map<number, Tile>();
  const out: Tile[][] = [];
  for (const c of cards) {
    const other = first.get(face(c));
    if (other === undefined) first.set(face(c), c);
    else out.push([other, c]);
  }
  return out.sort((a, b) => heightOf(t, a[0]) - heightOf(t, b[0]));
}
/** Runs of exactly `size` pairs with neighbouring heights within one group. */
function tractorsIn(t: Trump, cards: readonly Tile[], size: number): Tile[][] {
  const pairs = pairsIn(t, cards);
  const out: Tile[][] = [];
  for (const start of pairs) {
    const run = [start];
    while (run.length < size) {
      const last = run[run.length - 1];
      const next = pairs.find((p) => groupOf(t, p[0]) === groupOf(t, last[0]) && heightOf(t, p[0]) === heightOf(t, last[0]) + 1);
      if (!next) break;
      run.push(next);
    }
    if (run.length === size) out.push(run.flat());
  }
  return out;
}
/** A single card, a pair, or a tractor of two or more pairs in a row. */
export function isLead(t: Trump, cards: readonly Tile[]): boolean {
  if (cards.length === 1) return true;
  return cards.length > 1 && cards.length % 2 === 0 && tractorsIn(t, cards, cards.length / 2).length > 0;
}
export function leadsIn(t: Trump, hand: readonly Tile[]): Tile[][] {
  const out: Tile[][] = hand.map((c) => [c]);
  for (let size = 1; ; size++) {
    const more = tractorsIn(t, hand, size);
    if (!more.length) return out;
    out.push(...more);
  }
}

/** Whether these cards may answer a lead. */
export function mayFollow(t: Trump, hand: readonly Tile[], lead: readonly Tile[], cards: readonly Tile[]): boolean {
  if (cards.length !== lead.length) return false;
  const g = groupOf(t, lead[0]);
  const own = hand.filter((c) => groupOf(t, c) === g);
  const used = cards.filter((c) => groupOf(t, c) === g);
  if (used.length < Math.min(own.length, lead.length)) return false;
  const size = lead.length >> 1;
  if (!size || own.length <= lead.length) return true;
  if (size > 1 && tractorsIn(t, own, size).length) return tractorsIn(t, used, size).length > 0;
  return pairsIn(t, used).length >= Math.min(size, pairsIn(t, own).length);
}
/** Whether `cards` beat the best play so far; they have to match the shape of the lead. */
function beats(t: Trump, cards: readonly Tile[], best: readonly Tile[]): boolean {
  const [g, b] = [groupOf(t, cards[0]), groupOf(t, best[0])];
  if (g !== b && g !== TRUMPS) return false;
  if (cards.length > 1 && !tractorsIn(t, cards, cards.length >> 1).length) return false;
  const top = (x: readonly Tile[]) => Math.max(...x.map((c) => heightOf(t, c)));
  return g !== b || top(cards) > top(best);
}
/** Index within the trick of the best play. */
export function bestPlay(t: Trump, trick: readonly (readonly Tile[])[]): number {
  let best = 0;
  trick.forEach((cards, i) => {
    if (i && beats(t, cards, trick[best])) best = i;
  });
  return best;
}

export interface TractorBid {
  seat: number;
  cards: Tile[];
  suit: number;
  /** 1 = one card of the level, 2 = a pair, 3 and 4 = a pair of jokers for no trump suit. */
  strength: number;
}
export interface TractorState {
  hands: Tile[][];
  kitty: Tile[];
  phase: 'bid' | 'bury' | 'play' | 'trickEnd' | 'handEnd' | 'over';
  trump: Trump;
  bid: TractorBid | null;
  /** Seats that passed in a row. */
  passes: number;
  /** -1 until the first deal has found its banker. */
  banker: number;
  turn: number;
  leader: number;
  trick: Tile[][];
  gone: Tile[];
  /** voids[seat][group]: the seat has shown that it has none left. */
  voids: boolean[][];
  /** Points taken by the side that plays against the banker. */
  points: number;
  /** Level of both teams: 0 = two … 12 = ace. Seats 0 and 2 form the first one. */
  levels: number[];
  /** The first team to reach this level wins. */
  target: number;
  result: { kitty: number; team: number; steps: number } | null;
}

export function sortTiles(t: Trump, hand: readonly Tile[]): Tile[] {
  return [...hand].sort((a, b) => groupOf(t, a) - groupOf(t, b) || heightOf(t, a) - heightOf(t, b) || face(a) - face(b) || a - b);
}
function deal(levels: number[], target: number, banker: number, rng: Rng): TractorState {
  const deck = shuffled(range(108), rng);
  const trump = { suit: -1, level: levels[banker < 0 ? 0 : banker % 2] };
  const first = banker < 0 ? Math.floor(rng() * 4) : banker;
  return {
    hands: range(4).map((p) => sortTiles(trump, deck.slice(p * 25, p * 25 + 25))), kitty: deck.slice(100), phase: 'bid', trump, bid: null, passes: 0,
    banker, turn: first, leader: first, trick: [], gone: [], voids: range(4).map(() => Array<boolean>(5).fill(false)), points: 0, levels, target, result: null,
  };
}
export const newTractor = (target = 3, rng: Rng = Math.random): TractorState => deal([0, 0], target, -1, rng);
export function nextTractor(s: TractorState, rng: Rng = Math.random): TractorState {
  const kept = s.result!.team === s.banker % 2;
  return deal(s.levels, s.target, (s.banker + (kept ? 2 : 1)) % 4, rng);
}

/** Bids that beat the current one. */
export function bidsFor(s: TractorState): TractorBid[] {
  const hand = s.hands[s.turn];
  const out: TractorBid[] = [];
  const copies = (f: number) => hand.filter((c) => face(c) === f);
  for (let suit = 0; suit < 4; suit++) {
    const own = copies(suit * 13 + s.trump.level);
    for (let n = 1; n <= own.length; n++) out.push({ seat: s.turn, cards: own.slice(0, n), suit, strength: n });
  }
  [SMALL_JOKER, BIG_JOKER].forEach((f, k) => {
    if (copies(f).length === 2) out.push({ seat: s.turn, cards: copies(f), suit: -1, strength: 3 + k });
  });
  return out.filter((b) => b.strength > (s.bid?.strength ?? 0));
}
function closeBidding(s: TractorState): TractorState {
  // Without a bid the first card of the kitty names the trump suit.
  const suit = s.bid ? s.bid.suit : isJoker(face(s.kitty[0])) ? -1 : suitOf(face(s.kitty[0]));
  const trump = { ...s.trump, suit };
  const banker = s.banker >= 0 ? s.banker : (s.bid?.seat ?? s.leader);
  const hands = s.hands.map((h, p) => sortTiles(trump, p === banker ? [...h, ...s.kitty] : h));
  return { ...s, trump, banker, hands, turn: banker, leader: banker, phase: 'bury' };
}
export function makeBid(s: TractorState, bid: TractorBid | null): TractorState {
  const passes = bid ? 1 : s.passes + 1;
  const next = { ...s, bid: bid ?? s.bid, passes, turn: (s.turn + 1) % 4 };
  return passes === 4 ? closeBidding(next) : next;
}
export const KITTY = 8;
export function bury(s: TractorState, cards: readonly Tile[]): TractorState {
  return { ...s, kitty: [...cards], hands: s.hands.map((h, p) => (p === s.banker ? h.filter((c) => !cards.includes(c)) : h)), phase: 'play' };
}

export const mayPlay = (s: TractorState, cards: readonly Tile[]): boolean =>
  cards.length > 0 && (s.trick.length ? mayFollow(s.trump, s.hands[s.turn], s.trick[0], cards) : isLead(s.trump, cards));

export function playTractor(s: TractorState, cards: readonly Tile[]): TractorState {
  const trick = [...s.trick, [...cards]];
  const led = groupOf(s.trump, trick[0][0]);
  const short = cards.some((c) => groupOf(s.trump, c) !== led);
  return {
    ...s,
    trick,
    hands: s.hands.map((h, p) => (p === s.turn ? h.filter((c) => !cards.includes(c)) : h)),
    gone: [...s.gone, ...cards],
    voids: short ? s.voids.map((v, p) => (p === s.turn ? v.map((x, g) => x || g === led) : v)) : s.voids,
    turn: trick.length === 4 ? s.turn : (s.turn + 1) % 4,
    phase: trick.length === 4 ? 'trickEnd' : 'play',
  };
}
/** What the points of the other side mean: which team moves up, and by how many levels. */
export function outcome(points: number): { attackers: boolean; steps: number } {
  if (points >= 80) return { attackers: true, steps: Math.min(3, Math.floor((points - 80) / 40)) };
  return { attackers: false, steps: points === 0 ? 3 : points < 40 ? 2 : 1 };
}
export function collectTractor(s: TractorState): TractorState {
  const winner = (s.leader + bestPlay(s.trump, s.trick)) % 4;
  const attack = winner % 2 !== s.banker % 2;
  let points = s.points + (attack ? total(s.trick.flat()) : 0);
  const next: TractorState = { ...s, points, trick: [], leader: winner, turn: winner, phase: 'play' };
  if (s.hands[winner].length) return next;
  // The last trick also wins the kitty, multiplied by the size of the play.
  const kitty = attack ? total(s.kitty) * 2 * s.trick[0].length : 0;
  points += kitty;
  const { attackers, steps } = outcome(points);
  const team = attackers ? 1 - (s.banker % 2) : s.banker % 2;
  const levels = s.levels.map((l, k) => (k === team ? Math.min(s.target, l + steps) : l));
  return { ...next, points, levels, result: { kitty, team, steps }, phase: levels[team] >= s.target ? 'over' : 'handEnd' };
}

/** How much a hand likes a trump suit. */
function liking(hand: readonly Tile[], level: number, suit: number): number {
  const t = { suit, level };
  const trumps = hand.filter((c) => groupOf(t, c) === TRUMPS);
  return trumps.length + trumps.filter((c) => heightOf(t, c) >= 12).length * 0.7 + pairsIn(t, trumps).length * 0.8 + (suit < 0 ? 5 : 0);
}
export function chooseTractorBid(s: TractorState): TractorBid | null {
  const hand = s.hands[s.turn];
  const rated = bidsFor(s).map((b) => ({ b, v: liking(hand, s.trump.level, b.suit) + (b.strength === 2 ? 0.5 : 0) }));
  if (!rated.length) return null;
  const best = rated.reduce((a, b) => (b.v > a.v ? b : a));
  const need = !s.bid ? 10 : s.bid.seat % 2 === s.turn % 2 ? 15 : Math.max(11, liking(hand, s.trump.level, s.bid.suit) + 2);
  return best.v >= need ? best.b : null;
}

/** How much it hurts to part with a card. */
function keepValue(t: Trump, c: Tile, paired: boolean): number {
  const h = heightOf(t, c);
  const trump = groupOf(t, c) === TRUMPS;
  return h + (trump ? 14 + (h >= 12 ? 8 : 0) : h === 11 ? 9 : 0) + (paired ? 5 : 0);
}
export function chooseBury(s: TractorState): Tile[] {
  const t = s.trump;
  const hand = s.hands[s.banker];
  const paired = new Set(pairsIn(t, hand).flat());
  const length = (g: number) => hand.filter((c) => groupOf(t, c) === g).length;
  const cost = (c: Tile) => keepValue(t, c, paired.has(c)) + pointsOf(c) * 0.9 + length(groupOf(t, c)) * 1.2 + (groupOf(t, c) === TRUMPS ? 40 : 0);
  return [...hand].sort((a, b) => cost(a) - cost(b)).slice(0, KITTY);
}

/** Cheapest cards to throw in; `feed` offers points to a winning partner. */
function throwIn(t: Trump, from: readonly Tile[], count: number, feed: boolean): Tile[] {
  if (from.length <= count) return [...from];
  const paired = new Set(pairsIn(t, from).flat());
  const cost = (c: Tile) => keepValue(t, c, paired.has(c)) + pointsOf(c) * (feed ? -3 : 1.2);
  return [...from].sort((a, b) => cost(a) - cost(b)).slice(0, count);
}
/** A legal answer that wins if `win`, or else costs little. */
function answer(t: Trump, hand: readonly Tile[], trick: readonly (readonly Tile[])[], win: boolean, feed: boolean): Tile[] {
  const lead = trick[0];
  const n = lead.length;
  const g = groupOf(t, lead[0]);
  const own = hand.filter((c) => groupOf(t, c) === g);
  const best = trick[bestPlay(t, trick)];
  const shapes = (cards: readonly Tile[]) => (n === 1 ? cards.map((c) => [c]) : tractorsIn(t, cards, n >> 1));
  const fits = own.length >= n ? shapes(own) : !own.length && g !== TRUMPS ? shapes(hand.filter((c) => groupOf(t, c) === TRUMPS)) : [];
  if (win) {
    const last = trick.length === 3;
    const winners = fits.filter((x) => beats(t, x, best));
    if (winners.length) {
      const height = (x: readonly Tile[]) => heightOf(t, x[0]) - (last ? total(x) * 0.8 : 0);
      winners.sort((a, b) => height(a) - height(b));
      // In a plain suit the highest card has the best chance to hold.
      return own.length && g !== TRUMPS && !last ? winners[winners.length - 1] : winners[0];
    }
  }
  if (own.length < n) return [...own, ...throwIn(t, hand.filter((c) => groupOf(t, c) !== g), n - own.length, feed)];
  if (n === 1) return throwIn(t, own, 1, feed);
  if (fits.length) return fits.reduce((a, b) => ((total(b) - total(a)) * (feed ? 1 : -1) > 0 ? b : a));
  const pairs = pairsIn(t, own).slice(0, n >> 1).flat();
  return [...pairs, ...throwIn(t, own.filter((c) => !pairs.includes(c)), n - pairs.length, feed)];
}
/** Quick sensible play for seat `p`. */
function simplePlay(t: Trump, hand: readonly Tile[], trick: readonly (readonly Tile[])[], leader: number, p: number): Tile[] {
  if (!trick.length) return simpleLead(t, hand);
  const at = bestPlay(t, trick);
  const friend = (leader + at) % 2 === p % 2;
  const best = trick[at];
  const safe = trick.length === 3 || heightOf(t, best[0]) >= (groupOf(t, best[0]) === TRUMPS ? 12 : 11) || best.length > 2;
  if (friend && safe) return answer(t, hand, trick, false, true);
  const stake = total(trick.flat());
  const win = !friend && (stake > 0 || trick.length < 3 || groupOf(t, trick[0][0]) !== TRUMPS);
  return answer(t, hand, trick, win, false);
}
function simpleLead(t: Trump, hand: readonly Tile[]): Tile[] {
  const rate = (x: readonly Tile[]) => {
    const trump = groupOf(t, x[0]) === TRUMPS;
    const h = heightOf(t, x[0]);
    if (x.length > 2) return 40 + x.length + h;
    if (x.length === 2) return trump ? 8 + h : h >= 9 ? 26 + h : 12 + h - total(x) * 0.5;
    if (!trump && h === 11) return 30;
    return (trump ? 9 - h * 0.3 : 10 - h * 0.5) - pointsOf(x[0]) * 1.5;
  };
  const options = [...hand.map((c) => [c]), ...pairsIn(t, hand), ...tractorsIn(t, hand, 2), ...tractorsIn(t, hand, 3)];
  return options.reduce((a, b) => (rate(b) > rate(a) ? b : a));
}

/** Plays a deal to its end with simple plays; returns the points of the side against the banker. */
function playout(s: TractorState, hands: Tile[][], kitty: readonly Tile[], trick: Tile[][]): number {
  const t = s.trump;
  let { leader, points } = s;
  for (;;) {
    while (trick.length < 4) {
      const p = (leader + trick.length) % 4;
      const cards = simplePlay(t, hands[p], trick, leader, p);
      hands[p] = hands[p].filter((c) => !cards.includes(c));
      trick.push(cards);
    }
    leader = (leader + bestPlay(t, trick)) % 4;
    const attack = leader % 2 !== s.banker % 2;
    if (attack) points += total(trick.flat());
    if (!hands[leader].length) return points + (attack ? total(kitty) * 2 * trick[0].length : 0);
    trick = [];
  }
}
function candidates(s: TractorState): Tile[][] {
  const t = s.trump;
  const hand = s.hands[s.turn];
  const out = new Map<string, Tile[]>();
  const add = (cards: Tile[]) => out.set(cards.map(face).sort((a, b) => a - b).join(), cards);
  if (s.trick.length) {
    add(simplePlay(t, hand, s.trick, s.leader, s.turn));
    for (const win of [true, false]) for (const feed of [true, false]) add(answer(t, hand, s.trick, win, feed));
    const g = groupOf(t, s.trick[0][0]);
    const own = hand.filter((c) => groupOf(t, c) === g);
    if (s.trick[0].length === 1 && own.length) for (const c of own.slice(-3)) add([c]);
    return [...out.values()].filter((cards) => mayPlay(s, cards));
  }
  add(simpleLead(t, hand));
  for (let g = 0; g <= TRUMPS; g++) {
    const own = hand.filter((c) => groupOf(t, c) === g);
    if (!own.length) continue;
    add(throwIn(t, own, 1, false));
    add([own[own.length - 1]]);
    const pairs = pairsIn(t, own);
    if (pairs.length) add(pairs[pairs.length - 1]);
  }
  tractorsIn(t, hand, 2).forEach(add);
  return [...out.values()];
}

/** The AI tries its best plays on random deals of the unseen cards. */
export function chooseTractor(s: TractorState, rng: Rng = Math.random, samples = 40, budget = 700): Tile[] {
  const options = candidates(s);
  if (options.length === 1) return options[0];
  const me = s.turn;
  const end = Date.now() + budget;
  const known = new Set([...s.hands[me], ...s.gone, ...(me === s.banker ? s.kitty : [])]);
  const pool = range(108).filter((c) => !known.has(c));
  const need = s.hands.map((h, p) => (p === me ? 0 : h.length));
  const value = options.map(() => 0);
  const side = me % 2 === s.banker % 2 ? -1 : 1;
  for (let k = 0; k < samples && (k < 3 || Date.now() < end); k++) {
    const hands = dealUnseen(pool, need, (p, c) => !s.voids[p][groupOf(s.trump, c)], rng);
    hands[me] = s.hands[me];
    const dealt = new Set(hands.flat());
    const kitty = me === s.banker ? s.kitty : pool.filter((c) => !dealt.has(c));
    options.forEach((cards, i) => {
      const rest = hands.map((h, p) => (p === me ? h.filter((c) => !cards.includes(c)) : h));
      const points = playout(s, rest, kitty, [...s.trick, cards]);
      value[i] += side * (points + (points >= 80 ? 25 : 0));
    });
  }
  return options[value.indexOf(Math.max(...value))];
}
export const levelName = (level: number): string => ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'][level];
