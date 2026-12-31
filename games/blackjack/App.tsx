import { useCallback, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  CHIP_VALUES,
  canDoubleDown,
  canSplit,
  clearBet,
  createBlackjackState,
  dealRound,
  doubleDown,
  evaluateHand,
  formatAmount,
  hit,
  isRedSuit,
  placeBet,
  rankLabel,
  reloadBankroll,
  splitHand,
  stand,
  startNextRound,
  suitSymbol,
  type BlackjackState,
  type Card,
  type HandOutcome,
} from './engine';

interface BlackjackPrefs {
  dealerHitsSoft17: boolean;
}

function PlayingCard({ card, hidden = false }: { card: Card; hidden?: boolean }) {
  if (hidden) {
    return <div className="bj-card back" aria-label="Hidden dealer card" />;
  }
  return (
    <div
      className={`bj-card face ${isRedSuit(card.suit) ? 'red' : 'black'}`}
      aria-label={`${rankLabel(card.rank)} of ${card.suit}`}
    >
      <span className="bj-corner">
        <span>{rankLabel(card.rank)}</span>
        <span>{suitSymbol(card.suit)}</span>
      </span>
      <span className="bj-pip" aria-hidden="true">
        {suitSymbol(card.suit)}
      </span>
    </div>
  );
}

