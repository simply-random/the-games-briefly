import { useState } from 'react';
import { SUITS, type Card } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, handStyle, TrickTable } from '../../shared/PlayingCard';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import {
  chooseBridge, chooseCall, collectBridge, dummyOf, dummyOpen, isHuman, legalBridge, legalCall, levelOf, makeCall, newBridge, nextBridge, playBridge,
  shownBy, STRAINS, strainOf, type BridgeState, type Call,
} from './engine';

/** Order of the auction's columns: west, north, east, south. */
const COLUMNS = [1, 2, 3, 0];

export function AppBridge() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('bridge', { boards: 4 });
  const saved = useSaved('bridge');
  const [s, setS] = useState(() => saved.get('s', () => newBridge(prefs.boards)));
  const [level, setLevel] = useState(0);
  const [tip, setTip] = useState<{ s: BridgeState; call?: Call; card?: Card } | null>(null);
  const names = [t('ui.you'), t('ui.west'), t('ui.north'), t('ui.east')];
  const over = s.phase === 'over';
  const ended = over || s.phase === 'handEnd';
  const won = s.scores[0] > s.scores[1];
  useResult('bridge', over, () => ({ won, score: s.scores[0] }));

  const act = (next: BridgeState) => {
    sfx.card();
    setS(next);
    setLevel(0);
    setTip(null);
  };
  const restart = (boards = prefs.boards) => act(newBridge(boards));
  const mine = isHuman(s);
  const acting = s.phase === 'bid' || s.phase === 'play';
  useDelayed(s.phase === 'trickEnd' || (acting && !mine), s.phase === 'trickEnd' ? 1200 : 650, s, () =>
    act(s.phase === 'trickEnd' ? collectBridge(s) : s.phase === 'bid' ? makeCall(s, chooseCall(s)) : playBridge(s, chooseBridge(s))),
  );

  const strain = (k: number) => (k < 4 ? <span className={k === 1 || k === 2 ? 'br-red' : 'br-black'}>{SUITS[STRAINS[k]]}</span> : t('ui.bridge.nt'));
  const show = (call: Call) =>
    call === 'pass' ? t('ui.pass') : call === 'x' ? '×' : call === 'xx' ? '××' : <>{levelOf(call)}{strain(strainOf(call))}</>;
  const bidding = s.phase === 'bid';
  const legal = mine && !bidding ? legalBridge(s) : [];
  const dummy = dummyOf(s);
  const open = dummyOpen(s);
  const bid = (lv: number, k: number) => (lv - 1) * 5 + k;
  const shown = shownBy(s);
  const advice = tip?.s === s ? tip : null;
  const columns = [...range(COLUMNS.indexOf(s.dealer)).map(() => null), ...s.calls];

  /** A hand that can be played from, or only looked at. */
  const hand = (p: number, big: boolean) => (
    <div className="pc-hand" style={{ ...handStyle(s.hands[p].length), ...(big ? {} : { '--cw': 'clamp(40px, 11vw, 54px)' }) }}>
      {s.hands[p].map((c) => {
        const active = mine && !bidding && s.turn === p;
        return (
          <CardView
            key={c}
            card={c}
            glow={advice?.card === c}
            disabled={!active || !legal.includes(c)}
            dim={active && !legal.includes(c)}
            onClick={() => act(playBridge(s, c))}
          />
        );
      })}
    </div>
  );
  const side = (k: number) => (k ? `${names[1]} + ${names[3]}` : `${names[0]} + ${names[2]}`);
  const contract = s.contract && (
    <>
      {show(s.contract.bid)}
      {s.contract.times > 1 && (s.contract.times === 2 ? '×' : '××')} · {names[s.contract.declarer]}
    </>
  );
  /** What a seat has shown: points and suit lengths. */
  const meaning = (p: number) => {
    const { lo, hi, len } = shown[p];
    const suits = range(4).filter((k) => len[k] >= 4);
    return (
      <>
        {hi >= 40 ? `${lo}+` : `${lo}–${hi}`}
        {suits.map((k) => (
          <span key={k}>
            {' '}
            {strain(k)}
            {len[k]}+
          </span>
        ))}
      </>
    );
  };

  useSave('bridge', !over && (s.board > 0 || s.calls.length > 0), { s });
  return (
    <GameShell
      title="Bridge"
      accent="#1d4ed8"
      iconUrl="./icon.svg"
      pills={[
        { label: 'You', value: s.scores[0] },
        { label: 'AI', value: s.scores[1] },
        { label: 'Round', value: `${s.board + 1}/${s.boards}` },
        winsPill('bridge'),
      ]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.rounds')}
          value={prefs.boards}
          options={[
            [1, '1'],
            [4, '4'],
          ]}
          onChange={(boards) => {
            setPrefs({ boards });
            restart(boards);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel">
        {bidding ? (
          <table className="k-table br-auction">
            <thead>
              <tr>
                {COLUMNS.map((p) => (
                  <th key={p} className={s.turn === p ? 'on' : ''}>
                    {names[p]}
                    {s.vul[p % 2] && <span className="br-vul">{t('ui.bridge.vul')}</span>}
                    <small>{meaning(p)}</small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {range(Math.max(2, Math.ceil((columns.length + 1) / 4))).map((r) => (
                <tr key={r}>
                  {range(4).map((c) => {
                    const call = columns[r * 4 + c];
                    return <td key={c}>{call === null || call === undefined ? (r * 4 + c === columns.length ? '?' : '') : show(call)}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <>
            <div className="br-info">
              <span>{contract}</span>
              <span>
                {side(0)}: <b>{s.won[0]}</b> · {side(1)}: <b>{s.won[1]}</b>
              </span>
            </div>
            {open && dummy !== 0 && (
              <div className="br-dummy">
                <small>
                  {t('ui.bridge.dummy')}: {names[dummy]}
                </small>
                {hand(dummy, false)}
              </div>
            )}
            {s.contract?.declarer === 2 && dummy === 0 && hand(2, false)}
            <TrickTable
              seats={names.map((name, p) => ({
                name, info: p === s.contract?.declarer ? t('ui.bridge.declarer') : p === dummy ? t('ui.bridge.dummy') : String(s.hands[p].length),
              }))}
              trick={s.trick}
              leader={s.leader}
              turn={acting ? s.turn : -1}
            />
          </>
        )}
        <Status>
          {acting && (mine ? (bidding ? t('ui.bridge.yourCall') : t('ui.turnOf', { player: names[s.turn] })) : t('ui.turnOf', { player: names[s.turn] }))}
        </Status>
        {bidding && mine && (
          <div className="br-pad">
            <Row>
              {range(7).map((k) => (
                <Btn key={k} pressed={level === k + 1} disabled={!legalCall(s.calls, s.dealer, bid(k + 1, 4))} onClick={() => setLevel(k + 1)}>
                  {k + 1}
                </Btn>
              ))}
            </Row>
            <Row>
              {range(5).map((k) => (
                <Btn
                  key={k}
                  primary
                  disabled={!level || !legalCall(s.calls, s.dealer, bid(level, k))}
                  onClick={() => act(makeCall(s, bid(level, k)))}
                >
                  {level || ''}
                  {strain(k)}
                </Btn>
              ))}
            </Row>
            <Row>
              <Btn onClick={() => act(makeCall(s, 'pass'))}>{t('ui.pass')}</Btn>
              {(['x', 'xx'] as const).map(
                (c) =>
                  legalCall(s.calls, s.dealer, c) && (
                    <Btn key={c} onClick={() => act(makeCall(s, c))}>
                      {show(c)} {c === 'x' && t('ui.double')}
                    </Btn>
                  ),
              )}
              <Btn onClick={() => setTip({ s, call: chooseCall(s) })}>
                {t('ui.hint')}
                {advice?.call !== undefined && <>: {show(advice.call)}</>}
              </Btn>
            </Row>
          </div>
        )}
        {hand(0, true)}
        {mine && !bidding && (
          <div style={{ marginTop: 10 }}>
            <Row>
              <Btn onClick={() => setTip({ s, card: chooseBridge(s) })}>{t('ui.hint')}</Btn>
            </Row>
          </div>
        )}
        {ended && (
          <Banner
            title={over ? (s.scores[0] === s.scores[1] ? t('ui.draw') : t(won ? 'ui.youWin' : 'ui.youLost')) : s.gained[0] ? `+${s.gained[0]}` : s.gained[1] ? `−${s.gained[1]}` : t('ui.bridge.passedOut')}
            sub={
              <>
                {contract && (
                  <>
                    {contract} · {s.won[s.contract!.declarer % 2]} / {levelOf(s.contract!.bid) + 6}
                    <br />
                  </>
                )}
                {side(0)}: {s.scores[0]} · {side(1)}: {s.scores[1]}
              </>
            }
          >
            <Btn primary onClick={() => (over ? restart() : act(nextBridge(s)))}>
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
