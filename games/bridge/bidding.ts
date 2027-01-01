import { CLUBS, DIAMONDS, HEARTS, rankOf, SPADES, suitOf, type Card } from '../../shared/cards';
import type { Call } from './engine';

/** What a call tells about a hand. Suits are in bidding order: clubs, diamonds, hearts, spades. */
export interface Meaning {
  /** High-card points. */
  lo: number;
  hi: number;
  /** Fewest cards per suit. */
  len: number[];
  balanced?: boolean;
  /** Partner may not pass. */
  force?: boolean;
  /** A double that asks partner to bid. */
  takeout?: boolean;
}
export interface Option extends Meaning {
  call: Call;
  test: (hand: readonly Card[]) => boolean;
}

const ORDER = [CLUBS, DIAMONDS, HEARTS, SPADES];
const NT = 4;
const bidOf = (level: number, strain: number) => (level - 1) * 5 + strain;

interface Hand {
  points: number;
  len: number[];
  balanced: boolean;
  /** Something that can win a trick in each suit. */
  stop: boolean[];
}
const cache = new WeakMap<readonly Card[], Hand>();
export function measure(hand: readonly Card[]): Hand {
  const known = cache.get(hand);
  if (known) return known;
  const len = ORDER.map((suit) => hand.filter((c) => suitOf(c) === suit).length);
  const stop = ORDER.map((suit, k) => {
    const top = Math.max(-1, ...hand.filter((c) => suitOf(c) === suit).map(rankOf));
    return top === 12 || (top === 11 && len[k] >= 2) || (top === 10 && len[k] >= 3) || (top === 9 && len[k] >= 4);
  });
  const result: Hand = {
    points: hand.reduce((n, c) => n + Math.max(0, rankOf(c) - 8), 0), len, stop,
    balanced: len.every((n) => n >= 2) && len.filter((n) => n === 2).length < 2,
  };
  cache.set(hand, result);
  return result;
}

const SUITS = [0, 1, 2, 3];
const MAJORS = [3, 2];

/**
 * Calls for the next player with their meanings, best first: the first legal one whose test a hand passes is
 * the recommended call. The system is natural, with five-card majors, a 15–17 no trump and weak twos.
 */
