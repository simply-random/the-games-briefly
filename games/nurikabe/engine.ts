import { floodFill, isConnected, neighbors4, pick, range, shuffled, type Rng } from '../../shared/util';

export interface Nurikabe {
  n: number;
  /** Island size shown in a cell, 0 when there is none. */
  clues: number[];
  sea: boolean[];
}

interface Shape {
  cells: Set<number>;
  /** The cells plus everything orthogonally next to them. */
  halo: Set<number>;
}

const blocks = (n: number) =>
  range((n - 1) * (n - 1)).map((k) => {
    const i = Math.floor(k / (n - 1)) * n + (k % (n - 1));
    return [i, i + 1, i + n, i + n + 1];
  });

/** Every connected shape of `size` cells containing `start` that keeps clear of the other clues. */
function shapesFrom(start: number, size: number, n: number, clues: readonly number[]): Shape[] {
  const allowed = (i: number) => i === start || (!clues[i] && neighbors4(i, n, n).every((j) => j === start || !clues[j]));
  let level = new Map<string, number[]>([[String(start), [start]]]);
  for (let k = 1; k < size; k++) {
    const next = new Map<string, number[]>();
    for (const cells of level.values()) {
      for (const c of cells) {
        for (const j of neighbors4(c, n, n)) {
          if (cells.includes(j) || !allowed(j)) continue;
          const grown = [...cells, j].sort((a, b) => a - b);
          next.set(grown.join(), grown);
        }
      }
    }
    level = next;
  }
  return [...level.values()].map((cells) => ({
    cells: new Set(cells),
    halo: new Set(cells.flatMap((c) => [c, ...neighbors4(c, n, n)])),
  }));
}

/** Number of solutions, capped at 2; also 2 when the search is too large to finish. */
export function countNurikabe(n: number, clues: readonly number[]): number {
  const squares = blocks(n);
  let found = 0;
  let nodes = 0;
  const visit = (land: Set<number>, open: Shape[][]): void => {
    if (++nodes > 300) {
      found = 2;
      return;
    }
    const reach = new Set(land);
    for (const options of open) for (const s of options) for (const c of s.cells) reach.add(c);
    if (squares.some((sq) => sq.every((c) => !reach.has(c)))) return;
    if (!open.length) {
      if (isConnected(n, n, (i) => !land.has(i))) found++;
      return;
    }
    let k = 0;
    open.forEach((options, i) => options.length < open[k].length && (k = i));
    for (const shape of open[k]) {
      const rest = open
        .filter((_, i) => i !== k)
        .map((options) => options.filter((s) => [...s.cells].every((c) => !shape.halo.has(c))));
      if (rest.every((options) => options.length)) visit(new Set([...land, ...shape.cells]), rest);
      if (found > 1) return;
    }
  };
  visit(
    new Set(),
    range(n * n)
      .filter((i) => clues[i])
      .map((i) => shapesFrom(i, clues[i], n, clues)),
  );
  return Math.min(found, 2);
}

export function generateNurikabe(n: number, rng: Rng = Math.random): Nurikabe {
  const squares = blocks(n);
  let fallback: Nurikabe | null = null;
  for (let attempt = 0; attempt < 600; attempt++) {
    const start = pick(range(n * n), rng);
    const sea = range(n * n).map((i) => i === start);
    for (let grown = true; grown; ) {
      grown = false;
      for (const i of shuffled(range(n * n), rng)) {
        if (sea[i] || !neighbors4(i, n, n).some((j) => sea[j])) continue;
        sea[i] = true;
        if (squares.some((sq) => sq.includes(i) && sq.every((c) => sea[c]))) sea[i] = false;
        else grown = true;
      }
    }
    // Give land back so that small islands join into larger ones.
    let land = sea.filter((b) => !b).length;
    for (const joins of [2, 1]) {
      for (const i of shuffled(range(n * n), rng)) {
        if (land >= n * n * (n > 6 ? 0.38 : 0.45)) break;
        if (!sea[i] || neighbors4(i, n, n).filter((j) => !sea[j]).length < joins) continue;
        sea[i] = false;
        const size = floodFill(i, n, n, (j) => !sea[j]).length;
        if (size > Math.min(6, n - 1) || !isConnected(n, n, (j) => sea[j])) sea[i] = true;
        else land++;
      }
    }
    const clues = range(n * n).map(() => 0);
    const seen = new Set<number>();
    let largest = 0;
    for (const i of range(n * n)) {
      if (sea[i] || seen.has(i)) continue;
      const island = floodFill(i, n, n, (j) => !sea[j]);
      island.forEach((c) => seen.add(c));
      clues[pick(island, rng)] = island.length;
      largest = Math.max(largest, island.length);
    }
    if (largest > 6 || largest < 2) continue;
    fallback = { n, clues, sea };
    if (countNurikabe(n, clues) === 1) return fallback;
  }
  return fallback ?? generateNurikabe(n, rng);
}

/** Marks: 0 = undecided, 1 = sea, 2 = island dot. Only sea cells count towards the solution. */
export function nurikabeErrors(p: Nurikabe, marks: readonly number[]): Set<number> {
  const bad = new Set<number>();
  for (const sq of blocks(p.n)) if (sq.every((c) => marks[c] === 1)) sq.forEach((c) => bad.add(c));
  return bad;
}

export function nurikabeSolved(p: Nurikabe, marks: readonly number[]): boolean {
  const { n, clues } = p;
  if (nurikabeErrors(p, marks).size || !isConnected(n, n, (i) => marks[i] === 1)) return false;
  return marks.every((m, i) => {
    if (m === 1) return true;
    const island = floodFill(i, n, n, (j) => marks[j] !== 1);
    const numbers = island.filter((c) => clues[c]);
    return numbers.length === 1 && clues[numbers[0]] === island.length;
  });
}
