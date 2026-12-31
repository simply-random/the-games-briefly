import { revealUntilUnique, solveDigits, sumCandidates } from '../../shared/solver';
import { isConnected, range, shuffled, type Rng } from '../../shared/util';

export interface Run {
  cells: number[];
  sum: number;
  /** Black cell that shows the clue. */
  clue: number;
  across: boolean;
}
export interface Kakuro {
  n: number;
  white: boolean[];
  runs: Run[];
  given: number[];
  /** Digits for white cells, 0 for black cells. */
  solution: number[];
}

function findRuns(n: number, white: readonly boolean[]): Run[] {
  const runs: Run[] = [];
  for (const across of [true, false]) {
    for (let a = 1; a < n; a++) {
      let cells: number[] = [];
      for (let b = 1; b <= n; b++) {
        const i = across ? a * n + b : b * n + a;
        if (b < n && white[i]) cells.push(i);
        else {
          if (cells.length) runs.push({ cells, sum: 0, across, clue: cells[0] - (across ? 1 : n) });
          cells = [];
        }
      }
    }
  }
  return runs;
}

/** `n` counts the clue row and column, so the playing area is (n − 1) × (n − 1). */
function makeLayout(n: number, rng: Rng): boolean[] {
  let white = range(n * n).map((i) => i >= n && i % n > 0);
  const m = n - 1;
  const target = Math.round(m * m * 0.68);
  for (const i of shuffled(range(n * n).filter((k) => white[k]), rng)) {
    if (white.filter(Boolean).length <= target) break;
    const twin = (n - Math.floor(i / n)) * n + (n - (i % n));
    const next = white.map((w, k) => w && k !== i && k !== twin);
    if (findRuns(n, next).every((r) => r.cells.length > 1) && isConnected(n, n, (k) => next[k])) white = next;
  }
  return white;
}

export function generateKakuro(n: number, rng: Rng = Math.random): Kakuro {
  let best: Kakuro | null = null;
  let bestGivens = Infinity;
  for (let attempt = 0; attempt < 6 && bestGivens > 2; attempt++) {
    const white = makeLayout(n, rng);
    const runs = findRuns(n, white);
    const runsOf = white.map((_, i) => runs.filter((r) => r.cells.includes(i)));
    // Black cells hold -1 while solving so the solver skips them.
    const blank = white.map((w) => (w ? 0 : -1));
    const filled = solveDigits(
      blank,
      (i, v) => {
        let mask = 0x3fe;
        for (const r of runsOf[i]) for (const c of r.cells) if (v[c] > 0) mask &= ~(1 << v[c]);
        return mask;
      },
      { limit: 1, maxNodes: 20000, rng },
    ).solutions[0];
    if (!filled) continue;
    for (const r of runs) r.sum = r.cells.reduce((a, c) => a + filled[c], 0);
    const candidates = (i: number, v: number[]) =>
      runsOf[i].reduce((mask, r) => mask & sumCandidates(r.cells, r.sum, v), 0x3fe);
    const given = revealUntilUnique(filled, blank, candidates, rng, 2500).map((d) => Math.max(0, d));
    const givens = given.filter(Boolean).length;
    if (givens < bestGivens) {
      bestGivens = givens;
      best = { n, white, runs, given, solution: filled.map((d) => Math.max(0, d)) };
    }
  }
  return best ?? generateKakuro(n, rng);
}

export function kakuroErrors(p: Kakuro, v: readonly number[]): Set<number> {
  const bad = new Set<number>();
  for (const { cells, sum } of p.runs) {
    const digits = cells.map((c) => v[c]).filter(Boolean);
    const total = digits.reduce((a, b) => a + b, 0);
    if (new Set(digits).size < digits.length || total > sum || (digits.length === cells.length && total !== sum)) {
      cells.filter((c) => v[c]).forEach((c) => bad.add(c));
    }
  }
  return bad;
}

export const kakuroSolved = (p: Kakuro, v: readonly number[]): boolean =>
  p.white.every((w, i) => !w || v[i] > 0) && kakuroErrors(p, v).size === 0;
