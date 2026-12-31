import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  canSlideIndex,
  countCorrectTiles,
  createFifteenState,
  slideDirection,
  slideTileAt,
  type FifteenSize,
  type FifteenState,
  type SlideDirection,
} from './engine';

interface FifteenPrefs {
  size: FifteenSize;
  highlightCorrect: boolean;
}

const SIZE_LABELS: Record<FifteenSize, string> = {
  3: '3×3',
  4: '4×4',
  5: '5×5',
};

export function AppFifteen() {
  const t = useT();
  const [prefs, setPrefs] = useState<FifteenPrefs>(() =>
    loadGamePrefs<FifteenPrefs>('fifteen', {
      size: 4,
      highlightCorrect: true,
    }),
  );

  const saved = useSaved('fifteen');
  const [state, setState] = useState<FifteenState>(() => saved.get<FifteenState>('state', () => createFifteenState(prefs.size)));
  const [elapsedSec, setElapsedSec] = useState(() => saved.get('sec', () => 0));
  const recordedRef = useRef(false);

  const startNewGame = useCallback((size: FifteenSize) => {
    recordedRef.current = false;
    setState(createFifteenState(size));
    setElapsedSec(0);
    sfx.tap();
  }, []);

  const updatePrefs = (patch: Partial<FifteenPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('fifteen', next);
    if (patch.size && patch.size !== prefs.size) {
      startNewGame(patch.size);
    }
  };

  // Timer runs once the first move has been made until win
  useEffect(() => {
    if (state.won || state.moves === 0) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.won, state.moves]);

  // Record win
  useEffect(() => {
    if (state.won && !recordedRef.current) {
      recordedRef.current = true;
      sfx.win();
      vibrate([30, 40, 60]);
      const score = Math.max(100, state.size * 500 - state.moves * 4 - elapsedSec * 2);
      recordGameResult('fifteen', { won: true, timeSec: elapsedSec, score });
    }
  }, [state.won, state.size, state.moves, elapsedSec]);

  const handleTileClick = useCallback(
    (index: number) => {
      if (state.won) return;
      const next = slideTileAt(state, index);
      if (next === state) return;
      setState(next);
      if (!next.won) {
        sfx.tap();
        vibrate(10);
      }
    },
    [state],
  );

  const handleDir = useCallback(
    (dir: SlideDirection) => {
      if (state.won) return;
      setState((curr) => {
        const next = slideDirection(curr, dir);
        if (next !== curr && !next.won) {
          sfx.tap();
          vibrate(8);
        }
        return next;
      });
    },
    [state.won],
  );

  // Arrow keys & WASD
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (state.won) return;
      const key = e.key.toLowerCase();
      let dir: SlideDirection | null = null;
      if (e.key === 'ArrowUp' || key === 'w') dir = 'up';
      else if (e.key === 'ArrowDown' || key === 's') dir = 'down';
      else if (e.key === 'ArrowLeft' || key === 'a') dir = 'left';
      else if (e.key === 'ArrowRight' || key === 'd') dir = 'right';

      if (dir) {
        e.preventDefault();
        handleDir(dir);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.won, handleDir]);

  const stat = loadGameStat('fifteen');
  const correctCount = countCorrectTiles(state.board);
  const totalTiles = state.size * state.size - 1;

  useSave('fifteen', state.moves > 0 && !state.won, { state, sec: elapsedSec });
  return (
    <GameShell
      title="15-Puzzle"
      accent="#f59e0b"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Moves', value: state.moves },
        { label: 'Time', value: formatTime(elapsedSec) },
        { label: 'Placed', value: `${correctCount}/${totalTiles}` },
        {
          label: 'Best',
          value: stat.bestTimeSec !== undefined ? formatTime(stat.bestTimeSec) : '—',
        },
      ]}
      controls={
        <div className="seg-group" role="group" aria-label={t('ui.gridSize')}>
          {([3, 4, 5] as FifteenSize[]).map((sz) => (
            <button
              key={sz}
              type="button"
              className="seg-btn"
              aria-pressed={prefs.size === sz}
              onClick={() => updatePrefs({ size: sz })}
            >
              {SIZE_LABELS[sz]}
            </button>
          ))}
        </div>
      }
      onRestart={() => startNewGame(prefs.size)}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.gridSize')}</span>
            <div className="seg-group">
              {([3, 4, 5] as FifteenSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.size === sz}
                  onClick={() => updatePrefs({ size: sz })}
                >
                  {SIZE_LABELS[sz]}
                </button>
              ))}
            </div>
          </div>
          <label className="setting-row setting-toggle">
            <span>Highlight correctly placed tiles</span>
            <input
              type="checkbox"
              checked={prefs.highlightCorrect}
              onChange={(e) => updatePrefs({ highlightCorrect: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Slide the numbered tiles into order from <strong>1</strong> to{' '}
            <strong>{totalTiles}</strong> with the empty space in the bottom-right corner.
          </p>
          <ul>
            <li>
              <strong>Multi-tile slide:</strong> Click or tap any tile in the same row or column as
              the blank space to slide the whole line at once.
            </li>
            <li>
              <strong>Keyboard:</strong> Use the <strong>Arrow keys</strong> or{' '}
              <strong>WASD</strong> to slide adjacent tiles into the empty space.
            </li>
          </ul>
        </>
      }
    >
      <div className="f15-board-wrap">
        <div
          className={`f15-grid size-${state.size}`}
          style={{
            gridTemplateColumns: `repeat(${state.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${state.size}, minmax(0, 1fr))`,
          }}
          role="grid"
          aria-label={`${state.size} by ${state.size} sliding puzzle`}
        >
          {state.board.map((val, idx) => {
            if (val === 0) {
              return <div key="blank" className="f15-blank" aria-hidden="true" />;
            }
            const movable = !state.won && canSlideIndex(state.board, state.size, idx);
            const inPlace = val === idx + 1;
            return (
              <button
                key={val}
                type="button"
                className={`f15-tile${movable ? ' movable' : ''}${inPlace && prefs.highlightCorrect ? ' correct' : ''}`}
                onClick={() => handleTileClick(idx)}
                disabled={!movable}
                aria-label={`Tile ${val}${inPlace ? ', in correct position' : ''}`}
              >
                {val}
              </button>
            );
          })}
        </div>

        {state.won && (
          <div className="board-banner">
            <h2>{t('ui.puzzleSolved')}</h2>
            <p>
              {t('ui.movesCount', { moves: state.moves })} · {t('ui.solvedIn', { time: formatTime(elapsedSec) })}
            </p>
            <div className="board-banner-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => startNewGame(prefs.size)}
              >
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="f15-hint-text">Tip: Click any tile in the blank&apos;s row or column, or use Arrow keys / WASD</div>
    </GameShell>
  );
}
