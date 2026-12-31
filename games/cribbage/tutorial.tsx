import type { CSSProperties } from 'react';
import { CardView, handStyle } from '../../shared/PlayingCard';
import type { Card } from '../../shared/cards';
import type { TutorialSpec } from '../../shared/tutorial';
import { sum } from '../../shared/util';
import { pip } from './engine';

const card = (rank: string, suit: string): Card => '♣♦♠♥'.indexOf(suit) * 13 + '23456789TJQKA'.indexOf(rank);
export const KEPT = [card('4', '♠'), card('5', '♥'), card('6', '♦'), card('J', '♣')];
export const DEALT = [...KEPT, card('2', '♦'), card('8', '♠')];
export const PILE = [card('Q', '♥'), card('T', '♦'), card('7', '♣')];
const none = KEPT.map(() => 0);

export const TUTORIAL: TutorialSpec = {
  start: DEALT.map(() => 0),
  steps: [
    { text: 'tut.cribbage.1', goal: [[4, 1], [5, 1]] },
    { text: 'tut.cribbage.2', start: none, goal: [[1, 1], [3, 1]] },
    { text: 'tut.cribbage.3', start: none, goal: [[0, 1], [1, 1], [2, 1]] },
    { text: 'tut.cribbage.4', start: none, goal: [[0, 1]] },
  ],
  Board: ({ s, set, marks, step }) => {
    const hand = step === 0 ? DEALT : KEPT;
    const pegging = step === 3;
    const pile = pegging && s[0] ? [...PILE, hand[0]] : PILE;
    return (
      <>
        {pegging && (
          <div className="cr-mid">
            <div className="cr-pile">
              {pile.map((c) => (
                <CardView key={c} card={c} />
              ))}
            </div>
            <strong className="cr-count">{sum(pile.map(pip))}</strong>
          </div>
        )}
        <div className="pc-hand" style={{ ...handStyle(6), '--cw': 'min(13vw, 46px)', '--overlap': '2px' } as CSSProperties}>
          {hand.map(
            (c, i) =>
              !(pegging && s[i]) && (
                <CardView key={c} card={c} up={s[i] === 1} glow={marks.has(i)} onClick={() => set(s.map((v, k) => (k === i ? 1 - v : v)))} />
              ),
          )}
        </div>
      </>
    );
  },
};
