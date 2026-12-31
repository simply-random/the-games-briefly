import { useCallback, useEffect, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  canDealFromStock,
  createSpiderState,
  dealFromStock,
  findBestSpiderTarget,
  isMovableSpiderStack,
  isRedSuit,
  moveSpiderCards,
  rankLabel,
  suitSymbol,
  type SpiderState,
  type SpiderSuitCount,
} from './engine';

interface SpiderPrefs {
  suitCount: SpiderSuitCount;
}

interface SpiderSelection {
  col: number;
  cardIndex: number;
}

export function AppSpider() {
  const t = useT();
  const [prefs, setPrefs] = useState<SpiderPrefs>(() =>
    loadGamePrefs<SpiderPrefs>('spider', { suitCount: 1 }),
  );
  const saved = useSaved('spider');
  const [state, setState] = useState<SpiderState>(() => saved.get<SpiderState>('state', () => createSpiderState(prefs.suitCount)));
  const [history, setHistory] = useState<SpiderState[]>(() => saved.get<SpiderState[]>('history', () => []));
  const [selected, setSelected] = useState<SpiderSelection | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(() => saved.get('sec', () => 0));

  const started = state.moves > 0 && !state.won;

  useEffect(() => {
    if (!started) return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 2400);
    return () => window.clearTimeout(id);
  }, [notice]);

  const restart = useCallback(
    (suitCount: SpiderSuitCount = prefs.suitCount) => {
      setState(createSpiderState(suitCount));
      setHistory([]);
      setSelected(null);
      setNotice(null);
      setElapsed(0);
      sfx.tap();
    },
    [prefs.suitCount],
  );

  const updateSuitCount = (suitCount: SpiderSuitCount) => {
    const next = { ...prefs, suitCount };
    setPrefs(next);
    saveGamePrefs('spider', next);
    if (suitCount !== prefs.suitCount) {
      restart(suitCount);
    }
  };

  const commitMove = useCallback(
    (fromCol: number, cardIndex: number, toCol: number): boolean => {
      const next = moveSpiderCards(state, fromCol, cardIndex, toCol);
      if (next === state) return false;
      setHistory((h) => [...h, state]);
      setState(next);
      setSelected(null);
      setNotice(null);

      if (next.won) {
        sfx.win();
        vibrate([30, 40, 60]);
        recordGameResult('spider', { won: true, score: next.score, timeSec: elapsed });
      } else if (next.completedRuns.length > state.completedRuns.length) {
        sfx.clear();
        vibrate([18, 30, 18]);
      } else {
        sfx.flip();
        vibrate(8);
      }
      return true;
    },
    [state, elapsed],
  );

  const handleDealStock = () => {
    if (state.won || state.stock.length === 0) return;
    if (!canDealFromStock(state)) {
      setNotice('Fill every empty column before dealing from the stock.');
      sfx.tap();
      return;
    }
    const next = dealFromStock(state);
    if (next === state) return;
    setHistory((h) => [...h, state]);
    setState(next);
    setSelected(null);
    setNotice(null);
    if (next.won) {
      sfx.win();
      vibrate([30, 40, 60]);
      recordGameResult('spider', { won: true, score: next.score, timeSec: elapsed });
    } else if (next.completedRuns.length > state.completedRuns.length) {
      sfx.clear();
    } else {
      sfx.flip();
      vibrate(10);
    }
  };

  const handleEmptyColClick = (col: number) => {
    if (state.won || !selected) return;
    commitMove(selected.col, selected.cardIndex, col);
  };

  const handleCardClick = (col: number, cardIndex: number) => {
    if (state.won) return;

    if (selected) {
      if (selected.col === col && selected.cardIndex === cardIndex) {
        const best = findBestSpiderTarget(state, col, cardIndex);
        if (best !== null) {
          commitMove(col, cardIndex, best);
        } else {
          setSelected(null);
        }
        return;
      }
      if (commitMove(selected.col, selected.cardIndex, col)) return;
    }

    if (isMovableSpiderStack(state.tableau[col], cardIndex)) {
      setSelected({ col, cardIndex });
      sfx.tap();
    } else {
      setSelected(null);
    }
  };

  const handleCardDoubleClick = (col: number, cardIndex: number) => {
    if (state.won) return;
    const best = findBestSpiderTarget(state, col, cardIndex);
    if (best !== null) {
      commitMove(col, cardIndex, best);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelected(null);
    setNotice(null);
    sfx.tap();
  };

  const bestWins = loadGameStat('spider').wins;

  useSave('spider', started, { state, history: history, sec: elapsed });
  return (
    <GameShell
      title="Spider Solitaire"
      accent="#7c3aed"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Score', value: state.score },
        { label: 'Moves', value: state.moves },
        { label: 'Runs', value: `${state.completedRuns.length}/8` },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="sp-controls">
          <button
            type="button"
            className="btn-secondary sp-undo-btn"
            onClick={handleUndo}
            disabled={history.length === 0}
          >
            {t('ui.undo')}
          </button>
          <div className="seg-group" role="group" aria-label={t('ui.suits')}>
            {([1, 2, 4] as SpiderSuitCount[]).map((cnt) => (
              <button
                key={cnt}
                type="button"
                className="seg-btn"
                aria-pressed={prefs.suitCount === cnt}
                onClick={() => updateSuitCount(cnt)}
              >
                {cnt === 1 ? t('ui.suit1') : cnt === 2 ? t('ui.suit2') : t('ui.suit4')}
              </button>
            ))}
          </div>
        </div>
      }
      onRestart={() => restart()}
      settingsContent={
        <div className="setting-row">
          <span>{t('ui.suits')}</span>
          <div className="seg-group">
            {([1, 2, 4] as SpiderSuitCount[]).map((cnt) => (
              <button
                key={cnt}
                type="button"
                className="seg-btn"
                aria-pressed={prefs.suitCount === cnt}
                onClick={() => updateSuitCount(cnt)}
              >
                {cnt === 1 ? t('ui.suit1') : cnt === 2 ? t('ui.suit2') : t('ui.suit4')}
              </button>
            ))}
          </div>
        </div>
      }
      helpContent={
        <>
          <p>
            Assemble <strong>8 complete same-suit runs from King down to Ace</strong> to clear the
            board.
          </p>
          <ul>
            <li>
              <strong>Moving:</strong> Place any card onto a card one rank higher (any suit). Only
              descending <strong>same-suit</strong> stacks can move together.
            </li>
            <li>
              <strong>Dealing:</strong> Tap the stock pile to deal 1 card onto each of the 10
              columns. All 10 columns must have at least one card before dealing.
            </li>
            <li>
              <strong>Smart Move:</strong> Double-tap any movable stack (or tap it again while
              selected) to send it to its best column.
            </li>
          </ul>
        </>
      }
    >
      <div className="sp-table">
        <div className="sp-top-row">
          <div className="sp-completed" aria-label="Completed runs">
            {Array.from({ length: 8 }, (_, idx) => {
              const suit = state.completedRuns[idx];
              return (
                <div
                  key={idx}
                  className={`sp-run-slot${suit ? ` filled ${isRedSuit(suit) ? 'red' : 'black'}` : ''}`}
                >
                  {suit ? suitSymbol(suit) : 'K'}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className={`sp-stock-btn${state.stock.length === 0 ? ' empty' : ''}`}
            onClick={handleDealStock}
            disabled={state.stock.length === 0}
            aria-label={`Deal from stock (${state.stock.length} deals remaining)`}
          >
            <span className="sp-stock-deck">
              <span className="sp-stock-label">
                {state.stock.length > 0 ? `${t('ui.deal')} (${state.stock.length})` : '—'}
              </span>
            </span>
          </button>
        </div>

        {notice && <div className="sp-notice">{notice}</div>}

        <div className="sp-tableau">
          {state.tableau.map((col, colIdx) => {
            let offset = 0;
            const faceUpStep = col.length > 13 ? 17 : 22;
            const offsets = col.map((c, idx) => {
              const cur = offset;
              if (idx < col.length - 1) {
                offset += c.faceUp ? faceUpStep : 9;
              }
              return cur;
            });
            const minH = col.length > 0 ? offsets[col.length - 1] + 92 : 92;

            return (
              <div key={colIdx} className="sp-col" style={{ minHeight: `${minH}px` }}>
                {col.length === 0 ? (
                  <button
                    type="button"
                    className="sp-empty-col"
                    onClick={() => handleEmptyColClick(colIdx)}
                    aria-label={`Empty column ${colIdx + 1}`}
                  />
                ) : (
                  col.map((card, cardIdx) => {
                    const isSelected =
                      selected !== null &&
                      selected.col === colIdx &&
                      cardIdx >= selected.cardIndex;
                    const movable = card.faceUp && isMovableSpiderStack(col, cardIdx);
                    return (
                      <button
                        key={card.id}
                        type="button"
                        className={`sp-card ${card.faceUp ? `face ${isRedSuit(card.suit) ? 'red' : 'black'}` : 'back'}${isSelected ? ' selected' : ''}${card.faceUp && !movable ? ' locked' : ''}`}
                        style={{ top: `${offsets[cardIdx]}px`, zIndex: cardIdx + 1 }}
                        onClick={() => handleCardClick(colIdx, cardIdx)}
                        onDoubleClick={() => handleCardDoubleClick(colIdx, cardIdx)}
                        disabled={!card.faceUp}
                        aria-label={
                          card.faceUp
                            ? `${rankLabel(card.rank)} of ${card.suit}`
                            : 'Face-down card'
                        }
                      >
                        {card.faceUp && (
                          <>
                            <span className="sp-corner">
                              <span>{rankLabel(card.rank)}</span>
                              <span>{suitSymbol(card.suit)}</span>
                            </span>
                            <span className="sp-pip" aria-hidden="true">
                              {suitSymbol(card.suit)}
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>

        {state.won && (
          <div className="board-banner">
            <h2>{t('ui.youWin')}</h2>
            <p>
              {t('ui.finalScore', { score: state.score })} · {t('ui.movesCount', { moves: state.moves })} · {formatTime(elapsed)}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => restart()}>
                {t('ui.newDeal')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
