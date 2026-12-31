import { floodFill, neighbors4, pick, range, shuffled, type Rng } from '../../shared/util';

export interface StarBattle {
  n: number;
  region: number[];
  /** Column of the star in each row. */
  stars: number[];
}

/** Star columns per row that obey every rule; stops after `limit` solutions. */
export function solveStarBattle(n: number, region: readonly number[], limit = 2, rng?: Rng): number[][] {
  const out: number[][] = [];
  const cols: number[] = [];
  const visit = (r: number, usedCols: number, usedRegions: number): void => {
    if (r === n) {
      out.push([...cols]);
      return;
    }
    const order = rng ? shuffled(range(n), rng) : range(n);
    for (const c of order) {
      const g = region[r * n + c];
      if (usedCols & (1 << c) || (g >= 0 && usedRegions & (1 << g))) continue;
      if (r > 0 && Math.abs(cols[r - 1] - c) < 2) continue;
      cols.push(c);
      visit(r + 1, usedCols | (1 << c), g >= 0 ? usedRegions | (1 << g) : usedRegions);
      cols.pop();
      if (out.length >= limit) return;
    }
  };
  visit(0, 0, 0);
  return out;
}

export function generateStarBattle(n: number, rng: Rng = Math.random): StarBattle {
  for (;;) {
    const stars = solveStarBattle(n, range(n * n).map(() => -1), 1, rng)[0];
    const region = range(n * n).map(() => -1);
    stars.forEach((c, r) => (region[r * n + c] = r));
    let open = n * n - n;
    while (open > 0) {
      const i = pick(range(n * n).filter((k) => region[k] < 0 && neighbors4(k, n, n).some((j) => region[j] >= 0)), rng);
      region[i] = region[pick(neighbors4(i, n, n).filter((j) => region[j] >= 0), rng)];
      open--;
    }
    // Break each rival solution by moving one of its stars into a neighbouring region.
    for (let step = 0; step < 300; step++) {
      const rival = solveStarBattle(n, region).find((s) => s.some((c, r) => c !== stars[r]));
      if (!rival) return { n, region, stars };
      const moves = rival.flatMap((c, r) => {
        const i = r * n + c;
        if (c === stars[r]) return [];
        const size = region.filter((g) => g === region[i]).length;
        const rest = neighbors4(i, n, n).find((j) => region[j] === region[i]);
        const keepsShape =
          rest !== undefined && floodFill(rest, n, n, (j) => j !== i && region[j] === region[i]).length === size - 1;
        return keepsShape ? neighbors4(i, n, n).filter((j) => region[j] !== region[i]).map((j) => [i, region[j]]) : [];
      });
      if (!moves.length) break;
      const [i, g] = pick(moves, rng);
      region[i] = g;
    }
  }
}

/** Marks: 0 = empty, 1 = ruled out, 2 = star. */
export function starErrors(p: StarBattle, marks: readonly number[]): Set<number> {
  const stars = range(marks.length).filter((i) => marks[i] === 2);
  const { n } = p;
  return new Set(
    stars.filter((i) =>
      stars.some((j) => {
        if (i === j) return false;
        const dr = Math.abs(Math.floor(i / n) - Math.floor(j / n));
        const dc = Math.abs((i % n) - (j % n));
        return dr === 0 || dc === 0 || (dr < 2 && dc < 2) || p.region[i] === p.region[j];
      }),
    ),
  );
}

export const starSolved = (p: StarBattle, marks: readonly number[]): boolean =>
  marks.filter((m) => m === 2).length === p.n && starErrors(p, marks).size === 0;
