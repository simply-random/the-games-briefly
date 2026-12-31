import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../shared/daily';
import { range } from '../shared/util';
import { fitOver, newFit, placeShape, type FitState } from '../games/blockfit/engine';
import { createSokobanLevel, fewestPushes, moveSokoban, sokobanSolved, startSokoban } from '../games/sokoban/engine';
import { createTangram, overlaps, snapPose, tangramSolved, TRAY } from '../games/tangram/engine';
import { generateWater, pour, solveWater, waterSolved } from '../games/watersort/engine';

describe('Sokoban', () => {
  it('builds repeatable levels whose par is the true minimum', () => {
    for (const n of [1, 2, 3, 6, 12, 20]) {
      const level = createSokobanLevel(n);
      expect(createSokobanLevel(n)).toEqual(level);
      expect(level.par).toBeGreaterThan(3);
      expect(fewestPushes(level, startSokoban(level))).toBe(level.par);
      expect(sokobanSolved(level, startSokoban(level))).toBe(false);
    }
  });
  it('stops at walls and at two boxes in a row', () => {
    const floor = range(72).map((i) => i > 9 && i < 14);
    const level = { level: 0, floor, goals: [13], boxes: [11], player: 10, par: 2 };
    const s = startSokoban(level);
    expect(moveSokoban(level, s, 'left')).toBeNull();
    const pushed = moveSokoban(level, s, 'right')!;
    expect(pushed).toEqual({ player: 11, boxes: [12], moves: 1, pushes: 1 });
    expect(moveSokoban(level, { ...s, boxes: [11, 12] }, 'right')).toBeNull();
    expect(sokobanSolved(level, moveSokoban(level, pushed, 'right')!)).toBe(true);
  });
});

describe('Water Sort', () => {
  it('deals solvable tubes', () => {
    for (const colors of [4, 6, 9]) {
      for (const k of range(4)) {
        const start = generateWater(colors, createSeededRng(`water${colors}${k}`));
        const end = solveWater(start)!.reduce((tubes, [a, b]) => pour(tubes, a, b), start);
        expect(waterSolved(end)).toBe(true);
      }
    }
  });
});

describe('Block Fit', () => {
  it('clears full lines and rewards several at once', () => {
    const board = range(100).map((i) => (i < 9 || (i % 10 === 9 && i > 9) ? 1 : 0));
    const s: FitState = { board, tray: [0, 1, 1], score: 0, cleared: [] };
    const next = placeShape(s, 0, 0, 9)!;
    expect(next.score).toBe(31);
    expect(next.board.every((x) => x === 0)).toBe(true);
    expect(placeShape(s, 0, 0, 0)).toBeNull();
  });
  it('ends when nothing fits', () => {
    expect(fitOver(newFit())).toBe(false);
    expect(fitOver({ ...newFit(), board: range(100).map(() => 1) })).toBe(true);
  });
});

describe('Tangram', () => {
  it('builds figures from seven pieces that do not overlap', () => {
    for (const level of [1, 2, 3, 4, 5, 9]) {
      const t = createTangram(level);
      t.target.forEach((a, i) => t.target.slice(i + 1).forEach((b) => expect(overlaps(a, b)).toBe(false)));
      expect(tangramSolved(t, t.solution)).toBe(true);
      expect(tangramSolved(t, TRAY)).toBe(false);
      const nudged = t.solution.map((p, k) => (k === 0 ? { ...p, x: p.x + 0.15, y: p.y - 0.1 } : p));
      expect(tangramSolved(t, nudged)).toBe(false);
      expect(tangramSolved(t, nudged.map((p, k) => (k === 0 ? snapPose(t, nudged, 0) : p)))).toBe(true);
    }
  });
});
