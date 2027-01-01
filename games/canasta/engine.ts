import { isJoker, isRed, rankOf, suitOf } from '../../shared/cards';
import { range, shuffled, sum, type Rng } from '../../shared/util';

/** 0–107: two decks with four jokers; the face is the number modulo 54. */
export type Tile = number;
export const face = (c: Tile): number => c % 54;
/** 0 = two … 12 = ace, 13 = joker. */
export const rank = (c: Tile): number => (isJoker(face(c)) ? 13 : rankOf(face(c)));
export const isWild = (c: Tile): boolean => rank(c) === 0 || rank(c) === 13;
const isThree = (c: Tile) => rank(c) === 1;
export const isRedThree = (c: Tile): boolean => isThree(c) && isRed(face(c));
export function valueOf(c: Tile): number {
  const r = rank(c);
  if (r === 13) return 50;
  if (r === 0 || r === 12) return 20;
  return r >= 6 ? 10 : 5;
}

export interface Meld {
  rank: number;
  cards: Tile[];
}
export const isCanasta = (m: Meld): boolean => m.cards.length >= 7;
export const isPure = (m: Meld): boolean => !m.cards.some(isWild);

export interface CanastaState {
  hands: Tile[][];
  stock: Tile[];
  pile: Tile[];
  /** A frozen pile can only be taken with a natural pair. */
  frozen: boolean;
  /** Melds and red threes of both teams; seats 0 and 2 form the first one. */
  melds: Meld[][];
  reds: Tile[][];
  turn: number;
  phase: 'draw' | 'play' | 'handEnd' | 'over';
  /** Cards that came into the hand in this turn. */
  fresh: Tile[];
  /** Number of pile cards that a seat took in its latest turn. */
  took: number[];
  scores: number[];
  /** Per team: melded cards, canastas, red threes, going out, cards left in hand. */
  detail: number[][] | null;
  out: number;
  target: number;
  dealer: number;
}

const teamOf = (p: number) => p % 2;
export const sortTiles = (hand: readonly Tile[]): Tile[] =>
  [...hand].sort((a, b) => (isWild(a) ? 20 : 0) + rank(a) - (isWild(b) ? 20 : 0) - rank(b) || suitOf(face(a)) - suitOf(face(b)) || a - b);

function deal(scores: number[], target: number, dealer: number, rng: Rng): CanastaState {
  const deck = shuffled(range(108), rng);
  const hands = range(4).map(() => deck.splice(0, 11));
  const reds: Tile[][] = [[], []];
  hands.forEach((h, p) => {
    for (let i = 0; i < h.length; ) {
      if (isRedThree(h[i])) {
        reds[teamOf(p)].push(h[i]);
        h[i] = deck.pop()!;
      } else i++;
    }
  });
  const pile: Tile[] = [];
  do pile.push(deck.pop()!);
  while (isWild(pile[pile.length - 1]) || isRedThree(pile[pile.length - 1]));
  return {
    hands: hands.map(sortTiles), stock: deck, pile, frozen: pile.length > 1, melds: [[], []], reds, turn: (dealer + 1) % 4, phase: 'draw', fresh: [],
    took: [0, 0, 0, 0], scores, detail: null, out: -1, target, dealer,
  };
}
/** A target of 0 means a single deal. */
export const newCanasta = (target = 0, rng: Rng = Math.random): CanastaState => deal([0, 0], target, 3, rng);
export const nextCanasta = (s: CanastaState, rng: Rng = Math.random): CanastaState => deal(s.scores, s.target, (s.dealer + 1) % 4, rng);

/** Points that the first meld of a team has to be worth. */
export const minimumFor = (score: number): number => (score < 0 ? 15 : score < 1500 ? 50 : score < 3000 ? 90 : 120);

