export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type HandOutcome = 'pending' | 'blackjack' | 'win' | 'lose' | 'push' | 'bust';
export type BlackjackPhase = 'betting' | 'player' | 'settled';

export interface PlayerHand {
  cards: Card[];
  bet: number;
  stood: boolean;
  doubled: boolean;
  isSplit: boolean;
  outcome: HandOutcome;
  payout: number;
}

export interface HandEval {
  total: number;
  soft: boolean;
  isBlackjack: boolean;
  isBust: boolean;
}

export interface BlackjackState {
  shoe: Card[];
  dealerHand: Card[];
  dealerHoleHidden: boolean;
  hands: PlayerHand[];
  activeHandIndex: number;
  bankroll: number;
  currentBet: number;
  lastBet: number;
  phase: BlackjackPhase;
  dealerHitsSoft17: boolean;
  winStreak: number;
  bestStreak: number;
  roundsPlayed: number;
  message: string;
}

export const STARTING_BANKROLL = 1000;
export const CHIP_VALUES = [10, 25, 50, 100] as const;
export const SHOE_DECKS = 6;
export const RESHUFFLE_THRESHOLD = 52;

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

export function cardPointValue(card: Card): number {
  if (card.rank === 1) return 11;
  return Math.min(10, card.rank);
}

export function createShoe(
  decks: number = SHOE_DECKS,
  rng: () => number = Math.random,
): Card[] {
  const shoe: Card[] = [];
  for (let d = 0; d < decks; d++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        shoe.push({ id: `${d}-${suit}-${rank}`, suit, rank });
      }
    }
  }
  for (let i = shoe.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shoe[i], shoe[j]] = [shoe[j], shoe[i]];
  }
  return shoe;
}

export function evaluateHand(cards: Card[]): HandEval {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    if (c.rank === 1) {
      total += 11;
      aces += 1;
    } else {
      total += Math.min(10, c.rank);
    }
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return {
    total,
    soft: aces > 0 && total <= 21,
    isBlackjack: cards.length === 2 && total === 21,
    isBust: total > 21,
  };
}

export function createBlackjackState(
  dealerHitsSoft17 = false,
  rng: () => number = Math.random,
): BlackjackState {
  return {
    shoe: createShoe(SHOE_DECKS, rng),
    dealerHand: [],
    dealerHoleHidden: false,
    hands: [],
    activeHandIndex: 0,
    bankroll: STARTING_BANKROLL,
    currentBet: 0,
    lastBet: 0,
    phase: 'betting',
    dealerHitsSoft17,
    winStreak: 0,
    bestStreak: 0,
    roundsPlayed: 0,
    message: 'Place your bet to begin.',
  };
}

function drawCard(
  shoe: Card[],
  rng: () => number,
): { card: Card; shoe: Card[] } {
  const source = shoe.length > 0 ? shoe : createShoe(SHOE_DECKS, rng);
  return { card: source[0], shoe: source.slice(1) };
}

export function placeBet(state: BlackjackState, amount: number): BlackjackState {
  if (state.phase !== 'betting' || amount <= 0 || amount > state.bankroll) return state;
  return {
    ...state,
    bankroll: state.bankroll - amount,
    currentBet: state.currentBet + amount,
    message: 'Ready to deal.',
  };
}

export function clearBet(state: BlackjackState): BlackjackState {
  if (state.phase !== 'betting' || state.currentBet === 0) return state;
  return {
    ...state,
    bankroll: state.bankroll + state.currentBet,
    currentBet: 0,
    message: 'Place your bet to begin.',
  };
}

export function reloadBankroll(state: BlackjackState): BlackjackState {
  if (state.phase !== 'betting' || state.bankroll > 0 || state.currentBet > 0) return state;
  return {
    ...state,
    bankroll: STARTING_BANKROLL,
    message: 'Bankroll reloaded to $1,000!',
  };
}

