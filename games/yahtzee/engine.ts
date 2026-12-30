export type UpperCategory = 'ones' | 'twos' | 'threes' | 'fours' | 'fives' | 'sixes';

export type LowerCategory =
  | 'threeOfAKind'
  | 'fourOfAKind'
  | 'fullHouse'
  | 'smallStraight'
  | 'largeStraight'
  | 'yahtzee'
  | 'chance';

export type YahtzeeCategory = UpperCategory | LowerCategory;

export type YahtzeeMode = 'solo' | 'pvp';

export const UPPER_CATEGORIES: readonly UpperCategory[] = [
  'ones',
  'twos',
  'threes',
  'fours',
  'fives',
  'sixes',
];

export const LOWER_CATEGORIES: readonly LowerCategory[] = [
  'threeOfAKind',
  'fourOfAKind',
  'fullHouse',
  'smallStraight',
  'largeStraight',
  'yahtzee',
  'chance',
];

export const ALL_CATEGORIES: readonly YahtzeeCategory[] = [
  ...UPPER_CATEGORIES,
  ...LOWER_CATEGORIES,
];

export const CATEGORY_LABELS: Record<YahtzeeCategory, string> = {
  ones: 'Ones',
  twos: 'Twos',
  threes: 'Threes',
  fours: 'Fours',
  fives: 'Fives',
  sixes: 'Sixes',
  threeOfAKind: '3 of a Kind',
  fourOfAKind: '4 of a Kind',
  fullHouse: 'Full House',
  smallStraight: 'Small Straight',
  largeStraight: 'Large Straight',
  yahtzee: 'Yahtzee',
  chance: 'Chance',
};

export const UPPER_BONUS_THRESHOLD = 63;
export const UPPER_BONUS_POINTS = 35;
export const YAHTZEE_BONUS_POINTS = 100;
export const TOTAL_ROUNDS = 13;

export interface Scorecard {
  scores: Partial<Record<YahtzeeCategory, number>>;
  yahtzeeBonuses: number;
}

export interface ScorecardTotals {
  upperSubtotal: number;
  upperBonus: number;
  upperTotal: number;
  lowerSubtotal: number;
  yahtzeeBonusTotal: number;
  lowerTotal: number;
  grandTotal: number;
}

export interface YahtzeeState {
  mode: YahtzeeMode;
  dice: [number, number, number, number, number];
  held: [boolean, boolean, boolean, boolean, boolean];
  rollsLeft: number;
  turn: 0 | 1;
  round: number;
  scorecards: [Scorecard, Scorecard];
  over: boolean;
  winner: 0 | 1 | 'tie' | null;
  lastScored?: {
    player: 0 | 1;
    category: YahtzeeCategory;
    points: number;
    gotYahtzeeBonus: boolean;
  };
}

export function createEmptyScorecard(): Scorecard {
  return { scores: {}, yahtzeeBonuses: 0 };
}

export function createYahtzeeState(mode: YahtzeeMode = 'solo'): YahtzeeState {
  return {
    mode,
    dice: [1, 2, 3, 4, 5],
    held: [false, false, false, false, false],
    rollsLeft: 3,
    turn: 0,
    round: 1,
    scorecards: [createEmptyScorecard(), createEmptyScorecard()],
    over: false,
    winner: null,
  };
}

function getFaceCounts(dice: readonly number[]): number[] {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const d of dice) {
    if (d >= 1 && d <= 6) counts[d]++;
  }
  return counts;
}

export function isYahtzeeRoll(dice: readonly number[]): boolean {
  if (dice.length !== 5) return false;
  const first = dice[0];
  if (first < 1 || first > 6) return false;
  return dice.every((d) => d === first);
}

const UPPER_FACE_TO_CAT: Record<number, UpperCategory> = {
  1: 'ones',
  2: 'twos',
  3: 'threes',
  4: 'fours',
  5: 'fives',
  6: 'sixes',
};

export function isJokerActive(dice: readonly number[], scorecard: Scorecard): boolean {
  if (!isYahtzeeRoll(dice)) return false;
  if (scorecard.scores.yahtzee === undefined) return false;
  const upperCat = UPPER_FACE_TO_CAT[dice[0]];
  return upperCat !== undefined && scorecard.scores[upperCat] !== undefined;
}

export function scoreCategory(
  dice: readonly number[],
  category: YahtzeeCategory,
  joker = false,
): number {
  const counts = getFaceCounts(dice);
  const sum = dice.reduce((acc, d) => acc + d, 0);

  switch (category) {
    case 'ones':
      return counts[1] * 1;
    case 'twos':
      return counts[2] * 2;
    case 'threes':
      return counts[3] * 3;
    case 'fours':
      return counts[4] * 4;
    case 'fives':
      return counts[5] * 5;
    case 'sixes':
      return counts[6] * 6;
    case 'threeOfAKind':
      return counts.some((c) => c >= 3) ? sum : 0;
    case 'fourOfAKind':
      return counts.some((c) => c >= 4) ? sum : 0;
    case 'fullHouse': {
      if (joker) return 25;
      const nonZero = counts.filter((c) => c > 0);
      const has3 = nonZero.includes(3);
      const has2 = nonZero.includes(2);
      return has3 && has2 ? 25 : 0;
    }
    case 'smallStraight': {
      if (joker) return 30;
      const has = (v: number) => counts[v] > 0;
      const ok =
        (has(1) && has(2) && has(3) && has(4)) ||
        (has(2) && has(3) && has(4) && has(5)) ||
        (has(3) && has(4) && has(5) && has(6));
      return ok ? 30 : 0;
    }
    case 'largeStraight': {
      if (joker) return 40;
      const has = (v: number) => counts[v] > 0;
      const ok =
        (has(1) && has(2) && has(3) && has(4) && has(5)) ||
        (has(2) && has(3) && has(4) && has(5) && has(6));
      return ok ? 40 : 0;
    }
    case 'yahtzee':
      return isYahtzeeRoll(dice) ? 50 : 0;
    case 'chance':
      return sum;
  }
}

