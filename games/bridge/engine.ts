import { CLUBS, dealUnseen, DIAMONDS, followSuit, HEARTS, newDeck, rankOf, sortHand, SPADES, suitOf, trickWinner, type Card } from '../../shared/cards';
import { range, sum, type Rng } from '../../shared/util';
import { suggestCalls, type Meaning } from './bidding';

/** Seats: 0 = you (south), 1 = west, 2 = north, 3 = east. Bids are (level − 1) × 5 + strain. */
export type Call = number | 'pass' | 'x' | 'xx';
/** Strains in bidding order, as card suits; the fifth one is no trump. */
export const STRAINS = [CLUBS, DIAMONDS, HEARTS, SPADES];
export const NOTRUMP = 4;
export const levelOf = (bid: number): number => Math.floor(bid / 5) + 1;
export const strainOf = (bid: number): number => bid % 5;
/** Card suit of a strain, or -1 for no trump. */
export const trumpOf = (strain: number): number => STRAINS[strain] ?? -1;

export interface Contract {
  bid: number;
  declarer: number;
  /** 1, 2 (doubled) or 4 (redoubled). */
  times: 1 | 2 | 4;
}
export interface BridgeState {
  hands: Card[][];
  /** The cards as they were dealt. */
  dealt: Card[][];
  dealer: number;
  /** Vulnerability of north–south and east–west. */
  vul: [boolean, boolean];
  calls: Call[];
  contract: Contract | null;
  phase: 'bid' | 'play' | 'trickEnd' | 'handEnd' | 'over';
  turn: number;
  leader: number;
  trick: Card[];
  /** Tricks of north–south and east–west. */
  won: [number, number];
  gone: Card[];
  voids: boolean[][];
  board: number;
  boards: number;
  scores: [number, number];
  /** Points of the last deal for the two sides. */
  gained: [number, number];
}

const VUL: [boolean, boolean][] = [[false, false], [true, false], [false, true], [true, true]];
function deal(board: number, boards: number, scores: [number, number], rng: Rng): BridgeState {
  const deck = newDeck(rng);
  const hands = range(4).map((p) => sortHand(deck.slice(p * 13, p * 13 + 13)));
  const dealer = board % 4;
  return {
    hands, dealt: hands, dealer, vul: VUL[board % 4], calls: [], contract: null, phase: 'bid', turn: dealer, leader: -1, trick: [], won: [0, 0],
    gone: [], voids: range(4).map(() => [false, false, false, false]), board, boards, scores, gained: [0, 0],
  };
}
export const newBridge = (boards = 4, rng: Rng = Math.random): BridgeState => deal(0, boards, [0, 0], rng);
export const nextBridge = (s: BridgeState, rng: Rng = Math.random): BridgeState => deal(s.board + 1, s.boards, s.scores, rng);

/** The highest bid so far with its seat and doubling. */
export function standing(calls: readonly Call[], dealer: number): { bid: number; by: number; times: 1 | 2 | 4 } {
  const at = { bid: -1, by: -1, times: 1 as 1 | 2 | 4 };
  calls.forEach((c, i) => {
    if (typeof c === 'number') Object.assign(at, { bid: c, by: (dealer + i) % 4, times: 1 });
    else if (c !== 'pass') at.times = c === 'x' ? 2 : 4;
  });
  return at;
}
export function legalCall(calls: readonly Call[], dealer: number, call: Call): boolean {
  if (call === 'pass') return true;
  const { bid, by, times } = standing(calls, dealer);
  if (typeof call === 'number') return call > bid && call < 35;
  if (bid < 0) return false;
  const own = (by - dealer - calls.length + 8) % 2 === 0;
  return call === 'x' ? !own && times === 1 : own && times === 2;
}

