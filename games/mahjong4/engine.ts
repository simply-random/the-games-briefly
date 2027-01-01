import { range, shuffled, sum, type Rng } from '../../shared/util';

/** 0–135, four of each kind. Kinds: 0–8 characters, 9–17 dots, 18–26 bamboo, 27–30 winds (E S W N), 31–33 dragons (red, green, white). */
export type Tile = number;
export const kindOf = (x: Tile): number => x >> 2;
const isHonor = (k: number) => k >= 27;
const isEnd = (k: number) => isHonor(k) || k % 9 === 0 || k % 9 === 8;
const ORPHANS = range(34).filter(isEnd);

export interface Meld {
  type: 'chow' | 'pung' | 'kong';
  tiles: Tile[];
  /** Not claimed from anyone, so the hand still counts as concealed. */
  hidden: boolean;
}
export const FANS = [
  'selfDrawn', 'concealed', 'allChows', 'allPungs', 'dragons', 'seatWind', 'roundWind', 'noEnds', 'halfFlush', 'fullFlush', 'sevenPairs',
  'allHonors', 'orphans', 'kong', 'kongWin', 'lastTile',
] as const;
export type Fan = (typeof FANS)[number];
export interface Outcome {
  /** -1 when the wall ran out. */
  winner: number;
  /** Who discarded the winning tile, or -1. */
  from: number;
  tile: Tile;
  fans: [Fan, number][];
  points: number;
  gained: number[];
}
export interface MahjongState {
  hands: Tile[][];
  melds: Meld[][];
  discards: Tile[][];
  wall: Tile[];
  turn: number;
  /** discard: the player to move holds an extra tile; claim: the others may take the last discard. */
  phase: 'discard' | 'claim' | 'handEnd' | 'over';
  /** The tile just drawn, or -1 after a claim. */
  drawn: Tile;
  last: { tile: Tile; by: number } | null;
  /** The last tile was drawn to replace a kong. */
  afterKong: boolean;
  dealer: number;
  deal: number;
  deals: number;
  scores: number[];
  outcome: Outcome | null;
}

const sorted = (tiles: readonly Tile[]) => [...tiles].sort((a, b) => a - b);
export const countKinds = (tiles: readonly Tile[]): number[] => {
  const counts = Array<number>(34).fill(0);
  for (const x of tiles) counts[kindOf(x)]++;
  return counts;
};

function dealHand(deal: number, deals: number, scores: number[], rng: Rng): MahjongState {
  const wall = shuffled(range(136), rng);
  const dealer = deal % 4;
  const hands = range(4).map(() => sorted(wall.splice(0, 13)));
  const drawn = wall.pop()!;
  hands[dealer] = [...hands[dealer], drawn];
  return {
    hands, melds: [[], [], [], []], discards: [[], [], [], []], wall, turn: dealer, phase: 'discard', drawn, last: null, afterKong: false, dealer,
    deal, deals, scores, outcome: null,
  };
}
export const newMahjong = (deals = 4, rng: Rng = Math.random): MahjongState => dealHand(0, deals, [0, 0, 0, 0], rng);
export const nextMahjong = (s: MahjongState, rng: Rng = Math.random): MahjongState => dealHand(s.deal + 1, s.deals, s.scores, rng);
/** 0 = east … 3 = north. */
export const seatWind = (s: MahjongState, p: number): number => (p - s.dealer + 4) % 4;

interface Split {
  pair: number;
  /** Lowest kind of each set, chows as kind + 100. */
  sets: number[];
}
/** All ways to split the tiles into sets and one pair. */
export function splits(counts: readonly number[]): Split[] {
  const c = [...counts];
  const out: Split[] = [];
  const sets: number[] = [];
  const walk = (k: number, pair: number) => {
    while (k < 34 && !c[k]) k++;
    if (k === 34) {
      if (pair >= 0) out.push({ pair, sets: [...sets] });
      return;
    }
    if (c[k] >= 3) {
      c[k] -= 3;
      sets.push(k);
      walk(k, pair);
      sets.pop();
      c[k] += 3;
    }
    if (pair < 0 && c[k] >= 2) {
      c[k] -= 2;
      walk(k, k);
      c[k] += 2;
    }
    if (!isHonor(k) && k % 9 < 7 && c[k + 1] && c[k + 2]) {
      c[k]--;
      c[k + 1]--;
      c[k + 2]--;
      sets.push(k + 100);
      walk(k, pair);
      sets.pop();
      c[k]++;
      c[k + 1]++;
      c[k + 2]++;
    }
  };
  walk(0, -1);
  return out;
}
const isPairs = (counts: readonly number[]) => counts.filter((x) => x === 2).length === 7;
const isOrphans = (counts: readonly number[]) => ORPHANS.every((k) => counts[k] > 0) && sum(ORPHANS.map((k) => counts[k])) === 14;

