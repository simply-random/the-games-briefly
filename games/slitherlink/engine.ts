import { isConnected, neighbors4, range, shuffled, type Rng } from '../../shared/util';

export interface Slitherlink {
  n: number;
  /** Clue per cell, -1 when blank. */
  clues: number[];
  /** Whether each edge belongs to the loop. */
  loop: boolean[];
}

export interface Edges {
  count: number;
  ofCell: number[][];
  ofDot: number[][];
  dots: [number, number][];
}

const cache = new Map<number, Edges>();

/** Edge numbering: the n × (n + 1) horizontal edges first, then the vertical ones. Dots are numbered row by row. */
export function edgesOf(n: number): Edges {
  const known = cache.get(n);
  if (known) return known;
  const half = n * (n + 1);
  const dots: [number, number][] = range(half * 2).map((e) => {
    if (e < half) {
      const d = Math.floor(e / n) * (n + 1) + (e % n);
      return [d, d + 1];
    }
    return [e - half, e - half + n + 1];
  });
  const ofDot: number[][] = range((n + 1) * (n + 1)).map(() => []);
  dots.forEach(([a, b], e) => {
    ofDot[a].push(e);
    ofDot[b].push(e);
  });
  const ofCell = range(n * n).map((i) => {
    const v = half + Math.floor(i / n) * (n + 1) + (i % n);
    return [i, i + n, v, v + 1];
  });
  const edges = { count: half * 2, ofCell, ofDot, dots };
  cache.set(n, edges);
  return edges;
}

/** Number of edges in the loop through `start`, or 0 when that path is open. */
export function loopLength(start: number, on: (e: number) => boolean, { ofDot, dots }: Edges): number {
  let [first, dot] = dots[start];
  let edge = start;
  let length = 1;
  while (dot !== first) {
    const next = ofDot[dot].find((e) => e !== edge && on(e));
    if (next === undefined) return 0;
    edge = next;
    dot = dots[edge][0] === dot ? dots[edge][1] : dots[edge][0];
    length++;
  }
  return length;
}

/** Number of solutions, capped at 2; also 2 when the search exceeds its node budget. */
export function countLoops(n: number, clues: readonly number[], maxNodes = 300): number {
  const g = edgesOf(n);
  const { ofCell, ofDot, dots } = g;
  const cellsOfEdge: number[][] = range(g.count).map(() => []);
  ofCell.forEach((list, i) => list.forEach((e) => cellsOfEdge[e].push(i)));
  let found = 0;
  let nodes = 0;

  /** Applies forced edges; false on contradiction. */
  const propagate = (s: Int8Array, todo: { cells: Set<number>; dots: Set<number> }): boolean => {
    const put = (list: number[], value: number) => {
      for (const e of list) {
        if (s[e] !== -1) continue;
        s[e] = value;
        cellsOfEdge[e].forEach((c) => todo.cells.add(c));
        dots[e].forEach((d) => todo.dots.add(d));
      }
    };
    while (todo.cells.size || todo.dots.size) {
      for (const c of todo.cells) {
        todo.cells.delete(c);
        if (clues[c] < 0) continue;
        let on = 0;
        let open = 0;
        for (const e of ofCell[c]) {
          if (s[e] === 1) on++;
          else if (s[e] === -1) open++;
        }
        if (on > clues[c] || on + open < clues[c]) return false;
        if (open && on === clues[c]) put(ofCell[c], 0);
        else if (open && on + open === clues[c]) put(ofCell[c], 1);
      }
      for (const d of todo.dots) {
        todo.dots.delete(d);
        let on = 0;
        let open = 0;
        for (const e of ofDot[d]) {
          if (s[e] === 1) on++;
          else if (s[e] === -1) open++;
        }
        if (on > 2 || (on === 1 && open === 0)) return false;
        if (open && on === 2) put(ofDot[d], 0);
        else if (open === 1) put(ofDot[d], on);
      }
    }
    return true;
  };

  const visit = (s: Int8Array, todo: { cells: Set<number>; dots: Set<number> }): void => {
    if (++nodes > maxNodes) {
      found = 2;
      return;
    }
    if (!propagate(s, todo)) return;
    const on: number[] = [];
    s.forEach((x, e) => x === 1 && on.push(e));
    const seen = new Set<number>();
    for (const e of on) {
      if (seen.has(e)) continue;
      const length = loopLength(e, (k) => s[k] === 1, g);
      if (length) {
        const complete =
          length === on.length &&
          clues.every((k, c) => k < 0 || ofCell[c].filter((x) => s[x] === 1).length === k);
        if (complete) found++;
        return;
      }
      // Mark the whole open path as examined.
      const stack = [e];
      while (stack.length) {
        const x = stack.pop()!;
        if (seen.has(x)) continue;
        seen.add(x);
        for (const d of dots[x]) for (const y of ofDot[d]) if (s[y] === 1 && !seen.has(y)) stack.push(y);
      }
    }
    let branch = -1;
    let bestScore = -1;
    for (let e = 0; e < s.length; e++) {
      if (s[e] !== -1) continue;
      const score =
        dots[e].filter((d) => ofDot[d].some((k) => s[k] === 1)).length * 4 +
        cellsOfEdge[e].filter((c) => clues[c] >= 0).length;
      if (score > bestScore) {
        bestScore = score;
        branch = e;
      }
    }
    if (branch < 0) return;
    for (const value of [1, 0]) {
      const next = s.slice();
      next[branch] = value;
      visit(next, { cells: new Set(cellsOfEdge[branch]), dots: new Set(dots[branch]) });
      if (found > 1) return;
    }
  };
  visit(new Int8Array(g.count).fill(-1), { cells: new Set(range(n * n)), dots: new Set(range(ofDot.length)) });
  return Math.min(found, 2);
}

