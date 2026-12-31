import type { Language } from '../../shared/i18n';
import { pick, range, shuffled, type Rng } from '../../shared/util';
import { wordsFor } from '../../shared/words';

export interface LetterGrid {
  n: number;
  letters: string[];
  /** Hidden words, longest first, each traceable through neighbouring cells. */
  words: string[];
}

export const touching = (n: number, a: number, b: number): boolean =>
  a !== b && Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= 1 && Math.abs((a % n) - (b % n)) <= 1;

/** A path that spells the word without reusing a cell; empty cells match anything. */
export function tracePath(n: number, letters: readonly string[], word: string, order = range(n * n)): number[] | null {
  const path: number[] = [];
  const visit = (k: number): boolean => {
    if (k === word.length) return true;
    for (const i of order) {
      if (path.includes(i) || (letters[i] && letters[i] !== word[k]) || (k > 0 && !touching(n, path[k - 1], i))) continue;
      path.push(i);
      if (visit(k + 1)) return true;
      path.pop();
    }
    return false;
  };
  return visit(0) ? path : null;
}

export function generateLetters(lang: Language, n: number, rng: Rng = Math.random): LetterGrid {
  const short = lang === 'zh' || lang === 'ko';
  const pool = wordsFor(lang, short ? 2 : 3, n + 2);
  const letters = range(n * n).map(() => '');
  for (const word of shuffled(pool, rng)) {
    if (letters.every(Boolean)) break;
    const path = tracePath(n, letters, word, shuffled(range(n * n), rng));
    path?.forEach((i, k) => (letters[i] = word[k]));
  }
  const filler = [...pool.join('')];
  const full = letters.map((ch) => ch || pick(filler, rng));
  const words = pool
    .filter((w) => tracePath(n, full, w))
    .sort((a, b) => b.length - a.length || a.localeCompare(b));
  return { n, letters: full, words };
}
