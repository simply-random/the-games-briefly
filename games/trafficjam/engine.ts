import { randInt, type Rng } from '../../shared/util';
import { LEVELS } from './levels';

export const N = 6;
/** A car that slides along one row, or one column when `vertical`. */
export interface Car {
  line: number;
  len: number;
  vertical: boolean;
}
export interface Jam {
  /** The first car is the one to bring to the exit on the right. */
  cars: Car[];
  /** Distance of every car from the left or top edge. */
  start: number[];
  /** Fewest moves that solve it. */
  par: number;
}
export interface JamState {
  at: readonly number[];
  moves: number;
}

/** Reads a board of 36 letters, one letter per car; A is the car to free. */
export function parseJam(text: string, par: number): Jam {
  const cars: Car[] = [];
  const start: number[] = [];
  for (const id of [...new Set(text)].filter((c) => c !== '.').sort()) {
    const cells = [...text].flatMap((c, i) => (c === id ? [i] : []));
    const vertical = cells[1] - cells[0] === N;
    const [r, c] = [Math.floor(cells[0] / N), cells[0] % N];
    cars.push({ line: vertical ? c : r, len: cells.length, vertical });
    start.push(vertical ? r : c);
  }
  return { cars, start, par };
}

export const cellsOf = (car: Car, at: number): number[] =>
  Array.from({ length: car.len }, (_, k) => (car.vertical ? (at + k) * N + car.line : car.line * N + at + k));

function occupied(cars: readonly Car[], at: readonly number[]): boolean[] {
  const taken = Array<boolean>(N * N).fill(false);
  cars.forEach((car, k) => {
    for (const i of cellsOf(car, at[k])) taken[i] = true;
  });
  return taken;
}
/** Lowest and highest place that car `k` can slide to. */
export function slideRange(cars: readonly Car[], at: readonly number[], k: number, taken = occupied(cars, at)): [number, number] {
  const { line, len, vertical } = cars[k];
  const free = (p: number) => p >= 0 && p < N && !taken[vertical ? p * N + line : line * N + p];
  let lo = at[k];
  let hi = at[k];
  while (free(lo - 1)) lo--;
  while (free(hi + len)) hi++;
  return [lo, hi];
}
export const isFree = (cars: readonly Car[], at: readonly number[]): boolean => at[0] === N - cars[0].len;

const pack = (at: readonly number[]) => at.reduce((n, x) => n * 8 + x, 0);
/** Every position one move away. */
export function nextPositions(cars: readonly Car[], at: readonly number[]): number[][] {
  const taken = occupied(cars, at);
  const out: number[][] = [];
  cars.forEach((_, k) => {
    const [lo, hi] = slideRange(cars, at, k, taken);
    for (let p = lo; p <= hi; p++) {
      if (p === at[k]) continue;
      const next = [...at];
      next[k] = p;
      out.push(next);
    }
  });
  return out;
}

/** The positions of a shortest solution after `from`, or null if there is none. */
export function solveJam(cars: readonly Car[], from: readonly number[]): number[][] | null {
  const queue: { at: number[]; prev: number }[] = [{ at: [...from], prev: -1 }];
  const seen = new Set([pack(from)]);
  for (let q = 0; q < queue.length; q++) {
    const { at } = queue[q];
    if (isFree(cars, at)) {
      const path: number[][] = [];
      for (let k = q; queue[k].prev >= 0; k = queue[k].prev) path.push(queue[k].at);
      return path.reverse();
    }
    for (const next of nextPositions(cars, at)) {
      const key = pack(next);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({ at: next, prev: q });
    }
  }
  return null;
}

/** A prepared puzzle of this difficulty (1–3), turned upside down half the time. */
export function pickJam(level: number, rng: Rng = Math.random): Jam {
  const list = LEVELS[level - 1];
  const [par, text] = list[randInt(list.length, rng)].split(' ');
  const rows = text.match(/.{6}/g)!;
  return parseJam((rng() < 0.5 ? rows : rows.reverse()).join(''), +par);
}
