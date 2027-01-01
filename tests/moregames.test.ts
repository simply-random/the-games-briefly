import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../shared/daily';
import { cardName } from '../shared/cards';
import { neighbors4, range, sum } from '../shared/util';
import * as ataxx from '../games/ataxx/engine';
import * as banqi from '../games/banqi/engine';
import * as big from '../games/bigtwo/engine';
import * as bridge from '../games/bridge/engine';
import * as dou from '../games/doudizhu/engine';
import * as fillo from '../games/fillomino/engine';
import * as heya from '../games/heyawake/engine';
import * as jungle from '../games/jungle/engine';
import * as mj from '../games/mahjong4/engine';
import * as oh from '../games/ohhell/engine';
import * as rummy from '../games/tilerummy/engine';
import * as jam from '../games/trafficjam/engine';
import { LEVELS } from '../games/trafficjam/levels';

const rngs = (name: string, n = 5) => range(n).map((k) => createSeededRng(`${name}-${k}`));
const NAMES = range(52).map((c) => cardName(c));
const SIGN: Record<string, string> = { c: '♣', d: '♦', s: '♠', h: '♥' };
/** Cards such as "3d 10h As"; x and X are the small and the big joker. */
const cards = (text: string) => text.split(' ').map((x) => (x === 'x' ? 52 : x === 'X' ? 53 : NAMES.indexOf(x.slice(0, -1) + SIGN[x.slice(-1)])));

describe('Jungle', () => {
  const board = (pieces: [number, number, number][]): jungle.JungleState => {
    const cells = Array<number>(63).fill(0);
    for (const [r, c, x] of pieces) cells[r * 7 + c] = x;
    return { ...jungle.newJungle(), cells };
  };
  const from = (s: jungle.JungleState, r: number, c: number) => jungle.jungleMoves(s).filter((m) => m.from === r * 7 + c).map((m) => m.to);

  it('lets lions leap rivers unless a rat swims in the way', () => {
    expect(from(board([[6, 1, 17], [0, 0, 28]]), 6, 1)).toContain(2 * 7 + 1);
    expect(from(board([[6, 1, 17], [4, 1, 21]]), 6, 1)).not.toContain(2 * 7 + 1);
    expect(from(board([[6, 1, 18], [0, 0, 28]]), 6, 1)).toHaveLength(3);
  });

  it('knows who captures whom', () => {
    expect(from(board([[2, 2, 11], [2, 3, 28]]), 2, 2)).toContain(2 * 7 + 3);
    expect(from(board([[2, 2, 18], [2, 3, 21]]), 2, 2)).not.toContain(2 * 7 + 3);
    expect(from(board([[2, 2, 13], [2, 3, 24]]), 2, 2)).not.toContain(2 * 7 + 3);
    // Out of the water a rat cannot capture.
    expect(from(board([[3, 1, 11], [2, 1, 28]]), 3, 1)).not.toContain(2 * 7 + 1);
    // Any animal captures in its own trap.
    expect(from(board([[8, 1, 12], [8, 2, 28]]), 8, 1)).toContain(8 * 7 + 2);
  });

  it('wins by entering the den, and the AI sees it', () => {
    const s = board([[1, 3, 12], [6, 0, 28]]);
    const m = jungle.jungleAI(s, 2, rngs('den')[0]);
    expect(m.to).toBe(jungle.DENS[2]);
    expect(jungle.moveJungle(s, m).result).toBe(1);
  });
});

describe('Banqi', () => {
  it('ranks pieces and lets cannons jump', () => {
    expect([banqi.beats(7, 1), banqi.beats(1, 7), banqi.beats(3, 3), banqi.beats(3, 4)]).toEqual([false, true, true, false]);
    const cells = Array<number>(32).fill(0);
    cells[0] = 12;
    cells[4] = 11;
    cells[12] = 27;
    const s: banqi.BanqiState = { ...banqi.newBanqi(), cells, up: cells.map(() => true), turn: 1, starter: 1 };
    expect(banqi.banqiMoves(s)).toContainEqual({ from: 0, to: 12 });
    expect(banqi.banqiMoves({ ...s, cells: cells.map((x, i) => (i === 4 ? 0 : x)) })).not.toContainEqual({ from: 0, to: 12 });
  });

  it('does not let the AI look at hidden pieces', () => {
    let s = banqi.newBanqi(rngs('banqi')[0]);
    for (const i of [5, 14, 22]) s = banqi.moveBanqi(s, { from: i, to: i });
    const hidden = banqi.hiddenSquares(s);
    const turned = [...hidden].reverse();
    const cells = s.cells.map((x, i) => (hidden.includes(i) ? s.cells[turned[hidden.indexOf(i)]] : x));
    const choose = (t: banqi.BanqiState) => banqi.banqiAI(t, 2, rngs('same')[0], 60000);
    expect(choose({ ...s, cells })).toEqual(choose(s));
  });
});

