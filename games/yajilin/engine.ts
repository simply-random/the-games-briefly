import { solveCounts, type CountRule } from '../../shared/solver';
import { neighbors4, pick, range, shuffled, type Rng } from '../../shared/util';
import { edgesOf, loopLength, makeInside } from '../slitherlink/engine';

export interface Clue {
  /** 0 = up, 1 = right, 2 = down, 3 = left. */
  dir: number;
  /** Shaded squares in that direction, up to the border. */
  count: number;
}
export interface Yajilin {
  n: number;
  clues: (Clue | null)[];
  shaded: boolean[];
  /** Whether each connection between two squares belongs to the loop. */
  loop: boolean[];
}

/** Connections between the middles of the squares. */
export const linksOf = (n: number) => edgesOf(n - 1);

/** Squares seen from `i` when looking in a direction. */
export function sight(n: number, i: number, dir: number): number[] {
  const out: number[] = [];
  let [r, c] = [Math.floor(i / n), i % n];
  for (;;) {
    r += [-1, 0, 1, 0][dir];
    c += [0, 1, 0, -1][dir];
    if (r < 0 || c < 0 || r >= n || c >= n) return out;
    out.push(r * n + c);
  }
}

/** Ways to shade and connect the squares; the marks are the squares followed by the connections. */
export function solveYajilin(n: number, clues: readonly (Clue | null)[], maxNodes = 250) {
  const g = linksOf(n);
  const size = n * n;
  const line = (e: number) => size + e;
  const rules: CountRule[] = [];
  clues.forEach((clue, i) => {
    const links = g.ofDot[i].map(line);
    if (clue) {
      rules.push({ cells: [i, ...links], lo: 0, hi: 0 });
      rules.push({ cells: sight(n, i, clue.dir).filter((j) => !clues[j]), lo: clue.count, hi: clue.count });
      return;
    }
    // A square is either shaded, which counts twice here, or the loop enters and leaves it.
    rules.push({ cells: [i, i, ...links], lo: 2, hi: 2 });
    for (const e of links) rules.push({ cells: [i, e], lo: 0, hi: 1 });
    for (const j of neighbors4(i, n, n)) if (j > i && !clues[j]) rules.push({ cells: [i, j], lo: 0, hi: 1 });
  });
  const oneLoop = (on: (e: number) => boolean, whole: boolean): boolean => {
    const lines = range(g.count).filter(on);
    const seen = new Set<number>();
    for (const e of lines) {
      if (seen.has(e)) continue;
      const length = loopLength(e, on, g);
      if (length) return length === lines.length;
      // Skip the rest of this open path.
      const todo = [e];
      for (const x of todo) {
        if (seen.has(x)) continue;
        seen.add(x);
        for (const d of g.dots[x]) for (const y of g.ofDot[d]) if (on(y) && !seen.has(y)) todo.push(y);
      }
    }
    return !whole;
  };
  return solveCounts(size + g.count, rules, {
    maxNodes,
    possible: (v) => oneLoop((e) => v[line(e)] === 1, false),
    accept: (marks) => oneLoop((e) => marks[line(e)], true),
  });
}

/** A loop that bends into free squares until only about `spare` of them are left. */
function longLoop(n: number, spare: number, rng: Rng): boolean[] {
  const g = linksOf(n);
  const inside = makeInside(n - 1, rng);
  const loop = range(g.count).map(() => false);
  g.ofCell.forEach((list, i) => inside[i] && list.forEach((e) => (loop[e] = !loop[e])));
  const used = (d: number) => g.ofDot[d].some((e) => loop[e]);
  let free = range(n * n).filter((d) => !used(d)).length;
  for (let grown = true; grown; ) {
    grown = false;
    for (const i of shuffled(range(g.ofCell.length), rng)) {
      if (free <= spare) return loop;
      const on = g.ofCell[i].filter((e) => loop[e]);
      if (on.length !== 1) continue;
      const ends = g.dots[on[0]];
      if (g.ofCell[i].flatMap((e) => g.dots[e]).some((d) => !ends.includes(d) && used(d))) continue;
      g.ofCell[i].forEach((e) => (loop[e] = !loop[e]));
      free -= 2;
      grown = true;
    }
  }
  return loop;
}

