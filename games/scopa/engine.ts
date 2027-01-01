import { cardOf, DIAMONDS, lowRank, suitOf, type Card } from '../../shared/cards';
import { range, shuffled, sum, type Rng } from '../../shared/util';

/** Forty cards: ace to seven, jack (8), queen (9) and king (10). Diamonds stand for coins. */
export const DECK: readonly Card[] = range(52).filter((c) => lowRank(c) <= 7 || lowRank(c) > 10);
export const valueOf = (c: Card): number => (lowRank(c) <= 7 ? lowRank(c) : lowRank(c) - 3);
/** The seven of coins. */
export const SETTEBELLO: Card = cardOf(DIAMONDS, 5);

export interface ScopaState {
  deck: Card[];
  table: Card[];
  hands: Card[][];
  taken: Card[][];
  /** Sweeps in this deal. */
  sweeps: number[];
  turn: number;
  dealer: number;
  lastTaker: number;
  /** The latest play: who, which card, what it took and whether it swept the table. */
  last: { p: number; card: Card; won: Card[]; sweep: boolean } | null;
  scores: number[];
  /** Points of the deal per player: cards, coins, settebello, primiera, sweeps. */
  detail: number[][] | null;
  target: number;
  phase: 'play' | 'handEnd' | 'over';
}

function deal(scores: number[], target: number, dealer: number, rng: Rng): ScopaState {
  for (;;) {
    const deck = shuffled(DECK, rng);
    const table = deck.slice(0, 4);
    if (table.filter((c) => valueOf(c) === 10).length > 2) continue;
    return {
      table, hands: [deck.slice(4, 7), deck.slice(7, 10)], deck: deck.slice(10), taken: [[], []], sweeps: [0, 0], turn: 1 - dealer, dealer,
      lastTaker: -1, last: null, scores, detail: null, target, phase: 'play',
    };
  }
}
export const newScopa = (target = 11, rng: Rng = Math.random): ScopaState => deal([0, 0], target, 1, rng);
export const nextScopa = (s: ScopaState, rng: Rng = Math.random): ScopaState => deal(s.scores, s.target, 1 - s.dealer, rng);

/** Every way to take cards: a single card of the same value if there is one, otherwise any group with that sum. */
export function captures(table: readonly Card[], card: Card): Card[][] {
  const v = valueOf(card);
  const equal = table.filter((c) => valueOf(c) === v);
  if (equal.length) return equal.map((c) => [c]);
  const out: Card[][] = [];
  const search = (at: number, left: number, chosen: Card[]) => {
    if (!left) return void out.push(chosen);
    for (let i = at; i < table.length; i++) if (valueOf(table[i]) <= left) search(i + 1, left - valueOf(table[i]), [...chosen, table[i]]);
  };
  search(0, v, []);
  return out;
}

/** Best card per suit for the primiera: sevens count most, then sixes and aces. */
const PRIME = [0, 16, 12, 13, 14, 15, 18, 21, 10, 10, 10];
export function primiera(cards: readonly Card[]): number {
  const best = range(4).map((suit) => Math.max(0, ...cards.filter((c) => suitOf(c) === suit).map((c) => PRIME[valueOf(c)])));
  return best.includes(0) ? 0 : sum(best);
}
/** Points per player: cards, coins, settebello, primiera, sweeps. */
export function scoreScopa(taken: readonly (readonly Card[])[], sweeps: readonly number[]): number[][] {
  const coins = taken.map((t) => t.filter((c) => suitOf(c) === DIAMONDS).length);
  const prime = taken.map(primiera);
  return [0, 1].map((p) => [
    +(taken[p].length > 20), +(coins[p] > 5), +taken[p].includes(SETTEBELLO), +(prime[p] > prime[1 - p]), sweeps[p],
  ]);
}

