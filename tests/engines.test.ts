import { describe, expect, it } from 'vitest';
import { createSeededRng, getDailyRng, getDailyStreak } from '../shared/daily';
import { importSaveData } from '../shared/backup';
import { createInitialState, hasMoves, move } from '../games/2048/engine';
import { createBoard, revealCell, toggleFlag } from '../games/minesweeper/engine';
import { generateSudoku, getConflicts, isSolved } from '../games/sudoku/engine';
import { createSnakeState, stepSnake } from '../games/snake/engine';
import { createBlocksState, hardDrop, movePiece, rotatePiece } from '../games/blocks/engine';
import { evaluateGuess, getDailyWord, getKeyboardStatuses, validateHardMode } from '../games/wordplay/engine';
import { closeMismatched, createMemoryState, flipCard } from '../games/memory/engine';
import { chooseAIMove, createConnect4State, dropDisc } from '../games/connect4/engine';
import { applyReversiMove, chooseReversiAI, countDiscs, createReversiState, getValidMoves } from '../games/reversi/engine';
import { createBreakoutState, stepBreakout } from '../games/breakout/engine';
import { computeLineClues, generateNonogram, isNonogramSolved } from '../games/nonogram/engine';
import { applyCheckersMove, chooseCheckersAI, countPieces as countCheckersPieces, createCheckersState, getLegalMoves as getCheckersMoves } from '../games/checkers/engine';
import { applyMancalaMove, chooseMancalaAI, createMancalaState, getScores as getMancalaScores } from '../games/mancala/engine';
import { applyDotsBoxesMove, chooseDotsBoxesAI, countScores as countDotsBoxesScores, createDotsBoxesState, getAvailableEdges } from '../games/dotsboxes/engine';
import { applyGomokuMove, chooseGomokuAI, createGomokuState, getStarPoints as getGomokuStarPoints } from '../games/gomoku/engine';
import { applyUtttMove, chooseUtttAI, createUtttState, getValidUtttMoves } from '../games/uttt/engine';
import { applyChessMove, chooseChessAI, createChessState, getLegalMoves as getChessMoves } from '../games/chess/engine';
import { applyHexMove, applyHexSwap, canSwapPie, chooseHexAI, createHexState, findHexWinPath } from '../games/hex/engine';
import { applyGoMove, applyGoPass, chooseGoAI, createGoState, getStarPoints as getGoStarPoints, isLegalGoMove, scoreGoBoard } from '../games/go/engine';
import { applyMorrisAction, chooseMorrisAI, createMorrisState, getCapturableTargets } from '../games/morris/engine';
import { applyBackgammonMove, chooseBackgammonAI, createBackgammonState, getLegalMoves as getBackgammonMoves, getPipCounts, rollDice } from '../games/backgammon/engine';
import { applyHnefataflMove, chooseHnefataflAI, createHnefataflState, findKing as findTaflKing, getAllLegalMoves as getTaflMoves } from '../games/hnefatafl/engine';
import { createKlondikeState, drawFromStock, isKlondikeWon } from '../games/klondike/engine';
import { createFreeCellState, isFreeCellWon, maxMovableCards } from '../games/freecell/engine';
import { canDealFromStock, createSpiderState, dealFromStock } from '../games/spider/engine';
import { createBlackjackState, dealRound, evaluateHand, hit, placeBet, stand } from '../games/blackjack/engine';
import { createMahjongState, getAvailableMoves, removePair } from '../games/mahjong/engine';
import { createMastermindState, evaluateGuess as evaluateMastermind, submitGuess } from '../games/mastermind/engine';
import { createFifteenState, isSolvableBoard, isSolvedBoard, slideTileAt } from '../games/fifteen/engine';
import { createLightsOutState, getLightsOutHint, isLightsOutSolved, toggleLightsOutCell } from '../games/lightsout/engine';
import { generateKenKen, isKenKenSolved } from '../games/kenken/engine';
import { applyFloodColor, createFloodState, countFlooded } from '../games/floodit/engine';
import { applyPegMove, countPegs, createPegState, getValidPegMoves } from '../games/pegsolitaire/engine';
import { generatePipesPuzzle, rotatePipeTile } from '../games/pipes/engine';
import { applyHanoiMove, createHanoiState, getOptimalMoves } from '../games/hanoi/engine';
import { createPongState, DEFAULT_PONG_CONFIG, stepPong } from '../games/pong/engine';
import { createInvadersState, stepInvaders } from '../games/invaders/engine';
import { createAsteroidsState, splitAsteroid, stepAsteroids } from '../games/asteroids/engine';
import { startSimonGame, submitSimonInput } from '../games/simon/engine';
import { createYahtzeeState, rollDice as rollYahtzee, scoreCategory } from '../games/yahtzee/engine';
import { applyPlayerShot, createBattleshipState, isFleetComplete, randomizeFleet, startBattle } from '../games/battleship/engine';
import { applyQuoridorAction, chooseQuoridorAI, createQuoridorState, getLegalPawnMoves } from '../games/quoridor/engine';
import { applyXiangqiMove, chooseXiangqiAI, createXiangqiState, getAllLegalMoves as getXiangqiMoves } from '../games/xiangqi/engine';
import { applyShogiMove, chooseShogiAI, createShogiState, getAllLegalMoves as getShogiMoves } from '../games/shogi/engine';
import { HUB_GAMES } from '../hub/games';
import { LANGUAGES, resolveLanguage, setLanguage, t, tOptional, translateHelp, translatePillLabel, translateTitle } from '../shared/i18n';
import { formatTime } from '../shared/stats';

