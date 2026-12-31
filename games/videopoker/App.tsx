import { useState } from 'react';
import type { Card } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { bestPill, Btn, Seg, Status, usePrefs, useResult } from '../../shared/kit';
import { CardView } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { dealPoker, drawPoker, PAYS, payout, rankPoker } from './engine';

const START = 100;

export function AppVideoPoker() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('videopoker', { credits: START, bet: 1 });
  const saved = useSaved('videopoker');
  const [hand, setHand] = useState<{ cards: Card[]; rest: Card[] } | null>(() => saved.get<{ cards: Card[]; rest: Card[] } | null>('hand', () => null));
  const [held, setHeld] = useState(() => saved.get('held', () => [false, false, false, false, false]));
  const [phase, setPhase] = useState<'bet' | 'hold' | 'done'>(() => saved.get<'bet' | 'hold' | 'done'>('phase', () => 'bet'));
  const rank = hand ? rankPoker(hand.cards) : null;
  const win = phase === 'done' ? payout(rank, prefs.bet) : 0;
  useResult('videopoker', phase === 'done', () => ({ won: win > 0, score: prefs.credits }));

  const deal = () => {
    if (prefs.credits < prefs.bet) return;
    sfx.card();
    setPrefs({ credits: prefs.credits - prefs.bet });
    const d = dealPoker();
    setHand({ cards: d.hand, rest: d.rest });
    setHeld([false, false, false, false, false]);
    setPhase('hold');
  };
  const draw = () => {
    if (!hand) return;
    sfx.card();
    const cards = drawPoker(hand.cards, held, hand.rest);
    setHand({ cards, rest: [] });
    setPrefs({ credits: prefs.credits + payout(rankPoker(cards), prefs.bet) });
    setPhase('done');
  };

  useSave('videopoker', phase === 'hold', { hand, held, phase });
  return (
    <GameShell
      title="Video Poker"
      accent="#1d4ed8"
      iconUrl="./icon.svg"
      pills={[{ label: 'Credits', value: prefs.credits }, { label: 'Bet', value: prefs.bet }, bestPill('videopoker', prefs.credits)]}
      onRestart={() => {
        if (phase === 'hold') return;
        sfx.tap();
        setPhase('bet');
        setHand(null);
      }}
      settingsContent={
        phase !== 'hold' && (
          <Seg
            label={t('ui.bet')}
            value={prefs.bet}
            options={[1, 2, 3, 4, 5].map((n) => [n, String(n)] as const)}
            onChange={(bet) => {
              setPrefs({ bet });
              setPhase('bet');
              setHand(null);
            }}
          />
        )
      }
      helpContent={null}
    >
      <div className="k-panel" style={{ maxWidth: 560 }}>
        <table className="k-table">
          <tbody>
            {PAYS.map(([name]) => (
              <tr key={name} className={rank === name && phase !== 'bet' ? 'on' : ''}>
                <th scope="row" style={{ textAlign: 'left' }}>
                  {t(`ui.poker.${name}`)}
                </th>
                <td style={{ textAlign: 'right' }}>{payout(name, prefs.bet)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="vp-hand">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i}>
              <CardView
                card={hand?.cards[i]}
                back={!hand}
                label={hand ? undefined : ''}
                onClick={() => {
                  sfx.tap();
                  setHeld(held.map((h, k) => (k === i ? !h : h)));
                }}
                disabled={phase !== 'hold'}
                up={phase === 'hold' && held[i]}
              />
              <small>{phase === 'hold' && held[i] ? t('ui.keep') : '\u00a0'}</small>
            </div>
          ))}
        </div>
        <Status>
          {phase === 'done' && (win ? `${t(`ui.poker.${rank!}`)} +${win}` : t('ui.noWin'))}
          {phase === 'hold' && t('ui.chooseHolds')}
        </Status>
        <div className="k-row" style={{ marginTop: 8 }}>
          {phase === 'hold' ? (
            <Btn primary onClick={draw}>
              {t('ui.drawCards')}
            </Btn>
          ) : prefs.credits < prefs.bet ? (
            <Btn primary onClick={() => setPrefs({ credits: START, bet: 1 })}>
              {t('ui.refillCredits')}
            </Btn>
          ) : (
            <>
              <Btn
                onClick={() => {
                  sfx.tap();
                  setPrefs({ bet: (prefs.bet % 5) + 1 });
                  setPhase('bet');
                  setHand(null);
                }}
              >
                {t('ui.bet')}: {prefs.bet}
              </Btn>
              <Btn primary onClick={deal}>
                {t('ui.deal')}
              </Btn>
            </>
          )}
        </div>
      </div>
    </GameShell>
  );
}
