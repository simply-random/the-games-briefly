export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
export type SpiderSuitCount = 1 | 2 | 4;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
  faceUp: boolean;
}

export interface SpiderState {
  tableau: Card[][];
  stock: Card[][];
  completedRuns: Suit[];
  suitCount: SpiderSuitCount;
  moves: number;
  score: number;
  won: boolean;
}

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

export function createSpiderDeck(
  suitCount: SpiderSuitCount,
  rng: () => number = Math.random,
): Card[] {
  const suits: Suit[] =
    suitCount === 1
      ? ['spades', 'spades', 'spades', 'spades', 'spades', 'spades', 'spades', 'spades']
      : suitCount === 2
        ? ['spades', 'spades', 'spades', 'spades', 'hearts', 'hearts', 'hearts', 'hearts']
        : ['spades', 'spades', 'hearts', 'hearts', 'diamonds', 'diamonds', 'clubs', 'clubs'];

  const deck: Card[] = [];
  suits.forEach((suit, setIdx) => {
    for (const rank of RANKS) {
      deck.push({ id: `${setIdx}-${suit}-${rank}`, suit, rank, faceUp: false });
    }
  });

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function createSpiderState(
  suitCount: SpiderSuitCount = 1,
  rng: () => number = Math.random,
): SpiderState {
  const deck = createSpiderDeck(suitCount, rng);
  const tableau: Card[][] = Array.from({ length: 10 }, () => []);
  let cursor = 0;

  // First 4 columns get 6 cards, last 6 columns get 5 cards (54 total)
  for (let col = 0; col < 10; col++) {
    const count = col < 4 ? 6 : 5;
    for (let i = 0; i < count; i++) {
      const card = deck[cursor++];
      tableau[col].push({ ...card, faceUp: i === count - 1 });
    }
  }

  // Remaining 50 cards form 5 stock deals of 10 cards each
  const stock: Card[][] = [];
  for (let d = 0; d < 5; d++) {
    stock.push(deck.slice(cursor, cursor + 10).map((c) => ({ ...c, faceUp: true })));
    cursor += 10;
  }

  return {
    tableau,
    stock,
    completedRuns: [],
    suitCount,
    moves: 0,
    score: 500,
    won: false,
  };
}

export function isMovableSpiderStack(column: Card[], cardIndex: number): boolean {
  if (cardIndex < 0 || cardIndex >= column.length) return false;
  const first = column[cardIndex];
  if (!first.faceUp) return false;
  for (let i = cardIndex; i < column.length - 1; i++) {
    const a = column[i];
    const b = column[i + 1];
    if (!a.faceUp || !b.faceUp) return false;
    if (a.suit !== b.suit || a.rank !== b.rank + 1) return false;
  }
  return true;
}

export function canMoveSpiderStack(movingCards: Card[], targetColumn: Card[]): boolean {
  if (movingCards.length === 0) return false;
  if (targetColumn.length === 0) return true;
  const top = targetColumn[targetColumn.length - 1];
  return top.faceUp && top.rank === movingCards[0].rank + 1;
}

export function checkAndRemoveCompletedRun(
  column: Card[],
): { column: Card[]; completedSuit: Suit | null } {
  if (column.length < 13) return { column, completedSuit: null };
  const start = column.length - 13;
  const tail = column.slice(start);
  const suit = tail[0].suit;

  for (let i = 0; i < 13; i++) {
    const c = tail[i];
    if (!c.faceUp || c.suit !== suit || c.rank !== 13 - i) {
      return { column, completedSuit: null };
    }
  }

  const next = column.slice(0, start);
  if (next.length > 0 && !next[next.length - 1].faceUp) {
    next[next.length - 1] = { ...next[next.length - 1], faceUp: true };
  }
  return { column: next, completedSuit: suit };
}

export function isSpiderWon(state: SpiderState): boolean {
  return state.completedRuns.length === 8;
}

export function moveSpiderCards(
  state: SpiderState,
  fromCol: number,
  cardIndex: number,
  toCol: number,
): SpiderState {
  if (state.won || fromCol === toCol) return state;
  const sourceCol = state.tableau[fromCol];
  const targetCol = state.tableau[toCol];
  if (!sourceCol || !targetCol) return state;
  if (!isMovableSpiderStack(sourceCol, cardIndex)) return state;

  const moving = sourceCol.slice(cardIndex);
  if (!canMoveSpiderStack(moving, targetCol)) return state;

  const nextTableau = state.tableau.map((c) => c.slice());
  nextTableau[fromCol] = nextTableau[fromCol].slice(0, cardIndex);
  if (nextTableau[fromCol].length > 0) {
    const lastIdx = nextTableau[fromCol].length - 1;
    if (!nextTableau[fromCol][lastIdx].faceUp) {
      nextTableau[fromCol][lastIdx] = { ...nextTableau[fromCol][lastIdx], faceUp: true };
    }
  }

  nextTableau[toCol].push(...moving);

  const nextCompleted = state.completedRuns.slice();
  let scoreDelta = -1;
  const check = checkAndRemoveCompletedRun(nextTableau[toCol]);
  if (check.completedSuit) {
    nextTableau[toCol] = check.column;
    nextCompleted.push(check.completedSuit);
    scoreDelta += 100;
  }

  return {
    ...state,
    tableau: nextTableau,
    completedRuns: nextCompleted,
    moves: state.moves + 1,
    score: Math.max(0, state.score + scoreDelta),
    won: nextCompleted.length === 8,
  };
}

export function canDealFromStock(state: SpiderState): boolean {
  if (state.won || state.stock.length === 0) return false;
  return state.tableau.every((col) => col.length > 0);
}

export function dealFromStock(state: SpiderState): SpiderState {
  if (!canDealFromStock(state)) return state;
  const deal = state.stock[0];
  const nextStock = state.stock.slice(1);
  const nextTableau = state.tableau.map((c) => c.slice());
  const nextCompleted = state.completedRuns.slice();
  let scoreDelta = 0;

  for (let col = 0; col < 10; col++) {
    nextTableau[col].push({ ...deal[col], faceUp: true });
    const check = checkAndRemoveCompletedRun(nextTableau[col]);
    if (check.completedSuit) {
      nextTableau[col] = check.column;
      nextCompleted.push(check.completedSuit);
      scoreDelta += 100;
    }
  }

  return {
    ...state,
    tableau: nextTableau,
    stock: nextStock,
    completedRuns: nextCompleted,
    moves: state.moves + 1,
    score: Math.max(0, state.score + scoreDelta),
    won: nextCompleted.length === 8,
  };
}

export function findBestSpiderTarget(
  state: SpiderState,
  fromCol: number,
  cardIndex: number,
): number | null {
  const sourceCol = state.tableau[fromCol];
  if (!sourceCol || !isMovableSpiderStack(sourceCol, cardIndex)) return null;
  const moving = sourceCol.slice(cardIndex);
  const lead = moving[0];

  // 1. Prefer same-suit descending match
  for (let col = 0; col < 10; col++) {
    if (col === fromCol) continue;
    const dest = state.tableau[col];
    if (dest.length > 0) {
      const top = dest[dest.length - 1];
      if (top.faceUp && top.suit === lead.suit && top.rank === lead.rank + 1) {
        return col;
      }
    }
  }

  // 2. Any descending match
  for (let col = 0; col < 10; col++) {
    if (col === fromCol) continue;
    const dest = state.tableau[col];
    if (dest.length > 0 && canMoveSpiderStack(moving, dest)) {
      return col;
    }
  }

  // 3. Empty column (only if not already moving the entire column)
  if (cardIndex > 0) {
    for (let col = 0; col < 10; col++) {
      if (col === fromCol) continue;
      if (state.tableau[col].length === 0) return col;
    }
  }

  return null;
}
