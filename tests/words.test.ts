import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../shared/daily';
import { LANGUAGES } from '../shared/i18n';
import { range } from '../shared/util';
import { anagramWords, keyboardFor, secretsFor, spell, wordsFor } from '../shared/words';
import { anagramHint, anagramSolved, newAnagram, type Anagram } from '../games/anagrams/engine';
import { guess, hangmanLost, hangmanWon, newHangman } from '../games/hangman/engine';
import { generateLetters, tracePath } from '../games/lettergrid/engine';
import { generateSearch, lineBetween, matchLine } from '../games/wordsearch/engine';

describe('Word lists', () => {
  it('spells kana, Hangul, pinyin and accents with the available keys', () => {
    expect(spell('がっこう', 'ja')).toEqual([...'かつこう']);
    expect(spell('떡볶이', 'ko')).toEqual([...'ㄷㄷㅓㄱㅂㅗㄱㄱㅇㅣ']);
    expect(spell('苹果:PINGGUO', 'zh')).toEqual([...'PINGGUO']);
    expect(spell('ÉLÉPHANT', 'fr')).toEqual([...'ELEPHANT']);
    expect(spell('MONTAÑA', 'es')).toContain('Ñ');
    expect(spell('BRÜCKE', 'de')).toContain('Ü');
  });
  for (const { id } of LANGUAGES) {
    it(`${id}: every word game works`, () => {
      const rng = createSeededRng(`words-${id}`);
      const secrets = secretsFor(id);
      expect(secrets.length).toBeGreaterThanOrEqual(50);
      expect(new Set(secrets.map((s) => s.word)).size).toBe(secrets.length);
      const keys = keyboardFor(id);
      for (const s of secrets) expect(s.letters.every((l) => keys.includes(l)), `${id} ${s.word}: ${s.letters}`).toBe(true);
      expect(anagramWords(id).length).toBeGreaterThan(20);
      expect(wordsFor(id).every((w) => !/[:\s]/.test(w))).toBe(true);

      const game = newHangman(id, undefined, rng);
      expect(hangmanWon(game.secret.letters.reduce(guess, game))).toBe(true);
      expect(hangmanLost(keys.filter((k) => !game.secret.letters.includes(k)).reduce(guess, game))).toBe(true);

      for (const n of [8, 10, 12]) {
        const p = generateSearch(id, n, rng);
        expect(p.words.length).toBeGreaterThanOrEqual(n - 2);
        p.words.forEach(({ word, cells }, k) => {
          expect(cells.map((c) => p.letters[c]).join('')).toBe(word);
          expect(matchLine(p, lineBetween(n, cells[cells.length - 1], cells[0])!)).toBe(k);
        });
      }
      for (const n of [4, 5, 6]) {
        const p = generateLetters(id, n, rng);
        expect(p.words.length).toBeGreaterThanOrEqual(3);
        for (const w of p.words) expect(tracePath(n, p.letters, w)).toHaveLength(w.length);
      }
      const a = newAnagram(id, [], rng);
      const solution = range(a.word.length).reduce((path) => anagramHint(a, path), [] as number[]);
      expect(anagramSolved(a, id, solution)).toBe(true);
    });
  }
  it('accepts another listed word with the same letters', () => {
    const a: Anagram = { word: 'RÉCIF', tiles: [...'TIGRE'] };
    expect(anagramSolved(a, 'fr', [0, 1, 2, 3, 4])).toBe(true);
    expect(lineBetween(8, 0, 10)).toBeNull();
  });
});
