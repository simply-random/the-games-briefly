import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDailyRng, getDailyDate, isDailyCompleted, isDailyUrl, recordDailyCompletion } from '../../shared/daily';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  autoCompleteStep,
  canAutoComplete,
  createKlondikeState,
  drawFromStock,
  findAutoMoveTarget,
  isRedSuit,
  moveKlondikeCards,
  rankLabel,
  suitSymbol,
  type Card,
  type DrawMode,
  type KlondikeSource,
  type KlondikeState,
  type KlondikeTarget,
} from './engine';

interface KlondikePrefs {
  drawMode: DrawMode;
}

const FOUNDATION_HINTS = ['♠', '♥', '♦', '♣'];

function isSameSource(a: KlondikeSource | null, b: KlondikeSource): boolean {
  if (!a || a.pile !== b.pile) return false;
  if (a.pile === 'waste') return true;
  if (a.pile === 'foundation' && b.pile === 'foundation') return a.index === b.index;
  if (a.pile === 'tableau' && b.pile === 'tableau') {
    return a.col === b.col && a.cardIndex === b.cardIndex;
  }
  return false;
}

export function AppKlondike() {
  const t = useT();
  const [prefs, setPrefs] = useState<KlondikePrefs>(() =>
    loadGamePrefs<KlondikePrefs>('klondike', { drawMode: 1 }),
  );
  const todayKey = useMemo(() => getDailyDate(), []);
  const [isDaily, setIsDaily] = useState(() => isDailyUrl());
  const [dailyDone, setDailyDone] = useState(() => isDailyCompleted('klondike', todayKey));
  const saved = useSaved('klondike', isDailyUrl() ? getDailyDate() : undefined);
  const [state, setState] = useState<KlondikeState>(() => saved.get<KlondikeState>('state', () =>
    isDailyUrl()
      ? createKlondikeState(1, getDailyRng('klondike', getDailyDate()))
      : createKlondikeState(prefs.drawMode)));
  const [history, setHistory] = useState<KlondikeState[]>(() => saved.get<KlondikeState[]>('history', () => []));
  const [selected, setSelected] = useState<KlondikeSource | null>(null);
  const [elapsed, setElapsed] = useState(() => saved.get('sec', () => 0));
  const [autoRunning, setAutoRunning] = useState(false);

  const started = state.moves > 0 && !state.won;

  useEffect(() => {
    if (!started) return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started]);

  const recordWin = useCallback(
    (next: KlondikeState) => {
      if (!next.won) return;
      setAutoRunning(false);
      sfx.win();
      vibrate([30, 40, 60]);
      if (isDaily) {
        recordDailyCompletion('klondike', todayKey);
        setDailyDone(true);
      }
      recordGameResult('klondike', { won: true, score: next.score, timeSec: elapsed });
    },
    [elapsed, isDaily, todayKey],
  );

  useEffect(() => {
    if (!autoRunning) return;
    if (state.won || !canAutoComplete(state)) {
      setAutoRunning(false);
      return;
    }
    const id = window.setTimeout(() => {
      setState((curr) => {
        const next = autoCompleteStep(curr);
        if (next === curr) {
          setAutoRunning(false);
          return curr;
        }
        sfx.flip();
        if (next.won) {
          recordWin(next);
        }
        return next;
      });
    }, 85);
    return () => window.clearTimeout(id);
  }, [autoRunning, state, recordWin]);

  const restart = useCallback(
    (mode: DrawMode = prefs.drawMode) => {
      if (mode !== prefs.drawMode) {
        setIsDaily(false);
        setState(createKlondikeState(mode));
      } else if (isDaily) {
        setState(createKlondikeState(1, getDailyRng('klondike', todayKey)));
      } else {
        setState(createKlondikeState(mode));
      }
      setHistory([]);
      setSelected(null);
      setElapsed(0);
      setAutoRunning(false);
      sfx.tap();
    },
    [prefs.drawMode, isDaily, todayKey],
  );

  const updateDrawMode = (drawMode: DrawMode) => {
    const next = { ...prefs, drawMode };
    setPrefs(next);
    saveGamePrefs('klondike', next);
    if (drawMode !== prefs.drawMode) {
      restart(drawMode);
    }
  };

  const commitMove = useCallback(
    (source: KlondikeSource, target: KlondikeTarget): boolean => {
      const next = moveKlondikeCards(state, source, target);
      if (next === state) return false;
      setHistory((h) => [...h, state]);
      setState(next);
      setSelected(null);
      if (target.pile === 'foundation') {
        sfx.merge();
        vibrate(14);
      } else {
        sfx.flip();
        vibrate(8);
      }
      recordWin(next);
      return true;
    },
    [state, recordWin],
  );

  const trySmartMove = useCallback(
    (source: KlondikeSource): boolean => {
      const target = findAutoMoveTarget(state, source);
      if (!target) return false;
      return commitMove(source, target);
    },
    [state, commitMove],
  );

  const handleStockClick = () => {
    if (state.won || autoRunning) return;
    const next = drawFromStock(state);
    if (next === state) return;
    setHistory((h) => [...h, state]);
    setState(next);
    setSelected(null);
    sfx.flip();
    vibrate(8);
  };

  const handleWasteClick = () => {
    if (state.won || autoRunning || state.waste.length === 0) return;
    const src: KlondikeSource = { pile: 'waste' };
    if (isSameSource(selected, src)) {
      if (!trySmartMove(src)) setSelected(null);
      return;
    }
    setSelected(src);
    sfx.tap();
  };

  const handleWasteDoubleClick = () => {
    if (state.won || autoRunning || state.waste.length === 0) return;
    trySmartMove({ pile: 'waste' });
  };

  const handleFoundationClick = (index: number) => {
    if (state.won || autoRunning) return;
    if (selected) {
      if (commitMove(selected, { pile: 'foundation', index })) return;
    }
    if (state.foundations[index].length > 0) {
      const src: KlondikeSource = { pile: 'foundation', index };
      if (isSameSource(selected, src)) {
        setSelected(null);
      } else {
        setSelected(src);
        sfx.tap();
      }
    } else {
      setSelected(null);
    }
  };

  const handleTableauEmptyClick = (col: number) => {
    if (state.won || autoRunning) return;
    if (selected) {
      commitMove(selected, { pile: 'tableau', col });
    }
  };

  const handleTableauCardClick = (col: number, cardIndex: number, card: Card) => {
    if (state.won || autoRunning || !card.faceUp) return;

    if (selected) {
      const src: KlondikeSource = { pile: 'tableau', col, cardIndex };
      if (isSameSource(selected, src)) {
        if (!trySmartMove(src)) setSelected(null);
        return;
      }
      if (commitMove(selected, { pile: 'tableau', col })) return;
    }

    setSelected({ pile: 'tableau', col, cardIndex });
    sfx.tap();
  };

  const handleTableauCardDoubleClick = (col: number, cardIndex: number, card: Card) => {
    if (state.won || autoRunning || !card.faceUp) return;
    trySmartMove({ pile: 'tableau', col, cardIndex });
  };

  const handleUndo = () => {
    if (history.length === 0 || autoRunning) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelected(null);
    sfx.tap();
  };

  const showAutoComplete = canAutoComplete(state) && !autoRunning;
  const visibleWaste =
    state.drawMode === 3 ? state.waste.slice(-3) : state.waste.slice(-1);
  const bestWins = loadGameStat('klondike').wins;

  useSave('klondike', started, { state, history: history, sec: elapsed }, isDaily ? todayKey : undefined);
  return (
    <GameShell
      title="Klondike Solitaire"
      accent="#16a34a"
      iconUrl="./icon.svg"
      dailyBadge={isDaily ? { date: todayKey, completed: dailyDone } : undefined}
      pills={[
        { label: 'Score', value: state.score },
        { label: 'Moves', value: state.moves },
        { label: 'Time', value: formatTime(elapsed) },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="kln-controls">
          {showAutoComplete && (
            <button
              type="button"
              className="btn-primary kln-auto-btn"
              onClick={() => setAutoRunning(true)}
            >
              {t('ui.autoComplete')}
            </button>
          )}
          <button
            type="button"
            className="btn-secondary kln-undo-btn"
            onClick={handleUndo}
            disabled={history.length === 0 || autoRunning}
          >
            {t('ui.undo')}
          </button>
          <div className="seg-group" role="group" aria-label={t('ui.drawMode')}>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.drawMode === 1}
              onClick={() => updateDrawMode(1)}
            >
              {t('ui.draw1')}
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.drawMode === 3}
              onClick={() => updateDrawMode(3)}
            >
              {t('ui.draw3')}
            </button>
          </div>
        </div>
      }
      onRestart={() => restart()}
      settingsContent={
        <div className="setting-row">
          <span>{t('ui.drawMode')}</span>
          <div className="seg-group">
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.drawMode === 1}
              onClick={() => updateDrawMode(1)}
            >
              {t('ui.draw1')}
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.drawMode === 3}
              onClick={() => updateDrawMode(3)}
            >
              {t('ui.draw3')}
            </button>
          </div>
        </div>
      }
      helpContent={
        <>
          <p>
            Build all four foundation piles up by suit from <strong>Ace to King</strong>.
          </p>
          <ul>
            <li>
              <strong>Tableau:</strong> Build downward in alternating colors (Red on Black). Only
              Kings may move into empty columns.
            </li>
            <li>
              <strong>Controls:</strong> Tap a card to select it, then tap a destination. Double-tap
              or tap an already-selected card to smart-move it automatically.
            </li>
            <li>
              <strong>Auto-Complete:</strong> Once all tableau cards are face-up, use Auto-Complete
              to finish the deal smoothly.
            </li>
          </ul>
        </>
      }
    >
      <div className="kln-table">
        <div className="kln-top-row">
          <div className="kln-stock-waste">
            <button
              type="button"
              className={`kln-slot kln-stock${state.stock.length === 0 ? ' empty' : ''}`}
              onClick={handleStockClick}
              aria-label={state.stock.length > 0 ? `Draw from stock (${state.stock.length} left)` : 'Recycle waste to stock'}
            >
              {state.stock.length > 0 ? (
                <span className="kln-card back">
                  <span className="kln-stock-count">{state.stock.length}</span>
                </span>
              ) : (
                <span className="kln-recycle" aria-hidden="true">↻</span>
              )}
            </button>

            <div className="kln-waste">
              {visibleWaste.length === 0 ? (
                <div className="kln-slot empty" />
              ) : (
                visibleWaste.map((card, i) => {
                  const isTop = i === visibleWaste.length - 1;
                  const isSelected = isTop && selected?.pile === 'waste';
                  return (
                    <button
                      key={card.id}
                      type="button"
                      className={`kln-card face ${isRedSuit(card.suit) ? 'red' : 'black'}${isSelected ? ' selected' : ''} kln-waste-card`}
                      style={{ left: `${i * 18}px` }}
                      onClick={isTop ? handleWasteClick : undefined}
                      onDoubleClick={isTop ? handleWasteDoubleClick : undefined}
                      disabled={!isTop}
                      aria-label={`${rankLabel(card.rank)} of ${card.suit}`}
                    >
                      <span className="kln-corner">
                        <span>{rankLabel(card.rank)}</span>
                        <span>{suitSymbol(card.suit)}</span>
                      </span>
                      <span className="kln-pip" aria-hidden="true">
                        {suitSymbol(card.suit)}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="kln-foundations">
            {state.foundations.map((pile, idx) => {
              const top = pile.length > 0 ? pile[pile.length - 1] : null;
              const isSelected = selected?.pile === 'foundation' && selected.index === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`kln-slot kln-foundation${!top ? ' empty' : ''}`}
                  onClick={() => handleFoundationClick(idx)}
                  aria-label={
                    top
                      ? `Foundation ${idx + 1}: ${rankLabel(top.rank)} of ${top.suit}`
                      : `Empty foundation ${idx + 1}`
                  }
                >
                  {top ? (
                    <span
                      className={`kln-card face ${isRedSuit(top.suit) ? 'red' : 'black'}${isSelected ? ' selected' : ''}`}
                    >
                      <span className="kln-corner">
                        <span>{rankLabel(top.rank)}</span>
                        <span>{suitSymbol(top.suit)}</span>
                      </span>
                      <span className="kln-pip" aria-hidden="true">
                        {suitSymbol(top.suit)}
                      </span>
                    </span>
                  ) : (
                    <span className="kln-suit-hint" aria-hidden="true">
                      {FOUNDATION_HINTS[idx]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="kln-tableau">
          {state.tableau.map((col, colIdx) => {
            let offset = 0;
            const offsets = col.map((c, idx) => {
              const current = offset;
              if (idx < col.length - 1) {
                offset += c.faceUp ? 26 : 12;
              }
              return current;
            });
            const colMinHeight = col.length > 0 ? offsets[col.length - 1] + 118 : 118;

            return (
              <div
                key={colIdx}
                className="kln-col"
                style={{ minHeight: `${colMinHeight}px` }}
              >
                {col.length === 0 ? (
                  <button
                    type="button"
                    className="kln-slot empty kln-col-empty"
                    onClick={() => handleTableauEmptyClick(colIdx)}
                    aria-label={`Empty column ${colIdx + 1}`}
                  >
                    <span className="kln-suit-hint" aria-hidden="true">K</span>
                  </button>
                ) : (
                  col.map((card, cardIdx) => {
                    const isSelected =
                      selected?.pile === 'tableau' &&
                      selected.col === colIdx &&
                      cardIdx >= selected.cardIndex;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        className={`kln-card kln-tab-card ${card.faceUp ? `face ${isRedSuit(card.suit) ? 'red' : 'black'}` : 'back'}${isSelected ? ' selected' : ''}`}
                        style={{ top: `${offsets[cardIdx]}px`, zIndex: cardIdx + 1 }}
                        onClick={() => handleTableauCardClick(colIdx, cardIdx, card)}
                        onDoubleClick={() => handleTableauCardDoubleClick(colIdx, cardIdx, card)}
                        disabled={!card.faceUp}
                        aria-label={
                          card.faceUp
                            ? `${rankLabel(card.rank)} of ${card.suit}`
                            : 'Face-down card'
                        }
                      >
                        {card.faceUp && (
                          <>
                            <span className="kln-corner">
                              <span>{rankLabel(card.rank)}</span>
                              <span>{suitSymbol(card.suit)}</span>
                            </span>
                            <span className="kln-pip" aria-hidden="true">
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
