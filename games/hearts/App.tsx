import { useState } from 'react';
import type { Card } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, handStyle, TrickTable } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { chooseHearts, collectHearts, legalHearts, newHearts, nextHeartsHand, passCards, playHearts, pointsIn } from './engine';

export function AppHearts() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('hearts', { target: 50 });
  const saved = useSaved('hearts');
  const [s, setS] = useState(() => saved.get('s', () => newHearts(prefs.target)));
  const [picked, setPicked] = useState<Card[]>([]);
  const names = [t('ui.you'), t('ui.west'), t('ui.north'), t('ui.east')];
  const best = Math.min(...s.scores);
  const won = s.scores[0] === best;
  useResult('hearts', s.phase === 'over', () => ({ won, score: Math.max(0, 100 - s.scores[0]) }));

  const restart = (target = prefs.target) => {
    sfx.card();
    setS(newHearts(target));
    setPicked([]);
  };
  const myTurn = s.phase === 'play' && s.turn === 0;
  const auto = s.phase === 'trickEnd' || (s.phase === 'play' && s.turn !== 0);
  useDelayed(auto, s.phase === 'trickEnd' ? 1000 : 550, s, () => {
    sfx.card();
    setS(s.phase === 'trickEnd' ? collectHearts(s) : playHearts(s, chooseHearts(s)));
  });

  const legal = myTurn ? legalHearts(s) : [];
  const tap = (c: Card) => {
    if (s.phase === 'pass') {
      sfx.tap();
      setPicked(picked.includes(c) ? picked.filter((x) => x !== c) : picked.length < 3 ? [...picked, c] : picked);
    } else if (legal.includes(c)) {
      sfx.card();
      setS(playHearts(s, c));
    }
  };
  const receiver = names[s.passBy];

  useSave('hearts', s.phase !== 'over' && (s.phase !== 'pass' || s.handNo > 1 || s.scores.some((x) => x > 0)), { s });
  return (
    <GameShell
      title="Hearts"
      accent="#dc2626"
      iconUrl="./icon.svg"
      pills={[{ label: 'Score', value: s.scores[0] }, { label: 'Target', value: s.target }, winsPill('hearts')]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.pointLimit')}
          value={prefs.target}
          options={[
            [50, '50'],
            [100, '100'],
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
          seats={names.map((name, i) => ({ name, info: `${s.scores[i]} (+${pointsIn(s.taken[i])})` }))}
          trick={s.trick}
          leader={s.leader}
          turn={s.phase === 'play' ? s.turn : -1}
        />
        <Status>
          {s.phase === 'pass'
            ? t('ui.passThree', { player: receiver })
            : s.phase === 'play' && (myTurn ? t('ui.yourTurn') : t('ui.turnOf', { player: names[s.turn] }))}
        </Status>
        <div className="pc-hand" style={handStyle(s.hands[0].length)}>
          {s.hands[0].map((c) => (
            <CardView
              key={c}
              card={c}
              onClick={() => tap(c)}
              disabled={s.phase === 'pass' ? false : !legal.includes(c)}
              dim={myTurn && !legal.includes(c)}
              up={picked.includes(c)}
            />
          ))}
        </div>
        {s.phase === 'pass' && (
          <div className="k-row" style={{ marginTop: 10 }}>
            <Btn
              primary
              disabled={picked.length !== 3}
              onClick={() => {
                sfx.card();
                setS(passCards(s, picked));
                setPicked([]);
              }}
            >
              {t('ui.confirm')}
            </Btn>
          </div>
        )}
        {(s.phase === 'handEnd' || s.phase === 'over') && (
          <Banner
            title={s.phase === 'over' ? (won ? t('ui.youWin') : t('ui.youLost')) : t('ui.score')}
            sub={names.map((n, i) => `${n}: ${s.scores[i]}`).join(' · ')}
          >
            <Btn
              primary
              onClick={() => {
                if (s.phase === 'over') restart();
                else {
                  sfx.card();
                  setS(nextHeartsHand(s));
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