/** The scoring elements of a complete hand, or null if it is not complete. */
export function fansOf(
  hand: readonly Tile[],
  melds: readonly Meld[],
  { selfDrawn, wind, afterKong = false, lastTile = false }: { selfDrawn: boolean; wind: number; afterKong?: boolean; lastTile?: boolean },
): [Fan, number][] | null {
  const counts = countKinds(hand);
  const ways = splits(counts);
  const pairs = !melds.length && isPairs(counts);
  const orphans = !melds.length && isOrphans(counts);
  if (!ways.length && !pairs && !orphans) return null;
  const common: [Fan, number][] = [];
  if (selfDrawn) common.push(['selfDrawn', 1]);
  if (melds.every((m) => m.hidden)) common.push(['concealed', 1]);
  const kongs = melds.filter((m) => m.type === 'kong').length;
  if (kongs) common.push(['kong', kongs]);
  if (afterKong && selfDrawn) common.push(['kongWin', 1]);
  if (lastTile) common.push(['lastTile', 1]);
  if (orphans) return [...common, ['orphans', 13]];

  const kinds = [...hand, ...melds.flatMap((m) => m.tiles)].map(kindOf);
  const suits = new Set(kinds.filter((k) => !isHonor(k)).map((k) => Math.floor(k / 9)));
  if (!suits.size) common.push(['allHonors', 10]);
  else if (suits.size === 1) common.push(kinds.some(isHonor) ? ['halfFlush', 3] : ['fullFlush', 6]);
  if (!kinds.some(isEnd)) common.push(['noEnds', 1]);
  const total = (fans: [Fan, number][]) => sum(fans.map(([, n]) => n));
  let best: [Fan, number][] = pairs ? [...common, ['sevenPairs', 4]] : common;
  for (const { pair, sets } of ways) {
    const fans = [...common];
    const trios = [...sets.filter((x) => x < 100), ...melds.filter((m) => m.type !== 'chow').map((m) => kindOf(m.tiles[0]))];
    if (!trios.length && pair < 27) fans.push(['allChows', 1]);
    if (trios.length === 4) fans.push(['allPungs', 3]);
    const dragons = trios.filter((k) => k >= 31).length;
    if (dragons) fans.push(['dragons', dragons]);
    if (trios.includes(27 + wind)) fans.push(['seatWind', 1]);
    if (trios.includes(27)) fans.push(['roundWind', 1]);
    if (total(fans) > total(best)) best = fans;
  }
  return best;
}

/** Ends the deal. Everyone pays the winner; whoever gave the tile, or everyone after a self-drawn win, pays double. */
function finish(s: MahjongState, winner: number, from: number, tile: Tile, hand: readonly Tile[]): MahjongState {
  const fans = fansOf(hand, s.melds[winner], {
    selfDrawn: from < 0, wind: seatWind(s, winner), afterKong: s.afterKong, lastTile: !s.wall.length,
  })!;
  const points = 1 + sum(fans.map(([, n]) => n));
  const gained = range(4).map((p) => (p === winner ? 0 : -points * (from < 0 || p === from ? 2 : 1)));
  gained[winner] = -sum(gained);
  const hands = s.hands.map((h, p) => (p === winner ? [...hand] : h));
  return { ...s, hands, outcome: { winner, from, tile, fans, points, gained }, ...settle(s, gained) };
}
const settle = (s: MahjongState, gained: number[]): Pick<MahjongState, 'scores' | 'phase'> => ({
  scores: s.scores.map((x, p) => x + gained[p]), phase: s.deal + 1 >= s.deals ? 'over' : 'handEnd',
});

function draw(s: MahjongState, p: number, afterKong = false): MahjongState {
  const wall = [...s.wall];
  const tile = wall.pop();
  if (tile === undefined) {
    const gained = [0, 0, 0, 0];
    return { ...s, outcome: { winner: -1, from: -1, tile: -1, fans: [], points: 0, gained }, ...settle(s, gained) };
  }
  return {
    ...s, wall, turn: p, drawn: tile, phase: 'discard', last: null, afterKong,
    hands: s.hands.map((h, k) => (k === p ? [...sorted(h), tile] : h)),
  };
}

