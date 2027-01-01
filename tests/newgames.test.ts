import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../shared/daily';
import { cardName } from '../shared/cards';
import { neighbors4, range, sum } from '../shared/util';
import * as akari from '../games/akari/engine';
import * as durak from '../games/durak/engine';
import * as euchre from '../games/euchre/engine';
import * as fish from '../games/gofish/engine';
import * as holdem from '../games/holdem/engine';
import * as junqi from '../games/junqi/engine';
import * as konane from '../games/konane/engine';
import * as loa from '../games/loa/engine';
import * as lunar from '../games/lunar/engine';
import * as masyu from '../games/masyu/engine';
import * as link from '../games/numberlink/engine';
import * as shikaku from '../games/shikaku/engine';
import * as sky from '../games/skyscrapers/engine';
import * as stack from '../games/stack/engine';
import * as tents from '../games/tents/engine';
import * as ur from '../games/ur/engine';
import * as yukon from '../games/yukon/engine';

const rngs = (name: string, n = 5) => range(n).map((k) => createSeededRng(`${name}-${k}`));
const NAMES = range(52).map((c) => cardName(c));
const cards = (text: string) =>
  text.split(' ').map((x) => NAMES.indexOf(x.slice(0, -1) + { c: '♣', d: '♦', s: '♠', h: '♥' }[x.slice(-1)]!));

describe('Number Link', () => {
  /** Plain search over all ways to fill the board, as a check on the scan-line count. */
  function bruteForce(n: number, ends: [number, number][]): number {
    const owner = range(n * n).map(() => -1);
    ends.forEach(([a, b], k) => (owner[a] = owner[b] = k));
    let count = 0;
    const walk = (k: number, at: number, left: number) => {
      for (const to of neighbors4(at, n, n)) {
        if (to === ends[k][1]) {
          if (k + 1 === ends.length) count += left ? 0 : 1;
          else walk(k + 1, ends[k + 1][0], left);
        } else if (owner[to] < 0) {
          owner[to] = k;
          walk(k, to, left - 1);
          owner[to] = -1;
        }
      }
    };
    walk(0, ends[0][0], n * n - ends.length * 2);
    return Math.min(2, count);
  }
  it('counts solutions like a plain search does', () => {
    const seen = new Set<number>();
    for (const rng of rngs('link-count', 60)) {
      const spots = range(16).sort(() => rng() - 0.5);
      const ends = range(3).map((k): [number, number] => [spots[k * 2], spots[k * 2 + 1]]);
      const expected = bruteForce(4, ends);
      seen.add(expected);
      expect(link.countLinks(4, ends)).toBe(expected);
    }
    expect(seen.size).toBeGreaterThan(1);
  });
  it('generates boards with one solution and edits lines', () => {
    for (const n of [5, 6, 7, 8]) {
      for (const rng of rngs(`link${n}`)) {
        const p = link.generateNumberLink(n, rng);
        expect(link.countLinks(n, p.ends)).toBe(1);
        expect(link.linkSolved(p, p.paths)).toBe(true);
        expect(link.linkSolved(p, p.paths.map((x, k) => (k ? x : x.slice(0, -1))))).toBe(false);
        // Draw the whole solution one step at a time.
        let lines: number[][] = p.ends.map(() => []);
        p.paths.forEach((path, k) => {
          lines = link.grab(p, lines, path[0])!.paths;
          for (const to of path.slice(1)) lines = link.extend(p, lines, k, to)!;
        });
        expect(link.linkSolved(p, lines)).toBe(true);
      }
    }
  });
});

/** All ways to mark the cells in `free` that pass `ok`. */
function everyMarking(size: number, free: number[], ok: (marks: number[]) => boolean): number {
  let count = 0;
  for (let bits = 0; bits < 1 << free.length; bits++) {
    const marks = range(size).map(() => 0);
    free.forEach((i, k) => (marks[i] = (bits >> k) & 1));
    if (ok(marks)) count++;
  }
  return count;
}

describe('Light Up', () => {
  it('has one solution, also by trying every arrangement', () => {
    for (const rng of rngs('akari4', 4)) {
      const p = akari.generateAkari(4, rng);
      expect(everyMarking(16, range(16).filter((i) => p.cells[i] === -2), (m) => akari.akariSolved(p, m))).toBe(1);
    }
    for (const n of [6, 8, 10]) {
      for (const rng of rngs(`akari${n}`)) {
        const p = akari.generateAkari(n, rng);
        expect(akari.akariSolved(p, p.bulbs.map(Number))).toBe(true);
        expect(akari.solveAkari(n, p.cells).solutions).toEqual([p.bulbs]);
        expect(akari.akariSolved(p, p.cells.map(() => 0))).toBe(false);
      }
    }
  });
});

