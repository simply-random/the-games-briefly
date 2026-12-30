import { describe, expect, it } from 'vitest';
import { createInitialState, hasMoves, move } from '../games/2048/engine';
import { createBoard, revealCell, toggleFlag } from '../games/minesweeper/engine';
import { generateSudoku, getConflicts, isSolved } from '../games/sudoku/engine';
import { createSnakeState, stepSnake } from '../games/snake/engine';
import { createBlocksState, hardDrop, movePiece, rotatePiece } from '../games/blocks/engine';
import { evaluateGuess, getDailyWord, getKeyboardStatuses } from '../games/wordplay/engine';
import { closeMismatched, createMemoryState, flipCard } from '../games/memory/engine';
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
