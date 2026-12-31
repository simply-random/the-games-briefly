import { useState } from 'react';
import { SUITS, type Card } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, handStyle } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { range, sum } from '../../shared/util';
import { useSave, useSaved } from '../../shared/save';
import { canPlay, drawEight, eightsAI, isEight, newEights, passEight, penalty, playEight, topCard } from './engine';

export function AppCrazyEights() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('crazyeights', { players: 3 });
  const saved = useSaved('crazyeights');
  const [s, setS] = useState(() => saved.get('s', () => newEights(prefs.players)));
  const [eight, setEight] = useState<Card | null>(null);
  const over = s.winner >= 0;
  useResult('crazyeights', over, () => ({
    won: s.winner === 0,
    score: s.winner === 0 ? sum(s.hands.flat().map(penalty)) : 0,
  }));
  useDelayed(!over && s.turn !== 0, 800, s, () => {
    sfx.card();
    setS(eightsAI(s));
  });
  const restart = (players = prefs.players) => {
    sfx.card();
    setS(newEights(players));
    setEight(null);
  };
  const act = (next: typeof s) => {
    sfx.card();
    setS(next);
    setEight(null);
  };
  const mine = !over && s.turn === 0;
  const name = (p: number) => (p === 0 ? t('ui.you') : `${t('ui.ai')} ${p}`);

  useSave('crazyeights', !over && s.pile.length > 1, { s });
  return (
    <GameShell
      title="Crazy Eights"
      accent="#7c3aed"
      iconUrl="./icon.svg"
      pills={[{ label: 'Hand', value: s.hands[0].length }, { label: 'Stock', value: s.stock.length }, winsPill('crazyeights')]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.opponents')}
          value={prefs.players}
          options={range(3).map((i) => [i + 2, String(i + 1)] as const)}
          onChange={(players) => {
            setPrefs({ players });
            restart(players);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel">
        <div className="ce-foes">
          {s.hands.slice(1).map((h, i) => (
            <div key={i} className={`ce-foe${s.turn === i + 1 && !over ? ' on' : ''}`}>
              {name(i + 1)}
              <div className="ce-backs">
                {h.slice(0, 12).map((c) => (
                  <CardView key={c} card={c} back label="" />
                ))}
              </div>
              {h.length}
            </div>
          ))}
        </div>
        <div className="ce-piles">
          <CardView
            card={s.stock[0]}
            back={s.stock.length > 0}
            onClick={() => act(drawEight(s))}
            disabled={!mine || s.drew}
            glow={mine && !s.drew}
            label={`${t('ui.stock')} (${s.stock.length})`}
          />
          <CardView card={topCard(s)} />
          <span className={`ce-suit${s.suit % 2 ? ' red' : ''}`} aria-label={SUITS[s.suit]}>
            {SUITS[s.suit]}
          </span>
        </div>
        <Status>{!over && (eight !== null ? t('ui.chooseSuit') : mine ? t('ui.yourTurn') : t('ui.turnOf', { player: name(s.turn) }))}</Status>
        {eight !== null && (
          <div className="k-row">
            {range(4).map((suit) => (
              <Btn key={suit} onClick={() => act(playEight(s, eight, suit))}>
                <span className={`ce-pick${suit % 2 ? ' red' : ''}`}>{SUITS[suit]}</span>
              </Btn>
            ))}
          </div>
        )}
        <div className="pc-hand" style={handStyle(s.hands[0].length)}>
          {s.hands[0].map((c) => (
            <CardView
              key={c}
              card={c}
              onClick={() => (isEight(c) && s.hands[0].length > 1 ? setEight(eight === c ? null : c) : act(playEight(s, c)))}
              disabled={!mine || !canPlay(s, c)}
              dim={mine && !canPlay(s, c)}
              up={eight === c}
            />
          ))}
        </div>
        <div className="k-row" style={{ marginTop: 10 }}>
          <Btn disabled={!mine || s.drew} onClick={() => act(drawEight(s))}>
            {t('ui.drawCard')}
          </Btn>
          <Btn disabled={!mine || !s.drew} onClick={() => act(passEight(s))}>
            {t('ui.skipTurn')}
          </Btn>
        </div>
        {over && (
          <Banner title={s.winner === 0 ? t('ui.youWin') : t('ui.winnerWins', { winner: name(s.winner) })}>
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
