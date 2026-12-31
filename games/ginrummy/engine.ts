import { lowRank, newDeck, suitOf, type Card } from '../../shared/cards';
import { sum, type Rng } from '../../shared/util';

export const pip = (c: Card): number => Math.min(10, lowRank(c));

export interface Arrangement {
  melds: Card[][];
  loose: Card[];
  deadwood: number;
}

/** Every set and run that can be formed from the cards. */
function allMelds(cards: readonly Card[]): Card[][] {
  const melds: Card[][] = [];
  const byRank = new Map<number, Card[]>();
  for (const c of cards) byRank.set(lowRank(c), [...(byRank.get(lowRank(c)) ?? []), c]);
  for (const group of byRank.values()) {
    if (group.length >= 3) melds.push(group);
    if (group.length === 4) for (const skip of group) melds.push(group.filter((c) => c !== skip));
  }
  for (let suit = 0; suit < 4; suit++) {
    const own = cards.filter((c) => suitOf(c) === suit).sort((a, b) => lowRank(a) - lowRank(b));
    for (let i = 0; i < own.length; i++) {
      for (let j = i + 1; j < own.length && lowRank(own[j]) === lowRank(own[i]) + j - i; j++) {
        if (j - i >= 2) melds.push(own.slice(i, j + 1));
      }
    }
  }
  return melds;
}

/** Grouping of the cards into melds that leaves the least deadwood. */
export function arrange(cards: readonly Card[]): Arrangement {
  const melds = allMelds(cards);
  let best: Arrangement = { melds: [], loose: [...cards], deadwood: sum(cards.map(pip)) };
  const visit = (from: number, used: Card[][], loose: Card[], deadwood: number): void => {
    if (deadwood < best.deadwood) best = { melds: used, loose, deadwood };
    for (let i = from; i < melds.length; i++) {
      if (!melds[i].every((c) => loose.includes(c))) continue;
      visit(
        i + 1,
        [...used, melds[i]],
        loose.filter((c) => !melds[i].includes(c)),
        deadwood - sum(melds[i].map(pip)),
      );
    }
  };
  visit(0, [], best.loose, best.deadwood);
  best.loose.sort((a, b) => lowRank(a) - lowRank(b));
  return best;
}

export interface GinResult {
  knocker: number;
  winner: number;
  points: number;
  kind: 'gin' | 'undercut' | 'knock' | 'draw';
  hands: [Arrangement, Arrangement];
}

export interface GinState {
  hands: [Card[], Card[]];
  stock: Card[];
  discard: Card[];
  turn: number;
  phase: 'draw' | 'discard' | 'handEnd' | 'over';
  /** Card taken from the discard pile this turn; it may not go straight back. */
  taken: Card | null;
  dealer: number;
  scores: [number, number];
  target: number;
  result: GinResult | null;
}

function dealHand(dealer: number, scores: [number, number], target: number, rng: Rng): GinState {
  const deck = newDeck(rng);
  return {
    hands: [deck.slice(0, 10), deck.slice(10, 20)], discard: [deck[20]], stock: deck.slice(21),
    turn: 1 - dealer, phase: 'draw', taken: null, dealer, scores, target, result: null,
  };
}
export const newGin = (target = 100, rng: Rng = Math.random): GinState => dealHand(1, [0, 0], target, rng);
export const nextGinHand = (s: GinState, rng: Rng = Math.random): GinState =>
  dealHand(1 - s.dealer, s.scores, s.target, rng);

const setHand = (s: GinState, p: number, hand: Card[]): [Card[], Card[]] => (p === 0 ? [hand, s.hands[1]] : [s.hands[0], hand]);

export function drawGin(s: GinState, from: 'stock' | 'discard'): GinState {
  const pile = s[from];
  const card = pile[pile.length - 1];
  return {
    ...s,
    [from]: pile.slice(0, -1),
    hands: setHand(s, s.turn, [...s.hands[s.turn], card]),
    taken: from === 'discard' ? card : null,
    phase: 'discard',
  };
}

