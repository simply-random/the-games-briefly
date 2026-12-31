import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Die, Row, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { callLiar, isHigher, liarAI, makeBid, newLiar, nextLiarRound, totalDice, type Bid } from './engine';

export function AppLiarsDice() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('liarsdice', { players: 3 });
  const saved = useSaved('liarsdice');
  const [s, setS] = useState(() => saved.get('s', () => newLiar(prefs.players)));
  const [draft, setDraft] = useState<Bid>({ count: 1, face: 2 });
  const over = s.phase === 'over';
  const won = over && s.dice[0].length > 0;
  useResult('liarsdice', over, () => ({ won }));
  useDelayed(s.phase === 'bid' && s.turn !== 0, 1300, s, () => {
    const next = liarAI(s);
    if (next.phase === 'reveal') sfx.flip();
    else sfx.dice();
    setS(next);
  });
  const restart = (players = prefs.players) => {
    sfx.dice();
    setS(newLiar(players));
  };
  const mine = s.phase === 'bid' && s.turn === 0;
  const total = totalDice(s);
  // Start from the lowest legal bid when the draft is too low for the current one.
  const lowest: Bid = !s.bid ? { count: 1, face: 2 } : s.bid.face < 6 ? { count: s.bid.count, face: s.bid.face + 1 } : { count: s.bid.count + 1, face: 2 };
  const legal = lowest.count <= total;
  const bid = isHigher(draft, s.bid) && draft.count <= total ? draft : lowest;
  const name = (p: number) => (p === 0 ? t('ui.you') : `${t('ui.ai')} ${p}`);
  const reveal = s.phase === 'reveal' && s.outcome;

  useSave('liarsdice', !over && (s.bid !== null || totalDice(s) < 5 * s.dice.length), { s });
  return (
    <GameShell
      title="Liar's Dice"
      accent="#9333ea"
      iconUrl="./icon.svg"
      pills={[{ label: 'Dice', value: total }, winsPill('liarsdice')]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.opponents')}
          value={prefs.players}
          options={[
            [2, '1'],
            [3, '2'],
            [4, '3'],
          ]}
          onChange={(players) => {
            setPrefs({ players });
            restart(players);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel ld-panel">
        {s.dice.map((dice, p) => {
          const last = [...s.history].reverse().find((h) => h.player === p);
          return (
            <div key={p} className={`ld-player${s.phase === 'bid' && s.turn === p ? ' on' : ''}${dice.length ? '' : ' out'}`}>
              <strong>{name(p)}</strong>
              <div className="ld-dice">
                {dice.map((d, i) => {
                  const shown = p === 0 || reveal;
                  const match = reveal && s.bid && (d === s.bid.face || d === 1);
                  return <Die key={i} value={shown ? d : 0} mark={Boolean(match)} />;
                })}
              </div>
              <span className="ld-bid">{last && s.phase !== 'over' && <BidView bid={last.bid} />}</span>
            </div>
          );
        })}
        <Status>
          {reveal
            ? `${name(reveal.caller)}: ${t('ui.liar')} ${reveal.actual} × ${s.bid!.face} · ${name(reveal.loser)} −1`
            : mine
              ? t('ui.yourTurn')
              : !over && t('ui.turnOf', { player: name(s.turn) })}
        </Status>
        {mine && (
          <>
            <div className="ld-draft">
              <Btn disabled={!isHigher({ ...bid, count: bid.count - 1 }, s.bid) || bid.count < 2} onClick={() => setDraft({ ...bid, count: bid.count - 1 })}>
                −
              </Btn>
              <strong>{bid.count} ×</strong>
              <Btn disabled={bid.count >= total} onClick={() => setDraft({ ...bid, count: bid.count + 1 })}>
                +
              </Btn>
            </div>
            <div className="k-row">
              {[2, 3, 4, 5, 6].map((face) => (
                <button
                  key={face}
                  type="button"
                  className={`ld-face${bid.face === face ? ' sel' : ''}`}
                  aria-pressed={bid.face === face}
                  disabled={!legal}
                  onClick={() => {
                    sfx.tap();
                    const count = isHigher({ count: bid.count, face }, s.bid) ? bid.count : bid.count + 1;
                    if (count <= total) setDraft({ count, face });
                  }}
                >
                  <Die value={face} />
                </button>
              ))}
            </div>
            <Row>
              <Btn
                primary
                disabled={!legal}
                onClick={() => {
                  sfx.dice();
                  setS(makeBid(s, bid));
                }}
              >
                {t('ui.bid')}: {bid.count} × {bid.face}
              </Btn>
              <Btn
                disabled={!s.bid}
                onClick={() => {
                  sfx.flip();
                  setS(callLiar(s));
                }}
              >
                {t('ui.liar')}
              </Btn>
            </Row>
          </>
        )}
        {reveal && (
          <Row>
            <Btn
              primary
              onClick={() => {
                sfx.dice();
                setS(nextLiarRound(s));
              }}
            >
              {t('ui.nextRound')}
            </Btn>
          </Row>
        )}
        {over && (
          <Banner title={won ? t('ui.youWin') : t('ui.youLost')}>
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}

const BidView = ({ bid }: { bid: Bid }) => (
  <>
    {bid.count} × <Die value={bid.face} />
  </>
);