describe('Ataxx', () => {
  it('splits, jumps and converts neighbours', () => {
    const s = ataxx.newAtaxx();
    const mine = s.cells.flatMap((x, i) => (x === s.turn ? [i] : []));
    const moves = ataxx.ataxxMoves(s).filter((m) => m.from === mine[0]);
    const near = ataxx.moveAtaxx(s, moves.find((m) => !ataxx.isJump(m))!);
    const far = ataxx.moveAtaxx(s, moves.find((m) => ataxx.isJump(m))!);
    expect([ataxx.countOf(near.cells, s.turn), ataxx.countOf(far.cells, s.turn)]).toEqual([3, 2]);
    const cells = Array<number>(49).fill(0);
    cells[0] = 1;
    cells[2] = cells[8] = cells[20] = 2;
    const next = ataxx.moveAtaxx({ ...s, cells, turn: 1 }, { from: 0, to: 1 });
    expect([2, 8, 20].map((i) => next.cells[i])).toEqual([1, 1, 2]);
  });
});

describe('Board game AIs', () => {
  interface Rules<S, M> {
    start: S;
    moves: (s: S) => M[];
    ai: (s: S, level: number, rng: () => number, budget: number) => M;
    play: (s: S, m: M) => S;
  }
  function playOut<S extends { result: number }, M>({ start, moves, ai, play }: Rules<S, M>, rng: () => number) {
    let s = start;
    for (let n = 0; !s.result; n++) {
      expect(n).toBeLessThan(1500);
      const m = ai(s, n % 7 ? 1 : 2, rng, 40);
      expect(moves(s)).toContainEqual(m);
      s = play(s, m);
    }
  }
  it('play whole legal games', () => {
    for (const [k, rng] of rngs('boards', 4).entries()) {
      playOut({ start: jungle.newJungle(), moves: jungle.jungleMoves, ai: jungle.jungleAI, play: jungle.moveJungle }, rng);
      playOut({ start: banqi.newBanqi(rng), moves: banqi.banqiMoves, ai: banqi.banqiAI, play: banqi.moveBanqi }, rng);
      playOut({ start: ataxx.newAtaxx(k), moves: ataxx.ataxxMoves, ai: ataxx.ataxxAI, play: ataxx.moveAtaxx }, rng);
    }
  });
});

describe('Traffic Jam', () => {
  for (const level of [0, 1, 2]) {
    it(`knows the shortest solution of every board at level ${level + 1}`, () => {
      const seen = new Set<string>();
      for (const entry of LEVELS[level]) {
        const [par, text] = entry.split(' ');
        expect(text).toHaveLength(36);
        seen.add(text);
        const { cars, start } = jam.parseJam(text, +par);
        expect(cars[0]).toMatchObject({ vertical: false, len: 2 });
        const path = jam.solveJam(cars, start)!;
        expect(path).toHaveLength(+par);
        expect(jam.isFree(cars, path[path.length - 1])).toBe(true);
      }
      expect(seen.size).toBe(LEVELS[level].length);
    });
  }
});

