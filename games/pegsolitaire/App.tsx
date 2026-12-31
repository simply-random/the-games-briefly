import { useCallback, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyPegMove,
  createPegState,
  getMovesFrom,
  getValidPegMoves,
  type PegMove,
  type PegState,
  type PegVariant,
} from './engine';

interface PegPrefs {
  variant: PegVariant;
  autoJump: boolean;
}

export function AppPegSolitaire() {
  const t = useT();
  const [prefs, setPrefs] = useState<PegPrefs>(() =>
    loadGamePrefs<PegPrefs>('pegsolitaire', {
      variant: 'english',
      autoJump: true,
    }),
  );
  const saved = useSaved('pegsolitaire');
  const [state, setState] = useState<PegState>(() => saved.get<PegState>('state', () => createPegState(prefs.variant)));
  const [history, setHistory] = useState<PegState[]>(() => saved.get<PegState[]>('history', () => []));
  const [selected, setSelected] = useState<[number, number] | null>(null);

  const startNew = useCallback((variant: PegVariant) => {
    setState(createPegState(variant));
    setHistory([]);
    setSelected(null);
  }, []);

  const restart = useCallback(() => {
    startNew(prefs.variant);
    sfx.tap();
  }, [prefs.variant, startNew]);

  const updatePrefs = (patch: Partial<PegPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('pegsolitaire', next);
    if (patch.variant && patch.variant !== prefs.variant) {
      startNew(patch.variant);
      sfx.tap();
    }
  };

  const allValidMoves = useMemo(
    () => (state.status === 'playing' ? getValidPegMoves(state.board) : []),
    [state],
  );

  const movablePegs = useMemo(
    () => new Set(allValidMoves.map((m) => `${m.from[0]},${m.from[1]}`)),
    [allValidMoves],
  );

  const selectedMoves = useMemo(() => {
    const map = new Map<string, PegMove>();
    if (!selected || state.status !== 'playing') return map;
    for (const m of getMovesFrom(state.board, selected[0], selected[1])) {
      map.set(`${m.to[0]},${m.to[1]}`, m);
    }
    return map;
  }, [selected, state]);

  const executeMove = useCallback(
    (move: PegMove) => {
      const next = applyPegMove(state, move);
      if (next === state) return;
      setHistory((h) => [...h, state]);
      setState(next);
      setSelected(null);

      if (next.status === 'won') {
        sfx.win();
        vibrate([30, 40, 60]);
        recordGameResult('pegsolitaire', { won: true, score: next.centerWin ? 100 : 80 });
      } else if (next.status === 'lost') {
        sfx.lose();
        vibrate(40);
        recordGameResult('pegsolitaire', {
          won: false,
          score: Math.max(0, 37 - next.pegsLeft),
        });
      } else {
        sfx.merge();
        vibrate(14);
      }
    },
    [state],
  );

  const handleCellClick = (r: number, c: number) => {
    if (state.status !== 'playing') return;
    const cell = state.board[r][c];
    if (cell === -1) return;

    const targetMove = selectedMoves.get(`${r},${c}`);
    if (targetMove) {
      executeMove(targetMove);
      return;
    }

    if (cell === 1) {
      const moves = getMovesFrom(state.board, r, c);
      if (moves.length === 0) {
        setSelected(null);
        sfx.tap();
        return;
      }
      if (moves.length === 1 && prefs.autoJump) {
        executeMove(moves[0]);
        return;
      }
      if (selected && selected[0] === r && selected[1] === c) {
        setSelected(null);
      } else {
        setSelected([r, c]);
        sfx.tap();
      }
    } else {
      setSelected(null);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelected(null);
    sfx.tap();
  };

  const wins = loadGameStat('pegsolitaire').wins;
  const statusText =
    state.status === 'won'
      ? t('ui.victory')
      : state.status === 'lost'
        ? t('ui.noMovesLeft')
        : selected
          ? 'Choose a highlighted hole to jump into'
          : 'Select a peg to jump over an adjacent peg';

  useSave('pegsolitaire', state.moves > 0 && state.status === 'playing', { state, history: history });
  return (
    <GameShell
      title="Peg Solitaire"
      accent="#b45309"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Pegs', value: state.pegsLeft },
        { label: 'Moves', value: state.moves },
        { label: 'Wins', value: wins },
      ]}
      controls={
        <button
          type="button"
          className="btn-secondary peg-undo-btn"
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
            <span>{t('ui.layout')}</span>
            <div className="seg-group">
              <button
                type="button"
                className="seg-btn"
                aria-pressed={prefs.variant === 'english'}
                onClick={() => updatePrefs({ variant: 'english' })}
              >
                English (33)
              </button>
              <button
                type="button"
                className="seg-btn"
                aria-pressed={prefs.variant === 'european'}
                onClick={() => updatePrefs({ variant: 'european' })}
              >
                European (37)
              </button>
            </div>
          </div>
          <label className="setting-row setting-toggle">
            <span>Auto-jump when only 1 target</span>
            <input
              type="checkbox"
              checked={prefs.autoJump}
              onChange={(e) => updatePrefs({ autoJump: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Jump pegs orthogonally over adjacent pegs into empty holes. The jumped peg is removed
            from the board.
          </p>
          <ul>
            <li>
              <strong>Goal:</strong> Finish with just <strong>1 peg</strong> left on the board —
              ideally right in the center hole for a classic bonus!
            </li>
            <li>
              <strong>Variants:</strong> Switch between the classic 33-hole English cross and the
              37-hole European octagon in Settings.
            </li>
          </ul>
        </>
      }
    >
      <div className="peg-status">{statusText}</div>

      <div className="peg-board-wrap">
        <div className="peg-grid" role="grid" aria-label="Peg Solitaire board">
          {state.board.flatMap((row, r) =>
            row.map((cell, c) => {
              if (cell === -1) {
                return <div key={`${r}-${c}`} className="peg-void" aria-hidden="true" />;
              }
              const isCenter = r === 3 && c === 3;
              const isSelected = selected !== null && selected[0] === r && selected[1] === c;
              const isTarget = selectedMoves.has(`${r},${c}`);
              const isMovable = movablePegs.has(`${r},${c}`);

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`peg-hole${isCenter ? ' center' : ''}${isTarget ? ' target' : ''}`}
                  onClick={() => handleCellClick(r, c)}
                  aria-label={`Row ${r + 1} Column ${c + 1}, ${cell === 1 ? 'peg' : 'empty hole'}${isTarget ? ', valid jump target' : ''}`}
                >
                  {cell === 1 ? (
                    <span
                      className={`peg-piece${isSelected ? ' selected' : ''}${isMovable && !selected ? ' movable' : ''}`}
                    />
                  ) : isTarget ? (
                    <span className="peg-target-dot" />
                  ) : null}
                </button>
              );
            }),
          )}
        </div>

        {state.status !== 'playing' && (
          <div className="board-banner">
            <h2>
              {state.status === 'won'
                ? t('ui.youWin')
                : t('ui.noMovesLeft')}
            </h2>
            <p>
              {state.status === 'won'
                ? state.centerWin
                  ? '1 peg left right in the center hole!'
                  : '1 peg remaining on the board.'
                : t('ui.movesCount', { moves: state.moves })}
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
    </GameShell>
  );
}