/** Adds cards to the melds of a team; wild cards go where they are needed. Null when that is not allowed. */
export function layOut(melds: readonly Meld[], cards: readonly Tile[]): Meld[] | null {
  const wilds = cards.filter(isWild);
  const next = melds.map((m) => ({ rank: m.rank, cards: [...m.cards] }));
  const touched = new Set<Meld>();
  for (const c of cards) {
    if (isWild(c)) continue;
    if (isThree(c)) return null;
    let m = next.find((x) => x.rank === rank(c));
    if (!m) next.push((m = { rank: rank(c), cards: [] }));
    m.cards.push(c);
    touched.add(m);
  }
  const wildIn = (m: Meld) => m.cards.filter(isWild).length;
  for (const m of touched) while (m.cards.length < 3 && wilds.length) m.cards.push(wilds.pop()!);
  const pool = touched.size ? [...touched] : next;
  while (wilds.length) {
    // Finish the nearest canasta first, and spoil a pure one only if nothing else is left.
    const room = pool.filter((m) => wildIn(m) < 3 && m.cards.length > wildIn(m) + 1);
    if (!room.length) return null;
    const rate = (m: Meld) => (m.cards.length < 7 ? m.cards.length : 0) + (isPure(m) && m.cards.length >= 5 ? -4 : 0);
    room.reduce((a, b) => (rate(b) > rate(a) ? b : a)).cards.push(wilds.pop()!);
  }
  return next.every((m) => m.cards.length >= 3 && m.cards.length - wildIn(m) >= 2 && wildIn(m) <= 3) ? next : null;
}

/** Checks a meld of cards from the hand together with cards from elsewhere; `rest` is the size of the hand afterwards. */
function tryMeld(s: CanastaState, cards: readonly Tile[], rest: number): Meld[] | null {
  const team = teamOf(s.turn);
  if (!cards.length) return null;
  const melds = layOut(s.melds[team], cards);
  if (!melds) return null;
  if (!s.melds[team].length && sum(cards.map(valueOf)) < minimumFor(s.scores[team])) return null;
  // Without a canasta a team cannot go out, so a card must stay after the discard.
  return rest >= 2 || melds.some(isCanasta) ? melds : null;
}
export const mayMeld = (s: CanastaState, cards: readonly Tile[]): boolean =>
  s.phase === 'play' && tryMeld(s, cards, s.hands[s.turn].length - cards.length) !== null;

/** Whether the pile can be taken by melding its top card with these cards from the hand. */
export function mayTake(s: CanastaState, cards: readonly Tile[]): boolean {
  const top = s.pile[s.pile.length - 1];
  if (s.phase !== 'draw' || top === undefined || isWild(top) || isThree(top)) return false;
  const team = teamOf(s.turn);
  const same = cards.filter((c) => rank(c) === rank(top)).length;
  const open = s.melds[team].length > 0 && !s.frozen;
  const fits = same >= 2 || (open && (s.melds[team].some((m) => m.rank === rank(top)) || (same === 1 && cards.some(isWild))));
  return fits && tryMeld(s, [...cards, top], s.hands[s.turn].length - cards.length + s.pile.length - 1) !== null;
}

const replaceAt = <T>(list: readonly T[], i: number, value: T) => list.map((x, k) => (k === i ? value : x));

function finish(s: CanastaState, out: number): CanastaState {
  const detail = [0, 1].map((team) => {
    const melds = s.melds[team];
    const reds = s.reds[team].length;
    return [
      sum(melds.flatMap((m) => m.cards).map(valueOf)),
      sum(melds.filter(isCanasta).map((m) => (isPure(m) ? 500 : 300))),
      (reds === 4 ? 800 : reds * 100) * (melds.length ? 1 : -1) + 0,
      out >= 0 && teamOf(out) === team ? 100 : 0,
      -sum(s.hands.flatMap((h, p) => (teamOf(p) === team ? h : [])).map(valueOf)) + 0,
    ];
  });
  const scores = s.scores.map((x, team) => x + sum(detail[team]));
  const over = !s.target || (Math.max(...scores) >= s.target && scores[0] !== scores[1]);
  return { ...s, detail, scores, out, phase: over ? 'over' : 'handEnd' };
}

