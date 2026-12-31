import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  CATEGORY_LABELS,
  LOWER_CATEGORIES,
  TOTAL_ROUNDS,
  UPPER_BONUS_POINTS,
  UPPER_BONUS_THRESHOLD,
  UPPER_CATEGORIES,
  applyScoreCategory,
  computeScorecardTotals,
  createYahtzeeState,
  getPotentialScores,
  isYahtzeeRoll,
  rollDice,
  toggleHold,
  type YahtzeeCategory,
  type YahtzeeMode,
  type YahtzeeState,
} from './engine';

interface YahtzeePrefs {
  mode: YahtzeeMode;
}

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

function DieFace({ value }: { value: number }) {
  const pips = PIP_POSITIONS[value] ?? PIP_POSITIONS[1];
  return (
    <svg className="yht-die-svg" viewBox="0 0 100 100" aria-hidden="true">
      {pips.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="9.5" className="yht-pip" />
      ))}
    </svg>
  );
}

export function AppYahtzee() {
  const t = useT();
  const [prefs, setPrefs] = useState<YahtzeePrefs>(() =>
    loadGamePrefs<YahtzeePrefs>('yahtzee', { mode: 'solo' }),
  );
  const saved = useSaved('yahtzee');
  const [state, setState] = useState<YahtzeeState>(() => saved.get<YahtzeeState>('state', () => createYahtzeeState(prefs.mode)));
  const [rolling, setRolling] = useState(false);

  const updatePrefs = (patch: Partial<YahtzeePrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('yahtzee', next);
    if (patch.mode && patch.mode !== prefs.mode) {
      setState(createYahtzeeState(next.mode));
      sfx.tap();
    }
  };

  const restart = useCallback(() => {
    setState(createYahtzeeState(prefs.mode));
    setRolling(false);
    sfx.tap();
  }, [prefs.mode]);

  const handleRoll = useCallback(() => {
    if (state.over || state.rollsLeft <= 0) return;
    setRolling(true);
    setState((curr) => {
      const next = rollDice(curr);
      if (isYahtzeeRoll(next.dice)) {
        sfx.clear();
        vibrate([20, 30, 40]);
      } else {
        sfx.flip();
        vibrate(12);
      }
      return next;
    });
    window.setTimeout(() => setRolling(false), 240);
  }, [state.over, state.rollsLeft]);

  const handleToggleHold = useCallback(
    (index: number) => {
      if (state.over || state.rollsLeft === 3 || state.rollsLeft === 0) return;
      setState((curr) => toggleHold(curr, index));
      sfx.tap();
      vibrate(8);
    },
    [state.over, state.rollsLeft],
  );

  const handleSelectCategory = useCallback((category: YahtzeeCategory) => {
    setState((curr) => {
      if (curr.over || curr.rollsLeft === 3) return curr;
      const next = applyScoreCategory(curr, category);
      if (next === curr) return curr;

      const pts = next.lastScored?.points ?? 0;
      if (next.lastScored?.gotYahtzeeBonus || (category === 'yahtzee' && pts === 50)) {
        sfx.clear();
        vibrate([25, 35, 50]);
      } else if (pts > 0) {
        sfx.merge();
        vibrate(14);
      } else {
        sfx.tap();
      }

      if (next.over) {
        const p1 = computeScorecardTotals(next.scorecards[0]).grandTotal;
        const p2 = computeScorecardTotals(next.scorecards[1]).grandTotal;
        const topScore = next.mode === 'solo' ? p1 : Math.max(p1, p2);
        const won = next.mode === 'solo' ? true : next.winner !== 'tie';
        sfx.win();
        vibrate([30, 40, 60]);
        recordGameResult('yahtzee', { won, score: topScore });
      }

      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleRoll();
      } else if (e.key >= '1' && e.key <= '5') {
        handleToggleHold(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRoll, handleToggleHold]);

  const p1Totals = useMemo(
    () => computeScorecardTotals(state.scorecards[0]),
    [state.scorecards],
  );
  const p2Totals = useMemo(
    () => computeScorecardTotals(state.scorecards[1]),
    [state.scorecards],
  );

  const hasRolled = state.rollsLeft < 3;
  const activePotentials = useMemo(
    () => (hasRolled && !state.over ? getPotentialScores(state.dice, state.scorecards[state.turn]) : {}),
    [hasRolled, state.over, state.dice, state.scorecards, state.turn],
  );

  const stat = loadGameStat('yahtzee');
  const bestScore = stat.bestScore ?? 0;

  const isPvp = state.mode === 'pvp';
  const activePlayerName = state.turn === 0 ? t('ui.player1') : t('ui.player2');

  const statusText = state.over
    ? isPvp
      ? state.winner === 'tie'
        ? `${t('ui.draw')} ${p1Totals.grandTotal} – ${p2Totals.grandTotal}`
        : t('ui.winnerWins', { winner: state.winner === 0 ? t('ui.player1') : t('ui.player2') })
      : t('ui.finalScore', { score: p1Totals.grandTotal })
    : !hasRolled
      ? `${isPvp ? `${activePlayerName} — ` : ''}${t('ui.rollDice')}`
      : state.rollsLeft > 0
        ? `${isPvp ? `${activePlayerName} — ` : ''}${t('ui.rollDice')} (${state.rollsLeft})`
        : `${isPvp ? `${activePlayerName} — ` : ''}${t('ui.score')}`;

  const renderCategoryRow = (cat: YahtzeeCategory) => {
    const p1Val = state.scorecards[0].scores[cat];
    const p2Val = state.scorecards[1].scores[cat];
    const activeVal = state.scorecards[state.turn].scores[cat];
    const canScore = !state.over && hasRolled && activeVal === undefined;
    const preview = canScore ? activePotentials[cat] : undefined;
    const isHot = preview !== undefined && preview >= 25;

    return (
      <tr key={cat} className={`yht-row${canScore ? ' scorable' : ''}`}>
        <th scope="row" className="yht-cat-name">
          {CATEGORY_LABELS[cat]}
        </th>
        <td
          className={`yht-cell${state.turn === 0 && !state.over ? ' active-col' : ''}`}
        >
          {p1Val !== undefined ? (
            <span className="yht-scored">{p1Val}</span>
          ) : canScore && state.turn === 0 ? (
            <button
              type="button"
              className={`yht-pick-btn${preview === 0 ? ' zero' : ''}${isHot ? ' hot' : ''}`}
              onClick={() => handleSelectCategory(cat)}
              aria-label={`Score ${CATEGORY_LABELS[cat]} for ${preview} points`}
            >
              +{preview}
            </button>
          ) : (
            <span className="yht-empty">—</span>
          )}
        </td>
        {isPvp && (
          <td
            className={`yht-cell${state.turn === 1 && !state.over ? ' active-col' : ''}`}
          >
            {p2Val !== undefined ? (
              <span className="yht-scored">{p2Val}</span>
            ) : canScore && state.turn === 1 ? (
              <button
                type="button"
                className={`yht-pick-btn${preview === 0 ? ' zero' : ''}${isHot ? ' hot' : ''}`}
                onClick={() => handleSelectCategory(cat)}
                aria-label={`Score ${CATEGORY_LABELS[cat]} for ${preview} points`}
              >
                +{preview}
              </button>
            ) : (
              <span className="yht-empty">—</span>
            )}
          </td>
        )}
      </tr>
    );
  };

  const pills = isPvp
    ? [
        { label: 'P1', value: p1Totals.grandTotal },
        { label: 'P2', value: p2Totals.grandTotal },
        { label: 'Round', value: `${state.round}/${TOTAL_ROUNDS}` },
      ]
    : [
        { label: 'Score', value: p1Totals.grandTotal },
        { label: 'Round', value: `${state.round}/${TOTAL_ROUNDS}` },
        { label: 'Best', value: Math.max(bestScore, p1Totals.grandTotal) },
      ];

  useSave('yahtzee', !state.over && (state.rollsLeft < 3 || state.lastScored !== undefined), { state });
  return (
    <GameShell
      title="Yahtzee"
      accent="#ef4444"
      iconUrl="./icon.svg"
      pills={pills}
      controls={
        <div className="seg-group" role="group" aria-label={t('ui.mode')}>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={prefs.mode === 'solo'}
            onClick={() => updatePrefs({ mode: 'solo' })}
          >
            Solo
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
        <div className="setting-row">
          <span>{t('ui.mode')}</span>
          <div className="seg-group" role="group" aria-label={t('ui.mode')}>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.mode === 'solo'}
              onClick={() => updatePrefs({ mode: 'solo' })}
            >
              Solo
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.mode === 'pvp'}
              onClick={() => updatePrefs({ mode: 'pvp' })}
            >
              {t('ui.passAndPlay')}
            </button>
          </div>
        </div>
      }
      helpContent={
        <>
          <p>
            Roll 5 dice up to 3 times per turn to build the highest-scoring combinations across 13
            categories.
          </p>
          <ul>
            <li>
              <strong>Hold Dice:</strong> After your first roll, tap any die (or press keys 1–5) to
              keep it between rolls. Press Space to roll.
            </li>
            <li>
              <strong>Upper Bonus:</strong> Score {UPPER_BONUS_THRESHOLD} or more in Ones through
              Sixes to earn a +{UPPER_BONUS_POINTS} point bonus.
            </li>
            <li>
              <strong>Yahtzee Bonus:</strong> Roll a 5-of-a-kind after scoring 50 in Yahtzee for
              +100 bonus points each time!
            </li>
          </ul>
        </>
      }
    >
      <div className="yht-status">{statusText}</div>

      <section className="yht-tray" aria-label="Dice tray">
        <div className="yht-dice-row">
          {state.dice.map((val, idx) => {
            const held = state.held[idx];
            const canHold = !state.over && hasRolled && state.rollsLeft > 0;
            return (
              <button
                key={idx}
                type="button"
                className={`yht-die${held ? ' held' : ''}${!hasRolled ? ' unrolled' : ''}${rolling && !held ? ' rolling' : ''}`}
                onClick={() => handleToggleHold(idx)}
                disabled={!canHold}
                aria-pressed={held}
                aria-label={`Die ${idx + 1}: ${hasRolled ? val : 'not rolled'}${held ? ', held' : ''}`}
              >
                <DieFace value={val} />
                {held && <span className="yht-hold-tag">{t('ui.hold')}</span>}
              </button>
            );
          })}
        </div>

        <div className="yht-tray-actions">
          <button
            type="button"
            className="btn-primary yht-roll-btn"
            onClick={handleRoll}
            disabled={state.over || state.rollsLeft === 0}
          >
            {state.rollsLeft === 3
              ? `${t('ui.rollDice')} (3)`
              : state.rollsLeft > 0
                ? `${t('ui.roll')} (${state.rollsLeft})`
                : t('ui.score')}
          </button>
          {hasRolled && isYahtzeeRoll(state.dice) && !state.over && (
            <span className="yht-yahtzee-badge">YAHTZEE!</span>
          )}
        </div>
      </section>

      <div className="yht-card-wrap">
        <div className="yht-tables">
          <table className="yht-table">
            <thead>
              <tr>
                <th>Upper Section</th>
                <th className={state.turn === 0 && !state.over ? 'active-col' : ''}>
                  {isPvp ? 'P1' : t('ui.score')}
                </th>
                {isPvp && (
                  <th className={state.turn === 1 && !state.over ? 'active-col' : ''}>P2</th>
                )}
              </tr>
            </thead>
            <tbody>
              {UPPER_CATEGORIES.map(renderCategoryRow)}
              <tr className="yht-summary-row">
                <th>Upper Subtotal</th>
                <td>
                  {p1Totals.upperSubtotal}/{UPPER_BONUS_THRESHOLD}
                </td>
                {isPvp && (
                  <td>
                    {p2Totals.upperSubtotal}/{UPPER_BONUS_THRESHOLD}
                  </td>
                )}
              </tr>
              <tr className="yht-summary-row">
                <th>Bonus (+{UPPER_BONUS_POINTS})</th>
                <td className={p1Totals.upperBonus > 0 ? 'yht-bonus-hit' : ''}>
                  {p1Totals.upperBonus}
                </td>
                {isPvp && (
                  <td className={p2Totals.upperBonus > 0 ? 'yht-bonus-hit' : ''}>
                    {p2Totals.upperBonus}
                  </td>
                )}
              </tr>
            </tbody>
          </table>

          <table className="yht-table">
            <thead>
              <tr>
                <th>Lower Section</th>
                <th className={state.turn === 0 && !state.over ? 'active-col' : ''}>
                  {isPvp ? 'P1' : t('ui.score')}
                </th>
                {isPvp && (
                  <th className={state.turn === 1 && !state.over ? 'active-col' : ''}>P2</th>
                )}
              </tr>
            </thead>
            <tbody>
              {LOWER_CATEGORIES.map(renderCategoryRow)}
              <tr className="yht-summary-row">
                <th>Yahtzee Bonus</th>
                <td className={p1Totals.yahtzeeBonusTotal > 0 ? 'yht-bonus-hit' : ''}>
                  {p1Totals.yahtzeeBonusTotal}
                </td>
                {isPvp && (
                  <td className={p2Totals.yahtzeeBonusTotal > 0 ? 'yht-bonus-hit' : ''}>
                    {p2Totals.yahtzeeBonusTotal}
                  </td>
                )}
              </tr>
              <tr className="yht-total-row">
                <th>Grand Total</th>
                <td>{p1Totals.grandTotal}</td>
                {isPvp && <td>{p2Totals.grandTotal}</td>}
              </tr>
            </tbody>
          </table>
        </div>

        {state.over && (
          <div className="board-banner">
            <h2>
              {isPvp
                ? state.winner === 'tie'
                  ? t('ui.draw')
                  : t('ui.winnerWins', {
                      winner: state.winner === 0 ? t('ui.player1') : t('ui.player2'),
                    })
                : t('ui.gameOver')}
            </h2>
            <p>
              {isPvp
                ? `${t('ui.player1')}: ${p1Totals.grandTotal} — ${t('ui.player2')}: ${p2Totals.grandTotal}`
                : t('ui.finalScore', { score: p1Totals.grandTotal })}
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