export function makeCall(s: BridgeState, call: Call): BridgeState {
  const calls = [...s.calls, call];
  const next: BridgeState = { ...s, calls, turn: (s.turn + 1) % 4 };
  let passes = 0;
  while (passes < calls.length && calls[calls.length - 1 - passes] === 'pass') passes++;
  if (passes < 3 || calls.length < 4) return next;
  const { bid, by, times } = standing(calls, s.dealer);
  if (bid < 0) return finish(next, [0, 0]);
  // The first of the pair to name the strain becomes declarer.
  const first = calls.findIndex((c, i) => typeof c === 'number' && strainOf(c) === strainOf(bid) && (s.dealer + i - by + 8) % 2 === 0);
  const declarer = (s.dealer + first) % 4;
  const leader = (declarer + 1) % 4;
  return { ...next, contract: { bid, declarer, times }, phase: 'play', turn: leader, leader };
}
const finish = (s: BridgeState, gained: [number, number]): BridgeState => ({
  ...s, gained, scores: [s.scores[0] + gained[0], s.scores[1] + gained[1]], phase: s.board + 1 < s.boards ? 'handEnd' : 'over',
});

/** Duplicate score for the declaring side; negative when the contract fails. */
export function scoreContract({ bid, times }: Contract, tricks: number, vul: boolean): number {
  const level = levelOf(bid);
  const strain = strainOf(bid);
  const over = tricks - level - 6;
  if (over < 0) {
    const down = -over;
    if (times === 1) return -down * (vul ? 100 : 50);
    let loss = 0;
    for (let k = 1; k <= down; k++) loss += vul ? (k === 1 ? 200 : 300) : k === 1 ? 100 : k <= 3 ? 200 : 300;
    return (-loss * times) / 2;
  }
  const each = strain < 2 ? 20 : 30;
  const base = (level * each + (strain === NOTRUMP ? 10 : 0)) * times;
  let score = base + (base >= 100 ? (vul ? 500 : 300) : 50);
  if (level === 6) score += vul ? 750 : 500;
  if (level === 7) score += vul ? 1500 : 1000;
  if (times > 1) score += times * 25;
  return score + over * (times === 1 ? each : (vul ? 100 : 50) * times);
}

export const dummyOf = (s: BridgeState): number => (s.contract ? (s.contract.declarer + 2) % 4 : -1);
/** Whether everyone can see the dummy's cards, which happens after the opening lead. */
export const dummyOpen = (s: BridgeState): boolean => !!s.contract && s.gone.length > 0;
/** The player who decides for the seat to act: the human handles both hands of a contract of north–south. */
export const isHuman = (s: BridgeState): boolean => {
  if (s.phase === 'bid') return s.turn === 0;
  if (s.phase !== 'play') return false;
  return s.contract!.declarer % 2 === 0 ? s.turn % 2 === 0 : s.turn === 0;
};
export const legalBridge = (s: BridgeState): Card[] => followSuit(s.hands[s.turn], s.trick);

export function playBridge(s: BridgeState, card: Card): BridgeState {
  const trick = [...s.trick, card];
  const full = trick.length === 4;
  const led = suitOf(trick[0]);
  return {
    ...s, trick, gone: [...s.gone, card], hands: s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h)),
    voids: suitOf(card) === led ? s.voids : s.voids.map((v, p) => (p === s.turn ? v.map((x, k) => x || k === led) : v)),
    turn: full ? s.turn : (s.turn + 1) % 4, phase: full ? 'trickEnd' : 'play',
  };
}
export function collectBridge(s: BridgeState): BridgeState {
  const contract = s.contract!;
  const winner = (s.leader + trickWinner(s.trick, trumpOf(strainOf(contract.bid)))) % 4;
  const won: [number, number] = [s.won[0] + (winner % 2 ? 0 : 1), s.won[1] + (winner % 2)];
  const next: BridgeState = { ...s, won, trick: [], leader: winner, turn: winner, phase: 'play' };
  if (s.hands[winner].length) return next;
  const side = contract.declarer % 2;
  const points = scoreContract(contract, won[side], s.vul[side]);
  // Points go to the side that earned them, as on a score sheet.
  const gained: [number, number] = [0, 0];
  gained[points > 0 ? side : 1 - side] = Math.abs(points);
  return finish(next, gained);
}