function settleWithDealer(
  state: BlackjackState,
  hands: PlayerHand[],
  shoe: Card[],
  dealerHand: Card[],
  rng: () => number,
): BlackjackState {
  let nextShoe = shoe;
  const nextDealer = dealerHand.slice();

  const anyLiveHand = hands.some((h) => !evaluateHand(h.cards).isBust);
  if (anyLiveHand) {
    while (true) {
      const ev = evaluateHand(nextDealer);
      if (ev.total < 17 || (ev.total === 17 && ev.soft && state.dealerHitsSoft17)) {
        const drawn = drawCard(nextShoe, rng);
        nextDealer.push(drawn.card);
        nextShoe = drawn.shoe;
      } else {
        break;
      }
    }
  }

  const dealerEval = evaluateHand(nextDealer);
  let totalPayout = 0;
  let totalWagered = 0;
  let wins = 0;
  let losses = 0;

  const settledHands: PlayerHand[] = hands.map((hand) => {
    totalWagered += hand.bet;
    const pEval = evaluateHand(hand.cards);
    const naturalBJ = pEval.isBlackjack && !hand.isSplit;

    let outcome: HandOutcome;
    let payout = 0;

    if (pEval.isBust) {
      outcome = 'bust';
      losses += 1;
    } else if (naturalBJ && !dealerEval.isBlackjack) {
      outcome = 'blackjack';
      payout = hand.bet * 2.5;
      wins += 1;
    } else if (dealerEval.isBlackjack && !naturalBJ) {
      outcome = 'lose';
      losses += 1;
    } else if (dealerEval.isBust || pEval.total > dealerEval.total) {
      outcome = 'win';
      payout = hand.bet * 2;
      wins += 1;
    } else if (pEval.total === dealerEval.total) {
      outcome = 'push';
      payout = hand.bet;
    } else {
      outcome = 'lose';
      losses += 1;
    }

    totalPayout += payout;
    return { ...hand, stood: true, outcome, payout };
  });

  const net = totalPayout - totalWagered;
  const nextStreak =
    wins > 0 && net > 0 ? state.winStreak + 1 : losses > 0 && net < 0 ? 0 : state.winStreak;
  const bestStreak = Math.max(state.bestStreak, nextStreak);

  let message: string;
  if (settledHands.length === 1) {
    const o = settledHands[0].outcome;
    if (o === 'blackjack') message = 'Blackjack! Pays 3:2!';
    else if (o === 'win') message = dealerEval.isBust ? 'Dealer busts — You win!' : 'You win!';
    else if (o === 'push') message = 'Push — Bet returned.';
    else if (o === 'bust') message = 'Bust!';
    else message = 'Dealer wins.';
  } else {
    if (net > 0) message = `Split settled — Net +$${formatAmount(net)}`;
    else if (net < 0) message = `Split settled — Net -$${formatAmount(Math.abs(net))}`;
    else message = 'Split settled — Even.';
  }

  return {
    ...state,
    shoe: nextShoe,
    dealerHand: nextDealer,
    dealerHoleHidden: false,
    hands: settledHands,
    bankroll: state.bankroll + totalPayout,
    phase: 'settled',
    winStreak: nextStreak,
    bestStreak,
    roundsPlayed: state.roundsPlayed + 1,
    message,
  };
}

function advanceOrSettle(
  state: BlackjackState,
  hands: PlayerHand[],
  activeIdx: number,
  shoe: Card[],
  rng: () => number,
): BlackjackState {
  for (let i = activeIdx + 1; i < hands.length; i++) {
    const ev = evaluateHand(hands[i].cards);
    if (!hands[i].stood && !ev.isBust && ev.total < 21) {
      return {
        ...state,
        shoe,
        hands,
        activeHandIndex: i,
        message: `Playing Hand ${i + 1} of ${hands.length}`,
      };
    }
    if (ev.total === 21) {
      hands[i] = { ...hands[i], stood: true };
    }
  }
  return settleWithDealer(state, hands, shoe, state.dealerHand, rng);
}

export function dealRound(
  state: BlackjackState,
  rng: () => number = Math.random,
): BlackjackState {
  if (state.phase !== 'betting' || state.currentBet <= 0) return state;

  let shoe =
    state.shoe.length < RESHUFFLE_THRESHOLD ? createShoe(SHOE_DECKS, rng) : state.shoe;
  const reshuffled = shoe !== state.shoe;

  const p1 = drawCard(shoe, rng);
  shoe = p1.shoe;
  const d1 = drawCard(shoe, rng);
  shoe = d1.shoe;
  const p2 = drawCard(shoe, rng);
  shoe = p2.shoe;
  const d2 = drawCard(shoe, rng);
  shoe = d2.shoe;

  const dealerHand = [d1.card, d2.card];
  const playerHand: PlayerHand = {
    cards: [p1.card, p2.card],
    bet: state.currentBet,
    stood: false,
    doubled: false,
    isSplit: false,
    outcome: 'pending',
    payout: 0,
  };

  const base: BlackjackState = {
    ...state,
    shoe,
    dealerHand,
    dealerHoleHidden: true,
    hands: [playerHand],
    activeHandIndex: 0,
    lastBet: state.currentBet,
    currentBet: 0,
    phase: 'player',
    message: reshuffled ? 'Fresh 6-deck shoe shuffled. Your move!' : 'Your move!',
  };

  const pEval = evaluateHand(playerHand.cards);
  const dEval = evaluateHand(dealerHand);

  if (pEval.isBlackjack || dEval.isBlackjack) {
    return settleWithDealer(base, [playerHand], shoe, dealerHand, rng);
  }

  return base;
}

