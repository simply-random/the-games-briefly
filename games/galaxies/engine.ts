import { floodFill, neighbors4, pick, randInt, range, shuffled, type Rng } from '../../shared/util';

export interface Galaxies {
  n: number;
  /** Centre of every galaxy in half squares: [row, column], where the square r, c has its middle at 2r + 1, 2c + 1. */
  dots: [number, number][];
  /** Galaxy of every square. */
  solution: number[];
}

/** The square opposite `i` across a dot, or -1 outside the grid. */
export function mirror(n: number, [dr, dc]: readonly [number, number], i: number): number {
  const r = dr - 1 - Math.floor(i / n);
  const c = dc - 1 - (i % n);
  return r >= 0 && r < n && c >= 0 && c < n ? r * n + c : -1;
}
/** Squares touched by a dot; these always belong to it. */
export function coreOf(n: number, [dr, dc]: readonly [number, number]): number[] {
  const at = (x: number) => (x % 2 ? [(x - 1) / 2] : [x / 2 - 1, x / 2]);
  return at(dr).flatMap((r) => at(dc).map((c) => r * n + c));
}

/** Number of solutions, capped at 2; also 2 when the search exceeds its node budget. */
export function countGalaxies(n: number, dots: readonly [number, number][], maxNodes = 60): number {
  const cells = range(n * n);
  const near = cells.map((i) => neighbors4(i, n, n));
  const mirrors = dots.map((d) => cells.map((i) => mirror(n, d, i)));
  const cores = dots.map((d) => coreOf(n, d));
  let found = 0;
  let nodes = 0;

  /** Removes impossible owners until nothing changes; false on contradiction. */
  const propagate = (v: Uint32Array): boolean => {
    for (let changed = true; changed; ) {
      changed = false;
      for (let g = 0; g < dots.length; g++) {
        const bit = 2 ** g;
        const has = (i: number) => (v[i] & bit) !== 0;
        // Only what the core can reach through possible squares may belong to it.
        const reach = new Uint8Array(n * n);
        const queue = cores[g].filter((i) => has(i) && has(mirrors[g][i]));
        if (queue.length < cores[g].length) return false;
        queue.forEach((i) => (reach[i] = 1));
        for (const i of queue) {
          for (const j of near[i]) {
            if (reach[j] || !has(j) || mirrors[g][j] < 0 || !has(mirrors[g][j])) continue;
            reach[j] = 1;
            queue.push(j);
          }
        }
        for (const i of cells) {
          if (has(i) && !reach[i]) {
            v[i] = (v[i] & ~bit) >>> 0;
            if (!v[i]) return false;
            changed = true;
          }
        }
        for (const i of queue) {
          if (v[i] !== bit) continue;
          const j = mirrors[g][i];
          if (v[j] !== bit) {
            v[j] = bit;
            changed = true;
          }
        }
      }
    }
    return true;
  };
  const visit = (v: Uint32Array): void => {
    if (++nodes > maxNodes) {
      found = 2;
      return;
    }
    if (!propagate(v)) return;
    let best = -1;
    let bestCount = 99;
    for (const i of cells) {
      let count = 0;
      for (let m = v[i]; m; m = (m & (m - 1)) >>> 0) count++;
      if (count > 1 && count < bestCount) [best, bestCount] = [i, count];
    }
    if (best < 0) {
      found++;
      return;
    }
    for (let g = 0; g < dots.length; g++) {
      const bit = 2 ** g;
      if (!(v[best] & bit)) continue;
      const next = v.slice();
      next[best] = bit;
      visit(next);
      if (found > 1) return;
    }
  };
  const start = new Uint32Array(n * n).fill(2 ** dots.length - 1);
  cores.forEach((core, g) => core.forEach((i) => (start[i] = 2 ** g)));
  visit(start);
  return Math.min(found, 2);
}

