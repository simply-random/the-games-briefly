import { useState } from 'react';
import { cardName, DIAMONDS, lowRank, suitOf, type Card } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView } from '../../shared/PlayingCard';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import { captures, newScopa, nextScopa, playScopa, scopaAI, SETTEBELLO, valueOf, type ScopaState } from './engine';

/** A card with its counting value on the picture cards. */
function ValueCard(props: { card: Card; onClick?: () => void; disabled?: boolean; up?: boolean; glow?: boolean; dim?: boolean }) {
  const { card } = props;
  return (
    <div className="sc-card">
      <CardView {...props} label={`${cardName(card)} (${valueOf(card)})`} />
      {lowRank(card) > 10 && <b>{valueOf(card)}</b>}
    </div>
  );
}

export function AppScopa() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('scopa', { level: 2, target: 11 });
  const saved = useSaved('scopa');
  const [s, setS] = useState(() => saved.get('s', () => newScopa(prefs.target)));
  const [sel, setSel] = useState<Card | null>(null);
  const over = s.phase === 'over';
  const ended = s.phase !== 'play';
  useResult('scopa', over, () => ({ won: s.scores[0] > s.scores[1], score: s.scores[0] }));

  const act = (next: ScopaState) => {
    if (next.last?.sweep && next.last !== s.last) sfx.capture();
    else sfx.card();
    setS(next);
    setSel(null);
  };
  const restart = (target = prefs.target) => act(newScopa(target));
  const mine = !ended && s.turn === 0;
  useDelayed(!ended && !mine, 1300, s, () => {
    const m = scopaAI(s, prefs.level);
    act(playScopa(s, m.card, m.won));
  });
  const ways = sel === null ? [] : captures(s.table, sel);
  const tap = (c: Card) => {
    const options = captures(s.table, c);
    if (options.length < 2) return act(playScopa(s, c, options[0] ?? []));
    sfx.tap();
    setSel(sel === c ? null : c);
  };
  const who = (p: number) => t(p ? 'ui.ai' : 'ui.you');
  const labels = t('ui.scopa.points').split('\n');
  const info = (p: number) => {
    const coins = s.taken[p].filter((c) => suitOf(c) === DIAMONDS).length;
    return `${labels[0]} ${s.taken[p].length} · ${labels[1]} ${coins} · ${labels[4]} ${s.sweeps[p]}${s.taken[p].includes(SETTEBELLO) ? ' · 7♦' : ''}`;
  };

  useSave('scopa', !over && (s.last !== null || s.scores.some((x) => x > 0)), { s });
  return (
    <GameShell
      title="Scopa"
      accent="#15803d"
      iconUrl="./icon.svg"
      pills={[{ label: 'You', value: s.scores[0] }, { label: 'AI', value: s.scores[1] }, { label: 'Target', value: s.target }, winsPill('scopa')]}
      onRestart={() => restart()}
      settingsContent={
        <>
          <Seg
            label={t('ui.difficulty')}
            value={prefs.level}
            options={[
              [1, t('ui.easy')],
              [2, t('ui.medium')],
              [3, t('ui.hard')],
            ]}
            onChange={(level) => {
              setPrefs({ level });
              restart();
            }}
          />
          <Seg
            label={t('ui.pointLimit')}
            value={prefs.target}
            options={[
              [5, '5'],
              [11, '11'],
              [21, '21'],
            ]}
            onChange={(target) => {
              setPrefs({ target });
              restart(target);
            }}
          />
        </>
      }
      helpContent={null}
    >
      <div className="k-panel sc">
        <div className="sc-side">
          <strong>{who(1)}</strong>
          <div className="sc-backs">
            {s.hands[1].map((c) => (
              <CardView key={c} card={c} back label="" />
            ))}
          </div>
          <small>{info(1)}</small>
        </div>
        <div className="sc-last">
          {s.last && (
            <>
              {who(s.last.p)}: <ValueCard card={s.last.card} />
              {s.last.won.length > 0 && <span>→</span>}
              {s.last.won.map((c) => (
                <ValueCard key={c} card={c} />
              ))}
              {s.last.sweep && <em>{t('ui.scopa.sweep')}</em>}
            </>
          )}
        </div>
        <div className="sc-table">
          {s.table.map((c) => (
            <ValueCard key={c} card={c} glow={ways.some((w) => w.includes(c))} />
          ))}
          <span className="sc-stock">{s.deck.length}</span>
        </div>
        <Status>{mine ? t(sel === null ? 'ui.yourTurn' : 'ui.scopa.choose') : !ended && t('ui.aiThinking')}</Status>
        {sel !== null && (
          <Row>
            {ways.map((w, i) => (
              <Btn key={i} primary onClick={() => act(playScopa(s, sel, w))}>
                {w.map((c) => cardName(c)).join(' + ')}
              </Btn>
            ))}
          </Row>
        )}
        <div className="sc-hand">
          {s.hands[0].map((c) => (
            <ValueCard key={c} card={c} up={sel === c} disabled={!mine} onClick={() => tap(c)} />
          ))}
        </div>
        <div className="sc-side">
          <small>{info(0)}</small>
        </div>
        {ended && s.detail && (
          <Banner title={over ? t(s.scores[0] > s.scores[1] ? 'ui.youWin' : 'ui.youLost') : `${s.scores[0]} : ${s.scores[1]}`}>
            <table className="k-table sc-score">
              <tbody>
                <tr>
                  <th />
                  <th>{who(0)}</th>
                  <th>{who(1)}</th>
                </tr>
                {labels.map((name, i) => (
                  <tr key={name}>
                    <th>{name}</th>
                    <td>{s.detail![0][i]}</td>
                    <td>{s.detail![1][i]}</td>
                  </tr>
                ))}
                <tr className="on">
                  <th>{t('ui.score')}</th>
                  <td>{s.scores[0]}</td>
                  <td>{s.scores[1]}</td>
                </tr>
              </tbody>
            </table>
            <Btn primary onClick={() => (over ? restart() : act(nextScopa(s)))}>
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
