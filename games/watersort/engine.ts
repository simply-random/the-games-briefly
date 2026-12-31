import { range, shuffled, type Rng } from '../../shared/util';

export const CAPACITY = 4;
/** Each tube lists its colours from bottom to top. */
export type Tubes = readonly (readonly number[])[];

/** Units that a pour would move; 0 when it is not allowed. */
export function pourable(tubes: Tubes, from: number, to: number): number {
  if (from === to) return 0;
  const a = tubes[from];
  const b = tubes[to];
  const color = a[a.length - 1];
  if (color === undefined || (b.length && b[b.length - 1] !== color)) return 0;
  let run = 0;
  while (run < a.length && a[a.length - 1 - run] === color) run++;
  return Math.min(run, CAPACITY - b.length);
}

export function pour(tubes: Tubes, from: number, to: number): Tubes {
  const k = pourable(tubes, from, to);
  if (!k) return tubes;
  const moved = tubes[from].slice(-k);
  return tubes.map((x, i) => (i === from ? x.slice(0, -k) : i === to ? [...x, ...moved] : x));
}

const settled = (x: readonly number[]) => x.length === 0 || (x.length === CAPACITY && x.every((c) => c === x[0]));
export const waterSolved = (tubes: Tubes): boolean => tubes.every(settled);

/** A list of pours that solves the position, or null when none was found within the search budget. */
export function solveWater(start: Tubes, maxStates = 6000): [number, number][] | null {
  const seen = new Set<string>();
  const path: [number, number][] = [];
  const visit = (tubes: Tubes): boolean => {
    if (waterSolved(tubes)) return true;
    const key = tubes.map((x) => x.join('')).sort().join('|');
    if (seen.has(key) || seen.size >= maxStates) return false;
    seen.add(key);
    const moves: [number, number, number][] = [];
    for (const a of range(tubes.length)) {
      if (settled(tubes[a])) continue;
      const uniform = tubes[a].every((c) => c === tubes[a][0]);
      let triedEmpty = false;
      for (const b of range(tubes.length)) {
        if (!pourable(tubes, a, b)) continue;
        if (!tubes[b].length) {
          if (uniform || triedEmpty) continue;
          triedEmpty = true;
        }
        moves.push([a, b, tubes[b].length]);
      }
    }
    moves.sort((x, y) => y[2] - x[2]);
    for (const [a, b] of moves) {
      path.push([a, b]);
      if (visit(pour(tubes, a, b))) return true;
      path.pop();
    }
    return false;
  };
  return visit(start) ? path : null;
}

export function generateWater(colors: number, rng: Rng = Math.random): Tubes {
  for (;;) {
    const units = shuffled(range(colors * CAPACITY).map((i) => i % colors), rng);
    const tubes: Tubes = [...range(colors).map((i) => units.slice(i * CAPACITY, (i + 1) * CAPACITY)), [], []];
    if (!tubes.some((x) => x.length && settled(x)) && solveWater(tubes)) return tubes;
  }
}
