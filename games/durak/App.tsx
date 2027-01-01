import { useState } from 'react';
import { SUITS } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, handStyle } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { durakAI, finishAttack, legalDurak, newDurak, playDurak, sortDurak, takeDurak, type DurakState } from './engine';

export function AppDurak() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('durak', { players: 2 });
  const saved = useSaved('durak');
  const [s, setS] = useState(() => saved.get('s', () => newDurak(prefs.players)));
  const over = s.result >= 0;
  useResult('durak', over, () => ({ won: s.result === 0 }));
  const act = (next: DurakState) => {
    sfx.card();
    setS(next);
  };
  const restart = (players = prefs.players) => act(newDurak(players));
  const mine = !over && s.turn === 0;
  useDelayed(!over && !mine, 850, s, () => act(durakAI(s)));
  const legal = mine ? legalDurak(s) : [];
  const defending = s.defender === 0;
  const name = (p: number) => (p === 0 ? t('ui.you') : `${t('ui.ai')} ${p}`);
  const hand = sortDurak(s.hands[0], s.trump);

  useSave('durak', !over && (s.table.length > 0 || s.discarded.length > 0 || s.stock.length < 36 - prefs.players * 6), { s });
  return (
    <GameShell
      title="Durak"
      accent="#4d7c0f"
      iconUrl="./icon.svg"
      pills={[{ label: 'Hand', value: s.hands[0].length }, { label: 'Stock', value: s.stock.length }, { label: 'Trump', value: SUITS[s.trump] }, winsPill('durak')]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.opponents')}
          value={prefs.players}
          options={[
            [2, '1'],
            [3, '2'],
            [4, '3'],
          ]}
          onChange={(players) => {
            setPrefs({ players });
            restart(players);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel">
        <div className="du-foes">
          {s.hands.slice(1).map((h, i) => (
            <div key={i} className={`du-foe${s.turn === i + 1 && !over ? ' on' : ''}`}>
              {name(i + 1)} {!over && s.defender === i + 1 && <span aria-label={t('ui.defenders')}>🛡</span>}
              <div className="du-backs">
                {h.slice(0, 12).map((c) => (
                  <CardView key={c} card={c} back label="" />
                ))}
              </div>
              {h.length}
            </div>
          ))}
        </div>
        <div className="du-mid">
          <div className={`du-stock${s.stock.length > 1 ? ' more' : ''}`}>
            {s.stock.length ? <CardView card={s.trumpCard} /> : <span className="du-suit">{SUITS[s.trump]}</span>}
            {s.stock.length > 1 && <CardView card={0} back label={`${t('ui.stock')} (${s.stock.length})`} />}
          </div>
          <div className="du-table">
            {s.table.map(({ a, d }) => (
              <div key={a} className="du-pair">
                <CardView card={a} />
                {d !== null && <CardView card={d} />}
              </div>
            ))}
          </div>
        </div>
        <Status>
          {!over &&
            (!mine
              ? t('ui.turnOf', { player: name(s.turn) })
              : defending
                ? t('ui.durak.defend')
                : s.table.length
                  ? t('ui.durak.add')
                  : t('ui.durak.attack'))}
        </Status>
        <div className="pc-hand" style={handStyle(hand.length)}>
          {hand.map((c) => (
            <CardView
              key={c}
              card={c}
              onClick={() => act(playDurak(s, c))}
              disabled={!legal.includes(c)}
              dim={mine && !legal.includes(c)}
            />
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          <Row>
            {defending ? (
              <Btn disabled={!mine} onClick={() => act(takeDurak(s))}>
                {t('ui.durak.take')}
              </Btn>
            ) : (
              <Btn disabled={!mine || !s.table.length} onClick={() => act(finishAttack(s))}>
                {t('ui.durak.done')}
              </Btn>
            )}
          </Row>
        </div>
        {over && (
          <Banner title={t((['ui.youWin', 'ui.youLost', 'ui.draw'] as const)[s.result])}>
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