export const canWinSelf = (s: MahjongState): boolean =>
  s.phase === 'discard' && s.drawn >= 0 && fansOf(s.hands[s.turn], s.melds[s.turn], { selfDrawn: true, wind: 0 }) !== null;
export const winSelf = (s: MahjongState): MahjongState => finish(s, s.turn, -1, s.drawn, s.hands[s.turn]);

/** Kinds that the player to move can lay down as a kong. */
export function kongKinds(s: MahjongState): number[] {
  if (s.phase !== 'discard' || s.drawn < 0 || !s.wall.length) return [];
  const counts = countKinds(s.hands[s.turn]);
  const pungs = s.melds[s.turn].filter((m) => m.type === 'pung').map((m) => kindOf(m.tiles[0]));
  return range(34).filter((k) => counts[k] === 4 || (counts[k] === 1 && pungs.includes(k)));
}
export function makeKong(s: MahjongState, kind: number): MahjongState {
  const p = s.turn;
  const own = s.hands[p].filter((x) => kindOf(x) === kind);
  const melds = s.melds.map((list, k) =>
    k !== p
      ? list
      : own.length === 4
        ? [...list, { type: 'kong' as const, tiles: own, hidden: true }]
        : list.map((m) => (m.type === 'pung' && kindOf(m.tiles[0]) === kind ? { ...m, type: 'kong' as const, tiles: [...m.tiles, ...own] } : m)),
  );
  return draw({ ...s, melds, hands: s.hands.map((h, k) => (k === p ? h.filter((x) => !own.includes(x)) : h)) }, p, true);
}
export function discardTile(s: MahjongState, tile: Tile): MahjongState {
  return {
    ...s, hands: s.hands.map((h, p) => (p === s.turn ? sorted(h.filter((x) => x !== tile)) : h)),
    discards: s.discards.map((d, p) => (p === s.turn ? [...d, tile] : d)), phase: 'claim', last: { tile, by: s.turn }, drawn: -1, afterKong: false,
  };
}

export interface Claim {
  type: 'win' | 'kong' | 'pung' | 'chow';
  /** Own tiles that go with the discard. */
  tiles: Tile[];
}
/** What seat `p` may do with the last discard. */
export function claimsFor(s: MahjongState, p: number): Claim[] {
  if (s.phase !== 'claim' || !s.last || s.last.by === p) return [];
  const { tile, by } = s.last;
  const k = kindOf(tile);
  const hand = s.hands[p];
  const out: Claim[] = [];
  if (fansOf([...hand, tile], s.melds[p], { selfDrawn: false, wind: 0 })) out.push({ type: 'win', tiles: [] });
  if (!s.wall.length) return out;
  const same = hand.filter((x) => kindOf(x) === k);
  if (same.length === 3) out.push({ type: 'kong', tiles: same });
  if (same.length >= 2) out.push({ type: 'pung', tiles: same.slice(0, 2) });
  if (p === (by + 1) % 4 && !isHonor(k)) {
    for (const a of [-2, -1, 0]) {
      const low = (k % 9) + a;
      if (low < 0 || low > 6) continue;
      const need = [0, 1, 2].map((d) => k + a + d).filter((x) => x !== k);
      const tiles = need.map((x) => hand.find((y) => kindOf(y) === x));
      if (tiles.every((x) => x !== undefined)) out.push({ type: 'chow', tiles: tiles as Tile[] });
    }
  }
  return out;
}
const RANK = { win: 3, kong: 2, pung: 2, chow: 1 };

/** Settles who gets the last discard; `claims` holds the wish of every seat. */
export function resolveClaims(s: MahjongState, claims: readonly (Claim | null)[]): MahjongState {
  const { tile, by } = s.last!;
  let best = -1;
  for (const d of [1, 2, 3]) {
    const p = (by + d) % 4;
    const mine = claims[p];
    if (mine && (best < 0 || RANK[mine.type] > RANK[claims[best]!.type])) best = p;
  }
  if (best < 0) return draw(s, (by + 1) % 4);
  const { type, tiles } = claims[best]!;
  const discards = s.discards.map((d, p) => (p === by ? d.slice(0, -1) : d));
  if (type === 'win') return finish({ ...s, turn: best, discards }, best, by, tile, [...s.hands[best], tile]);
  const next: MahjongState = {
    ...s, discards, turn: best, phase: 'discard', drawn: -1, last: null,
    hands: s.hands.map((h, p) => (p === best ? h.filter((x) => !tiles.includes(x)) : h)),
    melds: s.melds.map((m, p) => (p === best ? [...m, { type, tiles: sorted([...tiles, tile]), hidden: false }] : m)),
  };
  return type === 'kong' ? draw(next, best, true) : next;
}

