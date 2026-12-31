import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ACHIEVEMENTS, loadProgress, loadUnlocked, unlockNew } from '../shared/achievements';
import { DAILY_GAME_IDS, getDailyDate, getDailyStreak, getTodayKey, isDailyCompleted, loadDailyStore, recordDailyCompletion } from '../shared/daily';
import { messages as en } from '../shared/i18n/en';
import { dropSave, listSaves, loadSave, writeSave } from '../shared/save';
import { recordGameResult } from '../shared/stats';
import { tryMove, type TutorialStep } from '../shared/tutorial';
import { sum } from '../shared/util';
import { HUB_GAMES } from '../hub/games';
import { DEALT, KEPT, PILE, TUTORIAL as CRIBBAGE } from '../games/cribbage/tutorial';
import { pip } from '../games/cribbage/engine';
import { countHashi, hashiSolved } from '../games/hashi/engine';
import * as hashi from '../games/hashi/tutorial';
import { hitoriSolved } from '../games/hitori/engine';
import * as hitori from '../games/hitori/tutorial';
import { applyHnefataflMove, createHnefataflState, getValidMovesFrom, type TaflPiece } from '../games/hnefatafl/engine';
import { MOVES, play, TUTORIAL as TAFL } from '../games/hnefatafl/tutorial';
import { countNurikabe, nurikabeSolved } from '../games/nurikabe/engine';
import * as nurikabe from '../games/nurikabe/tutorial';
import { countLoops, slitherSolved } from '../games/slitherlink/engine';
import * as slitherlink from '../games/slitherlink/tutorial';

class FakeStorage {
  map = new Map<string, string>();
  limit = Infinity;
  get length() {
    return this.map.size;
  }
  key = (i: number) => [...this.map.keys()][i] ?? null;
  getItem = (k: string) => this.map.get(k) ?? null;
  removeItem = (k: string) => void this.map.delete(k);
  setItem = (k: string, v: string) => {
    const others = [...this.map].reduce((n, [key, value]) => n + (key === k ? 0 : value.length), 0);
    if (others + v.length > this.limit) throw new Error('full');
    this.map.set(k, v);
  };
}
let storage: FakeStorage;
beforeEach(() => {
  storage = new FakeStorage();
  vi.stubGlobal('localStorage', storage);
});
afterEach(() => vi.unstubAllGlobals());

describe('saved games', () => {
  it('keeps free and daily games apart and lists the latest first', () => {
    writeSave('hashi', undefined, { game: 1 }, 1000);
    writeSave('hashi', '2026-12-05', { game: 2 }, 2000);
    expect(loadSave('hashi')).toEqual({ game: 1 });
    expect(loadSave('hashi', '2026-12-05')).toEqual({ game: 2 });
    expect(listSaves(3000)).toEqual([
      { id: 'hashi', date: '2026-12-05', t: 2000 },
      { id: 'hashi', date: undefined, t: 1000 },
    ]);
    dropSave('hashi');
    expect(loadSave('hashi')).toBeNull();
    expect(loadSave('hashi', '2026-12-05')).toEqual({ game: 2 });
  });
  it('removes outdated and unreadable games', () => {
    writeSave('chess', undefined, { a: 1 }, 0);
    storage.setItem('the-games-briefly-save-go', '{broken');
    expect(listSaves(61 * 864e5)).toEqual([]);
    expect(storage.length).toBe(0);
  });
  it('shortens a long undo history and gives up the oldest game when storage is full', () => {
    const history = Array.from({ length: 100 }, (_, i) => String(i).padEnd(5000));
    writeSave('go', undefined, { history }, 2);
    expect(loadSave('go')!.history).toEqual(history.slice(-40));
    storage.map.clear();
    storage.limit = 220;
    writeSave('chess', undefined, { x: 'a'.repeat(100) }, 1);
    writeSave('hex', undefined, { x: 'b'.repeat(100) }, 2);
    expect(listSaves(3).map((s) => s.id)).toEqual(['hex']);
  });
});

describe('past Daily Challenges', () => {
  const at = (search: string) => {
    vi.stubGlobal('window', { location: { search }, dispatchEvent: () => true });
    return getDailyDate();
  };
  it('accepts only real past days', () => {
    vi.useFakeTimers({ now: new Date(2027, 0, 10, 12) });
    try {
      expect(at('?daily=1&date=2026-12-24')).toBe('2026-12-24');
      for (const bad of ['', '2027-01-11', '2026-11-30', '2026-12-32', 'x']) expect(at(`?daily=1&date=${bad}`)).toBe('2027-01-10');
    } finally {
      vi.useRealTimers();
    }
  });
  it('counts a day made up later as done, but not for the streak', () => {
    recordDailyCompletion('hashi', '2026-12-02');
    recordDailyCompletion('hashi', '2026-12-02');
    recordDailyCompletion('sudoku');
    const store = loadDailyStore();
    expect(store.late).toEqual({ '2026-12-02': ['hashi'] });
    expect(isDailyCompleted('hashi', '2026-12-02', store)).toBe(true);
    expect(getDailyStreak(getTodayKey(), store)).toMatchObject({ current: 1, best: 1, totalDays: 1 });
  });
});

