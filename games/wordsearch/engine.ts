import type { Language } from '../../shared/i18n';
import { pick, randInt, range, shuffled, type Rng } from '../../shared/util';
import { wordsFor } from '../../shared/words';

export interface WordSearch {
  n: number;
  letters: string[];
  words: { word: string; cells: number[] }[];
}

/** Words run right, down or diagonally down; larger grids add the reverse directions. */
export function generateSearch(lang: Language, n: number, rng: Rng = Math.random): WordSearch {
  const forward = [[0, 1], [1, 0], [1, 1]];
  const dirs = n >= 10 ? [...forward, [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]] : forward;
  const grid: string[] = range(n * n).map(() => '');
  const words: WordSearch['words'] = [];
  const target = n;
  for (const word of shuffled(wordsFor(lang, lang === 'zh' || lang === 'ko' ? 2 : 3, n), rng)) {
    if (words.length === target) break;
    // Skip words that contain each other: finding one would find both.
    if (words.some((w) => w.word.includes(word) || word.includes(w.word))) continue;
    for (let k = 0; k < 60; k++) {
      const [dr, dc] = pick(dirs, rng);
      const [r, c] = [randInt(n, rng), randInt(n, rng)];
      const [r2, c2] = [r + dr * (word.length - 1), c + dc * (word.length - 1)];
      if (r2 < 0 || c2 < 0 || r2 >= n || c2 >= n) continue;
      const cells = [...word].map((_, i) => (r + dr * i) * n + c + dc * i);
      if (!cells.every((x, i) => !grid[x] || grid[x] === word[i])) continue;
      cells.forEach((x, i) => (grid[x] = word[i]));
      words.push({ word, cells });
      break;
    }
  }
  const filler = [...wordsFor(lang).join('')];
  return { n, words, letters: grid.map((ch) => ch || pick(filler, rng)) };
}

/** Straight line of cells between two cells, or null when they are not aligned. */
export function lineBetween(n: number, a: number, b: number): number[] | null {
  const dr = Math.floor(b / n) - Math.floor(a / n);
  const dc = (b % n) - (a % n);
  if (dr && dc && Math.abs(dr) !== Math.abs(dc)) return null;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  return range(steps + 1).map((k) => a + k * (Math.sign(dr) * n + Math.sign(dc)));
}

/** Index of the listed word spelled by a line in either direction, or -1. */
export function matchLine(p: WordSearch, line: readonly number[]): number {
  const text = line.map((i) => p.letters[i]).join('');
  const back = [...text].reverse().join('');
  return p.words.findIndex((w) => w.word === text || w.word === back);
}
