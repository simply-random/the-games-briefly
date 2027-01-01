import { range, shuffled, sum, type Rng } from '../../shared/util';

/** 0–103: two copies of four colours × 13 numbers; 104 and 105 are jokers. */
export type Tile = number;
export const isJoker = (x: Tile): boolean => x >= 104;
export const colorOf = (x: Tile): number => Math.floor((x % 52) / 13);
export const numberOf = (x: Tile): number => (x % 13) + 1;
const kindOf = (color: number, n: number) => color * 13 + n - 1;
export const FIRST_MELD = 30;
const JOKER_PENALTY = 30;

export interface Meld {
  /** Tiles in playing order, jokers in the places they fill. */
  tiles: Tile[];
  value: number;
}
/** Arranges the tiles as a run or a group, or returns null if they are neither. */
export function meldOf(tiles: readonly Tile[]): Meld | null {
  const real = tiles.filter((x) => !isJoker(x));
  const jokers = tiles.filter(isJoker);
  const size = tiles.length;
  if (size < 3 || size > 13 || !real.length) return null;
  const n = numberOf(real[0]);
  if (size <= 4 && real.every((x) => numberOf(x) === n) && new Set(real.map(colorOf)).size === real.length) {
    return { tiles: [...real].sort((a, b) => colorOf(a) - colorOf(b)).concat(jokers), value: n * size };
  }
  if (!real.every((x) => colorOf(x) === colorOf(real[0]))) return null;
  const sorted = [...real].sort((a, b) => numberOf(a) - numberOf(b));
  const [lo, hi] = [numberOf(sorted[0]), numberOf(sorted[sorted.length - 1])];
  if (new Set(sorted.map(numberOf)).size !== sorted.length || hi - lo >= size) return null;
  // Spare jokers extend the run at the top first.
  const start = Math.min(lo, 14 - size);
  const spare = [...jokers];
  const run = range(size).map((k) => sorted.find((x) => numberOf(x) === start + k) ?? spare.pop()!);
  return { tiles: run, value: sum(range(size).map((k) => start + k)) };
}

export interface RummyState {
  racks: Tile[][];
  table: Tile[][];
  stock: Tile[];
  turn: number;
  /** Whether each player has made the first meld of 30 points. */
  opened: boolean[];
  /** Turns in a row without a tile played, once the stock is empty. */
  idle: number;
  /** -1 while playing. */
  winner: number;
  /** Tiles put down by the last turn, for highlighting. */
  fresh: Tile[];
  /** What the last player did: tiles played, or 0 for drawing. */
  last: { by: number; count: number } | null;
}

export const newRummy = (players = 2, rng: Rng = Math.random): RummyState => {
  const deck = shuffled(range(106), rng);
  return {
    racks: range(players).map((p) => deck.slice(p * 14, p * 14 + 14)), table: [], stock: deck.slice(players * 14), turn: 0,
    opened: range(players).map(() => false), idle: 0, winner: -1, fresh: [], last: null,
  };
};
export const rackValue = (rack: readonly Tile[]): number => sum(rack.map((x) => (isJoker(x) ? JOKER_PENALTY : numberOf(x))));

/** Why an arrangement of the table may not end the turn, or null if it may. */
export type Problem = 'none' | 'invalid' | 'first';
export function checkTable(s: RummyState, table: readonly (readonly Tile[])[]): Problem | null {
  const before = new Set(s.table.flat());
  const placed = table.flat().filter((x) => !before.has(x));
  if (!placed.length) return 'none';
  if (table.some((set) => !meldOf(set))) return 'invalid';
  if (!s.opened[s.turn]) {
    const own = table.filter((set) => set.every((x) => !before.has(x)));
    if (own.length + s.table.length !== table.length || sum(own.map((set) => meldOf(set)!.value)) < FIRST_MELD) return 'first';
  }
  return null;
}

/** Ends the turn with this table; checkTable must have allowed it. */
export function playRummy(s: RummyState, table: readonly (readonly Tile[])[]): RummyState {
  const placed = new Set(table.flat());
  for (const x of s.table.flat()) placed.delete(x);
  const racks = s.racks.map((r, p) => (p === s.turn ? r.filter((x) => !placed.has(x)) : r));
  return {
    ...s, racks, table: table.map((set) => meldOf(set)!.tiles), turn: (s.turn + 1) % racks.length, idle: 0, fresh: [...placed],
    opened: s.opened.map((o, p) => o || p === s.turn), winner: racks[s.turn].length ? -1 : s.turn, last: { by: s.turn, count: placed.size },
  };
}
/** Draws a tile instead of playing. With an empty stock this passes; the game ends once everyone has passed. */
export function drawRummy(s: RummyState): RummyState {
  const [tile, ...stock] = s.stock;
  const racks = tile === undefined ? s.racks : s.racks.map((r, p) => (p === s.turn ? [...r, tile] : r));
  const idle = tile === undefined ? s.idle + 1 : 0;
  const values = racks.map(rackValue);
  const winner = idle >= racks.length ? values.indexOf(Math.min(...values)) : -1;
  return { ...s, racks, stock, idle, winner, turn: (s.turn + 1) % racks.length, fresh: [], last: { by: s.turn, count: 0 } };
}