describe('achievements', () => {
  const ids = () => unlockNew().map((a) => a.id);
  it('have unique ids, and no goal exceeds what exists', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    expect(ACHIEVEMENTS.find((a) => a.id === 'sweep12')!.n).toBe(DAILY_GAME_IDS.length);
    expect(Math.max(...ACHIEVEMENTS.filter((a) => a.id.startsWith('tried')).map((a) => a.n))).toBe(HUB_GAMES.length);
    for (const a of ACHIEVEMENTS) expect(a.value(loadProgress())).toBe(0);
  });
  it('unlock once', () => {
    recordGameResult('chess', { won: true, timeSec: 300 });
    expect(ids()).toEqual(['wins1']);
    expect(ids()).toEqual([]);
    expect(loadUnlocked().wins1).toBeGreaterThan(0);
  });
  it('count hard wins only against the AI on its highest level', () => {
    const win = (id: 'pentago' | 'checkers' | 'sudoku', prefs: object) => {
      storage.setItem(`the-games-briefly-cfg-${id}`, JSON.stringify(prefs));
      return recordGameResult(id, { won: true }).hardWins ?? 0;
    };
    expect(win('pentago', { mode: 'ai', difficulty: 'easy' })).toBe(0);
    expect(win('pentago', { mode: '2p', difficulty: 'hard' })).toBe(0);
    expect(win('sudoku', { difficulty: 'hard' })).toBe(0);
    expect(win('pentago', { mode: 'ai', difficulty: 'hard' })).toBe(1);
    expect(win('checkers', { mode: 'ai', difficulty: 'hard' })).toBe(1);
    expect(recordGameResult('pentago', { won: false }).hardWins).toBe(1);
  });
});

describe('tutorials', () => {
  const finish = (start: readonly number[], steps: readonly TutorialStep[]) =>
    steps.reduce((s, step) => {
      const next = [...(step.start ?? s)];
      for (const [i, v] of step.goal) next[i] = v;
      return next;
    }, [...start]);

  it('solve puzzles that have exactly one solution', () => {
    expect(countLoops(3, slitherlink.PUZZLE.clues)).toBe(1);
    expect(slitherSolved(slitherlink.PUZZLE, finish(slitherlink.START, slitherlink.STEPS))).toBe(true);
    expect(countNurikabe(3, nurikabe.PUZZLE.clues)).toBe(1);
    expect(nurikabeSolved(nurikabe.PUZZLE, finish(nurikabe.START, nurikabe.STEPS))).toBe(true);
    expect(countHashi(hashi.PUZZLE.need, hashi.PUZZLE.links)).toBe(1);
    expect(hashiSolved(hashi.PUZZLE, finish(hashi.START, hashi.STEPS))).toBe(true);
    expect(hitoriSolved(hitori.PUZZLE, finish(hitori.START, hitori.STEPS))).toBe(true);
  });
  it('play legal Hnefatafl moves that capture a piece and win', () => {
    let s: readonly number[] = TAFL.start;
    const pieces = [TAFL.start.filter(Boolean).length];
    MOVES.forEach((move) => {
      const board = Array.from({ length: 7 }, (_, r) => s.slice(r * 7, r * 7 + 7) as TaflPiece[]);
      expect(getValidMovesFrom(board, 7, move.from[0], move.from[1])).toContainEqual(move.to);
      const after = applyHnefataflMove({ ...createHnefataflState(7), board, turn: 'defenders' }, move);
      expect(after.winner === 'defenders').toBe(move === MOVES[3]);
      s = play(s, move);
      pieces.push(s.filter(Boolean).length);
    });
    expect(pieces).toEqual([6, 6, 5, 5, 5]);
    expect(finish(TAFL.start, TAFL.steps)).toEqual(s);
  });
  it('add up in Cribbage', () => {
    const picked = (k: number, hand: number[]) => sum(CRIBBAGE.steps[k].goal.map(([i]) => pip(hand[i])));
    expect(CRIBBAGE.steps[0].goal.map(([i]) => DEALT[i])).toEqual(DEALT.slice(4));
    expect([picked(1, KEPT), picked(2, KEPT)]).toEqual([15, 15]);
    expect([sum(PILE.map(pip)), sum(PILE.map(pip)) + picked(3, KEPT)]).toEqual([27, 31]);
  });
  it('accept only changes that belong to the step', () => {
    const step: TutorialStep = { text: 'tut.next', goal: [[1, 2]] };
    const s = [0, 0];
    expect(tryMove(s, [0, 1], step)).toEqual([0, 1]);
    expect(tryMove(s, [1, 0], step)).toBe(s);
    expect(tryMove([0, 2], [0, 0], step)).toEqual([0, 2]);
  });
  it('have texts', () => {
    for (const { steps } of [slitherlink, nurikabe, hashi, hitori].map((m) => ({ steps: m.STEPS }))) for (const s of steps) expect(en[s.text]).toBeTruthy();
  });
});
