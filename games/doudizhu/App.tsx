import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Status, useDelayed, useResult, winsPill } from '../../shared/kit';
import { CardView } from '../../shared/PlayingCard';
import { useSave, useSaved } from '../../shared/save';
import { ShedHand, ShedTable } from '../../shared/shed';
import { sfx } from '../../shared/sound';
import { bidDou, chooseDou, chooseDouBid, mayPlay, newDou, passDou, playDou, type DouState } from './engine';

export function AppDouDizhu() {
  const t = useT();
  const saved = useSaved('doudizhu');
  const [s, setS] = useState(() => saved.get('s', () => newDou()));
  const names = [t('ui.you'), t('ui.east'), t('ui.west')];
  const over = s.phase === 'over';
  const won = s.gained[0] > 0;
  useResult('doudizhu', over, () => ({ won, score: Math.max(0, s.gained[0]) }));

  const act = (next: DouState) => {
    sfx.card();
    setS(next);
  };
  const mine = !over && s.turn === 0;
  useDelayed(!over && !mine, s.phase === 'bid' ? 800 : 1000, s, () => {
    if (s.phase === 'bid') return act(bidDou(s, chooseDouBid(s)));
    const cards = chooseDou(s);
    act(cards ? playDou(s, cards) : passDou(s));
  });
  const bidding = s.phase === 'bid';
  const highest = Math.max(...s.bids.map((b) => b ?? 0));
  const info = (p: number) =>
    bidding ? (s.bids[p] === null ? '…' : s.bids[p] || t('ui.pass')) : t(p === s.landlord ? 'ui.doudizhu.landlord' : 'ui.doudizhu.farmer');

  useSave('doudizhu', !over && (!bidding || s.bids.some((b) => b !== null) || s.scores.some((x) => x !== 0)), { s });
  return (
    <GameShell
      title="Dou Dizhu"
      accent="#c2410c"
      iconUrl="./icon.svg"
      pills={[{ label: 'Score', value: s.scores[0] }, { label: 'Bet', value: s.stake || '–' }, winsPill('doudizhu')]}
      onRestart={() => act(newDou())}
      helpContent={null}
    >
      <div className="k-panel">
        <div className="dd-kitty">
          <span>{t('ui.doudizhu.kitty')}</span>
          {s.kitty.map((c) => (
            <CardView key={c} card={c} back={bidding} />
          ))}
        </div>
        {/* Play passes to the right, so the next player sits on that side. */}
        <ShedTable
          seats={[0, 2, 1].map((p) => ({
            name: names[p], count: s.hands[p].length, info: info(p), play: s.plays[p], on: !over && s.turn === p, best: !!s.table && s.by === p,
          }))}
        />
        <Status>
          {bidding && mine
            ? t('ui.doudizhu.bid')
            : mine
              ? `${info(0)} · ${t(s.table ? 'ui.yourTurn' : 'ui.freeLead')}`
              : !over && t('ui.turnOf', { player: names[s.turn] })}
        </Status>
        {bidding && mine && (
          <Row>
            {[1, 2, 3].map((n) => (
              <Btn key={n} primary disabled={n <= highest} onClick={() => act(bidDou(s, n))}>
                {n}
              </Btn>
            ))}
            <Btn onClick={() => act(bidDou(s, 0))}>{t('ui.pass')}</Btn>
          </Row>
        )}
        <ShedHand
          hand={s.hands[0]}
          active={mine && !bidding}
          canPass={!!s.table}
          check={(cards) => mayPlay(s, cards)}
          hint={() => chooseDou(s)}
          onPlay={(cards) => act(playDou(s, cards))}
          onPass={() => act(passDou(s))}
        />
        {over && (
          <Banner
            title={t(won ? 'ui.youWin' : 'ui.youLost')}
            sub={names.map((name, p) => `${name}: ${s.gained[p] > 0 ? '+' : ''}${s.gained[p]}`).join(' · ')}
          >
            <Btn primary onClick={() => act(newDou(s.scores))}>
              {t('ui.newDeal')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
