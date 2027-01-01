import { bestMove, type Rules } from '../../shared/search';
import { neighbors4, range, type Rng } from '../../shared/util';

export const ROWS = 9;
export const COLS = 7;
export const RAT = 1;
export const TIGER = 6;
export const LION = 7;
export const ELEPHANT = 8;
/** A draw once this many moves pass without a capture. */
export const QUIET_LIMIT = 80;

export interface JungleState {
  /** 9 × 7 squares; 0 = empty, otherwise side × 10 + strength (1 = rat … 8 = elephant). */
  cells: readonly number[];
  /** Side 1 starts at the bottom and moves first. */
  turn: 1 | 2;
  result: 0 | 1 | 2 | 3;
  last: JungleMove | null;
  quiet: number;
  /** Positions since the last capture, to spot repetition. */
  seen: readonly string[];
}
export interface JungleMove {
  from: number;
  to: number;
}

const at = (r: number, c: number) => r * COLS + c;
export const ownerOf = (x: number): number => Math.floor(x / 10);
export const strength = (x: number): number => x % 10;
/** Dens by side; index 0 is unused. */
export const DENS = [-1, at(8, 3), at(0, 3)];
const TRAPS = [[], [at(8, 2), at(8, 4), at(7, 3)], [at(0, 2), at(0, 4), at(1, 3)]];
export const isWater = range(ROWS * COLS).map((i) => {
  const [r, c] = [Math.floor(i / COLS), i % COLS];
  return r >= 3 && r <= 5 && c % 3 !== 0;
});
/** Side that a trap belongs to, or 0. */
export const trapOf = range(ROWS * COLS).map((i) => (TRAPS[1].includes(i) ? 1 : TRAPS[2].includes(i) ? 2 : 0));
const NEAR = range(ROWS * COLS).map((i) => neighbors4(i, ROWS, COLS));

const SETUP: [number, number, number][] = [
  [LION, 0, 0], [TIGER, 0, 6], [3, 1, 1], [2, 1, 5], [RAT, 2, 0], [5, 2, 2], [4, 2, 4], [ELEPHANT, 2, 6],
];
export function newJungle(): JungleState {
  const cells = range(ROWS * COLS).map(() => 0);
  for (const [k, r, c] of SETUP) {
    cells[at(r, c)] = 20 + k;
    cells[at(8 - r, 6 - c)] = 10 + k;
  }
  return { cells, turn: 1, result: 0, last: null, quiet: 0, seen: [] };
}

function canTake(cells: readonly number[], from: number, to: number): boolean {
  const [a, d] = [cells[from], cells[to]];
  if (ownerOf(a) === ownerOf(d)) return false;
  // Neither a swimming rat nor one on land can attack across the shore.
  if (isWater[from] !== isWater[to]) return false;
  if (trapOf[to] === ownerOf(a)) return true;
  if (strength(a) === RAT && strength(d) === ELEPHANT) return true;
  return strength(a) >= strength(d) && !(strength(a) === ELEPHANT && strength(d) === RAT);
}

function targetsFrom(cells: readonly number[], from: number): number[] {
  const me = cells[from];
  const k = strength(me);
  const out: number[] = [];
  for (const near of NEAR[from]) {
    let to = near;
    if (isWater[near] && k !== RAT) {
      if (k !== LION && k !== TIGER) continue;
      const step = near - from;
      while (isWater[to] && !cells[to]) to += step;
      if (isWater[to]) continue;
    }
    if (to === DENS[ownerOf(me)]) continue;
    if (!cells[to]) out.push(to);
    else if (canTake(cells, from, to)) out.push(to);
  }
  return out;
}

const homeDistance = (i: number, den: number) =>
  Math.abs(Math.floor(i / COLS) - Math.floor(den / COLS)) + Math.abs((i % COLS) - (den % COLS));

export function jungleMoves(s: JungleState): JungleMove[] {
  if (s.result) return [];
  const goal = DENS[3 - s.turn];
  const out: [number, JungleMove][] = [];
  for (let from = 0; from < s.cells.length; from++) {
    if (ownerOf(s.cells[from]) !== s.turn) continue;
    for (const to of targetsFrom(s.cells, from)) {
      const score = to === goal ? 99 : s.cells[to] ? 20 + strength(s.cells[to]) : homeDistance(from, goal) - homeDistance(to, goal);
      out.push([score, { from, to }]);
    }
  }
  return out.sort((a, b) => b[0] - a[0]).map(([, m]) => m);
}

/** The move itself, without the history that only matters for draws. */
function step(s: JungleState, m: JungleMove): JungleState {
  const cells = [...s.cells];
  const taken = cells[m.to];
  cells[m.to] = cells[m.from];
  cells[m.from] = 0;
  const other = s.turn === 1 ? 2 : 1;
  const won = m.to === DENS[other] || !cells.some((x) => ownerOf(x) === other);
  return { cells, turn: other, result: won ? s.turn : 0, last: m, quiet: taken ? 0 : s.quiet + 1, seen: s.seen };
}
const keyOf = (s: JungleState) => `${s.turn}${s.cells.join()}`;

export function moveJungle(s: JungleState, m: JungleMove): JungleState {
  const next = step(s, m);
  if (next.result) return next;
  if (!jungleMoves(next).length) return { ...next, result: s.turn };
  const key = keyOf(next);
  const seen = next.quiet ? [...s.seen, key] : [key];
  const draw = next.quiet >= QUIET_LIMIT || seen.filter((k) => k === key).length >= 3;
  return { ...next, seen, result: draw ? 3 : 0 };
}

const VALUE = [0, 450, 180, 280, 380, 480, 820, 900, 1000];
function worth(s: JungleState): number {
  let total = 0;
  const rats = [0, 0, 0];
  const giants = [0, 0, 0];
  for (const x of s.cells) {
    if (strength(x) === RAT) rats[ownerOf(x)]++;
    if (strength(x) === ELEPHANT) giants[ownerOf(x)]++;
  }
  s.cells.forEach((x, i) => {
    if (!x) return;
    const o = ownerOf(x);
    const k = strength(x);
    let v = VALUE[k] + (12 - homeDistance(i, DENS[3 - o])) * (k >= TIGER ? 9 : k === RAT ? 7 : 5);
    if (k === RAT && !giants[3 - o]) v -= 200;
    if (k === ELEPHANT && !rats[3 - o]) v += 150;
    if (trapOf[i] === 3 - o) v += 40;
    total += o === s.turn ? v : -v;
  });
  return total;
}
const RULES: Rules<JungleState, JungleMove> = {
  moves: jungleMoves,
  play: step,
  worth,
  loud: (s) => jungleMoves(s).filter((m) => s.cells[m.to] || m.to === DENS[3 - s.turn]),
};

export function jungleAI(s: JungleState, level: number, rng: Rng = Math.random, budget = 800): JungleMove {
  const moves = jungleMoves(s);
  if (level === 1 && rng() < 0.25) return moves[Math.floor(rng() * moves.length)];
  return bestMove(RULES, s, {
    depth: [0, 1, 3, 12][level],
    budget,
    rng,
    // Going round in circles is only worth it for the side that is behind.
    adjust: (m, v) => (s.seen.includes(keyOf(step(s, m))) ? v / 2 - 60 : v),
  });
}
