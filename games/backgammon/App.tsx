import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyBackgammonMove,
  chooseBackgammonAI,
  createBackgammonState,
  getLegalMoves,
  getPipCounts,
  rollDice,
  type BackgammonDest,
  type BackgammonDifficulty,
  type BackgammonMove,
  type BackgammonSource,
  type BackgammonState,
} from './engine';

interface BackgammonPrefs {
  mode: 'ai' | 'pvp';
  difficulty: BackgammonDifficulty;
}

const TOP_LEFT = [12, 13, 14, 15, 16, 17];
const TOP_RIGHT = [18, 19, 20, 21, 22, 23];
const BOT_LEFT = [11, 10, 9, 8, 7, 6];
const BOT_RIGHT = [5, 4, 3, 2, 1, 0];

export function AppBackgammon() {
  const t = useT();
  const [prefs, setPrefs] = useState<BackgammonPrefs>(() =>
    loadGamePrefs<BackgammonPrefs>('backgammon', { mode: 'ai', difficulty: 'medium' }),
  );
  const saved = useSaved('backgammon');
  const [state, setState] = useState<BackgammonState>(() => saved.get<BackgammonState>('state', () => createBackgammonState()));
  const [turnHistory, setTurnHistory] = useState<BackgammonState[]>(() => saved.get<BackgammonState[]>('turnHistory', () => []));
  const [selected, setSelected] = useState<BackgammonSource | null>(null);
  const [aiQueue, setAiQueue] = useState<BackgammonMove[]>([]);

  const updatePrefs = (patch: Partial<BackgammonPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('backgammon', next);
    if (patch.mode !== undefined && patch.mode !== prefs.mode) {
      setState(createBackgammonState());
      setTurnHistory([]);
      setSelected(null);
      setAiQueue([]);
    }
  };

  const restart = useCallback(() => {
    setState(createBackgammonState());
    setTurnHistory([]);
    setSelected(null);
    setAiQueue([]);
    sfx.tap();
  }, []);

  const finishCheck = useCallback(
    (next: BackgammonState) => {
      if (!next.over || !next.winner) return;
      const won = prefs.mode === 'ai' ? next.winner === 1 : true;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      recordGameResult('backgammon', { won, score: next.borneOff[1] });
    },
    [prefs.mode],
  );

  const isAITurn = prefs.mode === 'ai' && state.turn === 2 && !state.over;

  // AI roll & move orchestration
  useEffect(() => {
    if (!isAITurn) return;

    if (state.phase === 'roll') {
      const id = window.setTimeout(() => {
        setState((curr) => {
          if (curr.over || curr.turn !== 2 || curr.phase !== 'roll') return curr;
          sfx.tap();
          return rollDice(curr);
        });
      }, 450);
      return () => window.clearTimeout(id);
    }

    if (aiQueue.length === 0) {
      const id = window.setTimeout(() => {
        const plan = chooseBackgammonAI(state, prefs.difficulty);
        if (plan.length > 0) {
          setAiQueue(plan);
        }
      }, 360);
      return () => window.clearTimeout(id);
    }

    const id = window.setTimeout(() => {
      const [nextMove, ...rest] = aiQueue;
      setAiQueue(rest);
      setState((curr) => {
        if (curr.over || curr.turn !== 2 || curr.phase !== 'move') return curr;
        const next = applyBackgammonMove(curr, nextMove);
        sfx.flip();
        finishCheck(next);
        return next;
      });
    }, 420);
    return () => window.clearTimeout(id);
  }, [isAITurn, state, aiQueue, prefs.difficulty, finishCheck]);

  const handleRoll = () => {
    if (state.over || isAITurn || state.phase !== 'roll') return;
    sfx.tap();
    vibrate(12);
    setTurnHistory([]);
    setSelected(null);
    setState((curr) => rollDice(curr));
  };

  const legalMoves = useMemo(() => {
    if (state.over || isAITurn || state.phase !== 'move') return [];
    return getLegalMoves(state);
  }, [state, isAITurn]);

  const movableSources = useMemo(() => {
    const s = new Set<BackgammonSource>();
    for (const m of legalMoves) s.add(m.from);
    return s;
  }, [legalMoves]);

  const destsForSelected = useMemo(() => {
    const map = new Map<BackgammonDest, BackgammonMove>();
    if (selected === null) return map;
    for (const m of legalMoves) {
      if (m.from === selected && !map.has(m.to)) {
        map.set(m.to, m);
      }
    }
    return map;
  }, [legalMoves, selected]);

  // Auto-select bar if player has checkers on bar and can enter
  useEffect(() => {
    if (!isAITurn && state.phase === 'move' && state.bar[state.turn] > 0 && movableSources.has('bar')) {
      setSelected('bar');
    }
  }, [isAITurn, state.phase, state.bar, state.turn, movableSources]);

  const executeMove = (move: BackgammonMove) => {
    setState((curr) => {
      const next = applyBackgammonMove(curr, move);
      if (next === curr) return curr;
      if (next.turn === curr.turn) {
        setTurnHistory((h) => [...h, curr]);
      } else {
        setTurnHistory([]);
      }
      sfx.flip();
      vibrate(10);
      finishCheck(next);
      return next;
    });
    setSelected(null);
  };

  const handlePointClick = (idx: number) => {
    if (state.over || isAITurn || state.phase !== 'move') return;

    const destMove = destsForSelected.get(idx);
    if (destMove) {
      executeMove(destMove);
      return;
    }

    if (movableSources.has(idx)) {
      setSelected((prev) => (prev === idx ? null : idx));
      sfx.tap();
      return;
    }

    setSelected(null);
  };

  const handleBarClick = (player: 1 | 2) => {
    if (state.over || isAITurn || state.phase !== 'move' || state.turn !== player) return;
    if (movableSources.has('bar')) {
      setSelected((prev) => (prev === 'bar' ? null : 'bar'));
      sfx.tap();
    }
  };

  const handleBearOffClick = (player: 1 | 2) => {
    if (state.over || isAITurn || state.phase !== 'move' || state.turn !== player) return;
    const offMove = destsForSelected.get('off');
    if (offMove) {
      executeMove(offMove);
    }
  };

  const handleUndo = () => {
    if (turnHistory.length === 0 || isAITurn) return;
    const prev = turnHistory[turnHistory.length - 1];
    setTurnHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelected(null);
    sfx.tap();
  };

  const pips = useMemo(() => getPipCounts(state), [state]);
  const bestWins = loadGameStat('backgammon').wins;

  const diffLabel = (d: BackgammonDifficulty) =>
    d === 'easy' ? t('ui.easy') : d === 'medium' ? t('ui.medium') : t('ui.hard');

  const p1Name = prefs.mode === 'ai' ? `${t('ui.light')} (${t('ui.you')})` : t('ui.light');
  const p2Name = prefs.mode === 'ai' ? `${t('ui.dark')} (${t('ui.ai')})` : t('ui.dark');
  const currentName = state.turn === 1 ? p1Name : p2Name;

  const winnerText =
    state.winner === 1
      ? prefs.mode === 'ai'
        ? t('ui.youWin')
        : t('ui.winnerWins', { winner: t('ui.light') })
      : prefs.mode === 'ai'
        ? t('ui.aiWins')
        : t('ui.winnerWins', { winner: t('ui.dark') });

  const statusText = state.over
    ? winnerText
    : state.notice
      ? state.notice
      : isAITurn
        ? t('ui.aiThinking')
        : state.phase === 'roll'
          ? `${currentName} — ${t('ui.rollDice')}`
          : t('ui.turnOf', { player: currentName });

  // Compute display dice with used status
  const displayDice = useMemo(() => {
    if (!state.dice) return [];
    const [d1, d2] = state.dice;
    const full = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
    const remCopy = [...state.remainingDice];
    return full.map((val) => {
      const idx = remCopy.indexOf(val);
      if (idx !== -1) {
        remCopy.splice(idx, 1);
        return { val, used: false };
      }
      return { val, used: true };
    });
  }, [state.dice, state.remainingDice]);

  const renderPoint = (idx: number, position: 'top' | 'bottom') => {
    const val = state.points[idx];
    const owner: 1 | 2 | 0 = val > 0 ? 1 : val < 0 ? 2 : 0;
    const count = Math.abs(val);
    const shown = Math.min(count, 5);
    const isDest = destsForSelected.has(idx);
    const isSel = selected === idx;
    const isMovable = movableSources.has(idx);
    const interactive = isDest || isMovable;
    const isLightTri = idx % 2 === 0;

    return (
      <button
        key={idx}
        type="button"
        className={`bg-point ${position} ${isLightTri ? 'light-tri' : 'dark-tri'}${isDest ? ' valid-dest' : ''}${isSel ? ' selected' : ''}${interactive ? ' interactive' : ''}`}
        onClick={() => handlePointClick(idx)}
        aria-label={`Point ${idx + 1}${count > 0 ? `, ${count} ${owner === 1 ? 'light' : 'dark'} checkers` : ''}`}
      >
        <div className="bg-stack">
          {Array.from({ length: shown }).map((_, i) => (
            <span
              key={i}
              className={`bg-checker p${owner}${isMovable && i === shown - 1 ? ' movable' : ''}`}
            >
              {count > 5 && i === shown - 1 ? count : ''}
            </span>
          ))}
        </div>
      </button>
    );
  };

  useSave('backgammon', !state.over && (state.dice !== null || state.lastMove !== null), { state, turnHistory });
  return (
    <GameShell
      title="Backgammon"
      accent="#b45309"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Light Pips', value: pips.p1 },
        { label: 'Dark Pips', value: pips.p2 },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="bg-controls-bar">
          <div className="seg-group" role="group" aria-label={t('ui.mode')}>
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
            className="btn-secondary"
            onClick={handleUndo}
            disabled={turnHistory.length === 0 || isAITurn}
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
            {(['easy', 'medium', 'hard'] as BackgammonDifficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                className="seg-btn"
                aria-pressed={prefs.difficulty === d}
                onClick={() => updatePrefs({ difficulty: d })}
              >
                {diffLabel(d)}
              </button>
            ))}
          </div>
        </div>
      }
      helpContent={
        <>
          <p>
            Move all 15 of your checkers into your home board and bear them off before your
            opponent.
          </p>
          <ul>
            <li>
              <strong>Direction:</strong> Light moves counter-clockwise toward the bottom-right home
              board; Dark moves clockwise toward the top-right home board.
            </li>
            <li>
              <strong>Dice:</strong> Roll two dice and move checkers by each die value. Rolling
              doubles gives 4 moves of that value!
            </li>
            <li>
              <strong>Hitting &amp; Bar:</strong> Landing on a single opponent checker sends it to
              the Bar. Checkers on the Bar must re-enter before any other move.
            </li>
            <li>
              <strong>Bearing Off:</strong> Once all 15 checkers are in your home board, tap a
              checker and tap your Off tray to bear it off.
            </li>
          </ul>
        </>
      }
    >
      <div className={`bg-status${state.notice ? ' notice' : ''}`}>{statusText}</div>

      <div className="bg-dice-bar">
        <div className="bg-dice-group">
          {displayDice.length > 0 ? (
            displayDice.map((d, i) => (
              <span key={i} className={`bg-die${d.used ? ' used' : ''}`}>
                {d.val}
              </span>
            ))
          ) : (
            <span className="bg-die-placeholder">{t('ui.readyToPlay')}</span>
          )}
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={handleRoll}
          disabled={state.over || isAITurn || state.phase !== 'roll'}
        >
          {t('ui.rollDice')}
        </button>
      </div>

      <div className="bg-board-wrap">
        <div className="bg-board-grid">
          {/* Left half: outer board */}
          <div className="bg-half">
            <div className="bg-row">{TOP_LEFT.map((i) => renderPoint(i, 'top'))}</div>
            <div className="bg-row">{BOT_LEFT.map((i) => renderPoint(i, 'bottom'))}</div>
          </div>

          {/* Center Bar */}
          <div className="bg-bar">
            <button
              type="button"
              className={`bg-bar-slot${state.turn === 1 && movableSources.has('bar') ? ' interactive' : ''}${state.turn === 1 && selected === 'bar' ? ' selected' : ''}`}
              onClick={() => handleBarClick(1)}
              aria-label={`Light bar: ${state.bar[1]} checkers`}
            >
              {state.bar[1] > 0 && (
                <span className={`bg-checker p1${state.turn === 1 && movableSources.has('bar') ? ' movable' : ''}`}>
                  {state.bar[1]}
                </span>
              )}
            </button>
            <span className="bg-bar-label">BAR</span>
            <button
              type="button"
              className={`bg-bar-slot${state.turn === 2 && movableSources.has('bar') ? ' interactive' : ''}${state.turn === 2 && selected === 'bar' ? ' selected' : ''}`}
              onClick={() => handleBarClick(2)}
              aria-label={`Dark bar: ${state.bar[2]} checkers`}
            >
              {state.bar[2] > 0 && (
                <span className={`bg-checker p2${state.turn === 2 && movableSources.has('bar') ? ' movable' : ''}`}>
                  {state.bar[2]}
                </span>
              )}
            </button>
          </div>

          {/* Right half: home boards */}
          <div className="bg-half">
            <div className="bg-row">{TOP_RIGHT.map((i) => renderPoint(i, 'top'))}</div>
            <div className="bg-row">{BOT_RIGHT.map((i) => renderPoint(i, 'bottom'))}</div>
          </div>

          {/* Bear-off trays */}
          <div className="bg-off-col">
            <button
              type="button"
              className={`bg-off-tray${state.turn === 2 && destsForSelected.has('off') ? ' valid-dest' : ''}`}
              onClick={() => handleBearOffClick(2)}
              aria-label={`Dark borne off: ${state.borneOff[2]}`}
            >
              <span className="bg-off-title">{t('ui.dark')}</span>
              <span className="bg-off-count">{state.borneOff[2]}</span>
            </button>
            <button
              type="button"
              className={`bg-off-tray${state.turn === 1 && destsForSelected.has('off') ? ' valid-dest' : ''}`}
              onClick={() => handleBearOffClick(1)}
              aria-label={`Light borne off: ${state.borneOff[1]}`}
            >
              <span className="bg-off-title">{t('ui.light')}</span>
              <span className="bg-off-count">{state.borneOff[1]}</span>
            </button>
          </div>
        </div>

        {state.over && (
          <div className="board-banner">
            <h2>{winnerText}</h2>
            <p>
              {t('ui.light')} {state.borneOff[1]}/15 — {t('ui.dark')} {state.borneOff[2]}/15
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
