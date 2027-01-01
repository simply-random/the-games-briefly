import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { useSave, useSaved } from '../../shared/save';
import { ShedHand, ShedTable } from '../../shared/shed';
import { sfx } from '../../shared/sound';
import { chooseBigTwo, mayPlay, newBigTwo, nextBigTwo, passBigTwo, playBigTwo, type BigTwoState } from './engine';

export function AppBigTwo() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('bigtwo', { limit: 25 });
  const saved = useSaved('bigtwo');
  const [s, setS] = useState(() => saved.get('s', () => newBigTwo(prefs.limit)));
  const names = [t('ui.you'), t('ui.west'), t('ui.north'), t('ui.east')];
  const over = s.phase === 'over';
  const won = s.scores[0] === Math.min(...s.scores);
  useResult('bigtwo', over, () => ({ won }));

  const act = (next: BigTwoState) => {
    sfx.card();
    setS(next);
  };
  const restart = (limit = prefs.limit) => act(newBigTwo(limit));
  const playing = s.phase === 'play';
  const mine = playing && s.turn === 0;
  useDelayed(playing && !mine, 900, s, () => {
    const cards = chooseBigTwo(s);
    act(cards ? playBigTwo(s, cards) : passBigTwo(s));
  });

  useSave('bigtwo', !over && (!s.opening || s.scores.some((x) => x > 0)), { s });
  return (
    <GameShell
      title="Big Two"
      accent="#0e7490"
      iconUrl="./icon.svg"
      pills={[{ label: 'Score', value: s.scores[0] }, { label: 'Target', value: s.limit }, winsPill('bigtwo')]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.pointLimit')}
          value={prefs.limit}
          options={[
            [1, '1'],
            [25, '25'],
            [50, '50'],
          ]}
          onChange={(limit) => {
            setPrefs({ limit });
            restart(limit);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel">
        <ShedTable
          seats={names.map((name, p) => ({
            name, count: s.hands[p].length, info: s.scores[p], play: s.plays[p], on: playing && s.turn === p, best: !!s.table && s.by === p,
          }))}
        />
        <Status>{mine ? t(s.opening ? 'ui.bigtwo.open' : s.table ? 'ui.yourTurn' : 'ui.freeLead') : playing && t('ui.turnOf', { player: names[s.turn] })}</Status>
        <ShedHand
          hand={s.hands[0]}
          active={mine}
          canPass={!!s.table}
          check={(cards) => mayPlay(s, cards)}
          hint={() => chooseBigTwo(s)}
          onPlay={(cards) => act(playBigTwo(s, cards))}
          onPass={() => act(passBigTwo(s))}
        />
        {!playing && (
          <Banner
            title={over ? t(won ? 'ui.youWin' : 'ui.youLost') : t('ui.winnerWins', { winner: names[s.turn] })}
            sub={names.map((name, p) => `${name}: ${s.scores[p]} (+${s.gained[p]})`).join(' · ')}
          >
            <Btn primary onClick={() => (over ? restart() : act(nextBigTwo(s)))}>
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
