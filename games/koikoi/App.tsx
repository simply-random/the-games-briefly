import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import {
  drawKoi, goOnKoi, kindOf, koiAI, matches, matchKoi, monthOf, newKoi, nextKoi, playKoi, settleKoi, stopKoi, yakuOf, type Flower, type KoiState,
} from './engine';
import { FlowerCard } from './FlowerCard';

/** Captured cards side by side, sorted by kind. */
function Taken({ cards, fresh }: { cards: readonly Flower[]; fresh: readonly Flower[] }) {
  return (
    <div className="kk-taken">
      {(['bright', 'animal', 'ribbon', 'plain'] as const).map((kind) => {
        const own = cards.filter((c) => kindOf(c) === kind);
        return own.length ? (
          <div key={kind}>
            {own.map((c) => (
              <FlowerCard key={c} card={c} glow={fresh.includes(c)} />
            ))}
            <b>{own.length}</b>
          </div>
        ) : null;
      })}
    </div>
  );
}

export function AppKoiKoi() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('koikoi', { level: 2, rounds: 3 });
  const saved = useSaved('koikoi');
  const [s, setS] = useState(() => saved.get('s', () => newKoi(prefs.rounds)));
  const over = s.phase === 'over';
  const ended = over || s.phase === 'roundEnd';
  const draw = s.scores[0] === s.scores[1];
  useResult('koikoi', over, () => ({ won: s.scores[0] > s.scores[1], score: s.scores[0] }));

  const act = (next: KoiState) => {
    sfx.card();
    setS(next);
  };
  const restart = (rounds = prefs.rounds) => act(newKoi(rounds));
  const mine = s.turn === 0 && !ended;
  const same = s.card === null ? [] : matches(s, s.card);
  const choosing = mine && (s.phase === 'match' || (s.phase === 'drawn' && same.length === 2));
  const auto = !ended && (!mine || s.phase === 'draw' || (s.phase === 'drawn' && !choosing));
  useDelayed(auto, s.phase === 'draw' ? 500 : 950, s, () => act(mine ? (s.phase === 'draw' ? drawKoi(s) : settleKoi(s)) : koiAI(s, prefs.level)));

  const names = t('ui.koikoi.yaku').split('\n');
  const sets = (cards: readonly Flower[]) =>
    yakuOf(cards)
      .map(([k, n]) => `${names[k]} ${n}`)
      .join(' · ');
  const total = (cards: readonly Flower[]) => yakuOf(cards).reduce((a, [, n]) => a + n, 0);
  const playing = mine && s.phase === 'play';
  const r = s.result;
  const who = (p: number) => t(p ? 'ui.ai' : 'ui.you');

  useSave('koikoi', !over && (s.round > 1 || s.taken.some((x) => x.length > 0) || s.table.length !== 8), { s });
  return (
    <GameShell
      title="Koi-Koi"
      accent="#be123c"
      iconUrl="./icon.svg"
      pills={[
        { label: 'You', value: s.scores[0] },
        { label: 'AI', value: s.scores[1] },
        { label: 'Round', value: `${s.round}/${s.rounds}` },
        winsPill('koikoi'),
      ]}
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
            label={t('ui.rounds')}
            value={prefs.rounds}
            options={[
              [3, '3'],
              [6, '6'],
              [12, '12'],
            ]}
            onChange={(rounds) => {
              setPrefs({ rounds });
              restart(rounds);
            }}
          />
        </>
      }
      helpContent={null}
    >
      <div className="k-panel kk">
        <div className={`kk-side${!mine && !ended ? ' on' : ''}`}>
          <strong>
            {who(1)} · {s.hands[1].length}
            {s.koi[1] > 0 && <em>{t('ui.koikoi.goOn')}</em>}
          </strong>
          <Taken cards={s.taken[1]} fresh={s.fresh} />
          <small>{sets(s.taken[1])}</small>
        </div>
        <div className="kk-table">
          <div className="kk-deck">
            <FlowerCard back label={`${t('ui.stock')}: ${s.deck.length}`} />
            <b>{s.deck.length}</b>
          </div>
          {s.card !== null && (
            <div className="kk-drawn">
              <FlowerCard card={s.card} glow />
            </div>
          )}
          <div className="kk-cards">
            {[...s.table].sort((a, b) => a - b).map((c) => {
              const open = choosing && same.includes(c);
              return (
                <FlowerCard
                  key={c}
                  card={c}
                  glow={open || s.fresh.includes(c)}
                  dim={choosing && !open}
                  onClick={open ? () => act(s.phase === 'match' ? matchKoi(s, c) : settleKoi(s, c)) : undefined}
                />
              );
            })}
          </div>
        </div>
        <div className={`kk-side${mine ? ' on' : ''}`}>
          <strong>
            {who(0)}
            {s.koi[0] > 0 && <em>{t('ui.koikoi.goOn')}</em>}
          </strong>
          <Taken cards={s.taken[0]} fresh={s.fresh} />
          <small>{sets(s.taken[0])}</small>
        </div>
        <Status>
          {!ended &&
            (choosing
              ? t('ui.koikoi.choose')
              : playing
                ? t('ui.koikoi.play')
                : mine && s.phase === 'choice'
                  ? t('ui.koikoi.ask', { points: total(s.taken[0]) })
                  : !mine && t('ui.aiThinking'))}
        </Status>
        {mine && s.phase === 'choice' && (
          <Row>
            <Btn primary onClick={() => act(stopKoi(s))}>
              {t('ui.koikoi.stop')}
            </Btn>
            <Btn onClick={() => act(goOnKoi(s))}>{t('ui.koikoi.goOn')}</Btn>
          </Row>
        )}
        <div className="kk-hand">
          {s.hands[0].map((c) => (
            <FlowerCard
              key={c}
              card={c}
              onClick={() => act(playKoi(s, c))}
              disabled={!playing}
              up={playing && s.table.some((x) => monthOf(x) === monthOf(c))}
            />
          ))}
        </div>
        {ended && (
          <Banner
            title={over ? t(draw ? 'ui.draw' : s.scores[0] > s.scores[1] ? 'ui.youWin' : 'ui.youLost') : r ? `${who(r.winner)} +${r.points}` : t('ui.noWin')}
            sub={
              <>
                {r && (
                  <>
                    {over && `${who(r.winner)} +${r.points}: `}
                    {sets(s.taken[r.winner])}
                    {r.times > 1 && ` (×${r.times})`}
                    <br />
                  </>
                )}
                {s.scores.join(' : ')}
              </>
            }
          >
            <Btn primary onClick={() => (over ? restart() : act(nextKoi(s)))}>
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
