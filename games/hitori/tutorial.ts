import type { Hitori } from './engine';

export const PUZZLE: Hitori = {
  n: 3,
  digits: [1, 2, 1, 3, 3, 1, 2, 1, 2],
  shaded: Array.from({ length: 9 }, (_, i) => [2, 3, 8].includes(i)),
};
export const START = PUZZLE.digits.map(() => 0);
export const STEPS = [
  { text: 'tut.hitori.1', goal: [[2, 2]] },
  { text: 'tut.hitori.2', goal: [[1, 1], [5, 1]] },
  { text: 'tut.hitori.3', goal: [[3, 2]] },
  { text: 'tut.hitori.4', goal: [[8, 2]] },
] as const;
