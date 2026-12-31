import { solveDigits } from '../../shared/solver';
import { isConnected, latinSquare, neighbors4, pick, range, shuffled, type Rng } from '../../shared/util';

/** Marks: 0 = undecided, 1 = kept (circled), 2 = shaded. */
export interface Hitori {
  n: number;
  digits: number[];
  shaded: boolean[];
}

const sameLine = (n: number, i: number) =>
  range(n * n).filter((j) => j !== i && (j % n === i % n || Math.floor(j / n) === Math.floor(i / n)));

function countSolutions(n: number, digits: readonly number[]): number {
  const rivals = digits.map((d, i) => sameLine(n, i).filter((j) => digits[j] === d));
  const adjacent = digits.map((_, i) => neighbors4(i, n, n));
  const start = rivals.map((r) => (r.length ? 0 : 1));
  const result = solveDigits(
    start,
    (i, v) => {
      let mask = 0;
      if (rivals[i].every((j) => v[j] !== 1)) mask |= 2;
      if (adjacent[i].every((j) => v[j] !== 2) && isConnected(n, n, (j) => j !== i && v[j] !== 2)) mask |= 4;
      return mask;
    },
    { maxNodes: 400 },
  );
  return result.complete ? result.solutions.length : 2;
}

export function generateHitori(n: number, rng: Rng = Math.random): Hitori {
  let puzzle: Hitori | null = null;
  for (let attempt = 0; attempt < 300; attempt++) {
    const shaded = range(n * n).map(() => false);
    let left = Math.round(n * n * 0.24);
    for (const i of shuffled(range(n * n), rng)) {
      if (!left) break;
      if (neighbors4(i, n, n).some((j) => shaded[j])) continue;
      shaded[i] = true;
      if (isConnected(n, n, (j) => !shaded[j])) left--;
      else shaded[i] = false;
    }
    const base = latinSquare(n, rng);
    const digits = base.map((d, i) =>
      shaded[i] ? base[pick(sameLine(n, i).filter((j) => !shaded[j]), rng)] : d,
    );
    puzzle = { n, digits, shaded };
    if (countSolutions(n, digits) === 1) return puzzle;
  }
  return puzzle!;
}

/** Shaded cells that touch or cut the board apart, and circled cells that repeat. */
export function hitoriErrors(p: Hitori, marks: readonly number[]): Set<number> {
  const bad = new Set<number>();
  marks.forEach((m, i) => {
    if (m === 2 && neighbors4(i, p.n, p.n).some((j) => marks[j] === 2)) bad.add(i);
    if (m === 1 && sameLine(p.n, i).some((j) => marks[j] === 1 && p.digits[j] === p.digits[i])) bad.add(i);
  });
  if (!isConnected(p.n, p.n, (i) => marks[i] !== 2)) marks.forEach((m, i) => m === 2 && bad.add(i));
  return bad;
}

export function hitoriSolved(p: Hitori, marks: readonly number[]): boolean {
  const final = marks.map((m) => (m === 2 ? 2 : 1));
  return hitoriErrors(p, final).size === 0;
}
