import { neighbors4, range, shuffled, type Rng } from '../../shared/util';

export interface NumberLink {
  n: number;
  /** The two cells of each pair. */
  ends: [number, number][];
  /** Solution path of each pair, from its first cell to its second. */
  paths: number[][];
}

/**
 * Number of ways to join all pairs while filling the board, capped at 2. Scans cell by cell and keeps only the open path
 * ends along the scan line: 0 = none, -k = joined to a cell of pair k, other numbers come in twos that belong together.
 */
export function countLinks(n: number, ends: readonly (readonly [number, number])[]): number {
  const pair = range(n * n).map(() => 0);
  ends.forEach(([a, b], k) => (pair[a] = pair[b] = k + 1));
  // Entries 0…n-1 are the ends pointing down in each column; entry n is the one pointing right.
  let layer = new Map<string, { plugs: number[]; count: number }>([['', { plugs: range(n + 1).map(() => 0), count: 1 }]]);
  for (let i = 0; i < n * n; i++) {
    const c = i % n;
    const down = i < n * (n - 1);
    const right = c < n - 1;
    const next: typeof layer = new Map();
    for (const { plugs, count } of layer.values()) {
      const up = plugs[c];
      const left = plugs[n];
      const emit = (d: number, r: number, from = 0, to = 0) => {
        if ((d && !down) || (r && !right)) return;
        const out = plugs.map((x) => (from && x === from ? to : x));
        out[c] = d;
        out[n] = r;
        const names = new Map<number, number>();
        const tidy = out.map((x) => {
          if (x <= 0) return x;
          if (!names.has(x)) names.set(x, names.size + 1);
          return names.get(x)!;
        });
        const key = tidy.join();
        const known = next.get(key);
        if (known) known.count = Math.min(2, known.count + count);
        else next.set(key, { plugs: tidy, count });
      };
      if (pair[i]) {
        const own = -pair[i];
        if (up && left) continue;
        const x = up || left;
        if (!x) {
          emit(own, 0);
          emit(0, own);
        } else if (x > 0) emit(0, 0, x, own);
        else if (x === own) emit(0, 0);
      } else if (up && left) {
        if (up > 0 && left !== up) emit(0, 0, up, left);
        else if (left > 0 && left !== up) emit(0, 0, left, up);
        else if (up < 0 && up === left) emit(0, 0);
      } else if (up || left) {
        emit(up || left, 0);
        emit(0, up || left);
      } else emit(99, 99);
    }
    layer = next;
  }
  return [...layer.values()].reduce((a, x) => a + x.count, 0);
}

/** Covers the board with paths that never run alongside themselves, or null when a path came out too short. */
function cover(n: number, rng: Rng): number[][] | null {
  const links: number[][] = range(n * n).map(() => []);
  const group = range(n * n);
  const edges = range(n * n).flatMap((i) => neighbors4(i, n, n).filter((j) => j > i).map((j) => [i, j]));
  for (const [a, b] of shuffled(edges, rng)) {
    if (links[a].length > 1 || links[b].length > 1 || group[a] === group[b]) continue;
    const [ga, gb] = [group[a], group[b]];
    const touching = edges.filter(([x, y]) => (group[x] === ga && group[y] === gb) || (group[x] === gb && group[y] === ga));
    if (touching.length > 1) continue;
    links[a].push(b);
    links[b].push(a);
    group.forEach((g, i) => g === gb && (group[i] = ga));
  }
  const paths: number[][] = [];
  const seen = new Set<number>();
  for (let i = 0; i < n * n; i++) {
    if (seen.has(i) || links[i].length > 1) continue;
    const path = [i];
    for (let cur: number | undefined = i; cur !== undefined; ) {
      seen.add(cur);
      cur = links[cur].find((j) => !seen.has(j));
      if (cur !== undefined) path.push(cur);
    }
    if (path.length < 3) return null;
    paths.push(path);
  }
  return paths;
}

export function generateNumberLink(n: number, rng: Rng = Math.random): NumberLink {
  for (;;) {
    const found = cover(n, rng);
    if (!found || found.length > 12) continue;
    const paths = shuffled(found, rng);
    const ends = paths.map((p): [number, number] => [p[0], p[p.length - 1]]);
    if (countLinks(n, ends) === 1) return { n, ends, paths };
  }
}

export const isLinked = (p: NumberLink, k: number, path: readonly number[]): boolean =>
  path.length > 1 && p.ends[k].every((e) => path.includes(e));

export const linkSolved = (p: NumberLink, paths: readonly (readonly number[])[]): boolean =>
  paths.every((path, k) => isLinked(p, k, path)) && paths.flat().length === p.n * p.n;

/** Grabs the line at a cell: a numbered cell starts it afresh, any other cell shortens it to there. */
export function grab(p: NumberLink, paths: readonly number[][], i: number): { k: number; paths: number[][] } | null {
  const end = p.ends.findIndex((e) => e.includes(i));
  if (end >= 0) return { k: end, paths: paths.map((path, k) => (k === end ? [i] : path)) };
  const k = paths.findIndex((path) => path.includes(i));
  if (k < 0) return null;
  return { k, paths: paths.map((path, j) => (j === k ? path.slice(0, path.indexOf(i) + 1) : path)) };
}

/** Moves the tip of line `k` to a neighbouring cell, cutting any line it crosses; null when that is not possible. */
export function extend(p: NumberLink, paths: readonly number[][], k: number, to: number): number[][] | null {
  const path = paths[k];
  const tip = path[path.length - 1];
  if (!neighbors4(tip, p.n, p.n).includes(to)) return null;
  const back = path.indexOf(to);
  if (back >= 0) return paths.map((x, j) => (j === k ? x.slice(0, back + 1) : x));
  if (isLinked(p, k, path) || p.ends.some((e, j) => j !== k && e.includes(to))) return null;
  return paths.map((x, j) => (j === k ? [...x, to] : x.includes(to) ? x.slice(0, x.indexOf(to)) : x));
}