/** Fills the grid with connected, point-symmetric areas. */
function carve(n: number, rng: Rng): Pick<Galaxies, 'dots' | 'solution'> | null {
  const owner = range(n * n).map(() => -1);
  const dots: [number, number][] = [];
  const grow = (dot: [number, number], size: number) => {
    const core = coreOf(n, dot);
    if (core.some((i) => owner[i] >= 0)) return false;
    const g = dots.length;
    const mine = [...core];
    mine.forEach((i) => (owner[i] = g));
    while (mine.length < size) {
      const open = mine.flatMap((i) => neighbors4(i, n, n)).filter((i) => {
        const j = mirror(n, dot, i);
        return owner[i] < 0 && j >= 0 && owner[j] < 0;
      });
      if (!open.length) break;
      const i = pick(open, rng);
      for (const k of new Set([i, mirror(n, dot, i)])) {
        owner[k] = g;
        mine.push(k);
      }
    }
    dots.push(dot);
    return true;
  };
  const spots = shuffled(range((2 * n - 1) ** 2), rng).map((k): [number, number] => [Math.floor(k / (2 * n - 1)) + 1, (k % (2 * n - 1)) + 1]);
  for (const dot of spots.slice(0, n * 2)) grow(dot, 4 + randInt(n + 3, rng));
  // Fill the gaps with the largest areas that still fit.
  for (let size = 6; size > 0; size--) {
    for (const dot of spots) {
      if (coreOf(n, dot).some((i) => owner[i] >= 0)) continue;
      const before = [...owner];
      grow(dot, size + 3);
      if (owner.filter((g) => g === dots.length - 1).length >= size) continue;
      dots.pop();
      before.forEach((g, i) => (owner[i] = g));
    }
  }
  const singles = dots.filter((_, g) => owner.filter((o) => o === g).length === 1).length;
  return dots.length <= 31 && singles <= n / 2 ? { dots, solution: owner } : null;
}

export function generateGalaxies(n: number, rng: Rng = Math.random): Galaxies {
  for (;;) {
    const made = carve(n, rng);
    if (made && countGalaxies(n, made.dots) === 1) return { n, ...made };
  }
}

/** Owner per square, -1 = none. */
export function startGalaxies({ n, dots }: Galaxies): number[] {
  const s = range(n * n).map(() => -1);
  dots.forEach((d, g) => coreOf(n, d).forEach((i) => (s[i] = g)));
  return s;
}
/** Gives a square and its opposite to galaxy `g`, or frees both when `g` is -1; null when that is impossible. */
export function paintGalaxy({ n, dots }: Galaxies, s: readonly number[], i: number, g: number): number[] | null {
  const core = new Set(dots.flatMap((d) => coreOf(n, d)));
  const pair = g < 0 ? [i] : [i, mirror(n, dots[g], i)];
  if (pair.some((k) => k < 0 || core.has(k))) return null;
  const next = [...s];
  for (const k of pair) {
    const old = next[k];
    if (old < 0) continue;
    next[k] = -1;
    next[mirror(n, dots[old], k)] = -1;
  }
  if (g >= 0) for (const k of pair) next[k] = g;
  return next;
}
/** Squares that can no longer be joined to their dot. */
export function galaxyErrors({ n, dots }: Galaxies, s: readonly number[]): Set<number> {
  const joined = new Set(dots.flatMap((d, g) => floodFill(coreOf(n, d)[0], n, n, (i) => s[i] === g || s[i] < 0).filter((i) => s[i] === g)));
  return new Set(range(n * n).filter((i) => s[i] >= 0 && !joined.has(i)));
}
export function galaxiesSolved({ n, dots }: Galaxies, s: readonly number[]): boolean {
  return (
    !s.includes(-1) &&
    dots.every((d, g) => {
      const mine = range(n * n).filter((i) => s[i] === g);
      return floodFill(coreOf(n, d)[0], n, n, (i) => s[i] === g).length === mine.length && mine.every((i) => s[mirror(n, d, i)] === g);
    })
  );
}
