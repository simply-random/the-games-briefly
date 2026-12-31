import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  countLitCells,
  createLightsOutState,
  getLightsOutHint,
  resetLightsOutBoard,
  toggleLightsOutCell,
  type LightsOutSize,
  type LightsOutState,
} from './engine';

interface LightsOutPrefs {
  size: LightsOutSize;
}

const SIZE_LABELS: Record<LightsOutSize, string> = {
  4: '4×4',
  5: '5×5',
  6: '6×6',
};

export function AppLightsOut() {
  const t = useT();
  const [prefs, setPrefs] = useState<LightsOutPrefs>(() =>
    loadGamePrefs<LightsOutPrefs>('lightsout', { size: 5 }),
  );

  const saved = useSaved('lightsout');
  const [state, setState] = useState<LightsOutState>(() => saved.get<LightsOutState>('state', () => createLightsOutState(prefs.size)));
  const [hintCell, setHintCell] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(() => saved.get('sec', () => 0));
  const recordedRef = useRef(false);

  const startNewPuzzle = useCallback((size: LightsOutSize) => {
    recordedRef.current = false;
    setState(createLightsOutState(size));
    setHintCell(null);
    setElapsedSec(0);
    sfx.tap();
  }, []);

  const updatePrefs = (patch: Partial<LightsOutPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('lightsout', next);
    if (patch.size && patch.size !== prefs.size) {
      startNewPuzzle(patch.size);
    }
  };

  useEffect(() => {
    if (state.won || state.moves === 0) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.won, state.moves]);

  useEffect(() => {
    if (state.won && !recordedRef.current) {
      recordedRef.current = true;
      sfx.win();
      vibrate([30, 40, 60]);
      const parBonus = Math.max(0, (state.par - state.moves + 5) * 40);
      const score = Math.max(100, state.size * 150 + parBonus);
      recordGameResult('lightsout', { won: true, timeSec: elapsedSec, score });
    }
  }, [state.won, state.size, state.par, state.moves, elapsedSec]);

  const handleCellClick = (index: number) => {
    if (state.won) return;
    const next = toggleLightsOutCell(state, index);
    setState(next);
    setHintCell(null);
    if (!next.won) {
      sfx.flip();
      vibrate(10);
    }
  };

  const handleResetBoard = () => {
    setState((curr) => resetLightsOutBoard(curr));
    setHintCell(null);
    setElapsedSec(0);
    sfx.tap();
  };

  const handleHint = () => {
    const hint = getLightsOutHint(state);
    if (hint === null) return;
    setHintCell(hint);
    sfx.tap();
  };

  const litCount = countLitCells(state.grid);
  const wins = loadGameStat('lightsout').wins;

  useSave('lightsout', state.moves > 0 && !state.won, { state, sec: elapsedSec });
  return (
    <GameShell
      title="Lights Out"
      accent="#eab308"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Moves', value: state.moves },
        { label: 'Par', value: state.par },
        { label: 'Lit', value: litCount },
        { label: 'Wins', value: wins },
      ]}
      controls={
        <div className="lo-controls">
          <button
            type="button"
            className="btn-secondary lo-ctrl-btn"
            onClick={handleHint}
            disabled={state.won}
          >
            {t('ui.hint')}
          </button>
          <button
            type="button"
            className="btn-secondary lo-ctrl-btn"
            onClick={handleResetBoard}
            disabled={state.moves === 0 && !state.won}
          >
            {t('ui.reset')}
          </button>
          <button
            type="button"
            className="btn-secondary lo-ctrl-btn"
            onClick={() => startNewPuzzle(prefs.size)}
          >
            {t('ui.newGame')}
          </button>
        </div>
      }
      onRestart={() => startNewPuzzle(prefs.size)}
      settingsContent={
        <div className="setting-row">
          <span>{t('ui.gridSize')}</span>
          <div className="seg-group">
            {([4, 5, 6] as LightsOutSize[]).map((sz) => (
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
      }
      helpContent={
        <>
          <p>
            Turn off every light on the grid. Clicking or tapping any cell toggles that light and
            its 4 orthogonal neighbors (up, down, left, right).
          </p>
          <ul>
            <li>
              <strong>Guaranteed solvable:</strong> Every puzzle is generated from an all-off board,
              so a solution always exists within the <strong>Par</strong> move count.
            </li>
            <li>
              <strong>Hint:</strong> Highlights a cell that brings you closer to turning all lights
              off.
            </li>
          </ul>
        </>
      }
    >
      <div className="lo-board-wrap">
        <div
          className={`lo-grid size-${state.size}`}
          style={{
            gridTemplateColumns: `repeat(${state.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${state.size}, minmax(0, 1fr))`,
          }}
          role="grid"
          aria-label={`${state.size} by ${state.size} Lights Out grid`}
        >
          {state.grid.map((isLit, idx) => {
            const r = Math.floor(idx / state.size) + 1;
            const c = (idx % state.size) + 1;
            const isHint = hintCell === idx;
            return (
              <button
                key={idx}
                type="button"
                className={`lo-cell${isLit ? ' lit' : ' off'}${isHint ? ' hinted' : ''}`}
                onClick={() => handleCellClick(idx)}
                aria-label={`Row ${r} Column ${c}, ${isLit ? 'lit' : 'off'}`}
                aria-pressed={isLit}
              >
                <span className="lo-bulb" />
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
                onClick={() => startNewPuzzle(prefs.size)}
              >
                {t('ui.newGame')}
              </button>
              <button type="button" className="btn-secondary" onClick={handleResetBoard}>
                {t('ui.restart')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
