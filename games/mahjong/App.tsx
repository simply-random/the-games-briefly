import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  createMahjongState,
  getAvailableMoves,
  getFreeTileIds,
  getHintPair,
  removePair,
  shuffleRemaining,
  tilesMatch,
  undoMahjongMove,
  type MahjongLayout,
  type MahjongState,
  type MahjongTile,
} from './engine';

interface MahjongPrefs {
  layout: MahjongLayout;
  highlightFree: boolean;
}

const LAYOUT_LABELS: Record<MahjongLayout, string> = {
  turtle: 'Turtle',
  pyramid: 'Pyramid',
  arena: 'Arena',
};

function renderTileFace(tile: MahjongTile) {
  const { suit, rank, symbol, sublabel } = tile.face;

  if (suit === 'chars') {
    return (
      <span className="mj-face mj-suit-chars">
        <span className="mj-corner">{rank}</span>
        <span className="mj-char-num">{sublabel}</span>
        <span className="mj-char-wan">萬</span>
      </span>
    );
  }

  if (suit === 'dragon') {
    const colorClass =
      rank === 1 ? 'mj-dragon-red' : rank === 2 ? 'mj-dragon-green' : 'mj-dragon-white';
    return (
      <span className={`mj-face mj-suit-dragon ${colorClass}`}>
        <span className="mj-corner">{sublabel}</span>
        {rank === 3 ? (
          <span className="mj-white-frame" aria-hidden="true" />
        ) : (
          <span className="mj-big-kanji">{symbol}</span>
        )}
      </span>
    );
  }

  if (suit === 'wind') {
    return (
      <span className="mj-face mj-suit-wind">
        <span className="mj-corner">{sublabel}</span>
        <span className="mj-big-kanji">{symbol}</span>
      </span>
    );
  }

  if (suit === 'flower' || suit === 'season') {
    return (
      <span className={`mj-face mj-suit-${suit}`}>
        <span className="mj-corner">{sublabel}</span>
        <span className="mj-big-kanji">{symbol}</span>
        <span className="mj-badge">{suit === 'flower' ? '✿' : '☀'}</span>
      </span>
    );
  }

  // dots or bamboo
  return (
    <span className={`mj-face mj-suit-${suit}`}>
      <span className="mj-corner">{sublabel}</span>
      <span className="mj-unicode">{symbol}</span>
    </span>
  );
}

