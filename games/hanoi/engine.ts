export type HanoiPegIndex = 0 | 1 | 2;

export interface HanoiMove {
  from: HanoiPegIndex;
  to: HanoiPegIndex;
  disc: number;
}

export interface HanoiState {
  numDiscs: number;
  /** Each peg holds disc sizes bottom-to-top (1 = smallest, numDiscs = largest) */
  pegs: [number[], number[], number[]];
  moves: number;
  optimalMoves: number;
  solved: boolean;
  lastMove: HanoiMove | null;
}

export function getOptimalMoves(numDiscs: number): number {
  const n = Math.max(1, Math.min(12, Math.floor(numDiscs)));
  return (1 << n) - 1;
}

export function createHanoiState(numDiscs = 4): HanoiState {
  const n = Math.max(3, Math.min(8, Math.floor(numDiscs)));
  const startPeg: number[] = [];
  for (let d = n; d >= 1; d--) {
    startPeg.push(d);
  }
  return {
    numDiscs: n,
    pegs: [startPeg, [], []],
    moves: 0,
    optimalMoves: getOptimalMoves(n),
    solved: false,
    lastMove: null,
  };
}

export function canMoveDisc(state: HanoiState, from: HanoiPegIndex, to: HanoiPegIndex): boolean {
  if (state.solved || from === to) return false;
  const src = state.pegs[from];
  const dst = state.pegs[to];
  if (src.length === 0) return false;
  if (dst.length === 0) return true;
  return src[src.length - 1] < dst[dst.length - 1];
}

export function applyHanoiMove(
  state: HanoiState,
  from: HanoiPegIndex,
  to: HanoiPegIndex,
): HanoiState {
  if (!canMoveDisc(state, from, to)) return state;
  const nextPegs: [number[], number[], number[]] = [
    [...state.pegs[0]],
    [...state.pegs[1]],
    [...state.pegs[2]],
  ];
  const disc = nextPegs[from].pop()!;
  nextPegs[to].push(disc);
  const solved = nextPegs[2].length === state.numDiscs;

  return {
    ...state,
    pegs: nextPegs,
    moves: state.moves + 1,
    solved,
    lastMove: { from, to, disc },
  };
}