const seededRng = (seed = 42) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};

describe('2048 engine', () => {
  it('merges matching tiles and adds score', () => {
    const state = {
      size: 4,
      target: 2048,
      grid: [
        [2, 2, 4, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      score: 0,
      won: false,
      keepPlaying: false,
      over: false,
    };
    const res = move(state, 'left', seededRng());
    expect(res.moved).toBe(true);
    expect(res.gained).toBe(4);
    expect(res.state.grid[0][0]).toBe(4);
    expect(res.state.grid[0][1]).toBe(4);
  });

  it('detects no moves left on a full non-mergeable board', () => {
    const full = [
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ];
    expect(hasMoves(full)).toBe(false);
    expect(createInitialState(seededRng()).grid.flat().filter((v) => v > 0)).toHaveLength(2);
  });
});

describe('Minesweeper engine', () => {
  it('guarantees first click is safe and places exact mine count', () => {
    const initial = createBoard('easy');
    const after = revealCell(initial, 4, 4, seededRng());
    expect(after.initialized).toBe(true);
    expect(after.status).toBe('playing');
    expect(after.board[4][4].mine).toBe(false);
    expect(after.board[4][4].revealed).toBe(true);
    const totalMines = after.board.flat().filter((c) => c.mine).length;
    expect(totalMines).toBe(10);
  });

  it('toggles flags on unrevealed cells', () => {
    const initial = createBoard('easy');
    const flagged = toggleFlag(initial, 0, 0);
    expect(flagged.board[0][0].flagged).toBe(true);
    const unflagged = toggleFlag(flagged, 0, 0);
    expect(unflagged.board[0][0].flagged).toBe(false);
  });
});

describe('Sudoku engine', () => {
  it('generates a valid solvable board with expected clue count', () => {
    const puzzle = generateSudoku('easy', seededRng());
    expect(isSolved(puzzle.solution)).toBe(true);
    expect(isSolved(puzzle.board)).toBe(false);
    const clues = puzzle.board.flat().filter((v) => v > 0).length;
    expect(clues).toBe(38);
    expect(getConflicts(puzzle.board).flat().some(Boolean)).toBe(false);
  });
});

describe('Snake engine', () => {
  it('moves forward, eats food, and grows', () => {
    const base = { ...createSnakeState(false, seededRng()), status: 'playing' as const };
    const head = base.snake[0];
    const withFoodAhead = { ...base, food: { x: head.x + 1, y: head.y } };
    const res = stepSnake(withFoodAhead, 'right', seededRng());
    expect(res.ate).toBe(true);
    expect(res.died).toBe(false);
    expect(res.state.score).toBe(10);
    expect(res.state.snake.length).toBe(base.snake.length + 1);
  });

  it('wraps around walls when wrapWalls is enabled', () => {
    const state = {
      ...createSnakeState(true, seededRng()),
      status: 'playing' as const,
      snake: [
        { x: 19, y: 5 },
        { x: 18, y: 5 },
      ],
      dir: 'right' as const,
    };
    const res = stepSnake(state, 'right', seededRng());
    expect(res.died).toBe(false);
    expect(res.state.snake[0]).toEqual({ x: 0, y: 5 });
  });
});

describe('Blocks engine', () => {
  it('moves, rotates, and hard-drops pieces cleanly', () => {
    const s0 = { ...createBlocksState(seededRng()), status: 'playing' as const };
    const moved = movePiece(s0, 1, 0);
    expect(moved.active.x).toBe(s0.active.x + 1);
    const rotated = rotatePiece(moved);
    expect(rotated.status).toBe('playing');
    const dropped = hardDrop(rotated, seededRng());
    expect(dropped.state.score).toBeGreaterThan(0);
    const occupied = dropped.state.board.flat().filter(Boolean).length;
    expect(occupied).toBe(4);
  });
});

describe('Word engine', () => {
  it('evaluates duplicate letters accurately', () => {
    expect(evaluateGuess('EERIE', 'CRANE')).toEqual([
      'absent',
      'absent',
      'present',
      'absent',
      'correct',
    ]);
    expect(evaluateGuess('CRANE', 'CRANE')).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
    ]);
  });

  it('produces deterministic daily words and keyboard priority', () => {
    const w1 = getDailyWord(new Date('2026-12-30T12:00:00Z'));
    const w2 = getDailyWord(new Date('2026-12-30T23:00:00Z'));
    expect(w1).toBe(w2);
    expect(w1).toHaveLength(5);
    const kb = getKeyboardStatuses(['CRATE', 'CRANE'], 'CRANE');
    expect(kb.C).toBe('correct');
    expect(kb.T).toBe('absent');
  });
});

