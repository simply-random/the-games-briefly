import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyFloodColor,
  createFloodState,
  FLOOD_COLORS,
  getFloodedRegion,
  getFloodPercent,
  type FloodSize,
  type FloodState,
} from './engine';

interface FloodPrefs {
  size: FloodSize;
  showSymbols: boolean;
}

export function AppFloodIt() {
  const t = useT();
  const [prefs, setPrefs] = useState<FloodPrefs>(() =>
    loadGamePrefs<FloodPrefs>('floodit', {
      size: 14,
      showSymbols: false,
    }),
  );
  const saved = useSaved('floodit');
  const [state, setState] = useState<FloodState>(() => saved.get<FloodState>('state', () => createFloodState(prefs.size, 6)));
  const [history, setHistory] = useState<FloodState[]>(() => saved.get<FloodState[]>('history', () => []));

  const startNew = useCallback((size: FloodSize) => {
    setState(createFloodState(size, 6));
    setHistory([]);
  }, []);

  const restart = useCallback(() => {
    startNew(prefs.size);
    sfx.tap();
  }, [prefs.size, startNew]);

  const updatePrefs = (patch: Partial<FloodPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('floodit', next);
    if (patch.size && patch.size !== prefs.size) {
      startNew(patch.size);
      sfx.tap();
    }
  };

  const handlePickColor = useCallback(
    (color: number) => {
      if (state.status !== 'playing') return;
      if (state.grid[0][0] === color) return;
      const next = applyFloodColor(state, color);
      if (next === state) return;
      setHistory((h) => [...h, state]);
      setState(next);

      if (next.status === 'won') {
        sfx.win();
        vibrate([30, 40, 60]);
        recordGameResult('floodit', {
          won: true,
          score: Math.max(1, next.maxMoves - next.moves + 1),
        });
      } else if (next.status === 'lost') {
        sfx.lose();
        vibrate(40);
        recordGameResult('floodit', { won: false, score: 0 });
      } else {
        sfx.flip();
        vibrate(10);
      }
    },
    [state],
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    sfx.tap();
  }, [history]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) return;

      if (e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        handlePickColor(Number(e.key) - 1);
      } else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePickColor, handleUndo]);

  const floodedRegion = useMemo(() => getFloodedRegion(state.grid), [state.grid]);
  const floodedPct = useMemo(() => getFloodPercent(state.grid), [state.grid]);
  const currentColor = state.grid[0][0];
  const wins = loadGameStat('floodit').wins;

  useSave('floodit', state.moves > 0 && state.status === 'playing', { state, history: history });
  return (
    <GameShell
      title="Flood-It"
      accent="#8b5cf6"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Moves', value: `${state.moves}/${state.maxMoves}` },
        { label: 'Flooded', value: `${floodedPct}%` },
        { label: 'Wins', value: wins },
      ]}
      controls={
        <button
          type="button"
          className="btn-secondary fl-undo-btn"
          onClick={handleUndo}
          disabled={history.length === 0}
        >
          {t('ui.undo')}
        </button>
      }
      onRestart={restart}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.boardSize')}</span>
            <div className="seg-group">
              {([10, 14, 18] as FloodSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.size === sz}
                  onClick={() => updatePrefs({ size: sz })}
                >
                  {sz}×{sz}
                </button>
              ))}
            </div>
          </div>
          <label className="setting-row setting-toggle">
            <span>Show color symbols</span>
            <input
              type="checkbox"
              checked={prefs.showSymbols}
              onChange={(e) => updatePrefs({ showSymbols: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Flood the entire board with a single color within the move limit, starting from the
            top-left corner.
          </p>
          <ul>
            <li>
              <strong>How to play:</strong> Pick a color swatch below the board (or tap any cell of
              that color directly on the board) to flood your connected top-left region with that
              color.
            </li>
            <li>
              <strong>Shortcuts:</strong> Press keys <code>1</code>–<code>6</code> to pick a color,
              or <code>Z</code> / <code>Backspace</code> to undo.
            </li>
          </ul>
        </>
      }
    >
      <div className="fl-progress-bar" aria-hidden="true">
        <div
          className="fl-progress-fill"
          style={{
            width: `${floodedPct}%`,
            background: FLOOD_COLORS[currentColor].hex,
          }}
        />
      </div>

      <div className="fl-board-wrap">
        <div
          className="fl-grid"
          style={{ '--fl-size': state.size } as CSSProperties}
          role="grid"
          aria-label={`${state.size} by ${state.size} Flood-It board`}
        >
          {state.grid.flatMap((row, r) =>
            row.map((colorIdx, c) => {
              const def = FLOOD_COLORS[colorIdx];
              const isOrigin = r === 0 && c === 0;
              const isFlooded = floodedRegion[r][c];
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`fl-cell${isOrigin ? ' origin' : ''}${isFlooded ? ' flooded' : ''}`}
                  style={{ backgroundColor: def.hex }}
                  onClick={() => handlePickColor(colorIdx)}
                  disabled={state.status !== 'playing'}
                  aria-label={`Row ${r + 1} Column ${c + 1}, ${def.name}`}
                >
                  {isOrigin ? (
                    <span className="fl-origin-dot" />
                  ) : prefs.showSymbols ? (
                    <span className="fl-cell-symbol">{def.symbol}</span>
                  ) : null}
                </button>
              );
            }),
          )}
        </div>

        {state.status !== 'playing' && (
          <div className="board-banner">
            <h2>{state.status === 'won' ? t('ui.youWin') : t('ui.noMovesLeft')}</h2>
            <p>
              {state.status === 'won'
                ? t('ui.movesCount', { moves: `${state.moves}/${state.maxMoves}` })
                : `${floodedPct}%`}
            </p>
            <div className="board-banner-actions">
              {state.status === 'lost' && history.length > 0 && (
                <button type="button" className="btn-secondary" onClick={handleUndo}>
                  {t('ui.undo')}
                </button>
              )}
              <button type="button" className="btn-primary" onClick={restart}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="fl-swatches" role="group" aria-label="Color swatches">
        {FLOOD_COLORS.slice(0, state.numColors).map((def) => {
          const isCurrent = def.id === currentColor;
          return (
            <button
              key={def.id}
              type="button"
              className={`fl-swatch${isCurrent ? ' active' : ''}`}
              style={{ backgroundColor: def.hex }}
              onClick={() => handlePickColor(def.id)}
              disabled={state.status !== 'playing' || isCurrent}
              aria-label={`${def.name}${isCurrent ? ' (current)' : ''}`}
              title={`${def.name} (${def.id + 1})`}
            >
              <span className="fl-swatch-label">
                {prefs.showSymbols ? def.symbol : def.id + 1}
              </span>
            </button>
          );
        })}
      </div>
    </GameShell>
  );
}
