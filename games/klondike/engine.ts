export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
export type DrawMode = 1 | 3;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
  faceUp: boolean;
}

export type KlondikeSource =
  | { pile: 'waste' }
  | { pile: 'foundation'; index: number }
  | { pile: 'tableau'; col: number; cardIndex: number };

export type KlondikeTarget =
  | { pile: 'foundation'; index: number }
  | { pile: 'tableau'; col: number };

export interface KlondikeState {
  stock: Card[];
  waste: Card[];
  foundations: Card[][];
  tableau: Card[][];
  drawMode: DrawMode;
  moves: number;
  score: number;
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

export function createDeck(rng: () => number = Math.random): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ id: `${suit}-${rank}`, suit, rank, faceUp: false });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function createKlondikeState(
  drawMode: DrawMode = 1,
  rng: () => number = Math.random,
): KlondikeState {
  const deck = createDeck(rng);
  const tableau: Card[][] = Array.from({ length: 7 }, () => []);
  let cursor = 0;

  for (let col = 0; col < 7; col++) {
    for (let row = 0; row <= col; row++) {
      const card = deck[cursor++];
      tableau[col].push({ ...card, faceUp: row === col });
    }
  }

  const stock = deck.slice(cursor).map((c) => ({ ...c, faceUp: false }));

  return {
    stock,
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    drawMode,
    moves: 0,
    score: 0,
    won: false,
  };
}