/** How one colour continues its (up to two) runs when `used` tiles of the next number join them. */
function extend(runs: readonly [number, number], used: number): [number, number][] {
  const out: [number, number][] = [];
  // Every run either goes on or ends, which takes three tiles; the other tiles start new runs.
  for (const kept of [[], [0], [1], [0, 1]]) {
    const fresh = used - kept.length;
    if (fresh < 0 || runs.some((l, i) => (kept.includes(i) ? l === 0 : l === 1 || l === 2))) continue;
    const next = [...kept.map((i) => Math.min(3, runs[i] + 1)), ...range(fresh).map(() => 1), 0, 0].slice(0, 2).sort();
    out.push([next[0], next[1]]);
  }
  return out;
}

/** The same for run lengths packed as x + 4y, indexed by lengths and then by tiles used. */
const EXTEND: number[][][] = range(16).map((code) =>
  range(3).map((used) => (code % 4 <= code >> 2 ? [...new Set(extend([code % 4, code >> 2], used).map(([x, y]) => x + 4 * y))] : [])),
);
const GROUPS = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3], [0, 1, 2, 3]];
/** No group, one group or two groups of the same number, with how many tiles of each colour they take. */
const SPLITS = [[], ...GROUPS.map((g) => [g]), ...GROUPS.flatMap((g, i) => GROUPS.slice(i).map((h) => [g, h]))].map((groups) => ({
  groups, take: range(4).map((c) => groups.filter((g) => g.includes(c)).length),
}));

interface Step {
  value: number;
  groups: number[][];
  /** Run lengths afterwards, four bits per colour. */
  next: number;
}
/**
 * The best way to lay out tiles in valid sets: all `must` tiles and as many `may` tiles as possible.
 * Both are counts per kind (colour × 13 + number − 1). `points` rates a placed tile.
 */
export function arrange(must: readonly number[], may: readonly number[], points: (n: number) => number): { kinds: number[][]; value: number } | null {
  const memo: Map<number, Step>[] = range(15).map(() => new Map());
  const solve = (n: number, state: number): number => {
    if (n > 13) {
      for (let c = 0; c < 4; c++) if (!EXTEND[(state >> (4 * c)) & 15][0].length) return -Infinity;
      return 0;
    }
    const known = memo[n].get(state);
    if (known) return known.value;
    const best: Step = { value: -Infinity, groups: [], next: 0 };
    const low = range(4).map((c) => must[kindOf(c, n)]);
    const high = range(4).map((c) => Math.min(2, low[c] + may[kindOf(c, n)]));
    const rate = points(n);
    for (const { groups, take } of SPLITS) {
      if (take.some((x, c) => x > high[c])) continue;
      const visit = (c: number, gain: number, next: number) => {
        if (c === 4) {
          const value = gain + solve(n + 1, next);
          if (value > best.value) Object.assign(best, { value, groups, next });
          return;
        }
        for (let u = Math.max(low[c], take[c]); u <= high[c]; u++) {
          for (const to of EXTEND[(state >> (4 * c)) & 15][u - take[c]]) visit(c + 1, gain + (u - low[c]) * rate, next | (to << (4 * c)));
        }
      };
      visit(0, 0, 0);
    }
    memo[n].set(state, best);
    return best.value;
  };
  const value = solve(1, 0);
  if (value === -Infinity) return null;

  // Follow the best choices again and collect the sets.
  const kinds: number[][] = [];
  let state = 0;
  const open: number[][][] = [[], [], [], []];
  for (let n = 1; n <= 13; n++) {
    const step = memo[n].get(state)!;
    for (const g of step.groups) kinds.push(g.map((c) => kindOf(c, n)));
    for (let c = 0; c < 4; c++) {
      const lengths = (step.next >> (4 * c)) & 15;
      const target = [lengths % 4, lengths >> 2].filter((l) => l > 0);
      const after: number[][] = [];
      let rest = [...open[c]].sort((a, b) => a.length - b.length);
      for (const l of target) {
        // Prefer the run that reaches exactly this length; 3 stands for three or more.
        const k = l === 1 ? -1 : rest.findIndex((r) => (l === 3 ? r.length >= 2 : r.length === l - 1));
        after.push([...(k < 0 ? [] : rest[k]), kindOf(c, n)]);
        if (k >= 0) rest = rest.filter((_, i) => i !== k);
      }
      kinds.push(...rest);
      open[c] = after;
    }
    state = step.next;
  }
  kinds.push(...open.flat());
  return { kinds, value };
}

