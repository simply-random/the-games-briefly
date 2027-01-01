import { pick, range, shuffled, type Rng } from '../../shared/util';

/**
 * Luzhanqi on 12 rows × 5 columns. Side 1 (red) owns the lower half and side 2 (blue) the upper one.
 * `flip`: all pieces start face down and shuffled. `dark`: each side sets up its own, unseen by the other.
 */
export type Mode = 'flip' | 'dark';
export type Side = 1 | 2;

/** Kinds 1–9 are the ranks from engineer to commander. */
export const FLAG = 0;
export const ENGINEER = 1;
export const COMMANDER = 9;
export const BOMB = 10;
export const MINE = 11;
const COUNTS = [1, 3, 3, 3, 2, 2, 2, 2, 1, 1, 2, 3];
const ARMY = COUNTS.flatMap((n, k) => Array<number>(n).fill(k));
const ALL = (1 << 12) - 1;

export interface Piece {
  o: Side;
  k: number;
  /** Face up for everyone. */
  up: boolean;
  /** Dark mode: bit set of the kinds this piece may be, as far as the opponent can tell. */
  mask: number;
}
/** Turning a piece over has `from` equal to `to`. */
export interface JunqiMove {
  from: number;
  to: number;
}
/** Who is left after a fight: the attacker, the defender or nobody. */
export type Outcome = 'a' | 'd' | 'none';
export interface JunqiState {
  mode: Mode;
  cells: readonly (Piece | null)[];
  dead: readonly Piece[];
  turn: Side;
  /** Colour of whoever began; 0 until the first piece is turned over. */
  starter: 0 | Side;
  /** 0 = playing, 1 or 2 = winner, 3 = draw. */
  result: 0 | 1 | 2 | 3;
  /** Turns since the last capture or flip. */
  quiet: number;
  last: (JunqiMove & { by: Side; out?: Outcome; attacker: number; defender?: number; flagShown?: boolean }) | null;
}

const QUIET_LIMIT = { flip: 60, dark: 100 };

const at = (r: number, c: number) => r * 5 + c;
const CAMPS = [at(7, 1), at(7, 3), at(8, 2), at(9, 1), at(9, 3)];
export const isCamp: readonly boolean[] = range(60).map((i) => CAMPS.includes(i) || CAMPS.includes(59 - i));
export const isHQ: readonly boolean[] = range(60).map((i) => [1, 3, 56, 58].includes(i));

const inside = (r: number, c: number) => r >= 0 && r < 12 && c >= 0 && c < 5;
/** Between the middle rows only the outer and centre columns are connected. */
const mountain = (i: number, j: number) => Math.min(i, j) >= 25 && Math.min(i, j) < 30 && Math.max(i, j) >= 30 && (i % 5) % 2 === 1;
export const ROADS: readonly number[][] = range(60).map((i) => {
  const [r, c] = [Math.floor(i / 5), i % 5];
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if ((!dr && !dc) || !inside(r + dr, c + dc)) continue;
      const j = at(r + dr, c + dc);
      if (dr && dc ? isCamp[i] || isCamp[j] : !mountain(i, j)) out.push(j);
    }
  }
  return out;
});
const railRow = (r: number) => r === 1 || r === 5 || r === 6 || r === 10;
/** Next railway post to the right, below, left and above; -1 where the track ends. */
export const RAILS: readonly number[][] = range(60).map((i) => {
  const [r, c] = [Math.floor(i / 5), i % 5];
  const down = (row: number) => (c % 4 === 0 && row >= 1 && row < 10) || (c === 2 && row === 5);
  return [railRow(r) && c < 4 ? i + 1 : -1, down(r) ? i + 5 : -1, railRow(r) && c > 0 ? i - 1 : -1, down(r - 1) ? i - 5 : -1];
});