describe('Tents', () => {
  it('has one solution, also by trying every arrangement', () => {
    for (const rng of rngs('tents4', 4)) {
      const p = tents.generateTents(4, rng);
      expect(everyMarking(16, range(16).filter((i) => !p.trees[i]), (m) => tents.tentsSolved(p, m))).toBe(1);
    }
    for (const n of [6, 8, 10]) {
      for (const rng of rngs(`tents${n}`)) {
        const p = tents.generateTents(n, rng);
        expect(tents.tentsSolved(p, p.tents.map(Number))).toBe(true);
        expect(tents.solveTents(p).solutions).toEqual([p.tents]);
      }
    }
  });
});

describe('Skyscrapers', () => {
  it('counts visible buildings', () => {
    expect(sky.visible([1, 2, 3, 4])).toBe(4);
    expect(sky.visible([2, 1, 4, 3])).toBe(2);
    expect(sky.visible([4, 3, 2, 1])).toBe(1);
  });
  it('has one solution among all 576 Latin squares of size 4', () => {
    const squares: number[][] = [];
    const fill = (v: number[]) => {
      if (v.length === 16) squares.push(v);
      else {
        const [r, c] = [Math.floor(v.length / 4), v.length % 4];
        for (let d = 1; d <= 4; d++) if (!v.some((x, i) => x === d && (Math.floor(i / 4) === r || i % 4 === c))) fill([...v, d]);
      }
    };
    fill([]);
    expect(squares).toHaveLength(576);
    for (const rng of rngs('sky4', 8)) {
      const p = sky.generateSkyscrapers(4, rng);
      const fits = squares.filter((q) => {
        const v = range(36).map((i) => (sky.isFrame(4, i) ? 0 : q[(Math.floor(i / 6) - 1) * 4 + (i % 6) - 1]));
        return p.given.every((d, i) => !d || d === v[i]) && sky.skySolved(p, v);
      });
      expect(fits).toHaveLength(1);
    }
  });
  it('generates larger cities that their solution satisfies', () => {
    for (const n of [5, 6]) {
      for (const rng of rngs(`sky${n}`)) {
        const p = sky.generateSkyscrapers(n, rng);
        expect(sky.skySolved(p, p.solution)).toBe(true);
        expect(sky.skySolved(p, p.given)).toBe(false);
      }
    }
  });
});

describe('Masyu', () => {
  it('has one solution, also by trying every loop on a small board', () => {
    const g = masyu.masyuEdges(4);
    // Every loop on 4 × 4 squares is the outline of some set of the 9 cells between them.
    const loops = new Set<string>();
    for (let bits = 1; bits < 512; bits++) {
      const on = range(g.count).map(() => 0);
      g.ofCell.forEach((list, i) => (bits >> i) & 1 && list.forEach((e) => (on[e] ^= 1)));
      loops.add(on.join(''));
    }
    for (const rng of rngs('masyu4', 6)) {
      const p = masyu.generateMasyu(4, rng);
      expect([...loops].filter((x) => masyu.masyuSolved(p, [...x].map(Number)))).toHaveLength(1);
    }
    for (const n of [6, 7]) {
      for (const rng of rngs(`masyu${n}`, 4)) {
        const p = masyu.generateMasyu(n, rng);
        expect(masyu.masyuSolved(p, p.loop.map(Number))).toBe(true);
        expect(masyu.countMasyu(n, p.pearls, 5000)).toBe(1);
        expect(masyu.masyuErrors(p, p.loop.map((x) => (x ? 1 : 2))).size).toBe(0);
      }
    }
  });
});

describe('Yukon', () => {
  it('deals 52 cards and keeps them through random play', () => {
    for (const rng of rngs('yukon')) {
      let s = yukon.newYukon(rng);
      expect(s.cols.map((c) => c.length)).toEqual([1, 6, 7, 8, 9, 10, 11]);
      expect(s.cols.flat().filter((x) => !x.up)).toHaveLength(21);
      for (let k = 0; k < 200; k++) {
        const moves = yukon.yukonMoves(s);
        if (!moves.length) break;
        s = yukon.moveYukon(s, moves[Math.floor(rng() * moves.length)])!;
        expect(new Set(s.cols.flat().map((x) => x.c)).size + sum(s.home)).toBe(52);
        expect(s.cols.every((c) => !c.length || c[c.length - 1].up)).toBe(true);
      }
    }
  });
  it('moves unordered groups, lets only kings into gaps, and finishes by itself', () => {
    const col = (text: string) => cards(text).map((c) => ({ c, up: true }));
    const s: yukon.YukonState = { cols: [col('9s'), col('8h Kc 2d'), [], col('Ks'), [], [], []], home: [0, 0, 0, 0], moves: 0 };
    expect(yukon.moveYukon(s, { col: 1, at: 0, to: 0 })!.cols[0]).toHaveLength(4);
    expect(yukon.moveYukon(s, { col: 1, at: 2, to: 2 })).toBeNull();
    expect(yukon.moveYukon(s, { col: 1, at: 1, to: 2 })!.cols[2]).toHaveLength(2);
    let end: yukon.YukonState = { cols: [col('Kc Qc'), col('Kd'), col('Ks'), col('Kh'), [], [], []], home: [11, 12, 12, 12], moves: 0 };
    for (let m = yukon.autoMove(end); m; m = yukon.autoMove(end)) end = yukon.moveYukon(end, m)!;
    expect(yukon.yukonWon(end)).toBe(true);
  });
});