/** What every seat has shown in the auction so far. */
export function shownBy(s: Pick<BridgeState, 'calls' | 'dealer'>): Meaning[] {
  const shown: Meaning[] = range(4).map(() => ({ lo: 0, hi: 40, len: [0, 0, 0, 0] }));
  s.calls.forEach((call, i) => {
    const p = (s.dealer + i) % 4;
    const meaning = suggestCalls(s.calls.slice(0, i), s.dealer, shown).find((o) => o.call === call);
    const old = shown[p];
    if (meaning) {
      const lo = Math.max(old.lo, meaning.lo);
      shown[p] = {
        lo: Math.min(lo, old.hi), hi: Math.max(lo, Math.min(old.hi, meaning.hi)), len: old.len.map((x, k) => Math.max(x, meaning.len[k])),
        balanced: old.balanced || meaning.balanced, force: meaning.force, takeout: meaning.takeout,
      };
    } else {
      const len = [...old.len];
      if (typeof call === 'number' && strainOf(call) < 4) len[strainOf(call)] = Math.max(4, len[strainOf(call)]);
      shown[p] = { ...old, len, force: false, takeout: false };
    }
  });
  return shown;
}

/** The AI's call for the seat to act. */
export function chooseCall(s: BridgeState): Call {
  const options = suggestCalls(s.calls, s.dealer, shownBy(s));
  return options.find((o) => legalCall(s.calls, s.dealer, o.call) && o.test(s.hands[s.turn]))?.call ?? 'pass';
}

const ACE = 12;
/** A quick sensible card, used to play imagined deals to the end. */
function policy(hands: readonly Card[][], p: number, trick: readonly Card[], trump: number, declarer: number): Card {
  const hand = hands[p];
  const legal = followSuit(hand, trick).sort((a, b) => rankOf(a) - rankOf(b));
  if (legal.length === 1) return legal[0];
  const top = legal[legal.length - 1];
  const highest = (c: Card) => hands.every((h) => h.every((x) => suitOf(x) !== suitOf(c) || rankOf(x) <= rankOf(c)));
  if (!trick.length) {
    const foeTrumps = [1, 3].some((d) => hands[(p + d) % 4].some((c) => suitOf(c) === trump));
    if (trump >= 0 && p % 2 === declarer % 2 && foeTrumps) {
      const trumps = legal.filter((c) => suitOf(c) === trump);
      if (trumps.length) return trumps[trumps.length - 1];
    }
    const sure = legal.find((c) => suitOf(c) !== trump && highest(c));
    if (sure !== undefined) return sure;
    // Otherwise lead low from the longest suit.
    const size = (c: Card) => hand.filter((x) => suitOf(x) === suitOf(c)).length - (suitOf(c) === trump ? 9 : 0);
    return [...legal].sort((a, b) => size(b) - size(a) || rankOf(a) - rankOf(b))[0];
  }
  const best = trickWinner(trick, trump);
  const partnerHolds = best === trick.length - 2;
  const wins = legal.filter((c) => trickWinner([...trick, c], trump) === trick.length);
  const cheap = () => [...legal].sort((a, b) => Number(suitOf(a) === trump) - Number(suitOf(b) === trump) || rankOf(a) - rankOf(b))[0];
  if (!wins.length) return cheap();
  if (trick.length === 3) return partnerHolds ? cheap() : wins[0];
  if (partnerHolds && (rankOf(trick[best]) >= ACE - 1 || suitOf(trick[best]) === trump || suitOf(wins[0]) !== suitOf(trick[0]))) return cheap();
  if (trick.length === 1 && rankOf(top) < ACE && suitOf(top) === suitOf(trick[0]) && rankOf(trick[0]) < 8) return legal[0];
  return suitOf(wins[0]) === trump && suitOf(trick[0]) !== trump ? wins[0] : wins[wins.length - 1];
}

