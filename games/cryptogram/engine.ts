import type { Language } from '../../shared/i18n';
import { pick, range, shuffled, type Rng } from '../../shared/util';
import { sayingsFor } from './sayings';

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Capital letters without accents; everything else stays as it is. */
export const plain = (text: string): string =>
  text.replace(/ß/g, 'ss').replace(/[œŒ]/g, 'oe').normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();

export interface Cryptogram {
  saying: string;
  /** The saying in code; letters stand for other letters. */
  code: string;
  /** Right letter for every code letter in use. */
  key: Record<string, string>;
  /** What the player has written for each code letter. */
  guess: Record<string, string>;
  /** Code letters that were given or revealed by a hint. */
  fixed: string[];
  hints: number;
}

/** Letters told at the start, per level. */
export const GIVEN = [0, 5, 2, 0];

export function newCryptogram(lang: Language, level: number, previous?: string, rng: Rng = Math.random): Cryptogram {
  const saying = pick(sayingsFor(lang).filter((s) => s !== previous), rng);
  let mixed: string[];
  do mixed = shuffled([...ALPHABET], rng);
  while (mixed.some((c, i) => c === ALPHABET[i]));
  const text = plain(saying);
  const code = [...text].map((c) => (ALPHABET.includes(c) ? mixed[ALPHABET.indexOf(c)] : c)).join('');
  const key: Record<string, string> = {};
  range(26).forEach((i) => text.includes(ALPHABET[i]) && (key[mixed[i]] = ALPHABET[i]));
  const fixed = shuffled(Object.keys(key), rng).slice(0, GIVEN[level]);
  return { saying, code, key, guess: Object.fromEntries(fixed.map((c) => [c, key[c]])), fixed, hints: 0 };
}

/** Writes a letter for a code letter, or erases it with ''. */
export function write(s: Cryptogram, code: string, letter: string): Cryptogram {
  if (!(code in s.key) || s.fixed.includes(code)) return s;
  const guess = { ...s.guess };
  if (letter) guess[code] = letter;
  else delete guess[code];
  return { ...s, guess };
}
/** Reveals the chosen code letter, or else the first one that is not right yet. */
export function reveal(s: Cryptogram, code = ''): Cryptogram {
  const open = [...s.code].filter((c) => c in s.key && s.guess[c] !== s.key[c]);
  const c = open.includes(code) ? code : open[0];
  return c ? { ...s, guess: { ...s.guess, [c]: s.key[c] }, fixed: [...s.fixed, c], hints: s.hints + 1 } : s;
}
/** Letters written for more than one code letter. */
export function clashes(s: Cryptogram): Set<string> {
  const used = Object.values(s.guess);
  return new Set(Object.keys(s.guess).filter((c) => used.filter((l) => l === s.guess[c]).length > 1));
}
export const cryptogramSolved = (s: Cryptogram): boolean => Object.keys(s.key).every((c) => s.guess[c] === s.key[c]);
