import { useState } from 'react';
import { rankName, rankOf } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, handStyle } from '../../shared/PlayingCard';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import { ask, fishAI, fishWinner, newFish, targets, type FishState } from './engine';

export function AppGoFish() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('gofish', { players: 3, level: 2 });
  const saved = useSaved('gofish');
  const [s, setS] = useState(() => saved.get('s', () => newFish(prefs.players)));
  const [target, setTarget] = useState(1);
  const winner = s.over ? fishWinner(s) : -1;
  useResult('gofish', s.over, () => ({ won: winner === 0, score: s.books[0].length }));

  const act = (next: FishState) => {
    if (next.books.flat().length > s.books.flat().length) sfx.capture();
    else sfx.card();
    setS(next);
  };
  const restart = (players = prefs.players) => {
    sfx.card();
    setS(newFish(players));
  };
  const mine = !s.over && s.turn === 0;
  useDelayed(!s.over && !mine, 1700, s, () => {
    const { to, rank } = fishAI(s, prefs.level);
    act(ask(s, to, rank));
  });
  const open = mine ? targets(s) : [];
  const to = open.includes(target) ? target : (open[0] ?? 1);
  const name = (p: number) => (p === 0 ? t('ui.you') : `${t('ui.ai')} ${p}`);
  const hand = [...s.hands[0]].sort((a, b) => rankOf(a) - rankOf(b) || a - b);
  const books = (p: number) => (
    <div className="gf-books">
      {s.books[p].map((r) => (
        <span key={r}>{rankName(r)}</span>
      ))}
    </div>
  );
  const { last } = s;

  useSave('gofish', !s.over && last !== null, { s });
  return (
    <GameShell
      title="Go Fish"
      accent="#0369a1"
      iconUrl="./icon.svg"
      pills={[{ label: 'Books', value: s.books[0].length }, { label: 'Stock', value: s.stock.length }, winsPill('gofish')]}
      onRestart={() => restart()}
      settingsContent={
        <>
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
        </>
      }
      helpContent={null}
    >
      <div className="k-panel">
        <div className="gf-foes">
          {s.hands.slice(1).map((h, k) => {
            const p = k + 1;
            return (
              <button
                key={p}
                type="button"
                className={`gf-foe${mine && to === p ? ' picked' : ''}${!s.over && s.turn === p ? ' on' : ''}`}
                aria-pressed={mine && to === p}
                disabled={mine && !open.includes(p)}
                onClick={() => {
                  if (!mine) return;
                  sfx.tap();
                  setTarget(p);
                }}
              >
                {name(p)} · {h.length}
                <div className="gf-backs">
                  {h.slice(0, 10).map((c) => (
                    <span key={c} className="pc back" />
                  ))}
                </div>
                {books(p)}
              </button>
            );
          })}
        </div>
        <div className="gf-pond">
          {s.stock.length > 0 && <CardView card={0} back label={`${t('ui.stock')} (${s.stock.length})`} />}
          <div className="gf-say" aria-live="polite">
            {last && (
              <>
                {name(last.from)} → {name(last.to)}: {rankName(last.rank)}?
                <b>{last.got ? `+${last.got}` : `${t('ui.gofish.fish')}${last.lucky ? ` ${rankName(last.rank)}!` : ''}`}</b>
              </>
            )}
          </div>
        </div>
        <Status>{!s.over && (mine ? t('ui.gofish.choose', { player: name(to) }) : t('ui.turnOf', { player: name(s.turn) }))}</Status>
        <div className="pc-hand" style={handStyle(hand.length)}>
          {hand.map((c) => (
            <CardView key={c} card={c} disabled={!mine} onClick={() => act(ask(s, to, rankOf(c)))} />
          ))}
        </div>
        <div style={{ marginTop: 12 }}>{books(0)}</div>
        {s.over && (
          <Banner
            title={t(winner === 0 ? 'ui.youWin' : winner < 0 ? 'ui.draw' : 'ui.youLost')}
            sub={s.books.map((b, p) => `${name(p)}: ${b.length}`).join(' · ')}
          >
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
