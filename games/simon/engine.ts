export const PAD_COUNT = 4;

/** Musical notes (E4, C#4, A3, E3) matching classic 4-pad harmony */
export const PAD_FREQUENCIES = [329.63, 277.18, 220.0, 164.81] as const;

export type SimonPad = 0 | 1 | 2 | 3;
export type SimonSpeed = 'normal' | 'fast';
export type SimonStatus = 'idle' | 'showing' | 'input' | 'mistake' | 'over';

export interface SimonConfig {
  speed: SimonSpeed;
  strict: boolean;
}

export type SimonStepResult = 'correct' | 'roundComplete' | 'mistakeReplay' | 'gameOver';

export interface SimonState {
  sequence: SimonPad[];
  inputIndex: number;
  round: number;
  completedRounds: number;
  status: SimonStatus;
}

export const DEFAULT_SIMON_CONFIG: SimonConfig = {
  speed: 'normal',
  strict: false,
};

export function nextPad(rng: () => number = Math.random): SimonPad {
  const idx = Math.floor(rng() * PAD_COUNT);
  return (idx < 0 ? 0 : idx > 3 ? 3 : idx) as SimonPad;
}

export function createSimonState(): SimonState {
  return {
    sequence: [],
    inputIndex: 0,
    round: 0,
    completedRounds: 0,
    status: 'idle',
  };
}

export function startSimonGame(rng: () => number = Math.random): SimonState {
  return {
    sequence: [nextPad(rng)],
    inputIndex: 0,
    round: 1,
    completedRounds: 0,
    status: 'showing',
  };
}

export function appendNextRound(
  state: SimonState,
  rng: () => number = Math.random,
): SimonState {
  const nextSeq = [...state.sequence, nextPad(rng)];
  return {
    ...state,
    sequence: nextSeq,
    inputIndex: 0,
    round: nextSeq.length,
    status: 'showing',
  };
}

export function getPlaybackTimings(
  round: number,
  speed: SimonSpeed,
): { toneMs: number; gapMs: number } {
  const speedup = Math.min(180, Math.max(0, round - 1) * 14);
  if (speed === 'fast') {
    return {
      toneMs: Math.max(190, 340 - speedup * 0.7),
      gapMs: Math.max(80, 140 - speedup * 0.3),
    };
  }
  return {
    toneMs: Math.max(260, 480 - speedup),
    gapMs: Math.max(110, 190 - speedup * 0.35),
  };
}

export function submitSimonInput(
  state: SimonState,
  pad: SimonPad,
  strict: boolean,
): { state: SimonState; result: SimonStepResult } {
  if (state.status !== 'input' || state.sequence.length === 0) {
    return { state, result: 'correct' };
  }

  const expected = state.sequence[state.inputIndex];
  if (pad !== expected) {
    if (strict) {
      return {
        state: {
          ...state,
          inputIndex: 0,
          status: 'over',
        },
        result: 'gameOver',
      };
    }
    return {
      state: {
        ...state,
        inputIndex: 0,
        status: 'mistake',
      },
      result: 'mistakeReplay',
    };
  }

  const nextIndex = state.inputIndex + 1;
  if (nextIndex >= state.sequence.length) {
    return {
      state: {
        ...state,
        inputIndex: 0,
        completedRounds: Math.max(state.completedRounds, state.round),
        status: 'showing',
      },
      result: 'roundComplete',
    };
  }

  return {
    state: {
      ...state,
      inputIndex: nextIndex,
      status: 'input',
    },
    result: 'correct',
  };
}