describe('Euchre', () => {
  it('ranks the bowers and scores hands', () => {
    const [jh, jd, ah, js, as, nh] = cards('Jh Jd Ah Js As 9h');
    const HEARTS = 3;
    expect(euchre.euchreSuit(jd, HEARTS)).toBe(HEARTS);
    expect(euchre.euchreSuit(js, HEARTS)).toBe(2);
    expect(euchre.euchreSuit(js, 0)).toBe(0);
    expect(euchre.euchreWinner([ah, jd, jh, as], HEARTS)).toBe(2);
    expect(euchre.euchreWinner([as, nh, js], HEARTS)).toBe(1);
    expect(euchre.scoreEuchre(3, false)).toEqual([1, 0]);
    expect(euchre.scoreEuchre(5, true)).toEqual([4, 0]);
    expect(euchre.scoreEuchre(2, true)).toEqual([0, 2]);
  });
  it('plays complete AI games with legal cards and sensible calls', () => {
    let hands = 0;
    let made = 0;
    let alone = 0;
    for (const rng of rngs('euchre', 25)) {
      let s = euchre.newEuchre(10, rng);
      for (let step = 0; s.phase !== 'over'; step++) {
        expect(step).toBeLessThan(3000);
        if (s.phase === 'handEnd') s = euchre.nextEuchreHand(s, rng);
        else if (s.phase === 'trickEnd') {
          s = euchre.collectEuchre(s);
          if (s.phase !== 'play') {
            hands++;
            expect(sum(s.won)).toBe(5);
            if (s.gained[s.maker % 2]) made++;
            if (s.alone) {
              alone++;
              expect(s.won[(s.maker + 2) % 4]).toBe(0);
            }
          }
        } else {
          if (s.phase === 'play') expect(euchre.legalEuchre(s)).toContain(euchre.chooseEuchre(s));
          s = euchre.euchreAI(s);
          if (s.phase === 'play' && !s.alone && !s.trick.length && !sum(s.won)) expect(s.hands.every((h) => h.length === 5)).toBe(true);
        }
      }
    }
    expect(made / hands).toBeGreaterThan(0.6);
    expect(made / hands).toBeLessThan(0.92);
    expect(alone).toBeGreaterThan(0);
  });
});

describe('Durak', () => {
  it('finishes with 2 to 4 players and keeps all 36 cards', () => {
    const results = new Set<number>();
    for (const players of [2, 3, 4]) {
      for (const rng of rngs(`durak${players}`, 30)) {
        let s = durak.newDurak(players, rng);
        for (let step = 0; s.result < 0; step++) {
          expect(step).toBeLessThan(3000);
          expect(s.turn === s.defender ? durak.openAttack(s) !== null : true).toBe(true);
          s = durak.durakAI(s);
          const all = [...s.hands.flat(), ...s.stock, ...s.discarded, ...s.table.flatMap((x) => (x.d === null ? [x.a] : [x.a, x.d]))];
          expect(all).toHaveLength(36);
          expect(new Set(all).size).toBe(36);
        }
        results.add(s.result);
      }
    }
    expect(results).toContain(0);
    expect(results).toContain(1);
  });
  it('lets trumps beat plain cards and only matching ranks join the attack', () => {
    const [s6, s9, h9, d7, c9] = cards('6s 9s 9h 7d 9c');
    expect(durak.canBeat(s9, s6, 3)).toBe(true);
    expect(durak.canBeat(s6, s9, 3)).toBe(false);
    expect(durak.canBeat(h9, s9, 3)).toBe(true);
    const base = { ...durak.newDurak(2, createSeededRng('d')), hands: [[s6, d7, c9], [s9, h9]], trump: 3, attacker: 0, defender: 1, turn: 0, limit: 2 };
    const beaten = durak.playDurak(durak.playDurak(base, s6), s9);
    expect(beaten.turn).toBe(0);
    expect(durak.legalDurak(beaten)).toEqual([c9]);
    expect(durak.takeDurak(durak.playDurak(beaten, c9)).hands[1]).toEqual(expect.arrayContaining([s6, s9, h9, c9]));
  });
});

