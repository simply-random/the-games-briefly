import { rankOf } from '../../shared/cards';
import { pick, range, shuffled, type Rng } from '../../shared/util';

export interface Ask {
  from: number;
  to: number;
  rank: number;
  /** Cards handed over; 0 = go fish. */
  got: number;
  /** The fished card had the wanted rank. */
  lucky: boolean;
}
export interface FishState {
  hands: readonly (readonly number[])[];
  stock: readonly number[];
  /** Ranks that each player has collected completely. */
  books: readonly (readonly number[])[];
  /** Ranks each player is publicly known to hold. */
  known: readonly (readonly number[])[];
  turn: number;
  last: Ask | null;
  over: boolean;
}

const REFILL = 5;

/** Lays down complete ranks and refills empty hands until nothing changes. */
function settle(s: FishState): FishState {
  const hands = s.hands.map((h) => [...h]);
  const stock = [...s.stock];
  const books = s.books.map((b) => [...b]);
  for (let again = true; again; ) {
    again = false;
    hands.forEach((hand, p) => {
      for (const rank of range(13)) {
        if (hand.filter((c) => rankOf(c) === rank).length < 4) continue;
        books[p].push(rank);
        hands[p] = hands[p].filter((c) => rankOf(c) !== rank);
      }
      if (!hands[p].length && stock.length) {
        hands[p] = stock.splice(-REFILL);
        again = true;
      }
    });
  }
  const known = s.known.map((ranks, p) => ranks.filter((r) => hands[p].some((c) => rankOf(c) === r)));
  return { ...s, hands, stock, books, known, over: books.flat().length === 13 };
}

/** Next player after `p` who still holds cards. */
function after(s: FishState, p: number): number {
  const n = s.hands.length;
  for (let k = 1; k <= n; k++) if (s.hands[(p + k) % n].length) return (p + k) % n;
  return p;
}

export function newFish(players: number, rng: Rng = Math.random): FishState {
  const deck = shuffled(range(52), rng);
  const size = players > 3 ? 5 : 7;
  const hands = range(players).map(() => deck.splice(-size));
  const none = range(players).map(() => []);
  return settle({ hands, stock: deck, books: none, known: none, turn: 0, last: null, over: false });
}

/** Players who can be asked. */
export const targets = (s: FishState): number[] => range(s.hands.length).filter((p) => p !== s.turn && s.hands[p].length > 0);

export function ask(s: FishState, to: number, rank: number): FishState {
  const from = s.turn;
  const given = s.hands[to].filter((c) => rankOf(c) === rank);
  const stock = [...s.stock];
  const fished = given.length ? undefined : stock.pop();
  const lucky = fished !== undefined && rankOf(fished) === rank;
  const hands = s.hands.map((h, p) =>
    p === to ? h.filter((c) => rankOf(c) !== rank) : p === from ? [...h, ...given, ...(fished === undefined ? [] : [fished])] : h,
  );
  // Everyone heard that the player who asks holds this rank, and that the other one no longer does.
  const known = s.known.map((ranks, p) => (p === from ? [...new Set([...ranks, rank])] : p === to ? ranks.filter((r) => r !== rank) : ranks));
  const next = settle({ ...s, hands, stock, known, last: { from, to, rank, got: given.length, lucky } });
  const again = (given.length > 0 || lucky) && next.hands[from].length > 0;
  return next.over || again ? next : { ...next, turn: after(next, from) };
}

/** Uses only its own cards and what was said aloud; stronger levels remember more. */
export function fishAI(s: FishState, level: number, rng: Rng = Math.random): { to: number; rank: number } {
  const hand = s.hands[s.turn];
  const open = targets(s);
  const held = [...new Set(hand.map(rankOf))];
  const sure = open.flatMap((to) => s.known[to].filter((r) => held.includes(r)).map((rank) => ({ to, rank })));
  if (sure.length && rng() < [0, 0.25, 0.7, 1][level]) return pick(sure, rng);
  const count = (r: number) => hand.filter((c) => rankOf(c) === r).length;
  let ranks = held;
  // Do not repeat the question that has just failed, and prefer ranks that are nearly complete.
  if (level > 1) {
    const fresh = held.filter((r) => !s.known[s.turn].includes(r));
    if (fresh.length && rng() < 0.6) ranks = fresh;
    const most = Math.max(...ranks.map(count));
    if (level > 2) ranks = ranks.filter((r) => count(r) === most);
  }
  return { to: pick(open, rng), rank: pick(ranks, rng) };
}

/** Winner's number, or -1 when the best players are level. */
export function fishWinner(s: FishState): number {
  const most = Math.max(...s.books.map((b) => b.length));
  const best = range(s.books.length).filter((p) => s.books[p].length === most);
  return best.length > 1 ? -1 : best[0];
}
