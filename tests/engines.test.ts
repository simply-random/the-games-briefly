import { describe, expect, it } from 'vitest';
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
import { LANGUAGES, resolveLanguage, setLanguage, t, translatePillLabel, translateTitle } from '../shared/i18n';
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

describe('i18n', () => {
  it('resolves device locales and switches across all 9 languages', async () => {
    expect(LANGUAGES).toHaveLength(9);
    expect(resolveLanguage('auto', ['de-AT', 'en-US'])).toBe('de');
    expect(resolveLanguage('auto', ['zh-CN'])).toBe('zh');
    expect(resolveLanguage('auto', ['sv-SE'])).toBe('en');

    await setLanguage('ja');
    expect(translateTitle('Go')).toBe('囲碁');
    expect(translatePillLabel('Wins')).not.toBe('Wins');
    expect(t('hub.stat.wins', { wins: 5 })).toContain('5');

    await setLanguage('en');
    expect(translateTitle('Go')).toBe('Go');
  });
});
