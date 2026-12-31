import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDailyRng, getDailyDate, isDailyCompleted, isDailyUrl, recordDailyCompletion } from '../../shared/daily';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/Icon';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  generateSudoku,
  getConflicts,
  isSolved,
  type SudokuDifficulty,
  type SudokuPuzzle,
} from './engine';

interface SudokuPrefs {
  difficulty: SudokuDifficulty;
  showConflicts: boolean;
  highlightMatching: boolean;
  autoClearNotes: boolean;
}

export function AppSudoku() {
  const t = useT();
  const [prefs, setPrefs] = useState<SudokuPrefs>(() =>
    loadGamePrefs<SudokuPrefs>('sudoku', {
      difficulty: 'easy',
      showConflicts: true,
      highlightMatching: true,
      autoClearNotes: true,
    }),
  );
  const todayKey = useMemo(() => getDailyDate(), []);
  const [isDaily, setIsDaily] = useState(() => isDailyUrl());
  const [dailyDone, setDailyDone] = useState(() => isDailyCompleted('sudoku', todayKey));
  const difficulty = prefs.difficulty;
  const saved = useSaved('sudoku', isDailyUrl() ? getDailyDate() : undefined);
  const [puzzle, setPuzzle] = useState<SudokuPuzzle>(() => saved.get<SudokuPuzzle>('puzzle', () =>
    isDailyUrl() ? generateSudoku('medium', getDailyRng('sudoku', getDailyDate())) : generateSudoku(prefs.difficulty)));
  const [selected, setSelected] = useState<[number, number] | null>([0, 0]);
  const [noteMode, setNoteMode] = useState(false);
  const [won, setWon] = useState(false);
  const [elapsed, setElapsed] = useState(() => saved.get('sec', () => 0));
  const [bestTime, setBestTime] = useState(() => loadGameStat('sudoku').bestTimeSec);

  const updatePrefs = (patch: Partial<SudokuPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('sudoku', next);
    if (patch.difficulty && patch.difficulty !== prefs.difficulty) {
      setIsDaily(false);
      setPuzzle(generateSudoku(patch.difficulty));
      setSelected([0, 0]);
      setWon(false);
      setElapsed(0);
    }
  };

  useEffect(() => {
    if (won) return;
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [won]);

  const conflicts = useMemo(() => getConflicts(puzzle.board), [puzzle.board]);
  const counts = useMemo(() => {
    const c = Array(10).fill(0);
    for (const row of puzzle.board) {
      for (const v of row) if (v > 0) c[v]++;
    }
    return c;
  }, [puzzle.board]);

  const restart = useCallback(
    (diff: SudokuDifficulty = difficulty) => {
      if (diff !== difficulty) {
        setIsDaily(false);
        const next = { ...prefs, difficulty: diff };
        setPrefs(next);
        saveGamePrefs('sudoku', next);
        setPuzzle(generateSudoku(diff));
      } else if (isDaily) {
        setPuzzle(generateSudoku('medium', getDailyRng('sudoku', todayKey)));
      } else {
        setPuzzle(generateSudoku(diff));
      }
      setSelected([0, 0]);
      setWon(false);
      setElapsed(0);
      sfx.tap();
    },
    [difficulty, prefs, isDaily, todayKey],
  );

  const placeNumber = useCallback(
    (num: number) => {
      if (won || !selected) return;
      const [r, c] = selected;
      if (puzzle.given[r][c]) return;

      setPuzzle((prev) => {
        if (noteMode && num > 0) {
          const notes = prev.notes.map((row) => row.map((arr) => [...arr]));
          const list = notes[r][c];
          const idx = list.indexOf(num);
          if (idx >= 0) list.splice(idx, 1);
          else list.push(num);
          sfx.tap();
          return { ...prev, notes };
        }

        const board = prev.board.map((row) => [...row]);
        const notes = prev.notes.map((row) => row.map((arr) => [...arr]));
        board[r][c] = num;
        if (num > 0) {
          notes[r][c] = [];
          if (prefs.autoClearNotes) {
            const br = Math.floor(r / 3) * 3;
            const bc = Math.floor(c / 3) * 3;
            for (let i = 0; i < 9; i++) {
              notes[r][i] = notes[r][i].filter((n) => n !== num);
              notes[i][c] = notes[i][c].filter((n) => n !== num);
            }
            for (let dr = 0; dr < 3; dr++) {
              for (let dc = 0; dc < 3; dc++) {
                notes[br + dr][bc + dc] = notes[br + dr][bc + dc].filter((n) => n !== num);
              }
            }
          }
        }

        if (isSolved(board)) {
          setWon(true);
          sfx.win();
          vibrate([30, 40, 60]);
          if (isDaily) {
            recordDailyCompletion('sudoku', todayKey);
            setDailyDone(true);
          }
          const updated = recordGameResult('sudoku', { won: true, timeSec: elapsed });
          setBestTime(updated.bestTimeSec);
        } else {
          sfx.tap();
        }
        return { ...prev, board, notes };
      });
    },
    [won, selected, puzzle.given, noteMode, elapsed, prefs.autoClearNotes, isDaily, todayKey],
  );

  const giveHint = () => {
    if (won || !selected) return;
    const [r, c] = selected;
    if (puzzle.given[r][c]) return;
    const correct = puzzle.solution[r][c];
    setNoteMode(false);
    setPuzzle((prev) => {
      const board = prev.board.map((row) => [...row]);
      const notes = prev.notes.map((row) => row.map((arr) => [...arr]));
      board[r][c] = correct;
      notes[r][c] = [];
      if (isSolved(board)) {
        setWon(true);
        sfx.win();
        if (isDaily) {
          recordDailyCompletion('sudoku', todayKey);
          setDailyDone(true);
        }
        const updated = recordGameResult('sudoku', { won: true, timeSec: elapsed });
        setBestTime(updated.bestTimeSec);
      } else {
        sfx.merge();
      }
      return { ...prev, board, notes };
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key >= '1' && e.key <= '9') {
        placeNumber(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        placeNumber(0);
      } else if (e.key === 'n' || e.key === 'N') {
        setNoteMode((m) => !m);
      } else if (selected) {
        const [r, c] = selected;
        if (e.key === 'ArrowUp') { e.preventDefault(); setSelected([(r + 8) % 9, c]); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); setSelected([(r + 1) % 9, c]); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); setSelected([r, (c + 8) % 9]); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); setSelected([r, (c + 1) % 9]); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [placeNumber, selected]);

  const selVal = selected ? puzzle.board[selected[0]][selected[1]] : 0;

  useSave('sudoku', !won && puzzle.board.some((r, i) => r.some((d, j) => (d > 0 && !puzzle.given[i][j]) || puzzle.notes[i][j].length > 0)), { puzzle, sec: elapsed }, isDaily ? todayKey : undefined);
  return (
    <GameShell
      title="Sudoku"
      accent="#38bdf8"
      iconUrl="./icon.svg"
      dailyBadge={isDaily ? { date: todayKey, completed: dailyDone } : undefined}
      pills={[
        { label: 'Time', value: formatTime(elapsed) },
        ...(bestTime !== undefined ? [{ label: 'Best', value: formatTime(bestTime) }] : []),
      ]}
      controls={
        <div className="seg-group" role="group" aria-label={t('ui.difficulty')}>
          {(['easy', 'medium', 'hard'] as SudokuDifficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              className="seg-btn"
              aria-pressed={difficulty === d}
              onClick={() => restart(d)}
            >
              {t(`ui.${d}`)}
            </button>
          ))}
        </div>
      }
      onRestart={() => restart(difficulty)}
      settingsContent={
        <>
          <label className="setting-row setting-toggle">
            <span>{t('ui.showConflicts')}</span>
            <input
              type="checkbox"
              checked={prefs.showConflicts}
              onChange={(e) => updatePrefs({ showConflicts: e.target.checked })}
            />
          </label>
          <label className="setting-row setting-toggle">
            <span>{t('ui.highlightMatching')}</span>
            <input
              type="checkbox"
              checked={prefs.highlightMatching}
              onChange={(e) => updatePrefs({ highlightMatching: e.target.checked })}
            />
          </label>
          <label className="setting-row setting-toggle">
            <span>{t('ui.autoClearNotes')}</span>
            <input
              type="checkbox"
              checked={prefs.autoClearNotes}
              onChange={(e) => updatePrefs({ autoClearNotes: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>Fill every row, column, and 3×3 box with the digits 1 through 9 without repeating.</p>
          <ul>
            <li><strong>Keyboard:</strong> Arrow keys to move, 1–9 to enter, Backspace to erase, <strong>N</strong> to toggle Notes.</li>
            <li><strong>Conflicts:</strong> Duplicate digits in a row, column, or box highlight in red immediately.</li>
          </ul>
        </>
      }
    >
      <div className="sudoku-board-wrap">
        <div className="sudoku-grid" role="grid" aria-label="Sudoku board">
          {puzzle.board.flatMap((row, r) =>
            row.map((val, c) => {
              const isSel = selected?.[0] === r && selected?.[1] === c;
              const isPeer =
                selected !== null &&
                !isSel &&
                (selected[0] === r ||
                  selected[1] === c ||
                  (Math.floor(selected[0] / 3) === Math.floor(r / 3) &&
                    Math.floor(selected[1] / 3) === Math.floor(c / 3)));
              const isSameNum = prefs.highlightMatching && selVal > 0 && val === selVal && !isSel;
              const classes = [
                'sudoku-cell',
                puzzle.given[r][c] ? 'given' : '',
                isPeer ? 'peer' : '',
                isSameNum ? 'same-num' : '',
                isSel ? 'selected' : '',
                prefs.showConflicts && conflicts[r][c] ? 'conflict' : '',
                c === 2 || c === 5 ? 'box-right' : '',
                r === 2 || r === 5 ? 'box-bottom' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={classes}
                  onClick={() => setSelected([r, c])}
                  aria-label={`Row ${r + 1} Column ${c + 1}${val ? ` value ${val}` : ' empty'}`}
                >
                  {val > 0 ? (
                    val
                  ) : puzzle.notes[r][c].length > 0 ? (
                    <span className="sudoku-notes">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                        <span key={n}>{puzzle.notes[r][c].includes(n) ? n : ''}</span>
                      ))}
                    </span>
                  ) : null}
                </button>
              );
            }),
          )}
        </div>

        {won && (
          <div className="board-banner">
            <h2>{t('ui.puzzleSolved')}</h2>
            <p>{t('ui.solvedIn', { time: formatTime(elapsed) })}</p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => restart(difficulty)}>
                {t('ui.newGame')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="sudoku-pad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            type="button"
            className={`sudoku-num-btn${counts[n] >= 9 ? ' done' : ''}`}
            onClick={() => placeNumber(n)}
          >
            {n}
          </button>
        ))}
      </div>

      <div className="sudoku-actions">
        <button
          type="button"
          className="btn-secondary"
          aria-pressed={noteMode}
          onClick={() => setNoteMode((m) => !m)}
          style={noteMode ? { borderColor: '#38bdf8', color: '#38bdf8' } : undefined}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Icon name="pencil" size={14} /> {noteMode ? t('ui.notesOn') : t('ui.notesOff')}
          </span>
        </button>
        <button type="button" className="btn-secondary" onClick={() => placeNumber(0)}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Icon name="eraser" size={14} /> {t('ui.erase')}
          </span>
        </button>
        <button type="button" className="btn-secondary" onClick={giveHint}>
          {t('ui.hint')}
        </button>
      </div>
    </GameShell>
  );
}
