import { solveCounts, type CountRule } from '../../shared/solver';
import { neighbors4, range, shuffled, type Rng } from '../../shared/util';

/** Marks: 0 = open, 1 = bulb, 2 = no bulb here. */
export interface Akari {
  n: number;
  /** Per cell: -2 = open square, -1 = plain wall, 0–4 = wall with its number of adjacent bulbs. */
  cells: number[];
  bulbs: boolean[];
}

/** For each open square, all squares in line with it up to the nearest walls, itself included. */
export function sightLines(n: number, isWall: (i: number) => boolean): number[][] {
  return range(n * n).map((i) => {
    if (isWall(i)) return [];
    const seen = [i];
    for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      for (let r = Math.floor(i / n) + dr, c = (i % n) + dc; r >= 0 && r < n && c >= 0 && c < n; r += dr, c += dc) {
        if (isWall(r * n + c)) break;
        seen.push(r * n + c);
      }
    }
    return seen;
  });
}

function rulesFor(n: number, cells: readonly number[], lines: number[][]): CountRule[] {
  const rules: CountRule[] = [];
  cells.forEach((k, i) => {
    if (k >= 0) rules.push({ cells: neighbors4(i, n, n).filter((j) => cells[j] === -2), lo: k, hi: k });
    if (k !== -2) {
      rules.push({ cells: [i], lo: 0, hi: 0 });
      return;
    }
    rules.push({ cells: lines[i], lo: 1, hi: 2 });
    // One rule per stretch between walls, added at its first square.
    const row = lines[i].filter((j) => Math.floor(j / n) === Math.floor(i / n));
    const col = lines[i].filter((j) => j % n === i % n);
    for (const run of [row, col]) if (run.length > 1 && Math.min(...run) === i) rules.push({ cells: run, lo: 0, hi: 1 });
  });
  return rules;
}

export function solveAkari(n: number, cells: readonly number[], maxNodes = 250) {
  return solveCounts(n * n, rulesFor(n, cells, sightLines(n, (i) => cells[i] !== -2)), { maxNodes });
}
const isUnique = (n: number, cells: readonly number[]) => {
  const { solutions, complete } = solveAkari(n, cells);
  return complete && solutions.length === 1;
};

export function generateAkari(n: number, rng: Rng = Math.random): Akari {
  for (;;) {
    const wall = range(n * n).map(() => false);
    for (const i of shuffled(range(n * n), rng).slice(0, Math.round(n * n * 0.12))) wall[i] = wall[n * n - 1 - i] = true;
    const lines = sightLines(n, (i) => wall[i]);
    const bulbs = range(n * n).map(() => false);
    for (const i of shuffled(range(n * n), rng)) if (!wall[i] && !lines[i].some((j) => bulbs[j])) bulbs[i] = true;
    const cells = range(n * n).map((i) => (wall[i] ? neighbors4(i, n, n).filter((j) => bulbs[j]).length : -2));
    if (!isUnique(n, cells)) continue;
    for (const i of shuffled(range(n * n).filter((j) => wall[j]), rng)) {
      const k = cells[i];
      cells[i] = -1;
      if (!isUnique(n, cells)) cells[i] = k;
    }
    return { n, cells, bulbs };
  }
}

export function akariState(p: Akari, marks: readonly number[]): { lit: Set<number>; bad: Set<number> } {
  const { n, cells } = p;
  const lines = sightLines(n, (i) => cells[i] !== -2);
  const lit = new Set<number>();
  const bad = new Set<number>();
  marks.forEach((m, i) => {
    if (m !== 1) return;
    for (const j of lines[i]) {
      lit.add(j);
      if (j !== i && marks[j] === 1) bad.add(i);
    }
  });
  cells.forEach((k, i) => {
    if (k < 0) return;
    const around = neighbors4(i, n, n).filter((j) => cells[j] === -2);
    const on = around.filter((j) => marks[j] === 1).length;
    if (on > k || around.filter((j) => marks[j] !== 2).length < k) bad.add(i);
  });
  return { lit, bad };
}

export function akariSolved(p: Akari, marks: readonly number[]): boolean {
  const { lit, bad } = akariState(p, marks.map((m) => (m === 1 ? 1 : 2)));
  return bad.size === 0 && p.cells.every((k, i) => k !== -2 || lit.has(i));
}