const tally = (tiles: readonly Tile[]): number[] => {
  const counts = Array<number>(52).fill(0);
  for (const x of tiles) if (!isJoker(x)) counts[x % 52]++;
  return counts;
};
/** Turns kinds back into tiles, using up the table's own tiles first. */
function toTiles(kinds: readonly (readonly number[])[], pool: readonly Tile[]): Tile[][] {
  const left = [...pool];
  return kinds.map((set) => set.map((k) => left.splice(left.findIndex((x) => !isJoker(x) && x % 52 === k), 1)[0]));
}

/**
 * The best table the player to move can make, or null to draw. Level 1 only adds new sets from the rack;
 * level 2 rearranges the table; level 3 also uses jokers from the rack.
 */
export function bestTable(s: RummyState, level = 3): Tile[][] | null {
  const rack = s.racks[s.turn];
  const opened = s.opened[s.turn];
  const first = (n: number) => n + 0.01;
  const many = (n: number) => 1 + n * 0.001;
  // Sets with jokers stay as they are; the others are free to change.
  const fixed = s.table.filter((set) => !opened || level === 1 || set.some(isJoker));
  const loose = s.table.filter((set) => !fixed.includes(set)).flat();
  const jokers = rack.filter(isJoker);
  const plain = rack.filter((x) => !isJoker(x));
  const must = tally(loose);
  const may = tally(plain);
  const points = opened ? many : first;
  const enough = (sets: Tile[][]) => opened || sum(sets.map((set) => meldOf(set)?.value ?? 0)) >= FIRST_MELD;

  const base = arrange(must, may, points);
  let best = base ? toTiles(base.kinds, [...loose, ...plain]) : null;
  const placedIn = (sets: Tile[][] | null) => (sets ? sets.flat().length - loose.length : 0);
  if (best && !enough(best)) best = null;
  if (jokers.length && level === 3) {
    const goal = placedIn(best);
    let top: Tile[][] | null = null;
    // Only the places with the most neighbours are worth the time.
    const near = (k: number) => {
      let v = 0;
      for (let j = 0; j < 52; j++) {
        const close = k % 13 === j % 13 || (Math.floor(k / 13) === Math.floor(j / 13) && Math.abs(k - j) <= 2);
        if (close && j !== k) v += Math.min(1, may[j]) * 3 + Math.min(1, must[j]);
      }
      return v;
    };
    const places = range(52).filter((k) => must[k] + may[k] < 2);
    const end = Date.now() + 400;
    for (const k of places.sort((a, b) => near(b) - near(a)).slice(0, 12)) {
      if (Date.now() > end) break;
      must[k]++;
      const found = arrange(must, may, points);
      must[k]--;
      if (!found) continue;
      const sets = toTiles(found.kinds, [...loose, 200 + k, ...plain]);
      if (sets.flat().length - loose.length > placedIn(top) && enoughWith(sets)) top = sets;
    }
    // A joker is worth keeping unless it gets rid of several tiles or wins.
    if (top && (placedIn(top) >= goal + 3 || placedIn(top) === rack.length || (!goal && !opened))) {
      best = top.map((set) => set.map((x) => (x >= 200 ? jokers[0] : x)));
    }
  }
  function enoughWith(sets: Tile[][]) {
    return enough(sets.map((set) => set.map((x) => (x >= 200 ? jokers[0] : x))));
  }
  let table = [...fixed, ...(best ?? s.table.filter((set) => !fixed.includes(set)))].map((set) => [...set]);
  // Single tiles may still fit on the sets that were left alone.
  if (opened) {
    const used = new Set(table.flat());
    for (const x of plain) {
      if (used.has(x)) continue;
      const k = table.findIndex((set) => meldOf([...set, x]));
      if (k >= 0) table = table.map((set, i) => (i === k ? [...set, x] : set));
    }
  }
  return checkTable(s, table) === null ? table.map((set) => meldOf(set)!.tiles) : null;
}
