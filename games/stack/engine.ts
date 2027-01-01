import { cue, NO_CUE, type ArcadeState } from '../../shared/arcade';
import type { Rng } from '../../shared/util';

/** The board is W wide and shows H of the tower; blocks are BLOCK high. Heights grow upwards. */
export const W = 100;
export const H = 120;
export const BLOCK = 7;
const START = 44;
/** A block that is off by less than this snaps into place. */
const CLOSE = 1.6;

export interface Block {
  x: number;
  w: number;
}
export interface Chip extends Block {
  /** Height of its lower edge, falling speed and remaining time. */
  y: number;
  vy: number;
  left: number;
}
export interface StackState extends ArcadeState {
  tower: Block[];
  block: Block & { dir: 1 | -1 };
  /** Seconds since the current block appeared. */
  age: number;
  /** Perfect drops in a row. */
  streak: number;
  chips: Chip[];
  /** Height at the bottom of the picture. */
  camera: number;
}

export const speedAt = (height: number): number => Math.min(95, 38 + height * 1.5);

const launch = (w: number, rng: Rng): StackState['block'] => (rng() < 0.5 ? { x: 0, w, dir: 1 } : { x: W - w, w, dir: -1 });

export const newStack = (rng: Rng = Math.random): StackState => ({
  tower: [{ x: (W - START) / 2, w: START }],
  block: launch(START, rng), age: 0, streak: 0, chips: [], camera: 0, score: 0, over: false, cue: NO_CUE,
});

export function stepStack(s: StackState, dt: number): StackState {
  let { x, dir } = s.block;
  x += dir * speedAt(s.tower.length) * dt;
  const end = W - s.block.w;
  if (x < 0) [x, dir] = [-x, 1];
  else if (x > end) [x, dir] = [2 * end - x, -1];
  const chips = s.chips
    .map((c) => ({ ...c, y: c.y + c.vy * dt, vy: c.vy - 160 * dt, left: c.left - dt }))
    .filter((c) => c.left > 0);
  const goal = Math.max(0, (s.tower.length - 7) * BLOCK);
  return { ...s, block: { ...s.block, x, dir }, age: s.age + dt, chips, camera: s.camera + (goal - s.camera) * Math.min(1, dt * 6) };
}

export function dropStack(s: StackState, rng: Rng = Math.random): StackState {
  // The key press that starts the game must not drop the first block as well.
  if (s.over || s.age < 0.12) return s;
  const base = s.tower[s.tower.length - 1];
  const { x, w } = s.block;
  const y = s.tower.length * BLOCK;
  const chip = (cx: number, cw: number): Chip => ({ x: cx, w: cw, y, vy: 0, left: 1.2 });
  if (Math.abs(x - base.x) < CLOSE) {
    const streak = s.streak + 1;
    // From the third perfect drop in a row on, the tower grows wider again.
    const wider = streak > 2 ? Math.min(START, base.w + 4) : base.w;
    const top = { x: Math.min(W - wider, Math.max(0, base.x - (wider - base.w) / 2)), w: wider };
    return { ...s, tower: [...s.tower, top], block: launch(wider, rng), age: 0, streak, score: s.score + 2, cue: cue(s, 'clear') };
  }
  const left = Math.max(x, base.x);
  const right = Math.min(x + w, base.x + base.w);
  if (right - left <= 0) return { ...s, over: true, streak: 0, chips: [...s.chips, chip(x, w)], cue: cue(s, 'error') };
  const cut = x < base.x ? chip(x, base.x - x) : chip(right, x + w - right);
  const top = { x: left, w: right - left };
  return { ...s, tower: [...s.tower, top], block: launch(top.w, rng), age: 0, streak: 0, chips: [...s.chips, cut], score: s.score + 1, cue: cue(s, 'place') };
}
