import { newDeck, rankOf, suitOf, type Card } from '../../shared/cards';
import { range, type Rng } from '../../shared/util';

export interface DurakState {
  hands: Card[][];
  /** Draw pile, taken from the end; the face-up trump card lies at index 0. */
  stock: Card[];
  trumpCard: Card;
  trump: number;
  /** Attacking cards with the card that beat each, if any. */
  table: { a: Card; d: Card | null }[];
  attacker: number;
  defender: number;
  /** The player to act: the defender while a card is unbeaten, otherwise someone who may attack. */
  turn: number;
  /** Players who have finished attacking since the last card was added. */
  done: number[];
  /** Most cards that may be played against the defender in this bout. */
  limit: number;
  discarded: Card[];
  /** -1 = playing, 0 = you got rid of your cards, 1 = you are left with cards, 2 = draw. */
  result: number;
}

const SIZE = 6;

export function newDurak(players = 2, rng: Rng = Math.random): DurakState {
  const deck = newDeck(rng).filter((c) => rankOf(c) >= 4);
  const hands = range(players).map(() => deck.splice(-SIZE));
  const trumpCard = deck[0];
  const trump = suitOf(trumpCard);
  // The lowest trump attacks first.
  let attacker = 0;
  let lowest = 99;
  hands.forEach((h, p) =>
    h.forEach((c) => {
      if (suitOf(c) === trump && rankOf(c) < lowest) [attacker, lowest] = [p, rankOf(c)];
    }),
  );
  const s = { hands, stock: deck, trumpCard, trump, table: [], attacker, defender: 0, turn: attacker, done: [], limit: SIZE, discarded: [], result: -1 };
  return { ...s, defender: following(s, attacker) };
}

/** The next player clockwise who still has cards. */
function following(s: Pick<DurakState, 'hands'>, from: number): number {
  for (let k = 1; k <= s.hands.length; k++) {
    const p = (from + k) % s.hands.length;
    if (s.hands[p].length) return p;
  }
  return from;
}

/** Order in which a hand is sorted and spent: plain cards by rank, then trumps. */
export const weight = (c: Card, trump: number): number => rankOf(c) + (suitOf(c) === trump ? 20 : 0);
export const sortDurak = (hand: readonly Card[], trump: number): Card[] =>
  [...hand].sort((a, b) => weight(a, trump) - weight(b, trump) || a - b);

export const canBeat = (d: Card, a: Card, trump: number): boolean =>
  suitOf(d) === suitOf(a) ? rankOf(d) > rankOf(a) : suitOf(d) === trump;
/** The card that has to be beaten now, or null. */
export const openAttack = (s: DurakState): Card | null => s.table.find((x) => x.d === null)?.a ?? null;

export function legalDurak(s: DurakState): Card[] {
  const hand = s.hands[s.turn];
  const open = openAttack(s);
  if (s.turn === s.defender) return open === null ? [] : hand.filter((c) => canBeat(c, open, s.trump));
  if (!s.table.length) return hand;
  if (s.table.length >= s.limit || !s.hands[s.defender].length) return [];
  const ranks = new Set(s.table.flatMap((x) => (x.d === null ? [x.a] : [x.a, x.d])).map(rankOf));
  return hand.filter((c) => ranks.has(rankOf(c)));
}

/** Ends the bout: cards are drawn, and the next attack starts. */
function endBout(s: DurakState, taken: boolean): DurakState {
  const cards = s.table.flatMap((x) => (x.d === null ? [x.a] : [x.a, x.d]));
  const hands = s.hands.map((h, p) => (taken && p === s.defender ? [...h, ...cards] : h));
  const stock = [...s.stock];
  const order = range(hands.length).map((k) => (s.attacker + k) % hands.length).filter((p) => p !== s.defender);
  for (const p of [...order, s.defender]) {
    hands[p] = [...hands[p]];
    while (hands[p].length < SIZE && stock.length) hands[p].push(stock.pop()!);
  }
  const next = { ...s, hands, stock, table: [], done: [], discarded: taken ? s.discarded : [...s.discarded, ...cards] };
  const left = hands.filter((h) => h.length).length;
  if (!hands[0].length || left < 2) return { ...next, result: left === 0 ? 2 : hands[0].length ? 1 : 0 };
  const attacker = taken || !hands[s.defender].length ? following(next, s.defender) : s.defender;
  const defender = following(next, attacker);
  return { ...next, attacker, defender, turn: attacker, limit: Math.min(SIZE, hands[defender].length) };
}

/** Hands the attack to the next player who can add a card; ends the bout when nobody is left. */
function passAttack(s: DurakState): DurakState {
  for (let k = 0; k < s.hands.length; k++) {
    const p = (s.attacker + k) % s.hands.length;
    if (p === s.defender || s.done.includes(p)) continue;
    const next = { ...s, turn: p };
    if (legalDurak(next).length) return next;
  }
  return endBout(s, false);
}

export function playDurak(s: DurakState, card: Card): DurakState {
  const hands = s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h));
  if (s.turn !== s.defender) return { ...s, hands, table: [...s.table, { a: card, d: null }], turn: s.defender, done: [] };
  return passAttack({ ...s, hands, table: s.table.map((x) => (x.d === null ? { ...x, d: card } : x)), done: [] });
}
/** The defender picks up all cards on the table. */
export const takeDurak = (s: DurakState): DurakState => endBout(s, true);
/** The player to act adds no more cards. */
export const finishAttack = (s: DurakState): DurakState => passAttack({ ...s, done: [...s.done, s.turn] });

export function durakAI(s: DurakState): DurakState {
  const legal = sortDurak(legalDurak(s), s.trump);
  const isTrump = (c: Card) => suitOf(c) === s.trump;
  const early = s.stock.length > 4;
  if (s.turn === s.defender) {
    const card = legal[0];
    // Early on, a good trump is worth more than avoiding a few low cards.
    if (card === undefined || (early && isTrump(card) && rankOf(card) > 9 && s.table.length < 3)) return takeDurak(s);
    return playDurak(s, card);
  }
  if (!s.table.length) {
    const hand = s.hands[s.turn];
    const plain = legal.filter((c) => !isTrump(c));
    // Prefer low cards that come in pairs, since the second one can follow.
    const score = (c: Card) => rankOf(c) - (hand.filter((x) => rankOf(x) === rankOf(c) && !isTrump(x)).length - 1) * 1.5;
    return playDurak(s, plain.sort((a, b) => score(a) - score(b))[0] ?? legal[0]);
  }
  const card = legal[0];
  const cheap = !isTrump(card) && (rankOf(card) < 10 || !early);
  return cheap || (!s.stock.length && s.hands[s.defender].length < 3) ? playDurak(s, card) : finishAttack(s);
}