export function canMoveToFoundation(card: Card, foundation: Card[]): boolean {
  if (foundation.length === 0) return card.rank === 1;
  const top = foundation[foundation.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

export function canMoveToTableau(card: Card, column: Card[]): boolean {
  if (column.length === 0) return card.rank === 13;
  const top = column[column.length - 1];
  if (!top.faceUp) return false;
  return isRedSuit(card.suit) !== isRedSuit(top.suit) && card.rank === top.rank - 1;
}

export function isKlondikeWon(state: KlondikeState): boolean {
  return state.foundations.every((f) => f.length === 13);
}

export function drawFromStock(state: KlondikeState): KlondikeState {
  if (state.won) return state;

  if (state.stock.length > 0) {
    const count = Math.min(state.drawMode, state.stock.length);
    const drawn = state.stock.slice(0, count).map((c) => ({ ...c, faceUp: true }));
    const nextStock = state.stock.slice(count);
    return {
      ...state,
      stock: nextStock,
      waste: [...state.waste, ...drawn],
      moves: state.moves + 1,
    };
  }

  if (state.waste.length === 0) return state;

  // Recycle waste back into stock preserving order
  const recycled = state.waste.map((c) => ({ ...c, faceUp: false }));
  return {
    ...state,
    stock: recycled,
    waste: [],
    moves: state.moves + 1,
    score: Math.max(0, state.score - (state.drawMode === 1 ? 20 : 0)),
  };
}

function extractMovingCards(state: KlondikeState, source: KlondikeSource): Card[] | null {
  if (source.pile === 'waste') {
    if (state.waste.length === 0) return null;
    return [state.waste[state.waste.length - 1]];
  }
  if (source.pile === 'foundation') {
    const f = state.foundations[source.index];
    if (!f || f.length === 0) return null;
    return [f[f.length - 1]];
  }
  const col = state.tableau[source.col];
  if (!col || source.cardIndex < 0 || source.cardIndex >= col.length) return null;
  const slice = col.slice(source.cardIndex);
  if (slice.length === 0 || !slice[0].faceUp) return null;
  // Verify valid alternating descending sequence
  for (let i = 0; i < slice.length - 1; i++) {
    const a = slice[i];
    const b = slice[i + 1];
    if (!a.faceUp || !b.faceUp) return null;
    if (isRedSuit(a.suit) === isRedSuit(b.suit) || a.rank !== b.rank + 1) return null;
  }
  return slice;
}

export function moveKlondikeCards(
  state: KlondikeState,
  source: KlondikeSource,
  target: KlondikeTarget,
): KlondikeState {
  if (state.won) return state;

  const moving = extractMovingCards(state, source);
  if (!moving || moving.length === 0) return state;

  const lead = moving[0];

  if (target.pile === 'foundation') {
    if (moving.length !== 1) return state;
    if (source.pile === 'foundation' && source.index === target.index) return state;
    const dest = state.foundations[target.index];
    if (!dest || !canMoveToFoundation(lead, dest)) return state;
  } else {
    if (source.pile === 'tableau' && source.col === target.col) return state;
    const dest = state.tableau[target.col];
    if (!dest || !canMoveToTableau(lead, dest)) return state;
  }

  let nextWaste = state.waste;
  const nextFoundations = state.foundations.map((f) => f.slice());
  const nextTableau = state.tableau.map((c) => c.slice());
  let scoreDelta = 0;

  // Remove from source
  if (source.pile === 'waste') {
    nextWaste = state.waste.slice(0, -1);
  } else if (source.pile === 'foundation') {
    nextFoundations[source.index] = nextFoundations[source.index].slice(0, -1);
  } else {
    nextTableau[source.col] = nextTableau[source.col].slice(0, source.cardIndex);
    const remaining = nextTableau[source.col];
    if (remaining.length > 0 && !remaining[remaining.length - 1].faceUp) {
      remaining[remaining.length - 1] = { ...remaining[remaining.length - 1], faceUp: true };
      scoreDelta += 5;
    }
  }

  // Add to target
  if (target.pile === 'foundation') {
    nextFoundations[target.index].push(lead);
    if (source.pile !== 'foundation') scoreDelta += 10;
  } else {
    nextTableau[target.col].push(...moving);
    if (source.pile === 'waste') scoreDelta += 5;
    else if (source.pile === 'foundation') scoreDelta -= 15;
  }

  const won = nextFoundations.every((f) => f.length === 13);

  return {
    ...state,
    waste: nextWaste,
    foundations: nextFoundations,
    tableau: nextTableau,
    moves: state.moves + 1,
    score: Math.max(0, state.score + scoreDelta),
    won,
  };
}

export function findAutoMoveTarget(
  state: KlondikeState,
  source: KlondikeSource,
): KlondikeTarget | null {
  const moving = extractMovingCards(state, source);
  if (!moving || moving.length === 0) return null;
  const lead = moving[0];

  // 1. Try foundation if moving a single card and not already from foundation
  if (moving.length === 1 && source.pile !== 'foundation') {
    for (let i = 0; i < 4; i++) {
      if (canMoveToFoundation(lead, state.foundations[i])) {
        return { pile: 'foundation', index: i };
      }
    }
  }

  // 2. Try non-empty tableau columns first
  for (let col = 0; col < 7; col++) {
    if (source.pile === 'tableau' && source.col === col) continue;
    if (state.tableau[col].length > 0 && canMoveToTableau(lead, state.tableau[col])) {
      return { pile: 'tableau', col };
    }
  }

  // 3. Try empty tableau column for a King (skip if already at index 0 of a tableau column)
  if (lead.rank === 13) {
    if (source.pile === 'tableau' && source.cardIndex === 0) return null;
    for (let col = 0; col < 7; col++) {
      if (state.tableau[col].length === 0) {
        return { pile: 'tableau', col };
      }
    }
  }

  return null;
}

export function canAutoComplete(state: KlondikeState): boolean {
  if (state.won) return false;
  const allTableauFaceUp = state.tableau.every((col) => col.every((c) => c.faceUp));
  if (!allTableauFaceUp) return false;
  if (state.drawMode === 1) return true;
  return state.stock.length === 0 && state.waste.length <= 1;
}

export function autoCompleteStep(state: KlondikeState): KlondikeState {
  if (state.won || !canAutoComplete(state)) return state;

  // Pick the lowest-rank playable card to foundation (prefer tableau, then waste)
  let bestSource: KlondikeSource | null = null;
  let bestTarget: KlondikeTarget | null = null;
  let bestRank = 99;

  for (let col = 0; col < 7; col++) {
    const pile = state.tableau[col];
    if (pile.length === 0) continue;
    const card = pile[pile.length - 1];
    for (let f = 0; f < 4; f++) {
      if (canMoveToFoundation(card, state.foundations[f]) && card.rank < bestRank) {
        bestRank = card.rank;
        bestSource = { pile: 'tableau', col, cardIndex: pile.length - 1 };
        bestTarget = { pile: 'foundation', index: f };
      }
    }
  }

  if (state.waste.length > 0) {
    const card = state.waste[state.waste.length - 1];
    for (let f = 0; f < 4; f++) {
      if (canMoveToFoundation(card, state.foundations[f]) && card.rank < bestRank) {
        bestRank = card.rank;
        bestSource = { pile: 'waste' };
        bestTarget = { pile: 'foundation', index: f };
      }
    }
  }

  if (bestSource && bestTarget) {
    return moveKlondikeCards(state, bestSource, bestTarget);
  }

  if (state.stock.length > 0 || state.waste.length > 0) {
    return drawFromStock(state);
  }

  return state;
}
