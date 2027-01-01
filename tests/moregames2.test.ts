import { describe, expect, it } from 'vitest';
import * as Am from '../games/amazons/engine';
import * as Ca from '../games/canasta/engine';
import * as Cr from '../games/cryptogram/engine';
import { sayingsFor } from '../games/cryptogram/sayings';
import * as Fo from '../games/fortythieves/engine';
import * as Ga from '../games/galaxies/engine';
import * as Ji from '../games/jigsawsudoku/engine';
import * as Ko from '../games/koikoi/engine';
import * as Pr from '../games/president/engine';
import * as Sc from '../games/scopa/engine';
import * as Tr from '../games/tractor/engine';
import * as Ya from '../games/yajilin/engine';
import * as Yu from '../games/yutnori/engine';
import { createSeededRng } from '../shared/daily';
import { LANGUAGES } from '../shared/i18n';
import { neighbors4, range, sum } from '../shared/util';

const distinct = (cards: readonly number[], count: number) => {
  expect(cards).toHaveLength(count);
  expect(new Set(cards).size).toBe(count);
};

describe('Cryptogram', () => {
  it('encodes sayings that can be read again', () => {
    for (const { id: lang } of LANGUAGES) {
      expect(new Set(sayingsFor(lang)).size).toBe(sayingsFor(lang).length);
      for (const saying of sayingsFor(lang)) expect(Cr.plain(saying)).toMatch(/^[A-Z ,.'’;:!?-]+$/);
      let s = Cr.newCryptogram(lang, 1, undefined, createSeededRng(lang));
      expect(s.fixed).toHaveLength(5);
      expect(Object.entries(s.key).every(([c, l]) => c !== l)).toBe(true);
      for (const c of Object.keys(s.key)) s = Cr.write(s, c, s.key[c]);
      expect(Cr.cryptogramSolved(s)).toBe(true);
      expect([...s.code].map((c) => s.guess[c] ?? c).join('')).toBe(Cr.plain(s.saying));
    }
  });
  it('marks letters used twice and gives hints', () => {
    let s = Cr.newCryptogram('en', 3, undefined, createSeededRng('c'));
    const [a, b] = Object.keys(s.key);
    s = Cr.write(Cr.write(s, a, 'Q'), b, 'Q');
    expect(Cr.clashes(s)).toEqual(new Set([a, b]));
    for (let k = 0; !Cr.cryptogramSolved(s); k++) {
      expect(k).toBeLessThan(27);
      s = Cr.reveal(s);
    }
    expect(Cr.write(s, a, 'Q')).toBe(s);
  });
});

describe('Koi-Koi', () => {
  it('knows the scoring sets', () => {
    expect(range(48).filter((c) => Ko.kindOf(c) === 'bright')).toHaveLength(5);
    expect(range(48).filter((c) => Ko.kindOf(c) === 'animal')).toHaveLength(9);
    expect(range(48).filter((c) => Ko.kindOf(c) === 'ribbon')).toHaveLength(10);
    expect(Ko.yakuOf([0, 8, 28])).toEqual([[3, 5]]);
    expect(Ko.yakuOf([0, 8, 40])).toEqual([]);
    expect(Ko.yakuOf([0, 8, 28, 40])).toEqual([[2, 7]]);
    expect(Ko.yakuOf([0, 8, 28, 44])).toEqual([[1, 8]]);
    expect(Ko.yakuOf([0, 8, 28, 40, 44])).toEqual([[0, 10]]);
    expect(Ko.yakuOf([24, 36, 20])).toEqual([[4, 5]]);
    expect(Ko.yakuOf([8, 32, 28])).toEqual([[5, 5], [6, 5]]);
    expect(Ko.yakuOf([1, 5, 9, 21, 33, 37])).toEqual([[7, 5], [8, 5], [9, 2]]);
  });
  it('plays whole games and keeps all cards', () => {
    for (let k = 0; k < 30; k++) {
      const rng = createSeededRng('koi' + k);
      let s = Ko.newKoi(3, rng);
      let rounds = 1;
      while (s.phase !== 'over') {
        if (s.phase === 'roundEnd') {
          s = Ko.nextKoi(s, rng);
          rounds++;
        } else s = Ko.koiAI(s, s.turn ? 3 : 2, rng, 4);
        distinct([...s.deck, ...s.table, ...s.hands.flat(), ...s.taken.flat(), ...(s.card === null ? [] : [s.card])], 48);
      }
      expect(rounds).toBe(3);
    }
  });
});

describe('Tractor', () => {
  const card = (suit: number, rank: number, copy = 0) => suit * 13 + rank + copy * 54;
  const pair = (suit: number, rank: number) => [card(suit, rank), card(suit, rank, 1)];
  const t = { suit: 3, level: 3 };
  it('recognises tractors', () => {
    expect(Tr.isLead(t, [...pair(0, 4), ...pair(0, 5)])).toBe(true);
    // The level card is missing from its suit, so its neighbours touch.
    expect(Tr.isLead(t, [...pair(0, 2), ...pair(0, 4)])).toBe(true);
    expect(Tr.isLead(t, [...pair(0, 4), ...pair(0, 6)])).toBe(false);
    expect(Tr.isLead(t, [...pair(0, 4), ...pair(1, 5)])).toBe(false);
    expect(Tr.isLead(t, [card(0, 4), card(0, 5)])).toBe(false);
    // Ace of trumps, level cards, and both jokers run on.
    expect(Tr.isLead(t, [...pair(3, 12), ...pair(0, 3), ...pair(3, 3), 52, 106, 53, 107])).toBe(true);
  });
  it('demands the suit and its pairs', () => {
    const hand = [card(0, 1), card(0, 7), ...pair(0, 9), ...pair(1, 2)];
    expect(Tr.mayFollow(t, hand, pair(0, 5), pair(0, 9))).toBe(true);
    expect(Tr.mayFollow(t, hand, pair(0, 5), [card(0, 1), card(0, 7)])).toBe(false);
    expect(Tr.mayFollow(t, hand, [card(0, 5)], [card(1, 2)])).toBe(false);
    expect(Tr.mayFollow(t, hand, pair(2, 5), [card(0, 1), card(1, 2)])).toBe(true);
    expect(Tr.bestPlay(t, [pair(0, 5), pair(0, 9), [card(3, 1), card(3, 2)], pair(3, 0)])).toBe(3);
    expect(Tr.bestPlay(t, [pair(0, 5), pair(1, 9), pair(0, 4)])).toBe(0);
  });
  it('promotes the right team', () => {
    expect([0, 35, 40, 75, 80, 120, 200, 240].map(Tr.outcome).map((o) => (o.attackers ? o.steps : -o.steps))).toEqual([-3, -2, -1, -1, 0, 1, 3, 3]);
  });
  it('plays whole games and keeps all cards and points', () => {
    for (let k = 0; k < 4; k++) {
      const rng = createSeededRng('tractor' + k);
      let s = Tr.newTractor(3, rng);
      while (s.phase !== 'over') {
        if (s.phase === 'handEnd') s = Tr.nextTractor(s, rng);
        else if (s.phase === 'bid') s = Tr.makeBid(s, Tr.chooseTractorBid(s));
        else if (s.phase === 'bury') s = Tr.bury(s, Tr.chooseBury(s));
        else if (s.phase === 'trickEnd') s = Tr.collectTractor(s);
        else {
          const cards = Tr.chooseTractor(s, rng, 1);
          expect(Tr.mayPlay(s, cards)).toBe(true);
          s = Tr.playTractor(s, cards);
        }
        if (s.phase !== 'bury') distinct([...s.hands.flat(), ...s.gone, ...s.kitty], 108);
      }
      expect(Math.max(...s.levels)).toBe(3);
    }
  });
});

describe('Amazons', () => {
  it('moves and shoots like a queen', () => {
    // The classic opening position has 2176 moves.
    expect(Am.amazonsMoves(Am.newAmazons(10))).toHaveLength(2176);
    for (const n of [6, 8, 10]) expect(Am.newAmazons(n).cells.filter((c) => c === 1)).toHaveLength(n === 6 ? 3 : 4);
  });
  it('ends when a side cannot move', () => {
    for (let k = 0; k < 4; k++) {
      const rng = createSeededRng('am' + k);
      let s = Am.newAmazons(6);
      while (!s.result) {
        const m = Am.amazonsAI(s, 1 + ((k + s.turn) % 3), rng, 20);
        expect(Am.reach(6, s.cells, m.from)).toContain(m.to);
        expect(Am.arrowsAt(s, m.from, m.to)).toContain(m.arrow);
        s = Am.moveAmazons(s, m);
      }
      expect(s.turn).not.toBe(s.result);
      expect(Am.amazonsMoves({ ...s, result: 0 })).toHaveLength(0);
    }
  });
});

describe('Galaxies', () => {
  it('has exactly one solution', () => {
    for (let k = 0; k < 15; k++) {
      const p = Ga.generateGalaxies(5, createSeededRng('gal' + k));
      expect(Ga.galaxiesSolved(p, p.solution)).toBe(true);
      const found: number[][] = [];
      const search = (s: number[]) => {
        const i = s.indexOf(-1);
        if (i < 0) return void (Ga.galaxiesSolved(p, s) && found.push(s));
        if (Ga.galaxyErrors(p, s).size) return;
        p.dots.forEach((d, g) => {
          const j = Ga.mirror(5, d, i);
          if (j < 0 || s[j] !== -1) return;
          const next = [...s];
          next[i] = next[j] = g;
          search(next);
        });
      };
      search(Ga.startGalaxies(p));
      expect(found).toEqual([p.solution]);
    }
  });
  it('fills the opposite square as well', () => {
    const p = Ga.generateGalaxies(7, createSeededRng('paint'));
    let s = Ga.startGalaxies(p);
    p.solution.forEach((g, i) => (s = s[i] === g ? s : Ga.paintGalaxy(p, s, i, g)!));
    expect(Ga.galaxiesSolved(p, s)).toBe(true);
  });
});

describe('Canasta', () => {
  // Ranks run from the two (0) to the ace (12); suits are 13 apart, and jokers are 52 and 53.
  const base = (): Ca.CanastaState => ({ ...Ca.newCanasta(0, createSeededRng('canasta')), turn: 0, phase: 'play' });
  it('checks melds', () => {
    expect(Ca.layOut([], [5, 18, 31])).not.toBeNull();
    expect(Ca.layOut([], [5, 18, 52])).not.toBeNull();
    expect(Ca.layOut([], [5, 52, 53])).toBeNull();
    expect(Ca.layOut([], [1, 14, 55])).toBeNull();
    expect(Ca.layOut([], [5, 18, 52, 53, 0, 13])).toBeNull();
    expect([-5, 0, 1500, 3000].map(Ca.minimumFor)).toEqual([15, 50, 90, 120]);
    const s = { ...base(), hands: [[5, 18, 31, 12, 25, 38, 7], [8], [9], [10]] };
    expect(Ca.mayMeld(s, [5, 18, 31])).toBe(false);
    expect(Ca.mayMeld(s, [12, 25, 38])).toBe(true);
  });
  it('respects a frozen pile and ends the deal when the last cards take it', () => {
    const s: Ca.CanastaState = { ...base(), phase: 'draw', pile: [20, 31], hands: [[5, 52, 9, 10, 11], [8], [9], [10]], melds: [[{ rank: 6, cards: [6, 19, 32] }], []] };
    expect(Ca.mayTake({ ...s, frozen: false }, [5, 52])).toBe(true);
    expect(Ca.mayTake({ ...s, frozen: true }, [5, 52])).toBe(false);
    const last = { ...s, pile: [31], hands: [[5, 18], [8], [9], [10]], melds: [[{ rank: 6, cards: [6, 19, 32, 45, 60, 73, 86] }], []] };
    expect(Ca.mayTake(last, [5, 18])).toBe(true);
    const end = Ca.takePile(last, [5, 18]);
    expect(end.phase).toBe('over');
    expect(end.detail![0][1]).toBe(500);
    expect(end.detail![0][3]).toBe(100);
  });
  it('plays whole games and keeps all cards', () => {
    let out = 0;
    for (let k = 0; k < 40; k++) {
      const rng = createSeededRng('can' + k);
      let s = Ca.newCanasta(k % 4 ? 0 : 2500, rng);
      for (let steps = 0; s.phase !== 'over'; steps++) {
        expect(steps).toBeLessThan(6000);
        if (s.phase === 'handEnd') s = Ca.nextCanasta(s, rng);
        else {
          const discards = s.phase === 'play' && !Ca.chooseMeld(s);
          if (discards) expect(Ca.mayDiscard(s)).toBe(true);
          s = Ca.canastaAI(s);
        }
        distinct([...s.hands.flat(), ...s.stock, ...s.pile, ...s.reds.flat(), ...s.melds.flat().flatMap((m) => m.cards)], 108);
      }
      out += +(s.out >= 0);
    }
    expect(out).toBeGreaterThan(10);
  });
});

describe('Scopa', () => {
  const of = (suit: number, value: number) => Sc.DECK.find((c) => Math.floor(c / 13) === suit && Sc.valueOf(c) === value)!;
  it('takes single cards before sums', () => {
    expect(Sc.DECK).toHaveLength(40);
    expect(Sc.valueOf(Sc.SETTEBELLO)).toBe(7);
    const table = [of(0, 3), of(1, 4), of(2, 7), of(3, 5)];
    expect(Sc.captures(table, of(0, 7))).toEqual([[of(2, 7)]]);
    expect(Sc.captures(table, of(0, 8))).toEqual([[of(0, 3), of(3, 5)]]);
    expect(Sc.captures(table, of(0, 6))).toEqual([]);
    expect(Sc.primiera([0, 1, 2, 3].map((suit) => of(suit, 7)))).toBe(84);
    expect(Sc.primiera([of(0, 7), of(1, 7), of(2, 7)])).toBe(0);
  });
  it('plays whole games and keeps all cards', () => {
    for (let k = 0; k < 15; k++) {
      const rng = createSeededRng('scopa' + k);
      let s = Sc.newScopa(11, rng);
      while (s.phase !== 'over') {
        if (s.phase === 'handEnd') s = Sc.nextScopa(s, rng);
        else {
          const m = Sc.scopaAI(s, 1 + (k % 3), rng, 2);
          s = Sc.playScopa(s, m.card, m.won);
        }
        distinct([...s.deck, ...s.table, ...s.hands.flat(), ...s.taken.flat()], 40);
      }
      expect(Math.max(...s.scores)).toBeGreaterThanOrEqual(11);
    }
  });
});

describe('President', () => {
  it('compares sets of the same size', () => {
    const s = { ...Pr.newPresident(3, createSeededRng('p')), table: [5, 18] };
    expect(Pr.mayPlay(s, [6, 19])).toBe(true);
    expect(Pr.mayPlay(s, [0, 13])).toBe(true);
    expect(Pr.mayPlay(s, [4, 17])).toBe(false);
    expect(Pr.mayPlay(s, [6])).toBe(false);
    expect(Pr.mayPlay(s, [6, 20])).toBe(false);
  });
  it('plays whole games with card exchange', () => {
    for (let k = 0; k < 40; k++) {
      const rng = createSeededRng('pres' + k);
      let s = Pr.newPresident(5, rng);
      for (let steps = 0; s.phase !== 'over'; steps++) {
        expect(steps).toBeLessThan(2000);
        if (s.phase === 'roundEnd') {
          expect([...s.finished].sort()).toEqual([0, 1, 2, 3]);
          s = Pr.nextPresident(s, rng);
          distinct(s.hands.flat(), 52);
        } else if (s.phase === 'swap') {
          s = Pr.giveCards(s, Pr.chooseGift(s.hands[0], s.give));
          expect(s.hands.map((h) => h.length)).toEqual([13, 13, 13, 13]);
        } else {
          const cards = Pr.choosePresident(s);
          if (cards) expect(Pr.mayPlay(s, cards)).toBe(true);
          else expect(s.table).not.toBeNull();
          s = cards ? Pr.playPresident(s, cards) : Pr.passPresident(s);
        }
      }
      expect(sum(s.scores)).toBe(30);
    }
  });
});

describe('Yut Nori', () => {
  it('follows the board and its short cuts', () => {
    expect(Yu.pathOf(Yu.YARD, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(Yu.pathOf(4, 2)).toEqual([5, 6]);
    expect(Yu.pathOf(5, 3)).toEqual([20, 21, Yu.CENTRE]);
    expect(Yu.pathOf(5, 5)).toEqual([20, 21, Yu.CENTRE, 23, 24]);
    expect(Yu.pathOf(10, 5)).toEqual([25, 26, Yu.CENTRE, 27, 28]);
    expect(Yu.pathOf(Yu.CENTRE, 4)).toEqual([27, 28, Yu.LAST, Yu.HOME]);
    expect(Yu.pathOf(19, 1)).toEqual([Yu.LAST]);
    expect(Yu.pathOf(20, -1)).toEqual([5]);
    expect(Yu.countSticks([true, false, false, false])).toBe(-1);
    expect(Yu.countSticks([false, true, false, false])).toBe(1);
    expect(Yu.countSticks([false, false, false, false])).toBe(5);
  });
  it('stacks pieces and captures', () => {
    const s: Yu.YutState = { ...Yu.newYut(4), pieces: [[3, 3, -1, -1], [5, 5, -1, -1]], rolls: 0, steps: [2] };
    const next = Yu.moveYut(s, 0, 0);
    expect(next.pieces).toEqual([[5, 5, -1, -1], [-1, -1, -1, -1]]);
    expect([next.turn, next.rolls, next.event]).toEqual([0, 1, 'capture']);
  });
  it('plays whole games', () => {
    for (let k = 0; k < 40; k++) {
      const rng = createSeededRng('yut' + k);
      let s = Yu.newYut(k % 2 ? 4 : 2);
      for (let steps = 0; s.winner < 0; steps++) {
        expect(steps).toBeLessThan(3000);
        if (s.rolls) s = Yu.throwSticks(s, rng);
        else if (Yu.isStuck(s)) s = Yu.passYut(s);
        else {
          const { k: piece, use } = Yu.chooseYut(s, 1 + (k % 3), rng);
          s = Yu.moveYut(s, piece, use);
        }
      }
      expect(s.pieces[s.winner].every((x) => x === Yu.HOME)).toBe(true);
    }
  });
});

describe('Yajilin', () => {
  it('has exactly one solution', () => {
    const n = 5;
    for (let k = 0; k < 8; k++) {
      const p = Ya.generateYajilin(n, createSeededRng('yaj' + k));
      expect(Ya.yajilinSolved(p, [...p.shaded, ...p.loop].map(Number))).toBe(true);
      expect(Ya.yajilinSolved(p, Ya.startYajilin(p))).toBe(false);
      let count = 0;
      const shaded = Array<boolean>(n * n).fill(false);
      /** Loops through all remaining squares; each is found in both directions. */
      const loops = () => {
        const open = range(n * n).filter((i) => !shaded[i] && !p.clues[i]);
        const used = new Set([open[0]]);
        const walk = (i: number): number => {
          if (used.size === open.length) return +neighbors4(i, n, n).includes(open[0]);
          let found = 0;
          for (const j of neighbors4(i, n, n)) {
            if (shaded[j] || p.clues[j] || used.has(j)) continue;
            used.add(j);
            found += walk(j);
            used.delete(j);
          }
          return found;
        };
        return walk(open[0]) / 2;
      };
      const search = (i: number) => {
        if (i === n * n) {
          if (p.clues.every((c, j) => !c || Ya.sight(n, j, c.dir).filter((x) => shaded[x]).length === c.count)) count += loops();
          return;
        }
        search(i + 1);
        if (p.clues[i] || neighbors4(i, n, n).some((j) => shaded[j])) return;
        shaded[i] = true;
        search(i + 1);
        shaded[i] = false;
      };
      search(0);
      expect(count).toBe(1);
    }
  });
  it('makes all sizes', () => {
    for (const n of [6, 7]) {
      const p = Ya.generateYajilin(n, createSeededRng('big' + n));
      const marks = [...p.shaded, ...p.loop].map(Number);
      expect(Ya.yajilinErrors(p, marks).size).toBe(0);
      expect(Ya.yajilinSolved(p, marks)).toBe(true);
    }
  });
});

describe('Jigsaw Sudoku', () => {
  it('has whole regions and exactly one solution', () => {
    for (const n of [6, 6, 6, 7, 9]) {
      const p = Ji.generateJigsaw(n, createSeededRng('jig' + n));
      expect(range(n).map((g) => p.region.filter((x) => x === g).length)).toEqual(Array(n).fill(n));
      expect(Ji.jigsawSolved(p, p.solution)).toBe(true);
      const peers = Ji.peersOf(n, p.region);
      const tints = Ji.regionTints(n, p.region);
      range(n * n).forEach((i) => neighbors4(i, n, n).forEach((j) => p.region[i] !== p.region[j] && expect(tints[p.region[i]]).not.toBe(tints[p.region[j]])));
      const v = p.solution.map((x, i) => (p.given[i] ? x : 0));
      let count = 0;
      const search = () => {
        let best: number[] | null = null;
        let at = -1;
        v.forEach((x, i) => {
          if (x || (best && best.length < 2)) return;
          const free = range(n).map((d) => d + 1).filter((d) => peers[i].every((j) => v[j] !== d));
          if (!best || free.length < best.length) [best, at] = [free, i];
        });
        if (!best) return void count++;
        for (const d of best as number[]) {
          v[at] = d;
          if (count < 2) search();
          v[at] = 0;
        }
      };
      search();
      expect(count).toBe(1);
    }
  });
});

describe('Forty Thieves', () => {
  it('keeps all cards and only allows legal moves', () => {
    for (let k = 0; k < 20; k++) {
      const rng = createSeededRng('forty' + k);
      let s = Fo.newForty(k % 2 === 0, rng);
      expect(s.cols.map((c) => c.length)).toEqual(Array(10).fill(4));
      expect(s.stock).toHaveLength(64);
      for (let steps = 0; steps < 300; steps++) {
        const moves = Fo.fortyMoves(s);
        if (!moves.length) break;
        s = Fo.moveForty(s, moves[rng() < 0.8 ? 0 : Math.floor(rng() * moves.length)])!;
        expect(s).not.toBeNull();
        expect(s.cols.flat().length + s.stock.length + s.waste.length + sum(s.home)).toBe(104);
      }
    }
  });
  it('takes cards from the waste to the foundations', () => {
    const s: Fo.FortyState = { ...Fo.newForty(false), waste: [12] };
    expect(Fo.moveForty(s, { col: -1, at: 0, to: -1 })!.home[0]).toBe(1);
  });
  it('puts the rest away by itself', () => {
    let s: Fo.FortyState = { ...Fo.newForty(false), stock: [], waste: [11], home: [13, 11, 13, 13, 13, 13, 13, 13], cols: range(10).map((k) => (k ? [] : [10 + 52])) };
    for (let m = Fo.autoForty(s); m; m = Fo.autoForty(s)) s = Fo.moveForty(s, m)!;
    expect(Fo.fortyWon(s)).toBe(true);
  });
});
