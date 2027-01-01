import { useState } from 'react';
import { SUITS, suitOf } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, handStyle, TrickTable } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import { useSave, useSaved } from '../../shared/save';
import {
  collectEuchre, discardEuchre, euchreAI, idleSeat, legalEuchre, makeTrump, mustName, newEuchre, nextEuchreHand, passEuchre, playEuchre,
  type EuchreState,
} from './engine';

export function AppEuchre() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('euchre', { target: 10 });
  const saved = useSaved('euchre');
  const [s, setS] = useState(() => saved.get('s', () => newEuchre(prefs.target)));
  const [alone, setAlone] = useState(false);
  const names = [t('ui.you'), t('ui.west'), t('ui.north'), t('ui.east')];
  const over = s.phase === 'over';
  const won = s.scores[0] > s.scores[1];
  useResult('euchre', over, () => ({ won, score: s.scores[0] }));

  const act = (next: EuchreState) => {
    sfx.card();
    setS(next);
  };
  const restart = (target = prefs.target) => {
    act(newEuchre(target));
    setAlone(false);
  };
  const acting = s.phase === 'order' || s.phase === 'name' || s.phase === 'discard' || s.phase === 'play';
  useDelayed(s.phase === 'trickEnd' || (acting && s.turn !== 0), s.phase === 'trickEnd' ? 1100 : 750, s, () =>
    act(s.phase === 'trickEnd' ? collectEuchre(s) : euchreAI(s)),
  );
  const mine = acting && s.turn === 0;
  const calling = s.phase === 'order' || s.phase === 'name';
  const legal = !mine ? [] : s.phase === 'discard' ? s.hands[0] : s.phase === 'play' ? legalEuchre(s) : [];
  const call = (suit: number) => {
    act(makeTrump(s, suit, alone));
    setAlone(false);
  };
  const suit = (x: number) => <span className={x % 2 ? 'eu-red' : 'eu-black'}>{SUITS[x]}</span>;
  const info = (p: number) => {
    if (idleSeat(s) === p) return '–';
    const role = [s.dealer === p && t('ui.dealer'), s.maker === p && `${SUITS[s.trump]}${s.alone ? ' ×1' : ''}`];
    return [calling || s.phase === 'discard' ? '' : String(s.won[p]), ...role].filter(Boolean).join(' · ') || '…';
  };
  const sides = [`${names[0]} + ${names[2]}`, `${names[1]} + ${names[3]}`];

  useSave('euchre', !over && (s.maker >= 0 || s.turn !== (s.dealer + 1) % 4 || s.scores.some((x) => x > 0)), { s });
  return (
    <GameShell
      title="Euchre"
      accent="#be123c"
      iconUrl="./icon.svg"
      pills={[
        { label: 'You', value: s.scores[0] },
        { label: 'AI', value: s.scores[1] },
        { label: 'Trump', value: s.trump < 0 ? '–' : SUITS[s.trump] },
        winsPill('euchre'),
      ]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.pointLimit')}
          value={prefs.target}
          options={[
            [5, '5'],
            [10, '10'],
          ]}
          onChange={(target) => {
            setPrefs({ target });
            restart(target);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel">
        <div className="eu-table">
          <TrickTable seats={names.map((name, p) => ({ name, info: info(p) }))} trick={s.trick} by={s.by} leader={s.leader} turn={acting ? s.turn : -1} />
          {calling && (
            <div className="eu-up">
              <CardView card={s.upcard} back={s.phase === 'name'} label={s.phase === 'name' ? '' : undefined} />
            </div>
          )}
        </div>
        <Status>
          {s.phase === 'discard' && mine
            ? t('ui.chooseDiscard')
            : calling && mine
              ? t('ui.chooseTrump')
              : mine
                ? t('ui.yourTurn')
                : acting && t('ui.turnOf', { player: names[s.turn] })}
        </Status>
        {calling && mine && (
          <div className="k-row">
            {(s.phase === 'order' ? [suitOf(s.upcard)] : range(4).filter((x) => x !== suitOf(s.upcard))).map((x) => (
              <Btn key={x} primary onClick={() => call(x)}>
                {t('ui.trump')} {suit(x)}
              </Btn>
            ))}
            <Btn pressed={alone} onClick={() => setAlone(!alone)}>
              {t('ui.goAlone')}
            </Btn>
            <Btn disabled={mustName(s)} onClick={() => act(passEuchre(s))}>
              {t('ui.skipTurn')}
            </Btn>
          </div>
        )}
        <div className="pc-hand" style={handStyle(s.hands[0].length)}>
          {s.hands[0].map((c) => (
            <CardView
              key={c}
              card={c}
              onClick={() => act(s.phase === 'discard' ? discardEuchre(s, c) : playEuchre(s, c))}
              disabled={!legal.includes(c)}
              dim={(mine && s.phase === 'play' && !legal.includes(c)) || idleSeat(s) === 0}
            />
          ))}
        </div>
        {(s.phase === 'handEnd' || over) && (
          <Banner
            title={over ? t(won ? 'ui.youWin' : 'ui.youLost') : `+${Math.max(...s.gained)} · ${sides[s.gained[0] ? 0 : 1]}`}
            sub={`${sides[0]}: ${s.scores[0]} · ${sides[1]}: ${s.scores[1]}`}
          >
            <Btn primary onClick={() => (over ? restart() : act(nextEuchreHand(s)))}>
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
