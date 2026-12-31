import { randInt, range, shuffled, type Rng } from '../../shared/util';

export const SIZE = 8;
export const KINDS = 6;
export const MOVES = 30;
/** Gem kinds 0–5; -1 marks a gap while gems are falling. */
export type Gems = readonly number[];

const LINES: number[][] = range(SIZE).flatMap((k) => [range(SIZE).map((j) => k * SIZE + j), range(SIZE).map((j) => j * SIZE + k)]);

/** All cells belonging to a run of three or more. */
export function findMatches(gems: Gems): Set<number> {
  const out = new Set<number>();
  for (const line of LINES) {
    for (let i = 0; i < SIZE; ) {
      let j = i;
      while (j < SIZE && gems[line[j]] === gems[line[i]]) j++;
      if (j - i >= 3 && gems[line[i]] >= 0) line.slice(i, j).forEach((c) => out.add(c));
      i = j;
    }
  }
  return out;
}

export const isAdjacent = (a: number, b: number): boolean =>
  Math.abs(a - b) === SIZE || (Math.abs(a - b) === 1 && Math.floor(a / SIZE) === Math.floor(b / SIZE));

export function swapGems(gems: Gems, a: number, b: number): Gems {
  const next = [...gems];
  [next[a], next[b]] = [gems[b], gems[a]];
  return next;
}

export function findSwap(gems: Gems): [number, number] | null {
  for (const a of range(SIZE * SIZE)) {
    for (const b of [a + 1, a + SIZE]) {
      if (b < SIZE * SIZE && isAdjacent(a, b) && findMatches(swapGems(gems, a, b)).size) return [a, b];
    }
  }
  return null;
}

export function newGems(rng: Rng = Math.random): Gems {
  for (;;) {
    const gems: number[] = [];
    for (const i of range(SIZE * SIZE)) {
      let k: number;
      do k = randInt(KINDS, rng);
      while (
        (i % SIZE > 1 && gems[i - 1] === k && gems[i - 2] === k) ||
        (i >= SIZE * 2 && gems[i - SIZE] === k && gems[i - SIZE * 2] === k)
      );
      gems.push(k);
    }
    if (findSwap(gems)) return gems;
  }
}

/** Removes the given cells, lets the rest fall and refills from above. */
export function collapse(gems: Gems, gone: ReadonlySet<number>, rng: Rng = Math.random): Gems {
  const next = [...gems];
  for (const c of range(SIZE)) {
    const kept = range(SIZE).map((r) => r * SIZE + c).filter((i) => !gone.has(i)).map((i) => gems[i]);
    const column = [...range(SIZE - kept.length).map(() => randInt(KINDS, rng)), ...kept];
    column.forEach((k, r) => (next[r * SIZE + c] = k));
  }
  return next;
}

/** Points for clearing cells in the given step of a cascade. */
export const cascadeScore = (cells: number, step: number): number => cells * 10 * step + Math.max(0, cells - 3) * 10;

/** Rearranges a dead board until a move exists and nothing matches yet. */
export function reshuffle(gems: Gems, rng: Rng = Math.random): Gems {
  for (let k = 0; k < 200; k++) {
    const next = shuffled(gems, rng);
    if (!findMatches(next).size && findSwap(next)) return next;
  }
  return newGems(rng);
}