/** Draws from the stock; the deal ends when it is empty. */
export function drawCanasta(s: CanastaState): CanastaState {
  const stock = [...s.stock];
  const reds = [...s.reds[teamOf(s.turn)]];
  for (;;) {
    const c = stock.pop();
    const next = { ...s, stock, reds: replaceAt(s.reds, teamOf(s.turn), reds), took: replaceAt(s.took, s.turn, 0) };
    if (c === undefined) return finish(next, -1);
    if (isRedThree(c)) reds.push(c);
    else return { ...next, hands: replaceAt(s.hands, s.turn, sortTiles([...s.hands[s.turn], c])), fresh: [c], phase: 'play' };
  }
}
export function takePile(s: CanastaState, cards: readonly Tile[]): CanastaState {
  const team = teamOf(s.turn);
  const top = s.pile[s.pile.length - 1];
  const below = s.pile.slice(0, -1);
  const gained = below.filter((c) => !isRedThree(c));
  const hand = sortTiles([...s.hands[s.turn].filter((c) => !cards.includes(c)), ...gained]);
  const next: CanastaState = {
    ...s, hands: replaceAt(s.hands, s.turn, hand), pile: [], frozen: false, fresh: gained, phase: 'play', took: replaceAt(s.took, s.turn, s.pile.length),
    melds: replaceAt(s.melds, team, layOut(s.melds[team], [...cards, top])!), reds: replaceAt(s.reds, team, [...s.reds[team], ...below.filter(isRedThree)]),
  };
  return hand.length ? next : finish(next, s.turn);
}
export function meldCanasta(s: CanastaState, cards: readonly Tile[]): CanastaState {
  const team = teamOf(s.turn);
  const hands = replaceAt(s.hands, s.turn, s.hands[s.turn].filter((c) => !cards.includes(c)));
  const next = { ...s, hands, melds: replaceAt(s.melds, team, layOut(s.melds[team], cards)!) };
  return hands[s.turn].length ? next : finish(next, s.turn);
}
export const mayDiscard = (s: CanastaState): boolean =>
  s.phase === 'play' && (s.hands[s.turn].length > 1 || s.melds[teamOf(s.turn)].some(isCanasta));
export function discardCanasta(s: CanastaState, c: Tile): CanastaState {
  const hands = replaceAt(s.hands, s.turn, s.hands[s.turn].filter((x) => x !== c));
  const next: CanastaState = { ...s, hands, pile: [...s.pile, c], frozen: s.frozen || isWild(c), fresh: [] };
  return hands[s.turn].length ? { ...next, phase: 'draw', turn: (s.turn + 1) % 4 } : finish(next, s.turn);
}

const groupsOf = (hand: readonly Tile[]) =>
  range(13)
    .slice(2)
    .map((r) => hand.filter((c) => rank(c) === r))
    .filter((g) => g.length);

/** Cheapest first meld that reaches the minimum, together with `top` if the pile is taken. */
function openingMeld(s: CanastaState, hand: readonly Tile[], top?: Tile): Tile[] | null {
  const need = minimumFor(s.scores[teamOf(s.turn)]);
  const wilds = hand.filter(isWild).sort((a, b) => valueOf(a) - valueOf(b));
  const groups = groupsOf(hand);
  const chosen: Tile[] = [];
  let worth = 0;
  const add = (cards: readonly Tile[]) => {
    chosen.push(...cards);
    worth += sum(cards.map(valueOf));
  };
  if (top !== undefined) {
    const own = groups.find((g) => rank(g[0]) === rank(top));
    if (!own || own.length < 2) return null;
    add(own);
    worth += valueOf(top);
  }
  const rest = groups.filter((g) => top === undefined || rank(g[0]) !== rank(top)).sort((a, b) => valueOf(b[0]) - valueOf(a[0]));
  for (const g of rest) if (worth < need && g.length >= 3) add(g);
  for (const g of rest) {
    if (worth >= need || g.length !== 2 || !wilds.length) continue;
    add([...g, wilds.pop()!]);
  }
  return worth >= need && chosen.length ? chosen : null;
}