/** Result of `a` attacking `d`. In flip mode a mine goes off only once, so that it can always be cleared. */
export function fight(a: number, d: number, flip: boolean): Outcome {
  if (d === FLAG) return 'a';
  if (a === BOMB || d === BOMB) return 'none';
  if (d === MINE) return a === ENGINEER ? 'a' : flip ? 'none' : 'd';
  return a === d ? 'none' : a > d ? 'a' : 'd';
}

// ---- Compact board shared by the rules and the AI ----
// 0 = empty, DOWN = face-down piece, otherwise side * 16 + kind.
const DOWN = 127;
type Codes = Int8Array;
const sideOf = (code: number) => code >> 4;
const kindOf = (code: number) => code & 15;

const seen = new Int32Array(60);
let stamp = 0;
const queue = new Int8Array(60);

/** Posts a piece can get to. Pieces in the way stop it, and count as reached themselves. */
function reach(b: Codes, from: number, engineer: boolean, out: number[]): void {
  out.length = 0;
  seen[from] = ++stamp;
  for (const j of ROADS[from]) {
    seen[j] = stamp;
    out.push(j);
  }
  const rails = RAILS[from];
  if (!engineer) {
    for (let d = 0; d < 4; d++) {
      for (let j = rails[d]; j >= 0; j = RAILS[j][d]) {
        if (seen[j] !== stamp) {
          seen[j] = stamp;
          out.push(j);
        }
        if (b[j]) break;
      }
    }
    return;
  }
  const ride = ++stamp;
  const near = out.length;
  seen[from] = ride;
  queue[0] = from;
  for (let head = 0, tail = 1; head < tail; head++) {
    for (const j of RAILS[queue[head]]) {
      if (j < 0 || seen[j] === ride) continue;
      seen[j] = ride;
      let known = false;
      for (let k = 0; k < near; k++) if (out[k] === j) known = true;
      if (!known) out.push(j);
      if (!b[j]) queue[tail++] = j;
    }
  }
}

interface Field {
  b: Codes;
  flip: boolean;
  /** Mines each side has lost, by side number. */
  mines: number[];
  /** Whether face-down pieces are left to turn over. */
  spare: boolean;
}

const buffer: number[] = [];
/** Moves as from * 64 + to. */
function fieldMoves(f: Field, side: number, fightsOnly: boolean): number[] {
  const out: number[] = [];
  const { b, flip } = f;
  for (let i = 0; i < 60; i++) {
    const code = b[i];
    if (!code || code === DOWN || sideOf(code) !== side) continue;
    const k = kindOf(code);
    if (k === FLAG || k === MINE || (!flip && isHQ[i])) continue;
    reach(b, i, k === ENGINEER, buffer);
    for (const j of buffer) {
      const target = b[j];
      if (!target) {
        if (!fightsOnly) out.push(i * 64 + j);
      } else if (target !== DOWN && sideOf(target) !== side && !isCamp[j]) {
        if (flip && kindOf(target) === FLAG && f.mines[3 - side] < 3) continue;
        out.push(i * 64 + j);
      }
    }
  }
  return out;
}

const minesLost = (s: JunqiState) => [0, 1, 2].map((o) => s.dead.filter((p) => p.o === o && p.k === MINE).length);
const fieldOf = (s: JunqiState): Field => ({
  b: Int8Array.from(s.cells, (p) => (!p ? 0 : s.mode === 'flip' && !p.up ? DOWN : p.o * 16 + p.k)),
  flip: s.mode === 'flip',
  mines: minesLost(s),
  spare: s.mode === 'flip' && s.cells.some((p) => p && !p.up),
});

// ---- Setting up ----

export function newFlip(rng: Rng = Math.random): JunqiState {
  const army = shuffled(([1, 2] as const).flatMap((o) => ARMY.map((k) => ({ o, k, up: false, mask: ALL }))), rng);
  let n = 0;
  return {
    mode: 'flip', cells: isCamp.map((camp) => (camp ? null : army[n++])),
    dead: [], turn: 1, starter: 0, result: 0, quiet: 0, last: null,
  };
}

