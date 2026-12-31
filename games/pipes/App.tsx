import { useCallback, useEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  DIR_E,
  DIR_N,
  DIR_S,
  DIR_W,
  generatePipesPuzzle,
  rotatePipeTile,
  togglePipeLock,
  type PipesSize,
  type PipesState,
} from './engine';

interface PipesPrefs {
  size: PipesSize;
}

function bitCount(mask: number): number {
  let c = 0;
  let m = mask & 15;
  while (m) {
    c += m & 1;
    m >>= 1;
  }
  return c;
}

function PipeSvg({
  mask,
  powered,
  isCenter,
}: {
  mask: number;
  powered: boolean;
  isCenter: boolean;
}) {
  const isTerminal = !isCenter && bitCount(mask) === 1;
  const pipeClass = powered ? 'pipe-stroke powered' : 'pipe-stroke';
  const coreClass = powered ? 'pipe-core powered' : 'pipe-core';

  return (
    <svg viewBox="0 0 64 64" className="pipe-svg" aria-hidden="true">
      {(mask & DIR_N) !== 0 && <line x1="32" y1="32" x2="32" y2="0" className={pipeClass} />}
      {(mask & DIR_E) !== 0 && <line x1="32" y1="32" x2="64" y2="32" className={pipeClass} />}
      {(mask & DIR_S) !== 0 && <line x1="32" y1="32" x2="32" y2="64" className={pipeClass} />}
      {(mask & DIR_W) !== 0 && <line x1="32" y1="32" x2="0" y2="32" className={pipeClass} />}

      {(mask & DIR_N) !== 0 && <line x1="32" y1="32" x2="32" y2="0" className={coreClass} />}
      {(mask & DIR_E) !== 0 && <line x1="32" y1="32" x2="64" y2="32" className={coreClass} />}
      {(mask & DIR_S) !== 0 && <line x1="32" y1="32" x2="32" y2="64" className={coreClass} />}
      {(mask & DIR_W) !== 0 && <line x1="32" y1="32" x2="0" y2="32" className={coreClass} />}

      {isCenter ? (
        <>
          <circle cx="32" cy="32" r="14" className="pipe-source-outer" />
          <circle cx="32" cy="32" r="7" className="pipe-source-inner" />
        </>
      ) : isTerminal ? (
        <circle
          cx="32"
          cy="32"
          r="10"
          className={powered ? 'pipe-node powered' : 'pipe-node'}
        />
      ) : (
        <circle
          cx="32"
          cy="32"
          r="6.5"
          className={powered ? 'pipe-joint powered' : 'pipe-joint'}
        />
      )}
    </svg>
  );
}

