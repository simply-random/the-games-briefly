export type Rng = () => number;

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

export const randInt = (n: number, rng: Rng = Math.random): number => Math.floor(rng() * n);

export function shuffled<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1, rng);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pick = <T>(items: readonly T[], rng: Rng = Math.random): T => items[randInt(items.length, rng)];

export const sum = (items: readonly number[]): number => items.reduce((a, b) => a + b, 0);

/** Copy of an array with one entry replaced. */
export function withAt<T>(items: readonly T[], index: number, value: T): T[] {
  const a = [...items];
  a[index] = value;
  return a;
}

/** Orthogonal neighbours (up, down, left, right) of a cell in a rows × cols grid. */
export function neighbors4(i: number, rows: number, cols: number): number[] {
  const r = Math.floor(i / cols);
  const c = i % cols;
  const out: number[] = [];
  if (r > 0) out.push(i - cols);
  if (r < rows - 1) out.push(i + cols);
  if (c > 0) out.push(i - 1);
  if (c < cols - 1) out.push(i + 1);
  return out;
}

/** All cells reachable from `start` through cells that satisfy `ok`. */
export function floodFill(start: number, rows: number, cols: number, ok: (i: number) => boolean): number[] {
  if (!ok(start)) return [];
  const seen = new Set([start]);
  const queue = [start];
  for (const cur of queue) {
    for (const n of neighbors4(cur, rows, cols)) {
      if (!seen.has(n) && ok(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  return queue;
}

/** Whether every cell satisfying `ok` belongs to one connected area. */
export function isConnected(rows: number, cols: number, ok: (i: number) => boolean): boolean {
  const cells = range(rows * cols).filter(ok);
  return cells.length === 0 || floodFill(cells[0], rows, cols, ok).length === cells.length;
}

export function latinSquare(n: number, rng: Rng = Math.random): number[] {
  const rows = shuffled(range(n), rng);
  const cols = shuffled(range(n), rng);
  const digits = shuffled(range(n), rng);
  return rows.flatMap((r) => cols.map((c) => digits[(r + c) % n] + 1));
}
