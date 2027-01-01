import { negamax, SURE, type Rules } from '../../shared/search';
import { neighbors4, range, shuffled, type Rng } from '../../shared/util';

/** Half a xiangqi board, drawn upright: 8 rows of 4 squares. */
export const ROWS = 8;
export const COLS = 4;
export const SOLDIER = 1;
export const CANNON = 2;
export const GENERAL = 7;
/** A draw once this many turns pass without a capture or a flip. */
export const QUIET_LIMIT = 50;

export interface BanqiState {
  /** 0 = empty, otherwise colour × 10 + rank: 1 soldier, 2 cannon, 3 horse, 4 chariot, 5 elephant, 6 advisor, 7 general. */
  cells: readonly number[];
  up: readonly boolean[];
  /** Colour to move: 1 = red, 2 = black. Before the first flip it is not decided yet and `starter` is 0. */
  turn: 1 | 2;
  /** Colour of the player who made the first flip. */
  starter: 0 | 1 | 2;
  result: 0 | 1 | 2 | 3;
  last: BanqiMove | null;
  /** Piece taken by the last move, or 0. */
  taken: number;
  quiet: number;
  seen: readonly string[];
}
/** Flips have `from` equal to `to`. */
export interface BanqiMove {
  from: number;
  to: number;
}

/** How many pieces of each rank a side has. */
export const COUNTS = [0, 5, 2, 2, 2, 2, 2, 1];
const ARMY = [1, 2].flatMap((o) => COUNTS.flatMap((n, k) => range(n).map(() => o * 10 + k)));
const NEAR = range(32).map((i) => neighbors4(i, ROWS, COLS));
const RAYS: number[][][] = range(32).map((i) =>
  [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([dr, dc]) => {
    const out: number[] = [];
    for (let r = Math.floor(i / COLS) + dr, c = (i % COLS) + dc; r >= 0 && r < ROWS && c >= 0 && c < COLS; r += dr, c += dc) out.push(r * COLS + c);
    return out;
  }),
);
export const ownerOf = (x: number): number => Math.floor(x / 10);
export const rankOf = (x: number): number => x % 10;

export const newBanqi = (rng: Rng = Math.random): BanqiState => ({
  cells: shuffled(ARMY, rng), up: range(32).map(() => false), turn: 1, starter: 0, result: 0, last: null, taken: 0, quiet: 0, seen: [],
});

/** Whether rank `a` may take rank `d` on the next square. Cannons need a piece to jump over instead. */
export const beats = (a: number, d: number): boolean =>
  a !== CANNON && (a === SOLDIER ? d === SOLDIER || d === GENERAL : a >= d && !(a === GENERAL && d === SOLDIER));

interface Board {
  cells: readonly number[];
  up: readonly boolean[];
}
function steps({ cells, up }: Board, turn: number): BanqiMove[] {
  const out: BanqiMove[] = [];
  const quiet: BanqiMove[] = [];
  for (let from = 0; from < 32; from++) {
    const me = cells[from];
    if (!me || !up[from] || ownerOf(me) !== turn) continue;
    for (const to of NEAR[from]) {
      if (!cells[to]) quiet.push({ from, to });
      else if (up[to] && ownerOf(cells[to]) !== turn && beats(rankOf(me), rankOf(cells[to]))) out.push({ from, to });
    }
    if (rankOf(me) !== CANNON) continue;
    for (const ray of RAYS[from]) {
      let screens = 0;
      for (const to of ray) {
        if (!cells[to]) continue;
        if (screens++ === 1) {
          if (up[to] && ownerOf(cells[to]) !== turn) out.push({ from, to });
          break;
        }
      }
    }
  }
  out.sort((a, b) => rankOf(cells[b.to]) - rankOf(cells[a.to]));
  return [...out, ...quiet];
}
export const hiddenSquares = (s: Board): number[] => range(32).filter((i) => s.cells[i] && !s.up[i]);

export function banqiMoves(s: BanqiState): BanqiMove[] {
  if (s.result) return [];
  const flips = hiddenSquares(s).map((i) => ({ from: i, to: i }));
  return s.starter ? [...steps(s, s.turn), ...flips] : flips;
}

const keyOf = (s: Board, turn: number) => `${turn}${s.cells.join()}`;

export function moveBanqi(s: BanqiState, m: BanqiMove): BanqiState {
  const cells = [...s.cells];
  const up = [...s.up];
  let { turn, starter } = s;
  let taken = 0;
  if (m.from === m.to) {
    up[m.from] = true;
    if (!starter) turn = starter = ownerOf(cells[m.from]) as 1 | 2;
  } else {
    taken = cells[m.to];
    cells[m.to] = cells[m.from];
    up[m.to] = true;
    cells[m.from] = 0;
    up[m.from] = false;
  }
  const other = turn === 1 ? 2 : 1;
  const calm = m.from !== m.to && !taken;
  const quiet = calm ? s.quiet + 1 : 0;
  const key = keyOf({ cells, up }, other);
  const seen = calm ? [...s.seen, key] : [key];
  const stuck = !hiddenSquares({ cells, up }).length && !steps({ cells, up }, other).length;
  const gone = !cells.some((x) => ownerOf(x) === other);
  const draw = quiet >= QUIET_LIMIT || seen.filter((k) => k === key).length >= 3;
  return { cells, up, turn: other, starter, result: stuck || gone ? turn : draw ? 3 : 0, last: m, taken, quiet, seen };
}