describe('Texas Hold’em', () => {
  const kind = (text: string) => holdem.HAND_NAMES[holdem.handClass(holdem.rankHand(cards(text)))];
  const beats = (a: string, b: string) => holdem.rankHand(cards(a)) > holdem.rankHand(cards(b));
  it('names and compares hands', () => {
    expect(kind('Ah Kh Qh Jh 10h 2c 3d')).toBe('straightFlush');
    expect(kind('Ac 2c 3c 4c 5c Kd Kh')).toBe('straightFlush');
    expect(kind('9c 9d 9h 9s 2c 2d 2h')).toBe('four');
    expect(kind('9c 9d 9h 2s 2c 2d Kh')).toBe('fullHouse');
    expect(kind('2c 5c 9c Jc Kc Kd Kh')).toBe('flush');
    expect(kind('Ah 2c 3d 4s 5h 9c 9d')).toBe('straight');
    expect(kind('Qh Kc Ad 2s 3h 9c 7d')).toBe('high');
    expect(kind('4h 4c 6d 6s 8h 8c Ad')).toBe('twoPair');
    expect(beats('Ah Ac 3d 4s 7h 9c Kd', 'Ah Ac 3d 4s 7h 9c Qd')).toBe(true);
    expect(beats('2h 3c 4d 5s 6h Kc Kd', 'Ah 2c 3d 4s 5h Kc Kd')).toBe(true);
    // The sixth card never counts.
    expect(holdem.rankHand(cards('Ah Kc Qd Js 9h 3c 2d'))).toBe(holdem.rankHand(cards('Ah Kc Qd Js 9h 8c 7d')));
  });
  it('splits side pots and hands back what nobody called', () => {
    const player = (text: string, total: number, folded = false): holdem.Player => ({
      cards: cards(text), chips: 0, bet: 0, total, folded, out: false, acted: true, last: '',
    });
    const s: holdem.HoldemState = {
      players: [player('Ah Ac', 100), player('Kh Kc', 300), player('Qh Qc', 500), player('2c 3d', 50, true)],
      board: cards('4s 7d 9h Js 2s'), deck: [], button: 0, turn: 0, bet: 0, minRaise: 20, raises: 0, phase: 'deal', hand: 1, wins: [],
    };
    const end = holdem.dealBoard(s);
    expect(end.players.map((p) => p.chips)).toEqual([350, 400, 200, 0]);
    expect(end.wins.map((w) => w.p)).toEqual([0, 1]);
  });
  it('estimates equity', () => {
    const rng = createSeededRng('eq');
    expect(holdem.equity(cards('Ah Ac'), [], 1, 1500, rng)).toBeCloseTo(0.85, 1);
    expect(holdem.equity(cards('2h 7c'), [], 1, 1500, rng)).toBeLessThan(0.42);
  });
  for (const players of [2, 4, 6]) {
    it(`plays ${players}-player games to the end without losing a chip`, () => {
      for (const rng of rngs(`holdem${players}`, 3)) {
        let s = holdem.newHoldem(players, rng);
        for (let step = 0; s.phase !== 'over'; step++) {
          expect(step).toBeLessThan(6000);
          if (s.phase === 'end') s = holdem.nextHand(s, rng);
          else if (s.phase === 'deal') s = holdem.dealBoard(s);
          else s = holdem.holdemAI(s, 1 + (s.turn % 3), rng);
          const settled = s.phase === 'end' || s.phase === 'over';
          expect(sum(s.players.map((p) => p.chips)) + (settled ? 0 : holdem.potOf(s))).toBe(players * 1000);
          expect(s.players.every((p) => p.chips >= 0)).toBe(true);
        }
      }
    });
  }
});

