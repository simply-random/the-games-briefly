import { range } from '../../shared/util';
import { edgesOf, type Slitherlink } from './engine';

const N = 3;
const { ofCell, count } = edgesOf(N);
/** The loop runs around these squares: a C open to the right. */
const INSIDE = [0, 1, 3, 6, 7];
const loop = range(count).map((e) => ofCell.filter((list, i) => list.includes(e) && INSIDE.includes(i)).length === 1);
export const PUZZLE: Slitherlink = { n: N, loop, clues: ofCell.map((list) => list.filter((e) => loop[e]).length) };

const between = (a: number, b: number) => ofCell[a].find((e) => ofCell[b].includes(e))!;
const first = [between(4, 1), between(4, 3), between(4, 7)];
const second = [between(1, 2), between(7, 8)];
const rest = range(count).filter((e) => loop[e] && !first.includes(e) && !second.includes(e));
const lines = (edges: number[]) => edges.map((e) => [e, 1] as const);

export const START = loop.map(() => 0);
export const STEPS = [
  { text: 'tut.slitherlink.1', goal: lines(first) },
  { text: 'tut.slitherlink.2', goal: lines(second) },
  { text: 'tut.slitherlink.3', goal: lines(rest) },
] as const;

/** Whether an edge of this puzzle is horizontal. */
export const isFlat = (e: number): boolean => e < N * (N + 1);