export function playScopa(s: ScopaState, card: Card, won: readonly Card[]): ScopaState {
  const p = s.turn;
  let hands = s.hands.map((h, k) => (k === p ? h.filter((c) => c !== card) : h));
  let deck = s.deck;
  let table = won.length ? s.table.filter((c) => !won.includes(c)) : [...s.table, card];
  let taken = won.length ? s.taken.map((t, k) => (k === p ? [...t, card, ...won] : t)) : s.taken;
  const lastTaker = won.length ? p : s.lastTaker;
  const empty = hands.every((h) => !h.length);
  const done = empty && !deck.length;
  const sweep = won.length > 0 && !table.length && !done;
  const sweeps = s.sweeps.map((n, k) => (k === p && sweep ? n + 1 : n));
  if (empty && !done) {
    hands = [deck.slice(0, 3), deck.slice(3, 6)];
    deck = deck.slice(6);
  }
  const next: ScopaState = { ...s, hands, deck, table, taken, lastTaker, sweeps, turn: 1 - p, last: { p, card, won: [...won], sweep } };
  if (!done) return next;
  // The rest goes to whoever captured last.
  if (lastTaker >= 0) taken = taken.map((t, k) => (k === lastTaker ? [...t, ...table] : t));
  table = [];
  const detail = scoreScopa(taken, sweeps);
  const scores = s.scores.map((x, k) => x + sum(detail[k]));
  const over = Math.max(...scores) >= s.target && scores[0] !== scores[1];
  return { ...next, table, taken, detail, scores, phase: over ? 'over' : 'handEnd' };
}

export interface ScopaMove {
  card: Card;
  won: Card[];
}
export const scopaMoves = (s: ScopaState): ScopaMove[] =>
  s.hands[s.turn].flatMap((card): ScopaMove[] => {
    const ways = captures(s.table, card);
    return ways.length ? ways.map((won) => ({ card, won })) : [{ card, won: [] }];
  });

const worth = (c: Card) => 1 + (suitOf(c) === DIAMONDS ? 1.3 : 0) + (c === SETTEBELLO ? 7 : 0) + (PRIME[valueOf(c)] - 10) * 0.18;
/** Quick estimate of a move: what it takes, and what it leaves to the opponent. */
function rate(s: ScopaState, { card, won }: ScopaMove): number {
  const left = won.length ? s.table.filter((c) => !won.includes(c)) : [...s.table, card];
  const total = sum(left.map(valueOf));
  let v = won.length ? worth(card) + sum(won.map(worth)) : -worth(card) * 0.6;
  if (won.length && !left.length) v += 8;
  if (total > 0 && total <= 10) v -= 4;
  if (left.includes(SETTEBELLO)) v -= 3;
  return v;
}
const simple = (s: ScopaState): ScopaMove => scopaMoves(s).map((m) => ({ m, v: rate(s, m) })).reduce((a, b) => (b.v > a.v ? b : a)).m;

export function scopaAI(s: ScopaState, level: number, rng: Rng = Math.random, samples = 60): ScopaMove {
  const moves = scopaMoves(s);
  if (moves.length === 1) return moves[0];
  if (level === 1 && rng() < 0.5) return moves[Math.floor(rng() * moves.length)];
  if (level < 3) return simple(s);
  const me = s.turn;
  const total = moves.map(() => 0);
  for (let k = 0; k < samples; k++) {
    // Deal the unseen cards at random and play on with simple moves.
    const hidden = shuffled([...s.hands[1 - me], ...s.deck], rng);
    const count = s.hands[1 - me].length;
    const world = { ...s, hands: s.hands.map((h, p) => (p === me ? h : hidden.slice(0, count))), deck: hidden.slice(count) };
    moves.forEach((m, i) => {
      let x = playScopa(world, m.card, m.won);
      while (x.phase === 'play') {
        const next = simple(x);
        x = playScopa(x, next.card, next.won);
      }
      total[i] += x.scores[me] - x.scores[1 - me];
    });
  }
  return moves[total.indexOf(Math.max(...total))];
}