/** What the AI may reason about: the board with hidden pieces marked as unknown. */
interface View extends Board {
  turn: 1 | 2;
  result: 0 | 1 | 2 | 3;
  hidden: number;
}
const UNKNOWN = 99;
const PASS: BanqiMove = { from: -1, to: -1 };
/** Worth of each rank; generals lose value while soldiers can take them. */
const VALUE = [0, 90, 260, 180, 270, 380, 560, 800];

function viewOf(s: BanqiState): View {
  return {
    cells: s.cells.map((x, i) => (x && !s.up[i] ? UNKNOWN : x)), up: s.up, turn: s.turn, result: 0, hidden: hiddenSquares(s).length,
  };
}
const RULES: Rules<View, BanqiMove> = {
  // While pieces are hidden, a side can always flip one instead of moving; the search treats that as waiting.
  moves: (s) => (s.hidden ? [...steps(s, s.turn), PASS] : steps(s, s.turn)),
  loud: (s) => steps(s, s.turn).filter((m) => s.cells[m.to]),
  play: (s, m) => {
    const turn = s.turn === 1 ? 2 : 1;
    if (m.from < 0) return { ...s, turn };
    const cells = [...s.cells];
    const up = [...s.up];
    cells[m.to] = cells[m.from];
    cells[m.from] = 0;
    up[m.to] = true;
    up[m.from] = false;
    const gone = !s.hidden && (!cells.some((x) => ownerOf(x) === turn) || !steps({ cells, up }, turn).length);
    return { cells, up, turn, hidden: s.hidden, result: gone ? s.turn : 0 };
  },
  worth: (s) => {
    let v = 0;
    const mine: number[] = [];
    const theirs: number[] = [];
    s.cells.forEach((x, i) => {
      if (!x || !s.up[i]) return;
      const own = ownerOf(x) === s.turn;
      v += own ? VALUE[rankOf(x)] : -VALUE[rankOf(x)];
      (own ? mine : theirs).push(i);
    });
    // Without hidden pieces the stronger side has to close in.
    if (s.hidden < 6 && v) {
      const [hunters, prey, sign] = v > 0 ? [mine, theirs, 1] : [theirs, mine, -1];
      for (const p of prey) {
        let near = 12;
        for (const h of hunters) {
          if (!beats(rankOf(s.cells[h]), rankOf(s.cells[p]))) continue;
          near = Math.min(near, Math.abs((h >> 2) - (p >> 2)) + Math.abs((h & 3) - (p & 3)));
        }
        v += sign * (12 - near) * 4;
      }
    }
    return v;
  },
};

/** Hidden pieces by kind, which both players can work out from what is open and captured. */
function hiddenKinds(s: BanqiState): [number, number][] {
  const counts = new Map<number, number>();
  for (const i of hiddenSquares(s)) counts.set(s.cells[i], (counts.get(s.cells[i]) ?? 0) + 1);
  return [...counts].sort((a, b) => a[0] - b[0]);
}

export function banqiAI(s: BanqiState, level: number, rng: Rng = Math.random, budget = 800): BanqiMove {
  const view = viewOf(s);
  const flips = shuffled(hiddenSquares(s), rng);
  const moves = s.starter ? shuffled(steps(view, s.turn), rng) : [];
  const flipAt = (i: number): BanqiMove => ({ from: i, to: i });
  if (!s.starter || (!moves.length && level === 1)) return flipAt(flips[0]);
  if (level === 1 && rng() < 0.3) return rng() < 0.5 && flips.length ? flipAt(flips[0]) : moves[0];
  const end = Date.now() + budget;
  const kinds = hiddenKinds(s);
  const total = flips.length;
  // Each flip is an average over what may turn up, looked at one reply deep.
  const rated: [BanqiMove, number][] = flips.map((i) => {
    let v = 0;
    for (const [x, n] of kinds) {
      const cells = [...view.cells];
      const up = [...view.up];
      cells[i] = x;
      up[i] = true;
      const next: View = { cells, up, turn: s.turn === 1 ? 2 : 1, result: 0, hidden: total - 1 };
      v -= (n / total) * negamax(RULES, next, level === 1 ? 0 : 1, -Infinity, Infinity, Infinity, 2);
    }
    return [flipAt(i), v + (level > 1 ? 8 : 0)];
  });
  const bestFlip = rated.sort((a, b) => b[1] - a[1])[0];
  let choice = moves[0] ?? bestFlip[0];
  let order = moves;
  for (let depth = 1; depth <= [0, 1, 3, 14][level]; depth++) {
    const values: [BanqiMove, number][] = [];
    let alpha = -Infinity;
    for (const m of order) {
      const next = RULES.play(view, m);
      let v = -negamax(RULES, next, depth - 1, -Infinity, 200 - alpha, end);
      if (Date.now() > end) return choice;
      if (!s.cells[m.to] && s.seen.includes(keyOf(afterStep(s, m), next.turn))) v = v / 2 - 60;
      values.push([m, v]);
      alpha = Math.max(alpha, v);
    }
    values.sort((a, b) => b[1] - a[1]);
    order = values.map(([m]) => m);
    choice = bestFlip && (!values.length || bestFlip[1] > values[0][1]) ? bestFlip[0] : order[0];
    if (!values.length || Math.abs(values[0][1]) > SURE) break;
  }
  return choice;
}
function afterStep(s: BanqiState, m: BanqiMove): Board {
  const cells = [...s.cells];
  cells[m.to] = cells[m.from];
  cells[m.from] = 0;
  return { cells, up: s.up };
}
