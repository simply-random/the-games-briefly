import { randInt, type Rng } from '../../shared/util';

export interface PigState {
  scores: [number, number];
  turn: 0 | 1;
  /** Points collected this turn but not yet banked. */
  pot: number;
  die: number;
  /** The latest roll was a one and ended the turn. */
  bust: boolean;
  target: number;
  winner: number;
}

export const newPig = (target = 100): PigState => ({ scores: [0, 0], turn: 0, pot: 0, die: 0, bust: false, target, winner: -1 });

export function rollPig(s: PigState, rng: Rng = Math.random): PigState {
  const die = 1 + randInt(6, rng);
  if (die === 1) return { ...s, die, pot: 0, bust: true, turn: s.turn ? 0 : 1 };
  return { ...s, die, pot: s.pot + die, bust: false };
}

export function holdPig(s: PigState): PigState {
  const scores: [number, number] = [...s.scores];
  scores[s.turn] += s.pot;
  return { ...s, scores, pot: 0, bust: false, turn: s.turn ? 0 : 1, winner: scores[s.turn] >= s.target ? s.turn : -1 };
}

/** Whether the AI rolls again: near-optimal "keep pace and end race" play on hard, hold at 20 or so otherwise. */
export function pigRolls(s: PigState, level: number): boolean {
  const mine = s.scores[s.turn];
  const theirs = s.scores[1 - s.turn];
  if (mine + s.pot >= s.target) return false;
  if (level === 1) return s.pot < 12;
  if (level === 2) return s.pot < 20;
  if (s.target - mine <= 29 || s.target - theirs <= 29) return true;
  return s.pot < 21 + Math.round((theirs - mine) / 8);
}
