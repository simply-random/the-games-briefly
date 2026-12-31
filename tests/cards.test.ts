import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../shared/daily';
import { cardOf, CLUBS, DIAMONDS, HEARTS, SPADES, type Card } from '../shared/cards';
import { range, sum } from '../shared/util';
import * as crib from '../games/cribbage/engine';
import * as eights from '../games/crazyeights/engine';
import * as gin from '../games/ginrummy/engine';
import * as golf from '../games/golf/engine';
import * as hearts from '../games/hearts/engine';
import * as peaks from '../games/tripeaks/engine';
import * as poker from '../games/videopoker/engine';
import * as pyramid from '../games/pyramid/engine';
import * as spades from '../games/spades/engine';

const suits: Record<string, number> = { c: CLUBS, d: DIAMONDS, s: SPADES, h: HEARTS };
/** Reads cards such as "5h Jc". */
const cards = (text: string): Card[] =>
  text.split(' ').map((x) => cardOf(suits[x[1]], '23456789TJQKA'.indexOf(x[0])));
const rngs = (name: string, n = 25) => range(n).map((k) => createSeededRng(`${name}${k}`));

describe('Hearts', () => {
  it('plays complete AI games in which every hand is worth 26 points or 78 after a moon shot', () => {
    for (const rng of rngs('hearts')) {
      let s = hearts.newHearts(50, rng);
      while (s.phase !== 'over') {
        const before = sum(s.scores);
        if (s.phase === 'handEnd') s = hearts.nextHeartsHand(s, rng);
        else if (s.phase === 'pass') {
          s = hearts.passCards(s, hearts.choosePass(s.hands[0]));
          expect(new Set(s.hands.flat()).size).toBe(52);
          expect(s.hands.every((h) => h.length === 13)).toBe(true);
        } else if (s.phase === 'trickEnd') {
          s = hearts.collectHearts(s);
          if (sum(s.scores) !== before) expect([26, 78]).toContain(sum(s.scores) - before);
        } else {
          const card = hearts.chooseHearts(s);
          expect(hearts.legalHearts(s)).toContain(card);
          s = hearts.playHearts(s, card);
        }
      }
      expect(Math.max(...s.scores)).toBeGreaterThanOrEqual(50);
    }
  });
});

describe('Spades', () => {
  it('scores contracts, bags and nil bids', () => {
    expect(spades.scoreSide([4, 3], [5, 3])).toEqual({ points: 71, bags: 1 });
    expect(spades.scoreSide([4, 3], [3, 3])).toEqual({ points: -70, bags: 0 });
    expect(spades.scoreSide([0, 4], [0, 4])).toEqual({ points: 140, bags: 0 });
    expect(spades.scoreSide([0, 4], [1, 3])).toEqual({ points: -60, bags: 0 });
  });
  it('plays complete AI games with legal cards', () => {
    let made = 0;
    let hands = 0;
    for (const rng of rngs('spades')) {
      let s = spades.newSpades(250, rng);
      for (let step = 0; s.phase !== 'over'; step++) {
        expect(step).toBeLessThan(20000);
        if (s.phase === 'bid') s = spades.placeBid(s, spades.chooseBid(s.hands[s.turn]));
        else if (s.phase === 'trickEnd') {
          s = spades.collectSpades(s);
          if (s.phase !== 'play') {
            hands++;
            expect(sum(s.won)).toBe(13);
            if (s.won[0] + s.won[2] >= s.bids[0]! + s.bids[2]!) made++;
          }
        } else if (s.phase === 'handEnd') s = spades.nextSpadesHand(s, rng);
        else {
          const card = spades.chooseSpades(s);
          expect(spades.legalSpades(s)).toContain(card);
          s = spades.playSpades(s, card);
        }
      }
    }
    // The bidding should be realistic enough to make most contracts.
    expect(made / hands).toBeGreaterThan(0.55);
  });
});

describe('Gin Rummy', () => {
  it('finds the best melds, including cards shared between a set and a run', () => {
    expect(gin.arrange(cards('4c 5c 6c 4d 4h 4s 9d Kh 2s As')).deadwood).toBe(9 + 10 + 2 + 1);
    expect(gin.arrange(cards('Ac 2c 3c 4c 7d 7h 7s Kd Kh Ks')).deadwood).toBe(0);
    expect(gin.arrange(cards('Qc Kc Ac')).melds).toHaveLength(0);
  });
  it('lays off on sets and at both ends of runs', () => {
    const other = { melds: [], loose: cards('3c 7c 8c 9d Kh'), deadwood: 0 };
    expect(gin.layOff([cards('4c 5c 6c'), cards('9c 9h 9s')], other).loose).toEqual(cards('Kh'));
  });
  it('plays complete AI games', () => {
    for (const rng of rngs('gin', 6)) {
      let s = gin.newGin(50, rng);
      for (let step = 0; s.phase !== 'over'; step++) {
        expect(step).toBeLessThan(5000);
        if (s.phase === 'handEnd') s = gin.nextGinHand(s, rng);
        else {
          s = gin.ginAI(s);
          expect(new Set([...s.hands.flat(), ...s.stock, ...s.discard]).size).toBe(52);
        }
      }
      expect(Math.max(...s.scores)).toBeGreaterThanOrEqual(50);
    }
  });
});

describe('Crazy Eights', () => {
  it('finishes with 2 to 4 players and keeps all 52 cards', () => {
    for (const players of [2, 3, 4]) {
      for (const rng of rngs(`eights${players}`)) {
        let s = eights.newEights(players, rng);
        for (let step = 0; s.winner < 0; step++) {
          expect(step).toBeLessThan(5000);
          s = eights.eightsAI(s, rng);
          expect(new Set([...s.hands.flat(), ...s.stock, ...s.pile]).size).toBe(52);
        }
      }
    }
  });
});

