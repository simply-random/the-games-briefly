import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { getDailyRng, getDailyDate, isDailyCompleted, isDailyUrl, recordDailyCompletion } from '../../shared/daily';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  evaluateCage,
  formatCageLabel,
  generateKenKen,
  getCageBorders,
  getKenKenHint,
  getRowColConflicts,
  isKenKenSolved,
  type KenKenPuzzle,
  type KenKenSize,
} from './engine';

interface KenKenPrefs {
  size: KenKenSize;
  showConflicts: boolean;
}

function createEmptyGrid(size: number): number[][] {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

function createEmptyNotes(size: number): number[][][] {
  return Array.from({ length: size }, () => Array.from({ length: size }, () => []));
}

export function AppKenKen() {
  const t = useT();
  const [prefs, setPrefs] = useState<KenKenPrefs>(() =>
    loadGamePrefs<KenKenPrefs>('kenken', {
      size: 5,
      showConflicts: true,
    }),
  );
  const todayKey = useMemo(() => getDailyDate(), []);
  const [isDaily, setIsDaily] = useState(() => isDailyUrl());
  const [dailyDone, setDailyDone] = useState(() => isDailyCompleted('kenken', todayKey));
  const saved = useSaved('kenken', isDailyUrl() ? getDailyDate() : undefined);
  const [puzzle, setPuzzle] = useState<KenKenPuzzle>(() => saved.get<KenKenPuzzle>('puzzle', () =>
    isDailyUrl() ? generateKenKen(5, getDailyRng('kenken', getDailyDate())) : generateKenKen(prefs.size)));
  const [grid, setGrid] = useState<number[][]>(() => saved.get<number[][]>('grid', () => createEmptyGrid(isDailyUrl() ? 5 : prefs.size)));
  const [notes, setNotes] = useState<number[][][]>(() => saved.get<number[][][]>('notes', () => createEmptyNotes(isDailyUrl() ? 5 : prefs.size)));
  const [selected, setSelected] = useState<[number, number] | null>([0, 0]);
  const [notesMode, setNotesMode] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(() => saved.get('hintsUsed', () => 0));
  const [elapsed, setElapsed] = useState(() => saved.get('sec', () => 0));
  const [solved, setSolved] = useState(false);

  const startNew = useCallback((size: KenKenSize, daily = false) => {
    setPuzzle(daily ? generateKenKen(5, getDailyRng('kenken', todayKey)) : generateKenKen(size));
    const actualSize = daily ? 5 : size;
    setGrid(createEmptyGrid(actualSize));
    setNotes(createEmptyNotes(actualSize));
    setSelected([0, 0]);
    setNotesMode(false);
    setHintsUsed(0);
    setElapsed(0);
    setSolved(false);
  }, [todayKey]);

  const restart = useCallback(() => {
    startNew(prefs.size, isDaily);
    sfx.tap();
  }, [prefs.size, isDaily, startNew]);

  const updatePrefs = (patch: Partial<KenKenPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('kenken', next);
    if (patch.size && patch.size !== prefs.size) {
      setIsDaily(false);
      startNew(patch.size, false);
      sfx.tap();
    }
  };

  useEffect(() => {
    if (solved) return;
    const id = window.setInterval(() => {
      setElapsed((e) => e + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [solved, puzzle]);

  const conflicts = useMemo(() => getRowColConflicts(grid), [grid]);
  const cageStatuses = useMemo(
    () => puzzle.cages.map((cage) => evaluateCage(cage, grid)),
    [puzzle.cages, grid],
  );

  const labelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cage of puzzle.cages) {
      map.set(`${cage.labelCell[0]},${cage.labelCell[1]}`, formatCageLabel(cage));
    }
    return map;
  }, [puzzle.cages]);

  const handleComplete = useCallback(
    (nextGrid: number[][]) => {
      if (isKenKenSolved(puzzle, nextGrid)) {
        setSolved(true);
        sfx.win();
        vibrate([30, 40, 60]);
        if (isDaily) {
          recordDailyCompletion('kenken', todayKey);
          setDailyDone(true);
        }
        recordGameResult('kenken', { won: true, timeSec: elapsed, score: puzzle.size });
      }
    },
    [puzzle, elapsed, isDaily, todayKey],
  );

  const applyDigit = useCallback(
    (digit: number) => {
      if (solved || !selected) return;
      const [r, c] = selected;
      if (digit < 0 || digit > puzzle.size) return;

      if (digit === 0) {
        setGrid((prev) => {
          if (prev[r][c] === 0) return prev;
          const next = prev.map((row) => [...row]);
          next[r][c] = 0;
          return next;
        });
        setNotes((prev) => {
          if (prev[r][c].length === 0) return prev;
          const next = prev.map((row) => row.map((cell) => [...cell]));
          next[r][c] = [];
          return next;
        });
        sfx.tap();
        return;
      }

      if (notesMode) {
        setGrid((prev) => {
          if (prev[r][c] === 0) return prev;
          const next = prev.map((row) => [...row]);
          next[r][c] = 0;
          return next;
        });
        setNotes((prev) => {
          const next = prev.map((row) => row.map((cell) => [...cell]));
          const curr = next[r][c];
          if (curr.includes(digit)) {
            next[r][c] = curr.filter((d) => d !== digit);
          } else {
            next[r][c] = [...curr, digit].sort((a, b) => a - b);
          }
          return next;
        });
        sfx.tap();
        return;
      }

      const nextGrid = grid.map((row) => [...row]);
      nextGrid[r][c] = nextGrid[r][c] === digit ? 0 : digit;
      setGrid(nextGrid);
      setNotes((prev) => {
        const next = prev.map((row) => row.map((cell) => [...cell]));
        next[r][c] = [];
        return next;
      });
      sfx.flip();
      vibrate(8);
      handleComplete(nextGrid);
    },
    [solved, selected, puzzle.size, notesMode, grid, handleComplete],
  );

  const handleHint = () => {
    if (solved) return;
    const hint = getKenKenHint(puzzle, grid, selected);
    if (!hint) return;
    const nextGrid = grid.map((row) => [...row]);
    nextGrid[hint.r][hint.c] = hint.value;
    setGrid(nextGrid);
    setNotes((prev) => {
      const next = prev.map((row) => row.map((cell) => [...cell]));
      next[hint.r][hint.c] = [];
      return next;
    });
    setSelected([hint.r, hint.c]);
    setHintsUsed((h) => h + 1);
    sfx.merge();
    vibrate(14);
    handleComplete(nextGrid);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (solved) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) return;

      if (e.key >= '1' && e.key <= String(puzzle.size)) {
        e.preventDefault();
        applyDigit(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        applyDigit(0);
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setNotesMode((m) => !m);
      } else if (selected && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const [r, c] = selected;
        const nr =
          e.key === 'ArrowUp'
            ? (r + puzzle.size - 1) % puzzle.size
            : e.key === 'ArrowDown'
              ? (r + 1) % puzzle.size
              : r;
        const nc =
          e.key === 'ArrowLeft'
            ? (c + puzzle.size - 1) % puzzle.size
            : e.key === 'ArrowRight'
              ? (c + 1) % puzzle.size
              : c;
        setSelected([nr, nc]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [solved, puzzle.size, selected, applyDigit]);

  const wins = loadGameStat('kenken').wins;

  useSave('kenken', !solved && (grid.some((r) => r.some((d) => d > 0)) || notes.some((r) => r.some((c) => c.length > 0))), { puzzle, grid, notes, hintsUsed, sec: elapsed }, isDaily ? todayKey : undefined);
  return (
    <GameShell
      title="KenKen"
      accent="#06b6d4"
      iconUrl="./icon.svg"
      dailyBadge={isDaily ? { date: todayKey, completed: dailyDone } : undefined}
      pills={[
        { label: 'Grid', value: `${puzzle.size}×${puzzle.size}` },
        { label: 'Time', value: formatTime(elapsed) },
        { label: 'Hints', value: hintsUsed },
        { label: 'Wins', value: wins },
      ]}
      controls={
        <div className="kk-controls">
          <button
            type="button"
            className={`btn-secondary kk-tool-btn${notesMode ? ' active' : ''}`}
            aria-pressed={notesMode}
            onClick={() => {
              setNotesMode((m) => !m);
              sfx.tap();
            }}
          >
            {notesMode ? t('ui.notesOn') : t('ui.notesOff')}
          </button>
          <button
            type="button"
            className="btn-secondary kk-tool-btn"
            onClick={handleHint}
            disabled={solved}
          >
            {t('ui.hint')}
          </button>
        </div>
      }
      onRestart={restart}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.gridSize')}</span>
            <div className="seg-group">
              {([4, 5, 6] as KenKenSize[]).map((sz) => (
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
            <span>{t('ui.showConflicts')}</span>
            <input
              type="checkbox"
              checked={prefs.showConflicts}
              onChange={(e) => updatePrefs({ showConflicts: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Fill the {puzzle.size}×{puzzle.size} grid with digits 1–{puzzle.size} so that no digit
            repeats in any row or column.
          </p>
          <ul>
            <li>
              <strong>Cages:</strong> Each heavily outlined cage shows a target number and an
              operation (<code>+</code>, <code>−</code>, <code>×</code>, <code>÷</code>). The digits
              in the cage must combine to produce that target.
            </li>
            <li>
              <strong>Single cells:</strong> A clue with no operator gives the exact digit for that
              cell.
            </li>
            <li>
              <strong>Controls:</strong> Click a cell and use the number pad or keys <code>1</code>–
              <code>{puzzle.size}</code>. Press <code>N</code> to toggle pencil notes and{' '}
              <code>Backspace</code> to erase.
            </li>
          </ul>
        </>
      }
    >
      <div className="kk-board-wrap">
        <div
          className="kk-grid"
          style={{ '--kk-size': puzzle.size } as CSSProperties}
          role="grid"
          aria-label={`${puzzle.size} by ${puzzle.size} KenKen board`}
        >
          {grid.flatMap((row, r) =>
            row.map((val, c) => {
              const cageId = puzzle.cageMap[r][c];
              const cageStatus = cageStatuses[cageId];
              const borders = getCageBorders(puzzle.cageMap, r, c);
              const label = labelMap.get(`${r},${c}`);
              const isSelected = selected !== null && selected[0] === r && selected[1] === c;
              const isPeer =
                selected !== null && !isSelected && (selected[0] === r || selected[1] === c);
              const isConflict = prefs.showConflicts && conflicts[r][c];
              const isCageError = prefs.showConflicts && cageStatus === 'invalid';
              const isCageValid = cageStatus === 'valid' && !isConflict;
              const cellNotes = notes[r][c];

              const borderClasses = [
                borders.top ? 'b-top' : '',
                borders.right ? 'b-right' : '',
                borders.bottom ? 'b-bottom' : '',
                borders.left ? 'b-left' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`kk-cell ${borderClasses}${isSelected ? ' selected' : ''}${isPeer ? ' peer' : ''}${isConflict ? ' conflict' : ''}${isCageError ? ' cage-error' : ''}${isCageValid ? ' cage-valid' : ''}`}
                  onClick={() => {
                    setSelected([r, c]);
                    sfx.tap();
                  }}
                  aria-label={`Row ${r + 1} Column ${c + 1}${label ? `, clue ${label}` : ''}${val ? `, value ${val}` : ', empty'}`}
                >
                  {label && <span className="kk-clue">{label}</span>}
                  {val > 0 ? (
                    <span className="kk-val">{val}</span>
                  ) : cellNotes.length > 0 ? (
                    <span className="kk-notes">
                      {Array.from({ length: puzzle.size }, (_, idx) => {
                        const d = idx + 1;
                        return (
                          <span key={d} className="kk-note">
                            {cellNotes.includes(d) ? d : ''}
                          </span>
                        );
                      })}
                    </span>
                  ) : null}
                </button>
              );
            }),
          )}
        </div>

        {solved && (
          <div className="board-banner">
            <h2>{t('ui.puzzleSolved')}</h2>
            <p>
              {puzzle.size}×{puzzle.size} · {t('ui.solvedIn', { time: formatTime(elapsed) })}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={restart}>
                {t('ui.newGame')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="kk-numpad" role="group" aria-label="Number pad">
        {Array.from({ length: puzzle.size }, (_, i) => i + 1).map((d) => (
          <button
            key={d}
            type="button"
            className="kk-num-btn"
            onClick={() => applyDigit(d)}
            disabled={solved}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          className="kk-num-btn kk-erase-btn"
          onClick={() => applyDigit(0)}
          disabled={solved}
          aria-label={t('ui.erase')}
        >
          ⌫
        </button>
      </div>
    </GameShell>
  );
}
