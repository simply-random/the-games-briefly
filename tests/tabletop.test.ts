import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../shared/daily';
import { range, sum, withAt } from '../shared/util';
import * as star from '../games/chinesecheckers/engine';
import * as domino from '../games/dominoes/engine';
import * as fox from '../games/foxgeese/engine';
import * as liar from '../games/liarsdice/engine';
import * as ludo from '../games/ludo/engine';
import * as pent from '../games/pentago/engine';
import * as pig from '../games/pig/engine';

const rngs = (name: string, n: number) => range(n).map((k) => createSeededRng(`${name}${k}`));

describe('Pentago', () => {
  it('turns quadrants and undoes a turn with its opposite', () => {
    const board = range(36).map((i) => (i === 0 ? 1 : i === 1 ? 2 : 0));
    const turned = pent.twistBoard(board, 0, true);
    expect(turned[2]).toBe(1);
    expect(turned[8]).toBe(2);
    expect(pent.twistBoard(turned, 0, false)).toEqual(board);
  });
  it('completes its own five and blocks the opponent', () => {
    const own = [0, 1, 2, 3].reduce((b, i) => withAt(b, i, 1), range(36).map(() => 0));
    const s: pent.PentagoState = { board: own, turn: 1, twist: false, result: 0 };
    expect(pent.placeMarble(s, pent.choosePentago(s, 2).cell)!.result).toBe(1);
    // Four in a middle row leave the opponent several threats; the reply must stop an instant win.
    const reply = { ...s, turn: 2 as const };
    const m = pent.choosePentago(reply, 3, createSeededRng('p'));
    const after = pent.twistQuadrant(pent.placeMarble(reply, m.cell)!, m.q, m.clockwise)!;
    expect(range(36).some((i) => pent.placeMarble(after, i)?.result === 1)).toBe(false);
  });
  it('hard beats easy', () => {
    let wins = 0;
    for (const rng of rngs('pentago', 6)) {
      let s = pent.newPentago();
      while (!s.result) {
        const m = pent.choosePentago(s, s.turn === 1 ? 1 : 3, rng);
        const placed = pent.placeMarble(s, m.cell)!;
        s = placed.result ? placed : pent.twistQuadrant(placed, m.q, m.clockwise)!;
      }
      if (s.result === 2) wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(5);
  });
});

describe('Fox and Geese', () => {
  it('starts with 13 geese that cannot move backwards', () => {
    const s = fox.newFox();
    expect(fox.geeseLeft(s)).toBe(13);
    expect(fox.ON_BOARD.filter(Boolean)).toHaveLength(33);
    expect(fox.foxMoves(s).every((m) => m.to >= m.from - 1)).toBe(true);
  });
  it('plays AI games to a result', () => {
    const results = rngs('fox', 4).map((rng) => {
      let s = fox.newFox();
      for (let step = 0; !s.result; step++) {
        expect(step).toBeLessThan(2000);
        s = fox.foxAI(s, 2, rng);
      }
      return s.result;
    });
    expect(results.every((r) => r > 0)).toBe(true);
  });
});

describe('Chinese Checkers', () => {
  it('has 121 holes and ten marbles per side', () => {
    const s = star.newStar();
    expect(star.HOLES).toHaveLength(121);
    expect(s.board.filter((x) => x === 1)).toHaveLength(10);
    expect(s.board.filter((x) => x === 2)).toHaveLength(10);
  });
  it('AI games reach a winner at every level', () => {
    for (const level of [1, 2, 3]) {
      const rng = createSeededRng(`star${level}`);
      let s = star.newStar();
      for (let step = 0; !s.winner; step++) {
        expect(step).toBeLessThan(600);
        const m = star.chooseStar(s, level, rng)!;
        expect(star.starMoves(s.board, m.from).has(m.to)).toBe(true);
        s = star.moveStar(s, m.from, m.to);
      }
      expect(star.starHome(s.board, s.winner)).toBeGreaterThanOrEqual(6);
    }
  });
});

describe('Ludo', () => {
  it('has a closed 52-square track that meets every home lane', () => {
    expect(new Set(ludo.TRACK.map(String)).size).toBe(52);
    ludo.TRACK.forEach(([r, c], i) => {
      const [r2, c2] = ludo.TRACK[(i + 1) % 52];
      expect(Math.max(Math.abs(r - r2), Math.abs(c - c2))).toBe(1);
    });
    for (const color of range(4)) {
      const [r, c] = ludo.squareOf(color, 50);
      const [r2, c2] = ludo.squareOf(color, 51);
      expect(Math.abs(r - r2) + Math.abs(c - c2)).toBe(1);
    }
  });
  it('captures on open squares but not on safe ones', () => {
    const s: ludo.LudoState = { ...ludo.newLudo(2, 2), tokens: [[1, -1], [29, 34]], die: 2 };
    expect(ludo.trackIndex(2, 29)).toBe(3);
    expect(ludo.moveLudo(s, 0)).toMatchObject({ captured: true, next: { tokens: [[3, -1], [-1, 34]] } });
    expect(ludo.moveLudo({ ...s, tokens: [[6, -1], [34, 0]] }, 0).captured).toBe(false);
  });
  it('AI games finish', () => {
    for (const players of [2, 4]) {
      for (const rng of rngs(`ludo${players}`, 5)) {
        let s = ludo.newLudo(players, 4);
        for (let step = 0; s.winner < 0; step++) {
          expect(step).toBeLessThan(20000);
          if (s.die === null) s = ludo.rollLudo(s, rng);
          else s = ludo.mustPass(s) ? ludo.passLudo(s) : ludo.moveLudo(s, ludo.chooseLudo(s)).next;
        }
      }
    }
  });
});

describe('Pig', () => {
  it('hard AI beats easy AI more often than not', () => {
    const rng = createSeededRng('pig');
    let wins = 0;
    for (let g = 0; g < 2000; g++) {
      let s: pig.PigState = { ...pig.newPig(100), turn: g % 2 ? 1 : 0 };
      while (s.winner < 0) s = pig.pigRolls(s, s.turn ? 3 : 1) ? pig.rollPig(s, rng) : pig.holdPig(s);
      wins += s.winner;
    }
    expect(wins).toBeGreaterThan(1050);
  });
});

describe('Liar’s Dice', () => {
  it('counts wild ones, orders bids and computes odds', () => {
    expect(liar.countFace([1, 1, 4, 5, 4], 4)).toBe(4);
    expect(liar.isHigher({ count: 3, face: 2 }, { count: 3, face: 5 })).toBe(false);
    expect(liar.isHigher({ count: 4, face: 2 }, { count: 3, face: 5 })).toBe(true);
    expect(liar.chanceAtLeast(1, 2)).toBeCloseTo(5 / 9);
  });
  it('AI games finish with only legal bids', () => {
    for (const players of [2, 3, 4]) {
      for (const rng of rngs(`liar${players}`, 10)) {
        let s = liar.newLiar(players, rng);
        for (let step = 0; s.phase !== 'over'; step++) {
          expect(step).toBeLessThan(2000);
          if (s.phase === 'reveal') s = liar.nextLiarRound(s, rng);
          else {
            const next = liar.liarAI(s, rng);
            if (next.phase === 'bid') expect(liar.isHigher(next.bid!, s.bid)).toBe(true);
            s = next;
          }
        }
      }
    }
  });
});

describe('Dominoes', () => {
  it('AI games finish with a chain whose halves match', () => {
    expect(domino.SET).toHaveLength(28);
    for (const players of [2, 3, 4]) {
      for (const rng of rngs(`domino${players}`, 10)) {
        let s = domino.newDominoes(players, 100, rng);
        for (let step = 0; s.phase !== 'over'; step++) {
          expect(step).toBeLessThan(5000);
          if (s.phase === 'roundEnd') s = domino.nextDominoRound(s, rng);
          else s = domino.dominoAI(s);
          s.chain.slice(1).forEach((t, i) => expect(t[0]).toBe(s.chain[i][1]));
          expect(sum(s.hands.map((h) => h.length)) + s.stock.length + s.chain.length).toBe(28);
        }
      }
    }
  });
});