export function getPotentialScores(
  dice: readonly number[],
  scorecard: Scorecard,
): Partial<Record<YahtzeeCategory, number>> {
  const joker = isJokerActive(dice, scorecard);
  const result: Partial<Record<YahtzeeCategory, number>> = {};
  for (const cat of ALL_CATEGORIES) {
    if (scorecard.scores[cat] === undefined) {
      result[cat] = scoreCategory(dice, cat, joker);
    }
  }
  return result;
}

export function computeScorecardTotals(scorecard: Scorecard): ScorecardTotals {
  let upperSubtotal = 0;
  for (const cat of UPPER_CATEGORIES) {
    upperSubtotal += scorecard.scores[cat] ?? 0;
  }
  const upperBonus = upperSubtotal >= UPPER_BONUS_THRESHOLD ? UPPER_BONUS_POINTS : 0;
  const upperTotal = upperSubtotal + upperBonus;

  let lowerSubtotal = 0;
  for (const cat of LOWER_CATEGORIES) {
    lowerSubtotal += scorecard.scores[cat] ?? 0;
  }
  const yahtzeeBonusTotal = scorecard.yahtzeeBonuses * YAHTZEE_BONUS_POINTS;
  const lowerTotal = lowerSubtotal + yahtzeeBonusTotal;
  const grandTotal = upperTotal + lowerTotal;

  return {
    upperSubtotal,
    upperBonus,
    upperTotal,
    lowerSubtotal,
    yahtzeeBonusTotal,
    lowerTotal,
    grandTotal,
  };
}

export function isScorecardComplete(scorecard: Scorecard): boolean {
  return ALL_CATEGORIES.every((cat) => scorecard.scores[cat] !== undefined);
}

export function rollDice(state: YahtzeeState, rng: () => number = Math.random): YahtzeeState {
  if (state.over || state.rollsLeft <= 0) return state;

  const isFirstRoll = state.rollsLeft === 3;
  const nextDice: [number, number, number, number, number] = [...state.dice];
  for (let i = 0; i < 5; i++) {
    if (isFirstRoll || !state.held[i]) {
      nextDice[i] = Math.floor(rng() * 6) + 1;
    }
  }

  return {
    ...state,
    dice: nextDice,
    held: isFirstRoll ? [false, false, false, false, false] : state.held,
    rollsLeft: state.rollsLeft - 1,
  };
}

export function toggleHold(state: YahtzeeState, index: number): YahtzeeState {
  if (state.over || state.rollsLeft === 3 || state.rollsLeft === 0) return state;
  if (index < 0 || index > 4) return state;

  const nextHeld: [boolean, boolean, boolean, boolean, boolean] = [...state.held];
  nextHeld[index] = !nextHeld[index];
  return {
    ...state,
    held: nextHeld,
  };
}

export function applyScoreCategory(
  state: YahtzeeState,
  category: YahtzeeCategory,
): YahtzeeState {
  if (state.over || state.rollsLeft === 3) return state;

  const currentCard = state.scorecards[state.turn];
  if (currentCard.scores[category] !== undefined) return state;

  const joker = isJokerActive(state.dice, currentCard);
  const points = scoreCategory(state.dice, category, joker);
  const gotYahtzeeBonus =
    isYahtzeeRoll(state.dice) && currentCard.scores.yahtzee === 50;

  const updatedCard: Scorecard = {
    scores: { ...currentCard.scores, [category]: points },
    yahtzeeBonuses: currentCard.yahtzeeBonuses + (gotYahtzeeBonus ? 1 : 0),
  };

  const nextScorecards: [Scorecard, Scorecard] = [
    state.turn === 0 ? updatedCard : state.scorecards[0],
    state.turn === 1 ? updatedCard : state.scorecards[1],
  ];

  let nextTurn: 0 | 1 = state.turn;
  let nextRound = state.round;
  let over = false;
  let winner: 0 | 1 | 'tie' | null = null;

  if (state.mode === 'solo') {
    if (isScorecardComplete(nextScorecards[0])) {
      over = true;
      winner = 0;
    } else {
      nextRound = state.round + 1;
    }
  } else {
    if (state.turn === 0) {
      nextTurn = 1;
    } else {
      nextTurn = 0;
      if (isScorecardComplete(nextScorecards[0]) && isScorecardComplete(nextScorecards[1])) {
        over = true;
        const p1Total = computeScorecardTotals(nextScorecards[0]).grandTotal;
        const p2Total = computeScorecardTotals(nextScorecards[1]).grandTotal;
        winner = p1Total > p2Total ? 0 : p2Total > p1Total ? 1 : 'tie';
      } else {
        nextRound = state.round + 1;
      }
    }
  }

  return {
    ...state,
    scorecards: nextScorecards,
    turn: nextTurn,
    round: nextRound,
    rollsLeft: 3,
    held: [false, false, false, false, false],
    over,
    winner,
    lastScored: {
      player: state.turn,
      category,
      points,
      gotYahtzeeBonus,
    },
  };
}
