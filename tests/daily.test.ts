import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { DAILY_GAME_IDS, createSeededRng, getDailyRng } from '../shared/daily';
import { loadOpened, recordOpened } from '../shared/recent';
import { range } from '../shared/util';
import { HUB_GAMES } from '../hub/games';
import { golfWinnable, newGolf } from '../games/golf/engine';
import { generateHashi } from '../games/hashi/engine';
import { generateKakuro } from '../games/kakuro/engine';
import { generateKiller } from '../games/killersudoku/engine';
import { choosePentago, newPentago, placeMarble, twistQuadrant } from '../games/pentago/engine';
import { generateSlitherlink } from '../games/slitherlink/engine';
import { generateStarBattle } from '../games/starbattle/engine';
import { generateSearch } from '../games/wordsearch/engine';

const DATES = ['2026-12-31', '2027-01-01', '2027-02-28', '2027-07-04'];

describe('Daily Challenges of the logic puzzles', () => {
  it.each([
    ['slitherlink', (rng: () => number) => generateSlitherlink(7, rng)],
    ['kakuro', (rng: () => number) => generateKakuro(8, rng)],
    ['hashi', (rng: () => number) => generateHashi(9, rng)],
    ['starbattle', (rng: () => number) => generateStarBattle(8, rng)],
    ['killersudoku', (rng: () => number) => generateKiller(2, rng)],
    ['wordsearch', (rng: () => number) => generateSearch('en', 10, rng)],
  ] as const)('%s gives the same puzzle all day and another one the next', (id, make) => {
    const puzzles = DATES.map((d) => JSON.stringify(make(getDailyRng(id, d))));
    expect(JSON.stringify(make(getDailyRng(id, DATES[0])))).toBe(puzzles[0]);
    expect(new Set(puzzles).size).toBe(DATES.length);
  });
  it('is offered for games in the hub that show the daily banner', () => {
    for (const id of DAILY_GAME_IDS) {
      expect(HUB_GAMES.some((g) => g.id === id)).toBe(true);
      const file = `games/${id}/App.tsx`;
      expect(existsSync(file)).toBe(true);
      expect(readFileSync(file, 'utf8')).toMatch(/dailyBadge|daily: \d/);
    }
  });
});

describe('Recently opened games', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('remembers when a game was opened and survives damaged data', () => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    });
    recordOpened('hashi', 5);
    recordOpened('chess', 9);
    expect(loadOpened()).toEqual({ hashi: 5, chess: 9 });
    data.forEach((_, k) => data.set(k, '{oops'));
    expect(loadOpened()).toEqual({});
  });
});

describe('Difficulty', () => {
  it('Golf only deals games that can be won', () => {
    for (const k of range(6)) expect(golfWinnable(newGolf(k % 2 === 0, createSeededRng(`deal${k}`)))).toBe(true);
    const stuck = { columns: [[0], [], [], [], [], [], []], pile: [5], stock: [], wrap: false };
    expect(golfWinnable(stuck)).toBe(false);
  });
  it('Pentago on hard beats medium', () => {
    let wins = 0;
    for (const k of range(6)) {
      const rng = createSeededRng(`levels${k}`);
      const hard = (k % 2) + 1;
      let s = newPentago();
      while (!s.result) {
        const m = choosePentago(s, s.turn === hard ? 3 : 2, rng);
        const placed = placeMarble(s, m.cell)!;
        s = placed.result ? placed : twistQuadrant(placed, m.q, m.clockwise)!;
      }
      if (s.result === hard) wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(5);
  });
});
