import { useState } from 'react';
import type { Card } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, handStyle } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { choosePeg, discardToCrib, finishShow, newCrib, pegCount, pegOptions, pegPlay, scoreHand } from './engine';
import { TUTORIAL } from './tutorial';

export function AppCribbage() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('cribbage', { target: 121 });
  const saved = useSaved('cribbage');
  const [s, setS] = useState(() => saved.get('s', () => newCrib(prefs.target)));
  const [picked, setPicked] = useState<Card[]>([]);
  const over = s.phase === 'over';
  const won = s.scores[0] > s.scores[1];
  useResult('cribbage', over, () => ({ won, score: s.scores[0] }));
  useDelayed(s.phase === 'peg' && s.turn === 1, 900, s, () => {
    sfx.card();
    setS(pegPlay(s, choosePeg(s)));
  });
  const restart = (target = prefs.target) => {
    sfx.card();
    setS(newCrib(target));
    setPicked([]);
  };
  const act = (next: typeof s) => {
    sfx.card();
    setS(next);
    setPicked([]);
  };
  const names = [t('ui.you'), t('ui.ai')];
  const mine = s.phase === 'peg' && s.turn === 0;
  const options = mine ? pegOptions(s, 0) : [];
  const cut = s.phase !== 'discard';
  const other = 1 - s.dealer;

  useSave('cribbage', !over && (s.phase !== 'discard' || s.scores.some((x) => x > 0)), { s });
  return (
    <GameShell
      title="Cribbage"
      accent="#a16207"
      iconUrl="./icon.svg"
      pills={[
        { label: 'You', value: s.scores[0] },
        { label: 'AI', value: s.scores[1] },
        { label: 'Crib', value: names[s.dealer] },
        winsPill('cribbage'),
      ]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.pointLimit')}
          value={prefs.target}
          options={[
            [61, '61'],
            [121, '121'],
          ]}
          onChange={(target) => {
            setPrefs({ target });
            restart(target);
          }}
        />
      }
      helpContent={null}
      tutorial={TUTORIAL}
    >
      <div className="k-panel">
        <div className="cr-track">
          {[0, 1].map((p) => (
            <div key={p} className={`cr-lane p${p}`} role="img" aria-label={`${names[p]}: ${s.scores[p]} / ${s.target}`}>
              <span style={{ width: `${(s.scores[p] / s.target) * 100}%` }} />
            </div>
          ))}
        </div>
        {s.phase === 'show' ? (
          <div className="cr-show">
            <Counted title={names[other]} hand={s.hands[other]} starter={s.starter} />
            <Counted title={names[s.dealer]} hand={s.hands[s.dealer]} starter={s.starter} />
            <Counted title={`${t('ui.crib')} (${names[s.dealer]})`} hand={s.crib} starter={s.starter} crib />
            <Btn primary onClick={() => act(finishShow(s))}>
              {t('ui.continue')}
            </Btn>
          </div>
        ) : (
          <>
            <div className="pc-hand cr-ai">
              {s.left[1].map((c) => (
                <CardView key={c} card={c} back label="" />
              ))}
            </div>
            <div className="cr-mid">
              <CardView card={s.starter} back={!cut} label={cut ? undefined : ''} />
              <div className="cr-pile">
                {s.pile.map((c) => (
                  <CardView key={c} card={c} />
                ))}
              </div>
              {cut && <strong className="cr-count">{pegCount(s)}</strong>}
            </div>
            <Status>
              {s.phase === 'discard' ? t('ui.cribDiscard') : mine ? t('ui.yourTurn') : s.phase === 'peg' && t('ui.aiThinking')}
              {s.note && ` · ${names[s.note.player]} +${s.note.points}`}
            </Status>
            <div className="pc-hand" style={handStyle(6)}>
              {s.left[0].map((c) => (
                <CardView
                  key={c}
                  card={c}
                  up={picked.includes(c)}
                  disabled={s.phase === 'peg' && !options.includes(c)}
                  dim={mine && !options.includes(c)}
                  onClick={() => {
                    if (s.phase === 'peg') act(pegPlay(s, c));
                    else {
                      sfx.tap();
                      setPicked(picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c].slice(-2));
                    }
                  }}
                />
              ))}
            </div>
            {s.phase === 'discard' && (
              <div className="k-row" style={{ marginTop: 10 }}>
                <Btn primary disabled={picked.length !== 2} onClick={() => act(discardToCrib(s, picked))}>
                  {t('ui.confirm')}
                </Btn>
              </div>
            )}
          </>
        )}
        {over && (
          <Banner title={won ? t('ui.youWin') : t('ui.youLost')} sub={`${s.scores[0]} – ${s.scores[1]}`}>
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}

function Counted({ title, hand, starter, crib }: { title: string; hand: Card[]; starter: Card; crib?: boolean }) {
  const t = useT();
  const score = scoreHand(hand, starter, crib);
  const parts = (['fifteens', 'pairs', 'runs', 'flush', 'nobs'] as const).filter((k) => score[k] > 0);
  return (
    <section>
      <strong>
        {title}: +{score.total}
      </strong>
      <div className="cr-cards">
        {hand.map((c) => (
          <CardView key={c} card={c} />
        ))}
        <CardView card={starter} glow />
      </div>
      <small>{parts.map((k) => `${t(`ui.crib.${k}`)} ${score[k]}`).join(' · ') || '–'}</small>
    </section>
  );
}
