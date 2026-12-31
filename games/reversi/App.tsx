import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyReversiMove,
  chooseReversiAI,
  countDiscs,
  createReversiState,
  getValidMoves,
  type ReversiDifficulty,
  type ReversiState,
} from './engine';

interface ReversiPrefs {
  mode: 'ai' | 'pvp';
  difficulty: ReversiDifficulty;
  showHints: boolean;
}

export function AppReversi() {
  const t = useT();
  const [prefs, setPrefs] = useState<ReversiPrefs>(() =>
    loadGamePrefs<ReversiPrefs>('reversi', { mode: 'ai', difficulty: 'medium', showHints: true }),
  );
  const saved = useSaved('reversi');
  const [state, setState] = useState<ReversiState>(() => saved.get<ReversiState>('state', () => createReversiState()));

  const updatePrefs = (patch: Partial<ReversiPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('reversi', next);
    if (patch.mode && patch.mode !== prefs.mode) {
      setState(createReversiState());
    }
  };

  const restart = useCallback(() => {
    setState(createReversiState());
    sfx.tap();
  }, []);

  const finishCheck = useCallback(
    (next: ReversiState) => {
      if (!next.over) return;
      const { dark, light } = countDiscs(next.board);
      const won = prefs.mode === 'ai' ? dark > light : dark !== light;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      recordGameResult('reversi', { won, score: dark });
    },
    [prefs.mode],
  );

  const handleMove = (r: number, c: number) => {
    if (state.over) return;
    if (prefs.mode === 'ai' && state.turn === 2) return;
    setState((curr) => {
      const next = applyReversiMove(curr, r, c);
      if (next === curr) return curr;
      sfx.flip();
      vibrate(12);
      finishCheck(next);
      return next;
    });
  };

  useEffect(() => {
    if (prefs.mode !== 'ai' || state.over || state.turn !== 2) return;
    const id = window.setTimeout(() => {
      const pick = chooseReversiAI(state.board, 2, prefs.difficulty);
      if (!pick) return;
      setState((curr) => {
        if (curr.over || curr.turn !== 2) return curr;
        const next = applyReversiMove(curr, pick[0], pick[1]);
        sfx.flip();
        finishCheck(next);
        return next;
      });
    }, 360);
    return () => window.clearTimeout(id);
  }, [prefs.mode, prefs.difficulty, state, finishCheck]);

  const counts = useMemo(() => countDiscs(state.board), [state.board]);
  const validSet = useMemo(() => {
    if (state.over || (prefs.mode === 'ai' && state.turn === 2)) return new Set<string>();
    return new Set(getValidMoves(state.board, state.turn).map(([r, c]) => `${r},${c}`));
  }, [state, prefs.mode]);

  const bestWins = loadGameStat('reversi').wins;
  const winnerText =
    counts.dark > counts.light
      ? prefs.mode === 'ai'
        ? t('ui.youWin')
        : t('ui.winnerWins', { winner: t('ui.dark') })
      : counts.light > counts.dark
        ? prefs.mode === 'ai'
          ? t('ui.aiWins')
          : t('ui.winnerWins', { winner: t('ui.light') })
        : t('ui.draw');

  useSave('reversi', state.lastMove !== null && !state.over, { state });
  return (
    <GameShell
      title="Reversi"
      accent="#10b981"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Dark', value: counts.dark },
        { label: 'Light', value: counts.light },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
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
      }
      onRestart={restart}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.difficulty')}</span>
            <div className="seg-group">
              {(['easy', 'medium', 'hard'] as ReversiDifficulty[]).map((d) => (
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
          <label className="setting-row setting-toggle">
            <span>{t('ui.showLegalMoves')}</span>
            <input
              type="checkbox"
              checked={prefs.showHints}
              onChange={(e) => updatePrefs({ showHints: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>Place a disc so that one or more of your opponent&apos;s discs are trapped in a straight line (horizontal, vertical, or diagonal) between your discs to flip them to your color.</p>
          <ul>
            <li><strong>Corners are golden:</strong> Corner discs can never be flipped!</li>
            <li><strong>Winning:</strong> Whoever has the most discs when neither player can move wins.</li>
          </ul>
        </>
      }
    >
      <div className="rev-status">
        {state.passedNotice ??
          (state.over
            ? `${winnerText} (${counts.dark}–${counts.light})`
            : prefs.mode === 'ai'
              ? state.turn === 1
                ? `${t('ui.yourTurn')} (${t('ui.dark')})`
                : t('ui.aiThinking')
              : state.turn === 1
                ? t('ui.turnOf', { player: t('ui.dark') })
                : t('ui.turnOf', { player: t('ui.light') }))}
      </div>

      <div className="rev-board-wrap">
        <div className="rev-grid">
          {state.board.flatMap((row, r) =>
            row.map((cell, c) => {
              const isValid = validSet.has(`${r},${c}`);
              const isLast = state.lastMove?.[0] === r && state.lastMove?.[1] === c;
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`rev-cell${isValid ? ' valid' : ''}`}
                  onClick={() => handleMove(r, c)}
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                >
                  {cell !== 0 ? (
                    <span className={`rev-disc ${cell === 1 ? 'dark' : 'light'}${isLast ? ' last' : ''}`} />
                  ) : isValid && prefs.showHints ? (
                    <span className="rev-hint" />
                  ) : null}
                </button>
              );
            }),
          )}
        </div>

        {state.over && (
          <div className="board-banner">
            <h2>{winnerText}</h2>
            <p>
              {t('ui.dark')} {counts.dark} — {t('ui.light')} {counts.light}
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