describe('Memory engine', () => {
  it('matches identical symbols and resets mismatched pairs', () => {
    const state = createMemoryState('4x4', seededRng());
    const targetSymbol = state.cards[0].symbol;
    const matchIdx = state.cards.findIndex((c, i) => i > 0 && c.symbol === targetSymbol);
    const mismatchIdx = state.cards.findIndex((c) => c.symbol !== targetSymbol);

    const r1 = flipCard(state, 0);
    expect(r1.result).toBe('open');
    const r2 = flipCard(r1.state, matchIdx);
    expect(r2.result).toBe('match');
    expect(r2.state.score).toBe(100);

    const m1 = flipCard(state, 0);
    const m2 = flipCard(m1.state, mismatchIdx);
    expect(m2.result).toBe('mismatch');
    const closed = closeMismatched(m2.state);
    expect(closed.openIndices).toHaveLength(0);
    expect(closed.cards[0].flipped).toBe(false);
  });

  it('formats timer strings', () => {
    expect(formatTime(65)).toBe('1:05');
    expect(formatTime(0)).toBe('0:00');
  });
});

describe('Wordplay hard mode', () => {
  it('enforces revealed green and yellow letters', () => {
    expect(validateHardMode('SLATE', ['CRANE'], 'CRANE')).toContain('Position 1 must be C');
    expect(validateHardMode('CRANE', ['CRANE'], 'CRANE')).toBeNull();
  });
});

describe('Connect 4 engine', () => {
  it('detects 4 in a row and AI takes winning move', () => {
    let s = createConnect4State(1);
    for (let i = 0; i < 3; i++) {
      s = dropDisc(s, 0); // P1
      s = dropDisc(s, 1); // P2
    }
    const winState = dropDisc(s, 0);
    expect(winState.winner).toBe(1);
    expect(winState.winCells).toHaveLength(4);

    // AI should block or take column 0 when player threatens
    const aiCol = chooseAIMove(s.board, 2, 'hard', seededRng());
    expect(aiCol).toBe(1); // AI has 3 in col 1 and takes the immediate win!
  });
});

describe('Reversi engine', () => {
  it('flips opponent discs and chooses valid AI move', () => {
    const s0 = createReversiState();
    const moves = getValidMoves(s0.board, 1);
    expect(moves).toHaveLength(4);
    const s1 = applyReversiMove(s0, moves[0][0], moves[0][1]);
    expect(countDiscs(s1.board)).toEqual({ dark: 4, light: 1 });
    const aiMove = chooseReversiAI(s1.board, 2, 'medium', seededRng());
    expect(aiMove).not.toBeNull();
  });
});

describe('Breakout engine', () => {
  it('moves ball and destroys bricks on collision', () => {
    const s0 = { ...createBreakoutState({ speed: 'normal', paddleSize: 'normal', lives: 3 }), status: 'playing' as const };
    const brick = s0.bricks[0];
    const aiming = { ...s0, ballX: brick.x + brick.w / 2, ballY: brick.y + brick.h + 5, vx: 0, vy: -5 };
    const res = stepBreakout(aiming, 'normal', 'normal');
    expect(res.event).toBe('brick');
    expect(res.state.bricks.length).toBe(s0.bricks.length - 1);
    expect(res.state.score).toBe(10);
  });
});