describe('Royal Game of Ur', () => {
  it('follows the path, captures, and protects the middle rosette', () => {
    expect([1, 4, 5, 8, 12, 13, 14].map((k) => ur.squareOf(0, k))).toEqual([[2, 3], [2, 0], [1, 0], [1, 3], [1, 7], [2, 7], [2, 6]]);
    const at = (own: number[], other: number[], roll: number): ur.UrState => ({
      pieces: [[...own, ...range(7 - own.length).map(() => 15)], [...other, ...range(7 - other.length).map(() => 15)]],
      turn: 0, dice: range(4).map((k) => (k < roll ? 1 : 0)), winner: -1,
    });
    expect(ur.urMoves(at([6], [8], 2))).toEqual([]);
    const hit = ur.moveUr(at([6], [9], 3), 0);
    expect(hit.captured).toBe(true);
    expect(hit.next.pieces[1][0]).toBe(0);
    expect(hit.next.turn).toBe(1);
    // Own rows do not meet.
    expect(ur.moveUr(at([1], [3], 2), 0).captured).toBe(false);
    expect(ur.moveUr(at([6], [1], 2), 0).next.turn).toBe(0);
    expect(ur.urMoves(at([13], [1], 3))).toEqual([]);
    expect(ur.moveUr(at([13], [1], 2), 0).next.winner).toBe(0);
  });
  it('wins more often on higher levels', () => {
    const play = (a: number, b: number, rng: () => number) => {
      let s = ur.newUr();
      for (let step = 0; s.winner < 0; step++) {
        expect(step).toBeLessThan(5000);
        s = ur.throwUr(s, rng);
        s = ur.urMoves(s).length ? ur.moveUr(s, ur.chooseUr(s, s.turn ? b : a, rng)).next : ur.passUr(s);
      }
      return s.winner;
    };
    const wins = sum(rngs('ur', 60).map((rng, k) => (k % 2 ? play(2, 1, rng) === 0 : play(1, 2, rng) === 1) ? 1 : 0));
    expect(wins).toBeGreaterThan(36);
    play(3, 2, createSeededRng('ur-hard'));
  });
});

describe('Lines of Action', () => {
  it('has 36 opening moves and moves by the number of pieces on the line', () => {
    const s = loa.newLoa();
    expect(s.cells.filter((x) => x === 1)).toHaveLength(12);
    expect(loa.loaMoves(s)).toHaveLength(36);
    expect(loa.loaMoves(s)).toContainEqual({ from: 1, to: 17 });
    expect(loa.loaMoves(s)).toContainEqual({ from: 1, to: 7 });
  });
  it('ends when a side is connected and blocks jumps over the opponent', () => {
    const cells = range(64).map(() => 0);
    cells[0] = cells[2] = 1;
    cells[40] = cells[63] = 2;
    const s: loa.LoaState = { cells, turn: 1, result: 0, moves: 0, last: null };
    expect(loa.moveLoa(s, { from: 2, to: 9 }).result).toBe(1);
    const blocked = cells.map((x, i) => (i === 1 ? 2 : x));
    expect(loa.loaMoves({ ...s, cells: blocked }).some((m) => m.from === 0 && m.to === 3)).toBe(false);
    expect(loa.loaAI(s, 1, () => 0.9)).toMatchObject({ from: expect.any(Number) });
    expect(loa.moveLoa(s, loa.loaAI(s, 2)).result).toBe(1);
  });
  it('beats random play', () => {
    for (const rng of rngs('loa', 4)) {
      let s = loa.newLoa();
      while (!s.result) {
        const moves = loa.loaMoves(s);
        s = loa.moveLoa(s, s.turn === 1 ? loa.loaAI(s, 2, rng) : moves[Math.floor(rng() * moves.length)]);
      }
      expect(s.result).toBe(1);
    }
  }, 30000);
});

describe('Lunar Lander', () => {
  const idle = { left: false, right: false, thrust: false };
  it('crashes without the engine and ends after three landers', () => {
    const rng = createSeededRng('moon');
    let s = lunar.newLunar(rng);
    for (let k = 0; k < 6000 && !s.over; k++) s = lunar.stepLunar(s, 1 / 60, idle, rng);
    expect(s.over).toBe(true);
    expect(s.lives).toBe(0);
    expect(s.score).toBe(0);
  });
  it('has flat pads that a careful pilot can land on, level after level', () => {
    for (const rng of rngs('pilot', 6)) {
      let s = lunar.newLunar(rng);
      for (let k = 0; k < 60 * 400 && !s.over && s.level < 6; k++) {
        for (const p of s.pads) expect(lunar.groundAt(s.ground, p.x + 1)).toBeCloseTo(p.y);
        // Hover above the widest pad, then sink slowly.
        const pad = [...s.pads].sort((a, b) => b.width - a.width)[0];
        const gap = pad.x + pad.width / 2 - s.x;
        const near = Math.abs(gap) < 1.2 && Math.abs(s.vx) < 1.2;
        const wantVx = Math.max(-7, Math.min(7, gap * 0.45));
        const wantAngle = near ? 0 : Math.max(-28, Math.min(28, (wantVx - s.vx) * 9));
        const floor = pad.y - s.y;
        const wantVy = near ? Math.min(4.5, 1.5 + floor * 0.12) : s.y > 32 ? -1 : 3;
        s = lunar.stepLunar(s, 1 / 60, { left: s.angle > wantAngle + 2, right: s.angle < wantAngle - 2, thrust: s.vy > wantVy }, rng);
      }
      expect(s.level).toBeGreaterThan(3);
    }
  });
});

