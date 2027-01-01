import { range, shuffled, type Rng } from '../../shared/util';
import { edgesOf, loopLength, makeInside } from '../slitherlink/engine';

/** The loop runs between the centres of n × n squares, which are the dots of an (n - 1) Slitherlink board. */
export interface Masyu {
  n: number;
  /** Pearl per square: 0 = none, 1 = white (straight), 2 = black (turn). */
  pearls: number[];
  /** Whether each edge belongs to the loop. */
  loop: boolean[];
}

export const masyuEdges = (n: number) => edgesOf(n - 1);

/** A possible course of the loop around one pearl. */
interface Course {
  on: number[];
  off: number[];
}

const spokeCache = new Map<number, number[][][]>();
/** For every square, in each direction (up, right, down, left), the edge leaving it and the one after; -1 past the border. */
function spokesOf(n: number): number[][][] {
  const known = spokeCache.get(n);
  if (known) return known;
  const index = new Map(masyuEdges(n).dots.map(([a, b], e) => [a * n * n + b, e]));
  const edge = (r1: number, c1: number, r2: number, c2: number) => {
    if (Math.min(r1, c1, r2, c2) < 0 || Math.max(r1, c1, r2, c2) >= n) return -1;
    const [a, b] = [r1 * n + c1, r2 * n + c2].sort((x, y) => x - y);
    return index.get(a * n * n + b)!;
  };
  const spokes = range(n * n).map((i) => {
    const [r, c] = [Math.floor(i / n), i % n];
    return [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([dr, dc]) => [
      edge(r, c, r + dr, c + dc),
      edge(r + dr, c + dc, r + dr * 2, c + dc * 2),
    ]);
  });
  spokeCache.set(n, spokes);
  return spokes;
}

function coursesAt(n: number, i: number, pearl: number): Course[] {
  const d = spokesOf(n)[i];
  const out: Course[] = [];
  if (pearl === 2) {
    for (const v of [0, 2]) for (const h of [1, 3]) out.push({ on: [...d[v], ...d[h]], off: [d[(v + 2) % 4][0], d[(h + 2) % 4][0]] });
  } else {
    for (const a of [0, 1]) {
      // The loop turns right before or right after a white pearl.
      for (const end of [a, a + 2]) out.push({ on: [d[a][0], d[a + 2][0]], off: [d[a + 1][0], d[(a + 3) % 4][0], d[end][1]] });
    }
  }
  return out.filter((x) => !x.on.includes(-1)).map((x) => ({ on: x.on, off: x.off.filter((e) => e >= 0) }));
}

