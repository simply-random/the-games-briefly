import { range, shuffled, sum, type Rng } from '../../shared/util';

export type Tile = readonly [number, number];
export type End = 'left' | 'right';
export const SET: readonly Tile[] = range(7).flatMap((a) => range(a + 1).map((b) => [a, b] as const));
export const pips = (t: Tile): number => t[0] + t[1];

export interface DominoState {
  hands: Tile[][];
  stock: Tile[];
  /** Tiles in table order, each turned so that touching halves match. */
  chain: Tile[];
  turn: number;
  passes: number;
  scores: number[];
  target: number;
  phase: 'play' | 'roundEnd' | 'over';
  /** Winner and points of the finished round; winner -1 means a blocked tie. */
  round: { winner: number; points: number; blocked: boolean } | null;
}

function dealRound(scores: number[], target: number, starter: number | null, rng: Rng): DominoState {
  const tiles = shuffled(SET, rng);
  const players = scores.length;
  const hands = range(players).map((p) => tiles.slice(p * 7, p * 7 + 7));
  const heaviest = hands.map((h) => Math.max(...h.map((t) => (t[0] === t[1] ? 100 + t[0] : pips(t)))));
  return {
    hands, stock: tiles.slice(players * 7), chain: [], passes: 0, scores, target, phase: 'play', round: null,
    turn: starter ?? heaviest.indexOf(Math.max(...heaviest)),
  };
}
export const newDominoes = (players: number, target: number, rng: Rng = Math.random): DominoState =>
  dealRound(range(players).map(() => 0), target, null, rng);
export const nextDominoRound = (s: DominoState, rng: Rng = Math.random): DominoState =>
  dealRound(s.scores, s.target, s.round && s.round.winner >= 0 ? s.round.winner : null, rng);

export function endsFor(chain: readonly Tile[], t: Tile): End[] {
  if (!chain.length) return ['right'];
  const out: End[] = [];
  if (t.includes(chain[0][0])) out.push('left');
  if (t.includes(chain[chain.length - 1][1])) out.push('right');
  return out;
}
export const canMove = (s: DominoState): boolean => s.hands[s.turn].some((t) => endsFor(s.chain, t).length > 0);

function finish(s: DominoState, winner: number, blocked: boolean): DominoState {
  const totals = s.hands.map((h) => sum(h.map(pips)));
  const points = winner < 0 ? 0 : sum(totals) - totals[winner] - (blocked ? totals[winner] : 0);
  const earned = Math.max(0, points);
  const scores = s.scores.map((x, p) => (p === winner ? x + earned : x));
  return { ...s, scores, phase: Math.max(...scores) >= s.target ? 'over' : 'roundEnd', round: { winner, points: earned, blocked } };
}

export function playTile(s: DominoState, t: Tile, end: End): DominoState {
  const flip: Tile = [t[1], t[0]];
  let chain: Tile[];
  if (!s.chain.length) chain = [t];
  else if (end === 'left') chain = [t[1] === s.chain[0][0] ? t : flip, ...s.chain];
  else chain = [...s.chain, t[0] === s.chain[s.chain.length - 1][1] ? t : flip];
  const hands = s.hands.map((h, p) => (p === s.turn ? h.filter((x) => x !== t) : h));
  const next = { ...s, chain, hands, passes: 0 };
  return hands[s.turn].length ? { ...next, turn: (s.turn + 1) % hands.length } : finish(next, s.turn, false);
}

/** Draws one tile when no tile fits; with an empty stock the turn passes. */
export function drawOrPass(s: DominoState): DominoState {
  if (s.stock.length) {
    return {
      ...s,
      stock: s.stock.slice(1),
      hands: s.hands.map((h, p) => (p === s.turn ? [...h, s.stock[0]] : h)),
    };
  }
  const passes = s.passes + 1;
  if (passes < s.hands.length) return { ...s, passes, turn: (s.turn + 1) % s.hands.length };
  const totals = s.hands.map((h) => sum(h.map(pips)));
  const low = Math.min(...totals);
  return finish(s, totals.filter((x) => x === low).length === 1 ? totals.indexOf(low) : -1, true);
}

export function dominoAI(s: DominoState): DominoState {
  const hand = s.hands[s.turn];
  let best: { t: Tile; end: End; score: number } | null = null;
  for (const t of hand) {
    for (const end of endsFor(s.chain, t)) {
      const after = playTile(s, t, end).chain;
      const ends = [after[0][0], after[after.length - 1][1]];
      // Shed heavy tiles and doubles early while keeping numbers we can follow up on.
      const follow = hand.filter((x) => x !== t && ends.some((e) => x.includes(e))).length;
      const score = pips(t) + (t[0] === t[1] ? 4 : 0) + follow * 3;
      if (!best || score > best.score) best = { t, end, score };
    }
  }
  return best ? playTile(s, best.t, best.end) : drawOrPass(s);
}
