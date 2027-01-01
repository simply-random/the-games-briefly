import { newDeck, rankOf, suitOf, type Card } from '../../shared/cards';
import { range, sum, type Rng } from '../../shared/util';

export type Action = '' | 'blind' | 'fold' | 'check' | 'call' | 'raise' | 'allIn';
export interface Player {
  cards: Card[];
  chips: number;
  /** Chips put in during this betting round and during the whole hand. */
  bet: number;
  total: number;
  folded: boolean;
  /** Out of chips and out of the game. */
  out: boolean;
  acted: boolean;
  last: Action;
}
export interface HoldemState {
  players: Player[];
  board: Card[];
  deck: Card[];
  button: number;
  turn: number;
  /** Highest bet of this round and the least amount to raise it by. */
  bet: number;
  minRaise: number;
  raises: number;
  /** bet: someone has to act; deal: the next cards are about to come; end: the hand is settled. */
  phase: 'bet' | 'deal' | 'end' | 'over';
  hand: number;
  /** What each winner got, with the class of the hand when cards were shown. */
  wins: { p: number; amount: number; rank: number | null }[];
}

export const START_CHIPS = 1000;
const BIG_BLINDS = [20, 40, 60, 100, 200, 300, 400, 600, 800, 1000];
/** The big blind grows every eight hands. */
export const bigBlind = (hand: number): number => BIG_BLINDS[Math.min(BIG_BLINDS.length - 1, Math.floor((hand - 1) / 8))];

/** Names of the hand classes that `rankHand` counts from 0. */
export const HAND_NAMES = ['high', 'pair', 'twoPair', 'three', 'straight', 'flush', 'fullHouse', 'four', 'straightFlush'] as const;
export const handClass = (value: number): number => Math.floor(value / 16 ** 5);

/** Highest card of a straight among the ranks in `mask`, or -1. The ace also counts below the two. */
function straightTop(mask: number): number {
  const m = (mask << 1) | ((mask >> 12) & 1);
  for (let top = 12; top >= 3; top--) if (((m >> (top - 3)) & 31) === 31) return top;
  return -1;
}

/** Value of the best five-card hand among the cards; higher wins and equal values tie. */
export function rankHand(cards: readonly Card[]): number {
  const counts = new Array<number>(13).fill(0);
  const suits = [0, 0, 0, 0];
  for (const c of cards) {
    counts[rankOf(c)]++;
    suits[suitOf(c)] |= 1 << rankOf(c);
  }
  const score = (kind: number, ranks: number[]) => range(5).reduce((v, k) => v * 16 + (ranks[k] ?? 0), kind);
  const size = (mask: number) => {
    let n = 0;
    for (let m = mask; m; m &= m - 1) n++;
    return n;
  };
  const descending = (mask: number) => {
    const out: number[] = [];
    for (let r = 12; r >= 0; r--) if (mask & (1 << r)) out.push(r);
    return out;
  };
  const flush = suits.find((m) => size(m) >= 5);
  if (flush !== undefined && straightTop(flush) >= 0) return score(8, [straightTop(flush)]);
  let all = 0;
  const groups: number[][] = [[], [], [], [], []];
  for (let r = 12; r >= 0; r--) {
    if (counts[r]) all |= 1 << r;
    groups[counts[r]].push(r);
  }
  const [, , pairs, threes, fours] = groups;
  const rest = (...used: number[]) => descending(all).filter((r) => !used.includes(r));
  if (fours.length) return score(7, [fours[0], rest(fours[0])[0]]);
  if (threes.length && (threes.length > 1 || pairs.length)) return score(6, [threes[0], Math.max(threes[1] ?? -1, pairs[0] ?? -1)]);
  if (flush !== undefined) return score(5, descending(flush).slice(0, 5));
  if (straightTop(all) >= 0) return score(4, [straightTop(all)]);
  if (threes.length) return score(3, [threes[0], ...rest(threes[0]).slice(0, 2)]);
  if (pairs.length > 1) return score(2, [pairs[0], pairs[1], rest(pairs[0], pairs[1])[0]]);
  if (pairs.length) return score(1, [pairs[0], ...rest(pairs[0]).slice(0, 3)]);
  return score(0, rest().slice(0, 5));
}

