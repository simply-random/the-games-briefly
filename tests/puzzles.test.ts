import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../shared/daily';
import { solveDigits } from '../shared/solver';
import { binairoCandidates, binairoSolved, generateBinairo } from '../games/binairo/engine';
import { futoshikiCandidates, futoshikiErrors, futoshikiSolved, generateFutoshiki } from '../games/futoshiki/engine';
import { countHashi, generateHashi, hashiSolved } from '../games/hashi/engine';
import { generateHitori, hitoriSolved } from '../games/hitori/engine';
import { generateKakuro, kakuroSolved } from '../games/kakuro/engine';
import { generateKiller, killerCandidates, killerSolved } from '../games/killersudoku/engine';
import { countNurikabe, generateNurikabe, nurikabeSolved } from '../games/nurikabe/engine';
import { countLoops, generateSlitherlink, slitherSolved } from '../games/slitherlink/engine';
import { generateStarBattle, solveStarBattle, starSolved } from '../games/starbattle/engine';

/** Runs `check` on a few reproducible puzzles of every size. */
function each(name: string, sizes: number[], check: (size: number, rng: () => number) => void, seeds = 4) {
  for (const size of sizes) {
    it(`${name} ${size}`, () => {
      for (let k = 0; k < seeds; k++) check(size, createSeededRng(`${name}-${size}-${k}`));
    });
  }
}

describe('Generated logic puzzles have one solution', () => {
  each('futoshiki', [4, 5, 6], (n, rng) => {
    const p = generateFutoshiki(n, rng);
    expect(solveDigits(p.given, futoshikiCandidates(n, p.signs)).solutions).toEqual([p.solution]);
    expect(futoshikiSolved(p, p.solution)).toBe(true);
    expect(futoshikiSolved(p, p.given)).toBe(false);
    expect(futoshikiErrors(p, p.solution.map(() => 1)).size).toBe(n * n);
  });
  each('binairo', [6, 8, 10], (n, rng) => {
    const p = generateBinairo(n, rng);
    expect(solveDigits(p.given, binairoCandidates(n)).solutions).toEqual([p.solution]);
    expect(binairoSolved(n, p.solution)).toBe(true);
    expect(p.given.filter(Boolean).length).toBeLessThan(n * n * 0.5);
  });
  each('killer sudoku', [1, 2, 3], (level, rng) => {
    const p = generateKiller(level, rng);
    expect(p.cages.flatMap((c) => c.cells)).toHaveLength(81);
    expect(solveDigits(p.given, killerCandidates(p.cages, p.cageOf)).solutions).toEqual([p.solution]);
    expect(killerSolved(p, p.solution)).toBe(true);
  });
  each('kakuro', [6, 8, 10], (n, rng) => {
    const p = generateKakuro(n, rng);
    expect(kakuroSolved(p, p.solution)).toBe(true);
    expect(p.runs.every((r) => r.cells.length > 1 && !p.white[r.clue])).toBe(true);
    expect(p.given.filter(Boolean).length).toBeLessThan(p.white.filter(Boolean).length * 0.4);
  });
  each('hitori', [5, 6, 8], (n, rng) => {
    const p = generateHitori(n, rng);
    expect(hitoriSolved(p, p.shaded.map((b) => (b ? 2 : 0)))).toBe(true);
    expect(hitoriSolved(p, p.shaded.map(() => 0))).toBe(false);
  });
  each('star battle', [6, 8, 9], (n, rng) => {
    const p = generateStarBattle(n, rng);
    expect(solveStarBattle(n, p.region)).toEqual([p.stars]);
    const marks = p.region.map((_, i) => (p.stars[Math.floor(i / n)] === i % n ? 2 : 0));
    expect(starSolved(p, marks)).toBe(true);
  });
  each('nurikabe', [5, 6, 7], (n, rng) => {
    const p = generateNurikabe(n, rng);
    expect(countNurikabe(n, p.clues)).toBe(1);
    expect(nurikabeSolved(p, p.sea.map((b) => (b ? 1 : 0)))).toBe(true);
  });
  each('slitherlink', [5, 7, 9], (n, rng) => {
    const p = generateSlitherlink(n, rng);
    expect(countLoops(n, p.clues)).toBe(1);
    expect(slitherSolved(p, p.loop.map((b) => (b ? 1 : 2)))).toBe(true);
    expect(slitherSolved(p, p.loop.map(() => 0))).toBe(false);
  });
  each('hashi', [7, 9, 11], (n, rng) => {
    const p = generateHashi(n, rng);
    expect(countHashi(p.need, p.links)).toBe(1);
    expect(hashiSolved(p, p.solution)).toBe(true);
  });
});