describe('Nonogram engine', () => {
  it('computes line clues and validates solved boards', () => {
    expect(computeLineClues([true, true, false, true, false])).toEqual([2, 1]);
    expect(computeLineClues([false, false, false])).toEqual([0]);
    const puzzle = generateNonogram(5, seededRng());
    expect(isNonogramSolved(puzzle)).toBe(false);
    const solved = {
      ...puzzle,
      grid: puzzle.solution.map((row) => row.map((v) => (v ? 1 : 0) as 0 | 1 | 2)),
    };
    expect(isNonogramSolved(solved)).toBe(true);
  });
});

describe('Checkers engine', () => {
  it('generates opening moves, enforces captures, and runs AI', () => {
    const s0 = createCheckersState(true);
    expect(countCheckersPieces(s0.board)).toEqual({ p1: 12, p2: 12, p1Kings: 0, p2Kings: 0 });
    const moves = getCheckersMoves(s0);
    expect(moves.length).toBe(7);
    const s1 = applyCheckersMove(s0, moves[0]);
    expect(s1.turn).toBe(2);
    const aiMove = chooseCheckersAI(s1, 'medium', seededRng());
    expect(aiMove).not.toBeNull();
  });
});

describe('Mancala engine', () => {
  it('sows stones, grants extra turn on store landing, and runs AI', () => {
    const s0 = createMancalaState(4);
    // Pit 2 has 4 stones -> lands in store index 6 -> extra turn for player 1
    const s1 = applyMancalaMove(s0, 2);
    expect(s1.turn).toBe(1);
    expect(getMancalaScores(s1.pits).p1).toBe(1);
    // Pit 0 -> ends in pit 4 -> turn passes to player 2
    const s2 = applyMancalaMove(s1, 0);
    expect(s2.turn).toBe(2);
    const aiPit = chooseMancalaAI(s2, 'medium', seededRng());
    expect(aiPit).not.toBeNull();
  });
});

describe('Dots & Boxes engine', () => {
  it('claims a completed box and awards an extra turn', () => {
    let s = createDotsBoxesState(4);
    expect(getAvailableEdges(s).length).toBe(40);
    s = applyDotsBoxesMove(s, { orientation: 'h', r: 0, c: 0 });
    s = applyDotsBoxesMove(s, { orientation: 'h', r: 1, c: 0 });
    s = applyDotsBoxesMove(s, { orientation: 'v', r: 0, c: 0 });
    const closingPlayer = s.turn;
    s = applyDotsBoxesMove(s, { orientation: 'v', r: 0, c: 1 });
    expect(s.turn).toBe(closingPlayer);
    const scores = countDotsBoxesScores(s);
    expect(scores.p1 + scores.p2).toBe(1);
    const aiMove = chooseDotsBoxesAI(s, 'medium', seededRng());
    expect(aiMove).not.toBeNull();
  });
});

describe('Gomoku engine', () => {
  it('detects 5 in a row and chooses valid AI move', () => {
    expect(getGomokuStarPoints(13).length).toBeGreaterThan(0);
    let s = createGomokuState(13);
    for (let i = 0; i < 4; i++) {
      s = applyGomokuMove(s, 6, 3 + i);
      s = applyGomokuMove(s, 7, 3 + i);
    }
    const won = applyGomokuMove(s, 6, 7);
    expect(won.winner).toBe(1);
    expect(won.winLine).toHaveLength(5);

    const ai = chooseGomokuAI(s.board, 2, 'hard', seededRng());
    expect(ai).not.toBeNull();
  });
});

describe('Ultimate Tic-Tac-Toe engine', () => {
  it('routes next player to the corresponding sub-board and runs AI', () => {
    const s0 = createUtttState();
    expect(getValidUtttMoves(s0)).toHaveLength(81);
    const s1 = applyUtttMove(s0, 4, 2);
    expect(s1.activeBoard).toBe(2);
    expect(getValidUtttMoves(s1)).toHaveLength(9);
    const aiMove = chooseUtttAI(s1, 'medium', seededRng());
    expect(aiMove).not.toBeNull();
    expect(aiMove?.board).toBe(2);
  });
});

