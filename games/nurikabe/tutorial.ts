import type { Nurikabe } from './engine';

const SEA = [2, 3, 4, 5, 7];
export const PUZZLE: Nurikabe = {
  n: 3,
  clues: [2, 0, 0, 0, 0, 0, 1, 0, 1],
  sea: Array.from({ length: 9 }, (_, i) => SEA.includes(i)),
};
export const START = PUZZLE.clues.map(() => 0);
export const STEPS = [
  { text: 'tut.nurikabe.1', goal: [[3, 1], [5, 1], [7, 1]] },
  { text: 'tut.nurikabe.2', goal: [[1, 2]] },
  { text: 'tut.nurikabe.3', goal: [[2, 1], [4, 1]] },
] as const;
