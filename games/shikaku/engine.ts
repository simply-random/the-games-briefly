import { pick, range, type Rng } from '../../shared/util';

/** Top row, left column, bottom row and right column, all inclusive. */
export type Rect = readonly [number, number, number, number];
export interface Shikaku {
  n: number;
  /** Size of the rectangle around each numbered square; 0 = no number. */
  clues: number[];
  solution: Rect[];
}

export const areaOf = ([t, l, b, r]: Rect): number => (b - t + 1) * (r - l + 1);
export const overlap = (a: Rect, b: Rect): boolean => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
export const cellsOf = (n: number, [t, l, b, r]: Rect): number[] =>
  range(b - t + 1).flatMap((y) => range(r - l + 1).map((x) => (t + y) * n + l + x));
/** Rectangle with two squares as opposite corners. */
export const spanned = (n: number, a: number, b: number): Rect => {
  const [ra, rb, ca, cb] = [Math.floor(a / n), Math.floor(b / n), a % n, b % n];
  return [Math.min(ra, rb), Math.min(ca, cb), Math.max(ra, rb), Math.max(ca, cb)];
};
const key = (r: Rect) => r.join();

/** Cuts the board into random rectangles of 2 to `max` squares. */
function partition(rect: Rect, max: number, rng: Rng): Rect[] {
  const [t, l, b, r] = rect;
  const area = areaOf(rect);
  if (area <= max && (area < 6 || rng() < 0.55)) return [rect];
  const cuts: [Rect, Rect][] = [];
  for (let y = t; y < b; y++) cuts.push([[t, l, y, r], [y + 1, l, b, r]]);
  for (let x = l; x < r; x++) cuts.push([[t, l, b, x], [t, x + 1, b, r]]);
  // Pieces of two squares give themselves away, so they are kept rare.
  const least = rng() < 0.85 && area > 5 ? 3 : 2;
  const fine = cuts.filter((c) => c.every((part) => areaOf(part) >= least));
  return fine.length ? pick(fine, rng).flatMap((part) => partition(part, max, rng)) : [rect];
}

/** Up to `limit` ways to cut the board; the first free square is always the top left corner of a rectangle. */
export function solveShikaku(n: number, clues: readonly number[], limit = 2, maxNodes = 20000): Rect[][] | null {
  const used = new Uint8Array(n * n);
  const found: Rect[][] = [];
  const parts: Rect[] = [];
  let nodes = 0;
  const visit = (from: number): boolean => {
    if (++nodes > maxNodes) return false;
    let at = from;
    while (at < n * n && used[at]) at++;
    if (at === n * n) {
      found.push([...parts]);
      return true;
    }
    const [t, l] = [Math.floor(at / n), at % n];
    let widest = n;
    for (let b = t; b < n; b++) {
      for (let r = l; r < widest; r++) {
        if (used[b * n + r]) {
          widest = r;
          break;
        }
        const rect: Rect = [t, l, b, r];
        const area = areaOf(rect);
        const cells = cellsOf(n, rect);
        const inside = cells.filter((i) => clues[i]);
        if (inside.length > 1) break;
        if (inside.length !== 1 || clues[inside[0]] !== area) continue;
        for (const i of cells) used[i] = 1;
        parts.push(rect);
        const ok = visit(at + 1);
        parts.pop();
        for (const i of cells) used[i] = 0;
        if (!ok) return false;
        if (found.length >= limit) return true;
      }
    }
    return true;
  };
  return visit(0) ? found : null;
}

export function generateShikaku(n: number, rng: Rng = Math.random): Shikaku {
  for (;;) {
    const solution = partition([0, 0, n - 1, n - 1], n < 7 ? 6 : 10, rng);
    const spots = solution.map((r) => pick(cellsOf(n, r), rng));
    // Move the numbers of ambiguous rectangles until only one way is left.
    for (let attempt = 0; attempt < 40; attempt++) {
      const clues = range(n * n).map(() => 0);
      solution.forEach((r, k) => (clues[spots[k]] = areaOf(r)));
      const found = solveShikaku(n, clues);
      if (!found) break;
      if (found.length === 1) return { n, clues, solution };
      const both = found.map((way) => new Set(way.map(key)));
      solution.forEach((r, k) => {
        if (!both.every((way) => way.has(key(r)))) spots[k] = pick(cellsOf(n, r), rng);
      });
    }
  }
}

/** Adds a rectangle in place of all those it overlaps. */
export const addRect = (rects: readonly Rect[], rect: Rect): Rect[] => [...rects.filter((x) => !overlap(x, rect)), rect];

/** Whether a rectangle holds exactly one number that equals its size. */
export function fits(p: Shikaku, rect: Rect): boolean {
  const inside = cellsOf(p.n, rect).filter((i) => p.clues[i]);
  return inside.length === 1 && p.clues[inside[0]] === areaOf(rect);
}

export const shikakuSolved = (p: Shikaku, rects: readonly Rect[]): boolean =>
  rects.reduce((total, r) => total + areaOf(r), 0) === p.n * p.n &&
  rects.every((r, k) => fits(p, r) && rects.every((other, j) => j <= k || !overlap(r, other)));