describe('Chess engine', () => {
  it('generates 20 opening moves, detects checkmate, and runs AI', () => {
    const s0 = createChessState();
    expect(getChessMoves(s0)).toHaveLength(20);
    // Fool's mate: f3, e5, g4, Qh4#
    const play = (st: typeof s0, fr: number, fc: number, tr: number, tc: number) => {
      const m = getChessMoves(st).find(
        (mv) => mv.from[0] === fr && mv.from[1] === fc && mv.to[0] === tr && mv.to[1] === tc,
      );
      expect(m).toBeDefined();
      return applyChessMove(st, m!);
    };
    let s = play(s0, 6, 5, 5, 5); // f2-f3
    s = play(s, 1, 4, 3, 4);     // e7-e5
    s = play(s, 6, 6, 4, 6);     // g2-g4
    s = play(s, 0, 3, 4, 7);     // Qd8-h4#
    expect(s.status).toBe('checkmate');
    expect(s.winner).toBe('b');

    const aiMove = chooseChessAI(s0, 'medium', seededRng());
    expect(aiMove).not.toBeNull();
  });
});

describe('Hex engine', () => {
  it('supports pie swap, detects winning path, and runs AI', () => {
    const s0 = createHexState(7, true);
    const s1 = applyHexMove(s0, 3, 3);
    expect(canSwapPie(s1)).toBe(true);
    const swapped = applyHexSwap(s1);
    expect(swapped.turn).toBe(1);

    // Connect top-to-bottom in column 0 for player 1
    let s = createHexState(7, false);
    for (let r = 0; r < 7; r++) {
      s = applyHexMove(s, r, 0);
      if (!s.winner) s = applyHexMove(s, r, 6);
    }
    expect(s.winner).toBe(1);
    expect(findHexWinPath(s.board, 1).length).toBeGreaterThanOrEqual(7);

    const aiMove = chooseHexAI(s1.board, 2, 'medium', seededRng());
    expect(aiMove).not.toBeNull();
  });
});

describe('Go engine', () => {
  it('supports 9x9 and full 19x19 boards, captures, suicide rule, and scoring', () => {
    expect(getGoStarPoints(19)).toHaveLength(9);
    const s19 = createGoState(19);
    const ai19 = chooseGoAI(s19, 'medium', seededRng());
    expect(ai19).not.toBeNull();

    // Capture a corner white stone at (0,0) with black stones at (0,1) and (1,0)
    let s = createGoState(9);
    s = applyGoMove(s, 0, 1); // B
    s = applyGoMove(s, 0, 0); // W
    s = applyGoMove(s, 1, 0); // B captures W(0,0)
    expect(s.board[0][0]).toBe(0);
    expect(s.captures.black).toBe(1);
    // White playing back into (0,0) is suicide
    expect(isLegalGoMove(s, 0, 0)).toEqual({ legal: false, reason: 'suicide' });

    // Two consecutive passes end the game and compute area score
    const afterP1 = applyGoPass(s);
    const afterP2 = applyGoPass(afterP1);
    expect(afterP2.over).toBe(true);
    const score = scoreGoBoard(afterP2.board, afterP2.komi);
    expect(score.blackTotal + score.whiteTotal).toBeGreaterThan(0);
  });
});

describe("Nine Men's Morris engine", () => {
  it('places pieces, forms a mill to trigger capture, and runs AI', () => {
    let s = createMorrisState(true);
    s = applyMorrisAction(s, { type: 'place', to: 0 }); // P1
    s = applyMorrisAction(s, { type: 'place', to: 8 }); // P2
    s = applyMorrisAction(s, { type: 'place', to: 1 }); // P1
    s = applyMorrisAction(s, { type: 'place', to: 9 }); // P2
    s = applyMorrisAction(s, { type: 'place', to: 2 }); // P1 forms mill 0-1-2!
    expect(s.phase).toBe('capture');
    const targets = getCapturableTargets(s.board, 2);
    expect(targets).toContain(8);
    s = applyMorrisAction(s, { type: 'capture', target: 8 });
    expect(s.phase).toBe('placing');
    expect(s.turn).toBe(2);
    const aiAction = chooseMorrisAI(s, 'medium', seededRng());
    expect(aiAction).not.toBeNull();
  });
});

describe('Backgammon engine', () => {
  it('initializes with equal pip counts, rolls dice, applies moves, and runs AI', () => {
    const s0 = createBackgammonState();
    expect(getPipCounts(s0)).toEqual({ p1: 167, p2: 167 });
    const rolled = rollDice(s0, seededRng());
    expect(rolled.dice).not.toBeNull();
    const moves = getBackgammonMoves(rolled);
    expect(moves.length).toBeGreaterThan(0);
    const s1 = applyBackgammonMove(rolled, moves[0]);
    expect(s1.remainingDice.length).toBeLessThan(rolled.remainingDice.length);
    const aiSeq = chooseBackgammonAI(rolled, 'medium', seededRng());
    expect(aiSeq.length).toBeGreaterThan(0);
  });
});

