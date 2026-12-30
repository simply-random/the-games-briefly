export type MemoryMode = '4x4' | '6x4';

export interface MemoryCard {
  id: number;
  symbol: string;
  color: string;
  flipped: boolean;
  matched: boolean;
}

export interface MemoryState {
  mode: MemoryMode;
  cards: MemoryCard[];
  openIndices: number[];
  moves: number;
  combo: number;
  score: number;
  won: boolean;
}

const SYMBOLS: Array<{ symbol: string; color: string }> = [
  { symbol: '★', color: '#facc15' },
  { symbol: '♦', color: '#38bdf8' },
  { symbol: '♥', color: '#ef4444' },
  { symbol: '♣', color: '#22c55e' },
  { symbol: '☀', color: '#f97316' },
  { symbol: '☾', color: '#a855f7' },
  { symbol: '⚡', color: '#eab308' },
  { symbol: '❄', color: '#67e8f9' },
  { symbol: '▲', color: '#ec4899' },
  { symbol: '●', color: '#14b8a6' },
  { symbol: '✿', color: '#fb7185' },
  { symbol: '♫', color: '#818cf8' },
];

export function createMemoryState(
  mode: MemoryMode = '4x4',
  rng: () => number = Math.random,
): MemoryState {
  const pairCount = mode === '4x4' ? 8 : 12;
  const chosen = SYMBOLS.slice(0, pairCount);
  const deck = [...chosen, ...chosen].map((item, idx) => ({
    id: idx,
    symbol: item.symbol,
    color: item.color,
    flipped: false,
    matched: false,
  }));

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return {
    mode,
    cards: deck,
    openIndices: [],
    moves: 0,
    combo: 0,
    score: 0,
    won: false,
  };
}

export function flipCard(
  state: MemoryState,
  index: number,
): { state: MemoryState; result: 'none' | 'open' | 'match' | 'mismatch' } {
  if (state.won || state.openIndices.length >= 2) return { state, result: 'none' };
  const card = state.cards[index];
  if (!card || card.flipped || card.matched) return { state, result: 'none' };

  const cards = state.cards.map((c, i) => (i === index ? { ...c, flipped: true } : c));
  const openIndices = [...state.openIndices, index];

  if (openIndices.length === 1) {
    return { state: { ...state, cards, openIndices }, result: 'open' };
  }

  const [firstIdx, secondIdx] = openIndices;
  const isMatch = cards[firstIdx].symbol === cards[secondIdx].symbol;
  const moves = state.moves + 1;

  if (isMatch) {
    const nextCards = cards.map((c, i) =>
      i === firstIdx || i === secondIdx ? { ...c, matched: true } : c,
    );
    const combo = state.combo + 1;
    const score = state.score + 100 * combo;
    const won = nextCards.every((c) => c.matched);
    return {
      state: { ...state, cards: nextCards, openIndices: [], moves, combo, score, won },
      result: 'match',
    };
  }

  return {
    state: { ...state, cards, openIndices, moves, combo: 0 },
    result: 'mismatch',
  };
}

export function closeMismatched(state: MemoryState): MemoryState {
  if (state.openIndices.length !== 2) return state;
  const [a, b] = state.openIndices;
  const cards = state.cards.map((c, i) =>
    i === a || i === b ? { ...c, flipped: false } : c,
  );
  return { ...state, cards, openIndices: [] };
}