/** Number of solutions, capped at 2; also 2 when the search exceeds its node budget. */
export function countMasyu(n: number, pearls: readonly number[], maxNodes = 200): number {
  const g = masyuEdges(n);
  const { ofDot, dots } = g;
  const placed = range(n * n).filter((i) => pearls[i]);
  const courses = new Map(placed.map((i) => [i, coursesAt(n, i, pearls[i])]));
  const pearlsOfEdge: number[][] = range(g.count).map(() => []);
  courses.forEach((list, i) => new Set(list.flatMap((c) => [...c.on, ...c.off])).forEach((e) => pearlsOfEdge[e].push(i)));
  let found = 0;
  let nodes = 0;

  interface Todo {
    dots: Set<number>;
    pearls: Set<number>;
  }
  /** Applies forced edges; false on contradiction. */
  const propagate = (s: Int8Array, todo: Todo): boolean => {
    const put = (e: number, value: number) => {
      if (s[e] !== -1) return;
      s[e] = value;
      dots[e].forEach((d) => todo.dots.add(d));
      pearlsOfEdge[e].forEach((i) => todo.pearls.add(i));
    };
    while (todo.dots.size || todo.pearls.size) {
      for (const d of todo.dots) {
        todo.dots.delete(d);
        let on = 0;
        let open = 0;
        for (const e of ofDot[d]) {
          if (s[e] === 1) on++;
          else if (s[e] === -1) open++;
        }
        if (on > 2 || (on === 1 && open === 0)) return false;
        if (open && on === 2) ofDot[d].forEach((e) => put(e, 0));
        else if (open === 1) ofDot[d].forEach((e) => put(e, on));
      }
      for (const i of todo.pearls) {
        todo.pearls.delete(i);
        const fits = courses.get(i)!.filter((c) => c.on.every((e) => s[e] !== 0) && c.off.every((e) => s[e] !== 1));
        if (!fits.length) return false;
        fits[0].on.forEach((e) => fits.every((c) => c.on.includes(e)) && put(e, 1));
        fits[0].off.forEach((e) => fits.every((c) => c.off.includes(e)) && put(e, 0));
      }
    }
    return true;
  };

  const visit = (s: Int8Array, todo: Todo): void => {
    if (++nodes > maxNodes) {
      found = 2;
      return;
    }
    if (!propagate(s, todo)) return;
    let total = 0;
    for (const x of s) if (x === 1) total++;
    const seen = new Set<number>();
    for (let e = 0; e < s.length; e++) {
      if (s[e] !== 1 || seen.has(e)) continue;
      const length = loopLength(e, (k) => s[k] === 1, g);
      if (length) {
        if (length === total && placed.every((i) => ofDot[i].some((k) => s[k] === 1))) found++;
        return;
      }
      // Mark the whole open path as examined.
      const stack = [e];
      while (stack.length) {
        const x = stack.pop()!;
        if (seen.has(x)) continue;
        seen.add(x);
        for (const d of dots[x]) for (const y of ofDot[d]) if (s[y] === 1 && !seen.has(y)) stack.push(y);
      }
    }
    let branch = -1;
    let bestScore = -1;
    for (let e = 0; e < s.length; e++) {
      if (s[e] !== -1) continue;
      const score = dots[e].filter((d) => ofDot[d].some((k) => s[k] === 1)).length * 3 + pearlsOfEdge[e].length;
      if (score > bestScore) [branch, bestScore] = [e, score];
    }
    if (branch < 0) return;
    for (const value of [1, 0]) {
      const next = s.slice();
      next[branch] = value;
      visit(next, { dots: new Set(dots[branch]), pearls: new Set(pearlsOfEdge[branch]) });
      if (found > 1) return;
    }
  };
  visit(new Int8Array(g.count).fill(-1), { dots: new Set(range(n * n)), pearls: new Set(placed) });
  return Math.min(found, 2);
}

/** Every pearl that a loop allows. */
export function pearlsFor(n: number, loop: readonly boolean[]): number[] {
  return range(n * n).map(
    (i) => [2, 1].find((k) => coursesAt(n, i, k).some((c) => c.on.every((e) => loop[e]) && c.off.every((e) => !loop[e]))) ?? 0,
  );
}

export function generateMasyu(n: number, rng: Rng = Math.random): Masyu {
  const g = masyuEdges(n);
  for (;;) {
    const inside = makeInside(n - 1, rng);
    const loop = range(g.count).map(() => false);
    g.ofCell.forEach((list, i) => inside[i] && list.forEach((e) => (loop[e] = !loop[e])));
    const pearls = pearlsFor(n, loop);
    if (countMasyu(n, pearls) !== 1) continue;
    let left = pearls.filter(Boolean).length;
    for (const i of shuffled(range(n * n).filter((j) => pearls[j]), rng)) {
      if (left <= n * n * 0.16) break;
      const k = pearls[i];
      pearls[i] = 0;
      if (countMasyu(n, pearls) === 1) left--;
      else pearls[i] = k;
    }
    return { n, pearls, loop };
  }
}

/** Squares whose lines cross or break a pearl's rule. Marks per edge: 0 = open, 1 = line, 2 = crossed out. */
export function masyuErrors(p: Masyu, marks: readonly number[]): Set<number> {
  const { ofDot } = masyuEdges(p.n);
  return new Set(
    range(p.n * p.n).filter(
      (i) =>
        ofDot[i].filter((e) => marks[e] === 1).length > 2 ||
        (p.pearls[i] > 0 &&
          !coursesAt(p.n, i, p.pearls[i]).some((c) => c.on.every((e) => marks[e] !== 2) && c.off.every((e) => marks[e] !== 1))),
    ),
  );
}

export function masyuSolved(p: Masyu, marks: readonly number[]): boolean {
  const g = masyuEdges(p.n);
  const isOn = (e: number) => marks[e] === 1;
  const on = range(g.count).filter(isOn);
  return (
    on.length > 0 &&
    g.ofDot.every((list) => [0, 2].includes(list.filter(isOn).length)) &&
    masyuErrors(p, marks.map((m) => (m === 1 ? 1 : 2))).size === 0 &&
    loopLength(on[0], isOn, g) === on.length
  );
}
