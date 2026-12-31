import { cue, NO_CUE, type ArcadeState } from '../../shared/arcade';
import { pick, range, withAt, type Rng } from '../../shared/util';

export const HOLES = 9;
export const DURATION = 45;

export interface Hole {
  kind: 'mole' | 'gold' | 'bomb';
  /** Seconds until it hides again; negative while showing that it was hit. */
  left: number;
  hit: boolean;
}
export interface MoleState extends ArcadeState {
  holes: (Hole | null)[];
  clock: number;
  timer: number;
  streak: number;
}

export const newMoles = (): MoleState => ({
  holes: range(HOLES).map(() => null), clock: DURATION, timer: 0.5, streak: 0, score: 0, over: false, cue: NO_CUE,
});

export function stepMoles(s: MoleState, dt: number, rng: Rng = Math.random): MoleState {
  const clock = s.clock - dt;
  if (clock <= 0) return { ...s, clock: 0, over: true };
  let { streak } = s;
  let holes = s.holes.map((h) => {
    if (!h) return h;
    const left = h.left - dt;
    if (left > 0) return { ...h, left };
    if (!h.hit && h.kind !== 'bomb') streak = 0;
    return null;
  });
  // From 0 at the start to 1 at the end: moles come faster and stay for a shorter time.
  const heat = 1 - clock / DURATION;
  let timer = s.timer - dt;
  if (timer <= 0) {
    const free = range(HOLES).filter((i) => !holes[i]);
    if (free.length) {
      const roll = rng();
      const kind = roll < 0.18 ? 'bomb' : roll < 0.26 ? 'gold' : 'mole';
      holes = withAt(holes, pick(free, rng), { kind, left: (1.5 - heat * 0.75) * (kind === 'gold' ? 0.7 : 1), hit: false });
    }
    timer = (0.85 - heat * 0.5) * (0.7 + rng() * 0.6);
  }
  return { ...s, holes, clock, timer, streak };
}

export function whack(s: MoleState, i: number): MoleState {
  const h = s.holes[i];
  if (s.over) return s;
  if (!h || h.hit) return { ...s, streak: 0 };
  const holes = withAt(s.holes, i, { ...h, hit: true, left: 0.25 });
  if (h.kind === 'bomb') return { ...s, holes, streak: 0, score: Math.max(0, s.score - 50), cue: cue(s, 'error') };
  const streak = s.streak + 1;
  return { ...s, holes, streak, score: s.score + (h.kind === 'gold' ? 50 : 10) + Math.min(20, streak), cue: cue(s, 'capture') };
}
