import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, HandRows } from '../../shared/PlayingCard';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import {
  canastaAI, chooseDiscard, chooseMeld, chooseTake, discardCanasta, drawCanasta, face, isCanasta, isPure, isWild, mayDiscard, mayMeld, mayTake,
  meldCanasta, minimumFor, newCanasta, nextCanasta, takePile, type CanastaState, type Meld, type Tile,
} from './engine';

const naturalsFirst = (m: Meld) => [...m.cards].sort((a, b) => +isWild(a) - +isWild(b));

export function AppCanasta() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('canasta', { target: 0 });
  const saved = useSaved('canasta');
  const [s, setS] = useState(() => saved.get('s', () => newCanasta(prefs.target)));
  const [sel, setSel] = useState<readonly Tile[]>([]);
  const [hint, setHint] = useState<'take' | 'draw' | 'meld' | 'discard' | null>(null);
  const names = [t('ui.you'), t('ui.west'), t('ui.north'), t('ui.east')];
  const over = s.phase === 'over';
  const ended = over || s.phase === 'handEnd';
  const won = s.scores[0] > s.scores[1];
  useResult('canasta', over, () => ({ won, score: Math.max(0, s.scores[0]) }));

  const act = (next: CanastaState) => {
    sfx.card();
    setS(next);
    setSel([]);
    setHint(null);
  };
  const restart = (target = prefs.target) => act(newCanasta(target));
  const mine = !ended && s.turn === 0;
  useDelayed(!ended && !mine, 800, s, () => act(canastaAI(s)));
  const hand = s.hands[0];
  const picked = sel.filter((c) => hand.includes(c));
  const drawing = mine && s.phase === 'draw';
  const playing = mine && s.phase === 'play';
  const top = s.pile[s.pile.length - 1];
  const suggest = () => {
    sfx.tap();
    const cards = drawing ? chooseTake(s) : chooseMeld(s);
    setHint(drawing ? (cards ? 'take' : 'draw') : cards ? 'meld' : 'discard');
    setSel(cards ?? (drawing ? [] : [chooseDiscard(s)]));
  };
  const labels = t('ui.canasta.points').split('\n');
  const team = (k: number) => t(k ? 'ui.canasta.them' : 'ui.canasta.us');
  const fresh = s.scores.every((x) => x === 0) && s.stock.length + s.reds.flat().length > 59;

  useSave('canasta', !over && !fresh, { s });
  return (
    <GameShell
      title="Canasta"
      accent="#0f766e"
      iconUrl="./icon.svg"
      pills={[{ label: 'Score', value: s.scores.join(' : ') }, { label: 'Stock', value: s.stock.length }, winsPill('canasta')]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.pointLimit')}
          value={prefs.target}
          options={[
            [0, t('ui.canasta.oneDeal')],
            [2500, '2500'],
            [5000, '5000'],
          ]}
          onChange={(target) => {
            setPrefs({ target });
            restart(target);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel cn">
        <div className="cn-seats">
          {[1, 2, 3].map((p) => (
            <div key={p} className={`${!ended && s.turn === p ? 'on' : ''}${p === 2 ? ' mate' : ''}`}>
              {names[p]} · <b>{s.hands[p].length}</b>
              {s.took[p] > 0 && <small>{t('ui.canasta.took', { count: s.took[p] })}</small>}
            </div>
          ))}
        </div>
        {[1, 0].map((k) => (
          <div key={k} className={`cn-melds${k ? '' : ' us'}`}>
            <span>
              {team(k)}
              {s.reds[k].length > 0 && <em>{`3♥ ×${s.reds[k].length}`}</em>}
            </span>
            {s.melds[k].map((m) => (
              <div key={m.rank} className={`cn-meld${isCanasta(m) ? (isPure(m) ? ' pure' : ' mixed') : ''}`}>
                {naturalsFirst(m).map((c) => (
                  <CardView key={c} card={face(c)} />
                ))}
                <b>{m.cards.length}</b>
              </div>
            ))}
          </div>
        ))}
        <div className="cn-piles">
          <div>
            <CardView card={0} back onClick={() => act(drawCanasta(s))} disabled={!drawing} glow={drawing} label={`${t('ui.stock')}: ${s.stock.length}`} />
            <b>{s.stock.length}</b>
          </div>
          <div>
            <CardView card={top === undefined ? undefined : face(top)} glow={drawing && mayTake(s, picked)} />
            <b>
              {s.pile.length}
              {s.frozen && ' ❄'}
            </b>
          </div>
        </div>
        <Status>
          {drawing
            ? t('ui.canasta.draw')
            : playing
              ? s.melds[0].length
                ? t('ui.canasta.play')
                : t('ui.canasta.first', { points: minimumFor(s.scores[0]) })
              : !ended && t('ui.turnOf', { player: names[s.turn] })}
        </Status>
        <div className="cn-hand">
          <HandRows
            cards={hand}
            draw={(c) => (
              <CardView
                key={c}
                card={face(c)}
                up={picked.includes(c)}
                className={mine && s.fresh.includes(c) ? 'cn-new' : ''}
                onClick={() => {
                  sfx.tap();
                  setHint(null);
                  setSel(picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c]);
                }}
              />
            )}
          />
        </div>
        <div style={{ marginTop: 12 }}>
          <Row>
            {drawing ? (
              <>
                <Btn primary={hint !== 'take'} onClick={() => act(drawCanasta(s))}>
                  {t('ui.drawCards')}
                </Btn>
                <Btn primary={hint === 'take'} disabled={!mayTake(s, picked)} onClick={() => act(takePile(s, picked))}>
                  {t('ui.canasta.take')} ({s.pile.length})
                </Btn>
              </>
            ) : (
              <>
                <Btn primary={hint !== 'discard'} disabled={!playing || !mayMeld(s, picked)} onClick={() => act(meldCanasta(s, picked))}>
                  {t('ui.canasta.meld')}
                </Btn>
                <Btn primary={hint === 'discard'} disabled={!playing || picked.length !== 1 || !mayDiscard(s)} onClick={() => act(discardCanasta(s, picked[0]))}>
                  {t('ui.discard')}
                </Btn>
              </>
            )}
            <Btn disabled={!mine} onClick={suggest}>
              {t('ui.hint')}
            </Btn>
            <Btn disabled={!picked.length} onClick={() => setSel([])}>
              {t('ui.clear')}
            </Btn>
          </Row>
        </div>
        {ended && s.detail && (
          <Banner title={over ? t(won ? 'ui.youWin' : 'ui.youLost') : s.scores.join(' : ')}>
            <table className="k-table cn-score">
              <tbody>
                <tr>
                  <th />
                  <th>{team(0)}</th>
                  <th>{team(1)}</th>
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
            <Btn primary onClick={() => (over ? restart() : act(nextCanasta(s)))}>
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