describe('Fillomino', () => {
  /** Plain square-by-square search, as a check on the generator. */
  function solutions({ n, max, given }: fillo.Fillomino): number {
    const v = [...given];
    const fits = (i: number, done: number) => {
      const area = new Set([i]);
      let open = false;
      for (const x of area)
        for (const y of neighbors4(x, n, n)) {
          if (v[y] === v[i]) area.add(y);
          else if (y > done && !v[y]) open = true;
        }
      return area.size <= v[i] && (open || area.size === v[i]);
    };
    const go = (i: number): number => {
      if (i === n * n) return 1;
      let count = 0;
      for (const d of given[i] ? [given[i]] : range(max).map((k) => k + 1)) {
        v[i] = d;
        if ([i, ...neighbors4(i, n, n).filter((y) => v[y])].every((y) => fits(y, i))) count += go(i + 1);
        v[i] = given[i];
        if (count > 1) break;
      }
      return count;
    };
    return go(0);
  }
  it('always has exactly one solution', () => {
    for (const rng of rngs('fillomino', 5)) {
      const p = fillo.generateFillomino(5, rng);
      expect(fillo.fillominoSolved(p, p.solution)).toBe(true);
      expect(solutions(p)).toBe(1);
    }
    const p = fillo.generateFillomino(8, rngs('fillo-big')[0]);
    expect(fillo.fillominoSolved(p, p.solution)).toBe(true);
    expect(p.given.every((d, i) => !d || d === p.solution[i])).toBe(true);
  });
});

describe('Heyawake', () => {
  function solutions({ n, room, clue }: heya.Heyawake): number {
    const shaded = Array<boolean>(n * n).fill(false);
    const count = clue.map(() => 0);
    const left = clue.map((_, k) => room.filter((r) => r === k).length);
    const rooms = (line: number[]) => {
      let changes = 0;
      for (let k = line.length - 1; k >= 0 && !shaded[line[k]]; k--) if (k && !shaded[line[k - 1]] && room[line[k]] !== room[line[k - 1]]) changes++;
      return changes < 2;
    };
    const joined = () => {
      const area = new Set([shaded.indexOf(false)]);
      for (const x of area) for (const y of neighbors4(x, n, n)) if (!shaded[y]) area.add(y);
      return area.size === shaded.filter((x) => !x).length;
    };
    const go = (i: number): number => {
      if (i === n * n) return joined() ? 1 : 0;
      const k = room[i];
      const [r, c] = [Math.floor(i / n), i % n];
      let found = 0;
      left[k]--;
      for (const x of [true, false]) {
        if (x && ((c && shaded[i - 1]) || (r && shaded[i - n]))) continue;
        shaded[i] = x;
        count[k] += Number(x);
        const fits = clue[k] < 0 || (count[k] <= clue[k] && count[k] + left[k] >= clue[k]);
        if (fits && rooms(range(c + 1).map((d) => r * n + d)) && rooms(range(r + 1).map((d) => d * n + c))) found += go(i + 1);
        count[k] -= Number(x);
        shaded[i] = false;
      }
      left[k]++;
      return found;
    };
    return go(0);
  }
  it('always has exactly one solution', () => {
    for (const rng of rngs('heyawake', 5)) {
      const p = heya.generateHeyawake(6, rng);
      expect(heya.heyawakeSolved(p, p.shaded.map((x) => (x ? 2 : 1)))).toBe(true);
      expect(solutions(p)).toBe(1);
    }
  });
});

describe('Oh Hell', () => {
  it('never lets the bids add up and scores only exact bids', () => {
    expect([oh.scoreOhHell(0, 0), oh.scoreOhHell(3, 3), oh.scoreOhHell(2, 3)]).toEqual([10, 13, 0]);
    for (const rng of rngs('ohhell', 3)) {
      let s = oh.newOhHell(false, rng);
      while (s.phase !== 'over') {
        if (s.phase === 'bid') s = oh.bidOhHell(s, oh.chooseBid(s, rng, 8));
        else if (s.phase === 'play') {
          expect(sum(s.bids.map(Number))).not.toBe(s.sizes[s.round]);
          const card = oh.chooseOhHell(s, rng, 4);
          expect(oh.legalOhHell(s)).toContain(card);
          s = oh.playOhHell(s, card);
        } else if (s.phase === 'trickEnd') s = oh.collectOhHell(s);
        else s = oh.nextOhHell(s, rng);
      }
      expect(s.round).toBe(6);
    }
  });
});

