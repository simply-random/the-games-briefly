import { createSeededRng } from '../../shared/daily';
import { pick, randInt, range, shuffled, type Rng } from '../../shared/util';

export const W = 9;
export const H = 8;
export const DIRS = { up: -W, down: W, left: -1, right: 1 } as const;
const STEPS = Object.values(DIRS);

export interface SokobanLevel {
  level: number;
  floor: boolean[];
  goals: number[];
  boxes: number[];
  player: number;
  /** Fewest pushes that solve the level. */
  par: number;
}
export interface SokobanState {
  player: number;
  boxes: number[];
  moves: number;
  pushes: number;
}

function reachable(from: number, floor: readonly boolean[], boxes: readonly number[]): Set<number> {
  const seen = new Set([from]);
  for (const cur of seen) {
    for (const d of STEPS) if (floor[cur + d] && !boxes.includes(cur + d)) seen.add(cur + d);
  }
  return seen;
}

/** Room made of overlapping rectangles, kept inside a wall border. */
function carve(cells: number, rng: Rng): boolean[] {
  const floor = range(W * H).map(() => false);
  let count = 0;
  let at = W * (1 + randInt(H - 2, rng)) + 1 + randInt(W - 2, rng);
  while (count < cells) {
    const [h, w] = pick([[1, 3], [3, 1], [2, 2], [1, 2], [2, 1]], rng);
    // The rectangle covers the current cell but may extend to either side of it.
    const top = Math.floor(at / W) - randInt(h, rng);
    const left = (at % W) - randInt(w, rng);
    for (let y = Math.max(1, top); y < Math.min(H - 1, top + h); y++) {
      for (let x = Math.max(1, left); x < Math.min(W - 1, left + w); x++) {
        if (!floor[y * W + x]) count++;
        floor[y * W + x] = true;
      }
    }
    at = pick(range(W * H).filter((i) => floor[i]), rng);
  }
  return floor;
}

/** Plays backwards from the solved position, pulling boxes, and returns the arrangement needing the most pushes. */
function hardestStart(floor: readonly boolean[], goals: readonly number[], maxStates: number) {
  const key = (boxes: readonly number[], area: Set<number>) => `${boxes.join()}|${Math.min(...area)}`;
  const seen = new Set<string>();
  let layer: { boxes: number[]; area: Set<number> }[] = [];
  const covered = new Set<number>();
  for (const i of range(W * H)) {
    if (!floor[i] || goals.includes(i) || covered.has(i)) continue;
    const area = reachable(i, floor, goals);
    area.forEach((x) => covered.add(x));
    layer.push({ boxes: [...goals], area });
    seen.add(key(goals, area));
  }
  let depth = 0;
  let best = layer;
  while (layer.length && seen.size < maxStates) {
    best = layer;
    const next: typeof layer = [];
    for (const { boxes, area } of layer) {
      boxes.forEach((box, k) => {
        for (const d of STEPS) {
          // Standing at box + d, the player steps to box + 2d and drags the box along.
          if (!area.has(box + d) || !floor[box + 2 * d] || boxes.includes(box + 2 * d)) continue;
          const moved = boxes.map((b, j) => (j === k ? box + d : b)).sort((a, b) => a - b);
          const nextArea = reachable(box + 2 * d, floor, moved);
          const id = key(moved, nextArea);
          if (seen.has(id)) continue;
          seen.add(id);
          next.push({ boxes: moved, area: nextArea });
        }
      });
    }
    if (next.length) depth++;
    layer = next;
  }
  return { best, depth };
}

/** Level numbers always produce the same room, so progress and scores can be compared. */
export function createSokobanLevel(level: number): SokobanLevel {
  const rng = createSeededRng(`the-games-briefly:sokoban:${level}`);
  const boxCount = level <= 5 ? 2 : level <= 25 ? 3 : 4;
  const cells = Math.min(26, 15 + Math.floor(level / 3) + boxCount);
  let result: SokobanLevel | null = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    const floor = carve(cells, rng);
    const goals = shuffled(range(W * H).filter((i) => floor[i]), rng).slice(0, boxCount).sort((a, b) => a - b);
    const { best, depth } = hardestStart(floor, goals, 12000);
    const usable = best.filter(({ boxes }) => boxes.every((b) => !goals.includes(b)));
    if (result && depth <= result.par) continue;
    const start = pick(usable.length ? usable : best, rng);
    result = { level, floor, goals, boxes: start.boxes, player: pick([...start.area], rng), par: depth };
  }
  return result!;
}

export const startSokoban = (l: SokobanLevel): SokobanState => ({ player: l.player, boxes: l.boxes, moves: 0, pushes: 0 });

/** The state after one step, or null when a wall or a second box is in the way. */
export function moveSokoban(l: SokobanLevel, s: SokobanState, dir: keyof typeof DIRS): SokobanState | null {
  const d = DIRS[dir];
  const to = s.player + d;
  if (!l.floor[to]) return null;
  if (!s.boxes.includes(to)) return { ...s, player: to, moves: s.moves + 1 };
  if (!l.floor[to + d] || s.boxes.includes(to + d)) return null;
  return {
    player: to,
    boxes: s.boxes.map((b) => (b === to ? to + d : b)),
    moves: s.moves + 1,
    pushes: s.pushes + 1,
  };
}

export const sokobanSolved = (l: SokobanLevel, s: SokobanState): boolean => s.boxes.every((b) => l.goals.includes(b));

/** Fewest pushes from a state, or -1 when it can no longer be solved. */
export function fewestPushes(l: SokobanLevel, s: SokobanState): number {
  const seen = new Set<string>();
  let layer = [{ boxes: [...s.boxes].sort((a, b) => a - b), area: reachable(s.player, l.floor, s.boxes) }];
  for (let depth = 0; layer.length; depth++) {
    const next: typeof layer = [];
    for (const { boxes, area } of layer) {
      const id = `${boxes.join()}|${Math.min(...area)}`;
      if (seen.has(id)) continue;
      seen.add(id);
      if (boxes.every((b) => l.goals.includes(b))) return depth;
      boxes.forEach((box, k) => {
        for (const d of STEPS) {
          if (!area.has(box - d) || !l.floor[box + d] || boxes.includes(box + d)) continue;
          const moved = boxes.map((b, j) => (j === k ? box + d : b)).sort((a, b) => a - b);
          next.push({ boxes: moved, area: reachable(box, l.floor, moved) });
        }
      });
    }
    layer = next;
  }
  return -1;
}
