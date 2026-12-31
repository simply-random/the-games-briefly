import { cue, NO_CUE, type ArcadeState } from '../../shared/arcade';
import { pick, type Rng } from '../../shared/util';

export const W = 100;
export const H = 76;
export const GROUND = 70;
export const CITIES = [10, 22, 34, 66, 78, 90];
export const BASE = 50;
const BLAST_TIME = 1.3;
const BLAST_SIZE = 8;

interface Rock {
  id: number;
  x0: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}
interface Rocket {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
}
export interface Blast {
  id: number;
  x: number;
  y: number;
  age: number;
}
export interface DefenseState extends ArcadeState {
  cities: boolean[];
  rocks: Rock[];
  rockets: Rocket[];
  blasts: Blast[];
  ammo: number;
  wave: number;
  /** Meteors still to appear in this wave and the time until the next one. */
  pending: number;
  timer: number;
  ids: number;
}

const waveSize = (wave: number) => 6 + wave * 2;
const waveAmmo = (wave: number) => 12 + wave * 3;
export const newDefense = (): DefenseState => ({
  cities: CITIES.map(() => true), rocks: [], rockets: [], blasts: [], ammo: waveAmmo(1), wave: 1, pending: waveSize(1), timer: 0.8,
  ids: 0, score: 0, over: false, cue: NO_CUE,
});

export const blastRadius = (b: Blast): number => BLAST_SIZE * Math.sin((Math.min(b.age, BLAST_TIME) / BLAST_TIME) * Math.PI);

export function launch(s: DefenseState, tx: number, ty: number): DefenseState {
  if (!s.ammo || s.over || ty > GROUND - 3) return s;
  return { ...s, ammo: s.ammo - 1, ids: s.ids + 1, rockets: [...s.rockets, { id: s.ids, x: BASE, y: GROUND - 3, tx, ty }], cue: cue(s, 'tap') };
}

export function stepDefense(s: DefenseState, dt: number, rng: Rng = Math.random): DefenseState {
  let { ids, score, pending, timer, cities } = s;
  let sound = s.cue;
  let blasts = s.blasts.map((b) => ({ ...b, age: b.age + dt })).filter((b) => b.age < BLAST_TIME);
  const rockets: Rocket[] = [];
  for (const m of s.rockets) {
    const gap = Math.hypot(m.tx - m.x, m.ty - m.y);
    const travel = 75 * dt;
    if (gap <= travel) blasts.push({ id: m.id, x: m.tx, y: m.ty, age: 0 });
    else rockets.push({ ...m, x: m.x + ((m.tx - m.x) / gap) * travel, y: m.y + ((m.ty - m.y) / gap) * travel });
  }
  let rocks: Rock[] = [];
  for (const r of s.rocks) {
    const moved = { ...r, x: r.x + r.vx * dt, y: r.y + r.vy * dt };
    if (blasts.some((b) => Math.hypot(b.x - moved.x, b.y - moved.y) < blastRadius(b))) {
      score += 25;
      blasts = [...blasts, { id: ids++, x: moved.x, y: moved.y, age: 0.15 }];
      sound = cue(s, 'capture');
    } else if (moved.y >= GROUND) {
      blasts = [...blasts, { id: ids++, x: moved.x, y: GROUND, age: 0.2 }];
      if (cities.some((alive, i) => alive && Math.abs(CITIES[i] - moved.x) < 5)) sound = cue(s, 'error');
      cities = cities.map((alive, i) => alive && Math.abs(CITIES[i] - moved.x) >= 5);
    } else rocks.push(moved);
  }
  timer -= dt;
  if (pending > 0 && timer <= 0) {
    const alive = CITIES.filter((_, i) => cities[i]);
    const target = alive.length && rng() < 0.8 ? pick(alive, rng) : 5 + rng() * 90;
    const x0 = 5 + rng() * 90;
    const seconds = Math.max(2.4, 9.8 - s.wave * 0.8) * (0.85 + rng() * 0.3);
    rocks = [...rocks, { id: ids++, x0, x: x0, y: 0, vx: (target - x0) / seconds, vy: GROUND / seconds }];
    pending--;
    timer = Math.max(0.25, 1.55 - s.wave * 0.15) * (0.6 + rng() * 0.8);
  }
  const next: DefenseState = { ...s, cities, rocks, rockets, blasts, pending, timer, ids, score, cue: sound };
  if (!cities.some(Boolean)) return { ...next, over: true };
  if (!pending && !rocks.length && !rockets.length && !blasts.length) {
    const wave = s.wave + 1;
    const bonus = cities.filter(Boolean).length * 50 + s.ammo * 5;
    return { ...next, wave, ammo: waveAmmo(wave), pending: waveSize(wave), timer: 1.5, score: score + bonus, cue: cue(next, 'clear') };
  }
  return next;
}