describe('Hnefatafl engine', () => {
  it('sets up 7x7 and 9x9 boards, moves pieces, and runs AI', () => {
    const s7 = createHnefataflState(7);
    expect(findTaflKing(s7.board)).toEqual([3, 3]);
    const s9 = createHnefataflState(9);
    expect(findTaflKing(s9.board)).toEqual([4, 4]);

    const moves = getTaflMoves(s7.board, s7.size, s7.turn);
    expect(moves.length).toBeGreaterThan(0);
    const next = applyHnefataflMove(s7, moves[0]);
    expect(next.turn).not.toBe(s7.turn);
    const aiMove = chooseHnefataflAI(next, 'medium', seededRng());
    expect(aiMove).not.toBeNull();
  });
});

describe('Card & Solitaire engines', () => {
  it('Klondike deals 7 columns and draws from stock', () => {
    const s0 = createKlondikeState(1, seededRng());
    expect(s0.tableau).toHaveLength(7);
    expect(s0.stock).toHaveLength(24);
    expect(isKlondikeWon(s0)).toBe(false);
    const s1 = drawFromStock(s0);
    expect(s1.waste).toHaveLength(1);
    expect(s1.stock).toHaveLength(23);
  });

  it('FreeCell deals 52 face-up cards and computes supermove capacity', () => {
    const s0 = createFreeCellState(seededRng());
    expect(s0.tableau.flat()).toHaveLength(52);
    expect(isFreeCellWon(s0)).toBe(false);
    expect(maxMovableCards(s0)).toBe(5);
  });

  it('Spider deals 10 columns and deals a row from stock', () => {
    const s0 = createSpiderState(1, seededRng());
    expect(s0.tableau).toHaveLength(10);
    expect(canDealFromStock(s0)).toBe(true);
    const s1 = dealFromStock(s0);
    expect(s1.stock.length).toBe(s0.stock.length - 1);
  });

  it('Blackjack bets, deals, evaluates hands, and settles stand', () => {
    expect(evaluateHand([
      { id: '1', suit: 'spades', rank: 1 },
      { id: '2', suit: 'hearts', rank: 13 },
    ]).isBlackjack).toBe(true);
    let s = createBlackjackState(false, seededRng());
    s = placeBet(s, 50);
    s = dealRound(s);
    if (s.phase === 'player') {
      s = hit(s);
      if (s.phase === 'player') s = stand(s);
    }
    expect(['settled', 'player']).toContain(s.phase);
  });

  it('Mahjong Solitaire generates solvable layout and removes free pairs', () => {
    const s0 = createMahjongState('pyramid', seededRng());
    const moves = getAvailableMoves(s0.tiles);
    expect(moves.length).toBeGreaterThan(0);
    const [a, b] = moves[0];
    const s1 = removePair(s0, a, b);
    expect(s1.tiles.filter((tile) => !tile.removed).length).toBe(s0.tiles.length - 2);
  });
});

