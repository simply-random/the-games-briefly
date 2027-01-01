import { isRed, lowRank, newDeck, suitOf, type Card } from '../../shared/cards';
import { range, sum, type Rng } from '../../shared/util';

export interface YukonCard {
  c: Card;
  up: boolean;
}
export interface YukonState {
  cols: YukonCard[][];
  /** Cards on each suit's foundation, built up from the ace. */
  home: number[];
  moves: number;
}
/** A card with everything on top of it moves to a column, or a top card to its foundation (`to` = -1). */
export interface YukonMove {
  col: number;
  at: number;
  to: number;
}

export function newYukon(rng: Rng = Math.random): YukonState {
  const deck = newDeck(rng);
  const cols = range(7).map((k) => range(k ? k + 5 : 1).map((i) => ({ c: deck.pop()!, up: i >= k })));
  return { cols, home: [0, 0, 0, 0], moves: 0 };
}

export function canMove(s: YukonState, { col, at, to }: YukonMove): boolean {
  const card = s.cols[col]?.[at];
  if (!card?.up || col === to) return false;
  if (to < 0) return at === s.cols[col].length - 1 && s.home[suitOf(card.c)] === lowRank(card.c) - 1;
  const top = s.cols[to][s.cols[to].length - 1];
  return top ? isRed(top.c) !== isRed(card.c) && lowRank(top.c) === lowRank(card.c) + 1 : lowRank(card.c) === 13;
}

export function moveYukon(s: YukonState, m: YukonMove): YukonState | null {
  if (!canMove(s, m)) return null;
  const moving = s.cols[m.col].slice(m.at);
  const cols = s.cols.map((col, k) => {
    if (k === m.col) return col.slice(0, m.at).map((x, i) => (i === m.at - 1 ? { ...x, up: true } : x));
    return k === m.to ? [...col, ...moving] : col;
  });
  const home = m.to < 0 ? s.home.map((n, suit) => (suit === suitOf(moving[0].c) ? n + 1 : n)) : s.home;
  return { cols, home, moves: s.moves + 1 };
}

/** All moves, most useful first; moving a king between empty columns is left out. */
export function yukonMoves(s: YukonState): YukonMove[] {
  const rated: [number, YukonMove][] = [];
  s.cols.forEach((col, k) =>
    col.forEach((card, at) => {
      if (!card.up) return;
      for (let to = -1; to < 7; to++) {
        const m = { col: k, at, to };
        if (!canMove(s, m) || (to >= 0 && !at && !s.cols[to].length)) continue;
        const reveals = at > 0 && !col[at - 1].up;
        rated.push([to < 0 ? 3 : reveals ? 2 : at === 0 ? 1 : 0, m]);
      }
    }),
  );
  return rated.sort((a, b) => b[0] - a[0]).map(([, m]) => m);
}

export const yukonWon = (s: YukonState): boolean => sum(s.home) === 52;
const nextHome = (s: YukonState) => yukonMoves(s).find((m) => m.to < 0);

/** The next card to put away when all the rest can follow without any other move, else null. */
export function autoMove(s: YukonState): YukonMove | null {
  const first = nextHome(s);
  if (!first) return null;
  let cur = s;
  for (let m: YukonMove | undefined = first; m; m = nextHome(cur)) cur = moveYukon(cur, m)!;
  return yukonWon(cur) ? first : null;
}