/** Tricks for north–south from here with everyone following the quick policy, or with perfect play near the end. */
function playout(hands: Card[][], trick: Card[], leader: number, trump: number, declarer: number): number {
  let taken = 0;
  let lead = leader;
  let cards = trick;
  for (;;) {
    if (!cards.length && hands[lead].length <= 3) return taken + solve(hands, [], lead, trump, -1, 99);
    while (cards.length < 4) {
      const p = (lead + cards.length) % 4;
      const c = policy(hands, p, cards, trump, declarer);
      hands[p].splice(hands[p].indexOf(c), 1);
      cards.push(c);
    }
    lead = (lead + trickWinner(cards, trump)) % 4;
    if (lead % 2 === 0) taken++;
    cards = [];
    if (!hands[lead].length) return taken;
  }
}
/** Exact number of tricks for north–south with all cards open. */
function solve(hands: Card[][], trick: Card[], leader: number, trump: number, alpha: number, beta: number): number {
  if (trick.length === 4) {
    const winner = (leader + trickWinner(trick, trump)) % 4;
    const point = winner % 2 ? 0 : 1;
    return hands[winner].length ? point + solve(hands, [], winner, trump, alpha - point, beta - point) : point;
  }
  const p = (leader + trick.length) % 4;
  const north = p % 2 === 0;
  let best = north ? -1 : 99;
  for (const c of followSuit(hands[p], trick)) {
    const next = hands.map((h, q) => (q === p ? h.filter((x) => x !== c) : h));
    const v = solve(next, [...trick, c], leader, trump, alpha, beta);
    if (north) {
      best = Math.max(best, v);
      alpha = Math.max(alpha, v);
    } else {
      best = Math.min(best, v);
      beta = Math.min(beta, v);
    }
    if (alpha >= beta) break;
  }
  return best;
}

/** A possible deal as seen by whoever decides for the seat to act. */
export function imagineBridge(s: BridgeState, rng: Rng): Card[][] {
  const dummy = dummyOf(s);
  const eye = s.turn === dummy ? s.contract!.declarer : s.turn;
  const open = dummyOpen(s) ? [eye, dummy] : [eye];
  const known = new Set([...s.gone, ...open.flatMap((p) => s.hands[p])]);
  const need = s.hands.map((h, p) => (open.includes(p) ? 0 : h.length));
  const hands = dealUnseen(range(52).filter((c) => !known.has(c)), need, (p, c) => !s.voids[p][suitOf(c)], rng);
  for (const p of open) hands[p] = [...s.hands[p]];
  return hands;
}
const highCards = (hand: readonly Card[]) => sum(hand.map((c) => Math.max(0, rankOf(c) - 8)));

export function chooseBridge(s: BridgeState, rng: Rng = Math.random, samples = 24): Card {
  const legal = legalBridge(s);
  if (legal.length === 1) return legal[0];
  const { bid, declarer } = s.contract!;
  const trump = trumpOf(strainOf(bid));
  const sign = s.turn % 2 ? -1 : 1;
  const shown = shownBy(s);
  const played = range(4).map((p) => s.dealt[p].filter((c) => s.gone.includes(c)));
  const value = legal.map(() => 0);
  const end = Date.now() + 900;
  for (let k = 0; k < samples && Date.now() < end; k++) {
    // Prefer deals that fit the auction.
    let hands = imagineBridge(s, rng);
    for (let attempt = 0; attempt < 6; attempt++) {
      const fits = hands.every((h, p) => {
        const points = highCards([...h, ...played[p]]);
        return points >= shown[p].lo - 2 && points <= shown[p].hi + 1;
      });
      if (fits) break;
      hands = imagineBridge(s, rng);
    }
    legal.forEach((c, i) => {
      const copy = hands.map((h, p) => (p === s.turn ? h.filter((x) => x !== c) : [...h]));
      value[i] += sign * playout(copy, [...s.trick, c], s.leader, trump, declarer);
    });
  }
  // Among equals, play the lowest card.
  let best = 0;
  legal.forEach((c, i) => {
    if (value[i] > value[best] + 0.01 || (Math.abs(value[i] - value[best]) <= 0.01 && rankOf(c) < rankOf(legal[best]))) best = i;
  });
  return legal[best];
}
