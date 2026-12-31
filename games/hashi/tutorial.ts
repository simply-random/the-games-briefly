import { findLinks, type Hashi } from './engine';

const islands = [0, 3, 12, 15];
const links = findLinks(4, islands);
const link = (a: number, b: number) => links.findIndex((l) => l.a === a && l.b === b);
const FIRST = [[link(0, 1), 2], [link(0, 2), 2]] as const;
const SECOND = [[link(1, 3), 1]] as const;

export const START = links.map(() => 0);
export const PUZZLE: Hashi = {
  n: 4,
  islands,
  need: [4, 3, 2, 1],
  links,
  solution: links.map((_, i) => [...FIRST, ...SECOND].find(([k]) => k === i)?.[1] ?? 0),
};
export const STEPS = [
  { text: 'tut.hashi.1', goal: FIRST },
  { text: 'tut.hashi.2', goal: SECOND },
] as const;