/** One side's 30 posts, front row first and seen from behind; -1 marks a camp. */
export type Layout = readonly number[];
const layoutSpots = range(30).filter((i) => !isCamp[30 + i]);
/** Board index of a layout post. */
export const postOf = (side: Side, i: number) => (side === 1 ? 30 + i : 29 - i);

/** Kinds that may be set up at a layout post. */
function allowed(i: number): number {
  let mask = ALL;
  if (i !== 26 && i !== 28) mask &= ~(1 << FLAG);
  if (i < 20) mask &= ~(1 << MINE);
  if (i < 5) mask &= ~(1 << BOMB);
  return mask;
}
export const validLayout = (l: Layout): boolean =>
  Array.isArray(l) && l.length === 30 &&
  l.every((k, i) => (isCamp[30 + i] ? k === -1 : k >= 0 && k < 12 && (allowed(i) >> k) % 2 === 1)) &&
  COUNTS.every((n, k) => l.filter((x) => x === k).length === n);

export function swapLayout(l: Layout, i: number, j: number): Layout | null {
  const next = [...l];
  [next[i], next[j]] = [l[j], l[i]];
  return validLayout(next) ? next : null;
}

export function randomLayout(rng: Rng = Math.random): Layout {
  const l = Array<number>(30).fill(-1);
  const free = new Set(layoutSpots);
  const put = (i: number, k: number) => {
    l[i] = k;
    free.delete(i);
  };
  const flag = pick([26, 28], rng);
  put(flag, FLAG);
  const guards = shuffled([flag - 5, flag - 1, flag + 1], rng).slice(0, rng() < 0.55 ? 3 : 2);
  guards.forEach((i) => put(i, MINE));
  if (guards.length < 3) put(pick([...free].filter((i) => i >= 20), rng), MINE);
  shuffled([...free].filter((i) => i >= 5 && i < 20), rng).slice(0, 2).forEach((i) => put(i, BOMB));
  // Pieces in a headquarters cannot move, so a weak one goes there.
  if (free.has(54 - flag)) put(54 - flag, pick([2, 3], rng));
  const left = [...ARMY];
  l.forEach((k) => k >= 0 && left.splice(left.indexOf(k), 1));
  const noisy = (items: number[], value: (x: number) => number) =>
    items.map((x) => [x, value(x)] as const).sort((a, b) => b[1] - a[1]).map(([x]) => x);
  const spots = noisy([...free], (i) => -Math.floor(i / 5) + rng() * 4);
  noisy(left, (k) => (k === ENGINEER ? -2 : k) + rng() * 7).forEach((k, n) => put(spots[n], k));
  return l;
}

export function newDark(red: Layout, blue: Layout): JunqiState {
  const cells = Array<Piece | null>(60).fill(null);
  ([[1, red], [2, blue]] as const).forEach(([o, l]) =>
    l.forEach((k, i) => {
      if (k >= 0) cells[postOf(o, i)] = { o, k, up: false, mask: allowed(i) };
    }),
  );
  return { mode: 'dark', cells, dead: [], turn: 1, starter: 1, result: 0, quiet: 0, last: null };
}

// ---- Playing ----

export function junqiMoves(s: JunqiState): JunqiMove[] {
  if (s.result) return [];
  const flips = s.mode === 'flip' ? range(60).filter((i) => s.cells[i] && !s.cells[i]!.up).map((i) => ({ from: i, to: i })) : [];
  if (!s.starter) return flips;
  return [...flips, ...fieldMoves(fieldOf(s), s.turn, false).map((m) => ({ from: m >> 6, to: m & 63 }))];
}

const kindsWhere = (ok: (k: number) => boolean) => range(12).reduce((mask, k) => (ok(k) ? mask | (1 << k) : mask), 0);

