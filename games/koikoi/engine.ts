import { range, shuffled, sum, type Rng } from '../../shared/util';

/** 0–47: four cards for each month, January first. */
export type Flower = number;
export type Kind = 'bright' | 'animal' | 'ribbon' | 'plain';
export const monthOf = (c: Flower): number => c >> 2;

const KINDS = ['BRPP', 'ARPP', 'BRPP', 'ARPP', 'ARPP', 'ARPP', 'ARPP', 'BAPP', 'ARPP', 'ARPP', 'BARP', 'BPPP'].join('');
export const kindOf = (c: Flower): Kind => ({ B: 'bright', A: 'animal', R: 'ribbon', P: 'plain' })[KINDS[c] as 'B' | 'A' | 'R' | 'P'] as Kind;

const RAIN = 40;
const CURTAIN = 8;
const MOON = 28;
const SAKE = 32;
const BOAR_DEER_BUTTERFLY = [24, 36, 20];
export const POETRY = [1, 5, 9];
export const BLUE = [21, 33, 37];

/** Scoring sets: the number of its name and its points. */
export type Yaku = [number, number];
export function yakuOf(cards: readonly Flower[]): Yaku[] {
  const has = (list: readonly number[]) => list.every((c) => cards.includes(c));
  const count = (k: Kind) => cards.filter((c) => kindOf(c) === k).length;
  const out: Yaku[] = [];
  const brights = count('bright');
  const rain = cards.includes(RAIN);
  if (brights === 5) out.push([0, 10]);
  else if (brights === 4) out.push(rain ? [2, 7] : [1, 8]);
  else if (brights === 3 && !rain) out.push([3, 5]);
  if (has(BOAR_DEER_BUTTERFLY)) out.push([4, 5]);
  if (has([CURTAIN, SAKE])) out.push([5, 5]);
  if (has([MOON, SAKE])) out.push([6, 5]);
  if (has(POETRY)) out.push([7, 5]);
  if (has(BLUE)) out.push([8, 5]);
  if (count('ribbon') >= 5) out.push([9, count('ribbon') - 4]);
  if (count('animal') >= 5) out.push([10, count('animal') - 4]);
  if (count('plain') >= 10) out.push([11, count('plain') - 9]);
  return out;
}
const pointsOf = (cards: readonly Flower[]) => sum(yakuOf(cards).map(([, n]) => n));

export interface KoiState {
  deck: Flower[];
  table: Flower[];
  hands: Flower[][];
  taken: Flower[][];
  turn: number;
  /** play → (match) → draw → drawn → (choice) → next turn; `match` and `drawn` hold `card`. */
  phase: 'play' | 'match' | 'draw' | 'drawn' | 'choice' | 'roundEnd' | 'over';
  card: Flower | null;
  /** Cards captured or laid down in this turn. */
  fresh: Flower[];
  /** Times that each player has played on. */
  koi: number[];
  /** Points of the sets that were already there when the player decided to play on. */
  seen: number[];
  scores: number[];
  round: number;
  rounds: number;
  dealer: number;
  result: { winner: number; yaku: Yaku[]; times: number; points: number } | null;
}

function deal(base: Pick<KoiState, 'scores' | 'round' | 'rounds' | 'dealer'>, rng: Rng): KoiState {
  for (;;) {
    const deck = shuffled(range(48), rng);
    const parts = [deck.slice(0, 8), deck.slice(8, 16), deck.slice(16, 24)];
    // Four cards of one month together make an unplayable or unfair deal.
    if (parts.some((p) => range(12).some((m) => p.filter((c) => monthOf(c) === m).length === 4))) continue;
    const order = (h: Flower[]) => h.sort((a, b) => a - b);
    return {
      ...base, deck: deck.slice(24), hands: [order(parts[0]), order(parts[1])], table: parts[2], taken: [[], []], turn: base.dealer,
      phase: 'play', card: null, fresh: [], koi: [0, 0], seen: [0, 0], result: null,
    };
  }
}
export const newKoi = (rounds = 3, rng: Rng = Math.random): KoiState => deal({ scores: [0, 0], round: 1, rounds, dealer: 0 }, rng);
/** The winner of a round deals the next one. */
export const nextKoi = (s: KoiState, rng: Rng = Math.random): KoiState =>
  deal({ scores: s.scores, round: s.round + 1, rounds: s.rounds, dealer: s.result ? s.result.winner : 1 - s.dealer }, rng);

export const matches = (s: KoiState, c: Flower): Flower[] => s.table.filter((x) => monthOf(x) === monthOf(c));

/** Takes the matching cards, or leaves `card` on the table. */
function place(s: KoiState, card: Flower, choice: Flower | undefined): KoiState {
  const same = matches(s, card);
  const won = same.length === 2 ? [choice ?? same[0]] : same;
  return {
    ...s,
    card: null,
    table: won.length ? s.table.filter((c) => !won.includes(c)) : [...s.table, card],
    taken: won.length ? s.taken.map((t, p) => (p === s.turn ? [...t, card, ...won] : t)) : s.taken,
    fresh: [...s.fresh, card, ...won],
  };
}
/** Plays a card from the hand; with two matches on the table a choice has to follow. */
export function playKoi(s: KoiState, card: Flower): KoiState {
  const next = { ...s, hands: s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h)), fresh: [] };
  return matches(s, card).length === 2 ? { ...next, phase: 'match', card } : { ...place(next, card, undefined), phase: 'draw' };
}
export const matchKoi = (s: KoiState, choice: Flower): KoiState => ({ ...place(s, s.card!, choice), phase: 'draw' });
export const drawKoi = (s: KoiState): KoiState => ({ ...s, phase: 'drawn', card: s.deck[0], deck: s.deck.slice(1) });

