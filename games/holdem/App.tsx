import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT, type MessageKey } from '../../shared/i18n';
import { Banner, Btn, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView } from '../../shared/PlayingCard';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import { useSave, useSaved } from '../../shared/save';
import {
  bigBlind, checkOrCall, dealBoard, fold, HAND_NAMES, handClass, holdemAI, newHoldem, nextHand, potOf, raiseRange, raiseTo, rankHand, toCall,
  type Action, type HoldemState,
} from './engine';

const ACTIONS: Record<Exclude<Action, ''>, MessageKey> = {
  blind: 'ui.holdem.blind',
  fold: 'ui.holdem.fold',
  check: 'ui.holdem.check',
  call: 'ui.holdem.call',
  raise: 'ui.holdem.raise',
  allIn: 'ui.allIn',
};
const handKey = (rank: number): MessageKey => `ui.poker.${HAND_NAMES[rank]}` as MessageKey;

export function AppHoldem() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('holdem', { players: 4, level: 2 });
  const saved = useSaved('holdem');
  const [s, setS] = useState(() => saved.get('s', () => newHoldem(prefs.players)));
  const [amount, setAmount] = useState(0);
  const me = s.players[0];
  const over = s.phase === 'over';
  const settled = over || s.phase === 'end';
  const won = over && me.chips > 0;
  useResult('holdem', over, () => ({ won }));

  const act = (next: HoldemState) => {
    if (next.board.length > s.board.length || next.hand !== s.hand) sfx.card();
    else sfx.place();
    setS(next);
    setAmount(0);
  };
  const restart = (players = prefs.players) => act(newHoldem(players));
  const mine = s.phase === 'bet' && s.turn === 0;
  const watching = me.folded || !me.chips;
  useDelayed(s.phase === 'deal' || (s.phase === 'bet' && !mine), watching ? 450 : s.phase === 'deal' ? 800 : 900, s, () =>
    act(s.phase === 'deal' ? dealBoard(s) : holdemAI(s, prefs.level)),
  );
  const name = (p: number) => (p === 0 ? t('ui.you') : `${t('ui.ai')} ${p}`);
  const call = mine ? toCall(s) : 0;
  const limits = mine ? raiseRange(s) : null;
  const raise = limits ? Math.min(limits.max, Math.max(limits.min, amount)) : 0;
  const shown = settled && s.wins.some((w) => w.rank !== null);
  const info = (p: number) => {
    const { last, bet, out } = s.players[p];
    if (out) return '–';
    return `${last ? t(ACTIONS[last]) : ''}${bet && last !== 'fold' ? ` ${bet}` : ''}` || '\u00a0';
  };
  const myHand = me.cards.length && s.board.length && !me.folded ? t(handKey(handClass(rankHand([...me.cards, ...s.board])))) : '';

  useSave('holdem', !over && (s.hand > 1 || s.board.length > 0 || settled || s.players.some((p) => p.acted)), { s });
  return (
    <GameShell
      title="Texas Hold’em"
      accent="#15803d"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Chips', value: me.chips },
        { label: 'Blinds', value: `${bigBlind(s.hand) / 2} / ${bigBlind(s.hand)}` },
        { label: 'Round', value: s.hand },
        winsPill('holdem'),
      ]}
      onRestart={() => restart()}
      settingsContent={
        <>
          <Seg
            label={t('ui.opponents')}
            value={prefs.players}
            options={[
              [2, '1'],
              [4, '3'],
              [6, '5'],
            ]}
            onChange={(players) => {
              setPrefs({ players });
              restart(players);
            }}
          />
          <Seg
            label={t('ui.difficulty')}
            value={prefs.level}
            options={[
              [1, t('ui.easy')],
              [2, t('ui.medium')],
              [3, t('ui.hard')],
            ]}
            onChange={(level) => {
              setPrefs({ level });
              restart();
            }}
          />
        </>
      }
      helpContent={null}
    >
      <div className="k-panel he-panel">
        <div className="he-foes">
          {range(s.players.length - 1).map((k) => {
            const p = k + 1;
            const x = s.players[p];
            const face = shown && !x.folded;
            return (
              <div key={p} className={`he-foe${s.phase === 'bet' && s.turn === p ? ' on' : ''}${x.folded ? ' off' : ''}`}>
                <b>
                  {name(p)} {s.button === p && <i className="he-button">D</i>}
                </b>
                <div className="he-cards">
                  {x.cards.map((c) => (
                    <CardView key={c} card={c} back={!face} label={face ? undefined : ''} glow={face && s.wins.some((w) => w.p === p)} />
                  ))}
                </div>
                <span>{x.chips}</span>
                <small>{info(p)}</small>
              </div>
            );
          })}
        </div>
        <div className="he-board">
          <div className="he-cards">
            {range(5).map((k) => (
              <CardView key={k} card={s.board[k]} />
            ))}
          </div>
          <b>
            {t('ui.holdem.pot')}: {potOf(s)}
          </b>
        </div>
        <div className={`he-me${mine ? ' on' : ''}`}>
          <div className={`he-cards${me.folded ? ' off' : ''}`}>
            {me.cards.map((c) => (
              <CardView key={c} card={c} glow={settled && s.wins.some((w) => w.p === 0)} />
            ))}
          </div>
          <div>
            <b>
              {name(0)} {s.button === 0 && <i className="he-button">D</i>}
            </b>
            <span>{me.chips}</span>
            <small>{info(0)}</small>
            <small>{myHand || '\u00a0'}</small>
          </div>
        </div>
        <Status>
          {settled
            ? s.wins.map((w) => `${name(w.p)}: +${w.amount}${w.rank === null ? '' : ` · ${t(handKey(w.rank))}`}`).join(' — ')
            : mine
              ? t('ui.yourTurn')
              : s.phase === 'bet'
                ? t('ui.turnOf', { player: name(s.turn) })
                : '\u00a0'}
        </Status>
        <div className="he-actions">
          {settled && !over ? (
            <Btn primary onClick={() => act(nextHand(s))}>
              {t('ui.nextRound')}
            </Btn>
          ) : (
            <>
              <label className="he-slider">
                <input
                  type="range"
                  aria-label={t('ui.holdem.raise')}
                  disabled={!limits}
                  min={limits?.min ?? 0}
                  max={limits?.max ?? 1}
                  step="1"
                  value={raise}
                  onChange={(e) => {
                    // Round to tens, but keep both ends of the range within reach.
                    const v = Number(e.target.value);
                    setAmount(v === limits?.max || v === limits?.min ? v : Math.round(v / 10) * 10);
                  }}
                />
              </label>
              <div className="k-row">
                <Btn disabled={!mine || !call} onClick={() => act(fold(s))}>
                  {t('ui.holdem.fold')}
                </Btn>
                <Btn disabled={!mine} primary onClick={() => act(checkOrCall(s))}>
                  {call ? `${t(call === me.chips ? 'ui.allIn' : 'ui.holdem.call')} ${call}` : t('ui.holdem.check')}
                </Btn>
                <Btn disabled={!limits} onClick={() => act(raiseTo(s, raise))}>
                  {limits && raise === limits.max ? t('ui.allIn') : t('ui.holdem.raise')} {limits ? raise : ''}
                </Btn>
              </div>
            </>
          )}
        </div>
        {over && (
          <Banner title={t(won ? 'ui.youWin' : 'ui.youLost')} sub={s.wins.map((w) => `${name(w.p)}: +${w.amount}`).join(' — ')}>
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
