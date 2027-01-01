import { range, type Rng } from '../../shared/util';

/**
 * Stations: 1–19 run counter-clockwise around the board from the start, with corners at 5, 10 and 15.
 * 20, 21, 22 (the centre), 23, 24 lead from corner 5 to corner 15, and 25, 26, 22, 27, 28 from corner 10 to the finish.
 */
export const YARD = -1;
export const CENTRE = 22;
/** Back on the starting corner; any further step brings the piece home. */
export const LAST = 29;
export const HOME = 30;

export interface YutState {
  /** Station of every piece per player. */
  pieces: number[][];
  turn: number;
  /** Throws still to make before moving. */
  rolls: number;
  /** Results still to be used: -1 and 1–5. */
  steps: number[];
  /** Whether each stick of the latest throw shows its flat side; the first stick is the marked one. */
  sticks: boolean[] | null;
  winner: number;
  /** What the latest move did. */
  event: '' | 'capture';
}

export const newYut = (count = 4): YutState => ({
  pieces: range(2).map(() => range(count).map(() => YARD)), turn: 0, rolls: 1, steps: [], sticks: null, winner: -1, event: '',
});

function onward(at: number, prev: number): number {
  if (at === LAST) return HOME;
  if (at === 19 || at === 28) return LAST;
  // Pieces that stop on a corner or the centre take the short way.
  if (prev < 0 && at === 5) return 20;
  if (prev < 0 && at === 10) return 25;
  if (at === CENTRE) return prev === 21 ? 23 : 27;
  return at === 24 ? 15 : at === 26 ? CENTRE : at + 1;
}
const BACK: Record<number, number> = { 1: LAST, 20: 5, 25: 10, 27: CENTRE, 22: 26, 29: 19 };

/** Stations passed when moving `steps` from a station, ending where the piece stops. */
export function pathOf(at: number, steps: number): number[] {
  if (steps < 0) return at === YARD ? [] : [BACK[at] ?? at - 1];
  const out: number[] = [];
  let [cur, prev] = [at === YARD ? 0 : at, -1];
  for (let k = 0; k < steps && cur !== HOME; k++) {
    [cur, prev] = [onward(cur, prev), cur];
    out.push(cur);
  }
  return out;
}

/** Number of steps shown by the sticks: one per flat side, 5 for none, and -1 for the marked stick alone. */
export function countSticks(sticks: readonly boolean[]): number {
  const flat = sticks.filter(Boolean).length;
  return flat === 0 ? 5 : flat === 1 && sticks[0] ? -1 : flat;
}

/** Pieces that may use a result, one per group that moves together. */
export function movable(s: YutState, steps: number): number[] {
  const own = s.pieces[s.turn];
  return range(own.length).filter((k) => own[k] !== HOME && own.indexOf(own[k]) === k && (steps > 0 || own[k] !== YARD));
}

/** Passes the turn on once nothing is left to do. */
function settle(s: YutState): YutState {
  if (s.winner >= 0 || s.rolls) return s;
  const steps = s.steps.filter((n) => movable(s, n).length);
  return steps.length ? { ...s, steps } : { ...s, steps: [], rolls: 1, turn: 1 - s.turn };
}

export function throwSticks(s: YutState, rng: Rng = Math.random): YutState {
  const sticks = range(4).map(() => rng() < 0.5);
  const n = countSticks(sticks);
  return { ...s, sticks, steps: [...s.steps, n], rolls: s.rolls - 1 + (n >= 4 ? 1 : 0), event: '' };
}
/** Whether the results on the table cannot be used. */
export const isStuck = (s: YutState): boolean => s.winner < 0 && !s.rolls && !s.steps.some((n) => movable(s, n).length);
export const passYut = settle;

/** Moves piece `k`, with everything stacked on it, by result number `use`. */
export function moveYut(s: YutState, k: number, use: number): YutState {
  const own = s.pieces[s.turn];
  const from = own[k];
  const path = pathOf(from, s.steps[use]);
  const to = path[path.length - 1];
  const hit = to !== HOME && s.pieces[1 - s.turn].includes(to);
  const pieces = s.pieces.map((list, p) =>
    p === s.turn ? list.map((x, j) => (j === k || (from !== YARD && x === from) ? to : x)) : hit ? list.map((x) => (x === to ? YARD : x)) : list,
  );
  const winner = pieces[s.turn].every((x) => x === HOME) ? s.turn : -1;
  return settle({
    ...s, pieces, winner, steps: s.steps.filter((_, i) => i !== use), rolls: s.rolls + (hit ? 1 : 0), event: hit ? 'capture' : '',
  });
}

/** Typical number of steps left from every station, counting short cuts. */
export function stepsLeft(at: number): number {
  if (at === HOME) return 0;
  if (at === YARD) return 17;
  if (at < 5) return 16.5 - at;
  if (at === 5) return 10;
  if (at < 10) return 18.5 - at;
  if (at === 10) return 7;
  if (at < 20) return 21 - at;
  return { 20: 9, 21: 7.5, 22: 4, 23: 8, 24: 7, 25: 6, 26: 5, 27: 3, 28: 2, 29: 1 }[at]!;
}
const CHANCE: Record<number, number> = { [-1]: 1 / 16, 1: 3 / 16, 2: 6 / 16, 3: 4 / 16, 4: 1 / 16, 5: 1 / 16 };

/** Value of a position for player `me`; `careful` also counts pieces that could be captured next. */
function worth(s: YutState, me: number, careful: boolean): number {
  if (s.winner >= 0) return s.winner === me ? 1000 : -1000;
  const gain = (p: number) => s.pieces[p].reduce((v, x) => v + 17 - stepsLeft(x) + (x === HOME ? 2 : 0), 0);
  let v = gain(me) - gain(1 - me) + s.rolls * 2.5 * (s.turn === me ? 1 : -1);
  if (careful) {
    const own = s.pieces[me].filter((x) => x !== HOME && x !== YARD);
    const danger = new Map<number, number>();
    for (const at of new Set(s.pieces[1 - me].filter((x) => x !== HOME))) {
      for (const [n, p] of Object.entries(CHANCE)) {
        const path = pathOf(at, +n);
        const to = path[path.length - 1];
        if (to !== undefined) danger.set(to, (danger.get(to) ?? 0) + p);
      }
    }
    for (const x of own) v -= Math.min(1, danger.get(x) ?? 0) * (19 - stepsLeft(x));
  }
  return v;
}

export function chooseYut(s: YutState, level: number, rng: Rng = Math.random): { k: number; use: number } {
  const me = s.turn;
  const options = (x: YutState) => x.steps.flatMap((n, use) => (x.steps.indexOf(n) === use ? movable(x, n).map((k) => ({ k, use })) : []));
  const all = options(s);
  if (level === 1 && rng() < 0.5) return all[Math.floor(rng() * all.length)];
  /** Best value after using the remaining results as well. */
  const follow = (x: YutState): number =>
    x.turn !== me || x.rolls || x.winner >= 0 || level < 3 ? worth(x, me, level === 3) : Math.max(...options(x).map((o) => follow(moveYut(x, o.k, o.use))));
  return all.map((o) => ({ o, v: follow(moveYut(s, o.k, o.use)) + rng() * 0.01 })).sort((a, b) => b.v - a.v)[0].o;
}
