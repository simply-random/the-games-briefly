import { solveCounts, type CountRule } from '../../shared/solver';
import { isConnected, neighbors4, pick, range, shuffled, type Rng } from '../../shared/util';

export interface Heyawake {
  n: number;
  /** Room of every square. */
  room: number[];
  /** Shaded squares that each room needs, or -1 when it is not told. */
  clue: number[];
  shaded: boolean[];
}

/** Shortest straight stretches that touch three rooms; each needs a shaded square. */
export function longRuns(n: number, room: readonly number[]): number[][] {
  const out: number[][] = [];
  const lines = range(n).flatMap((k) => [range(n).map((c) => k * n + c), range(n).map((r) => r * n + k)]);
  for (const line of lines) {
    for (let a = 0; a < n; a++) {
      let changes = 0;
      for (let b = a + 1; b < n; b++) {
        if (room[line[b]] !== room[line[b - 1]]) changes++;
        if (changes < 2) continue;
        // Skip stretches that hold a shorter one.
        if (room[line[a]] !== room[line[a + 1]]) out.push(line.slice(a, b + 1));
        break;
      }
    }
  }
  return out;
}

/** Cuts the grid into rectangular rooms of up to about seven squares. */
function makeRooms(n: number, rng: Rng): number[] {
  const room = range(n * n).map(() => -1);
  let count = 0;
  for (let i = 0; i < n * n; i++) {
    if (room[i] >= 0) continue;
    const c = i % n;
    let free = 0;
    while (c + free < n && room[i + free] < 0) free++;
    const shapes = [[2, 2], [2, 3], [3, 2], [2, 2], [3, 3], [2, 4], [1, 3], [3, 1]].filter(([h, w]) => w <= free && i + (h - 1) * n < n * n);
    const [h, w] = shapes.length ? pick(shapes, rng) : [1, free];
    for (let r = 0; r < h; r++) for (let k = 0; k < w; k++) room[i + r * n + k] = count;
    count++;
  }
  return room;
}

function shade(n: number, room: readonly number[], rng: Rng): boolean[] | null {
  const shaded = range(n * n).map(() => false);
  const tryAt = (i: number): boolean => {
    if (shaded[i] || neighbors4(i, n, n).some((j) => shaded[j])) return false;
    shaded[i] = true;
    if (isConnected(n, n, (j) => !shaded[j])) return true;
    shaded[i] = false;
    return false;
  };
  for (const run of shuffled(longRuns(n, room), rng)) {
    if (run.some((i) => shaded[i])) continue;
    if (!shuffled(run, rng).some(tryAt)) return null;
  }
  // A few more squares make the counts in the rooms tell more.
  for (const i of shuffled(range(n * n), rng).slice(0, n * 2)) tryAt(i);
  return shaded;
}

const roomCells = (room: readonly number[]) => range(Math.max(...room) + 1).map((k) => range(room.length).filter((i) => room[i] === k));

export function countHeyawake(n: number, room: readonly number[], clue: readonly number[], maxNodes = 300) {
  const rules: CountRule[] = [
    ...roomCells(room).flatMap((cells, k) => (clue[k] < 0 ? [] : [{ cells, lo: clue[k], hi: clue[k] }])),
    ...longRuns(n, room).map((cells) => ({ cells, lo: 1, hi: cells.length })),
    ...range(n * n).flatMap((i) => neighbors4(i, n, n).filter((j) => j > i).map((j) => ({ cells: [i, j], lo: 0, hi: 1 }))),
  ];
  return solveCounts(n * n, rules, { maxNodes, possible: (v) => isConnected(n, n, (i) => v[i] !== 1) });
}

/** Cuts a room in two where the counts tell `shaded` from `other`; null if no cut keeps the shading valid. */
function splitRoom(n: number, room: readonly number[], shaded: readonly boolean[], other: readonly boolean[], rng: Rng): number[] | null {
  const extra = Math.max(...room) + 1;
  for (const cells of shuffled(roomCells(room), rng)) {
    if (!cells.some((i) => shaded[i] !== other[i])) continue;
    const cuts = cells.flatMap((i) => [cells.filter((j) => j % n < i % n), cells.filter((j) => Math.floor(j / n) < Math.floor(i / n))]);
    for (const part of shuffled(cuts, rng)) {
      const count = (marks: readonly boolean[]) => part.filter((i) => marks[i]).length;
      if (part.length < 2 || cells.length - part.length < 2 || count(shaded) === count(other)) continue;
      const next = room.map((k, i) => (part.includes(i) ? extra : k));
      if (longRuns(n, next).every((run) => run.some((i) => shaded[i]))) return next;
    }
  }
  return null;
}

export function generateHeyawake(n: number, rng: Rng = Math.random): Heyawake {
  const nodes = n < 9 ? 200 : 120;
  for (;;) {
    let room: number[] | null = makeRooms(n, rng);
    const shaded = shade(n, room, rng);
    if (!shaded) continue;
    const clues = (rooms: readonly number[]) => roomCells(rooms).map((cells) => cells.filter((i) => shaded[i]).length);
    let found = false;
    while (room) {
      const { solutions, complete } = countHeyawake(n, room, clues(room), nodes);
      const other = solutions.find((x) => x.some((m, i) => m !== shaded[i]));
      found = complete && !other;
      if (found || !other) break;
      room = splitRoom(n, room, shaded, other, rng);
    }
    if (!room || !found) continue;
    const clue = clues(room);
    for (const k of shuffled(range(clue.length), rng).slice(0, Math.ceil(clue.length * 0.6))) {
      const value = clue[k];
      clue[k] = -1;
      const { solutions, complete } = countHeyawake(n, room, clue, nodes);
      if (!complete || solutions.length !== 1) clue[k] = value;
    }
    return { n, room, clue, shaded };
  }
}

/** Marks: 0 = open, 1 = kept white, 2 = shaded. Squares that break a rule. */
export function heyawakeErrors({ n, room, clue }: Heyawake, s: readonly number[]): Set<number> {
  const bad = new Set<number>();
  s.forEach((m, i) => {
    if (m === 2 && neighbors4(i, n, n).some((j) => s[j] === 2)) bad.add(i);
  });
  roomCells(room).forEach((cells, k) => {
    if (clue[k] < 0) return;
    const on = cells.filter((i) => s[i] === 2);
    const open = cells.filter((i) => s[i] === 0);
    if (on.length > clue[k]) on.forEach((i) => bad.add(i));
    else if (on.length + open.length < clue[k]) cells.filter((i) => s[i] === 1).forEach((i) => bad.add(i));
  });
  for (const run of longRuns(n, room)) if (run.every((i) => s[i] === 1)) run.forEach((i) => bad.add(i));
  if (!isConnected(n, n, (i) => s[i] !== 2)) {
    // Point at the shaded squares beside the cut-off part.
    s.forEach((m, i) => {
      if (m === 2 && isConnected(n, n, (j) => s[j] !== 2 || j === i)) bad.add(i);
    });
  }
  return bad;
}
export function heyawakeSolved(p: Heyawake, s: readonly number[]): boolean {
  return s.includes(2) && heyawakeErrors(p, s.map((m) => (m === 2 ? 2 : 1))).size === 0 && isConnected(p.n, p.n, (i) => s[i] !== 2);
}