describe('Puzzle & Logic engines', () => {
  it('Mastermind scores exact and misplaced pegs', () => {
    expect(evaluateMastermind([0, 1, 2, 3], [0, 2, 4, 3])).toEqual({ exact: 2, misplaced: 1 });
    const s0 = createMastermindState({ codeLength: 4, colorCount: 6 }, seededRng());
    const ready = { ...s0, draft: [...s0.secret] };
    const won = submitGuess(ready);
    expect(won.status).toBe('won');
  });

  it('15-Puzzle generates guaranteed solvable boards and slides tiles', () => {
    const s0 = createFifteenState(4, seededRng());
    expect(isSolvableBoard(s0.board, 4)).toBe(true);
    expect(isSolvedBoard(s0.board)).toBe(false);
    const blank = s0.board.indexOf(0);
    const neighbor = blank % 4 > 0 ? blank - 1 : blank + 1;
    const s1 = slideTileAt(s0, neighbor);
    expect(s1.moves).toBe(1);
  });

  it('Lights Out solves completely using hints', () => {
    let s = createLightsOutState(4, seededRng());
    expect(isLightsOutSolved(s.grid)).toBe(false);
    for (let i = 0; i < 32 && !isLightsOutSolved(s.grid); i++) {
      const hint = getLightsOutHint(s);
      expect(hint).not.toBeNull();
      s = toggleLightsOutCell(s, hint!);
    }
    expect(isLightsOutSolved(s.grid)).toBe(true);
  });

  it('KenKen generates valid Latin square puzzles with cages', () => {
    const puzzle = generateKenKen(4, seededRng());
    expect(puzzle.cages.length).toBeGreaterThan(0);
    expect(isKenKenSolved(puzzle, puzzle.solution)).toBe(true);
  });

  it('Flood-It expands flooded region on color selection', () => {
    const s0 = createFloodState(10, 6, seededRng());
    const startCount = countFlooded(s0.grid);
    const otherColor = (s0.grid[0][0] + 1) % 6;
    const s1 = applyFloodColor(s0, otherColor);
    expect(s1.moves).toBe(1);
    expect(countFlooded(s1.grid)).toBeGreaterThanOrEqual(startCount);
  });

  it('Peg Solitaire starts with 32 pegs and applies jumps', () => {
    const s0 = createPegState('english');
    expect(countPegs(s0.board)).toBe(32);
    const moves = getValidPegMoves(s0.board);
    expect(moves).toHaveLength(4);
    const s1 = applyPegMove(s0, moves[0]);
    expect(countPegs(s1.board)).toBe(31);
  });

  it('Pipes generates spanning-tree grid and rotates tiles', () => {
    const s0 = generatePipesPuzzle(5, seededRng());
    const s1 = rotatePipeTile(s0, 0, 0);
    expect(s1.moves).toBe(1);
  });

  it('Towers of Hanoi computes optimal moves and transfers discs', () => {
    expect(getOptimalMoves(4)).toBe(15);
    const s0 = createHanoiState(3);
    const s1 = applyHanoiMove(s0, 0, 2);
    expect(s1.moves).toBe(1);
    expect(s1.pegs[2]).toEqual([1]);
  });
});

describe('Retro Arcade engines', () => {
  it('Pong steps ball and paddle physics cleanly', () => {
    const s0 = { ...createPongState(DEFAULT_PONG_CONFIG, seededRng()), status: 'playing' as const };
    const { state } = stepPong(s0, { leftDir: 1, rightDir: 0 }, DEFAULT_PONG_CONFIG, seededRng());
    expect(state.ballX).not.toBe(s0.ballX);
  });

  it('Space Invaders initializes 55 aliens and steps frames', () => {
    const s0 = createInvadersState({ status: 'playing' });
    expect(s0.aliens).toHaveLength(55);
    const { state } = stepInvaders(s0, { left: false, right: true, fire: true }, seededRng());
    expect(state.bullets.length).toBeGreaterThanOrEqual(1);
  });

  it('Asteroids splits large rocks and steps ship motion', () => {
    const s0 = createAsteroidsState({ status: 'playing' }, seededRng());
    expect(s0.asteroids.length).toBeGreaterThan(0);
    const { pieces } = splitAsteroid(s0.asteroids[0], 100, 1, seededRng());
    expect(pieces).toHaveLength(2);
    const { state } = stepAsteroids(s0, { left: false, right: true, thrust: true, fire: true, hyperspace: false }, seededRng());
    expect(state.bullets.length).toBeGreaterThanOrEqual(1);
  });

  it('Simon Says advances on matching pad input', () => {
    const s0 = startSimonGame(seededRng());
    const ready = { ...s0, status: 'input' as const };
    const res = submitSimonInput(ready, ready.sequence[0], false);
    expect(res.result).toBe('roundComplete');
  });
});