export function generateYajilin(n: number, rng: Rng = Math.random): Yajilin {
  const g = linksOf(n);
  for (;;) {
    const loop = longLoop(n, n * n * (0.24 + rng() * 0.12), rng);
    const free = shuffled(range(n * n).filter((i) => !g.ofDot[i].some((e) => loop[e])), rng);
    const shaded = range(n * n).map(() => false);
    const quota = Math.ceil(free.length * 0.66);
    let count = 0;
    for (const i of free) {
      if (count >= quota || neighbors4(i, n, n).some((j) => shaded[j])) continue;
      shaded[i] = true;
      count++;
    }
    const spots = free.filter((i) => !shaded[i]);
    if (count < 3 || spots.length < 2 || spots.length > n * n * 0.22) continue;
    const answer = [...shaded, ...loop];
    const look = (i: number, dir: number): Clue => ({ dir, count: sight(n, i, dir).filter((j) => shaded[j]).length });
    const clues: (Clue | null)[] = range(n * n).map(() => null);
    for (const i of spots) {
      const views = range(4).filter((d) => sight(n, i, d).length > 1).map((d) => look(i, d));
      const telling = views.filter((c) => c.count > 0);
      clues[i] = pick(telling.length ? telling : views, rng);
    }
    // Turn arrows that cannot tell the answer from another solution.
    for (let turn = 0; turn < 12; turn++) {
      const { solutions, complete } = solveYajilin(n, clues);
      const other = solutions.find((s) => s.some((x, k) => x !== answer[k]));
      if (!other) {
        if (complete) return { n, clues, shaded, loop };
        break;
      }
      const better = spots.flatMap((i) =>
        range(4).flatMap((d) => (d !== clues[i]!.dir && sight(n, i, d).filter((j) => other[j]).length !== look(i, d).count ? [[i, d]] : [])),
      );
      if (!better.length) break;
      const [i, d] = pick(better, rng);
      clues[i] = look(i, d);
    }
  }
}

/** Marks: one per square (0 = open, 1 = shaded, 2 = not shaded), then one per connection (1 = line). */
export const startYajilin = (p: Yajilin): number[] => range(p.n * p.n + p.loop.length).map(() => 0);

/** Squares that break a rule. */
export function yajilinErrors({ n, clues }: Yajilin, s: readonly number[]): Set<number> {
  const g = linksOf(n);
  const size = n * n;
  const lines = (i: number) => g.ofDot[i].filter((e) => s[size + e] === 1).length;
  const bad = new Set<number>();
  clues.forEach((clue, i) => {
    if (clue) {
      const seen = sight(n, i, clue.dir).filter((j) => !clues[j]);
      const on = seen.filter((j) => s[j] === 1).length;
      const open = seen.filter((j) => s[j] === 0 && !lines(j)).length;
      if (on > clue.count || on + open < clue.count) bad.add(i);
    } else if (lines(i) > 2 || (s[i] === 1 && (lines(i) > 0 || neighbors4(i, n, n).some((j) => s[j] === 1)))) bad.add(i);
  });
  return bad;
}
export function yajilinSolved(p: Yajilin, s: readonly number[]): boolean {
  const g = linksOf(p.n);
  const size = p.n * p.n;
  const on = (e: number) => s[size + e] === 1;
  const lines = range(g.count).filter(on);
  return (
    lines.length > 0 &&
    yajilinErrors(p, s.map((m, i) => (i < size && m === 0 ? 2 : m))).size === 0 &&
    p.clues.every((clue, i) => g.ofDot[i].filter(on).length === (clue || s[i] === 1 ? 0 : 2)) &&
    loopLength(lines[0], on, g) === lines.length
  );
}
