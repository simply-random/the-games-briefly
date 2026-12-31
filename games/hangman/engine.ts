import type { Language } from '../../shared/i18n';
import { pick, type Rng } from '../../shared/util';
import { secretsFor, type Secret } from '../../shared/words';

export const LIVES = 7;
export interface HangmanState {
  secret: Secret;
  guessed: string[];
}

export function newHangman(lang: Language, previous?: string, rng: Rng = Math.random): HangmanState {
  return { secret: pick(secretsFor(lang).filter((s) => s.word !== previous), rng), guessed: [] };
}
export const wrongGuesses = (s: HangmanState): number => s.guessed.filter((g) => !s.secret.letters.includes(g)).length;
export const hangmanWon = (s: HangmanState): boolean => s.secret.letters.every((l) => s.guessed.includes(l));
export const hangmanLost = (s: HangmanState): boolean => wrongGuesses(s) >= LIVES;
export const guess = (s: HangmanState, letter: string): HangmanState =>
  s.guessed.includes(letter) || hangmanWon(s) || hangmanLost(s) ? s : { ...s, guessed: [...s.guessed, letter] };
