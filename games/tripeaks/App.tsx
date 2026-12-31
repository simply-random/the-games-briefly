import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, bestPill, Btn, Row, useResult, winsPill } from '../../shared/kit';
import { CardView } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { COLUMN, drawPeak, isOpen, newPeaks, peakMoves, peaksStuck, peaksWon, ROW, takePeak } from './engine';

export function AppTriPeaks() {
  const t = useT();
  const saved = useSaved('tripeaks');
  const [history, setHistory] = useState(() => saved.get('history', () => [newPeaks()]));
  const [hint, setHint] = useState(-1);
  const s = history[history.length - 1];
  const won = peaksWon(s);
  const stuck = peaksStuck(s);
  const score = s.score + (won ? s.stock.length * 5 : 0);
  useResult('tripeaks', won || stuck, () => ({ won, score }));

  const restart = () => {
    sfx.card();
    setHistory([newPeaks()]);
    setHint(-1);
  };
  const commit = (next: typeof s | null) => {
    if (!next) return sfx.error();
    sfx.card();
    setHistory([...history, next]);
    setHint(-1);
  };

  useSave('tripeaks', history.length > 1 && !won && !stuck, { history });
  return (
    <GameShell
      title="TriPeaks"
      accent="#2563eb"
      iconUrl="./icon.svg"
      pills={[{ label: 'Score', value: score }, { label: 'Streak', value: s.streak }, bestPill('tripeaks', score), winsPill('tripeaks')]}
      controls={
        <Row>
          <Btn
            disabled={history.length < 2 || won}
            onClick={() => {
              sfx.tap();
              setHistory(history.slice(0, -1));
            }}
          >
            {t('ui.undo')}
          </Btn>
          <Btn disabled={won} onClick={() => setHint(peakMoves(s)[0] ?? 99)}>
            {t('ui.hint')}
          </Btn>
        </Row>
      }
      onRestart={restart}
      helpContent={null}
    >
      <div className="k-panel">
        <div className="tp-board">
          {s.cards.map((c, i) => {
            if (c === null) return null;
            const open = isOpen(s.cards, i);
            return (
              <CardView
                key={i}
                card={c}
                back={!open}
                label={open ? undefined : ''}
                onClick={() => commit(takePeak(s, i))}
                disabled={!open}
                glow={hint === i}
                style={{ left: `calc(${COLUMN[i]} * (100% - var(--cw)) / 18)`, top: `calc(${ROW[i]} * var(--cw) * 0.75)`, zIndex: ROW[i] }}
              />
            );
          })}
        </div>
        <div className="tp-piles">
          <CardView
            card={s.stock[0]}
            back={s.stock.length > 0}
            onClick={() => commit(drawPeak(s))}
            disabled={!s.stock.length}
            glow={hint === 99}
            label={`${t('ui.stock')} (${s.stock.length})`}
          />
          <CardView card={s.pile[s.pile.length - 1]} />
          <span>{s.stock.length}</span>
        </div>
        {(won || stuck) && (
          <Banner title={won ? t('ui.youWin') : t('ui.noMovesLeft')} sub={t('ui.finalScore', { score })}>
            <Btn primary onClick={restart}>
              {t('ui.newDeal')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