describe('Shikaku', () => {
  /** Counts solutions by trying the rectangles of one number after another. */
  function bruteForce(n: number, clues: number[]): number {
    const options = clues.flatMap((k, i) => {
      if (!k) return [];
      const rects: number[][] = [];
      for (let a = 0; a < n * n; a++)
        for (let b = a; b < n * n; b++) {
          if (b % n < a % n) continue;
          const cells = shikaku.cellsOf(n, shikaku.spanned(n, a, b));
          if (cells.length === k && cells.includes(i) && cells.every((c) => c === i || !clues[c])) rects.push(cells);
        }
      return [rects];
    });
    const walk = (k: number, used: Set<number>): number =>
      k === options.length
        ? Number(used.size === n * n)
        : sum(options[k].filter((cells) => !cells.some((c) => used.has(c))).map((cells) => walk(k + 1, new Set([...used, ...cells]))));
    return walk(0, new Set());
  }
  it('has one solution, also when counted another way', () => {
    for (const n of [5, 7]) {
      for (const rng of rngs(`shikaku${n}`, 12)) {
        const p = shikaku.generateShikaku(n, rng);
        expect(bruteForce(n, p.clues)).toBe(1);
        expect(shikaku.shikakuSolved(p, p.solution)).toBe(true);
        expect(shikaku.shikakuSolved(p, p.solution.slice(1))).toBe(false);
      }
    }
    for (const rng of rngs('shikaku10', 12)) {
      const p = shikaku.generateShikaku(10, rng);
      expect(shikaku.solveShikaku(10, p.clues)).toHaveLength(1);
      expect(shikaku.shikakuSolved(p, p.solution)).toBe(true);
    }
  });
  it('finds both ways of an ambiguous board and replaces overlapped rectangles', () => {
    expect(shikaku.solveShikaku(2, [2, 0, 0, 2])).toHaveLength(2);
    expect(shikaku.addRect([[0, 0, 0, 1], [2, 2, 2, 3]], [0, 1, 1, 1])).toEqual([[2, 2, 2, 3], [0, 1, 1, 1]]);
  });
});

describe('Go Fish', () => {
  const play = (levels: number[], rng: () => number) => {
    let s = fish.newFish(levels.length, rng);
    for (let step = 0; !s.over; step++) {
      expect(step).toBeLessThan(5000);
      const { to, rank } = fish.fishAI(s, levels[s.turn], rng);
      expect(fish.targets(s)).toContain(to);
      expect(s.hands[s.turn].some((c) => c % 13 === rank)).toBe(true);
      s = fish.ask(s, to, rank);
      const all = [...s.hands.flat(), ...s.stock];
      expect(new Set(all).size).toBe(all.length);
      expect(all.length + s.books.flat().length * 4).toBe(52);
      // What is remembered is always true.
      s.known.forEach((ranks, p) => ranks.forEach((r) => expect(s.hands[p].some((c) => c % 13 === r)).toBe(true)));
    }
    return s;
  };
  it('plays to 13 books with 2 to 4 players', () => {
    for (const players of [2, 3, 4]) {
      for (const rng of rngs(`fish${players}`, 10)) expect(play(range(players).map(() => 2), rng).books.flat()).toHaveLength(13);
    }
  });
  it('wins more often with a better memory', () => {
    const winners = rngs('memory', 120).map((rng, k) => fish.fishWinner(play(k % 2 ? [3, 1] : [1, 3], rng)) === (k % 2 ? 0 : 1));
    expect(winners.filter(Boolean).length).toBeGreaterThan(70);
  });
  it('hands over cards, makes books and passes the turn', () => {
    const [d5, h5, c5, s5, k, q, n9] = cards('5d 5h 5c 5s Kh Qc 9c');
    const s: fish.FishState = { hands: [[d5, h5, k], [c5, s5, q]], stock: [n9], books: [[], []], known: [[], []], turn: 0, last: null, over: false };
    const hit = fish.ask(s, 1, 3);
    expect(hit.books[0]).toEqual([3]);
    expect(hit.turn).toBe(0);
    const miss = fish.ask(s, 1, 11);
    expect(miss.turn).toBe(1);
    expect(miss.hands[0]).toContain(n9);
    expect(miss.known[0]).toEqual([11]);
  });
});

