import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyUtttMove,
  chooseUtttAI,
  countSubBoards,
  createUtttState,
  undoUtttMove,
  type UtttDifficulty,
  type UtttState,
} from './engine';

interface UtttPrefs {
  mode: 'ai' | 'pvp';
  difficulty: UtttDifficulty;
}

function MarkX({ strokeWidth = 12 }: { strokeWidth?: number }) {
  return (
    <svg className="uttt-mark-svg" viewBox="0 0 100 100" aria-hidden="true">
      <line
        x1="20"
        y1="20"
        x2="80"
        y2="80"
        stroke="#f43f5e"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <line
        x1="80"
        y1="20"
        x2="20"
        y2="80"
        stroke="#f43f5e"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

function MarkO({ strokeWidth = 12 }: { strokeWidth?: number }) {
  return (
    <svg className="uttt-mark-svg" viewBox="0 0 100 100" aria-hidden="true">
      <circle
        cx="50"
        cy="50"
        r="31"
        fill="none"
        stroke="#0ea5e9"
        strokeWidth={strokeWidth}
      />
    </svg>
  );
}

export function AppUttt() {
  const t = useT();
  const [prefs, setPrefs] = useState<UtttPrefs>(() =>
    loadGamePrefs<UtttPrefs>('uttt', { mode: 'ai', difficulty: 'medium' }),
  );
  const saved = useSaved('uttt');
  const [state, setState] = useState<UtttState>(() => saved.get<UtttState>('state', () => createUtttState()));

  const updatePrefs = (patch: Partial<UtttPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('uttt', next);
    if (patch.mode && patch.mode !== prefs.mode) {
      setState(createUtttState());
    }
  };

  const restart = useCallback(() => {
    setState(createUtttState());
    sfx.tap();
  }, []);

  const finishCheck = useCallback(
    (next: UtttState) => {
      if (!next.over) return;
      const won = prefs.mode === 'ai' ? next.winner === 1 : next.winner !== 0;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      const subCounts = countSubBoards(next.meta);
      recordGameResult('uttt', { won, score: subCounts.x });
    },
    [prefs.mode],
  );

  const handleMove = (board: number, cell: number) => {
    if (state.over) return;
    if (prefs.mode === 'ai' && state.turn === 2) return;
    setState((curr) => {
      const next = applyUtttMove(curr, board, cell);
      if (next === curr) return curr;
      if (next.meta[board] !== curr.meta[board] && next.meta[board] !== 0) {
        sfx.clear();
        vibrate(18);
      } else {
        sfx.tap();
        vibrate(10);
      }
      finishCheck(next);
      return next;
    });
  };

  const handleUndo = () => {
    if (state.history.length === 0) return;
    if (prefs.mode === 'ai' && state.turn === 2 && !state.over) return;
    const steps =
      prefs.mode === 'ai' ? (state.turn === 1 && !state.over ? 2 : state.winner === 2 ? 2 : 1) : 1;
    setState((curr) => undoUtttMove(curr, Math.min(steps, curr.history.length)));
    sfx.flip();
  };

  useEffect(() => {
    if (prefs.mode !== 'ai' || state.over || state.turn !== 2) return;
    const id = window.setTimeout(() => {
      const pick = chooseUtttAI(state, prefs.difficulty);
      if (!pick) return;
      setState((curr) => {
        if (curr.over || curr.turn !== 2) return curr;
        const next = applyUtttMove(curr, pick.board, pick.cell);
        if (next.meta[pick.board] !== curr.meta[pick.board] && next.meta[pick.board] !== 0) {
          sfx.clear();
        } else {
          sfx.tap();
        }
        finishCheck(next);
        return next;
      });
    }, 300);
    return () => window.clearTimeout(id);
  }, [prefs.mode, prefs.difficulty, state, finishCheck]);

  const counts = useMemo(() => countSubBoards(state.meta), [state.meta]);
  const winLineSet = useMemo(() => new Set(state.winLine), [state.winLine]);
  const bestWins = loadGameStat('uttt').wins;

  const winnerText =
    state.winner === 1
      ? prefs.mode === 'ai'
        ? t('ui.youWin')
        : t('ui.winnerWins', { winner: 'X' })
      : state.winner === 2
        ? prefs.mode === 'ai'
          ? t('ui.aiWins')
          : t('ui.winnerWins', { winner: 'O' })
        : t('ui.draw');

  const canUndo =
    state.history.length > 0 && !(prefs.mode === 'ai' && state.turn === 2 && !state.over);
  const humanTurn = !state.over && !(prefs.mode === 'ai' && state.turn === 2);

  useSave('uttt', state.lastMove !== null && !state.over, { state });
  return (
    <GameShell
      title="Ultimate Tic-Tac-Toe"
      accent="#f43f5e"
      iconUrl="./icon.svg"
      pills={[
        { label: 'X Boards', value: counts.x },
        { label: 'O Boards', value: counts.o },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="uttt-controls">
          <div className="seg-group" role="group" aria-label="Game mode">
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.mode === 'ai'}
              onClick={() => updatePrefs({ mode: 'ai' })}
            >
              {t('ui.vsAi')}
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.mode === 'pvp'}
              onClick={() => updatePrefs({ mode: 'pvp' })}
            >
              {t('ui.twoPlayers')}
            </button>
          </div>
          <button
            type="button"
            className="btn-secondary uttt-undo-btn"
            onClick={handleUndo}
            disabled={!canUndo}
          >
            {t('ui.undo')}
          </button>
        </div>
      }
      onRestart={restart}
      settingsContent={
        <div className="setting-row">
          <span>{t('ui.difficulty')}</span>
          <div className="seg-group">
            {(['easy', 'medium', 'hard'] as UtttDifficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                className="seg-btn"
                aria-pressed={prefs.difficulty === d}
                onClick={() => updatePrefs({ difficulty: d })}
              >
                {t(`ui.${d}`)}
              </button>
            ))}
          </div>
        </div>
      }
      helpContent={
        <>
          <p>
            Win <strong>three small boards in a row</strong> on the big 3×3 grid to win the game!
          </p>
          <ul>
            <li>
              <strong>Linked Boards:</strong> The cell position you pick inside a small board sends
              your opponent to that matching small board next.
            </li>
            <li>
              <strong>Free Choice:</strong> If you are sent to a board that is already won or full,
              you may play in <em>any</em> open small board!
            </li>
          </ul>
        </>
      }
    >
      <div className="uttt-status-row">
        <div className="uttt-status">
          {!state.over && (
            <span className={`uttt-badge ${state.turn === 1 ? 'x' : 'o'}`}>
              {state.turn === 1 ? 'X' : 'O'}
            </span>
          )}
          <span>
            {state.over
              ? winnerText
              : prefs.mode === 'ai'
                ? state.turn === 1
                  ? t('ui.yourTurn')
                  : t('ui.aiThinking')
                : t('ui.turnOf', { player: state.turn === 1 ? 'X' : 'O' })}
          </span>
        </div>
      </div>

      <div className="uttt-board-wrap">
        <div className="uttt-meta-grid">
          {state.boards.map((sub, bIdx) => {
            const status = state.meta[bIdx];
            const isActive =
              !state.over &&
              status === 0 &&
              (state.activeBoard === null || state.activeBoard === bIdx);
            const isMetaWin = winLineSet.has(bIdx);
            const subClass = [
              'uttt-subboard',
              isActive ? 'active' : '',
              status === 1 ? 'won-x' : status === 2 ? 'won-o' : status === 3 ? 'won-draw' : '',
              isMetaWin ? 'meta-win' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <div key={bIdx} className={subClass} role="group" aria-label={`Sub-board ${bIdx + 1}`}>
                {sub.map((mark, cIdx) => {
                  const playable = humanTurn && isActive && mark === 0;
                  const isLast =
                    state.lastMove?.board === bIdx && state.lastMove?.cell === cIdx;
                  return (
                    <button
                      key={cIdx}
                      type="button"
                      className={`uttt-cell${playable ? ' playable' : ''}${isLast ? ' last' : ''}`}
                      disabled={!playable}
                      onClick={() => handleMove(bIdx, cIdx)}
                      aria-label={`Board ${bIdx + 1} Cell ${cIdx + 1}`}
                    >
                      {mark === 1 && <MarkX strokeWidth={13} />}
                      {mark === 2 && <MarkO strokeWidth={13} />}
                    </button>
                  );
                })}

                {status !== 0 && (
                  <div className={`uttt-sub-overlay${status === 3 ? ' draw' : ''}`}>
                    {status === 1 ? <MarkX strokeWidth={10} /> : status === 2 ? <MarkO strokeWidth={10} /> : '='}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {state.over && (
          <div className="board-banner">
            <h2>{winnerText}</h2>
            <p>
              X won {counts.x} — O won {counts.o}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={restart}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
