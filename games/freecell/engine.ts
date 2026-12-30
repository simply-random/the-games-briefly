export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type FreeCellSource =
  | { pile: 'freecell'; index: number }
  | { pile: 'tableau'; col: number; cardIndex: number };

export type FreeCellTarget =
  | { pile: 'freecell'; index: number }
  | { pile: 'foundation'; index: number }
  | { pile: 'tableau'; col: number };

export interface FreeCellState {
  tableau: Card[][];
  freeCells: (Card | null)[];
  foundations: Card[][];
  moves: number;
  won: boolean;
}

export const SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'] as const;
export const RANKS: readonly Rank[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;

export function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function rankLabel(rank: Rank): string {
  if (rank === 1) return 'A';
  if (rank === 11) return 'J';
  if (rank === 12) return 'Q';
  if (rank === 13) return 'K';
  return String(rank);
}

export function suitSymbol(suit: Suit): string {
  switch (suit) {
    case 'spades':
      return '♠';
    case 'hearts':
      return '♥';
    case 'diamonds':
      return '♦';
    case 'clubs':
      return '♣';
  }
}

export function createFreeCellState(rng: () => number = Math.random): FreeCellState {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ id: `${suit}-${rank}`, suit, rank });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  const tableau: Card[][] = Array.from({ length: 8 }, () => []);
  for (let i = 0; i < deck.length; i++) {
    tableau[i % 8].push(deck[i]);
  }

  return {
    tableau,
    freeCells: [null, null, null, null],
    foundations: [[], [], [], []],
    moves: 0,
    won: false,
  };
}

export function isValidSequence(cards: Card[]): boolean {
  if (cards.length === 0) return false;
  for (let i = 0; i < cards.length - 1; i++) {
    const a = cards[i];
    const b = cards[i + 1];
    if (isRedSuit(a.suit) === isRedSuit(b.suit) || a.rank !== b.rank + 1) {
      return false;
    }
  }
  return true;
}

export function maxMovableCards(
  state: FreeCellState,
  targetColIsEmpty = false,
): number {
  const emptyFreeCells = state.freeCells.filter((c) => c === null).length;
  const totalEmptyCols = state.tableau.filter((col) => col.length === 0).length;
  const usableEmptyCols = Math.max(0, totalEmptyCols - (targetColIsEmpty ? 1 : 0));
  return (1 + emptyFreeCells) * Math.pow(2, usableEmptyCols);
}