/** table[pair][sets]: most half-finished sets besides that many sets and pairs, or -1. */
type Blocks = number[][];
const memo = new Map<string, Blocks>();
function blocksOf(counts: readonly number[], runs: boolean): Blocks {
  const key = (runs ? 'r' : 'h') + counts.join('');
  const known = memo.get(key);
  if (known) return known;
  const best: Blocks = [Array(5).fill(-1), Array(5).fill(-1)];
  const c = [...counts];
  const take = (ks: number[], go: () => void) => {
    for (const k of ks) c[k]--;
    go();
    for (const k of ks) c[k]++;
  };
  const walk = (k: number, pair: number, sets: number, parts: number) => {
    while (k < c.length && !c[k]) k++;
    if (k >= c.length) {
      best[pair][sets] = Math.max(best[pair][sets], parts);
      return;
    }
    if (sets < 4 && c[k] >= 3) take([k, k, k], () => walk(k, pair, sets + 1, parts));
    if (c[k] >= 2) {
      if (!pair) take([k, k], () => walk(k, 1, sets, parts));
      if (parts < 4) take([k, k], () => walk(k, pair, sets, parts + 1));
    }
    if (runs) {
      if (sets < 4 && c[k + 1] && c[k + 2]) take([k, k + 1, k + 2], () => walk(k, pair, sets + 1, parts));
      if (parts < 4 && c[k + 1]) take([k, k + 1], () => walk(k, pair, sets, parts + 1));
      if (parts < 4 && c[k + 2]) take([k, k + 2], () => walk(k, pair, sets, parts + 1));
    }
    // Leave the remaining tiles of this kind unused.
    const left = c[k];
    c[k] = 0;
    walk(k + 1, pair, sets, parts);
    c[k] = left;
  };
  walk(0, 0, 0, 0);
  if (memo.size > 60_000) memo.clear();
  memo.set(key, best);
  return best;
}
/** How many tiles a hand is away from being ready; 0 = ready, -1 = complete. */
export function shanten(counts: readonly number[], melds: number): number {
  let total: Blocks = [[0, -1, -1, -1, -1], [-1, -1, -1, -1, -1]];
  for (const [from, to, runs] of [[0, 9, true], [9, 18, true], [18, 27, true], [27, 34, false]] as const) {
    const part = blocksOf(counts.slice(from, to), runs);
    const next: Blocks = [Array(5).fill(-1), Array(5).fill(-1)];
    for (let a = 0; a < 2; a++) {
      for (let m = 0; m < 5; m++) {
        if (total[a][m] < 0) continue;
        for (let b = 0; a + b < 2; b++) {
          for (let n = 0; m + n < 5; n++) if (part[b][n] >= 0) next[a + b][m + n] = Math.max(next[a + b][m + n], total[a][m] + part[b][n]);
        }
      }
    }
    total = next;
  }
  let best = 8;
  for (let pair = 0; pair < 2; pair++) {
    for (let m = 0; m + melds < 5; m++) {
      if (total[pair][m] >= 0) best = Math.min(best, 8 - 2 * (m + melds) - Math.min(total[pair][m], 4 - m - melds) - pair);
    }
  }
  if (melds) return best;
  const kinds = counts.filter((x) => x > 0).length;
  const pairs = counts.filter((x) => x > 1).length;
  const ends = ORPHANS.filter((k) => counts[k]);
  return Math.min(best, 6 - pairs + Math.max(0, 7 - kinds), 13 - ends.length - (ends.some((k) => counts[k] > 1) ? 1 : 0));
}

