import { solveDigits } from '../../shared/solver';
import { isConnected, neighbors4, pick, range, shuffled, type Rng } from '../../shared/util';

export interface Jigsaw {
  n: number;
  /** Region of every square. */
  region: number[];
  given: number[];
  solution: number[];
}

const BOXES: Record<number, [number, number]> = { 6: [2, 3], 7: [1, 7], 9: [3, 3] };

/** Connected regions of `n` squares each, made by trading squares between neighbouring boxes. */
export function makeRegions(n: number, rng: Rng): number[] {
  const [h, w] = BOXES[n];
  const region = range(n * n).map((i) => Math.floor(Math.floor(i / n) / h) * (n / w) + Math.floor((i % n) / w));
  const whole = (k: number) => isConnected(n, n, (i) => region[i] === k);
  const edge = (from: number, to: number, except = -1) =>
    range(n * n).filter((i) => i !== except && region[i] === from && neighbors4(i, n, n).some((j) => region[j] === to));
  for (let k = 0; k < n * n * 6; k++) {
    const i = Math.floor(rng() * n * n);
    const a = region[i];
    const near = neighbors4(i, n, n).filter((j) => region[j] !== a);
    if (!near.length) continue;
    const b = region[pick(near, rng)];
    region[i] = b;
    const back = edge(b, a, i);
    const j = back.length ? pick(back, rng) : -1;
    if (j >= 0) region[j] = a;
    if (j >= 0 && whole(a) && whole(b)) continue;
    if (j >= 0) region[j] = b;
    region[i] = a;
  }
  return region;
}

/** For every square, the others in its row, column or region. */
export function peersOf(n: number, region: readonly number[]): number[][] {
  return range(n * n).map((i) =>
    range(n * n).filter((j) => i !== j && (i % n === j % n || Math.floor(i / n) === Math.floor(j / n) || region[i] === region[j])),
  );
}
export const jigsawCandidates = (n: number, region: readonly number[]) => {
  const peers = peersOf(n, region);
  const all = (2 << n) - 2;
  return (i: number, v: readonly number[]): number => {
    let mask = all;
    for (const j of peers[i]) mask &= ~(1 << v[j]);
    return mask;
  };
};

export function generateJigsaw(n: number, rng: Rng = Math.random): Jigsaw {
  for (;;) {
    const region = makeRegions(n, rng);
    const candidates = jigsawCandidates(n, region);
    const start = range(n * n).map(() => 0);
    shuffled(range(n), rng).forEach((d, i) => (start[i] = d + 1));
    const solution = solveDigits(start, candidates, { limit: 1, maxNodes: 3000, rng }).solutions[0];
    if (!solution) continue;
    const given = [...solution];
    let left = n * n;
    for (const i of shuffled(range(n * n), rng)) {
      if (left <= n * n * 0.34) break;
      given[i] = 0;
      const { solutions, complete } = solveDigits(given, candidates, { maxNodes: 400 });
      if (complete && solutions.length === 1) left--;
      else given[i] = solution[i];
    }
    return { n, region, given, solution };
  }
}

export function jigsawErrors({ n, region }: Jigsaw, v: readonly number[]): Set<number> {
  const peers = peersOf(n, region);
  return new Set(range(n * n).filter((i) => v[i] && peers[i].some((j) => v[j] === v[i])));
}
export const jigsawSolved = (p: Jigsaw, v: readonly number[]): boolean => v.every(Boolean) && jigsawErrors(p, v).size === 0;

/** One of a few tints per region, so that neighbouring regions differ. */
export function regionTints(n: number, region: readonly number[]): number[] {
  const near = range(n).map((k) => new Set(range(n * n).filter((i) => region[i] === k).flatMap((i) => neighbors4(i, n, n).map((j) => region[j]))));
  const tint = range(n).map(() => -1);
  const fill = (k: number): boolean => {
    if (k === n) return true;
    for (let c = 0; c < 4; c++) {
      if ([...near[k]].some((o) => o !== k && tint[o] === c)) continue;
      tint[k] = c;
      if (fill(k + 1)) return true;
    }
    tint[k] = -1;
    return false;
  };
  fill(0);
  return tint;
}