export function canMoveToFoundation(card: Card, foundation: Card[]): boolean {
  if (foundation.length === 0) return card.rank === 1;
  const top = foundation[foundation.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

export function canMoveToTableau(card: Card, column: Card[]): boolean {
  if (column.length === 0) return true;
  const top = column[column.length - 1];
  return isRedSuit(card.suit) !== isRedSuit(top.suit) && card.rank === top.rank - 1;
}

export function isFreeCellWon(state: FreeCellState): boolean {
  return state.foundations.every((f) => f.length === 13);
}

function getSourceCards(state: FreeCellState, source: FreeCellSource): Card[] | null {
  if (source.pile === 'freecell') {
    const c = state.freeCells[source.index];
    return c ? [c] : null;
  }
  const col = state.tableau[source.col];
  if (!col || source.cardIndex < 0 || source.cardIndex >= col.length) return null;
  const slice = col.slice(source.cardIndex);
  if (!isValidSequence(slice)) return null;
  return slice;
}

export function moveFreeCellCards(
  state: FreeCellState,
  source: FreeCellSource,
  target: FreeCellTarget,
): FreeCellState {
  if (state.won) return state;

  const moving = getSourceCards(state, source);
  if (!moving || moving.length === 0) return state;
  const lead = moving[0];

  if (target.pile === 'freecell') {
    if (moving.length !== 1) return state;
    if (source.pile === 'freecell' && source.index === target.index) return state;
    if (state.freeCells[target.index] !== null) return state;
  } else if (target.pile === 'foundation') {
    if (moving.length !== 1) return state;
    const dest = state.foundations[target.index];
    if (!dest || !canMoveToFoundation(lead, dest)) return state;
  } else {
    if (source.pile === 'tableau' && source.col === target.col) return state;
    const dest = state.tableau[target.col];
    if (!dest || !canMoveToTableau(lead, dest)) return state;
    const limit = maxMovableCards(state, dest.length === 0);
    if (moving.length > limit) return state;
  }

  const nextFreeCells = state.freeCells.slice();
  const nextFoundations = state.foundations.map((f) => f.slice());
  const nextTableau = state.tableau.map((c) => c.slice());

  if (source.pile === 'freecell') {
    nextFreeCells[source.index] = null;
  } else {
    nextTableau[source.col] = nextTableau[source.col].slice(0, source.cardIndex);
  }

  if (target.pile === 'freecell') {
    nextFreeCells[target.index] = lead;
  } else if (target.pile === 'foundation') {
    nextFoundations[target.index].push(lead);
  } else {
    nextTableau[target.col].push(...moving);
  }

  const won = nextFoundations.every((f) => f.length === 13);

  return {
    tableau: nextTableau,
    freeCells: nextFreeCells,
    foundations: nextFoundations,
    moves: state.moves + 1,
    won,
  };
}

export function isSafeAutoFoundation(card: Card, foundations: Card[][]): boolean {
  if (card.rank <= 2) return true;
  const red = isRedSuit(card.suit);
  const oppositeSuits: Suit[] = red ? ['spades', 'clubs'] : ['hearts', 'diamonds'];
  return oppositeSuits.every((opp) => {
    const pile = foundations.find((f) => f.length > 0 && f[0].suit === opp);
    const topRank = pile ? pile[pile.length - 1].rank : 0;
    return topRank >= card.rank - 1;
  });
}

export function autoMoveSafeFoundations(state: FreeCellState): FreeCellState {
  let curr = state;
  let changed = true;

  while (changed && !curr.won) {
    changed = false;

    for (let i = 0; i < 4; i++) {
      const card = curr.freeCells[i];
      if (!card || !isSafeAutoFoundation(card, curr.foundations)) continue;
      const fIdx = curr.foundations.findIndex((f) => canMoveToFoundation(card, f));
      if (fIdx !== -1) {
        const nextFree = curr.freeCells.slice();
        nextFree[i] = null;
        const nextFound = curr.foundations.map((f) => f.slice());
        nextFound[fIdx].push(card);
        curr = {
          ...curr,
          freeCells: nextFree,
          foundations: nextFound,
          won: nextFound.every((f) => f.length === 13),
        };
        changed = true;
        break;
      }
    }
    if (changed) continue;

    for (let col = 0; col < 8; col++) {
      const pile = curr.tableau[col];
      if (pile.length === 0) continue;
      const card = pile[pile.length - 1];
      if (!isSafeAutoFoundation(card, curr.foundations)) continue;
      const fIdx = curr.foundations.findIndex((f) => canMoveToFoundation(card, f));
      if (fIdx !== -1) {
        const nextTab = curr.tableau.map((c) => c.slice());
        nextTab[col] = nextTab[col].slice(0, -1);
        const nextFound = curr.foundations.map((f) => f.slice());
        nextFound[fIdx].push(card);
        curr = {
          ...curr,
          tableau: nextTab,
          foundations: nextFound,
          won: nextFound.every((f) => f.length === 13),
        };
        changed = true;
        break;
      }
    }
  }

  return curr;
}

export function findBestFreeCellTarget(
  state: FreeCellState,
  source: FreeCellSource,
): FreeCellTarget | null {
  const moving = getSourceCards(state, source);
  if (!moving || moving.length === 0) return null;
  const lead = moving[0];

  // 1. Foundation for single card
  if (moving.length === 1) {
    for (let i = 0; i < 4; i++) {
      if (canMoveToFoundation(lead, state.foundations[i])) {
        return { pile: 'foundation', index: i };
      }
    }
  }

  // 2. Non-empty tableau column
  for (let col = 0; col < 8; col++) {
    if (source.pile === 'tableau' && source.col === col) continue;
    const dest = state.tableau[col];
    if (dest.length > 0 && canMoveToTableau(lead, dest)) {
      if (moving.length <= maxMovableCards(state, false)) {
        return { pile: 'tableau', col };
      }
    }
  }

  // 3. Empty tableau column (skip if moving whole column from another tableau col)
  for (let col = 0; col < 8; col++) {
    if (source.pile === 'tableau' && source.cardIndex === 0) break;
    const dest = state.tableau[col];
    if (dest.length === 0 && moving.length <= maxMovableCards(state, true)) {
      return { pile: 'tableau', col };
    }
  }

  // 4. Empty free cell for single card
  if (moving.length === 1 && source.pile !== 'freecell') {
    const emptyIdx = state.freeCells.findIndex((c) => c === null);
    if (emptyIdx !== -1) {
      return { pile: 'freecell', index: emptyIdx };
    }
  }

  return null;
}
