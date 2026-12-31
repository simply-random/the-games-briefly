import { cue, NO_CUE, type ArcadeState } from '../../shared/arcade';
import type { Dir } from '../../shared/kit';
import { range } from '../../shared/util';

export const WIDTH = 11;
export const HEIGHT = 13;
const START_ROW = 12;

/** Row of traffic: vehicles to dodge on the road, or logs to ride on the river. */
export interface Lane {
  row: number;
  river: boolean;
  /** Columns per second; negative values move left. */
  speed: number;
  length: number;
  spacing: number;
  count: number;
}
export const LANES: readonly Lane[] = [
  { row: 11, river: false, speed: -1.6, length: 1, spacing: 4, count: 4 },
  { row: 10, river: false, speed: 1.3, length: 2, spacing: 5.5, count: 3 },
  { row: 9, river: false, speed: -2.4, length: 1, spacing: 5, count: 3 },
  { row: 8, river: false, speed: 1.9, length: 1, spacing: 3.8, count: 4 },
  { row: 7, river: false, speed: -1.4, length: 2, spacing: 5, count: 3 },
  { row: 5, river: true, speed: 1.1, length: 3, spacing: 5, count: 3 },
  { row: 4, river: true, speed: -1.4, length: 2, spacing: 4, count: 4 },
  { row: 3, river: true, speed: 1.6, length: 4, spacing: 7, count: 3 },
  { row: 2, river: true, speed: -1.1, length: 2, spacing: 4.2, count: 4 },
  { row: 1, river: true, speed: 1.4, length: 3, spacing: 5.2, count: 3 },
];

export interface RoadState extends ArcadeState {
  /** Left edge of the chick; it drifts while riding a log. */
  x: number;
  row: number;
  best: number;
  time: number;
  lives: number;
  level: number;
  /** Seconds left for the current crossing. */
  clock: number;
}
const CLOCK = 40;
export const newRoad = (): RoadState => ({
  x: 5, row: START_ROW, best: START_ROW, time: 0, lives: 3, level: 1, clock: CLOCK, score: 0, over: false, cue: NO_CUE,
});

const pace = (level: number) => 1 + (level - 1) * 0.12;
/** Left edges of everything in a lane at a moment in time. */
export function itemsIn(lane: Lane, time: number): number[] {
  const span = lane.spacing * lane.count;
  return range(lane.count).map((k) => ((((k * lane.spacing + lane.speed * time) % span) + span) % span) - lane.length);
}

const reset = (s: RoadState): RoadState => ({ ...s, x: 5, row: START_ROW, best: START_ROW, clock: CLOCK });
function lose(s: RoadState): RoadState {
  const lives = s.lives - 1;
  return { ...reset(s), lives, over: lives === 0, cue: cue(s, 'error') };
}

export function hop(s: RoadState, dir: Dir): RoadState {
  if (s.over) return s;
  const x = s.x + (dir === 'left' ? -1 : dir === 'right' ? 1 : 0);
  const row = s.row + (dir === 'up' ? -1 : dir === 'down' ? 1 : 0);
  if (row > START_ROW || x < -0.5 || x > WIDTH - 0.5) return s;
  const river = LANES.some((l) => l.row === row && l.river);
  // Solid ground lines the chick up with the grid again.
  const next = { ...s, row, x: river ? x : Math.max(0, Math.min(WIDTH - 1, Math.round(x))), cue: cue(s, 'tap') };
  if (row === 0) {
    const level = s.level + 1;
    return { ...reset(next), level, score: s.score + 100 + Math.ceil(s.clock) * 2, cue: cue(s, 'clear') };
  }
  return row < s.best ? { ...next, best: row, score: s.score + 10 } : next;
}

export function stepRoad(s: RoadState, dt: number): RoadState {
  const time = s.time + dt * pace(s.level);
  const next: RoadState = { ...s, time, clock: s.clock - dt };
  if (next.clock <= 0) return lose(next);
  const lane = LANES.find((l) => l.row === s.row);
  if (!lane) return next;
  const items = itemsIn(lane, time);
  if (!lane.river) return items.some((x) => s.x + 0.8 > x + 0.1 && s.x + 0.2 < x + lane.length - 0.1) ? lose(next) : next;
  if (!items.some((x) => s.x + 0.5 > x && s.x + 0.5 < x + lane.length)) return lose(next);
  const x = s.x + lane.speed * dt * pace(s.level);
  return x < -0.6 || x > WIDTH - 0.4 ? lose(next) : { ...next, x };
}
