import { cue, NO_CUE, type ArcadeState } from '../../shared/arcade';
import { range, type Rng } from '../../shared/util';

export const W = 100;
export const H = 76;
export const FUEL = 100;
/** Fastest safe touchdown down and sideways, and the largest tilt in degrees. */
export const SAFE = { down: 6, side: 3, tilt: 12 };
/** Distance from the lander's centre to its feet. */
const LEGS = 2.4;
const HALF = 2;

export interface Pad {
  x: number;
  width: number;
  y: number;
  /** Narrower pads are worth more. */
  bonus: number;
}
export interface LunarState extends ArcadeState {
  level: number;
  lives: number;
  fuel: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Degrees; positive leans right. */
  angle: number;
  burning: boolean;
  /** Height of the ground at every second unit from left to right. */
  ground: number[];
  pads: Pad[];
  /** After a landing or a crash: what happened, its points, and the time until play goes on. */
  note: { landed: boolean; points: number; wait: number } | null;
}
export interface Controls {
  left: boolean;
  right: boolean;
  thrust: boolean;
}

const gravity = (level: number) => Math.min(4.2, 2.1 + level * 0.25);
const THRUST = 7.5;
/** Fuel used per second, and gained after each landing. */
const BURN = 4.5;
const REFUEL = 60;

function terrain(level: number, rng: Rng): Pick<LunarState, 'ground' | 'pads'> {
  const points = W / 2 + 1;
  const phase = range(4).map(() => rng() * 7);
  const ground = range(points).map(
    (i) => H - 13 + Math.sin(i / 7 + phase[0]) * 5 + Math.sin(i / 2.7 + phase[1]) * 2.6 + Math.sin(i / 1.3 + phase[2]) * (0.6 + Math.min(1.4, level * 0.2)),
  );
  // One wide, one medium and one narrow pad, in random order.
  const sizes = [6, 5, 4].map((w, k) => ({ cells: Math.max(3, w - Math.floor(level / (4 - k))), bonus: [1, 2, 5][k] }));
  const order = sizes.map((s) => ({ s, k: rng() })).sort((a, b) => a.k - b.k).map((x) => x.s);
  const pads = order.map(({ cells, bonus }, slot) => {
    const from = 2 + slot * 16 + Math.floor(rng() * (14 - cells));
    const y = Math.min(H - 5, Math.max(...ground.slice(from, from + cells + 1)) - 1);
    for (let i = from; i <= from + cells; i++) ground[i] = y;
    return { x: from * 2, width: cells * 2, y, bonus };
  });
  return { ground, pads };
}

const launchPad = (rng: Rng) => ({ x: 12 + rng() * 76, y: 7, vx: (rng() - 0.5) * 9, vy: 1, angle: 0, burning: false, note: null });
export const newLunar = (rng: Rng = Math.random): LunarState => ({
  level: 1, lives: 3, fuel: FUEL, ...terrain(1, rng), ...launchPad(rng), score: 0, over: false, cue: NO_CUE,
});

export function groundAt(ground: readonly number[], x: number): number {
  const at = Math.min(ground.length - 1.001, Math.max(0, x / 2));
  const i = Math.floor(at);
  return ground[i] + (ground[i + 1] - ground[i]) * (at - i);
}
export const isSlow = (s: Pick<LunarState, 'vx' | 'vy' | 'angle'>): boolean =>
  s.vy <= SAFE.down && Math.abs(s.vx) <= SAFE.side && Math.abs(s.angle) <= SAFE.tilt;
export const padBelow = (s: Pick<LunarState, 'x' | 'pads'>): Pad | undefined =>
  s.pads.find((p) => s.x - HALF >= p.x - 0.3 && s.x + HALF <= p.x + p.width + 0.3);

export function stepLunar(s: LunarState, dt: number, held: Controls, rng: Rng = Math.random): LunarState {
  if (s.note) {
    const wait = s.note.wait - dt;
    if (wait > 0) return { ...s, note: { ...s.note, wait } };
    if (!s.note.landed) return s.lives ? { ...s, ...launchPad(rng), fuel: FUEL } : { ...s, note: null, over: true };
    const level = s.level + 1;
    return { ...s, level, ...terrain(level, rng), ...launchPad(rng), fuel: Math.min(FUEL, s.fuel + REFUEL) };
  }
  const turn = (held.right ? 1 : 0) - (held.left ? 1 : 0);
  const angle = Math.max(-90, Math.min(90, s.angle + turn * 100 * dt));
  const burning = held.thrust && s.fuel > 0;
  const a = (angle * Math.PI) / 180;
  const vx = s.vx + (burning ? Math.sin(a) * THRUST * dt : 0);
  const vy = s.vy + gravity(s.level) * dt - (burning ? Math.cos(a) * THRUST * dt : 0);
  const fuel = Math.max(0, s.fuel - (burning ? BURN * dt : 0));
  const next: LunarState = { ...s, angle, burning, vx, vy, fuel, x: s.x + vx * dt, y: s.y + vy * dt };
  // The sides of the screen are joined, and the top holds the lander back.
  if (next.x < 0) next.x += W;
  if (next.x >= W) next.x -= W;
  if (next.y < 3) Object.assign(next, { y: 3, vy: Math.max(0, next.vy) });
  const floor = Math.min(...[-HALF, 0, HALF].map((d) => groundAt(s.ground, next.x + d)));
  if (next.y + LEGS < floor) return next;

  next.y = floor - LEGS;
  next.burning = false;
  const pad = padBelow(next);
  if (pad && isSlow(next)) {
    const points = 100 * pad.bonus + Math.round(next.fuel);
    return { ...next, vx: 0, vy: 0, angle: 0, score: s.score + points, note: { landed: true, points, wait: 2 }, cue: cue(s, 'clear') };
  }
  return { ...next, vx: 0, vy: 0, lives: s.lives - 1, note: { landed: false, points: 0, wait: 2 }, cue: cue(s, 'error') };
}
