import { solveCounts, type CountRule } from '../../shared/solver';
import { neighbors4, pick, range, shuffled, sum, type Rng } from '../../shared/util';

/** Marks: 0 = open, 1 = tent, 2 = grass. */
export interface Tents {
  n: number;
  trees: boolean[];
  rows: number[];
  cols: number[];
  tents: boolean[];
}

const around8 = (i: number, n: number): number[] =>
  range(n * n).filter((j) => j !== i && Math.abs((j % n) - (i % n)) < 2 && Math.abs(Math.floor(j / n) - Math.floor(i / n)) < 2);

/** Gives every tree a tent of its own next to it, as far as possible; returns the tree of each tent. */
export function pairTents(n: number, trees: readonly boolean[], tents: readonly boolean[]): Map<number, number> {
  const treeOf = new Map<number, number>();
  const place = (tree: number, tried: Set<number>): boolean => {
    for (const j of neighbors4(tree, n, n)) {
      if (!tents[j] || tried.has(j)) continue;
      tried.add(j);
      const other = treeOf.get(j);
      if (other === undefined || place(other, tried)) {
        treeOf.set(j, tree);
        return true;
      }
    }
    return false;
  };
  trees.forEach((tree, i) => tree && place(i, new Set()));
  return treeOf;
}

export function solveTents(p: Pick<Tents, 'n' | 'trees' | 'rows' | 'cols'>, maxNodes = 250) {
  const { n, trees, rows, cols } = p;
  const rules: CountRule[] = [];
  for (let k = 0; k < n; k++) {
    rules.push({ cells: range(n).map((c) => k * n + c), lo: rows[k], hi: rows[k] });
    rules.push({ cells: range(n).map((r) => r * n + k), lo: cols[k], hi: cols[k] });
  }
  trees.forEach((tree, i) => {
    const near = neighbors4(i, n, n);
    if (tree) rules.push({ cells: near, lo: 1, hi: 4 });
    if (tree || !near.some((j) => trees[j])) rules.push({ cells: [i], lo: 0, hi: 0 });
    if (i % n < n - 1 && i < n * (n - 1)) rules.push({ cells: [i, i + 1, i + n, i + n + 1], lo: 0, hi: 1 });
  });
  const total = trees.filter(Boolean).length;
  return solveCounts(n * n, rules, {
    maxNodes,
    accept: (tents) => sum(rows) === total && pairTents(n, trees, tents).size === total,
  });
}

export function generateTents(n: number, rng: Rng = Math.random): Tents {
  const target = Math.floor((n * n) / 5);
  for (;;) {
    const tents = range(n * n).map(() => false);
    const trees = range(n * n).map(() => false);
    let left = target;
    for (const i of shuffled(range(n * n), rng)) {
      if (!left) break;
      if (trees[i] || around8(i, n).some((j) => tents[j])) continue;
      const free = neighbors4(i, n, n).filter((j) => !trees[j] && !tents[j]);
      if (!free.length) continue;
      tents[i] = true;
      trees[pick(free, rng)] = true;
      left--;
    }
    if (left > 1) continue;
    const rows = range(n).map((r) => range(n).filter((c) => tents[r * n + c]).length);
    const cols = range(n).map((c) => range(n).filter((r) => tents[r * n + c]).length);
    const { solutions, complete } = solveTents({ n, trees, rows, cols });
    if (complete && solutions.length === 1) return { n, trees, rows, cols, tents };
  }
}

/** Tents that touch or stand away from trees, and rows or columns whose number can no longer be met. */
export function tentErrors(p: Tents, marks: readonly number[]): { cells: Set<number>; rows: Set<number>; cols: Set<number> } {
  const { n, trees } = p;
  const cells = new Set<number>();
  marks.forEach((m, i) => {
    if (m !== 1) return;
    if (around8(i, n).some((j) => marks[j] === 1) || !neighbors4(i, n, n).some((j) => trees[j])) cells.add(i);
  });
  const off = (line: number[], k: number) =>
    line.filter((i) => marks[i] === 1).length > k || line.filter((i) => marks[i] !== 2 && !trees[i]).length < k;
  return {
    cells,
    rows: new Set(range(n).filter((r) => off(range(n).map((c) => r * n + c), p.rows[r]))),
    cols: new Set(range(n).filter((c) => off(range(n).map((r) => r * n + c), p.cols[c]))),
  };
}

export function tentsSolved(p: Tents, marks: readonly number[]): boolean {
  const { cells, rows, cols } = tentErrors(p, marks.map((m) => (m === 1 ? 1 : 2)));
  const total = p.trees.filter(Boolean).length;
  return !cells.size && !rows.size && !cols.size && pairTents(p.n, p.trees, marks.map((m) => m === 1)).size === total;
}