export function moveJunqi(s: JunqiState, { from, to }: JunqiMove): JunqiState {
  const cells = [...s.cells];
  const dead = [...s.dead];
  const piece = cells[from]!;
  const by = !s.starter ? piece.o : s.turn;
  const other: Side = by === 1 ? 2 : 1;
  let result: JunqiState['result'] = 0;
  let quiet = 0;
  let last: JunqiState['last'];
  if (from === to) {
    cells[from] = { ...piece, up: true };
    last = { from, to, by, attacker: piece.k };
  } else {
    const target = cells[to];
    let mask = piece.mask & ~((1 << FLAG) | (1 << MINE));
    const plain: number[] = [];
    reach(fieldOf(s).b, from, false, plain);
    if (!plain.includes(to)) mask = 1 << ENGINEER;
    const mover = { ...piece, mask };
    cells[from] = null;
    cells[to] = mover;
    last = { from, to, by, attacker: piece.k };
    quiet = s.quiet + 1;
    if (target) {
      quiet = 0;
      const flip = s.mode === 'flip';
      const out = fight(piece.k, target.k, flip);
      // Each side learns what the result says about the piece it cannot see.
      const a = { ...mover, mask: mask & kindsWhere((k) => fight(k, target.k, flip) === out) };
      const d = { ...target, mask: target.mask & kindsWhere((k) => fight(piece.k, k, flip) === out) };
      cells[to] = out === 'a' ? a : out === 'd' ? d : null;
      const fallen = [...(out !== 'a' ? [a] : []), ...(out !== 'd' ? [d] : [])];
      last = { ...last, out, defender: target.k };
      if (target.k === FLAG) result = by;
      for (const p of fallen) {
        const lead = 1 << COMMANDER;
        // A side that loses its commander has to show its flag.
        if (p.k === COMMANDER) {
          p.mask = lead;
          if (s.mode === 'dark') last.flagShown = true;
          cells.forEach((q, i) => {
            if (q && q.o === p.o && s.mode === 'dark') {
              cells[i] = q.k === FLAG ? { ...q, up: true, mask: 1 << FLAG } : { ...q, mask: q.mask & ~lead & ~(1 << FLAG) };
            }
          });
        } else p.mask &= ~lead;
        dead.push(p);
      }
    }
  }
  const next: JunqiState = { ...s, cells, dead, turn: other, starter: s.starter || by, result, quiet, last };
  if (!result && !junqiMoves(next).length) next.result = junqiMoves({ ...next, turn: by }).length ? by : 3;
  else if (!result && quiet >= QUIET_LIMIT[s.mode]) next.result = 3;
  return next;
}

// ---- AI ----

const VALUE = [0, 24, 11, 16, 24, 34, 46, 60, 75, 92, 44, 20];
const WIN = 10000;

/** Number of moves between posts on an empty board. */
const DIST: readonly Uint8Array[] = range(60).map((from) => {
  const dist = new Uint8Array(60).fill(99);
  const empty = new Int8Array(60);
  dist[from] = 0;
  const todo = [from];
  const out: number[] = [];
  for (const i of todo) {
    reach(empty, i, false, out);
    for (const j of out) {
      if (dist[j] < 99) continue;
      dist[j] = dist[i] + 1;
      todo.push(j);
    }
  }
  return dist;
});

const posts: number[][] = [[], [], []];
function evaluate(f: Field, side: number): number {
  const { b } = f;
  posts[1].length = posts[2].length = 0;
  for (let i = 0; i < 60; i++) if (b[i] && b[i] !== DOWN) posts[sideOf(b[i])].push(i);
  let total = 0;
  for (let o = 1; o <= 2; o++) {
    const foe = posts[3 - o];
    let v = 0;
    for (const i of posts[o]) {
      const k = kindOf(b[i]);
      v += VALUE[k];
      if (k === FLAG || k === MINE) continue;
      if (isCamp[i]) v += 1.5;
      if (!f.flip && isHQ[i]) {
        v -= VALUE[k] * 0.4;
        continue;
      }
      // Pull towards the most rewarding target this piece can beat.
      let lure = 0;
      for (const j of foe) {
        const e = kindOf(b[j]);
        let gain: number;
        if (e === FLAG) gain = f.flip && f.mines[3 - o] < 3 ? 0 : 90;
        else if (k === BOMB) gain = (VALUE[e] - VALUE[BOMB]) * 0.6;
        else if (isCamp[j] || fight(k, e, f.flip) === 'd') continue;
        else if (e === MINE) gain = k === ENGINEER ? 34 : f.flip ? 34 - VALUE[k] : 0;
        else gain = k === e ? 2 : VALUE[e] * 0.5;
        const pull = gain * Math.max(1, 11 - DIST[i][j]);
        if (pull > lure) lure = pull;
      }
      v += lure * 0.04;
    }
    total += o === side ? v : -v;
  }
  return total;
}