export function AppBlackjack() {
  const t = useT();
  const outcomeLabel = (outcome: HandOutcome): string => {
    switch (outcome) {
      case 'blackjack':
        return t('ui.blackjack');
      case 'win':
        return t('ui.youWin');
      case 'push':
        return t('ui.push');
      case 'bust':
        return t('ui.bust');
      case 'lose':
        return t('ui.youLost');
      default:
        return '';
    }
  };
  const [prefs, setPrefs] = useState<BlackjackPrefs>(() =>
    loadGamePrefs<BlackjackPrefs>('blackjack', { dealerHitsSoft17: false }),
  );
  const saved = useSaved('blackjack');
  const [state, setState] = useState<BlackjackState>(() => saved.get<BlackjackState>('state', () =>
    createBlackjackState(prefs.dealerHitsSoft17)));

  const updatePrefs = (patch: Partial<BlackjackPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('blackjack', next);
    if (patch.dealerHitsSoft17 !== undefined) {
      setState((curr) => ({ ...curr, dealerHitsSoft17: patch.dealerHitsSoft17! }));
    }
  };

  const applyAndCheckSettle = useCallback((prev: BlackjackState, next: BlackjackState) => {
    setState(next);
    if (prev.phase !== 'settled' && next.phase === 'settled') {
      const totalBet = next.hands.reduce((sum, h) => sum + h.bet, 0);
      const totalPay = next.hands.reduce((sum, h) => sum + h.payout, 0);
      const won = totalPay > totalBet;
      const lost = totalPay < totalBet;
      if (won) {
        sfx.win();
        vibrate([25, 35, 50]);
      } else if (lost) {
        sfx.lose();
      } else {
        sfx.tap();
      }
      recordGameResult('blackjack', { won, score: Math.round(next.bankroll) });
    }
  }, []);

  const restart = useCallback(() => {
    setState(createBlackjackState(prefs.dealerHitsSoft17));
    sfx.tap();
  }, [prefs.dealerHitsSoft17]);

  const handleChip = (amount: number) => {
    const next = placeBet(state, amount);
    if (next === state) return;
    setState(next);
    sfx.tap();
    vibrate(8);
  };

  const handleClearBet = () => {
    const next = clearBet(state);
    if (next === state) return;
    setState(next);
    sfx.tap();
  };

  const handleReload = () => {
    const next = reloadBankroll(state);
    if (next === state) return;
    setState(next);
    sfx.merge();
  };

  const handleDeal = () => {
    const next = dealRound(state);
    if (next === state) return;
    sfx.flip();
    vibrate(12);
    applyAndCheckSettle(state, next);
  };

  const handleRebetAndDeal = () => {
    let base = state.phase === 'settled' ? startNextRound(state) : state;
    if (base.lastBet > 0 && base.bankroll >= base.lastBet) {
      base = placeBet(base, base.lastBet);
      const dealt = dealRound(base);
      sfx.flip();
      vibrate(12);
      applyAndCheckSettle(base, dealt);
    } else {
      setState(base);
      sfx.tap();
    }
  };

  const handleHit = () => {
    const next = hit(state);
    if (next === state) return;
    sfx.flip();
    vibrate(10);
    applyAndCheckSettle(state, next);
  };

  const handleStand = () => {
    const next = stand(state);
    if (next === state) return;
    sfx.tap();
    applyAndCheckSettle(state, next);
  };

  const handleDouble = () => {
    const next = doubleDown(state);
    if (next === state) return;
    sfx.merge();
    vibrate(15);
    applyAndCheckSettle(state, next);
  };

  const handleSplit = () => {
    const next = splitHand(state);
    if (next === state) return;
    sfx.merge();
    vibrate(15);
    applyAndCheckSettle(state, next);
  };

  const handleNewHand = () => {
    const next = startNextRound(state);
    setState(next);
    sfx.tap();
  };

  const dealerScoreText =
    state.dealerHand.length === 0
      ? '—'
      : state.dealerHoleHidden
        ? String(evaluateHand([state.dealerHand[0]]).total)
        : String(evaluateHand(state.dealerHand).total);

  const activeBet =
    state.phase === 'betting'
      ? state.currentBet
      : state.hands.reduce((sum, h) => sum + h.bet, 0);

  useSave('blackjack', state.currentBet > 0 || (state.roundsPlayed > 0 && state.bankroll > 0), { state });
  return (
    <GameShell
      title="Blackjack"
      accent="#dc2626"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Bankroll', value: `$${formatAmount(state.bankroll)}` },
        { label: 'Bet', value: `$${formatAmount(activeBet)}` },
        { label: 'Streak', value: state.winStreak },
        { label: 'Best', value: state.bestStreak },
      ]}
      controls={
        <span className="bj-shoe-pill">
          Shoe: {state.shoe.length} cards
        </span>
      }
      onRestart={restart}
      settingsContent={
        <label className="setting-row setting-toggle">
          <span>{t('ui.dealerHitsSoft17')}</span>
          <input
            type="checkbox"
            checked={prefs.dealerHitsSoft17}
            onChange={(e) => updatePrefs({ dealerHitsSoft17: e.target.checked })}
          />
        </label>
      }
      helpContent={
        <>
          <p>
            Beat the dealer by getting closer to <strong>21</strong> without going over. Played
            with a 6-deck shoe.
          </p>
          <ul>
            <li>
              <strong>Natural Blackjack:</strong> An Ace + 10-value card on your initial two cards
              pays <strong>3:2</strong>.
            </li>
            <li>
              <strong>Double Down:</strong> Double your bet on a 2-card hand to receive exactly one
              more card.
            </li>
            <li>
              <strong>Split:</strong> Split any pair of equal-value cards into two separate hands.
            </li>
            <li>
              <strong>Dealer Rules:</strong> Dealer draws to 16 and{' '}
              {prefs.dealerHitsSoft17 ? 'hits' : 'stands'} on soft 17 (configurable in Settings).
            </li>
          </ul>
        </>
      }
    >
      <div className="bj-table">
        <section className="bj-zone" aria-label="Dealer hand">
          <div className="bj-zone-header">
            <span className="bj-zone-label">{t('ui.dealer')}</span>
            <span className="bj-score-badge">{dealerScoreText}</span>
          </div>
          <div className="bj-cards">
            {state.dealerHand.length === 0 ? (
              <div className="bj-card-placeholder" />
            ) : (
              state.dealerHand.map((card, i) => (
                <PlayingCard
                  key={`${card.id}-${i}`}
                  card={card}
                  hidden={state.dealerHoleHidden && i === 1}
                />
              ))
            )}
          </div>
        </section>

        <div className="bj-banner-msg">{state.message}</div>

        <section className="bj-zone" aria-label="Player hands">
          {state.hands.length === 0 ? (
            <div className="bj-bet-spot">
              <span className="bj-bet-spot-label">{t('ui.bet')}</span>
              <span className="bj-bet-spot-val">${formatAmount(state.currentBet)}</span>
            </div>
          ) : (
            <div className="bj-player-hands">
              {state.hands.map((hand, idx) => {
                const ev = evaluateHand(hand.cards);
                const isActive = state.phase === 'player' && idx === state.activeHandIndex;
                return (
                  <div
                    key={idx}
                    className={`bj-hand-box${isActive ? ' active' : ''}${hand.outcome !== 'pending' ? ` outcome-${hand.outcome}` : ''}`}
                  >
                    <div className="bj-zone-header">
                      <span className="bj-zone-label">
                        {state.hands.length > 1 ? `${t('ui.you')} #${idx + 1}` : t('ui.you')} · ${formatAmount(hand.bet)}
                      </span>
                      <span className="bj-score-badge">
                        {ev.total}
                        {ev.soft && !ev.isBlackjack ? 's' : ''}
                      </span>
                    </div>
                    <div className="bj-cards">
                      {hand.cards.map((card, cIdx) => (
                        <PlayingCard key={`${card.id}-${cIdx}`} card={card} />
                      ))}
                    </div>
                    {hand.outcome !== 'pending' && (
                      <span className={`bj-outcome-pill ${hand.outcome}`}>
                        {outcomeLabel(hand.outcome)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="bj-actions-panel">
          {state.phase === 'betting' && (
            <>
              {state.bankroll === 0 && state.currentBet === 0 ? (
                <button type="button" className="btn-primary" onClick={handleReload}>
                  Reload Free $1,000
                </button>
              ) : (
                <>
                  <div className="bj-chips">
                    {CHIP_VALUES.map((val) => (
                      <button
                        key={val}
                        type="button"
                        className={`bj-chip chip-${val}`}
                        disabled={state.bankroll < val}
                        onClick={() => handleChip(val)}
                      >
                        ${val}
                      </button>
                    ))}
                  </div>
                  <div className="bj-btn-row">
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={state.currentBet === 0}
                      onClick={handleClearBet}
                    >
                      {t('ui.clearBet')}
                    </button>
                    {state.currentBet === 0 &&
                      state.lastBet > 0 &&
                      state.bankroll >= state.lastBet && (
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={handleRebetAndDeal}
                        >
                          {t('ui.rebet')} ${formatAmount(state.lastBet)}
                        </button>
                      )}
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={state.currentBet === 0}
                      onClick={handleDeal}
                    >
                      {t('ui.deal')}
                    </button>
                  </div>
                </>
              )}
            </>
          )}

          {state.phase === 'player' && (
            <div className="bj-btn-row">
              <button type="button" className="btn-primary" onClick={handleHit}>
                {t('ui.hit')}
              </button>
              <button type="button" className="btn-secondary" onClick={handleStand}>
                {t('ui.stand')}
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={!canDoubleDown(state)}
                onClick={handleDouble}
              >
                {t('ui.double')}
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={!canSplit(state)}
                onClick={handleSplit}
              >
                {t('ui.split')}
              </button>
            </div>
          )}

          {state.phase === 'settled' && (
            <div className="bj-btn-row">
              <button type="button" className="btn-secondary" onClick={handleNewHand}>
                {t('ui.bet')}
              </button>
              {state.lastBet > 0 && state.bankroll >= state.lastBet ? (
                <button type="button" className="btn-primary" onClick={handleRebetAndDeal}>
                  {t('ui.rebet')} (${formatAmount(state.lastBet)})
                </button>
              ) : (
                <button type="button" className="btn-primary" onClick={handleNewHand}>
                  {t('ui.nextRound')}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </GameShell>
  );
}
