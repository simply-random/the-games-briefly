import { cue, NO_CUE, type ArcadeState } from '../../shared/arcade';
import { pick, randInt, range, type Rng } from '../../shared/util';

export const COLS = 11;
export const HEIGHT = 13.4;
export const SHOOTER = { x: COLS / 2, y: 12.7 };
/** Bubbles that reach this row end the game. */
export const LIMIT = 12;
const ROW = 0.866;
const SHOTS_PER_ROW = 6;

export interface BubbleState extends ArcadeState {
  /** Colours by row; `odd` rows are shifted half a bubble and hold one bubble less. */
  rows: (number | null)[][];
  shifted: boolean;
  current: number;
  next: number;
  /** Bubble in flight, or null. */
  shot: { path: { x: number; y: number }[]; at: number; cell: [number, number] } | null;
  misses: number;
  level: number;
}

const isShifted = (shifted: boolean, r: number) => (r % 2 === 1) !== shifted;
const widthOf = (shifted: boolean, r: number) => (isShifted(shifted, r) ? COLS - 1 : COLS);
export const centre = (shifted: boolean, r: number, c: number) => ({
  x: c + 0.5 + (isShifted(shifted, r) ? 0.5 : 0),
  y: r * ROW + 0.5,
});

const colorsFor = (level: number) => Math.min(6, 3 + level);

export function newBubbles(level = 1, score = 0, rng: Rng = Math.random): BubbleState {
  const colors = colorsFor(level);
  const rows = range(LIMIT + 2).map((r) => range(widthOf(false, r)).map(() => (r < 4 + Math.min(3, level) ? randInt(colors, rng) : null)));
  return {
    rows, shifted: false, current: randInt(colors, rng), next: randInt(colors, rng), shot: null, misses: 0, level, score, over: false, cue: NO_CUE,
  };
}

export function around(shifted: boolean, r: number, c: number): [number, number][] {
  const d = isShifted(shifted, r) ? 0 : -1;
  return ([[r, c - 1], [r, c + 1], [r - 1, c + d], [r - 1, c + d + 1], [r + 1, c + d], [r + 1, c + d + 1]] as [number, number][]).filter(
    ([y, x]) => y >= 0 && y < LIMIT + 2 && x >= 0 && x < widthOf(shifted, y),
  );
}

/** Flight path for an angle in radians (0 = straight up) and the cell where the bubble comes to rest. */
export function trace(s: BubbleState, angle: number): { path: { x: number; y: number }[]; cell: [number, number] } {
  let { x, y } = SHOOTER;
  let dx = Math.sin(angle) * 0.1;
  const dy = -Math.cos(angle) * 0.1;
  const path = [{ x, y }];
  const bubbles = s.rows.flatMap((row, r) => row.flatMap((k, c) => (k === null ? [] : [centre(s.shifted, r, c)])));
  while (y > 0.5 && !bubbles.some((b) => Math.hypot(b.x - x, b.y - y) < 0.88)) {
    x += dx;
    y += dy;
    if (x < 0.5 || x > COLS - 0.5) {
      dx = -dx;
      x = Math.min(COLS - 0.5, Math.max(0.5, x));
    }
    path.push({ x, y });
  }
  let cell: [number, number] = [0, 0];
  let best = Infinity;
  s.rows.forEach((row, r) =>
    row.forEach((k, c) => {
      const b = centre(s.shifted, r, c);
      const d = Math.hypot(b.x - x, b.y - y);
      if (k === null && d < best) [best, cell] = [d, [r, c]];
    }),
  );
  return { path, cell };
}

export const shoot = (s: BubbleState, angle: number): BubbleState =>
  s.shot || s.over ? s : { ...s, shot: { ...trace(s, Math.max(-1.4, Math.min(1.4, angle))), at: 0 }, cue: cue(s, 'tap') };

function group(s: BubbleState, start: [number, number][], same?: number): Set<string> {
  const seen = new Set(start.map(String));
  const queue = [...start];
  for (const [r, c] of queue) {
    for (const [y, x] of around(s.shifted, r, c)) {
      const k = s.rows[y][x];
      if (k === null || seen.has(`${y},${x}`) || (same !== undefined && k !== same)) continue;
      seen.add(`${y},${x}`);
      queue.push([y, x]);
    }
  }
  return seen;
}

/** Attaches the shot, pops groups of three or more and drops whatever is left hanging. */
export function land(s: BubbleState, [r, c]: [number, number], rng: Rng = Math.random): BubbleState {
  const put: BubbleState = { ...s, shot: null, rows: s.rows.map((row, y) => row.map((k, x) => (y === r && x === c ? s.current : k))) };
  const popped = group(put, [[r, c]], s.current);
  let next = put;
  if (popped.size >= 3) {
    const rows = put.rows.map((row, y) => row.map((k, x) => (popped.has(`${y},${x}`) ? null : k)));
    const top = rows[0].flatMap((k, x) => (k === null ? [] : [[0, x] as [number, number]]));
    const held = group({ ...put, rows }, top);
    let fallen = 0;
    const kept = rows.map((row, y) =>
      row.map((k, x) => {
        if (k === null || held.has(`${y},${x}`)) return k;
        fallen++;
        return null;
      }),
    );
    next = { ...put, rows: kept, score: put.score + popped.size * 10 + fallen * 20, cue: cue(s, 'merge') };
    if (kept.every((row) => row.every((k) => k === null))) {
      return { ...newBubbles(s.level + 1, next.score + 500, rng), cue: cue(s, 'clear') };
    }
  } else {
    next = { ...put, misses: put.misses + 1, cue: cue(s, 'place') };
    if (next.misses >= SHOTS_PER_ROW) {
      const shifted = !next.shifted;
      const fresh = range(widthOf(shifted, 0)).map(() => randInt(colorsFor(s.level), rng));
      next = { ...next, misses: 0, shifted, rows: [fresh, ...next.rows.slice(0, -1)] };
    }
  }
  const left = [...new Set(next.rows.flat().filter((k): k is number => k !== null))];
  const over = next.rows.slice(LIMIT).some((row) => row.some((k) => k !== null));
  return { ...next, current: left.includes(s.next) ? s.next : pick(left, rng), next: pick(left, rng), over };
}

export function stepBubbles(s: BubbleState, dt: number): BubbleState {
  if (!s.shot) return s;
  const at = s.shot.at + dt * 240;
  return at >= s.shot.path.length ? land(s, s.shot.cell) : { ...s, shot: { ...s.shot, at } };
}
