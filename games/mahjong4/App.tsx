import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { currentLanguage, useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, Toggle, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import {
  canWinSelf, chooseClaim, chooseDiscard, claimsFor, countKinds, discardTile, FANS, kindOf, kongKinds, mahjongAI, makeKong, newMahjong, nextMahjong,
  resolveClaims, seatWind, shanten, winSelf, type Claim, type MahjongState, type Meld, type Tile,
} from './engine';
import { TileFace } from './TileFace';

const WINDS = '東南西北';

export function AppMahjong4() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('mahjong4', { level: 2, deals: 4, index: currentLanguage() !== 'zh' });
  const saved = useSaved('mahjong4');
  const [s, setS] = useState(() => saved.get('s', () => newMahjong(prefs.deals)));
  const [sel, setSel] = useState<Tile>(-1);
  const names = [t('ui.you'), `${t('ui.ai')} 1`, `${t('ui.ai')} 2`, `${t('ui.ai')} 3`];
  const over = s.phase === 'over';
  const ended = over || s.phase === 'handEnd';
  const won = s.scores[0] === Math.max(...s.scores);
  useResult('mahjong4', over, () => ({ won, score: Math.max(0, s.scores[0]) }));

  const act = (next: MahjongState) => {
    if (next.outcome || next.melds.flat().length > s.melds.flat().length) sfx.capture();
    else sfx.place();
    setS(next);
    setSel(-1);
  };
  const claims = claimsFor(s, 0);
  const resolve = (own: Claim | null) => act(resolveClaims(s, range(4).map((p) => (p ? chooseClaim(s, p, prefs.level) : own))));
  const mine = s.phase === 'discard' && s.turn === 0;
  useDelayed(s.phase === 'discard' && !mine, 750, s, () => act(mahjongAI(s, prefs.level)));
  useDelayed(s.phase === 'claim' && !claims.length, 380, s, () => resolve(null));

  const restart = (deals = prefs.deals) => act(newMahjong(deals));
  const suits = t('ui.mahjong4.tiles').split('\n');
  const nameOf = (k: number) => (k < 27 ? `${suits[Math.floor(k / 9)]} ${(k % 9) + 1}` : suits[3 + k - 27]);
  const calls = t('ui.mahjong4.calls').split('\n');
  const fanNames = t('ui.mahjong4.fans').split('\n');

  const tile = (x: Tile, extra = '') => (
    <span key={x} className={`mj-tile${extra}`} role="img" aria-label={nameOf(kindOf(x))}>
      <TileFace kind={kindOf(x)} index={prefs.index} />
    </span>
  );
  const melds = (list: readonly Meld[]) => (
    <div className="mj-melds">
      {list.map((m) => (
        <span key={m.tiles[0]} className="mj-meld">
          {m.tiles.map((x) => tile(x))}
        </span>
      ))}
    </div>
  );
  const seat = (p: number) => (
    <div className={`mj-name${!ended && (s.phase === 'claim' ? s.last?.by : s.turn) === p ? ' on' : ''}`}>
      <b>{WINDS[seatWind(s, p)]}</b> {names[p]} <span>{s.scores[p]}</span>
    </div>
  );
  const river = (p: number) => (
    <div className="mj-river">{s.discards[p].map((x) => tile(x, s.last?.tile === x ? ' last' : ''))}</div>
  );
  const hand = s.hands[0];
  const away = shanten(countKinds(hand), s.melds[0].length);
  const press = (x: Tile) => {
    if (sel === x) act(discardTile(s, x));
    else {
      sfx.tap();
      setSel(x);
    }
  };
  const label = (c: Claim) => calls[['chow', 'pung', 'kong', 'win'].indexOf(c.type)];
  const o = s.outcome;

  useSave('mahjong4', !over && (s.deal > 0 || s.discards.some((d) => d.length > 0)), { s });
  return (
    <GameShell
      title="Mahjong"
      accent="#047857"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Score', value: s.scores[0] },
        { label: 'Round', value: `${s.deal + 1}/${s.deals}` },
        { label: 'Left', value: s.wall.length },
        winsPill('mahjong4'),
      ]}
      onRestart={() => restart()}
      settingsContent={
        <>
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
          <Seg
            label={t('ui.rounds')}
            value={prefs.deals}
            options={[
              [1, '1'],
              [4, '4'],
            ]}
            onChange={(deals) => {
              setPrefs({ deals });
              restart(deals);
            }}
          />
          <Toggle label={t('ui.mahjong4.index')} value={prefs.index} onChange={(index) => setPrefs({ index })} />
        </>
      }
      helpContent={null}
    >
      <div className="k-panel">
        <div className="mj-table">
          {[3, 2, 1].map((p) => (
            <div key={p} className="mj-foe">
              {seat(p)}
              {ended && o ? <div className="mj-river">{s.hands[p].map((x) => tile(x))}</div> : <div className="mj-count">▮ {s.hands[p].length}</div>}
              {melds(s.melds[p])}
              {river(p)}
            </div>
          ))}
        </div>
        <div className="mj-own">
          {seat(0)}
          {river(0)}
        </div>
        <Status>
          {!ended &&
            (claims.length && s.last
              ? `${names[s.last.by]}: ${nameOf(kindOf(s.last.tile))}`
              : mine
                ? sel >= 0
                  ? t('ui.mahjong4.again')
                  : away <= 0
                    ? t('ui.mahjong4.ready')
                    : t('ui.mahjong4.discard')
                : t('ui.turnOf', { player: names[s.turn] }))}
        </Status>
        <div className="mj-actions">
          <Row>
            {claims.map((c) => (
              <Btn key={c.type + c.tiles.join()} primary onClick={() => resolve(c)}>
                {label(c)}
                {c.type === 'chow' && ` ${[...c.tiles, s.last!.tile].map((x) => (kindOf(x) % 9) + 1).sort().join('-')}`}
              </Btn>
            ))}
            {claims.length > 0 && <Btn onClick={() => resolve(null)}>{t('ui.pass')}</Btn>}
            {mine && canWinSelf(s) && (
              <Btn primary onClick={() => act(winSelf(s))}>
                {calls[3]}
              </Btn>
            )}
            {mine &&
              kongKinds(s).map((k) => (
                <Btn key={k} primary onClick={() => act(makeKong(s, k))}>
                  {calls[2]} {nameOf(k)}
                </Btn>
              ))}
            {mine && (
              <Btn
                onClick={() => {
                  sfx.tap();
                  setSel(chooseDiscard(s, 3));
                }}
              >
                {t('ui.hint')}
              </Btn>
            )}
          </Row>
        </div>
        {melds(s.melds[0])}
        <div className="mj-hand">
          {hand.map((x) => (
            <button
              key={x}
              type="button"
              className={`mj-tile${sel === x ? ' up' : ''}${x === s.drawn && mine ? ' new' : ''}`}
              aria-label={nameOf(kindOf(x))}
              aria-pressed={sel === x}
              disabled={!mine}
              onClick={() => press(x)}
            >
              <TileFace kind={kindOf(x)} index={prefs.index} />
            </button>
          ))}
        </div>
        {ended && o && (
          <Banner
            title={over ? t(won ? 'ui.youWin' : 'ui.youLost') : o.winner < 0 ? t('ui.draw') : o.winner ? t('ui.winnerWins', { winner: names[o.winner] }) : t('ui.youWin')}
            sub={
              <>
                {o.winner >= 0 && (
                  <span className="mj-fans">
                    {names[o.winner]}: {['+1', ...o.fans.map(([f, n]) => `${fanNames[FANS.indexOf(f)]} +${n}`)].join(' · ')}
                  </span>
                )}
                {names.map((name, p) => `${name}: ${s.scores[p]} (${o.gained[p] > 0 ? '+' : ''}${o.gained[p]})`).join(' · ')}
              </>
            }
          >
            {o.winner >= 0 && melds(s.melds[o.winner])}
            {o.winner >= 0 && <div className="mj-hand shown">{s.hands[o.winner].map((x) => tile(x, x === o.tile ? ' last' : ''))}</div>}
            <Btn primary onClick={() => (over ? restart() : act(nextMahjong(s)))}>
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
