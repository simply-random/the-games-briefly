import { useState } from 'react';
import { lowRank } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, useClock, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { formatTime } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  cardAt, drawPyramid, findPair, isFree, newPyramid, pyramidStuck, pyramidWon, removeCards, ROW_OF, type Spot,
} from './engine';

export function AppPyramid() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('pyramid', { redeals: 2 });
  const saved = useSaved('pyramid');
  const [history, setHistory] = useState(() => saved.get('history', () => [newPyramid(prefs.redeals)]));
  const [sel, setSel] = useState<Spot | null>(null);
  const [hint, setHint] = useState<Spot[]>([]);
  const s = history[history.length - 1];
  const won = pyramidWon(s);
  const stuck = pyramidStuck(s);
  const sec = useClock(!won && !stuck && history.length > 1, history[0], saved.get('sec', () => 0));
  const left = s.cards.filter((c) => c !== null).length;
  useResult('pyramid', won || stuck, () => ({ won, timeSec: sec, score: (28 - left) * 10 + (won ? 200 : 0) }));

  const restart = (redeals = prefs.redeals) => {
    sfx.card();
    setHistory([newPyramid(redeals)]);
    setSel(null);
    setHint([]);
  };
  const commit = (next: typeof s) => {
    sfx.card();
    setHistory([...history, next]);
    setSel(null);
    setHint([]);
  };
  const tap = (spot: Spot) => {
    const card = cardAt(s, spot);
    if (card === null) return;
    if (lowRank(card) === 13) return commit(removeCards(s, spot)!);
    const pair = sel === null ? null : removeCards(s, sel, spot);
    if (pair) return commit(pair);
    sfx.tap();
    setSel(sel === spot ? null : spot);
  };

  useSave('pyramid', history.length > 1 && !won && !stuck, { history, sec });
  return (
    <GameShell
      title="Pyramid"
      accent="#d97706"
      iconUrl="./icon.svg"
      pills={[{ label: 'Time', value: formatTime(sec) }, { label: 'Left', value: left }, winsPill('pyramid')]}
      controls={
        <Row>
          <Btn
            disabled={history.length < 2 || won}
            onClick={() => {
              sfx.tap();
              setHistory(history.slice(0, -1));
              setSel(null);
            }}
          >
            {t('ui.undo')}
          </Btn>
          <Btn disabled={won} onClick={() => setHint(findPair(s) ?? [-2])}>
            {t('ui.hint')}
          </Btn>
        </Row>
      }
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.redeals')}
          value={prefs.redeals}
          options={[
            [0, '0'],
            [2, '2'],
            [99, '∞'],
          ]}
          onChange={(redeals) => {
            setPrefs({ redeals });
            restart(redeals);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel">
        <div className="py-board">
          {s.cards.map((c, i) => {
            if (c === null) return null;
            const row = ROW_OF[i];
            const col = i - (row * (row + 1)) / 2;
            return (
              <CardView
                key={i}
                card={c}
                onClick={() => tap(i)}
                disabled={!isFree(s.cards, i)}
                dim={!isFree(s.cards, i)}
                glow={sel === i || hint.includes(i)}
                style={{ left: `calc(50% + ${col - row / 2 - 0.5} * (var(--cw) + 4px))`, top: `calc(${row} * var(--cw) * 0.7)`, zIndex: row }}
              />
            );
          })}
        </div>
        <div className="py-piles">
          <CardView
            card={s.stock[0]}
            back={s.stock.length > 0}
            glow={hint.includes(-2)}
            disabled={!drawPyramid(s)}
            onClick={() => commit(drawPyramid(s)!)}
            label={`${t('ui.stock')} (${s.stock.length})`}
          />
          <CardView card={s.waste[s.waste.length - 1]} onClick={() => tap(-1)} disabled={!s.waste.length} glow={sel === -1 || hint.includes(-1)} />
          <span>
            {s.stock.length} · ↻ {s.redeals > 9 ? '∞' : s.redeals}
          </span>
        </div>
        {(won || stuck) && (
          <Banner title={won ? t('ui.youWin') : t('ui.noMovesLeft')} sub={won ? t('ui.solvedIn', { time: formatTime(sec) }) : undefined}>
            <Btn primary onClick={() => restart()}>
              {t('ui.newDeal')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
