import type { Language } from '../../shared/i18n';
import { pick, range, shuffled, type Rng } from '../../shared/util';
import { anagramWords } from '../../shared/words';

export const DURATION = 120;
export interface Anagram {
  word: string;
  /** Shuffled characters of the word. */
  tiles: string[];
}

export function newAnagram(lang: Language, avoid: readonly string[] = [], rng: Rng = Math.random): Anagram {
  const all = anagramWords(lang);
  const fresh = all.filter((w) => !avoid.includes(w));
  const word = pick(fresh.length ? fresh : all, rng);
  let tiles = shuffled([...word], rng);
  while (tiles.join('') === word) tiles = shuffled([...word], rng);
  return { word, tiles };
}

/** Accepts the word itself and any other listed word made of the same letters. */
export const anagramSolved = (a: Anagram, lang: Language, picked: readonly number[]): boolean => {
  if (picked.length !== a.tiles.length) return false;
  const text = picked.map((i) => a.tiles[i]).join('');
  return text === a.word || anagramWords(lang).includes(text);
};

/** Tile order that continues the correct start of the word by one more letter. */
export function anagramHint(a: Anagram, picked: readonly number[]): number[] {
  const good: number[] = [];
  for (const [k, i] of picked.entries()) {
    if (a.tiles[i] !== a.word[k]) break;
    good.push(i);
  }
  const next = range(a.tiles.length).find((i) => !good.includes(i) && a.tiles[i] === a.word[good.length]);
  return next === undefined ? good : [...good, next];
}