/** Cards with which the AI takes the pile, or null to draw. */
export function chooseTake(s: CanastaState): Tile[] | null {
  const hand = s.hands[s.turn];
  const top = s.pile[s.pile.length - 1];
  if (top === undefined || isWild(top) || isThree(top)) return null;
  const melds = s.melds[teamOf(s.turn)];
  const own = hand.filter((c) => rank(c) === rank(top));
  const options = melds.length ? [[], own.slice(0, 2), ...(s.pile.length > 3 ? hand.filter(isWild).slice(0, 1).map((w) => [...own.slice(0, 1), w]) : [])] : [openingMeld(s, hand, top) ?? []];
  return options.find((cards) => mayTake(s, cards)) ?? null;
}

/** Cards that the AI melds next, or null when it is ready to discard. */
export function chooseMeld(s: CanastaState): Tile[] | null {
  const hand = s.hands[s.turn];
  const melds = s.melds[teamOf(s.turn)];
  const allowed = (cards: Tile[] | null) => (cards && cards.length && mayMeld(s, cards) ? cards : null);
  if (!melds.length) return allowed(openingMeld(s, hand));
  const wilds = hand.filter(isWild);
  const groups = groupsOf(hand);
  const known = (g: readonly Tile[]) => melds.some((m) => m.rank === rank(g[0]));
  // Go out when everything but one discard finds a place.
  const spare = [...wilds];
  const placed: Tile[] = [];
  for (const g of groups) {
    const lacking = known(g) ? 0 : 3 - g.length;
    if (lacking > 1 || lacking > spare.length) continue;
    placed.push(...g, ...spare.splice(0, Math.max(0, lacking)));
  }
  for (const all of [[...placed, ...spare], placed]) if (hand.length - all.length <= 1 && allowed(all)) return all;
  const plain = allowed(groups.filter((g) => known(g) || g.length >= 3).flat());
  if (plain) return plain;
  for (const g of groups) if ((known(g) || g.length >= 3) && allowed(g)) return g;
  // Wild cards finish canastas.
  for (const m of [...melds].sort((a, b) => b.cards.length - a.cards.length)) {
    const gap = 7 - m.cards.length;
    if (gap > 0 && gap <= wilds.length && gap <= 3 - m.cards.filter(isWild).length) {
      const cards = allowed(wilds.slice(0, gap));
      if (cards && layOut(melds, cards)?.some((x) => x.rank === m.rank && x.cards.length >= 7)) return cards;
    }
  }
  const pair = groups.find((g) => g.length === 2);
  return hand.length > 9 && wilds.length > 1 && pair ? allowed([...pair, wilds[0]]) : null;
}

export function chooseDiscard(s: CanastaState): Tile {
  const hand = s.hands[s.turn];
  const team = teamOf(s.turn);
  const risk = Math.min(12, s.pile.length);
  const cost = (c: Tile) => {
    if (isWild(c)) return 40 + valueOf(c);
    if (isThree(c)) return risk > 4 ? -6 : 1;
    const same = hand.filter((x) => rank(x) === rank(c)).length;
    const wanted = s.melds[1 - team].some((m) => m.rank === rank(c)) && !s.frozen;
    const seen = s.pile.some((x) => rank(x) === rank(c));
    return (wanted ? 5 + risk * 1.5 : 0) + (same - 1) * 4 - (seen ? risk * 0.4 : 0) - valueOf(c) * 0.1;
  };
  return hand.reduce((a, b) => (cost(b) < cost(a) ? b : a));
}

/** One step of the AI. */
export function canastaAI(s: CanastaState): CanastaState {
  if (s.phase === 'draw') {
    const cards = chooseTake(s);
    return cards ? takePile(s, cards) : drawCanasta(s);
  }
  const cards = chooseMeld(s);
  return cards ? meldCanasta(s, cards) : discardCanasta(s, chooseDiscard(s));
}
