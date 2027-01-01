import { revealUntilUnique } from '../../shared/solver';
import { latinSquare, range, shuffled, type Rng } from '../../shared/util';

/** The board sits inside a frame of clue squares, so grids are (n + 2) × (n + 2). */
export interface Skyscrapers {
  n: number;
  /** Clue per frame square, 0 when blank; also 0 on the board itself. */
  clues: number[];
  given: number[];
  solution: number[];
}

/** How many buildings can be seen from the start of a line. */
export function visible(line: readonly number[]): number {
  let top = 0;
  let count = 0;
  for (const h of line) {
    if (h > top) {
      top = h;
      count++;
    }
  }
  return count;
}

const permutations = (items: number[]): number[][] =>
  items.length < 2 ? [items] : items.flatMap((x, i) => permutations(items.filter((_, k) => k !== i)).map((p) => [x, ...p]));

export const isFrame = (n: number, i: number): boolean =>
  i < n + 2 || i >= (n + 2) * (n + 1) || i % (n + 2) === 0 || i % (n + 2) === n + 1;

/** Each row and column with its squares and the frame squares at both ends. */
function linesOf(n: number): { cells: number[]; from: number; to: number }[] {
  const w = n + 2;
  return range(n).flatMap((k) => [
    { cells: range(n).map((c) => (k + 1) * w + c + 1), from: (k + 1) * w, to: (k + 1) * w + n + 1 },
    { cells: range(n).map((r) => (r + 1) * w + k + 1), from: k + 1, to: w * (n + 1) + k + 1 },
  ]);
}

export function skyCandidates(n: number, clues: readonly number[]) {
  const all = permutations(range(n).map((k) => k + 1)).map((p) => ({ p, a: visible(p), b: visible([...p].reverse()) }));
  const lines = linesOf(n).map(({ cells, from, to }) => ({
    cells,
    fits: all.filter((x) => (!clues[from] || x.a === clues[from]) && (!clues[to] || x.b === clues[to])).map((x) => x.p),
  }));
  const linesAt = range((n + 2) ** 2).map((i) => lines.filter((l) => l.cells.includes(i)).map((l) => ({ ...l, at: l.cells.indexOf(i) })));
  return (i: number, v: number[]): number => {
    let mask = -1;
    for (const { cells, fits, at } of linesAt[i]) {
      let allowed = 0;
      for (const p of fits) {
        if (allowed & (1 << p[at])) continue;
        let ok = true;
        for (let k = 0; k < n && ok; k++) ok = !v[cells[k]] || v[cells[k]] === p[k];
        if (ok) allowed |= 1 << p[at];
      }
      mask &= allowed;
    }
    return mask;
  };
}

/** Values for the solver: frame squares count as filled. */
export const framed = (n: number, v: readonly number[]): number[] => v.map((d, i) => (isFrame(n, i) ? -1 : d));

export function generateSkyscrapers(n: number, rng: Rng = Math.random): Skyscrapers {
  const w = n + 2;
  const square = latinSquare(n, rng);
  const solution = range(w * w).map((i) => (isFrame(n, i) ? 0 : square[(Math.floor(i / w) - 1) * n + (i % w) - 1]));
  const clues = range(w * w).map(() => 0);
  for (const { cells, from, to } of linesOf(n)) {
    const line = cells.map((i) => solution[i]);
    clues[from] = visible(line);
    clues[to] = visible(line.reverse());
  }
  const shown = range(w * w).filter((i) => clues[i]);
  for (const i of shuffled(shown, rng).slice(0, Math.round(n * 0.7))) clues[i] = 0;
  const given = revealUntilUnique(framed(n, solution), framed(n, solution.map(() => 0)), skyCandidates(n, clues), rng);
  return { n, clues, solution, given: given.map((d) => Math.max(0, d)) };
}

/** Repeated heights, and clues that a finished line does not match. */
export function skyErrors(p: Skyscrapers, v: readonly number[]): Set<number> {
  const bad = new Set<number>();
  for (const { cells, from, to } of linesOf(p.n)) {
    const line = cells.map((i) => v[i]);
    cells.forEach((i, k) => line[k] && line.some((d, j) => j !== k && d === line[k]) && bad.add(i));
    if (!line.every(Boolean)) continue;
    if (p.clues[from] && visible(line) !== p.clues[from]) bad.add(from);
    if (p.clues[to] && visible([...line].reverse()) !== p.clues[to]) bad.add(to);
  }
  return bad;
}

export const skySolved = (p: Skyscrapers, v: readonly number[]): boolean =>
  v.every((d, i) => d > 0 || isFrame(p.n, i)) && skyErrors(p, v).size === 0;