/** Adds the defender's loose cards to the knocker's melds where they fit. */
export function layOff(melds: readonly Card[][], defender: Arrangement): Arrangement {
  const table = melds.map((m) => [...m]);
  let loose = [...defender.loose];
  for (let moved = true; moved; ) {
    moved = false;
    for (const c of loose) {
      const meld = table.find((m) => {
        if (lowRank(m[0]) === lowRank(m[1])) return lowRank(c) === lowRank(m[0]);
        const ranks = m.map(lowRank);
        return suitOf(c) === suitOf(m[0]) && (lowRank(c) === Math.min(...ranks) - 1 || lowRank(c) === Math.max(...ranks) + 1);
      });
      if (!meld) continue;
      meld.push(c);
      loose = loose.filter((x) => x !== c);
      moved = true;
      break;
    }
  }
  return { melds: defender.melds, loose, deadwood: sum(loose.map(pip)) };
}

export function discardGin(s: GinState, card: Card, knock = false): GinState {
  const me = s.turn;
  const hands = setHand(s, me, s.hands[me].filter((c) => c !== card));
  const next: GinState = { ...s, hands, discard: [...s.discard, card], taken: null, phase: 'draw', turn: 1 - me };
  const mine = arrange(hands[me]);
  if (!knock || mine.deadwood > 10) {
    // The hand is void when only two stock cards remain.
    if (s.stock.length > 2) return next;
    const result: GinResult = { knocker: -1, winner: -1, points: 0, kind: 'draw', hands: [arrange(hands[0]), arrange(hands[1])] };
    return { ...next, phase: 'handEnd', result };
  }
  const gin = mine.deadwood === 0;
  const raw = arrange(hands[1 - me]);
  const other = gin ? raw : layOff(mine.melds, raw);
  const diff = other.deadwood - mine.deadwood;
  const undercut = !gin && diff <= 0;
  const winner = undercut ? 1 - me : me;
  const points = gin ? 25 + other.deadwood : undercut ? 25 - diff : diff;
  const scores: [number, number] = [s.scores[0] + (winner === 0 ? points : 0), s.scores[1] + (winner === 1 ? points : 0)];
  return {
    ...next,
    scores,
    phase: scores[winner] >= s.target ? 'over' : 'handEnd',
    result: { knocker: me, winner, points, kind: gin ? 'gin' : undercut ? 'undercut' : 'knock', hands: me === 0 ? [mine, other] : [other, mine] },
  };
}

/** How promising loose cards are: pairs and near-runs are worth keeping. */
const potential = (hand: readonly Card[], c: Card): number =>
  hand.filter((x) => x !== c && (lowRank(x) === lowRank(c) || (suitOf(x) === suitOf(c) && Math.abs(lowRank(x) - lowRank(c)) <= 2))).length;

export function bestDiscard(hand: readonly Card[], taken: Card | null): Card {
  const options = hand.filter((c) => c !== taken);
  const cost = (c: Card) => {
    const rest = hand.filter((x) => x !== c);
    return arrange(rest).deadwood + potential(hand, c) * 2.5;
  };
  return options.reduce((a, b) => (cost(b) < cost(a) ? b : a));
}

/** One AI step: draw, or discard and possibly knock. */
export function ginAI(s: GinState): GinState {
  const hand = s.hands[s.turn];
  if (s.phase === 'draw') {
    const top = s.discard[s.discard.length - 1];
    if (top === undefined) return drawGin(s, 'stock');
    const now = arrange(hand);
    const withTop = [...hand, top];
    const after = arrange(withTop.filter((c) => c !== bestDiscard(withTop, top)));
    const helps = after.melds.flat().includes(top) && after.deadwood < now.deadwood;
    return drawGin(s, helps ? 'discard' : 'stock');
  }
  const card = bestDiscard(hand, s.taken);
  const { deadwood } = arrange(hand.filter((c) => c !== card));
  // Early in the hand any knock is good; later the opponent is likely to be low too.
  const limit = s.stock.length > 20 ? 10 : s.stock.length > 10 ? 6 : 4;
  return discardGin(s, card, deadwood <= limit);
}
