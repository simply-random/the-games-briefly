export interface MastermindColor {
  id: number;
  name: string;
  hex: string;
  short: string;
}

export const MASTERMIND_COLORS: readonly MastermindColor[] = [
  { id: 0, name: 'Red', hex: '#ef4444', short: '1' },
  { id: 1, name: 'Blue', hex: '#3b82f6', short: '2' },
  { id: 2, name: 'Green', hex: '#22c55e', short: '3' },
  { id: 3, name: 'Yellow', hex: '#eab308', short: '4' },
  { id: 4, name: 'Purple', hex: '#a855f7', short: '5' },
  { id: 5, name: 'Orange', hex: '#f97316', short: '6' },
  { id: 6, name: 'Cyan', hex: '#06b6d4', short: '7' },
  { id: 7, name: 'Pink', hex: '#ec4899', short: '8' },
];

export interface MastermindConfig {
  codeLength: 4 | 5;
  colorCount: 6 | 8;
  allowDuplicates: boolean;
  maxGuesses: 10 | 12;
}

export interface MastermindFeedback {
  exact: number;
  misplaced: number;
}

export interface MastermindGuessRow {
  pegs: number[];
  feedback: MastermindFeedback;
}

export interface MastermindState {
  config: MastermindConfig;
  secret: number[];
  guesses: MastermindGuessRow[];
  draft: Array<number | null>;
  status: 'playing' | 'won' | 'lost';
}

export const DEFAULT_MASTERMIND_CONFIG: MastermindConfig = {
  codeLength: 4,
  colorCount: 6,
  allowDuplicates: true,
  maxGuesses: 10,
};

export function generateSecretCode(
  codeLength: number,
  colorCount: number,
  allowDuplicates: boolean,
  rng: () => number = Math.random,
): number[] {
  const safeColors = Math.max(1, Math.min(MASTERMIND_COLORS.length, colorCount));
  if (allowDuplicates) {
    const code: number[] = [];
    for (let i = 0; i < codeLength; i++) {
      code.push(Math.floor(rng() * safeColors));
    }
    return code;
  }

  const pool = Array.from({ length: safeColors }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, Math.min(codeLength, safeColors));
}

export function evaluateGuess(
  secret: readonly number[],
  guess: readonly number[],
): MastermindFeedback {
  const len = Math.min(secret.length, guess.length);
  let exact = 0;
  const secretCounts = new Map<number, number>();
  const guessCounts = new Map<number, number>();

  for (let i = 0; i < len; i++) {
    if (secret[i] === guess[i]) {
      exact++;
    } else {
      secretCounts.set(secret[i], (secretCounts.get(secret[i]) ?? 0) + 1);
      guessCounts.set(guess[i], (guessCounts.get(guess[i]) ?? 0) + 1);
    }
  }

  let misplaced = 0;
  for (const [color, gCount] of guessCounts.entries()) {
    const sCount = secretCounts.get(color) ?? 0;
    misplaced += Math.min(sCount, gCount);
  }

  return { exact, misplaced };
}

export function createMastermindState(
  configPatch?: Partial<MastermindConfig>,
  rng: () => number = Math.random,
): MastermindState {
  const config: MastermindConfig = {
    ...DEFAULT_MASTERMIND_CONFIG,
    ...configPatch,
  };
  const secret = generateSecretCode(
    config.codeLength,
    config.colorCount,
    config.allowDuplicates,
    rng,
  );
  return {
    config,
    secret,
    guesses: [],
    draft: new Array<number | null>(config.codeLength).fill(null),
    status: 'playing',
  };
}

export function setDraftPeg(
  state: MastermindState,
  index: number,
  color: number | null,
): MastermindState {
  if (state.status !== 'playing') return state;
  if (index < 0 || index >= state.config.codeLength) return state;
  if (color !== null && (color < 0 || color >= state.config.colorCount)) return state;
  const nextDraft = [...state.draft];
  nextDraft[index] = color;
  return { ...state, draft: nextDraft };
}

export function appendDraftPeg(state: MastermindState, color: number): MastermindState {
  if (state.status !== 'playing') return state;
  if (color < 0 || color >= state.config.colorCount) return state;
  const emptyIdx = state.draft.indexOf(null);
  if (emptyIdx === -1) return state;
  return setDraftPeg(state, emptyIdx, color);
}

export function backspaceDraftPeg(state: MastermindState): MastermindState {
  if (state.status !== 'playing') return state;
  for (let i = state.draft.length - 1; i >= 0; i--) {
    if (state.draft[i] !== null) {
      return setDraftPeg(state, i, null);
    }
  }
  return state;
}

export function clearDraft(state: MastermindState): MastermindState {
  if (state.status !== 'playing') return state;
  return {
    ...state,
    draft: new Array<number | null>(state.config.codeLength).fill(null),
  };
}

export function submitGuess(state: MastermindState): MastermindState {
  if (state.status !== 'playing') return state;
  if (state.draft.some((p) => p === null)) return state;

  const pegs = state.draft as number[];
  const feedback = evaluateGuess(state.secret, pegs);
  const nextGuesses = [...state.guesses, { pegs, feedback }];

  let status: MastermindState['status'] = 'playing';
  if (feedback.exact === state.config.codeLength) {
    status = 'won';
  } else if (nextGuesses.length >= state.config.maxGuesses) {
    status = 'lost';
  }

  return {
    ...state,
    guesses: nextGuesses,
    draft: new Array<number | null>(state.config.codeLength).fill(null),
    status,
  };
}
