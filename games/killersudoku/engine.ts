import { revealUntilUnique, solveDigits, sumCandidates } from '../../shared/solver';
import { neighbors4, pick, randInt, range, shuffled, type Rng } from '../../shared/util';

export interface Cage {
  cells: number[];
  sum: number;
}
export interface KillerSudoku {
  given: number[];
  solution: number[];
  cages: Cage[];
  cageOf: number[];
}

const PEERS: number[][] = range(81).map((i) =>
  range(81).filter((j) => {
    if (i === j) return false;
    const [r, c, s, d] = [Math.floor(i / 9), i % 9, Math.floor(j / 9), j % 9];
    return r === s || c === d || (Math.floor(r / 3) === Math.floor(s / 3) && Math.floor(c / 3) === Math.floor(d / 3));
  }),
);

const sudokuCandidates = (i: number, v: readonly number[]): number => {
  let mask = 0x3fe;
  for (const j of PEERS[i]) mask &= ~(1 << v[j]);
  return mask;
};

export const killerCandidates = (cages: readonly Cage[], cageOf: readonly number[]) => (i: number, v: number[]) => {
  const cage = cages[cageOf[i]];
  return sudokuCandidates(i, v) & sumCandidates(cage.cells, cage.sum, v);
};

/** `level` 1–3: harder levels use larger cages and fewer starting digits. */
export function generateKiller(level: number, rng: Rng = Math.random): KillerSudoku {
  const seed = range(81).map(() => 0);
  shuffled(range(9), rng).forEach((d, i) => (seed[i] = d + 1));
  const solution = solveDigits(seed, sudokuCandidates, { limit: 1, maxNodes: 1e6, rng }).solutions[0];

  const maxCage = level + 2;
  const cageOf = range(81).map(() => -1);
  const cages: Cage[] = [];
  for (const start of shuffled(range(81), rng)) {
    if (cageOf[start] >= 0) continue;
    const cells = [start];
    const target = 2 + randInt(maxCage - 1, rng);
    cageOf[start] = cages.length;
    while (cells.length < target) {
      const options = cells
        .flatMap((c) => neighbors4(c, 9, 9))
        .filter((c) => cageOf[c] < 0 && cells.every((x) => solution[x] !== solution[c]));
      if (!options.length) break;
      const next = pick(options, rng);
      cageOf[next] = cages.length;
      cells.push(next);
    }
    cells.sort((a, b) => a - b);
    cages.push({ cells, sum: cells.reduce((a, c) => a + solution[c], 0) });
  }

  const start = range(81).map(() => 0);
  shuffled(range(81), rng)
    .slice(0, [20, 8, 0][level - 1])
    .forEach((i) => (start[i] = solution[i]));
  const given = revealUntilUnique(solution, start, killerCandidates(cages, cageOf), rng, 1500);
  return { given, solution, cages, cageOf };
}

export function killerErrors(p: KillerSudoku, v: readonly number[]): Set<number> {
  const bad = new Set<number>();
  v.forEach((d, i) => {
    if (d && PEERS[i].some((j) => v[j] === d)) bad.add(i);
  });
  for (const { cells, sum } of p.cages) {
    const digits = cells.map((c) => v[c]).filter(Boolean);
    const total = digits.reduce((a, b) => a + b, 0);
    const full = digits.length === cells.length;
    if (new Set(digits).size < digits.length || total > sum || (full && total !== sum)) {
      cells.filter((c) => v[c]).forEach((c) => bad.add(c));
    }
  }
  return bad;
}

export const killerSolved = (p: KillerSudoku, v: readonly number[]): boolean =>
  v.every(Boolean) && killerErrors(p, v).size === 0;