describe('Konane', () => {
  it('opens with one stone each and jumps in a straight line', () => {
    let s = konane.newKonane();
    expect(konane.konaneMoves(s)).toHaveLength(4);
    s = konane.moveKonane(s, { from: 27, to: 27 });
    expect(konane.konaneMoves(s).map((m) => m.from).sort()).toEqual([19, 26, 28, 35]);
    s = konane.moveKonane(s, { from: 28, to: 28 });
    expect(s.turn).toBe(1);
    expect(konane.konaneMoves(s).every((m) => m.to === 28 || m.to === 27)).toBe(true);
    const cells = range(64).map(() => 0);
    [cells[0], cells[1], cells[3], cells[11]] = [1, 2, 2, 2];
    const line: konane.KonaneState = { cells, turn: 1, opened: 2, result: 0, last: null };
    expect(konane.konaneMoves(line)).toEqual([{ from: 0, to: 2 }, { from: 0, to: 4 }]);
    const after = konane.moveKonane(line, { from: 0, to: 4 });
    expect(after.cells.filter((x) => x === 2)).toHaveLength(1);
    expect(after.result).toBe(1);
  });
  it('beats random play and higher levels beat lower ones', () => {
    const play = (levels: [number, number], rng: () => number) => {
      let s = konane.newKonane();
      while (!s.result) {
        const level = levels[s.turn - 1];
        const moves = konane.konaneMoves(s);
        s = konane.moveKonane(s, level ? konane.konaneAI(s, level, rng, 40) : moves[Math.floor(rng() * moves.length)]);
      }
      return s.result;
    };
    const wins = (strong: number, weak: number) =>
      rngs(`konane${strong}${weak}`, 10).filter((rng, k) => (k % 2 ? play([strong, weak], rng) === 1 : play([weak, strong], rng) === 2)).length;
    expect(wins(2, 0)).toBeGreaterThan(8);
    expect(wins(3, 1)).toBeGreaterThan(7);
  }, 30000);
});

describe('Tower Stack', () => {
  const place = (s: stack.StackState, x: number) => stack.dropStack({ ...s, age: 1, block: { ...s.block, x } }, () => 0);
  it('cuts overhanging parts, rewards perfect drops and ends on a miss', () => {
    const start = stack.newStack(() => 0);
    const { x, w } = start.tower[0];
    expect(stack.dropStack(start)).toBe(start);
    const cut = place(start, x + 10);
    expect(cut.tower[1]).toEqual({ x: x + 10, w: w - 10 });
    expect(cut.score).toBe(1);
    expect(cut.chips[0]).toMatchObject({ x: x + w, w: 10 });
    let s = cut;
    for (let k = 0; k < 3; k++) s = place(s, s.tower[s.tower.length - 1].x + 1);
    expect(s.score).toBe(7);
    expect(s.streak).toBe(3);
    expect(s.block.w).toBe(w - 10 + 4);
    expect(place(s, 0).over || place(s, 0).tower.length > s.tower.length).toBe(true);
    expect(place({ ...cut, tower: [...cut.tower, { x: 80, w: 10 }] }, 0).over).toBe(true);
  });
  it('keeps the moving block on the board at any speed', () => {
    let s: stack.StackState = { ...stack.newStack(() => 0), tower: range(60).map(() => ({ x: 30, w: 20 })), block: { x: 0, w: 20, dir: 1 } };
    for (let k = 0; k < 2000; k++) {
      s = stack.stepStack(s, 0.05);
      expect(s.block.x).toBeGreaterThanOrEqual(0);
      expect(s.block.x + s.block.w).toBeLessThanOrEqual(stack.W + 1e-9);
    }
  });
});