export function canDoubleDown(state: BlackjackState): boolean {
  if (state.phase !== 'player') return false;
  const hand = state.hands[state.activeHandIndex];
  if (!hand) return false;
  return hand.cards.length === 2 && state.bankroll >= hand.bet;
}

export function canSplit(state: BlackjackState): boolean {
  if (state.phase !== 'player' || state.hands.length >= 4) return false;
  const hand = state.hands[state.activeHandIndex];
  if (!hand || hand.cards.length !== 2) return false;
  return (
    cardPointValue(hand.cards[0]) === cardPointValue(hand.cards[1]) &&
    state.bankroll >= hand.bet
  );
}

export function hit(
  state: BlackjackState,
  rng: () => number = Math.random,
): BlackjackState {
  if (state.phase !== 'player') return state;
  const idx = state.activeHandIndex;
  const hand = state.hands[idx];
  if (!hand || hand.stood) return state;

  const drawn = drawCard(state.shoe, rng);
  const nextCards = [...hand.cards, drawn.card];
  const ev = evaluateHand(nextCards);
  const nextHands = state.hands.slice();
  nextHands[idx] = {
    ...hand,
    cards: nextCards,
    stood: ev.isBust || ev.total === 21,
  };

  if (ev.isBust || ev.total === 21) {
    return advanceOrSettle(state, nextHands, idx, drawn.shoe, rng);
  }

  return {
    ...state,
    shoe: drawn.shoe,
    hands: nextHands,
    message: 'Hit or Stand?',
  };
}

export function stand(
  state: BlackjackState,
  rng: () => number = Math.random,
): BlackjackState {
  if (state.phase !== 'player') return state;
  const idx = state.activeHandIndex;
  const hand = state.hands[idx];
  if (!hand) return state;

  const nextHands = state.hands.slice();
  nextHands[idx] = { ...hand, stood: true };
  return advanceOrSettle(state, nextHands, idx, state.shoe, rng);
}

export function doubleDown(
  state: BlackjackState,
  rng: () => number = Math.random,
): BlackjackState {
  if (!canDoubleDown(state)) return state;
  const idx = state.activeHandIndex;
  const hand = state.hands[idx];
  const drawn = drawCard(state.shoe, rng);
  const nextHands = state.hands.slice();
  nextHands[idx] = {
    ...hand,
    cards: [...hand.cards, drawn.card],
    bet: hand.bet * 2,
    doubled: true,
    stood: true,
  };

  const updated: BlackjackState = {
    ...state,
    bankroll: state.bankroll - hand.bet,
  };
  return advanceOrSettle(updated, nextHands, idx, drawn.shoe, rng);
}

export function splitHand(
  state: BlackjackState,
  rng: () => number = Math.random,
): BlackjackState {
  if (!canSplit(state)) return state;
  const idx = state.activeHandIndex;
  const hand = state.hands[idx];
  const [c1, c2] = hand.cards;

  const d1 = drawCard(state.shoe, rng);
  const d2 = drawCard(d1.shoe, rng);
  const nextShoe = d2.shoe;

  const splitAces = c1.rank === 1 && c2.rank === 1;
  const h1: PlayerHand = {
    cards: [c1, d1.card],
    bet: hand.bet,
    stood: splitAces || evaluateHand([c1, d1.card]).total === 21,
    doubled: false,
    isSplit: true,
    outcome: 'pending',
    payout: 0,
  };
  const h2: PlayerHand = {
    cards: [c2, d2.card],
    bet: hand.bet,
    stood: splitAces || evaluateHand([c2, d2.card]).total === 21,
    doubled: false,
    isSplit: true,
    outcome: 'pending',
    payout: 0,
  };

  const nextHands = [
    ...state.hands.slice(0, idx),
    h1,
    h2,
    ...state.hands.slice(idx + 1),
  ];

  const updated: BlackjackState = {
    ...state,
    shoe: nextShoe,
    hands: nextHands,
    bankroll: state.bankroll - hand.bet,
    message: `Split! Playing Hand ${idx + 1} of ${nextHands.length}`,
  };

  if (h1.stood) {
    return advanceOrSettle(updated, nextHands, idx, nextShoe, rng);
  }
  return updated;
}

export function startNextRound(state: BlackjackState): BlackjackState {
  if (state.phase !== 'settled') return state;
  return {
    ...state,
    dealerHand: [],
    dealerHoleHidden: false,
    hands: [],
    activeHandIndex: 0,
    currentBet: 0,
    phase: 'betting',
    message:
      state.bankroll === 0
        ? 'Out of chips — tap Reload for a free $1,000!'
        : 'Place your bet for the next hand.',
  };
}

export function formatAmount(value: number): string {
  return Number.isInteger(value)
    ? value.toLocaleString('en-US')
    : value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