describe('Cribbage', () => {
  it('scores well-known hands', () => {
    const score = (hand: string, starter: string, isCrib = false) => crib.scoreHand(cards(hand), cards(starter)[0], isCrib).total;
    expect(score('5c 5d 5s Jh', '5h')).toBe(29);
    expect(score('5c 5d 5s 5h', 'Jh')).toBe(28);
    expect(score('4c 4d 5s 5h', '6h')).toBe(24);
    expect(score('7c 7d 8s 8h', '9h')).toBe(24);
    expect(score('2h 4h 6h 8h', 'Tc')).toBe(4);
    expect(score('2h 4h 6h 8h', 'Tc', true)).toBe(0);
    expect(score('2h 4c 6h 8d', 'Tc')).toBe(0);
  });
  it('scores pegging pairs, runs, 15 and 31', () => {
    expect(crib.pegPoints(cards('7c 8d'))).toBe(2);
    expect(crib.pegPoints(cards('4c 4d 4h'))).toBe(6);
    expect(crib.pegPoints(cards('3c 5d 4h'))).toBe(3);
    expect(crib.pegPoints(cards('4c 6d 5h'))).toBe(5);
    expect(crib.pegPoints(cards('Tc Kd 9h 2c'))).toBe(2);
  });
  it('plays complete AI games', () => {
    for (const rng of rngs('crib', 5)) {
      let s = crib.newCrib(121, rng);
      for (let step = 0; s.phase !== 'over'; step++) {
        expect(step).toBeLessThan(2000);
        if (s.phase === 'discard') {
          s = crib.discardToCrib(s, crib.chooseCrib(s.hands[0], s.dealer === 0));
          expect(s.crib).toHaveLength(4);
        } else if (s.phase === 'peg') {
          expect(crib.pegOptions(s).length).toBeGreaterThan(0);
          s = crib.pegPlay(s, crib.choosePeg(s));
          expect(crib.pegCount(s)).toBeLessThan(31);
        } else s = crib.finishShow(s, rng);
      }
      expect(Math.max(...s.scores)).toBe(121);
    }
  });
});

describe('Solitaires', () => {
  it('Pyramid exposes the bottom row first and can be played to an end', () => {
    let wins = 0;
    for (const rng of rngs('pyramid', 60)) {
      let s = pyramid.newPyramid(2, rng);
      expect(range(28).filter((i) => pyramid.isFree(s.cards, i))).toEqual(range(7).map((i) => i + 21));
      while (!pyramid.pyramidWon(s) && !pyramid.pyramidStuck(s)) {
        const pair = pyramid.findPair(s);
        const next: pyramid.PyramidState | null = pair ? pyramid.removeCards(s, pair[0], pair[1]) : pyramid.drawPyramid(s);
        expect(next).not.toBeNull();
        s = next!;
      }
      if (pyramid.pyramidWon(s)) wins++;
    }
    expect(wins).toBeGreaterThan(0);
  });
  it('TriPeaks covers every upper card with two others and can be won', () => {
    expect(peaks.COVERS.slice(0, 18).every((c) => c.length === 2)).toBe(true);
    expect(peaks.COVERS[3]).toEqual([9, 10]);
    expect(peaks.COVERS[5]).toEqual([12, 13]);
    peaks.COVERS.forEach((over, i) => over.forEach((k) => expect(Math.abs(peaks.COLUMN[k] - peaks.COLUMN[i])).toBe(1)));
    let wins = 0;
    for (const rng of rngs('peaks', 60)) {
      let s = peaks.newPeaks(rng);
      while (!peaks.peaksWon(s) && !peaks.peaksStuck(s)) {
        const [move] = peaks.peakMoves(s);
        s = (move === undefined ? peaks.drawPeak(s) : peaks.takePeak(s, move))!;
      }
      if (peaks.peaksWon(s)) wins++;
    }
    expect(wins).toBeGreaterThan(0);
  });
  it('Golf plays to an end and only wraps when allowed', () => {
    const s = { columns: [cards('Ac'), [], [], [], [], [], []], pile: cards('Kd'), stock: [], wrap: false };
    expect(golf.takeGolf(s, 0)).toBeNull();
    expect(golf.takeGolf({ ...s, wrap: true }, 0)).not.toBeNull();
    let g = golf.newGolf(false, createSeededRng('golf'));
    while (!golf.golfOver(g)) g = (golf.golfMoves(g).length ? golf.takeGolf(g, golf.golfMoves(g)[0]) : golf.drawGolf(g))!;
    expect(golf.golfLeft(g)).toBeLessThan(35);
  });
});

describe('Video Poker', () => {
  it('ranks and pays every hand', () => {
    const rank = (text: string) => poker.rankPoker(cards(text));
    expect(rank('Th Jh Qh Kh Ah')).toBe('royal');
    expect(rank('Ah 2h 3h 4h 5h')).toBe('straightFlush');
    expect(rank('9h 9c 9d 9s 5h')).toBe('four');
    expect(rank('9h 9c 9d 5s 5h')).toBe('fullHouse');
    expect(rank('2h 9h 4h Kh 5h')).toBe('flush');
    expect(rank('Tc Jh Qh Kh Ah')).toBe('straight');
    expect(rank('Qc Kh Ah 2h 3h')).toBeNull();
    expect(rank('9h 9c 9d 6s 5h')).toBe('three');
    expect(rank('9h 9c 6d 6s 5h')).toBe('twoPair');
    expect(rank('Jh Jc 6d 7s 5h')).toBe('jacks');
    expect(rank('Th Tc 6d 7s 5h')).toBeNull();
    expect(poker.payout('royal', 5)).toBe(4000);
    expect(poker.payout('fullHouse', 3)).toBe(27);
  });
});