function endRound(s: KoiState, winner: number): KoiState {
  const phase = s.round >= s.rounds ? 'over' : 'roundEnd';
  if (winner < 0) return { ...s, phase, result: null };
  const yaku = yakuOf(s.taken[winner]);
  const base = sum(yaku.map(([, n]) => n));
  const times = (base >= 7 ? 2 : 1) * (s.koi[1 - winner] ? 2 : 1);
  const points = base * times;
  return { ...s, phase, result: { winner, yaku, times, points }, scores: s.scores.map((x, p) => (p === winner ? x + points : x)) };
}
const pass = (s: KoiState): KoiState => (s.hands.every((h) => !h.length) ? endRound(s, -1) : { ...s, turn: 1 - s.turn, phase: 'play' });

/** Settles the card drawn from the deck. */
export function settleKoi(s: KoiState, choice?: Flower): KoiState {
  const next = place(s, s.card!, choice);
  if (pointsOf(next.taken[s.turn]) <= s.seen[s.turn]) return pass(next);
  return next.hands[s.turn].length ? { ...next, phase: 'choice' } : endRound(next, s.turn);
}
export const stopKoi = (s: KoiState): KoiState => endRound(s, s.turn);
export const goOnKoi = (s: KoiState): KoiState =>
  pass({
    ...s, koi: s.koi.map((n, p) => (p === s.turn ? n + 1 : n)), seen: s.seen.map((n, p) => (p === s.turn ? pointsOf(s.taken[p]) : n)),
  });

/** Rough worth of owning a card. */
function worth(c: Flower): number {
  if (c === SAKE) return 16;
  if (c === RAIN) return 11;
  const kind = kindOf(c);
  if (kind === 'bright') return 18;
  if (kind === 'animal') return BOAR_DEER_BUTTERFLY.includes(c) ? 9 : 5;
  return kind === 'ribbon' ? (POETRY.includes(c) || BLUE.includes(c) ? 8 : 5) : 1;
}
const bestOf = (cards: readonly Flower[]) => cards.reduce((a, b) => (worth(b) > worth(a) ? b : a));

/** Quick sensible play: take the most valuable cards, or give away the least. */
function simplePlay(s: KoiState): Flower {
  const hand = s.hands[s.turn];
  const before = pointsOf(s.taken[s.turn]);
  const value = (c: Flower) => {
    const same = matches(s, c);
    if (!same.length) return -worth(c) - (kindOf(c) === 'plain' ? 0 : 3);
    const won = same.length === 2 ? [bestOf(same)] : same;
    return 4 + worth(c) + sum(won.map(worth)) + 9 * (pointsOf([...s.taken[s.turn], c, ...won]) - before);
  };
  return hand.map((c) => ({ c, v: value(c) })).reduce((a, b) => (b.v > a.v ? b : a)).c;
}
const simpleStop = (s: KoiState) => s.hands[s.turn].length < 4 || pointsOf(s.taken[s.turn]) >= 7 || s.koi[1 - s.turn] > 0;

/** One step of a game in which both sides play simply. */
function simpleStep(s: KoiState): KoiState {
  if (s.phase === 'play') return playKoi(s, simplePlay(s));
  if (s.phase === 'match') return matchKoi(s, bestOf(matches(s, s.card!)));
  if (s.phase === 'draw') return drawKoi(s);
  if (s.phase === 'drawn') return settleKoi(s, matches(s, s.card!).length === 2 ? bestOf(matches(s, s.card!)) : undefined);
  return simpleStop(s) ? stopKoi(s) : goOnKoi(s);
}
/** Mean gain of player `me` when the hidden cards are dealt at random. */
function outlook(s: KoiState, options: ((x: KoiState) => KoiState)[], samples: number, rng: Rng): number[] {
  const me = s.turn;
  const total = options.map(() => 0);
  for (let k = 0; k < samples; k++) {
    const hidden = shuffled([...s.hands[1 - me], ...s.deck], rng);
    const count = s.hands[1 - me].length;
    const hands = s.hands.map((h, p) => (p === me ? h : hidden.slice(0, count)));
    const world = { ...s, hands, deck: hidden.slice(count) };
    options.forEach((act, i) => {
      let x = act(world);
      while (x.phase !== 'roundEnd' && x.phase !== 'over') x = simpleStep(x);
      if (x.result) total[i] += x.result.points * (x.result.winner === me ? 1 : -1);
    });
  }
  return total.map((v) => v / samples);
}

/** The AI's next step in every phase. */
export function koiAI(s: KoiState, level: number, rng: Rng = Math.random, samples = 50): KoiState {
  if (s.phase === 'draw') return drawKoi(s);
  const same = s.card === null ? [] : matches(s, s.card);
  if (s.phase === 'drawn' && same.length !== 2) return settleKoi(s);
  if (level === 1 && s.phase === 'play' && rng() < 0.4) return playKoi(s, s.hands[s.turn][Math.floor(rng() * s.hands[s.turn].length)]);
  if (level < 3) return simpleStep(s);
  const options: ((x: KoiState) => KoiState)[] =
    s.phase === 'choice'
      ? [stopKoi, goOnKoi]
      : s.phase === 'play'
        ? s.hands[s.turn].flatMap((c) => (matches(s, c).length === 2 ? matches(s, c).map((m) => (x: KoiState) => matchKoi(playKoi(x, c), m)) : [(x: KoiState) => playKoi(x, c)]))
        : same.map((m) => (x: KoiState) => (x.phase === 'match' ? matchKoi(x, m) : settleKoi(x, m)));
  const values = outlook(s, options, samples, rng);
  return options[values.indexOf(Math.max(...values))](s);
}