/** How many of each kind seat `p` can see. */
function visibleTo(s: MahjongState, p: number): number[] {
  return countKinds([...s.hands[p], ...s.discards.flat(), ...s.melds.flat().flatMap((m) => m.tiles)]);
}
/** Distance after the best discard, and how many unseen tiles would then help. */
function rateDiscards(s: MahjongState, p: number, hand: readonly Tile[], melds: number): { tile: Tile; away: number; outs: number }[] {
  const counts = countKinds(hand);
  const seen = visibleTo(s, p);
  const list = range(34).filter((k) => counts[k]).map((k) => {
    counts[k]--;
    const away = shanten(counts, melds);
    counts[k]++;
    return { k, tile: hand.find((x) => kindOf(x) === k)!, away, outs: 0 };
  });
  const least = Math.min(...list.map((x) => x.away));
  for (const item of list) {
    if (item.away > least) continue;
    counts[item.k]--;
    for (let k = 0; k < 34; k++) {
      if (seen[k] >= 4) continue;
      counts[k]++;
      if (shanten(counts, melds) < item.away) item.outs += 4 - seen[k];
      counts[k]--;
    }
    counts[item.k]++;
  }
  return list;
}
const useful = (s: MahjongState, p: number, k: number) => k >= 31 || k === 27 || k === 27 + seatWind(s, p);

export function chooseDiscard(s: MahjongState, level: number, rng: Rng = Math.random): Tile {
  const p = s.turn;
  const hand = s.hands[p];
  if (level === 1 && rng() < 0.3) return hand[Math.floor(rng() * hand.length)];
  const list = rateDiscards(s, p, hand, s.melds[p].length);
  const least = Math.min(...list.map((x) => x.away));
  const seen = visibleTo(s, p);
  const counts = countKinds(hand);
  if (level === 3 && least >= 2) {
    const threats = range(4).filter((q) => q !== p && s.melds[q].filter((m) => !m.hidden).length >= 3);
    if (threats.length) {
      // Too far behind to win: give away only what looks safe.
      const risk = (k: number) =>
        sum(threats.map((q) => (s.discards[q].some((x) => kindOf(x) === k) ? 0 : isHonor(k) ? (4 - seen[k]) * 0.8 : 4 - Math.abs((k % 9) - 4) * 0.5 - seen[k] * 0.4)));
      return list.map((x) => ({ x, v: risk(kindOf(x.tile)) + x.away * 0.6 })).sort((a, b) => a.v - b.v)[0].x.tile;
    }
  }
  const value = (x: { tile: Tile; outs: number }) => {
    const k = kindOf(x.tile);
    const keep = useful(s, p, k) ? (counts[k] === 2 ? 5 : 0.6) : 0;
    return x.outs * (level === 3 ? 1 : 0) - keep - (isHonor(k) ? 0 : (4 - Math.abs((k % 9) - 4)) * 0.2) + seen[k] * 0.05;
  };
  return list.filter((x) => x.away === least).sort((a, b) => value(b) - value(a))[0].tile;
}

/** What the AI in seat `p` wants to do with the last discard. */
export function chooseClaim(s: MahjongState, p: number, level: number, rng: Rng = Math.random): Claim | null {
  const options = claimsFor(s, p);
  if (!options.length) return null;
  const win = options.find((c) => c.type === 'win');
  if (win) return win;
  if (level === 1 && rng() < 0.4) return null;
  const melds = s.melds[p].length;
  const now = shanten(countKinds(s.hands[p]), melds);
  const k = kindOf(s.last!.tile);
  let best: { c: Claim; v: number } | null = null;
  for (const c of options) {
    const rest = s.hands[p].filter((x) => !c.tiles.includes(x));
    const away = c.type === 'kong' ? shanten(countKinds(rest), melds + 1) : Math.min(...rateDiscards(s, p, rest, melds + 1).map((x) => x.away));
    const open = s.melds[p].some((m) => !m.hidden);
    let v = (now - away) * 2 - (open ? 0.3 : now >= 3 && level > 1 ? 2.2 : 1);
    if (c.type !== 'chow' && useful(s, p, k)) v += 1.6;
    if (c.type === 'kong') v += 0.4;
    if (v > 0 && away <= now && (!best || v > best.v)) best = { c, v };
  }
  return best?.c ?? null;
}

/** One AI step in the discard phase. */
export function mahjongAI(s: MahjongState, level: number, rng: Rng = Math.random): MahjongState {
  if (canWinSelf(s)) return winSelf(s);
  const p = s.turn;
  const before = shanten(countKinds(s.hands[p]), s.melds[p].length);
  for (const k of kongKinds(s)) {
    const rest = s.hands[p].filter((x) => kindOf(x) !== k);
    const added = s.melds[p].some((m) => m.type === 'pung' && kindOf(m.tiles[0]) === k);
    if (shanten(countKinds(rest), s.melds[p].length + (added ? 0 : 1)) <= before) return makeKong(s, k);
  }
  return discardTile(s, chooseDiscard(s, level, rng));
}