describe('Dice & Tabletop engines', () => {
  it('Yahtzee scores categories and rolls dice', () => {
    expect(scoreCategory([6, 6, 6, 6, 6], 'yahtzee')).toBe(50);
    expect(scoreCategory([1, 2, 3, 4, 5], 'largeStraight')).toBe(40);
    const s0 = createYahtzeeState('solo');
    const s1 = rollYahtzee(s0, seededRng());
    expect(s1.rollsLeft).toBe(2);
  });

  it('Battleship randomizes fleet, starts battle, and fires shots', () => {
    const fleet = randomizeFleet(seededRng());
    expect(isFleetComplete(fleet)).toBe(true);
    const s0 = createBattleshipState('medium', seededRng());
    const started = startBattle({ ...s0, player: fleet });
    expect(started.phase).toBe('battle');
    const afterShot = applyPlayerShot(started, 0, 0);
    expect(afterShot.state.playerShots).toBe(1);
  });

  it('Quoridor generates legal pawn moves and runs AI', () => {
    const s0 = createQuoridorState();
    const moves = getLegalPawnMoves(s0, 0);
    expect(moves.length).toBeGreaterThanOrEqual(3);
    const s1 = applyQuoridorAction(s0, { type: 'move', to: moves[0] });
    expect(s1.turn).toBe(1);
    const aiAction = chooseQuoridorAI(s1, 'medium', seededRng());
    expect(aiAction).not.toBeNull();
  });

  it('Xiangqi generates 44 opening moves and runs AI', () => {
    const s0 = createXiangqiState();
    const moves = getXiangqiMoves(s0);
    expect(moves).toHaveLength(44);
    const s1 = applyXiangqiMove(s0, moves[0]);
    expect(s1.turn).toBe('b');
    const aiMove = chooseXiangqiAI(s1, 'medium');
    expect(aiMove).not.toBeNull();
  });

  it('Shogi generates 30 opening moves and runs AI', () => {
    const s0 = createShogiState();
    const moves = getShogiMoves(s0);
    expect(moves).toHaveLength(30);
    const s1 = applyShogiMove(s0, moves[0]);
    expect(s1.turn).toBe('w');
    const aiMove = chooseShogiAI(s1, 'medium');
    expect(aiMove).not.toBeNull();
  });
});

describe('i18n', () => {
  it('resolves device locales, switches across all 9 languages, and translates all 113 game instructions', async () => {
    expect(LANGUAGES).toHaveLength(9);
    expect(HUB_GAMES).toHaveLength(113);
    expect(resolveLanguage('auto', ['de-AT', 'en-US'])).toBe('de');
    expect(resolveLanguage('auto', ['zh-CN'])).toBe('zh');
    expect(resolveLanguage('auto', ['sv-SE'])).toBe('en');

    await setLanguage('ja');
    expect(translateTitle('Go')).toBe('囲碁');
    expect(translateTitle('Shogi')).toBe('将棋');
    expect(translatePillLabel('Wins')).not.toBe('Wins');
    expect(t('hub.stat.wins', { wins: 5 })).toContain('5');
    for (const game of HUB_GAMES) {
      const help = translateHelp(game.name);
      expect(help, `Missing Japanese help for ${game.name}`).toBeTruthy();
      expect(help!.split('\n').length).toBeGreaterThanOrEqual(3);
      const highlights = tOptional(`game.${game.id}.highlights`);
      expect(highlights, `Missing Japanese highlights for ${game.id}`).toBeTruthy();
      expect(highlights!.split('\n')).toHaveLength(3);
    }

    await setLanguage('en');
    expect(translateTitle('Go')).toBe('Go');
    for (const game of HUB_GAMES) {
      expect(translateHelp(game.name), `Missing English help for ${game.name}`).toBeTruthy();
    }
  });
});

describe('Daily Challenges & Backup', () => {
  it('produces deterministic daily PRNG sequences and computes streaks', () => {
    const r1 = getDailyRng('sudoku', '2026-12-30');
    const r2 = getDailyRng('sudoku', '2026-12-30');
    const rOther = getDailyRng('sudoku', '2026-12-31');
    const seq1 = [r1(), r1(), r1(), r1()];
    const seq2 = [r2(), r2(), r2(), r2()];
    const seqOther = [rOther(), rOther(), rOther(), rOther()];
    expect(seq1).toEqual(seq2);
    expect(seq1).not.toEqual(seqOther);
    expect(createSeededRng('abc')()).toBeGreaterThanOrEqual(0);

    const streak = getDailyStreak('2026-12-30', {
      completed: {
        '2026-12-25': ['wordplay'],
        '2026-12-28': ['sudoku'],
        '2026-12-29': ['nonogram', 'kenken'],
        '2026-12-30': ['wordplay'],
      },
    });
    expect(streak.current).toBe(3);
    expect(streak.best).toBe(3);
    expect(streak.todayCount).toBe(1);
    expect(streak.totalDays).toBe(4);
  });

  it('validates backup JSON format on import', () => {
    expect(importSaveData('not json')).toEqual({ ok: false, error: 'invalid_json' });
    expect(importSaveData(JSON.stringify({ app: 'other', version: 1 }))).toEqual({
      ok: false,
      error: 'invalid_format',
    });
  });
});
