import { solveDigits } from '../../shared/solver';
import { range, shuffled, type Rng } from '../../shared/util';

/** Cells hold 0 = empty, 1 = the digit "0", 2 = the digit "1". */
export interface Binairo {
  n: number;
  given: number[];
  solution: number[];
}

const lineCells = (n: number, k: number, row: boolean) => range(n).map((j) => (row ? k * n + j : j * n + k));

export function binairoCandidates(n: number) {
  const rows = range(n).map((k) => lineCells(n, k, true));
  const cols = range(n).map((k) => lineCells(n, k, false));
  const fits = (lines: number[][], k: number, pos: number, d: number, v: number[]): boolean => {
    const at = (j: number) => (j === pos ? d : j < 0 || j >= n ? 0 : v[lines[k][j]]);
    for (let j = pos - 2; j <= pos; j++) if (at(j) === d && at(j + 1) === d && at(j + 2) === d) return false;
    let same = 0;
    let open = 0;
    for (let j = 0; j < n; j++) {
      if (at(j) === d) same++;
      else if (at(j) === 0) open++;
    }
    if (same > n / 2) return false;
    if (open > 0) return true;
    return lines.every((line, o) => o === k || line.some((c, j) => v[c] !== at(j)));
  };
  return (i: number, v: number[]): number => {
    const r = Math.floor(i / n);
    const c = i % n;
    let mask = 0;
    for (const d of [1, 2]) if (fits(rows, r, c, d, v) && fits(cols, c, r, d, v)) mask |= 1 << d;
    return mask;
  };
}

export function generateBinairo(n: number, rng: Rng = Math.random): Binairo {
  const candidates = binairoCandidates(n);
  let solution: number[] | undefined;
  while (!solution) {
    solution = solveDigits(range(n * n).map(() => 0), candidates, { limit: 1, maxNodes: 3000, rng }).solutions[0];
  }
  const given = [...solution];
  for (const i of shuffled(range(n * n), rng)) {
    const d = given[i];
    given[i] = 0;
    const r = solveDigits(given, candidates, { maxNodes: 600 });
    if (!r.complete || r.solutions.length !== 1) given[i] = d;
  }
  return { n, given, solution };
}

export function binairoErrors(n: number, v: readonly number[]): Set<number> {
  const bad = new Set<number>();
  for (const row of [true, false]) {
    const lines = range(n).map((k) => lineCells(n, k, row));
    lines.forEach((line, k) => {
      for (let j = 0; j + 2 < n; j++) {
        const trio = line.slice(j, j + 3);
        if (v[trio[0]] && trio.every((c) => v[c] === v[trio[0]])) trio.forEach((c) => bad.add(c));
      }
      for (const d of [1, 2]) {
        const same = line.filter((c) => v[c] === d);
        if (same.length > n / 2) same.forEach((c) => bad.add(c));
      }
      if (line.every((c) => v[c])) {
        for (const other of lines.slice(k + 1)) {
          if (other.every((c, j) => v[c] === v[line[j]])) [...line, ...other].forEach((c) => bad.add(c));
        }
      }
    });
  }
  return bad;
}

export const binairoSolved = (n: number, v: readonly number[]): boolean =>
  v.every(Boolean) && binairoErrors(n, v).size === 0;
