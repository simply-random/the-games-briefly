export const ROUNDS = 5;

export interface ReactionState {
  phase: 'idle' | 'wait' | 'go' | 'early' | 'shown' | 'done';
  times: number[];
}
export const newReaction = (): ReactionState => ({ phase: 'idle', times: [] });

export const average = (times: readonly number[]): number =>
  times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;

/** The state after a tap; `ms` is the time since the signal and only matters while it is showing. */
export function tapReaction(s: ReactionState, ms: number): ReactionState {
  if (s.phase === 'wait') return { ...s, phase: 'early' };
  if (s.phase === 'go') {
    const times = [...s.times, Math.round(ms)];
    return { times, phase: times.length === ROUNDS ? 'done' : 'shown' };
  }
  if (s.phase === 'done') return { times: [], phase: 'wait' };
  return { ...s, phase: 'wait' };
}

/** Points shown in the shared stats, where higher is better: 1000 minus the average in milliseconds. */
export const reactionScore = (times: readonly number[]): number => Math.max(0, 1000 - average(times));
