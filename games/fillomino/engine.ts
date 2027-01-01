import { solveDigits } from '../../shared/solver';
import { floodFill, neighbors4, pick, range, shuffled, type Rng } from '../../shared/util';

/** Every number counts the squares of the connected area of that number. */
export interface Fillomino {
  n: number;
  /** Largest number in use. */
  max: number;
  /** 0 = to be filled in. */
  given: number[];
  solution: number[];
}

/** Squares joined to `start` that satisfy `ok`, counted up to `limit`. */
function reach(near: readonly (readonly number[])[], start: number, limit: number, ok: (i: number) => boolean): number {
  const queue = [start];
  const seen = new Uint8Array(near.length);
  seen[start] = 1;
  for (let q = 0; q < queue.length && queue.length <= limit; q++) {
    for (const j of near[queue[q]]) {
      if (seen[j] || !ok(j)) continue;
      seen[j] = 1;
      queue.push(j);
    }
  }
  return queue.length;
}
const neighbours = (n: number) => range(n * n).map((i) => neighbors4(i, n, n));

/** Numbers that can go on square `i` without making any area too big or cutting it off. */
function candidatesFor(n: number, max: number) {
  const near = neighbours(n);
  return (i: number, v: number[]): number => {
    let mask = 0;
    for (let d = 1; d <= max; d++) {
      v[i] = d;
      const fits =
        reach(near, i, d, (j) => v[j] === d) <= d &&
        reach(near, i, d, (j) => v[j] === d || !v[j]) >= d &&
        near[i].every((j) => !v[j] || v[j] === d || reach(near, j, v[j], (k) => v[k] === v[j] || !v[k]) >= v[j]);
      if (fits) mask |= 1 << d;
    }
    v[i] = 0;
    return mask;
  };
}
export const countFillomino = (n: number, max: number, given: readonly number[], maxNodes: number) =>
  solveDigits(given, candidatesFor(n, max), { maxNodes });

/** Splits the grid into areas so that equal areas never touch. */
function partition(n: number, max: number, rng: Rng): number[] | null {
  const near = neighbours(n);
  const v = range(n * n).map(() => 0);
  for (;;) {
    const open = range(n * n).filter((i) => !v[i]);
    if (!open.length) return v;
    // Start in the tightest corner so that no square is left over.
    const room = (i: number) => near[i].filter((j) => !v[j]).length;
    const least = Math.min(...open.map(room));
    const first = pick(open.filter((i) => room(i) === least), rng);
    const sizes = shuffled(range(max).map((k) => k + 1), rng).sort((a, b) => (a === 1 ? 1 : 0) - (b === 1 ? 1 : 0));
    let placed = false;
    for (const size of sizes) {
      const cells = [first];
      const blocked = (i: number) => v[i] > 0 || near[i].some((j) => v[j] === size);
      if (blocked(first)) continue;
      while (cells.length < size) {
        const grow = [...new Set(cells.flatMap((c) => near[c]))].filter((i) => !cells.includes(i) && !blocked(i));
        if (!grow.length) break;
        grow.sort((a, b) => room(a) - room(b));
        cells.push(rng() < 0.6 ? grow[0] : pick(grow, rng));
      }
      if (cells.length < size) continue;
      for (const c of cells) v[c] = size;
      placed = true;
      break;
    }
    if (!placed) return null;
  }
}

export function generateFillomino(n: number, rng: Rng = Math.random): Fillomino {
  const max = n === 5 ? 6 : n === 6 ? 7 : 8;
  const budget = n < 8 ? 150 : 250;
  for (;;) {
    const solution = partition(n, max, rng);
    if (!solution || solution.filter((d) => d === 1).length > n / 2) continue;
    const given = solution.map((d) => (rng() < 0.3 ? d : 0));
    for (;;) {
      const { solutions, complete } = countFillomino(n, max, given, budget);
      const other = solutions.find((s) => s.some((d, i) => d !== solution[i]));
      if (complete && !other) break;
      const open = range(n * n).filter((i) => !given[i] && (!other || other[i] !== solution[i]));
      const i = pick(open, rng);
      given[i] = solution[i];
    }
    // Take away numbers that are not needed.
    for (const i of shuffled(range(n * n).filter((k) => given[k]), rng)) {
      const d = given[i];
      given[i] = 0;
      const { solutions, complete } = countFillomino(n, max, given, budget);
      if (!complete || solutions.length !== 1) given[i] = d;
    }
    return { n, max, given, solution };
  }
}

/** Squares whose area is too big, or has no room left to grow. */
export function fillominoErrors({ n }: Fillomino, v: readonly number[]): Set<number> {
  const bad = new Set<number>();
  v.forEach((d, i) => {
    if (!d || bad.has(i)) return;
    const area = floodFill(i, n, n, (j) => v[j] === d);
    if (area.length > d || floodFill(i, n, n, (j) => v[j] === d || !v[j]).length < d) for (const j of area) bad.add(j);
  });
  return bad;
}
export const fillominoSolved = (p: Fillomino, v: readonly number[]): boolean => v.every((d) => d > 0) && fillominoErrors(p, v).size === 0;