describe('Big Two', () => {
  const beats = (a: string, b: string) => big.beatsCombo(cards(a), cards(b));
  it('ranks combinations', () => {
    expect(beats('2c', 'As')).toBe(true);
    expect(beats('3s', '3h')).toBe(true);
    expect(beats('4s 4h', '4d 4c')).toBe(true);
    const five = ['3d 4c 5d 6d 7s', '3h 5h 7h 9h Jh', '3d 3c 3h 4d 4c', '5d 5c 5h 5s 3d', '4c 5c 6c 7c 8c'];
    five.slice(1).forEach((hand, k) => {
      expect(beats(hand, five[k])).toBe(true);
      expect(beats(five[k], hand)).toBe(false);
    });
    for (const bad of ['Jd Qc Kd Ad 2s', '3d 4c', '3d 3c 3h 4d']) expect(big.comboOf(cards(bad))).toBeNull();
    expect([9, 10, 13].map(big.penalty)).toEqual([9, 20, 39]);
  });
  it('plays whole legal games', () => {
    for (const rng of rngs('bigtwo', 6)) {
      let s = big.newBigTwo(25, rng);
      for (let n = 0; s.phase !== 'over'; n++) {
        expect(n).toBeLessThan(5000);
        if (s.phase === 'handEnd') {
          s = big.nextBigTwo(s, rng);
          continue;
        }
        const play = big.chooseBigTwo(s);
        if (play) expect(big.mayPlay(s, play)).toBe(true);
        else expect(s.table).not.toBeNull();
        s = play ? big.playBigTwo(s, play) : big.passBigTwo(s);
      }
    }
  });
});

describe('Dou Dizhu', () => {
  const kind = (text: string) => dou.comboOf(cards(text))?.kind ?? null;
  it('recognises every kind of play', () => {
    expect(kind('x X')).toBe('rocket');
    expect(kind('5d 5c 5h 5s')).toBe('bomb');
    expect(kind('5d 5c 5h 9s')).toBe('triple');
    expect(kind('5d 5c 5h 9s 9d')).toBe('triple');
    expect(kind('3d 4c 5h 6s 7d')).toBe('straight');
    expect(kind('10d Jc Qh Ks Ad 2s')).toBeNull();
    expect(kind('3d 3c 4h 4s 5d 5s')).toBe('pairs');
    expect(kind('3d 3c 4h 4s')).toBeNull();
    expect(kind('3d 3c 3h 4h 4s 4d 9s Kd')).toBe('plane');
    expect(kind('5d 5c 5h 5s 9d Kd')).toBe('four');
  });
  it('lets bombs beat everything but higher bombs and the rocket', () => {
    const beats = (a: string, b: string) => dou.beatsCombo(dou.comboOf(cards(a)), dou.comboOf(cards(b)));
    expect(beats('3d 3c 3h 3s', '2s')).toBe(true);
    expect(beats('3d 3c 3h 3s', '4d 4c 4h 4s')).toBe(false);
    expect(beats('x X', '2d 2c 2h 2s')).toBe(true);
    expect(beats('X', 'x')).toBe(true);
    expect(beats('9s 9d', '8s')).toBe(false);
  });
  it('plays whole legal games with balanced scores', () => {
    for (const rng of rngs('doudizhu', 30)) {
      let s = dou.newDou([0, 0, 0], rng);
      for (let n = 0; s.phase !== 'over'; n++) {
        expect(n).toBeLessThan(400);
        if (s.phase === 'bid') {
          s = dou.bidDou(s, dou.chooseDouBid(s), rng);
          continue;
        }
        const play = dou.chooseDou(s);
        if (play) expect(dou.mayPlay(s, play)).toBe(true);
        else expect(s.table).not.toBeNull();
        s = play ? dou.playDou(s, play) : dou.passDou(s);
      }
      expect(sum(s.gained)).toBe(0);
    }
  });
});