export function AppPipes() {
  const t = useT();
  const [prefs, setPrefs] = useState<PipesPrefs>(() =>
    loadGamePrefs<PipesPrefs>('pipes', { size: 7 }),
  );
  const saved = useSaved('pipes');
  const [state, setState] = useState<PipesState>(() => saved.get<PipesState>('state', () => generatePipesPuzzle(prefs.size)));
  const [lockMode, setLockMode] = useState(false);
  const [elapsed, setElapsed] = useState(() => saved.get('sec', () => 0));

  const startNew = useCallback((size: PipesSize) => {
    setState(generatePipesPuzzle(size));
    setLockMode(false);
    setElapsed(0);
  }, []);

  const restart = useCallback(() => {
    startNew(prefs.size);
    sfx.tap();
  }, [prefs.size, startNew]);

  const updatePrefs = (patch: Partial<PipesPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('pipes', next);
    if (patch.size && patch.size !== prefs.size) {
      startNew(patch.size);
      sfx.tap();
    }
  };

  useEffect(() => {
    if (state.solved) return;
    const id = window.setInterval(() => {
      setElapsed((e) => e + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.solved, state.size, state.totalCount]);

  const handleTileClick = (r: number, c: number) => {
    if (state.solved) return;
    if (lockMode) {
      setState((curr) => togglePipeLock(curr, r, c));
      sfx.flag();
      vibrate(8);
      return;
    }
    const next = rotatePipeTile(state, r, c);
    if (next === state) {
      sfx.tap();
      return;
    }
    setState(next);
    if (next.solved) {
      sfx.win();
      vibrate([30, 40, 60]);
      recordGameResult('pipes', { won: true, timeSec: elapsed, score: next.moves });
    } else if (next.poweredCount > state.poweredCount) {
      sfx.merge();
      vibrate(10);
    } else {
      sfx.flip();
      vibrate(6);
    }
  };

  const handleContextMenu = (e: MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (state.solved) return;
    setState((curr) => togglePipeLock(curr, r, c));
    sfx.flag();
    vibrate(8);
  };

  const wins = loadGameStat('pipes').wins;

  useSave('pipes', state.moves > 0 && !state.solved, { state, sec: elapsed });
  return (
    <GameShell
      title="Pipes"
      accent="#10b981"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Powered', value: `${state.poweredCount}/${state.totalCount}` },
        { label: 'Moves', value: state.moves },
        { label: 'Time', value: formatTime(elapsed) },
        { label: 'Wins', value: wins },
      ]}
      controls={
        <button
          type="button"
          className={`btn-secondary pipe-lock-btn${lockMode ? ' active' : ''}`}
          aria-pressed={lockMode}
          onClick={() => {
            setLockMode((m) => !m);
            sfx.tap();
          }}
        >
          {`${t('ui.mark')}: ${lockMode ? t('ui.on') : t('ui.off')}`}
        </button>
      }
      onRestart={restart}
      settingsContent={
        <div className="setting-row">
          <span>{t('ui.gridSize')}</span>
          <div className="seg-group">
            {([5, 7, 9] as PipesSize[]).map((sz) => (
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
      }
      helpContent={
        <>
          <p>
            Rotate the pipe tiles so that power flows from the glowing center source to every tile
            on the board.
          </p>
          <ul>
            <li>
              <strong>Rotate:</strong> Click or tap any tile to rotate it 90° clockwise.
            </li>
            <li>
              <strong>Lock / Pin:</strong> Right-click a tile (or toggle <em>Pin</em> mode on touch
              screens) to lock tiles you&apos;ve finished so you don&apos;t accidentally turn them.
            </li>
            <li>
              <strong>Guaranteed solvable:</strong> Every puzzle is generated as a connected
              spanning tree from the center.
            </li>
          </ul>
        </>
      }
    >
      <div className="pipe-board-wrap">
        <div
          className="pipe-grid"
          style={{ '--pipe-size': state.size } as CSSProperties}
          role="grid"
          aria-label={`${state.size} by ${state.size} Pipes board`}
        >
          {state.grid.flatMap((row, r) =>
            row.map((tile, c) => {
              const isCenter = r === state.center[0] && c === state.center[1];
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`pipe-cell${tile.powered ? ' powered' : ''}${tile.locked ? ' locked' : ''}${isCenter ? ' center' : ''}`}
                  onClick={() => handleTileClick(r, c)}
                  onContextMenu={(e) => handleContextMenu(e, r, c)}
                  aria-label={`Row ${r + 1} Column ${c + 1}${isCenter ? ', power source' : ''}${tile.powered ? ', powered' : ''}${tile.locked ? ', locked' : ''}`}
                >
                  <PipeSvg mask={tile.mask} powered={tile.powered} isCenter={isCenter} />
                  {tile.locked && <span className="pipe-pin" aria-hidden="true" />}
                </button>
              );
            }),
          )}
        </div>

        {state.solved && (
          <div className="board-banner">
            <h2>{t('ui.puzzleSolved')}</h2>
            <p>
              {t('ui.movesCount', { moves: state.moves })} · {t('ui.solvedIn', { time: formatTime(elapsed) })}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={restart}>
                {t('ui.newGame')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
