import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../shared/daily';
import { range } from '../shared/util';
import * as bubbles from '../games/bubbles/engine';
import * as match from '../games/match3/engine';
import * as maze from '../games/mazechase/engine';
import * as defense from '../games/missiles/engine';
import * as moles from '../games/moles/engine';
import * as react from '../games/reaction/engine';
import * as road from '../games/roadhop/engine';

describe('Gem Match', () => {
  it('starts without matches but with a move, and refills after clearing', () => {
    for (const k of range(10)) {
      const rng = createSeededRng(`gems${k}`);
      let gems = match.newGems(rng);
      expect(match.findMatches(gems).size).toBe(0);
      gems = match.swapGems(gems, ...match.findSwap(gems)!);
      const found = match.findMatches(gems);
      expect(found.size).toBeGreaterThanOrEqual(3);
      const next = match.collapse(gems, found, rng);
      expect(next).toHaveLength(64);
      expect(next.every((x) => x >= 0 && x < match.KINDS)).toBe(true);
      expect(match.findSwap(match.reshuffle(next, rng))).not.toBeNull();
    }
    expect(match.isAdjacent(7, 8)).toBe(false);
  });
});

describe('Bubble Shooter', () => {
  const empty = (): bubbles.BubbleState => {
    const s = bubbles.newBubbles(1, 0, createSeededRng('b'));
    return { ...s, rows: s.rows.map((r) => r.map(() => null)) };
  };
  it('pops three of a kind and drops hanging bubbles', () => {
    const s = empty();
    s.rows[0][0] = 0;
    s.rows[0][1] = 0;
    s.rows[0][9] = 2;
    s.rows[1][1] = 1;
    const next = bubbles.land({ ...s, current: 0 }, [0, 2]);
    expect(next.rows.flat().filter((k) => k !== null)).toEqual([2]);
    expect(next.score).toBe(50);
  });
  it('has symmetric neighbours and lands every shot in a free cell', () => {
    const rng = createSeededRng('shots');
    for (const shifted of [false, true]) {
      for (const r of range(5)) {
        for (const c of range(10)) for (const [y, x] of bubbles.around(shifted, r, c)) expect(bubbles.around(shifted, y, x)).toContainEqual([r, c]);
      }
    }
    let s = bubbles.newBubbles(1, 0, rng);
    for (let k = 0; k < 300 && !s.over; k++) {
      const { cell } = bubbles.trace(s, (rng() - 0.5) * 2.6);
      expect(s.rows[cell[0]][cell[1]]).toBeNull();
      s = bubbles.land(s, cell, rng);
    }
    expect(s.over || s.score > 0).toBe(true);
  });
});

describe('Maze Chase', () => {
  it('has a connected maze without dead ends', () => {
    const start = maze.newMaze();
    const open = range(maze.SIZE ** 2).filter((i) => !maze.isWall(i % maze.SIZE, Math.floor(i / maze.SIZE)));
    expect(start.food.size).toBe(open.length - 1);
    const next = (i: number) =>
      Object.values(maze.VEC)
        .map(([dx, dy]) => [((i % maze.SIZE) + dx + maze.SIZE) % maze.SIZE, Math.floor(i / maze.SIZE) + dy])
        .filter(([x, y]) => !maze.isWall(x, y))
        .map(([x, y]) => y * maze.SIZE + x);
    const seen = new Set([open[0]]);
    for (const i of seen) next(i).forEach((n) => seen.add(n));
    expect(seen.size).toBe(open.length);
    expect(open.every((i) => next(i).length > 1)).toBe(true);
  });
  it('keeps everyone out of the walls until the lives run out', () => {
    const rng = createSeededRng('maze');
    let s = maze.newMaze();
    for (let k = 0; k < 30000 && !s.over; k++) {
      if (rng() < 0.1) s = maze.turnMouse(s, (['up', 'down', 'left', 'right'] as const)[Math.floor(rng() * 4)]);
      s = maze.stepMaze(s, 1 / 60, rng);
      for (const m of [s.mouse, ...s.cats]) expect(maze.isWall(m.x, m.y)).toBe(false);
    }
    expect(s.over).toBe(true);
    expect(s.score).toBeGreaterThan(0);
  });
});

describe('Road Hopper', () => {
  it('has traffic that wraps out of sight and can be crossed by a careful player', () => {
    for (const lane of road.LANES) expect(lane.spacing * lane.count - lane.length).toBeGreaterThanOrEqual(road.WIDTH - 1);
    let s = road.newRoad();
    // Look ahead and take the first option that survives the next moments, preferring to go up.
    const survives = (x: road.RoadState) => {
      let y = x;
      for (let k = 0; k < 40; k++) y = road.stepRoad(y, 1 / 60);
      return y.lives === x.lives;
    };
    for (let k = 0; k < 20000 && s.level < 3 && !s.over; k++) {
      if (k % 8 === 0) {
        const options = [road.hop(s, 'up'), s, road.hop(s, 'left'), road.hop(s, 'right'), road.hop(s, 'down')];
        s = options.find(survives) ?? s;
      }
      s = road.stepRoad(s, 1 / 60);
    }
    expect(s.level).toBe(3);
  });
});

describe('Meteor Defense', () => {
  it('ends without defence and survives longer with it', () => {
    const play = (defend: boolean) => {
      const rng = createSeededRng('meteors');
      let s = defense.newDefense();
      for (let k = 0; k < 60 * 60 * 4 && !s.over; k++) {
        const rock = s.rocks.find((r) => r.y > 15 && !s.rockets.length);
        if (defend && rock && k % 12 === 0) s = defense.launch(s, rock.x + rock.vx * 0.7, rock.y + rock.vy * 0.7);
        s = defense.stepDefense(s, 1 / 60, rng);
      }
      return s;
    };
    const idle = play(false);
    expect(idle.over).toBe(true);
    expect(play(true).score).toBeGreaterThan(idle.score);
  });
});

describe('Mole Bop and Reaction Test', () => {
  it('scores moles, punishes bombs and stops after the time limit', () => {
    const base = { ...moles.newMoles(), score: 100 };
    const put = (kind: moles.Hole['kind']) => ({ ...base, holes: [{ kind, left: 1, hit: false }, ...base.holes.slice(1)] });
    expect(moles.whack(put('mole'), 0).score).toBe(111);
    expect(moles.whack(put('bomb'), 0).score).toBe(50);
    expect(moles.whack(moles.whack(put('mole'), 0), 0).score).toBe(111);
    let s = moles.newMoles();
    for (let k = 0; k < 60 * 46; k++) if (!s.over) s = moles.stepMoles(s, 1 / 60);
    expect(s.over).toBe(true);
  });
  it('catches early taps and averages five rounds', () => {
    let s = react.tapReaction(react.newReaction(), 0);
    expect(react.tapReaction(s, 0).phase).toBe('early');
    for (const ms of [200, 250, 300, 210, 240]) {
      s = react.tapReaction({ ...s, phase: 'go' }, ms);
      if (s.phase === 'shown') s = react.tapReaction(s, 0);
    }
    expect(s.phase).toBe('done');
    expect(react.average(s.times)).toBe(240);
    expect(react.reactionScore(s.times)).toBe(760);
  });
});
