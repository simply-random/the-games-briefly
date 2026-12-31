import { useState } from 'react';
import { lowRank, suitOf, type Card } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Btn, Row, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, handStyle } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { arrange, discardGin, drawGin, ginAI, newGin, nextGinHand, type Arrangement } from './engine';

export function AppGinRummy() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('ginrummy', { target: 100, sort: 'melds' as 'melds' | 'suit' });
  const saved = useSaved('ginrummy');
  const [s, setS] = useState(() => saved.get('s', () => newGin(prefs.target)));
  const [sel, setSel] = useState<Card | null>(null);
  const over = s.phase === 'over';
  const ended = over || s.phase === 'handEnd';
  useResult('ginrummy', over, () => ({ won: s.scores[0] > s.scores[1], score: s.scores[0] }));
  useDelayed(!ended && s.turn === 1, 750, s, () => {
    sfx.card();
    setS(ginAI(s));
  });

  const restart = (target = prefs.target) => {
    sfx.card();
    setS(newGin(target));
    setSel(null);
  };
  const act = (next: typeof s) => {
    sfx.card();
    setS(next);
    setSel(null);
  };
  const mine = arrange(s.hands[0]);
  const hand =
    prefs.sort === 'melds'
      ? [...mine.melds.flat(), ...mine.loose]
      : [...s.hands[0]].sort((a, b) => suitOf(a) - suitOf(b) || lowRank(a) - lowRank(b));
  const melded = new Set(mine.melds.flat());
  const drawing = !ended && s.turn === 0 && s.phase === 'draw';
  const discarding = !ended && s.turn === 0 && s.phase === 'discard';
  const after = sel === null ? null : arrange(s.hands[0].filter((c) => c !== sel)).deadwood;
  const top = s.discard[s.discard.length - 1];
  const r = s.result;

  useSave('ginrummy', !over && (s.phase !== 'draw' || s.turn !== 0 || s.discard.length !== 1 || s.scores.some((x) => x > 0)), { s });
  return (
    <GameShell
      title="Gin Rummy"
      accent="#0d9488"
      iconUrl="./icon.svg"
      pills={[
        { label: 'You', value: s.scores[0] },
        { label: 'AI', value: s.scores[1] },
        { label: 'Deadwood', value: mine.deadwood },
        winsPill('ginrummy'),
      ]}
      controls={
        <Btn onClick={() => setPrefs({ sort: prefs.sort === 'melds' ? 'suit' : 'melds' })}>{t('ui.sort')}</Btn>
      }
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
        {!ended && (
          <>
            <div className="pc-hand gr-ai">
              {s.hands[1].map((c) => (
                <CardView key={c} card={c} back label="" />
              ))}
            </div>
            <div className="gr-piles">
              <CardView
                card={s.stock[0]}
                back
                onClick={() => act(drawGin(s, 'stock'))}
                disabled={!drawing}
                glow={drawing}
                label={`${t('ui.stock')} (${s.stock.length})`}
              />
              <CardView card={top} onClick={() => act(drawGin(s, 'discard'))} disabled={!drawing || top === undefined} glow={drawing && top !== undefined} />
            </div>
          </>
        )}
        {ended && r && (
          <div className="gr-show">
            <h2>
              {r.kind === 'draw'
                ? t('ui.draw')
                : `${t(r.kind === 'gin' ? 'ui.gin' : r.kind === 'undercut' ? 'ui.undercut' : 'ui.knock')} · ${r.winner === 0 ? t('ui.you') : t('ui.ai')} +${r.points}`}
            </h2>
            <Shown title={t('ui.ai')} hand={r.hands[1]} />
            <Shown title={t('ui.you')} hand={r.hands[0]} />
            <Row>
              {over && <strong>{s.scores[0] > s.scores[1] ? t('ui.youWin') : t('ui.youLost')}</strong>}
              <Btn primary onClick={() => (over ? restart() : act(nextGinHand(s)))}>
                {over ? t('ui.playAgain') : t('ui.nextRound')}
              </Btn>
            </Row>
          </div>
        )}
        {!ended && (
          <>
            <Status>{drawing ? t('ui.drawCard') : discarding ? t('ui.chooseDiscard') : t('ui.aiThinking')}</Status>
            <div className="pc-hand" style={handStyle(hand.length)}>
              {hand.map((c) => (
                <CardView
                  key={c}
                  card={c}
                  onClick={() => {
                    sfx.tap();
                    setSel(sel === c ? null : c);
                  }}
                  disabled={!discarding || c === s.taken}
                  up={sel === c}
                  className={melded.has(c) ? 'gr-meld' : ''}
                />
              ))}
            </div>
            <div className="k-row" style={{ marginTop: 10 }}>
              <Btn primary disabled={sel === null} onClick={() => sel !== null && act(discardGin(s, sel))}>
                {t('ui.discard')}
              </Btn>
              <Btn disabled={after === null || after > 10} onClick={() => sel !== null && act(discardGin(s, sel, true))}>
                {after === 0 ? t('ui.gin') : t('ui.knock')}
                {after !== null && after > 0 && ` (${after})`}
              </Btn>
            </div>
          </>
        )}
      </div>
    </GameShell>
  );
}

function Shown({ title, hand }: { title: string; hand: Arrangement }) {
  return (
    <section>
      <strong>
        {title} · {hand.deadwood}
      </strong>
      <div className="gr-groups">
        {[...hand.melds, hand.loose].map((group, i) => (
          <div key={i} className={`gr-group${i === hand.melds.length ? ' loose' : ''}`}>
            {group.map((c) => (
              <CardView key={c} card={c} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