describe('Tile Rummy', () => {
  const tile = (color: number, n: number, copy = 0) => copy * 52 + color * 13 + n - 1;
  it('checks runs, groups and jokers', () => {
    expect(rummy.meldOf([tile(0, 3), tile(0, 4), tile(0, 5)])).not.toBeNull();
    expect(rummy.meldOf([tile(0, 3), tile(1, 3), tile(2, 3)])).not.toBeNull();
    expect(rummy.meldOf([tile(0, 3), 104, tile(0, 5)])).not.toBeNull();
    for (const bad of [[tile(0, 3), tile(0, 4)], [tile(0, 3), tile(0, 3, 1), tile(1, 3)], [tile(0, 12), tile(0, 13), tile(0, 1)], [tile(0, 3), tile(1, 4), tile(2, 5)]])
      expect(rummy.meldOf(bad)).toBeNull();
  });
  it('asks for 30 points in the first play', () => {
    const s = { ...rummy.newRummy(2, rngs('rummy')[0]), racks: [[tile(0, 9), tile(1, 9), tile(2, 9), tile(0, 1), tile(0, 2), tile(0, 3)], [tile(3, 1)]], turn: 0 };
    expect(rummy.checkTable(s, [[tile(0, 9), tile(1, 9), tile(2, 9)]])).toBe('first');
    expect(rummy.checkTable(s, [[tile(0, 9), tile(1, 9), tile(2, 9)], [tile(0, 1), tile(0, 2), tile(0, 3)]])).toBeNull();
    expect(rummy.bestTable(s)?.flat()).toHaveLength(6);
  });
  it('plays whole games without losing or inventing a tile', () => {
    for (const rng of rngs('rummygame', 6)) {
      let s = rummy.newRummy(3, rng);
      for (let n = 0; s.winner < 0; n++) {
        expect(n).toBeLessThan(500);
        const table = rummy.bestTable(s, (n % 3) + 1);
        if (table) expect(rummy.checkTable(s, table)).toBeNull();
        s = table ? rummy.playRummy(s, table) : rummy.drawRummy(s);
        expect(new Set([...s.racks.flat(), ...s.table.flat(), ...s.stock]).size).toBe(106);
      }
    }
  }, 30000);
});

describe('Mahjong', () => {
  /** Kinds of tiles to tiles: 0–8 characters, 9–17 dots, 18–26 bamboo, 27–30 winds, 31–33 dragons. */
  const hand = (kinds: number[]) => kinds.map((k, i) => k * 4 + kinds.slice(0, i).filter((x) => x === k).length);
  const fans = (kinds: number[], melds: mj.Meld[] = []) => mj.fansOf(hand(kinds), melds, { selfDrawn: false, wind: 1 })?.map(([f]) => f) ?? null;

  it('finds the extras of winning hands', () => {
    expect(fans([1, 2, 3, 4, 5, 6, 10, 11, 12, 19, 20, 21, 13, 13])).toEqual(expect.arrayContaining(['allChows', 'noEnds', 'concealed']));
    expect(fans([0, 0, 0, 4, 4, 4, 9, 9, 9, 20, 20, 20, 30, 30])).toContain('allPungs');
    expect(fans([0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 7, 7, 8, 8])).toContain('fullFlush');
    expect(fans([0, 0, 0, 1, 2, 3, 4, 5, 6, 31, 31, 31, 28, 28])).toEqual(expect.arrayContaining(['halfFlush', 'dragons']));
    expect(fans([0, 0, 3, 3, 9, 9, 12, 12, 20, 20, 28, 28, 33, 33])).toContain('sevenPairs');
    expect(fans([0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33, 33])).toContain('orphans');
    expect(fans([0, 1, 2, 4, 5, 6, 9, 10, 12, 20, 20, 20, 33, 33])).toBeNull();
    expect(fans([7, 8, 9, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4])).toBeNull();
  });
  it('counts how far a hand is from ready', () => {
    const away = (kinds: number[]) => mj.shanten(mj.countKinds(hand(kinds)), 0);
    expect(away([1, 2, 3, 4, 5, 6, 10, 11, 12, 19, 20, 13, 13])).toBe(0);
    expect(away([0, 0, 3, 3, 9, 9, 12, 12, 20, 20, 28, 28, 33])).toBe(0);
    expect(away([1, 2, 3, 4, 5, 6, 10, 11, 19, 20, 13, 13, 33])).toBe(1);
  });
  it('plays whole games with 136 tiles and balanced payments', () => {
    for (const rng of rngs('mahjong', 8)) {
      let s = mj.newMahjong(4, rng);
      for (let n = 0; s.phase !== 'over'; n++) {
        expect(n).toBeLessThan(3000);
        const table = s;
        const all = [...s.hands.flat(), ...s.melds.flat().flatMap((m) => m.tiles), ...s.discards.flat(), ...s.wall];
        expect(new Set(all).size).toBe(136);
        if (s.phase === 'handEnd') s = mj.nextMahjong(s, rng);
        else if (s.phase === 'discard') s = mj.mahjongAI(s, (s.turn % 3) + 1, rng);
        else s = mj.resolveClaims(s, range(4).map((p) => mj.chooseClaim(table, p, (p % 3) + 1, rng)));
        if (s.outcome) expect(sum(s.outcome.gained)).toBe(0);
      }
      expect(sum(s.scores)).toBe(0);
    }
  });
});