describe('Luzhanqi', () => {
  const unit = (o: junqi.Side, k: number): junqi.Piece => ({ o, k, up: true, mask: 4095 });
  const board = (mode: junqi.Mode, units: Record<number, junqi.Piece>, dead: junqi.Piece[] = []): junqi.JunqiState => ({
    mode, cells: Array.from({ length: 60 }, (_, i) => units[i] ?? null), dead, turn: 1, starter: 1, result: 0, quiet: 0, last: null,
  });
  const from = (s: junqi.JunqiState, i: number) => junqi.junqiMoves(s).filter((m) => m.from === i).map((m) => m.to);

  it('links the posts both ways and keeps the mountains closed', () => {
    junqi.ROADS.forEach((list, i) => list.forEach((j) => expect(junqi.ROADS[j]).toContain(i)));
    junqi.RAILS.forEach((list, i) => list.forEach((j, d) => j >= 0 && expect(junqi.RAILS[j][(d + 2) % 4]).toBe(i)));
    expect(junqi.ROADS[26]).not.toContain(31);
    expect(junqi.ROADS[27]).toContain(32);
  });

  it('lets only engineers turn on railways, and protects camps and headquarters', () => {
    const far = { 0: unit(2, 5) };
    expect(from(board('dark', { ...far, 50: unit(1, 5) }), 50)).not.toContain(7);
    expect(from(board('dark', { ...far, 50: unit(1, 5) }), 50)).toContain(5);
    expect(from(board('dark', { ...far, 50: unit(1, 1) }), 50)).toContain(7);
    expect(from(board('dark', { ...far, 35: unit(1, 5), 36: unit(2, 2) }), 35)).not.toContain(36);
    expect(from(board('dark', { ...far, 56: unit(1, 5) }), 56)).toEqual([]);
  });

  it('settles fights and treats mines and flags differently in each mode', () => {
    expect([junqi.fight(9, 8, false), junqi.fight(3, 3, false), junqi.fight(2, 10, false), junqi.fight(10, 11, false)]).toEqual(['a', 'none', 'none', 'none']);
    expect([junqi.fight(1, 11, false), junqi.fight(9, 11, false), junqi.fight(9, 11, true)]).toEqual(['a', 'd', 'none']);
    const flag = { 50: unit(1, 5), 55: unit(2, 0), 0: unit(2, 5) };
    expect(from(board('flip', flag), 50)).not.toContain(55);
    const open = board('flip', flag, [unit(2, 11), unit(2, 11), unit(2, 11)]);
    expect(junqi.moveJunqi(open, { from: 50, to: 55 }).result).toBe(1);
  });

  it('narrows down hidden pieces after a fight and shows the flag of a fallen commander', () => {
    const s = board('dark', { 30: unit(1, 7), 25: unit(2, 6), 0: unit(2, 5), 1: { ...unit(2, 0), up: false } });
    const after = junqi.moveJunqi(s, { from: 30, to: 25 });
    expect(after.cells[25]!.mask).toBe((1 << 7) | (1 << 8) | (1 << 9));
    const fall = junqi.moveJunqi({ ...s, cells: s.cells.map((p, i) => (i === 25 ? unit(2, 9) : i === 30 ? unit(1, 10) : p)) }, { from: 30, to: 25 });
    expect(fall.cells[1]!.up).toBe(true);
    expect(fall.cells[0]!.mask & (1 << 9)).toBe(0);
  });

  it('makes valid setups and refuses swaps that break the rules', () => {
    for (const rng of rngs('junqi-setup', 200)) expect(junqi.validLayout(junqi.randomLayout(rng))).toBe(true);
    const l = junqi.randomLayout(rngs('junqi-swap', 1)[0]);
    expect(junqi.swapLayout(l, l.indexOf(0), 0)).toBeNull();
    expect(junqi.swapLayout(l, l.indexOf(11), 1)).toBeNull();
  });

  it('plays whole games in which the clues always fit the real pieces', () => {
    for (const mode of ['flip', 'dark'] as const) {
      for (const rng of rngs(`junqi${mode}`, 6)) {
        let s = mode === 'flip' ? junqi.newFlip(rng) : junqi.newDark(junqi.randomLayout(rng), junqi.randomLayout(rng));
        for (let n = 0; !s.result && n < 1500; n++) {
          const moves = junqi.junqiMoves(s);
          const m = junqi.junqiAI(s, n % 9 ? 1 : 2, rng, 40);
          expect(moves).toContainEqual(m);
          s = junqi.moveJunqi(s, m);
          const all = [...s.cells.filter((p) => p !== null), ...s.dead];
          expect(all).toHaveLength(50);
          if (mode === 'dark') {
            expect(all.every((p) => (p.mask >> p.k) & 1)).toBe(true);
            if (!s.result) {
              const guess = junqi.guessArmy(s, 2, rng);
              guess.forEach((k, i) => expect((s.cells[i]!.mask >> k) & 1).toBe(1));
            }
          }
        }
        expect(s.result).toBeGreaterThan(0);
      }
    }
  });

  it('does not let the AI look at hidden pieces', () => {
    const [a, b] = rngs('junqi-peek', 2);
    const red = junqi.randomLayout(a);
    const base = junqi.newDark(junqi.randomLayout(b), junqi.randomLayout(b));
    const other = { ...base, turn: 2 as const, cells: base.cells.map((p, i) => (p?.o === 1 ? { ...p, k: red[i - 30] } : p)) };
    const choose = (s: junqi.JunqiState) => junqi.junqiAI(s, 2, rngs('junqi-same', 1)[0], 60000);
    expect(choose({ ...base, turn: 2 })).toEqual(choose(other));
  });
});
