import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, handStyle, TrickTable } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import { useSave, useSaved } from '../../shared/save';
import { chooseBid, chooseSpades, collectSpades, legalSpades, newSpades, nextSpadesHand, placeBid, playSpades } from './engine';

export function AppSpades() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('spades', { target: 250 });
  const saved = useSaved('spades');
  const [s, setS] = useState(() => saved.get('s', () => newSpades(prefs.target)));
  const names = [t('ui.you'), t('ui.west'), t('ui.north'), t('ui.east')];
  const won = s.scores[0] > s.scores[1];
  useResult('spades', s.phase === 'over', () => ({ won, score: Math.max(0, s.scores[0]) }));

  const restart = (target = prefs.target) => {
    sfx.card();
    setS(newSpades(target));
  };
  const auto = s.phase === 'trickEnd' || ((s.phase === 'play' || s.phase === 'bid') && s.turn !== 0);
  useDelayed(auto, s.phase === 'trickEnd' ? 1000 : 550, s, () => {
    sfx.card();
    if (s.phase === 'trickEnd') setS(collectSpades(s));
    else if (s.phase === 'bid') setS(placeBid(s, chooseBid(s.hands[s.turn])));
    else setS(playSpades(s, chooseSpades(s)));
  });
  const myTurn = s.phase === 'play' && s.turn === 0;
  const bidding = s.phase === 'bid' && s.turn === 0;
  const legal = myTurn ? legalSpades(s) : [];
  const suggestion = bidding ? chooseBid(s.hands[0]) : -1;
  const sides = [`${names[0]} + ${names[2]}`, `${names[1]} + ${names[3]}`];

  useSave('spades', s.phase !== 'over' && (s.phase !== 'bid' || s.bids.some((b) => b !== null) || s.scores.some((x) => x !== 0)), { s });
  return (
    <GameShell
      title="Spades"
      accent="#334155"
      iconUrl="./icon.svg"
      pills={[
        { label: 'You', value: s.scores[0] },
        { label: 'AI', value: s.scores[1] },
        { label: 'Bags', value: `${s.bags[0]} / ${s.bags[1]}` },
        winsPill('spades'),
      ]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.pointLimit')}
          value={prefs.target}
          options={[
            [250, '250'],
            [500, '500'],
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
        <TrickTable
          seats={names.map((name, i) => ({ name, info: s.bids[i] === null ? '–' : `${s.won[i]} / ${s.bids[i]}` }))}
          trick={s.trick}
          leader={s.leader}
          turn={s.phase === 'play' || s.phase === 'bid' ? s.turn : -1}
        />
        <Status>
          {bidding ? t('ui.yourBid') : myTurn ? t('ui.yourTurn') : s.phase !== 'trickEnd' && s.turn > 0 && t('ui.turnOf', { player: names[s.turn] })}
        </Status>
        {bidding && (
          <div className="k-row sp-bids">
            {range(14).map((n) => (
              <Btn
                key={n}
                primary={n === suggestion}
                onClick={() => {
                  sfx.tap();
                  setS(placeBid(s, n));
                }}
              >
                {n}
              </Btn>
            ))}
          </div>
        )}
        <div className="pc-hand" style={handStyle(s.hands[0].length)}>
          {s.hands[0].map((c) => (
            <CardView
              key={c}
              card={c}
              onClick={() => {
                sfx.card();
                setS(playSpades(s, c));
              }}
              disabled={!legal.includes(c)}
              dim={myTurn && !legal.includes(c)}
            />
          ))}
        </div>
        {(s.phase === 'handEnd' || s.phase === 'over') && (
          <Banner
            title={s.phase === 'over' ? (won ? t('ui.youWin') : t('ui.youLost')) : t('ui.score')}
            sub={`${sides[0]}: ${s.scores[0]} · ${sides[1]}: ${s.scores[1]}`}
          >
            <Btn
              primary
              onClick={() => {
                if (s.phase === 'over') restart();
                else {
                  sfx.card();
                  setS(nextSpadesHand(s));
                }
              }}
            >
              {s.phase === 'over' ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
