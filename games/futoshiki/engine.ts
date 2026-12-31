import { revealUntilUnique } from '../../shared/solver';
import { latinSquare, range, shuffled, type Rng } from '../../shared/util';

/** `lo` must hold a smaller digit than its neighbour `hi`. */
export interface Inequality {
  lo: number;
  hi: number;
}
export interface Futoshiki {
  n: number;
  given: number[];
  solution: number[];
  signs: Inequality[];
}

export function futoshikiCandidates(n: number, signs: readonly Inequality[]) {
  const less = range(n * n).map((i) => signs.filter((s) => s.lo === i).map((s) => s.hi));
  const more = range(n * n).map((i) => signs.filter((s) => s.hi === i).map((s) => s.lo));
  return (i: number, v: number[]): number => {
    let mask = ((1 << n) - 1) << 1;
    const r = Math.floor(i / n);
    const c = i % n;
    for (let k = 0; k < n; k++) mask &= ~((1 << v[r * n + k]) | (1 << v[k * n + c]));
    for (const j of less[i]) mask &= (1 << (v[j] || n)) - 1;
    for (const j of more[i]) mask &= ~((1 << ((v[j] || 1) + 1)) - 1);
    return mask;
  };
}

export function generateFutoshiki(n: number, rng: Rng = Math.random): Futoshiki {
  const solution = latinSquare(n, rng);
  const pairs = range(n * n).flatMap((i) => [
    ...(i % n < n - 1 ? [[i, i + 1]] : []),
    ...(i + n < n * n ? [[i, i + n]] : []),
  ]);
  const signs = shuffled(pairs, rng)
    .slice(0, Math.round(pairs.length * 0.42))
    .map(([a, b]) => (solution[a] < solution[b] ? { lo: a, hi: b } : { lo: b, hi: a }));
  const given = revealUntilUnique(solution, solution.map(() => 0), futoshikiCandidates(n, signs), rng);
  return { n, given, solution, signs };
}

export function futoshikiErrors(p: Futoshiki, v: readonly number[]): Set<number> {
  const bad = new Set<number>();
  const { n } = p;
  v.forEach((d, i) => {
    if (!d) return;
    v.forEach((e, j) => {
      if (j !== i && e === d && (j % n === i % n || Math.floor(j / n) === Math.floor(i / n))) bad.add(i);
    });
  });
  for (const { lo, hi } of p.signs) {
    if (v[lo] && v[hi] && v[lo] >= v[hi]) {
      bad.add(lo);
      bad.add(hi);
    }
  }
  return bad;
}

export const futoshikiSolved = (p: Futoshiki, v: readonly number[]): boolean =>
  v.every(Boolean) && futoshikiErrors(p, v).size === 0;
