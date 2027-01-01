import { useState } from 'react';
import { suitOf, SUITS } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, handStyle, TrickTable } from '../../shared/PlayingCard';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import { bannedBid, bidOhHell, chooseBid, chooseOhHell, collectOhHell, legalOhHell, newOhHell, nextOhHell, playOhHell, type OhHellState } from './engine';

export function AppOhHell() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('ohhell', { rounds: 7 });
  const saved = useSaved('ohhell');
  const [s, setS] = useState(() => saved.get('s', () => newOhHell(prefs.rounds > 7)));
  const names = [t('ui.you'), t('ui.west'), t('ui.north'), t('ui.east')];
  const over = s.phase === 'over';
  const best = Math.max(...s.scores);
  const won = s.scores[0] === best;
  useResult('ohhell', over, () => ({ won, score: s.scores[0] }));

  const act = (next: OhHellState) => {
    sfx.card();
    setS(next);
  };
  const restart = (rounds = prefs.rounds) => act(newOhHell(rounds > 7));
  const acting = s.phase === 'bid' || s.phase === 'play';
  useDelayed(s.phase === 'trickEnd' || (acting && s.turn !== 0), s.phase === 'trickEnd' ? 1100 : 600, s, () =>
    act(s.phase === 'trickEnd' ? collectOhHell(s) : s.phase === 'bid' ? bidOhHell(s, chooseBid(s)) : playOhHell(s, chooseOhHell(s))),
  );
  const bidding = s.phase === 'bid' && s.turn === 0;
  const mine = s.phase === 'play' && s.turn === 0;
  const legal = mine ? legalOhHell(s) : [];
  const banned = bidding ? bannedBid(s) : -1;
  const table = (values: readonly number[]) => names.map((name, p) => `${name}: ${values[p]}`).join(' · ');

  useSave('ohhell', !over && (s.round > 0 || s.bids.some((b) => b !== null)), { s });
  return (
    <GameShell
      title="Oh Hell"
      accent="#7c3aed"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Score', value: s.scores[0] },
        { label: 'Round', value: `${s.round + 1}/${s.sizes.length}` },
        { label: 'Trump', value: SUITS[suitOf(s.upcard)] },
        winsPill('ohhell'),
      ]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.rounds')}
          value={prefs.rounds}
          options={[
            [7, '7'],
            [13, '13'],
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
        <div className="oh-table">
          <TrickTable
            seats={names.map((name, p) => ({ name, info: `${s.scores[p]} · ${s.bids[p] === null ? '–' : `${s.won[p]}/${s.bids[p]}`}` }))}
            trick={s.trick}
            leader={s.leader}
            turn={acting ? s.turn : -1}
          />
          <div className="oh-trump">
            <CardView card={s.upcard} />
          </div>
        </div>
        <Status>{bidding ? t('ui.yourBid') : mine ? t('ui.yourTurn') : acting && t('ui.turnOf', { player: names[s.turn] })}</Status>
        {bidding && (
          <Row>
            {range(s.sizes[s.round] + 1).map((n) => (
              <Btn key={n} primary disabled={n === banned} onClick={() => act(bidOhHell(s, n))}>
                {n}
              </Btn>
            ))}
          </Row>
        )}
        <div className="pc-hand" style={handStyle(s.hands[0].length)}>
          {s.hands[0].map((c) => (
            <CardView key={c} card={c} onClick={() => act(playOhHell(s, c))} disabled={!legal.includes(c)} dim={mine && !legal.includes(c)} />
          ))}
        </div>
        {(s.phase === 'handEnd' || over) && (
          <Banner
            title={over ? t(won ? 'ui.youWin' : 'ui.youLost') : s.gained[0] ? `+${s.gained[0]}` : `${s.won[0]} / ${s.bids[0]}`}
            sub={table(s.scores)}
          >
            <Btn primary onClick={() => (over ? restart() : act(nextOhHell(s)))}>
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