const next = (s: Pick<HoldemState, 'players'>, from: number, ok: (p: Player) => boolean): number => {
  for (let k = 1; k <= s.players.length; k++) {
    const i = (from + k) % s.players.length;
    if (ok(s.players[i])) return i;
  }
  return -1;
};
const canAct = (p: Player) => !p.folded && p.chips > 0;
export const potOf = (s: HoldemState): number => sum(s.players.map((p) => p.total));
export const toCall = (s: HoldemState): number => Math.min(s.players[s.turn].chips, s.bet - s.players[s.turn].bet);
/** Smallest and largest total bet the player to act may raise to; null when calling takes all chips. */
export function raiseRange(s: HoldemState): { min: number; max: number } | null {
  const p = s.players[s.turn];
  const max = p.bet + p.chips;
  const others = s.players.some((x, i) => i !== s.turn && canAct(x));
  return max > s.bet && others ? { min: Math.min(max, s.bet + s.minRaise), max } : null;
}

const pay = (p: Player, amount: number, last: Action): Player => {
  const x = Math.min(amount, p.chips);
  return { ...p, chips: p.chips - x, bet: p.bet + x, total: p.total + x, last: x === p.chips && x > 0 ? 'allIn' : last };
};

function startHand(chips: readonly number[], button: number, hand: number, rng: Rng): HoldemState {
  const deck = newDeck(rng);
  const big = bigBlind(hand);
  const players = chips.map((c): Player => ({
    cards: c ? [deck.pop()!, deck.pop()!] : [], chips: c, bet: 0, total: 0, folded: !c, out: !c, acted: false, last: '',
  }));
  const inGame = { players };
  const dealer = next(inGame, button, (p) => !p.out);
  // With two players the dealer pays the small blind.
  const small = players.filter((p) => !p.out).length === 2 ? dealer : next(inGame, dealer, (p) => !p.out);
  const large = next(inGame, small, (p) => !p.out);
  players[small] = pay(players[small], big / 2, 'blind');
  players[large] = pay(players[large], big, 'blind');
  return proceed(
    { players, board: [], deck, button: dealer, turn: large, bet: big, minRaise: big, raises: 0, phase: 'bet', hand, wins: [] },
  );
}
export const newHoldem = (players = 4, rng: Rng = Math.random): HoldemState =>
  startHand(range(players).map(() => START_CHIPS), Math.floor(rng() * players), 1, rng);
export const nextHand = (s: HoldemState, rng: Rng = Math.random): HoldemState =>
  startHand(s.players.map((p) => p.chips), s.button, s.hand + 1, rng);

/** Finds who acts next, or ends the betting round. */
function proceed(s: HoldemState): HoldemState {
  if (s.players.filter((p) => !p.folded).length === 1) return settle(s);
  const several = s.players.filter(canAct).length > 1;
  const turn = next(s, s.turn, (p) => canAct(p) && (p.bet < s.bet || (!p.acted && several)));
  return turn < 0 ? { ...s, phase: 'deal' } : { ...s, turn, phase: 'bet' };
}

/** Deals the flop, turn or river; after the river the hands are compared. */
export function dealBoard(s: HoldemState): HoldemState {
  if (s.board.length === 5) return settle(s);
  const count = s.board.length ? 1 : 3;
  const big = bigBlind(s.hand);
  return proceed({
    ...s,
    board: [...s.board, ...s.deck.slice(0, count)],
    deck: s.deck.slice(count),
    players: s.players.map((p) => ({ ...p, bet: 0, acted: false, last: p.last === 'fold' || p.last === 'allIn' ? p.last : '' })),
    bet: 0, minRaise: big, raises: 0, turn: s.button,
  });
}

/** Pays out the main pot and all side pots. */
function settle(s: HoldemState): HoldemState {
  const alive = range(s.players.length).filter((i) => !s.players[i].folded);
  const shown = alive.length > 1;
  const value = new Map(alive.map((i) => [i, shown ? rankHand([...s.players[i].cards, ...s.board]) : 0]));
  const gains = s.players.map(() => 0);
  let paid = 0;
  let carry = 0;
  for (const level of [...new Set(s.players.map((p) => p.total))].filter(Boolean).sort((a, b) => a - b)) {
    const pot = carry + sum(s.players.map((p) => Math.max(0, Math.min(p.total, level) - paid)));
    paid = level;
    const contenders = alive.filter((i) => s.players[i].total >= level);
    if (!contenders.length) {
      carry = pot;
      continue;
    }
    carry = 0;
    const best = Math.max(...contenders.map((i) => value.get(i)!));
    const winners = contenders.filter((i) => value.get(i) === best);
    winners.forEach((i, k) => (gains[i] += Math.floor(pot / winners.length) + (k < pot % winners.length ? 1 : 0)));
  }
  if (carry) gains[alive[0]] += carry;
  const players = s.players.map((p, i) => ({ ...p, chips: p.chips + gains[i], acted: false }));
  const wins = alive
    .filter((i) => gains[i] > 0)
    // Chips that nobody called are only handed back.
    .filter((i) => !shown || gains[i] > s.players[i].total || value.get(i) === Math.max(...value.values()))
    .map((i) => ({ p: i, amount: gains[i], rank: shown ? handClass(value.get(i)!) : null }));
  const over = !players[0].chips || players.filter((p) => p.chips).length === 1;
  return { ...s, players, wins, phase: over ? 'over' : 'end' };
}

