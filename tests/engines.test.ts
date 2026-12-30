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