describe('Bridge', () => {
  const bid = (level: number, strain: number) => (level - 1) * 5 + strain;
  const score = (level: number, strain: number, tricks: number, vul = false, times: 1 | 2 | 4 = 1) =>
    bridge.scoreContract({ bid: bid(level, strain), declarer: 0, times }, tricks, vul);

  it('scores like duplicate bridge', () => {
    expect(score(3, 4, 9)).toBe(400);
    expect(score(3, 4, 9, true)).toBe(600);
    expect(score(4, 3, 11)).toBe(450);
    expect(score(2, 0, 8)).toBe(90);
    expect(score(6, 2, 12, true)).toBe(1430);
    expect(score(7, 4, 13)).toBe(1520);
    expect(score(2, 3, 8, false, 2)).toBe(470);
    expect(score(1, 4, 8, true, 4)).toBe(1160);
    expect(score(4, 3, 8)).toBe(-100);
    expect(score(4, 3, 6, false, 2)).toBe(-800);
    expect(score(4, 3, 8, true, 2)).toBe(-500);
    expect(score(4, 3, 9, true, 4)).toBe(-400);
  });

  it('knows which calls are allowed and who becomes declarer', () => {
    expect(bridge.legalCall([], 0, 'x')).toBe(false);
    expect(bridge.legalCall([5], 0, 5)).toBe(false);
    expect(bridge.legalCall([5], 0, 'x')).toBe(true);
    expect(bridge.legalCall([5, 'pass'], 0, 'x')).toBe(false);
    expect(bridge.legalCall([5, 'x'], 0, 'xx')).toBe(true);
    let s = bridge.newBridge(1, rngs('calls')[0]);
    const auction: bridge.Call[] = [bid(1, 3), 'pass', bid(2, 3), 'x', 'pass', 'pass', 'pass'];
    for (const call of auction) s = bridge.makeCall(s, call);
    expect(s).toMatchObject({ contract: { bid: bid(2, 3), declarer: 0, times: 2 }, phase: 'play', turn: 1 });
    let empty = bridge.newBridge(1, rngs('calls')[0]);
    for (let k = 0; k < 4; k++) empty = bridge.makeCall(empty, 'pass');
    expect(empty).toMatchObject({ contract: null, phase: 'over' });
  });

  it('bids without illegal calls and stops in sensible contracts', () => {
    const points = (hand: number[]) => sum(hand.map((c) => Math.max(0, (c % 13) - 8)));
    for (const rng of rngs('auction', 150)) {
      let s = bridge.newBridge(1, rng);
      while (s.phase === 'bid') {
        const call = bridge.chooseCall(s);
        expect(bridge.legalCall(s.calls, s.dealer, call)).toBe(true);
        s = bridge.makeCall(s, call);
        expect(s.calls.length).toBeLessThan(40);
      }
      if (!s.contract) continue;
      const pair = points(s.dealt[s.contract.declarer]) + points(s.dealt[(s.contract.declarer + 2) % 4]);
      if (bridge.levelOf(s.contract.bid) >= 6) expect(pair).toBeGreaterThanOrEqual(28);
    }
  });

  it('plays whole legal deals and does not look at hidden cards', () => {
    for (const rng of rngs('bridge', 4)) {
      let s = bridge.newBridge(1, rng);
      while (s.phase === 'bid') s = bridge.makeCall(s, bridge.chooseCall(s));
      while (s.phase !== 'over') {
        if (s.phase === 'trickEnd') s = bridge.collectBridge(s);
        else {
          const card = bridge.chooseBridge(s, rng, 4);
          expect(bridge.legalBridge(s)).toContain(card);
          s = bridge.playBridge(s, card);
        }
      }
      if (s.contract) expect(s.won[0] + s.won[1]).toBe(13);
    }
    let s = bridge.newBridge(1, rngs('peek')[0]);
    for (const call of [bid(1, 4), 'pass', 'pass', 'pass'] as bridge.Call[]) s = bridge.makeCall(s, call);
    // West leads; the other three hands are swapped round.
    const order = [2, 1, 3, 0];
    const swapped = { ...s, hands: order.map((p) => s.hands[p]), dealt: order.map((p) => s.dealt[p]) };
    expect(bridge.chooseBridge(swapped, rngs('lead')[0], 10)).toBe(bridge.chooseBridge(s, rngs('lead')[0], 10));
  });
});
