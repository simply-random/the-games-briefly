import { pick, range, shuffled, type Rng } from './util';

/** Bitmask of the digits still allowed in cell `i` (bit d = digit d) given the current values (0 = empty). */
export type Candidates = (i: number, v: number[]) => number;

export interface SolveResult {
  solutions: number[][];
  /** False when the node budget ran out before the search finished. */
  complete: boolean;
}

/** Backtracking search that always branches on the most constrained empty cell. */
export function solveDigits(
  start: readonly number[],
  candidates: Candidates,
  { limit = 2, maxNodes = 4000, rng }: { limit?: number; maxNodes?: number; rng?: Rng } = {},
): SolveResult {
  const v = [...start];
  const solutions: number[][] = [];
  let nodes = 0;
  let complete = true;

  const visit = (): void => {
    if (++nodes > maxNodes) {
      complete = false;
      return;
    }
    let best = -1;
    let bestMask = 0;
    let bestCount = 99;
    for (let i = 0; i < v.length; i++) {
      if (v[i] !== 0) continue;
      const mask = candidates(i, v);
      let count = 0;
      for (let m = mask; m; m &= m - 1) count++;
      if (count === 0) return;
      if (count < bestCount) {
        best = i;
        bestMask = mask;
        bestCount = count;
        if (count === 1) break;
      }
    }
    if (best < 0) {
      solutions.push([...v]);
      return;
    }
    let digits = range(10).filter((d) => bestMask & (1 << d));
    if (rng) digits = shuffled(digits, rng);
    for (const d of digits) {
      v[best] = d;
      visit();
      v[best] = 0;
      if (solutions.length >= limit || !complete) return;
    }
  };
  visit();
  return { solutions, complete };
}

/** Reveals digits of `solution` until it is the only way to complete the puzzle. */
export function revealUntilUnique(
  solution: readonly number[],
  start: readonly number[],
  candidates: Candidates,
  rng: Rng,
  maxNodes?: number,
): number[] {
  const given = [...start];
  for (;;) {
    const { solutions, complete } = solveDigits(given, candidates, { maxNodes });
    const other = solutions.find((s) => s.some((d, i) => d !== solution[i]));
    if (!other && complete) return given;
    const open = range(given.length).filter((i) => given[i] === 0 && (!other || other[i] !== solution[i]));
    const i = pick(open, rng);
    given[i] = solution[i];
  }
}

/** SUM_MASKS[len][sum]: every set of `len` distinct digits 1–9 with that sum, as bitmasks. */
const SUM_MASKS: number[][][] = range(10).map(() => range(46).map(() => []));
for (let bits = 0; bits < 512; bits++) {
  const digits = range(9).filter((d) => bits & (1 << d));
  SUM_MASKS[digits.length][digits.reduce((a, d) => a + d + 1, 0)].push(bits << 1);
}

/** Digits that can still join a group of distinct digits with a required sum. */
export function sumCandidates(cells: readonly number[], total: number, v: readonly number[]): number {
  let used = 0;
  for (const c of cells) if (v[c]) used |= 1 << v[c];
  let allowed = 0;
  for (const m of SUM_MASKS[cells.length][total] ?? []) if ((m & used) === used) allowed |= m;
  return allowed & ~used;
}

/** Between `lo` and `hi` of these cells are marked. */
export interface CountRule {
  cells: readonly number[];
  lo: number;
  hi: number;
}

/** Finds up to `limit` ways to mark cells so that every rule holds; true = marked. */
export function solveCounts(
  size: number,
  rules: readonly CountRule[],
  {
    limit = 2,
    maxNodes = 400,
    accept,
    possible,
  }: {
    limit?: number;
    maxNodes?: number;
    accept?: (marked: boolean[]) => boolean;
    /** Early check of a partial answer: 1 = marked, 0 = not marked, -1 = open. */
    possible?: (v: Int8Array) => boolean;
  } = {},
): { solutions: boolean[][]; complete: boolean } {
  const rulesOf: number[][] = range(size).map(() => []);
  rules.forEach((r, k) => r.cells.forEach((c) => rulesOf[c].push(k)));
  const solutions: boolean[][] = [];
  let nodes = 0;
  let complete = true;

  /** Applies forced cells; false on contradiction. */
  const propagate = (v: Int8Array, todo: Set<number>): boolean => {
    for (const k of todo) {
      todo.delete(k);
      const { cells, lo, hi } = rules[k];
      let on = 0;
      let open = 0;
      for (const c of cells) {
        if (v[c] === 1) on++;
        else if (v[c] < 0) open++;
      }
      if (on > hi || on + open < lo) return false;
      if (!open || (on < hi && on + open > lo)) continue;
      const value = on === hi ? 0 : 1;
      for (const c of cells) {
        if (v[c] >= 0) continue;
        v[c] = value;
        for (const other of rulesOf[c]) todo.add(other);
      }
    }
    return true;
  };
  const visit = (v: Int8Array, todo: Set<number>): void => {
    if (++nodes > maxNodes) {
      complete = false;
      return;
    }
    if (!propagate(v, todo) || (possible && !possible(v))) return;
    let best = -1;
    let bestOpen = Infinity;
    for (const { cells, lo } of rules) {
      let on = 0;
      let open = 0;
      let first = -1;
      for (const c of cells) {
        if (v[c] === 1) on++;
        else if (v[c] < 0) {
          open++;
          first = c;
        }
      }
      if (on < lo && open < bestOpen) [best, bestOpen] = [first, open];
    }
    if (best < 0) best = v.indexOf(-1);
    if (best < 0) {
      const marked = Array.from(v, (x) => x === 1);
      if (!accept || accept(marked)) solutions.push(marked);
      return;
    }
    for (const value of [1, 0]) {
      const next = v.slice();
      next[best] = value;
      visit(next, new Set(rulesOf[best]));
      if (solutions.length >= limit || !complete) return;
    }
  };
  visit(new Int8Array(size).fill(-1), new Set(range(rules.length)));
  return { solutions, complete };
}
