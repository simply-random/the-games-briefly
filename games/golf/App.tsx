import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Toggle, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { drawGolf, golfLeft, golfMoves, golfOver, newGolf, takeGolf } from './engine';

export function AppGolf() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('golf', { wrap: false });
  const saved = useSaved('golf');
  const [history, setHistory] = useState(() => saved.get('history', () => [newGolf(prefs.wrap)]));
  const [hint, setHint] = useState(-1);
  const s = history[history.length - 1];
  const left = golfLeft(s);
  const over = golfOver(s);
  useResult('golf', over, () => ({ won: left === 0, score: (35 - left) * 10 + (left ? 0 : s.stock.length * 20) }));

  const restart = (wrap = prefs.wrap) => {
    sfx.card();
    setHistory([newGolf(wrap)]);
    setHint(-1);
  };
  const commit = (next: typeof s | null) => {
    if (!next) return sfx.error();
    sfx.card();
    setHistory([...history, next]);
    setHint(-1);
  };

  useSave('golf', history.length > 1 && !over, { history });
  return (
    <GameShell
      title="Golf Solitaire"
      accent="#16a34a"
      iconUrl="./icon.svg"
      pills={[{ label: 'Left', value: left }, { label: 'Stock', value: s.stock.length }, winsPill('golf')]}
      controls={
        <Row>
          <Btn
            disabled={history.length < 2 || left === 0}
            onClick={() => {
              sfx.tap();
              setHistory(history.slice(0, -1));
            }}
          >
            {t('ui.undo')}
          </Btn>
          <Btn disabled={over} onClick={() => setHint(golfMoves(s)[0] ?? 99)}>
            {t('ui.hint')}
          </Btn>
        </Row>
      }
      onRestart={() => restart()}
      settingsContent={
        <Toggle
          label={t('ui.wrapKingAce')}
          value={prefs.wrap}
          onChange={(wrap) => {
            setPrefs({ wrap });
            restart(wrap);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel">
        <div className="go-columns">
          {s.columns.map((column, i) => (
            <div key={i} className="go-column">
              {column.map((c, k) => {
                const last = k === column.length - 1;
                return (
                  <CardView
                    key={c}
                    card={c}
                    onClick={last ? () => commit(takeGolf(s, i)) : undefined}
                    glow={last && hint === i}
                    style={{ top: `calc(${k} * var(--cw) * 0.45)` }}
                  />
                );
              })}
            </div>
          ))}
        </div>
        <div className="go-piles">
          <CardView
            card={s.stock[0]}
            back={s.stock.length > 0}
            onClick={() => commit(drawGolf(s))}
            disabled={!s.stock.length}
            glow={hint === 99}
            label={`${t('ui.stock')} (${s.stock.length})`}
          />
          <CardView card={s.pile[s.pile.length - 1]} />
        </div>
        {over && (
          <Banner title={left ? t('ui.noMovesLeft') : t('ui.youWin')} sub={left ? t('ui.cardsLeft', { count: left }) : undefined}>
            <Btn primary onClick={() => restart()}>
              {t('ui.newDeal')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
