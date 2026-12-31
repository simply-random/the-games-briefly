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
  countFlags,
  createBoard,
  revealCell,
  toggleFlag,
  type Difficulty,
  type MineState,
} from './engine';

interface MinePrefs {
  difficulty: Difficulty;
  chordClick: boolean;
}

export function AppMinesweeper() {
  const t = useT();
  const [prefs, setPrefs] = useState<MinePrefs>(() =>
    loadGamePrefs<MinePrefs>('minesweeper', { difficulty: 'easy', chordClick: true }),
  );
  const todayKey = useMemo(() => getDailyDate(), []);
  const [isDaily, setIsDaily] = useState(() => isDailyUrl());
  const [dailyDone, setDailyDone] = useState(() => isDailyCompleted('minesweeper', todayKey));
  const difficulty = prefs.difficulty;
  const saved = useSaved('minesweeper', isDailyUrl() ? getDailyDate() : undefined);
  const [state, setState] = useState<MineState>(() => saved.get<MineState>('state', () =>
    createBoard(isDailyUrl() ? 'medium' : prefs.difficulty)));
  const [flagMode, setFlagMode] = useState(false);
  const [elapsed, setElapsed] = useState(() => saved.get('sec', () => 0));
  const [bestTime, setBestTime] = useState(() => loadGameStat('minesweeper').bestTimeSec);

  const updatePrefs = (patch: Partial<MinePrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('minesweeper', next);
    if (patch.difficulty && patch.difficulty !== prefs.difficulty) {
      setIsDaily(false);
      setState(createBoard(patch.difficulty));
      setElapsed(0);
    }
  };

  useEffect(() => {
    if (state.status !== 'playing') return;
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [state.status]);

  const restart = useCallback(
    (diff: Difficulty = difficulty) => {
      if (diff !== difficulty) {
        setIsDaily(false);
        const next = { ...prefs, difficulty: diff };
        setPrefs(next);
        saveGamePrefs('minesweeper', next);
        setState(createBoard(diff));
      } else {
        setState(createBoard(isDaily ? 'medium' : diff));
      }
      setElapsed(0);
      sfx.tap();
    },
    [difficulty, prefs, isDaily],
  );

  const handleCellClick = (r: number, c: number) => {
    if (flagMode) {
      setState((curr) => {
        const next = toggleFlag(curr, r, c);
        if (next !== curr) {
          sfx.flag();
          vibrate(10);
        }
        return next;
      });
      return;
    }
    if (!prefs.chordClick && state.board[r]?.[c]?.revealed) return;
    setState((curr) => {
      const rng = isDaily ? getDailyRng('minesweeper', todayKey) : Math.random;
      const next = revealCell(curr, r, c, rng);
      if (next === curr) return curr;
      if (next.status === 'won' && curr.status !== 'won') {
        sfx.win();
        vibrate([30, 40, 60]);
        if (isDaily) {
          recordDailyCompletion('minesweeper', todayKey);
          setDailyDone(true);
        }
        const updated = recordGameResult('minesweeper', { won: true, timeSec: elapsed });
        setBestTime(updated.bestTimeSec);
      } else if (next.status === 'lost' && curr.status !== 'lost') {
        sfx.lose();
        vibrate(80);
        recordGameResult('minesweeper', { won: false });
      } else {
        sfx.tap();
      }
      return next;
    });
  };

  const handleRightClick = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    setState((curr) => {
      const next = toggleFlag(curr, r, c);
      if (next !== curr) sfx.flag();
      return next;
    });
  };

  const minesLeft = state.mines - countFlags(state);

  useSave('minesweeper', state.status === 'playing', { state, sec: elapsed }, isDaily ? todayKey : undefined);
  return (
    <GameShell
      title="Minesweeper"
      accent="#ef4444"
      iconUrl="./icon.svg"
      dailyBadge={isDaily ? { date: todayKey, completed: dailyDone } : undefined}
      pills={[
        { label: 'Mines', value: minesLeft },
        { label: 'Time', value: formatTime(elapsed) },
        ...(bestTime !== undefined ? [{ label: 'Best', value: formatTime(bestTime) }] : []),
      ]}
      controls={
        <div className="mine-toolbar">
          <div className="seg-group" role="group" aria-label={t('ui.difficulty')}>
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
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
          <button
            type="button"
            className="btn-secondary"
            aria-pressed={flagMode}
            onClick={() => setFlagMode((m) => !m)}
            style={
              flagMode
                ? { borderColor: '#ef4444', color: '#ef4444' }
                : undefined
            }
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Icon name="flag" size={14} /> {flagMode ? t('ui.flag') : t('ui.reveal')}
            </span>
          </button>
        </div>
      }
      onRestart={() => restart(difficulty)}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.boardSize')}</span>
            <div className="seg-group">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  className="seg-btn"
                  aria-pressed={difficulty === d}
                  onClick={() => updatePrefs({ difficulty: d })}
                >
                  {t(`ui.${d}`)}
                </button>
              ))}
            </div>
          </div>
          <label className="setting-row setting-toggle">
            <span>{t('ui.chordClick')}</span>
            <input
              type="checkbox"
              checked={prefs.chordClick}
              onChange={(e) => updatePrefs({ chordClick: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>Uncover all safe squares without detonating a hidden mine. Numbers tell you how many mines touch that square.</p>
          <ul>
            <li><strong>First click is always safe</strong> and opens a clear starting pocket.</li>
            <li><strong>Flagging:</strong> Right-click on desktop, or toggle <strong>Flagging</strong> mode on mobile.</li>
            <li><strong>Quick chord:</strong> Click a revealed number once you&apos;ve placed that many adjacent flags to clear its remaining neighbors.</li>
          </ul>
        </>
      }
    >
      <div className="mine-board-wrap">
        <div
          className="mine-grid"
          style={{ gridTemplateColumns: `repeat(${state.cols}, minmax(0, 1fr))` }}
        >
          {state.board.flatMap((row, r) =>
            row.map((cell, c) => {
              let content: React.ReactNode = '';
              if (cell.revealed) {
                if (cell.mine) content = '●';
                else if (cell.adjacent > 0) content = cell.adjacent;
              } else if (cell.flagged) {
                content = <Icon name="flag" size={13} />;
              }

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`mine-cell${cell.revealed ? ' revealed' : ''}${cell.flagged ? ' flagged' : ''}${cell.exploded ? ' exploded' : ''}`}
                  data-n={cell.revealed && !cell.mine && cell.adjacent > 0 ? cell.adjacent : undefined}
                  onClick={() => handleCellClick(r, c)}
                  onContextMenu={(e) => handleRightClick(e, r, c)}
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                >
                  {content}
                </button>
              );
            }),
          )}
        </div>

        {(state.status === 'won' || state.status === 'lost') && (
          <div className="board-banner">
            <h2>{state.status === 'won' ? t('ui.youWin') : t('ui.gameOver')}</h2>
            <p>
              {state.status === 'won'
                ? t('ui.solvedIn', { time: formatTime(elapsed) })
                : t('ui.youLost')}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => restart(difficulty)}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
