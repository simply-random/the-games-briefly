import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  MASTERMIND_COLORS,
  appendDraftPeg,
  backspaceDraftPeg,
  clearDraft,
  createMastermindState,
  setDraftPeg,
  submitGuess,
  type MastermindConfig,
  type MastermindState,
} from './engine';

interface MastermindPrefs extends MastermindConfig {
  showNumbers: boolean;
}

export function AppMastermind() {
  const t = useT();
  const [prefs, setPrefs] = useState<MastermindPrefs>(() =>
    loadGamePrefs<MastermindPrefs>('mastermind', {
      codeLength: 4,
      colorCount: 6,
      allowDuplicates: true,
      maxGuesses: 10,
      showNumbers: true,
    }),
  );

  const saved = useSaved('mastermind');
  const [state, setState] = useState<MastermindState>(() => saved.get<MastermindState>('state', () => createMastermindState(prefs)));
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const recordedRef = useRef(false);

  const startNewGame = useCallback((cfg: MastermindConfig) => {
    recordedRef.current = false;
    setState(createMastermindState(cfg));
    setActiveSlot(null);
    sfx.tap();
  }, []);

  const updatePrefs = (patch: Partial<MastermindPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('mastermind', next);
    if (
      patch.codeLength !== undefined ||
      patch.colorCount !== undefined ||
      patch.allowDuplicates !== undefined ||
      patch.maxGuesses !== undefined
    ) {
      startNewGame(next);
    }
  };

  useEffect(() => {
    if (state.status === 'playing' || recordedRef.current) return;
    recordedRef.current = true;
    const won = state.status === 'won';
    if (won) {
      sfx.win();
      vibrate([30, 40, 60]);
    } else {
      sfx.lose();
    }
    const score = won ? (state.config.maxGuesses - state.guesses.length + 1) * 100 : 0;
    recordGameResult('mastermind', { won, score });
  }, [state.status, state.config.maxGuesses, state.guesses.length]);

  const handlePickColor = useCallback(
    (colorId: number) => {
      if (state.status !== 'playing') return;
      if (activeSlot !== null) {
        setState((curr) => setDraftPeg(curr, activeSlot, colorId));
        setActiveSlot((slot) => {
          if (slot === null) return null;
          const nextIdx = slot + 1;
          return nextIdx < state.config.codeLength ? nextIdx : null;
        });
      } else {
        setState((curr) => appendDraftPeg(curr, colorId));
      }
      sfx.tap();
      vibrate(8);
    },
    [state.status, state.config.codeLength, activeSlot],
  );

  const handleBackspace = useCallback(() => {
    if (state.status !== 'playing') return;
    if (activeSlot !== null && state.draft[activeSlot] !== null) {
      setState((curr) => setDraftPeg(curr, activeSlot, null));
    } else {
      setState((curr) => backspaceDraftPeg(curr));
    }
    sfx.tap();
  }, [state.status, state.draft, activeSlot]);

  const handleClear = useCallback(() => {
    if (state.status !== 'playing') return;
    setState((curr) => clearDraft(curr));
    setActiveSlot(null);
    sfx.tap();
  }, [state.status]);

  const handleSubmit = useCallback(() => {
    if (state.status !== 'playing') return;
    if (state.draft.some((p) => p === null)) return;
    setState((curr) => submitGuess(curr));
    setActiveSlot(null);
    sfx.flip();
    vibrate(14);
  }, [state.status, state.draft]);

  // Keyboard support: 1-8, Backspace, Enter, Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (state.status !== 'playing') return;

      if (e.key >= '1' && e.key <= '8') {
        const idx = Number(e.key) - 1;
        if (idx < state.config.colorCount) {
          e.preventDefault();
          handlePickColor(idx);
        }
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.status, state.config.colorCount, handlePickColor, handleBackspace, handleSubmit, handleClear]);

  const draftComplete = state.draft.every((p) => p !== null);
  const wins = loadGameStat('mastermind').wins;
  const palette = MASTERMIND_COLORS.slice(0, state.config.colorCount);
  const rows = Array.from({ length: state.config.maxGuesses }, (_, i) => i);

  useSave('mastermind', state.guesses.length > 0 && state.status === 'playing', { state });
  return (
    <GameShell
      title="Mastermind"
      accent="#ec4899"
      iconUrl="./icon.svg"
      pills={[
        {
          label: 'Guess',
          value: `${Math.min(state.guesses.length + (state.status === 'playing' ? 1 : 0), state.config.maxGuesses)}/${state.config.maxGuesses}`,
        },
        { label: 'Pegs', value: state.config.codeLength },
        { label: 'Wins', value: wins },
      ]}
      onRestart={() => startNewGame(prefs)}
      settingsContent={
        <>
          <div className="setting-row">
            <span>Code length</span>
            <div className="seg-group">
              {([4, 5] as const).map((len) => (
                <button
                  key={len}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.codeLength === len}
                  onClick={() => updatePrefs({ codeLength: len })}
                >
                  {len} pegs
                </button>
              ))}
            </div>
          </div>
          <div className="setting-row">
            <span>Color palette</span>
            <div className="seg-group">
              {([6, 8] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.colorCount === cnt}
                  onClick={() => updatePrefs({ colorCount: cnt })}
                >
                  {cnt} colors
                </button>
              ))}
            </div>
          </div>
          <div className="setting-row">
            <span>Max guesses</span>
            <div className="seg-group">
              {([10, 12] as const).map((mx) => (
                <button
                  key={mx}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.maxGuesses === mx}
                  onClick={() => updatePrefs({ maxGuesses: mx })}
                >
                  {mx} rows
                </button>
              ))}
            </div>
          </div>
          <label className="setting-row setting-toggle">
            <span>{t('ui.allowDuplicates')}</span>
            <input
              type="checkbox"
              checked={prefs.allowDuplicates}
              onChange={(e) => updatePrefs({ allowDuplicates: e.target.checked })}
            />
          </label>
          <label className="setting-row setting-toggle">
            <span>Show numbers on pegs</span>
            <input
              type="checkbox"
              checked={prefs.showNumbers}
              onChange={(e) => updatePrefs({ showNumbers: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Crack the hidden color code within {state.config.maxGuesses} guesses. After each guess,
            feedback pegs show how close you are:
          </p>
          <ul>
            <li>
              <strong>Solid peg (Exact):</strong> Right color in the right position.
            </li>
            <li>
              <strong>Hollow peg (Misplaced):</strong> Right color in the wrong position.
            </li>
            <li>
              <strong>Keyboard:</strong> Press <code>1</code>–<code>{state.config.colorCount}</code>{' '}
              to place colors, <code>Backspace</code> to undo, and <code>Enter</code> to submit.
            </li>
          </ul>
        </>
      }
    >
      <div className="mm-board-wrap">
        {/* Secret code header */}
        <div className="mm-secret-bar">
          <span className="mm-secret-label">
            {state.status === 'playing' ? 'Secret Code' : state.status === 'won' ? 'Code Cracked!' : 'Secret Code Revealed'}
          </span>
          <div className="mm-pegs">
            {state.secret.map((colorId, i) => {
              const revealed = state.status !== 'playing';
              const color = MASTERMIND_COLORS[colorId];
              return (
                <div
                  key={i}
                  className={`mm-peg${revealed ? ' filled revealed' : ' hidden'}`}
                  style={revealed ? { backgroundColor: color.hex } : undefined}
                  aria-label={revealed ? color.name : 'Hidden peg'}
                >
                  {revealed ? (prefs.showNumbers ? color.short : '') : '?'}
                </div>
              );
            })}
          </div>
        </div>

        {/* Guess rows */}
        <div className="mm-rows" role="list" aria-label="Guess history">
          {rows.map((rowIdx) => {
            const past = state.guesses[rowIdx];
            const isCurrent = state.status === 'playing' && rowIdx === state.guesses.length;

            return (
              <div
                key={rowIdx}
                className={`mm-row${isCurrent ? ' active' : ''}${past ? ' submitted' : ''}`}
                role="listitem"
              >
                <span className="mm-row-num">{rowIdx + 1}</span>
                <div className="mm-pegs">
                  {Array.from({ length: state.config.codeLength }, (_, colIdx) => {
                    const colorId = past
                      ? past.pegs[colIdx]
                      : isCurrent
                        ? state.draft[colIdx]
                        : null;
                    const color = colorId !== null ? MASTERMIND_COLORS[colorId] : null;
                    const isSlotSelected = isCurrent && activeSlot === colIdx;

                    if (isCurrent) {
                      return (
                        <button
                          key={colIdx}
                          type="button"
                          className={`mm-peg slot${color ? ' filled' : ''}${isSlotSelected ? ' selected' : ''}`}
                          style={color ? { backgroundColor: color.hex } : undefined}
                          onClick={() => {
                            if (color !== null) {
                              setState((curr) => setDraftPeg(curr, colIdx, null));
                              setActiveSlot(colIdx);
                              sfx.tap();
                            } else {
                              setActiveSlot(colIdx === activeSlot ? null : colIdx);
                            }
                          }}
                          aria-label={`Slot ${colIdx + 1}${color ? `: ${color.name}` : ' empty'}`}
                        >
                          {color && prefs.showNumbers ? color.short : ''}
                        </button>
                      );
                    }

                    return (
                      <div
                        key={colIdx}
                        className={`mm-peg${color ? ' filled' : ''}`}
                        style={color ? { backgroundColor: color.hex } : undefined}
                        aria-label={color ? color.name : 'Empty'}
                      >
                        {color && prefs.showNumbers ? color.short : ''}
                      </div>
                    );
                  })}
                </div>

                {/* Feedback pegs */}
                <div
                  className={`mm-feedback cols-${state.config.codeLength}`}
                  aria-label={
                    past
                      ? `${past.feedback.exact} exact, ${past.feedback.misplaced} misplaced`
                      : 'No feedback yet'
                  }
                >
                  {Array.from({ length: state.config.codeLength }, (_, k) => {
                    let cls = 'empty';
                    if (past) {
                      if (k < past.feedback.exact) cls = 'exact';
                      else if (k < past.feedback.exact + past.feedback.misplaced) cls = 'misplaced';
                    }
                    return <span key={k} className={`mm-fb-peg ${cls}`} />;
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Palette & action controls */}
        <div className="mm-dock">
          <div className="mm-palette" role="group" aria-label="Color palette">
            {palette.map((c) => (
              <button
                key={c.id}
                type="button"
                className="mm-swatch"
                style={{ backgroundColor: c.hex }}
                onClick={() => handlePickColor(c.id)}
                disabled={state.status !== 'playing'}
                title={`${c.name} (${c.short})`}
                aria-label={`${c.name} (key ${c.short})`}
              >
                {prefs.showNumbers ? c.short : ''}
              </button>
            ))}
          </div>

          <div className="mm-actions">
            <button
              type="button"
              className="btn-secondary mm-act-btn"
              onClick={handleClear}
              disabled={state.status !== 'playing' || state.draft.every((p) => p === null)}
            >
              {t('ui.clear')}
            </button>
            <button
              type="button"
              className="btn-secondary mm-act-btn"
              onClick={handleBackspace}
              disabled={state.status !== 'playing' || state.draft.every((p) => p === null)}
              aria-label="Backspace"
            >
              ⌫
            </button>
            <button
              type="button"
              className="btn-primary mm-act-btn mm-submit-btn"
              onClick={handleSubmit}
              disabled={state.status !== 'playing' || !draftComplete}
            >
              {t('ui.submit')}
            </button>
          </div>
        </div>

        {state.status !== 'playing' && (
          <div className="mm-result-bar">
            <span>
              {state.status === 'won'
                ? `${t('ui.youWin')} (${t('ui.movesCount', { moves: state.guesses.length })})`
                : t('ui.gameOver')}
            </span>
            <button type="button" className="btn-primary" onClick={() => startNewGame(prefs)}>
              {t('ui.playAgain')}
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