export function suggestCalls(calls: readonly Call[], dealer: number, shown: readonly Meaning[]): Option[] {
  const me = (dealer + calls.length) % 4;
  const partner = (me + 2) % 4;
  const by = (p: number) => calls.filter((_, i) => (dealer + i) % 4 === p);
  const bids = (list: readonly Call[]) => list.filter((c): c is number => typeof c === 'number');
  const mine = bids(by(me));
  const theirs = bids([...by((me + 1) % 4), ...by((me + 3) % 4)]);
  const partnerCalls = by(partner);
  const partnerBids = bids(partnerCalls);
  const all = bids(calls);
  const high = all.length ? all[all.length - 1] : -1;
  const current = { level: Math.floor(high / 5) + 1, strain: high % 5 };
  /** Cheapest level at which a strain can be bid. */
  const cheapest = (strain: number) => Math.floor((high + 5 - strain) / 5) + 1;

  const out: Option[] = [];
  const add = (call: Call, lo: number, hi: number, more: Partial<Meaning> & { when?: (h: Hand) => boolean } = {}) => {
    const { when, ...meaning } = more;
    const len = meaning.len ?? [0, 0, 0, 0];
    if (typeof call === 'number' && (call <= high || call > 34)) return;
    out.push({
      call, lo, hi, ...meaning, len,
      test: (cards) => {
        const h = measure(cards);
        return h.points >= lo && h.points <= hi && len.every((n, k) => h.len[k] >= n) && (!meaning.balanced || h.balanced) && (!when || when(h));
      },
    });
  };
  const suit = (k: number, n: number) => SUITS.map((x) => (x === k ? n : 0));
  const pass = (hi = 40) => add('pass', 0, hi);

  // 1. Nobody has bid: open the auction.
  if (!all.length) {
    add(bidOf(2, NT), 20, 21, { balanced: true });
    add(bidOf(1, NT), 15, 17, { balanced: true });
    add(bidOf(2, 0), 22, 40, { force: true });
    const best = (h: Hand, k: number) => SUITS.every((x) => h.len[x] < h.len[k] || (h.len[x] === h.len[k] && x <= k));
    for (const k of MAJORS) add(bidOf(1, k), 12, 21, { len: suit(k, 5), when: (h) => best(h, k) });
    for (const k of MAJORS) add(bidOf(1, k), 12, 21, { len: suit(k, 5), when: (h) => h.len[0] < 6 && h.len[1] < 6 });
    add(bidOf(1, 1), 12, 21, { len: suit(1, 3), when: (h) => h.len[1] > h.len[0] || (h.len[1] === h.len[0] && h.len[1] >= 4) });
    add(bidOf(1, 0), 12, 21, { len: suit(0, 3) });
    for (const k of [3, 2, 1, 0]) add(bidOf(3, k), 6, 10, { len: suit(k, 7) });
    for (const k of [3, 2, 1]) add(bidOf(2, k), 6, 10, { len: suit(k, 6) });
    pass(11);
    return out;
  }

  const P = shown[partner];
  const M = shown[me];
  const partnerPassed = !partnerBids.length && !partnerCalls.includes('x');
  const theirSuit = theirs.length ? theirs[theirs.length - 1] % 5 : -1;
  const stopped = (h: Hand) => theirs.every((b) => b % 5 === NT || h.stop[b % 5]);

  // 2. Only the opponents have bid: overcall, double or pass.
  if (partnerPassed && !mine.length && !by(me).includes('x')) {
    if (current.level >= 4) {
      add('x', 18, 40, { takeout: true });
      pass();
      return out;
    }
    if (theirSuit < NT) {
      if (current.level === 1) add(bidOf(1, NT), 15, 18, { balanced: true, when: stopped });
      for (const k of [3, 2, 1, 0]) {
        const level = cheapest(k);
        if (k === theirSuit || level > 3) continue;
        add(bidOf(level, k), level === 1 ? 8 : level === 2 ? 11 : 13, 16, {
          len: suit(k, level === 3 ? 6 : 5), when: (h) => SUITS.every((x) => h.len[x] <= h.len[k]),
        });
      }
      add('x', current.level < 3 ? 12 : 14, 40, {
        takeout: true, force: true, when: (h) => h.points >= 17 || (h.len[theirSuit] <= 2 && SUITS.every((x) => x === theirSuit || h.len[x] >= 3)),
      });
      for (const k of [3, 2, 1, 0]) {
        const level = cheapest(k) + 1;
        if (k !== theirSuit && level <= 3) add(bidOf(level, k), 5, 10, { len: suit(k, level + 4) });
      }
    } else {
      add('x', 16, 40);
      for (const k of [3, 2, 1, 0]) if (cheapest(k) === 2) add(bidOf(2, k), 10, 16, { len: suit(k, 6) });
    }
    pass(16);
    return out;
  }

  const ourLast = Math.max(-1, ...mine, ...partnerBids);
  const weHold = ourLast === high;

  // 3. Partner made a takeout double and waits for a suit.
  if (P.takeout && !partnerBids.length && !mine.length) {
    const free = SUITS.filter((k) => !theirs.some((b) => b % 5 === k));
    const longest = (h: Hand, k: number) => free.every((x) => h.len[x] < h.len[k] || (h.len[x] === h.len[k] && x <= k) || (x < 2 && k >= 2 && h.len[k] >= 4));
    const level = cheapest(NT);
    for (const k of MAJORS) if (free.includes(k)) add(bidOf(4, k), 12, 40, { len: suit(k, 4), when: (h) => longest(h, k) });
    add(bidOf(3, NT), 13, 40, { when: stopped });
    for (const k of [3, 2, 1, 0]) if (free.includes(k)) add(bidOf(cheapest(k) + 1, k), 9, 11, { len: suit(k, 4), when: (h) => longest(h, k) });
    if (level <= 2) add(bidOf(level, NT), level === 1 ? 6 : 10, 12, { when: (h) => stopped(h) && MAJORS.every((k) => !free.includes(k) || h.len[k] < 4) });
    for (const k of [3, 2, 1, 0]) if (free.includes(k)) add(bidOf(cheapest(k), k), 0, 11, { len: suit(k, 3), when: (h) => longest(h, k) });
    if (!weHold && theirs.length && calls[calls.length - 1] !== 'pass') pass(8);
    return out;
  }

  // 4. First answer to partner's opening bid.
  const opening = partnerBids[0];
  const opened = all[0] === opening && partnerBids.length === 1;
  if (opened && !mine.length) {
    const level = Math.floor(opening / 5) + 1;
    const k = opening % 5;
    if (k === NT) {
      const [low, game] = level === 1 ? [8, 10] : [4, 5];
      add(bidOf(6, NT), level === 1 ? 17 : 12, 40, { balanced: true });
      for (const m of MAJORS) add(bidOf(4, m), level === 1 ? 7 : 4, 15, { len: suit(m, 6) });
      for (const m of MAJORS) if (bidOf(3, m) > high) add(bidOf(3, m), game, 40, { len: suit(m, 5), force: true });
      add(bidOf(3, NT), game, 40);
      if (level === 1) {
        add(bidOf(2, NT), low, 9);
        for (const m of [3, 2, 1]) add(bidOf(2, m), 0, 7, { len: suit(m, 5) });
      }
      pass(level === 1 ? 9 : 4);
      return out;
    }
    if (level === 2 && k === 0) {
      for (const m of MAJORS) add(bidOf(2, m), 7, 40, { len: suit(m, 5), force: true });
      add(bidOf(2, NT), 7, 40, { force: true, when: (h) => h.balanced });
      add(bidOf(3, 0), 7, 40, { len: suit(0, 5), force: true });
      add(bidOf(3, 1), 7, 40, { len: suit(1, 5), force: true });
      add(bidOf(2, 1), 0, 40, { force: true });
      pass();
      return out;
    }
    if (level >= 2) {
      if (k >= 2) add(bidOf(4, k), level === 2 ? 15 : 14, 40, { len: suit(k, level === 2 ? 3 : 2) });
      add(bidOf(3, NT), 16, 40, { when: (h) => SUITS.every((x) => x === k || h.stop[x]) });
      if (level === 2) add(bidOf(3, k), 5, 13, { len: suit(k, 3) });
      pass(15);
      return out;
    }
    const major = k >= 2;
    const support = major ? 3 : k ? 4 : 5;
    if (major) {
      add(bidOf(4, k), 13, 15, { len: suit(k, support) });
      add(bidOf(3, k), 10, 12, { len: suit(k, support) });
      add(bidOf(2, k), 6, 9, { len: suit(k, support) });
    }
    for (const m of [3, 2, 1]) {
      if (m === k || cheapest(m) !== 1) continue;
      add(bidOf(1, m), 6, 40, { len: suit(m, 4), force: true, when: (h) => SUITS.every((x) => x === k || cheapest(x) > 1 || h.len[x] < 5 || h.len[x] <= h.len[m]) });
    }
    for (const m of MAJORS) if (m !== k && cheapest(m) === 1) add(bidOf(1, m), 6, 40, { len: suit(m, 4), force: true });
    for (const m of [1, 0, 2]) {
      if (m === k || cheapest(m) !== 2 || m > k) continue;
      add(bidOf(2, m), 10, 40, { len: suit(m, m === 2 ? 5 : 4), force: true, when: (h) => !h.balanced || h.points > 15 || h.len[m] >= 5 });
    }
    add(bidOf(3, NT), 13, 18, { balanced: true, when: stopped });
    add(bidOf(2, NT), 11, 12, { balanced: true, when: stopped });
    if (!major) {
      add(bidOf(3, k), 10, 12, { len: suit(k, support) });
      add(bidOf(2, k), 6, 9, { len: suit(k, support) });
    }
    if (cheapest(NT) === 1) add(bidOf(1, NT), 6, 10, { when: stopped });
    if (high !== opening) pass(12);
    else pass(5);
    return out;
  }

  // 5. Opener's second bid after a new suit at the one level or a two-level answer.
  const answer = partnerBids[partnerBids.length - 1];
  if (mine.length === 1 && partnerBids.length === 1 && all[0] === mine[0] && Math.floor(mine[0] / 5) === 0 && mine[0] % 5 < NT && P.force && answer % 5 < NT) {
    const own = mine[0] % 5;
    const other = answer % 5;
    const at = cheapest(other);
    add(bidOf(4, other), 19, 21, { len: suit(other, other >= 2 ? 4 : 9) });
    if (at + 1 < 4) add(bidOf(at + 1, other), 16, 18, { len: suit(other, 4) });
    add(bidOf(at, other), 12, 15, { len: suit(other, other >= 2 && Math.floor(answer / 5) ? 3 : 4) });
    if (cheapest(NT) === 1) {
      for (const m of [3, 2]) if (cheapest(m) === 1) add(bidOf(1, m), 12, 18, { len: suit(m, 4) });
      add(bidOf(2, NT), 18, 19, { balanced: true });
      add(bidOf(1, NT), 12, 14, { balanced: true });
    } else {
      add(bidOf(3, NT), 18, 19, { balanced: true, when: stopped });
      if (cheapest(NT) === 2) add(bidOf(2, NT), 12, 14, { balanced: true });
    }
    add(bidOf(cheapest(own) + 1, own), 16, 21, { len: suit(own, 6) });
    add(bidOf(cheapest(own), own), 12, 15, { len: suit(own, 6) });
    for (const m of [3, 2, 1, 0]) {
      if (m === own || m === other || cheapest(m) > 3) continue;
      const jump = m > own && cheapest(m) > 1;
      add(bidOf(cheapest(m), m), jump ? 16 : 12, jump ? 21 : 18, { len: suit(m, 4), force: jump || answer >= 5 });
    }
    if (cheapest(NT) <= 2) add(bidOf(cheapest(NT), NT), 12, 15);
    add(bidOf(cheapest(own), own), 12, 21, { len: suit(own, 5) });
    add(bidOf(at, other), 12, 21, { len: suit(other, 3) });
    add(bidOf(cheapest(NT), NT), 12, 21);
    return out;
  }

  // 6. Later rounds: add up the points of both hands and look for the best game.
  const fits = (h: Hand) => [3, 2, 1, 0].filter((k) => h.len[k] + P.len[k] >= 8).sort((a, b) => Number(b >= 2) - Number(a >= 2) || h.len[b] + P.len[b] - h.len[a] - P.len[a]);
  const need = (k: number) => (k === NT ? 25 : k >= 2 ? 25 : 28);
  const gameLevel = (k: number) => (k === NT ? 3 : k >= 2 ? 4 : 5);
  const strain = (h: Hand) => {
    const fit = fits(h)[0];
    return fit === undefined || (fit < 2 && h.points + P.lo < 30) ? NT : fit;
  };
  const room = Math.max(0, 33 - P.lo);
  for (const k of [3, 2, NT, 1, 0]) {
    const length = k === NT ? 0 : Math.max(0, 8 - P.len[k]);
    const len = k === NT ? [0, 0, 0, 0] : suit(k, length);
    const suits = (h: Hand) => strain(h) === k && (k !== NT || !theirs.length || stopped(h));
    add(bidOf(6, k), Math.max(M.lo, room), 40, { len, when: suits });
  }
  for (const k of [3, 2, NT, 1, 0]) {
    const level = gameLevel(k);
    // Stay low once any game is reached.
    if (weHold && ourLast >= bidOf(3, NT) && (k === NT || Math.floor(ourLast / 5) + 1 >= 4)) continue;
    const len = k === NT ? [0, 0, 0, 0] : suit(k, Math.max(0, 8 - P.len[k]));
    add(bidOf(level, k), Math.max(M.lo, need(k) - P.lo), 40, { len, when: (h) => strain(h) === k && (k !== NT || !theirs.length || stopped(h)) });
  }
  if (!weHold && high >= bidOf(3, NT)) add('x', Math.max(10, 23 - P.lo), 40);
  // Invite when game depends on partner having more than the minimum.
  if (P.hi - P.lo >= 3) {
    for (const k of [3, 2, NT]) {
      const level = gameLevel(k) - 1;
      const len = k === NT ? [0, 0, 0, 0] : suit(k, Math.max(0, 8 - P.len[k]));
      const lo = Math.max(M.lo, need(k) - Math.floor((P.lo + P.hi) / 2));
      if (weHold && ourLast % 5 === k && Math.floor(ourLast / 5) + 1 >= level) continue;
      add(bidOf(level, k), lo, need(k) - P.lo - 1, { len, when: (h) => strain(h) === k });
    }
  }
  // Compete for a part score with a known fit.
  for (const k of [3, 2, 1, 0]) {
    const level = cheapest(k);
    const known = Math.max(0, (level >= 3 ? 9 : 8) - P.len[k]);
    if (!P.len[k] || level > 3 || (weHold && ourLast % 5 === k)) continue;
    add(bidOf(level, k), Math.max(M.lo, (level >= 3 ? 20 : 17) - P.lo), 40, { len: suit(k, Math.max(2, known)), when: (h) => fits(h)[0] === k });
  }
  if (P.force && calls[calls.length - 1] === 'pass') {
    // Partner asked for another bid, so show the cheapest thing that is true.
    for (const k of [3, 2, 1, 0]) if (cheapest(k) <= 3) add(bidOf(cheapest(k), k), M.lo, 40, { len: suit(k, P.len[k] >= 4 ? 4 : 5) });
    add(bidOf(cheapest(NT), NT), M.lo, 40);
  }
  pass(Math.max(M.lo, 40));
  return out;
}
