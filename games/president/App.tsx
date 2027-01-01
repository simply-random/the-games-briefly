import { useState } from 'react';
import { cardName, type Card } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { useSave, useSaved } from '../../shared/save';
import { ShedHand, ShedTable } from '../../shared/shed';
import { sfx } from '../../shared/sound';
import { chooseGift, choosePresident, giveCards, mayPlay, newPresident, nextPresident, passPresident, playPresident, POINTS, type PresidentState } from './engine';

export function AppPresident() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('president', { rounds: 3 });
  const saved = useSaved('president');
  const [s, setS] = useState(() => saved.get('s', () => newPresident(prefs.rounds)));
  const names = [t('ui.you'), t('ui.west'), t('ui.north'), t('ui.east')];
  const over = s.phase === 'over';
  const won = s.scores[0] === Math.max(...s.scores);
  useResult('president', over, () => ({ won, score: s.scores[0] }));

  const act = (next: PresidentState) => {
    sfx.card();
    setS(next);
  };
  const restart = (rounds = prefs.rounds) => act(newPresident(rounds));
  const playing = s.phase === 'play';
  const swapping = s.phase === 'swap';
  const mine = playing && s.turn === 0;
  useDelayed(playing && !mine, s.hands[0].length ? 850 : 450, s, () => {
    const cards = choosePresident(s);
    act(cards ? playPresident(s, cards) : passPresident(s));
  });
  const roles = t('ui.president.roles').split('\n');
  const fresh = s.plays.every((x) => x === null);
  const role = (p: number) => {
    const at = s.finished.includes(p) ? s.finished.indexOf(p) : fresh && s.before ? s.before.indexOf(p) : -1;
    return at < 0 ? s.scores[p] : `${s.scores[p]} · ${roles[at]}`;
  };
  const list = (cards: readonly Card[]) => cards.map((c) => cardName(c)).join(' ');

  useSave('president', !over && (s.round > 1 || !fresh), { s });
  return (
    <GameShell
      title="President"
      accent="#4338ca"
      iconUrl="./icon.svg"
      pills={[{ label: 'Score', value: s.scores[0] }, { label: 'Round', value: `${s.round}/${s.rounds}` }, winsPill('president')]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.rounds')}
          value={prefs.rounds}
          options={[
            [3, '3'],
            [5, '5'],
            [10, '10'],
          ]}
          onChange={(rounds) => {
            setPrefs({ rounds });
            restart(rounds);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel">
        <ShedTable
          seats={names.map((name, p) => ({
            name, count: s.hands[p].length, info: role(p), play: s.plays[p], on: playing && s.turn === p, best: !!s.table && s.by === p,
          }))}
        />
        <Status>
          {swapping
            ? t('ui.president.give', { count: s.give, got: list(s.swapped!.got) })
            : s.swapped && fresh
              ? t('ui.president.swapped', { gave: list(s.swapped.gave), got: list(s.swapped.got) })
              : mine
                ? t(s.table ? 'ui.yourTurn' : 'ui.freeLead')
                : playing && t('ui.turnOf', { player: names[s.turn] })}
        </Status>
        <ShedHand
          hand={s.hands[0]}
          active={mine || swapping}
          canPass={mine && !!s.table}
          check={(cards) => (swapping ? cards.length === s.give : mayPlay(s, cards))}
          hint={() => (swapping ? chooseGift(s.hands[0], s.give) : choosePresident(s))}
          onPlay={(cards) => act(swapping ? giveCards(s, cards) : playPresident(s, cards))}
          onPass={() => act(passPresident(s))}
        />
        {!playing && !swapping && (
          <Banner
            title={over ? t(won ? 'ui.youWin' : 'ui.youLost') : roles[s.finished.indexOf(0)]}
            sub={names.map((name, p) => `${name}: ${s.scores[p]} (+${POINTS[s.finished.indexOf(p)]})`).join(' · ')}
          >
            <Btn primary onClick={() => (over ? restart() : act(nextPresident(s)))}>
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