interface Clock {
  end: number;
  nodes: number;
  out: boolean;
}

/** A win now is better than the same win later. */
const later = (v: number) => (Math.abs(v) > WIN / 2 ? v - Math.sign(v) * 50 : v);

/** Plays `m` on the field, runs `then`, and takes the move back. */
function attempt(f: Field, side: number, m: number, then: () => number): number {
  const { b, mines } = f;
  const [from, to] = [m >> 6, m & 63];
  const [mine, theirs] = [b[from], b[to]];
  b[from] = 0;
  let v: number;
  if (!theirs) {
    b[to] = mine;
    v = later(then());
  } else {
    const e = kindOf(theirs);
    const out = fight(kindOf(mine), e, f.flip);
    if (e === FLAG) v = WIN;
    else {
      b[to] = out === 'a' ? mine : out === 'd' ? theirs : 0;
      const dug = e === MINE && out !== 'd';
      if (dug) mines[3 - side]++;
      v = later(then());
      if (dug) mines[3 - side]--;
    }
  }
  b[from] = mine;
  b[to] = theirs;
  return v;
}

const gainOf = ({ b, flip }: Field, m: number) => {
  const e = b[m & 63];
  if (!e) return 0;
  const [k, d] = [kindOf(b[m >> 6]), kindOf(e)];
  const out = fight(k, d, flip);
  return (d === FLAG ? WIN : out !== 'd' ? VALUE[d] + 1 : 0) - (out !== 'a' ? VALUE[k] : 0);
};

/** From the point of view of `side`, who is to move. Below depth 0 only good captures are followed. */
function search(f: Field, side: number, depth: number, alpha: number, beta: number, clock: Clock): number {
  if ((++clock.nodes & 63) === 0 && Date.now() > clock.end) clock.out = true;
  if (clock.out) return 0;
  const calm = depth <= 0;
  let best = -WIN - depth;
  if (calm || f.spare) {
    best = evaluate(f, side);
    if (best >= beta || depth <= -3) return best;
    if (best > alpha) alpha = best;
  }
  const moves = fieldMoves(f, side, calm)
    .map((m) => [m, gainOf(f, m)] as const)
    .filter(([, gain]) => !calm || gain > 0)
    .sort((a, b) => b[1] - a[1]);
  for (const [m] of moves) {
    const v = attempt(f, side, m, () => -search(f, 3 - side, depth - 1, -beta, -alpha, clock));
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta || clock.out) break;
  }
  return best;
}

/** One way the opponent's army could be made up, in keeping with everything seen so far. */
export function guessArmy(s: JunqiState, foe: Side, rng: Rng = Math.random): Map<number, number> {
  const posted = range(60).filter((i) => s.cells[i]?.o === foe);
  const masks = [...posted.map((i) => s.cells[i]!.mask), ...s.dead.filter((p) => p.o === foe).map((p) => p.mask)];
  const order = shuffled(range(masks.length), rng);
  const taken = Array<number>(masks.length).fill(-1);
  const kinds = [FLAG, MINE, MINE, MINE, ...shuffled(ARMY.filter((k) => k !== FLAG && k !== MINE), rng)];
  // Bipartite matching: a kind may push an earlier one to another piece.
  const place = (n: number, tried: Set<number>): boolean => {
    for (const p of order) {
      if (!((masks[p] >> kinds[n]) & 1) || tried.has(p)) continue;
      tried.add(p);
      if (taken[p] < 0 || place(taken[p], tried)) {
        taken[p] = n;
        return true;
      }
    }
    return false;
  };
  kinds.forEach((_, n) => place(n, new Set()));
  return new Map(posted.map((i, p) => [i, kinds[taken[p]]]));
}

