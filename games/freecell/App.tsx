import { useCallback, useEffect, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  autoMoveSafeFoundations,
  createFreeCellState,
  findBestFreeCellTarget,
  isRedSuit,
  isValidSequence,
  maxMovableCards,
  moveFreeCellCards,
  rankLabel,
  suitSymbol,
  type FreeCellSource,
  type FreeCellState,
  type FreeCellTarget,
} from './engine';

interface FreeCellPrefs {
  autoFoundation: boolean;
}

const FOUNDATION_HINTS = ['♠', '♥', '♦', '♣'];

function sameSource(a: FreeCellSource | null, b: FreeCellSource): boolean {
  if (!a || a.pile !== b.pile) return false;
  if (a.pile === 'freecell' && b.pile === 'freecell') return a.index === b.index;
  if (a.pile === 'tableau' && b.pile === 'tableau') {
    return a.col === b.col && a.cardIndex === b.cardIndex;
  }
  return false;
}

export function AppFreeCell() {
  const t = useT();
  const [prefs, setPrefs] = useState<FreeCellPrefs>(() =>
    loadGamePrefs<FreeCellPrefs>('freecell', { autoFoundation: true }),
  );
  const saved = useSaved('freecell');
  const [state, setState] = useState<FreeCellState>(() => saved.get<FreeCellState>('state', () => createFreeCellState()));
  const [history, setHistory] = useState<FreeCellState[]>(() => saved.get<FreeCellState[]>('history', () => []));
  const [selected, setSelected] = useState<FreeCellSource | null>(null);
  const [elapsed, setElapsed] = useState(() => saved.get('sec', () => 0));

  const started = state.moves > 0 && !state.won;

  useEffect(() => {
    if (!started) return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started]);

  const updatePrefs = (patch: Partial<FreeCellPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('freecell', next);
  };

  const restart = useCallback(() => {
    setState(createFreeCellState());
    setHistory([]);
    setSelected(null);
    setElapsed(0);
    sfx.tap();
  }, []);

  const commitMove = useCallback(
    (source: FreeCellSource, target: FreeCellTarget): boolean => {
      const moved = moveFreeCellCards(state, source, target);
      if (moved === state) return false;
      const next = prefs.autoFoundation ? autoMoveSafeFoundations(moved) : moved;
      setHistory((h) => [...h, state]);
      setState(next);
      setSelected(null);

      if (next.won) {
        sfx.win();
        vibrate([30, 40, 60]);
        recordGameResult('freecell', {
          won: true,
          score: Math.max(100, 1000 - next.moves * 4),
          timeSec: elapsed,
        });
      } else if (
        target.pile === 'foundation' ||
        next.foundations.reduce((a, f) => a + f.length, 0) >
          state.foundations.reduce((a, f) => a + f.length, 0)
      ) {
        sfx.merge();
        vibrate(14);
      } else {
        sfx.flip();
        vibrate(8);
      }
      return true;
    },
    [state, prefs.autoFoundation, elapsed],
  );

  const trySmartMove = useCallback(
    (source: FreeCellSource): boolean => {
      const target = findBestFreeCellTarget(state, source);
      if (!target) return false;
      return commitMove(source, target);
    },
    [state, commitMove],
  );

  const handleFreeCellClick = (index: number) => {
    if (state.won) return;
    const card = state.freeCells[index];
    if (selected) {
      if (!card && commitMove(selected, { pile: 'freecell', index })) return;
      if (card) {
        const src: FreeCellSource = { pile: 'freecell', index };
        if (sameSource(selected, src)) {
          if (!trySmartMove(src)) setSelected(null);
          return;
        }
        setSelected(src);
        sfx.tap();
        return;
      }
      setSelected(null);
      return;
    }
    if (card) {
      setSelected({ pile: 'freecell', index });
      sfx.tap();
    }
  };

  const handleFreeCellDoubleClick = (index: number) => {
    if (state.won || !state.freeCells[index]) return;
    trySmartMove({ pile: 'freecell', index });
  };

  const handleFoundationClick = (index: number) => {
    if (state.won || !selected) return;
    commitMove(selected, { pile: 'foundation', index });
  };

  const handleTableauEmptyClick = (col: number) => {
    if (state.won || !selected) return;
    commitMove(selected, { pile: 'tableau', col });
  };

  const handleTableauCardClick = (col: number, cardIndex: number) => {
    if (state.won) return;
    const src: FreeCellSource = { pile: 'tableau', col, cardIndex };

    if (selected) {
      if (sameSource(selected, src)) {
        if (!trySmartMove(src)) setSelected(null);
        return;
      }
      if (commitMove(selected, { pile: 'tableau', col })) return;
    }

    const slice = state.tableau[col].slice(cardIndex);
    if (isValidSequence(slice) && slice.length <= maxMovableCards(state, false)) {
      setSelected(src);
      sfx.tap();
    } else {
      setSelected(null);
    }
  };

  const handleTableauCardDoubleClick = (col: number, cardIndex: number) => {
    if (state.won) return;
    trySmartMove({ pile: 'tableau', col, cardIndex });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelected(null);
    sfx.tap();
  };

  const foundationCount = state.foundations.reduce((sum, f) => sum + f.length, 0);
  const maxSupermove = maxMovableCards(state, false);
  const bestWins = loadGameStat('freecell').wins;

  useSave('freecell', started, { state, history: history, sec: elapsed });
  return (
    <GameShell
      title="FreeCell"
      accent="#0284c7"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Moves', value: state.moves },
        { label: 'Time', value: formatTime(elapsed) },
        { label: 'Home', value: `${foundationCount}/52` },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="fc-controls">
          <span className="fc-supermove" title="Maximum ordered stack size you can currently move">
            Max Stack: {maxSupermove}
          </span>
          <button
            type="button"
            className="btn-secondary fc-undo-btn"
            onClick={handleUndo}
            disabled={history.length === 0}
          >
            {t('ui.undo')}
          </button>
        </div>
      }
      onRestart={restart}
      settingsContent={
        <label className="setting-row setting-toggle">
          <span>Auto-move safe cards to foundation</span>
          <input
            type="checkbox"
            checked={prefs.autoFoundation}
            onChange={(e) => updatePrefs({ autoFoundation: e.target.checked })}
          />
        </label>
      }
      helpContent={
        <>
          <p>
            All 52 cards are dealt face-up into 8 cascades. Move every card to the 4 foundations
            from <strong>Ace to King</strong> by suit.
          </p>
          <ul>
            <li>
              <strong>Free Cells:</strong> The 4 top-left cells each hold one card temporarily.
            </li>
            <li>
              <strong>Supermoves:</strong> Ordered alternating-color runs can move together up to{' '}
              <code>(1 + empty free cells) × 2^(empty columns)</code> cards.
            </li>
            <li>
              <strong>Smart Move:</strong> Double-tap any valid card or tap an already-selected
              card to move it automatically.
            </li>
          </ul>
        </>
      }
    >
      <div className="fc-table">
        <div className="fc-top-row">
          <div className="fc-group">
            {state.freeCells.map((card, idx) => {
              const isSelected = selected?.pile === 'freecell' && selected.index === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`fc-slot${!card ? ' empty' : ''}`}
                  onClick={() => handleFreeCellClick(idx)}
                  onDoubleClick={() => handleFreeCellDoubleClick(idx)}
                  aria-label={
                    card
                      ? `Free cell ${idx + 1}: ${rankLabel(card.rank)} of ${card.suit}`
                      : `Empty free cell ${idx + 1}`
                  }
                >
                  {card ? (
                    <span
                      className={`fc-card ${isRedSuit(card.suit) ? 'red' : 'black'}${isSelected ? ' selected' : ''}`}
                    >
                      <span className="fc-corner">
                        <span>{rankLabel(card.rank)}</span>
                        <span>{suitSymbol(card.suit)}</span>
                      </span>
                      <span className="fc-pip" aria-hidden="true">
                        {suitSymbol(card.suit)}
                      </span>
                    </span>
                  ) : (
                    <span className="fc-slot-hint" aria-hidden="true">FREE</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="fc-group">
            {state.foundations.map((pile, idx) => {
              const top = pile.length > 0 ? pile[pile.length - 1] : null;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`fc-slot foundation${!top ? ' empty' : ''}`}
                  onClick={() => handleFoundationClick(idx)}
                  aria-label={
                    top
                      ? `Foundation ${idx + 1}: ${rankLabel(top.rank)} of ${top.suit}`
                      : `Empty foundation ${idx + 1}`
                  }
                >
                  {top ? (
                    <span className={`fc-card ${isRedSuit(top.suit) ? 'red' : 'black'}`}>
                      <span className="fc-corner">
                        <span>{rankLabel(top.rank)}</span>
                        <span>{suitSymbol(top.suit)}</span>
                      </span>
                      <span className="fc-pip" aria-hidden="true">
                        {suitSymbol(top.suit)}
                      </span>
                    </span>
                  ) : (
                    <span className="fc-suit-hint" aria-hidden="true">
                      {FOUNDATION_HINTS[idx]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="fc-tableau">
          {state.tableau.map((col, colIdx) => {
            const step = col.length > 10 ? 20 : 25;
            const colMinHeight = col.length > 0 ? (col.length - 1) * step + 108 : 108;

            return (
              <div key={colIdx} className="fc-col" style={{ minHeight: `${colMinHeight}px` }}>
                {col.length === 0 ? (
                  <button
                    type="button"
                    className="fc-slot empty fc-col-empty"
                    onClick={() => handleTableauEmptyClick(colIdx)}
                    aria-label={`Empty cascade ${colIdx + 1}`}
                  />
                ) : (
                  col.map((card, cardIdx) => {
                    const isSelected =
                      selected?.pile === 'tableau' &&
                      selected.col === colIdx &&
                      cardIdx >= selected.cardIndex;
                    const slice = col.slice(cardIdx);
                    const movable = isValidSequence(slice) && slice.length <= maxSupermove;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        className={`fc-card fc-tab-card ${isRedSuit(card.suit) ? 'red' : 'black'}${isSelected ? ' selected' : ''}${movable ? ' movable' : ''}`}
                        style={{ top: `${cardIdx * step}px`, zIndex: cardIdx + 1 }}
                        onClick={() => handleTableauCardClick(colIdx, cardIdx)}
                        onDoubleClick={() => handleTableauCardDoubleClick(colIdx, cardIdx)}
                        aria-label={`${rankLabel(card.rank)} of ${card.suit}`}
                      >
                        <span className="fc-corner">
                          <span>{rankLabel(card.rank)}</span>
                          <span>{suitSymbol(card.suit)}</span>
                        </span>
                        <span className="fc-pip" aria-hidden="true">
                          {suitSymbol(card.suit)}
                        </span>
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
              {t('ui.movesCount', { moves: state.moves })} · {formatTime(elapsed)}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={restart}>
                {t('ui.newDeal')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