export function AppMahjong() {
  const t = useT();
  const [prefs, setPrefs] = useState<MahjongPrefs>(() =>
    loadGamePrefs<MahjongPrefs>('mahjong', {
      layout: 'turtle',
      highlightFree: true,
    }),
  );

  const saved = useSaved('mahjong');
  const [state, setState] = useState<MahjongState>(() => saved.get<MahjongState>('state', () => createMahjongState(prefs.layout)));
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hintPair, setHintPair] = useState<[number, number] | null>(null);
  const [elapsedSec, setElapsedSec] = useState(() => saved.get('sec', () => 0));
  const recordedRef = useRef(false);

  const activeTiles = useMemo(() => state.tiles.filter((t) => !t.removed), [state.tiles]);
  const remainingPairs = Math.floor(activeTiles.length / 2);

  const freeSet = useMemo(() => new Set(getFreeTileIds(state.tiles)), [state.tiles]);
  const availableMoves = useMemo(() => getAvailableMoves(state.tiles), [state.tiles]);

  // Board bounding box in half-tile units
  const bounds = useMemo(() => {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const t of state.tiles) {
      if (t.x < minX) minX = t.x;
      if (t.y < minY) minY = t.y;
      if (t.x + 2 > maxX) maxX = t.x + 2;
      if (t.y + 2 > maxY) maxY = t.y + 2;
    }
    return {
      minX,
      minY,
      width: Math.max(2, maxX - minX),
      height: Math.max(2, maxY - minY),
    };
  }, [state.tiles]);

  // Timer
  useEffect(() => {
    if (state.won || state.deadlocked || state.moves === 0) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.won, state.deadlocked, state.moves]);

  // Record win
  useEffect(() => {
    if (state.won && !recordedRef.current) {
      recordedRef.current = true;
      sfx.win();
      vibrate([30, 40, 60]);
      const score = Math.max(100, 1500 - elapsedSec * 2 - state.shuffles * 150);
      recordGameResult('mahjong', { won: true, timeSec: elapsedSec, score });
    }
  }, [state.won, elapsedSec, state.shuffles]);

  const startNewGame = useCallback((layout: MahjongLayout) => {
    recordedRef.current = false;
    setState(createMahjongState(layout));
    setSelectedId(null);
    setHintPair(null);
    setElapsedSec(0);
    sfx.tap();
  }, []);

  const updatePrefs = (patch: Partial<MahjongPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('mahjong', next);
    if (patch.layout && patch.layout !== prefs.layout) {
      startNewGame(patch.layout);
    }
  };

  const handleTileClick = (tile: MahjongTile) => {
    if (state.won || tile.removed) return;
    if (!freeSet.has(tile.id)) {
      sfx.lose();
      return;
    }

    setHintPair(null);

    if (selectedId === tile.id) {
      setSelectedId(null);
      sfx.tap();
      return;
    }

    if (selectedId !== null) {
      const prev = state.tiles.find((t) => t.id === selectedId);
      if (prev && tilesMatch(prev, tile)) {
        const next = removePair(state, prev.id, tile.id);
        setState(next);
        setSelectedId(null);
        if (!next.won) {
          sfx.clear();
          vibrate(14);
        }
        return;
      }
    }

    setSelectedId(tile.id);
    sfx.tap();
    vibrate(8);
  };

  const handleUndo = () => {
    if (state.history.length === 0) return;
    setState((curr) => undoMahjongMove(curr));
    setSelectedId(null);
    setHintPair(null);
    sfx.tap();
  };

  const handleHint = () => {
    const hint = getHintPair(state);
    if (!hint) return;
    setHintPair(hint);
    setSelectedId(null);
    sfx.flip();
  };

  const handleShuffle = () => {
    setState((curr) => shuffleRemaining(curr));
    setSelectedId(null);
    setHintPair(null);
    sfx.merge();
    vibrate(16);
  };

  const wins = loadGameStat('mahjong').wins;
  const tileWidthPct = (2 / bounds.width) * 100;
  const tileHeightPct = (2 / bounds.height) * 100;
  // Standard Mahjong tile aspect ratio is roughly 3:4 (width:height)
  const boardAspect = (bounds.width * 0.78) / bounds.height;

  useSave('mahjong', state.moves > 0 && !state.won, { state, sec: elapsedSec });
  return (
    <GameShell
      title="Mahjong Solitaire"
      accent="#d97706"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Pairs', value: remainingPairs },
        { label: 'Moves', value: availableMoves.length },
        { label: 'Time', value: formatTime(elapsedSec) },
        { label: 'Wins', value: wins },
      ]}
      controls={
        <div className="mj-controls">
          <button
            type="button"
            className="btn-secondary mj-ctrl-btn"
            onClick={handleUndo}
            disabled={state.history.length === 0 || state.won}
          >
            {t('ui.undo')}
          </button>
          <button
            type="button"
            className="btn-secondary mj-ctrl-btn"
            onClick={handleHint}
            disabled={availableMoves.length === 0 || state.won}
          >
            {t('ui.hint')}
          </button>
          <button
            type="button"
            className="btn-secondary mj-ctrl-btn"
            onClick={handleShuffle}
            disabled={state.won || activeTiles.length < 2}
          >
            {t('ui.shuffle')}
          </button>
        </div>
      }
      onRestart={() => startNewGame(prefs.layout)}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.layout')}</span>
            <div className="seg-group">
              {(['turtle', 'pyramid', 'arena'] as MahjongLayout[]).map((layout) => (
                <button
                  key={layout}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.layout === layout}
                  onClick={() => updatePrefs({ layout })}
                >
                  {LAYOUT_LABELS[layout]}
                </button>
              ))}
            </div>
          </div>
          <label className="setting-row setting-toggle">
            <span>Highlight free tiles</span>
            <input
              type="checkbox"
              checked={prefs.highlightFree}
              onChange={(e) => updatePrefs({ highlightFree: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Clear the board by matching pairs of identical free tiles. Any Flower matches any
            Flower, and any Season matches any Season.
          </p>
          <ul>
            <li>
              <strong>Free tile rule:</strong> A tile can be selected only if no tile rests on top
              of it and either its left or right side is completely open.
            </li>
            <li>
              <strong>No moves left?</strong> Use <strong>Shuffle</strong> to rearrange the
              remaining tiles into a fresh solvable layout, or <strong>Undo</strong> to step back.
            </li>
          </ul>
        </>
      }
    >
      <div className="mj-board-wrap">
        <div
          className="mj-board"
          style={{ aspectRatio: String(boardAspect) }}
          role="region"
          aria-label="Mahjong Solitaire board"
        >
          {activeTiles.map((tile) => {
            const free = freeSet.has(tile.id);
            const isSelected = selectedId === tile.id;
            const isHinted =
              hintPair !== null && (hintPair[0] === tile.id || hintPair[1] === tile.id);
            const leftPct = ((tile.x - bounds.minX) / bounds.width) * 100;
            const topPct = ((tile.y - bounds.minY) / bounds.height) * 100;
            const zIndex = tile.z * 1000 + Math.round(tile.y * 10) + (40 - Math.round(tile.x));

            return (
              <button
                key={tile.id}
                type="button"
                className={`mj-tile${free ? ' free' : ' blocked'}${prefs.highlightFree ? ' hl-free' : ''}${isSelected ? ' selected' : ''}${isHinted ? ' hinted' : ''}`}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${tileWidthPct}%`,
                  height: `${tileHeightPct}%`,
                  zIndex,
                  transform: `translate(${-tile.z * 3.5}px, ${-tile.z * 4.5}px)`,
                }}
                onClick={() => handleTileClick(tile)}
                aria-label={`${tile.face.label}${free ? '' : ' (blocked)'}`}
                aria-pressed={isSelected}
              >
                {renderTileFace(tile)}
              </button>
            );
          })}
        </div>

        {state.deadlocked && !state.won && (
          <div className="board-banner">
            <h2>{t('ui.noMovesLeft')}</h2>
            <p>
              {remainingPairs} {remainingPairs === 1 ? 'pair' : 'pairs'} remaining. Shuffle the
              board or undo your last move.
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={handleShuffle}>
                {t('ui.shuffle')}
              </button>
              {state.history.length > 0 && (
                <button type="button" className="btn-secondary" onClick={handleUndo}>
                  {t('ui.undo')}
                </button>
              )}
            </div>
          </div>
        )}

        {state.won && (
          <div className="board-banner">
            <h2>{t('ui.youWin')}</h2>
            <p>
              {LAYOUT_LABELS[state.layout]} · {t('ui.solvedIn', { time: formatTime(elapsedSec) })}
            </p>
            <div className="board-banner-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => startNewGame(prefs.layout)}
              >
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