/** Random blob of cells without holes or corner-only contacts; its outline is a single loop. */
export function makeInside(n: number, rng: Rng): boolean[] {
  const w = n + 2;
  const inside = range(w * w).map(() => false);
  const inner = range(w * w).filter((i) => i >= w && i < w * (w - 1) && i % w > 0 && i % w < w - 1);
  const start = shuffled(inner, rng)[0];
  inside[start] = true;
  let size = 1;
  const target = Math.round(n * n * 0.58);
  for (let grown = true; grown && size < target; ) {
    grown = false;
    for (const i of shuffled(inner, rng)) {
      if (size >= target) break;
      const near = neighbors4(i, w, w).filter((j) => inside[j]).length;
      // Prefer thin growth, which makes a more winding loop.
      if (inside[i] || near === 0 || (near > 1 && rng() < 0.7)) continue;
      inside[i] = true;
      const pinched = [-w - 1, -w + 1, w - 1, w + 1].some((d) => {
        const across = Math.abs(d) > w ? Math.sign(d) : -Math.sign(d);
        return inside[i + d] && !inside[i + across] && !inside[i + d - across];
      });
      if (pinched || !isConnected(w, w, (j) => !inside[j])) inside[i] = false;
      else {
        size++;
        grown = true;
      }
    }
  }
  return range(n * n).map((i) => inside[(Math.floor(i / n) + 1) * w + (i % n) + 1]);
}

export function generateSlitherlink(n: number, rng: Rng = Math.random): Slitherlink {
  const { ofCell, count } = edgesOf(n);
  for (;;) {
    const inside = makeInside(n, rng);
    const loop = range(count).map(() => false);
    ofCell.forEach((list, i) => {
      if (inside[i]) list.forEach((e) => (loop[e] = !loop[e]));
    });
    const clues = ofCell.map((list) => list.filter((e) => loop[e]).length);
    if (countLoops(n, clues) !== 1) continue;
    let left = n * n;
    for (const i of shuffled(range(n * n), rng)) {
      if (left <= n * n * 0.48) break;
      const k = clues[i];
      clues[i] = -1;
      if (countLoops(n, clues) === 1) left--;
      else clues[i] = k;
    }
    return { n, clues, loop };
  }
}

/** Marks per edge: 0 = open, 1 = line, 2 = crossed out. */
export function slitherErrors(p: Slitherlink, marks: readonly number[]): { cells: Set<number>; dots: Set<number> } {
  const { ofCell, ofDot } = edgesOf(p.n);
  const lines = (list: number[]) => list.filter((e) => marks[e] === 1).length;
  return {
    cells: new Set(
      range(p.n * p.n).filter(
        (c) => p.clues[c] >= 0 && (lines(ofCell[c]) > p.clues[c] || ofCell[c].filter((e) => marks[e] !== 2).length < p.clues[c]),
      ),
    ),
    dots: new Set(range(ofDot.length).filter((d) => lines(ofDot[d]) > 2)),
  };
}

export function slitherSolved(p: Slitherlink, marks: readonly number[]): boolean {
  const g = edgesOf(p.n);
  const on = range(g.count).filter((e) => marks[e] === 1);
  if (!on.length) return false;
  const isOn = (e: number) => marks[e] === 1;
  return (
    g.ofDot.every((list) => [0, 2].includes(list.filter(isOn).length)) &&
    p.clues.every((k, c) => k < 0 || g.ofCell[c].filter(isOn).length === k) &&
    loopLength(on[0], isOn, g) === on.length
  );
}
