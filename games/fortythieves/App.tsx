import { useState } from 'react';
import { SUITS } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, useClock, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView } from '../../shared/PlayingCard';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import { formatTime } from '../../shared/stats';
import { range, sum } from '../../shared/util';
import { autoForty, canMove, DEAL, face, fortyMoves, fortyWon, homeFor, moveForty, newForty, type FortyMove } from './engine';

export function AppFortyThieves() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('fortythieves', { easy: 1 });
  const saved = useSaved('fortythieves');
  const [history, setHistory] = useState(() => saved.get('history', () => [newForty(prefs.easy > 0)]));
  const [deal, setDeal] = useState(0);
  const [sel, setSel] = useState<{ col: number; at: number } | null>(null);
  const [hint, setHint] = useState<FortyMove | null>(null);
  const [auto, setAuto] = useState(false);
  const s = history[history.length - 1];
  const won = fortyWon(s);
  const moves = won ? [] : fortyMoves(s);
  const ready = won ? null : autoForty(s);
  const sec = useClock(history.length > 1 && !won, deal, saved.get('sec', () => 0));
  useResult('fortythieves', won, () => ({ won: true, timeSec: sec, score: Math.max(100, 3000 - sec - s.moves * 2) }));

  const clear = () => {
    setSel(null);
    setHint(null);
  };
  const restart = (easy = prefs.easy) => {
    sfx.card();
    setHistory([newForty(easy > 0)]);
    setDeal(deal + 1);
    setAuto(false);
    clear();
  };
  const play = (m: FortyMove): boolean => {
    const next = moveForty(s, m);
    if (!next) return false;
    sfx.card();
    setHistory([...history, next]);
    clear();
    return true;
  };
  useDelayed(auto && ready !== null, 80, s, () => ready && play(ready));

  const tap = (col: number, at: number) => {
    if (sel && sel.col !== col && col >= 0 && play({ ...sel, to: col })) return;
    const exists = col < 0 ? s.waste.length > 0 : s.cols[col][at] !== undefined;
    if (!exists) {
      if (sel) sfx.error();
      return clear();
    }
    // A second tap puts a single card away.
    if (sel?.col === col && sel.at === at) {
      if (!play({ col, at, to: -1 })) clear();
      return;
    }
    sfx.tap();
    setHint(null);
    setSel({ col, at });
  };
  const chosen = sel && (sel.col < 0 ? s.waste[s.waste.length - 1] : s.cols[sel.col][sel.at]);
  const slot = sel && chosen != null && canMove(s, { ...sel, to: -1 }) ? homeFor(s, chosen) : -1;
  const longest = Math.max(...s.cols.map((col) => col.length));
  const step = Math.min(0.46, 5 / Math.max(1, longest - 1));

  useSave('fortythieves', history.length > 1 && !won, { history, sec });
  return (
    <GameShell
      title="Forty Thieves"
      accent="#9333ea"
      iconUrl="./icon.svg"
      pills={[{ label: 'Time', value: formatTime(sec) }, { label: 'Foundations', value: `${sum(s.home)}/104` }, winsPill('fortythieves')]}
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
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.difficulty')}
          value={prefs.easy}
          options={[
            [1, t('ui.easy')],
            [0, t('ui.hard')],
          ]}
          onChange={(easy) => {
            setPrefs({ easy });
            restart(easy);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel ft">
        <div className="ft-top">
          {range(8).map((k) => {
            const suit = k >> 1;
            const count = s.home[k];
            return (
              <button
                key={k}
                type="button"
                className={`ft-slot${suit % 2 ? ' red' : ''}`}
                aria-label={`${SUITS[suit]} ${count}`}
                onClick={() => sel && !play({ ...sel, to: -1 }) && sfx.error()}
              >
                {count ? (
                  <CardView card={suit * 13 + ((count + 11) % 13)} glow={slot === k} />
                ) : (
                  <span className={`pc slot${slot === k ? ' glow' : ''}`}>{SUITS[suit]}</span>
                )}
              </button>
            );
          })}
        </div>
        <div className="ft-cols">
          {s.cols.map((col, k) => {
            const open = sel ? sel.col !== k && canMove(s, { ...sel, to: k }) : hint?.to === k;
            return (
              <div key={k} className="ft-col" style={{ height: `calc(${(longest - 1) * step + 1.45} * var(--cw))` }}>
                {!col.length && <button type="button" className={`pc slot${open ? ' glow' : ''}`} aria-label={`${k + 1}`} onClick={() => tap(k, 0)} />}
                {col.map((c, i) => (
                  <CardView
                    key={c}
                    card={face(c)}
                    onClick={() => tap(k, i)}
                    glow={(open && i === col.length - 1) || (sel?.col === k && i >= sel.at) || (hint?.col === k && i >= hint.at)}
                    style={{ top: `calc(${i * step} * var(--cw))` }}
                  />
                ))}
              </div>
            );
          })}
        </div>
        <div className="ft-stock">
          <CardView
            card={s.stock.length ? 0 : undefined}
            back={s.stock.length > 0}
            onClick={() => play(DEAL)}
            disabled={!s.stock.length || auto}
            glow={hint?.col === -2}
            label={`${t('ui.stock')}: ${s.stock.length}`}
          />
          <b>{s.stock.length}</b>
          <div className="ft-waste">
            {s.waste.length ? (
              s.waste.slice(-5).map((c, i, list) => (
                <CardView
                  key={c}
                  card={face(c)}
                  onClick={i === list.length - 1 ? () => tap(-1, 0) : undefined}
                  glow={i === list.length - 1 && (sel?.col === -1 || hint?.col === -1)}
                />
              ))
            ) : (
              <CardView />
            )}
          </div>
        </div>
        {won && (
          <Banner title={t('ui.youWin')} sub={t('ui.solvedIn', { time: formatTime(sec) })}>
            <Btn primary onClick={() => restart()}>
              {t('ui.newDeal')}
            </Btn>
          </Banner>
        )}
      </div>
      <Status>{!won && !moves.length && t('ui.noMovesLeft')}</Status>
    </GameShell>
  );
}