const update = (s: HoldemState, p: Player): Player[] => s.players.map((x, i) => (i === s.turn ? { ...p, acted: true } : x));

export const fold = (s: HoldemState): HoldemState => proceed({ ...s, players: update(s, { ...s.players[s.turn], folded: true, last: 'fold' }) });
export function checkOrCall(s: HoldemState): HoldemState {
  const amount = toCall(s);
  return proceed({ ...s, players: update(s, pay(s.players[s.turn], amount, amount ? 'call' : 'check')) });
}
export function raiseTo(s: HoldemState, total: number): HoldemState {
  const limits = raiseRange(s);
  if (!limits) return checkOrCall(s);
  const to = Math.max(limits.min, Math.min(limits.max, Math.round(total)));
  const p = s.players[s.turn];
  const players = update(s, pay(p, to - p.bet, 'raise')).map((x, i) => (i === s.turn ? x : { ...x, acted: false }));
  return proceed({ ...s, players, bet: to, minRaise: Math.max(s.minRaise, to - s.bet), raises: s.raises + 1 });
}

/** Share of the pot this hand wins on average against `foes` random hands. */
export function equity(cards: readonly Card[], board: readonly Card[], foes: number, runs: number, rng: Rng = Math.random): number {
  const known = new Set([...cards, ...board]);
  const rest = range(52).filter((c) => !known.has(c));
  let won = 0;
  for (let k = 0; k < runs; k++) {
    const need = 5 - board.length + foes * 2;
    for (let i = 0; i < need; i++) {
      const j = i + Math.floor(rng() * (rest.length - i));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    const full = [...board, ...rest.slice(foes * 2, need)];
    const mine = rankHand([...cards, ...full]);
    let ties = 1;
    for (let f = 0; f < foes && ties; f++) {
      const other = rankHand([rest[f * 2], rest[f * 2 + 1], ...full]);
      if (other > mine) ties = 0;
      else if (other === mine) ties++;
    }
    if (ties) won += 1 / ties;
  }
  return won / runs;
}

/** The AI's move; it only looks at its own cards and the board. */
export function holdemAI(s: HoldemState, level: number, rng: Rng = Math.random): HoldemState {
  const me = s.players[s.turn];
  const foes = s.players.filter((p, i) => i !== s.turn && !p.folded).length;
  const noise = [0.2, 0.08, 0][level - 1] * (rng() - 0.5);
  // Players who raise rarely hold random cards.
  const respect = level === 1 ? 0 : s.raises * (level === 2 ? 0.03 : 0.045);
  const share = equity(me.cards, s.board, foes, [60, 120, 220][level - 1], rng) + noise - respect;
  const ratio = share * (foes + 1);
  const call = toCall(s);
  const pot = potOf(s);
  const size = Math.round((pot * (0.45 + rng() * 0.45)) / 10) * 10;
  if (!call) {
    const bluff = rng() < [0.03, 0.07, 0.12][level - 1];
    if (raiseRange(s) && (bluff || (ratio > 1.35 && rng() < [0.35, 0.65, 0.8][level - 1]))) return raiseTo(s, s.bet + size);
    return checkOrCall(s);
  }
  const odds = call / (pot + call);
  if (raiseRange(s) && ratio > [1.9, 1.7, 1.55][level - 1] && s.raises < 3 && rng() < 0.75) return raiseTo(s, s.bet + Math.max(size, s.minRaise));
  const need = odds * [0.75, 1, 1.05][level - 1] + (call >= me.chips * 0.6 ? 0.05 : 0);
  return share > need ? checkOrCall(s) : fold(s);
}
