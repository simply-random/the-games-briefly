import { useState } from 'react';
import { SUITS } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Status, useClock, useDelayed, useResult, winsPill } from '../../shared/kit';
import { CardView } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { formatTime } from '../../shared/stats';
import { range, sum } from '../../shared/util';
import { useSave, useSaved } from '../../shared/save';
import { autoMove, canMove, moveYukon, newYukon, yukonMoves, yukonWon, type YukonCard, type YukonMove } from './engine';

/** Distance of each card from the top of its column, in card widths; long columns are squeezed. */
function offsets(col: readonly YukonCard[]): { tops: number[]; height: number } {
  const full = sum(col.slice(0, -1).map((x) => (x.up ? 0.42 : 0.16)));
  const scale = Math.min(1, 4.4 / Math.max(full, 0.1));
  let y = 0;
  const tops = col.map((x) => {
    const top = y;
    y += (x.up ? 0.42 : 0.16) * scale;
    return top;
  });
  return { tops, height: (tops[tops.length - 1] ?? 0) + 1.4 };
}

export function AppYukon() {
  const t = useT();
  const saved = useSaved('yukon');
  const [history, setHistory] = useState(() => saved.get('history', () => [newYukon()]));
  const [deal, setDeal] = useState(0);
  const [sel, setSel] = useState<{ col: number; at: number } | null>(null);
  const [hint, setHint] = useState<YukonMove | null>(null);
  const [auto, setAuto] = useState(false);
  const s = history[history.length - 1];
  const won = yukonWon(s);
  const moves = won ? [] : yukonMoves(s);
  const ready = won ? null : autoMove(s);
  const sec = useClock(history.length > 1 && !won, deal, saved.get('sec', () => 0));
  useResult('yukon', won, () => ({ won: true, timeSec: sec, score: Math.max(100, 2000 - sec - s.moves * 2) }));

  const clear = () => {
    setSel(null);
    setHint(null);
  };
  const restart = () => {
    sfx.card();
    setHistory([newYukon()]);
    setDeal(deal + 1);
    setAuto(false);
    clear();
  };
  const play = (m: YukonMove): boolean => {
    const next = moveYukon(s, m);
    if (!next) return false;
    sfx.card();
    setHistory([...history, next]);
    clear();
    return true;
  };
  useDelayed(auto && ready !== null, 90, s, () => ready && play(ready));

  const tap = (col: number, at: number) => {
    if (sel && sel.col !== col && play({ ...sel, to: col })) return;
    const card = s.cols[col][at];
    if (!card?.up) {
      if (sel) sfx.error();
      return clear();
    }
    // A second tap puts a top card away.
    if (sel?.col === col && sel.at === at) {
      if (!play({ col, at, to: -1 })) clear();
      return;
    }
    sfx.tap();
    setHint(null);
    setSel({ col, at });
  };

  useSave('yukon', history.length > 1 && !won, { history, sec });
  return (
    <GameShell
      title="Yukon"
      accent="#b45309"
      iconUrl="./icon.svg"
      pills={[{ label: 'Time', value: formatTime(sec) }, { label: 'Moves', value: s.moves }, winsPill('yukon')]}
      controls={
        <Row>
          <Btn
            disabled={history.length < 2 || won || auto}
            onClick={() => {
              sfx.tap();
              setHistory(history.slice(0, -1));
              clear();
            }}
          >
            {t('ui.undo')}
          </Btn>
          <Btn
            disabled={!moves.length || auto}
            onClick={() => {
              sfx.tap();
              setSel(null);
              setHint(moves[0]);
            }}
          >
            {t('ui.hint')}
          </Btn>
          {ready && !auto && (
            <Btn primary onClick={() => setAuto(true)}>
              {t('ui.autoComplete')}
            </Btn>
          )}
        </Row>
      }
      onRestart={restart}
      helpContent={null}
    >
      <div className="k-panel yk">
        <div className="yk-home">
          {range(4).map((suit) => {
            const count = s.home[suit];
            const target = (sel && s.cols[sel.col][sel.at] && canMove(s, { ...sel, to: -1 }) && SUITS[suit]) || '';
            const mine = sel && Math.floor(s.cols[sel.col][sel.at].c / 13) === suit;
            return (
              <button
                key={suit}
                type="button"
                className={`yk-slot${suit % 2 ? ' red' : ''}`}
                aria-label={`${SUITS[suit]} ${count}`}
                onClick={() => sel && !play({ ...sel, to: -1 }) && sfx.error()}
              >
                {count ? (
                  <CardView card={suit * 13 + ((count + 11) % 13)} glow={Boolean(target && mine)} />
                ) : (
                  <span className={`pc slot${target && mine ? ' glow' : ''}`}>{SUITS[suit]}</span>
                )}
              </button>
            );
          })}
        </div>
        <div className="yk-cols">
          {s.cols.map((col, k) => {
            const { tops, height } = offsets(col);
            const open = sel ? sel.col !== k && canMove(s, { ...sel, to: k }) : hint?.to === k;
            return (
              <div key={k} className="yk-col" style={{ height: `calc(${Math.max(height, 1.4)} * var(--cw))` }}>
                {!col.length && (
                  <button type="button" className={`pc slot${open ? ' glow' : ''}`} aria-label={`${k + 1}`} onClick={() => tap(k, 0)}>
                    K
                  </button>
                )}
                {col.map(({ c, up }, i) => (
                  <CardView
                    key={c}
                    card={c}
                    back={!up}
                    label={up ? undefined : ''}
                    disabled={!up && i < col.length - 1 && !sel}
                    onClick={() => tap(k, i)}
                    glow={(open && i === col.length - 1) || (sel?.col === k && i >= sel.at) || (hint?.col === k && i >= hint.at)}
                    style={{ top: `calc(${tops[i]} * var(--cw))` }}
                  />
                ))}
              </div>
            );
          })}
        </div>
        {won && (
          <Banner title={t('ui.youWin')} sub={t('ui.solvedIn', { time: formatTime(sec) })}>
            <Btn primary onClick={restart}>
              {t('ui.newDeal')}
            </Btn>
          </Banner>
        )}
      </div>
      <Status>{!won && !moves.length && t('ui.noMovesLeft')}</Status>
    </GameShell>
  );
}