export function junqiAI(s: JunqiState, level: number, rng: Rng = Math.random, budget = 700): JunqiMove {
  const all = shuffled(junqiMoves(s), rng);
  if (!s.starter || all.length === 1) return all[0];
  const side = s.turn;
  const foe: Side = side === 1 ? 2 : 1;
  const clock: Clock = { end: Date.now() + budget, nodes: 0, out: false };
  const flip = s.mode === 'flip';
  const moves = all.filter((m) => m.from !== m.to);
  const flips = all.filter((m) => m.from === m.to);
  const totals = new Map<JunqiMove, number>(all.map((m) => [m, 0]));
  const depth = level === 3 ? 2 : level === 2 ? 1 : 0;
  const rate = (f: Field, m: JunqiMove, d: number) => attempt(f, side, m.from * 64 + m.to, () => -search(f, foe, d, -Infinity, Infinity, clock));

  let rounds = 0;
  if (flip) {
    const f = fieldOf(s);
    for (let d = 0; d <= depth && !clock.out; d++) {
      const values = moves.map((m) => rate(f, m, d));
      if (!clock.out) moves.forEach((m, k) => totals.set(m, values[k]));
    }
    // What a flip is worth on average, given the pieces that have not been seen yet.
    const hidden = s.cells.filter((p) => p && !p.up).map((p) => p!.o * 16 + p!.k);
    const tries = Math.min(hidden.length, level === 1 ? 3 : 10);
    const draw = shuffled(hidden, rng).slice(0, tries);
    const late: Clock = { end: Date.now() + budget / 2, nodes: 0, out: false };
    for (const m of flips) {
      let sum = 0;
      for (const code of draw) {
        f.b[m.from] = code;
        // The piece itself is no gain: it was there all along.
        const worth = VALUE[kindOf(code)] * (sideOf(code) === side ? 1 : -1);
        sum += -search(f, foe, 0, -Infinity, Infinity, late) - worth;
      }
      f.b[m.from] = DOWN;
      totals.set(m, late.out ? -WIN : sum / tries + 1 + s.quiet * 0.7);
    }
    rounds = 1;
  } else {
    const samples = [0, 1, 8, 40][level];
    while (rounds < samples && !clock.out) {
      const f = fieldOf(s);
      guessArmy(s, foe, rng).forEach((k, i) => (f.b[i] = foe * 16 + k));
      // Only the change counts, and no single guess may outweigh all the others.
      const now = evaluate(f, side);
      const rateAll = (d: number) =>
        moves.map((m) => (f.b[m.to] === foe * 16 + FLAG ? 600 : Math.max(-300, Math.min(300, rate(f, m, d) - now))));
      let values = rateAll(level === 3 ? 1 : 0);
      if (clock.out) {
        if (rounds) break;
        clock.end = Infinity;
        clock.out = false;
        values = rateAll(0);
        clock.out = true;
      }
      moves.forEach((m, k) => totals.set(m, totals.get(m)! + values[k]));
      rounds++;
    }
  }
  const noise = level === 1 ? 14 : 0.6;
  let choice = all[0];
  let best = -Infinity;
  for (const [m, sum] of totals) {
    // The longer nothing happens, the less the AI likes to shuffle back and forth.
    const idle = !s.cells[m.to] && s.quiet > 6 ? rng() * Math.min(6, s.quiet / 8) : 0;
    const v = sum / Math.max(1, rounds) + rng() * noise + idle;
    if (v > best) [best, choice] = [v, m];
  }
  return choice;
}
