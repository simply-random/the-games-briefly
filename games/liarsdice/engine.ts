import { randInt, range, sum, type Rng } from '../../shared/util';

export interface Bid {
  count: number;
  face: number;
}
export interface LiarState {
  dice: number[][];
  turn: number;
  bid: Bid | null;
  bidder: number;
  history: { player: number; bid: Bid }[];
  phase: 'bid' | 'reveal' | 'over';
  /** Outcome of the latest challenge. */
  outcome: { caller: number; actual: number; loser: number } | null;
}

const roll = (n: number, rng: Rng) => range(n).map(() => 1 + randInt(6, rng)).sort((a, b) => a - b);
export const newLiar = (players: number, rng: Rng = Math.random): LiarState => ({
  dice: range(players).map(() => roll(5, rng)), turn: 0, bid: null, bidder: -1, history: [], phase: 'bid', outcome: null,
});

export const totalDice = (s: LiarState): number => sum(s.dice.map((d) => d.length));
/** Dice showing the face; ones are wild. */
export const countFace = (dice: readonly number[], face: number): number => dice.filter((d) => d === face || d === 1).length;
/** A bid must raise the count, or keep it and raise the face (2–6). */
export const isHigher = (bid: Bid, over: Bid | null): boolean =>
  !over || bid.count > over.count || (bid.count === over.count && bid.face > over.face);

const nextAlive = (dice: readonly number[][], from: number): number => {
  let p = from;
  do p = (p + 1) % dice.length;
  while (!dice[p].length);
  return p;
};

export function makeBid(s: LiarState, bid: Bid): LiarState {
  return {
    ...s, bid, bidder: s.turn, turn: nextAlive(s.dice, s.turn), history: [...s.history, { player: s.turn, bid }], outcome: null,
  };
}

export function callLiar(s: LiarState): LiarState {
  const bid = s.bid!;
  const actual = countFace(s.dice.flat(), bid.face);
  return { ...s, phase: 'reveal', outcome: { caller: s.turn, actual, loser: actual >= bid.count ? s.turn : s.bidder } };
}

/** Takes a die from the loser and rolls again; the game ends when you (player 0) or everyone else is out. */
export function nextLiarRound(s: LiarState, rng: Rng = Math.random): LiarState {
  const { loser } = s.outcome!;
  const sizes = s.dice.map((d, p) => d.length - (p === loser ? 1 : 0));
  const dice = sizes.map((n) => roll(n, rng));
  const base = { dice, bid: null, bidder: -1, history: [], outcome: null };
  if (!sizes[0] || sizes.filter(Boolean).length === 1) return { ...base, phase: 'over', turn: sizes[0] ? 0 : nextAlive(dice, 0) };
  return { ...base, phase: 'bid', turn: sizes[loser] ? loser : nextAlive(dice, loser) };
}

/** Chance that at least `need` of `n` hidden dice match a face, counting wild ones. */
export function chanceAtLeast(need: number, n: number): number {
  if (need <= 0) return 1;
  let total = 0;
  let ways = 1;
  for (let k = 0; k <= n; k++) {
    if (k >= need) total += ways * (1 / 3) ** k * (2 / 3) ** (n - k);
    ways = (ways * (n - k)) / (k + 1);
  }
  return total;
}

export function liarAI(s: LiarState, rng: Rng = Math.random): LiarState {
  const mine = s.dice[s.turn];
  const hidden = totalDice(s) - mine.length;
  const chance = (b: Bid) => chanceAtLeast(b.count - countFace(mine, b.face), hidden);
  const base = s.bid?.count ?? Math.max(1, Math.floor(totalDice(s) / 3) - 1);
  const bids = [0, 1, 2]
    .flatMap((k) => range(5).map((f) => ({ count: base + k, face: f + 2 })))
    .filter((b) => isHigher(b, s.bid) && b.count <= totalDice(s));
  let best: Bid | null = null;
  let bestScore = -1;
  for (const b of bids) {
    // Some randomness hides which faces the AI really holds.
    const score = chance(b) + rng() * 0.22;
    if (score > bestScore) [best, bestScore] = [b, score];
  }
  if (!best) return callLiar(s);
  if (s.bid && (1 - chance(s.bid)) * 1.05 > chance(best) + rng() * 0.1) return callLiar(s);
  return makeBid(s, best);
}
