import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDailyRng, getDailyDate, isDailyCompleted, isDailyUrl, recordDailyCompletion } from '../../shared/daily';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  generateNonogram,
  isColSatisfied,
  isNonogramSolved,
  isRowSatisfied,
  toggleNonoCell,
  type NonogramPuzzle,
  type NonoSize,
} from './engine';

interface NonoPrefs {
  size: NonoSize;
  showMistakes: boolean;
  autoCross: boolean;
}

export function AppNonogram() {
  const t = useT();
  const [prefs, setPrefs] = useState<NonoPrefs>(() =>
    loadGamePrefs<NonoPrefs>('nonogram', { size: 5, showMistakes: false, autoCross: true }),
  );
  const todayKey = useMemo(() => getDailyDate(), []);
  const [isDaily, setIsDaily] = useState(() => isDailyUrl());
  const [dailyDone, setDailyDone] = useState(() => isDailyCompleted('nonogram', todayKey));
  const saved = useSaved('nonogram', isDailyUrl() ? getDailyDate() : undefined);
  const [puzzle, setPuzzle] = useState<NonogramPuzzle>(() => saved.get<NonogramPuzzle>('puzzle', () =>
    isDailyUrl() ? generateNonogram(8, getDailyRng('nonogram', getDailyDate())) : generateNonogram(prefs.size)));
  const [tool, setTool] = useState<'fill' | 'cross'>('fill');
  const [won, setWon] = useState(false);
  const [elapsed, setElapsed] = useState(() => saved.get('sec', () => 0));
  const [bestTime, setBestTime] = useState(() => loadGameStat('nonogram').bestTimeSec);

  useEffect(() => {
    if (won) return;
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [won]);

  const restart = useCallback(
    (nextSize: NonoSize = prefs.size) => {
      if (nextSize !== prefs.size) {
        setIsDaily(false);
        const next = { ...prefs, size: nextSize };
        setPrefs(next);
        saveGamePrefs('nonogram', next);
        setPuzzle(generateNonogram(nextSize));
      } else if (isDaily) {
        setPuzzle(generateNonogram(8, getDailyRng('nonogram', todayKey)));
      } else {
        setPuzzle(generateNonogram(nextSize));
      }
      setWon(false);
      setElapsed(0);
      sfx.tap();
    },
    [prefs, isDaily, todayKey],
  );

  const updatePrefs = (patch: Partial<NonoPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('nonogram', next);
    if (patch.size && patch.size !== prefs.size) {
      setPuzzle(generateNonogram(patch.size));
      setWon(false);
      setElapsed(0);
    }
  };

  const applyCell = (r: number, c: number, activeTool: 'fill' | 'cross') => {
    if (won) return;
    setPuzzle((curr) => {
      const next = toggleNonoCell(curr, r, c, activeTool, prefs.autoCross);
      if (isNonogramSolved(next)) {
        setWon(true);
        sfx.win();
        vibrate([30, 40, 60]);
        if (isDaily) {
          recordDailyCompletion('nonogram', todayKey);
          setDailyDone(true);
        }
        const updated = recordGameResult('nonogram', { won: true, timeSec: elapsed });
        setBestTime(updated.bestTimeSec);
      } else {
        sfx.tap();
      }
      return next;
    });
  };

  const rowDone = Array.from({ length: puzzle.size }, (_, r) => isRowSatisfied(puzzle, r));
  const colDone = Array.from({ length: puzzle.size }, (_, c) => isColSatisfied(puzzle, c));

  useSave('nonogram', !won && puzzle.grid.some((r) => r.some((m) => m > 0)), { puzzle, sec: elapsed }, isDaily ? todayKey : undefined);
  return (
    <GameShell
      title="Nonogram"
      accent="#6366f1"
      iconUrl="./icon.svg"
      dailyBadge={isDaily ? { date: todayKey, completed: dailyDone } : undefined}
      pills={[
        { label: 'Time', value: formatTime(elapsed) },
        ...(bestTime !== undefined ? [{ label: 'Best', value: formatTime(bestTime) }] : []),
      ]}
      controls={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div className="seg-group" role="group" aria-label={t('ui.gridSize')}>
            {([5, 8, 10] as NonoSize[]).map((sz) => (
              <button
                key={sz}
                type="button"
                className="seg-btn"
                aria-pressed={prefs.size === sz}
                onClick={() => restart(sz)}
              >
                {sz}×{sz}
              </button>
            ))}
          </div>
          <div className="seg-group" role="group" aria-label="Tool">
            <button
              type="button"
              className="seg-btn"
              aria-pressed={tool === 'fill'}
              onClick={() => setTool('fill')}
            >
              ■ {t('ui.fill')}
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={tool === 'cross'}
              onClick={() => setTool('cross')}
            >
              × {t('ui.mark')}
            </button>
          </div>
        </div>
      }
      onRestart={() => restart(prefs.size)}
      settingsContent={
        <>
          <label className="setting-row setting-toggle">
            <span>{t('ui.autoCross')}</span>
            <input
              type="checkbox"
              checked={prefs.autoCross}
              onChange={(e) => updatePrefs({ autoCross: e.target.checked })}
            />
          </label>
          <label className="setting-row setting-toggle">
            <span>{t('ui.showMistakes')}</span>
            <input
              type="checkbox"
              checked={prefs.showMistakes}
              onChange={(e) => updatePrefs({ showMistakes: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>Use the number clues along each row and column to fill the right blocks of consecutive squares.</p>
          <ul>
            <li><strong>Clues:</strong> E.g. <code>2 1</code> means a run of 2 filled squares, at least one gap, then 1 filled square.</li>
            <li><strong>Marking ×:</strong> Right-click on desktop or switch to <strong>× Mark</strong> mode on mobile to rule out empty cells.</li>
          </ul>
        </>
      }
    >
      <div className="nono-wrap">
        <div
          className="nono-table"
          style={{
            gridTemplateColumns: `auto repeat(${puzzle.size}, minmax(0, 1fr))`,
          }}
        >
          {/* Top-left corner */}
          <div />
          {/* Column clues */}
          {puzzle.colClues.map((clues, c) => (
            <div key={`cc-${c}`} className={`nono-col-clue${colDone[c] ? ' done' : ''}`}>
              {clues.map((n, i) => (
                <span key={i}>{n}</span>
              ))}
            </div>
          ))}

          {/* Rows */}
          {puzzle.grid.flatMap((row, r) => [
            <div key={`rc-${r}`} className={`nono-row-clue${rowDone[r] ? ' done' : ''}`}>
              {puzzle.rowClues[r].map((n, i) => (
                <span key={i}>{n}</span>
              ))}
            </div>,
            ...row.map((cell, c) => {
              const isMistake = prefs.showMistakes && cell === 1 && !puzzle.solution[r][c];
              const classes = [
                'nono-cell',
                cell === 1 ? 'filled' : '',
                cell === 2 ? 'crossed' : '',
                isMistake ? 'mistake' : '',
                puzzle.size >= 8 && c === Math.floor(puzzle.size / 2) - 1 ? 'div-right' : '',
                puzzle.size >= 8 && r === Math.floor(puzzle.size / 2) - 1 ? 'div-bottom' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={classes}
                  onClick={() => applyCell(r, c, tool)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    applyCell(r, c, 'cross');
                  }}
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                >
                  {cell === 2 ? '×' : ''}
                </button>
              );
            }),
          ])}
        </div>

        {won && (
          <div className="board-banner">
            <h2>{t('ui.puzzleSolved')}</h2>
            <p>{t('ui.solvedIn', { time: formatTime(elapsed) })}</p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => restart(prefs.size)}>
                {t('ui.newGame')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
