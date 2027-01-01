import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import {
  bestTable, checkTable, colorOf, drawRummy, isJoker, meldOf, newRummy, numberOf, playRummy, rackValue, type RummyState, type Tile,
} from './engine';

const MARKS = ['●', '◆', '▲', '■'];

function TileView({ tile, picked, fresh, onClick }: { tile: Tile; picked?: boolean; fresh?: boolean; onClick?: () => void }) {
  const joker = isJoker(tile);
  return (
    <button
      type="button"
      className={`tr-tile ${joker ? 'joker' : `c${colorOf(tile)}`}${picked ? ' picked' : ''}${fresh ? ' fresh' : ''}`}
      aria-label={joker ? 'Joker' : `${numberOf(tile)} ${MARKS[colorOf(tile)]}`}
      aria-pressed={picked}
      disabled={!onClick}
      onClick={onClick}
    >
      {joker ? '☺' : numberOf(tile)}
      <i>{joker ? '★' : MARKS[colorOf(tile)]}</i>
    </button>
  );
}

export function AppTileRummy() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('tilerummy', { players: 2, level: 2, byNumber: 0 });
  const saved = useSaved('tilerummy');
  const [s, setS] = useState(() => saved.get('s', () => newRummy(prefs.players)));
  /** The table as the player is rearranging it, or null before any change. */
  const [draft, setDraft] = useState<Tile[][] | null>(null);
  const [sel, setSel] = useState<readonly Tile[]>([]);
  const over = s.winner >= 0;
  const mine = !over && s.turn === 0;
  useResult('tilerummy', over, () => ({ won: s.winner === 0 }));

  const act = (next: RummyState) => {
    if (next.last?.count) sfx.place();
    else sfx.card();
    setS(next);
    setDraft(null);
    setSel([]);
  };
  useDelayed(!over && !mine, 1300, s, () => {
    const table = bestTable(s, prefs.level);
    act(table ? playRummy(s, table) : drawRummy(s));
  });
  const restart = (players = prefs.players) => act(newRummy(players));

  const table = draft ?? s.table;
  const fixed = new Set(s.table.flat());
  const down = new Set(table.flat());
  const order = (x: Tile) => (isJoker(x) ? 999 + x : prefs.byNumber ? numberOf(x) * 10 + colorOf(x) : colorOf(x) * 20 + numberOf(x));
  const rack = s.racks[0].filter((x) => !down.has(x)).sort((a, b) => order(a) - order(b));
  const problem = mine ? checkTable(s, table) : null;
  const name = (p: number) => (p === 0 ? t('ui.you') : `${t('ui.ai')} ${p}`);

  const toggle = (x: Tile) => {
    sfx.tap();
    setSel(sel.includes(x) ? sel.filter((y) => y !== x) : [...sel, x]);
  };
  /** Moves the picked tiles to set `k`, to a new set when `k` is the table's length, or back to the rack when it is -1. */
  const moveTo = (k: number) => {
    sfx.place();
    const moving = k < 0 ? sel.filter((x) => !fixed.has(x)) : sel;
    const next = [...table, []].map((set, i) => {
      const rest = set.filter((x) => !moving.includes(x));
      const joined = i === k ? [...rest, ...moving] : rest;
      return meldOf(joined)?.tiles ?? joined;
    });
    setDraft(next.filter((set) => set.length));
    setSel([]);
  };
  const hint = () => {
    sfx.tap();
    setSel([]);
    setDraft(bestTable(s, 3));
    setAsked(s);
  };
  const [asked, setAsked] = useState<RummyState | null>(null);
  const nothing = asked === s && !draft;
  const canReturn = sel.some((x) => down.has(x) && !fixed.has(x));

  const status = () => {
    if (over) return '';
    if (!mine) return t('ui.turnOf', { player: name(s.turn) });
    if (nothing) return t('ui.tilerummy.none');
    if (problem === 'invalid') return t('ui.tilerummy.invalid');
    if (problem === 'first') return t('ui.tilerummy.first');
    if (sel.length) return t('ui.tilerummy.place');
    return s.last ? `${name(s.last.by)}: ${s.last.count ? `+${s.last.count}` : t('ui.drawTile')} · ${t('ui.yourTurn')}` : t('ui.yourTurn');
  };

  useSave('tilerummy', !over && s.last !== null, { s });
  return (
    <GameShell
      title="Tile Rummy"
      accent="#b45309"
      iconUrl="./icon.svg"
      pills={[{ label: 'Hand', value: rack.length }, { label: 'Stock', value: s.stock.length }, winsPill('tilerummy')]}
      onRestart={() => restart()}
      settingsContent={
        <>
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
      <div className="k-panel">
        <div className="tr-foes">
          {s.racks.slice(1).map((r, k) => (
            <span key={k} className={!over && s.turn === k + 1 ? 'on' : ''}>
              {name(k + 1)} · {r.length}
            </span>
          ))}
        </div>
        <div className="tr-table">
          {table.map((set, k) => (
            <div key={set[0]} className={`tr-set${meldOf(set) ? '' : ' bad'}`}>
              {set.map((x) => (
                <TileView
                  key={x}
                  tile={x}
                  picked={sel.includes(x)}
                  fresh={s.fresh.includes(x) || !fixed.has(x)}
                  onClick={mine && (s.opened[0] || !fixed.has(x)) ? () => toggle(x) : undefined}
                />
              ))}
              {sel.length > 0 && (s.opened[0] || !fixed.has(set[0])) && !sel.every((x) => set.includes(x)) && (
                <button type="button" className="tr-add" aria-label={`${t('ui.move')} → ${k + 1}`} onClick={() => moveTo(k)}>
                  +
                </button>
              )}
            </div>
          ))}
          {sel.length > 0 && (
            <button type="button" className="tr-new" onClick={() => moveTo(table.length)}>
              + {t('ui.tilerummy.newSet')}
            </button>
          )}
          {!table.length && !sel.length && <span className="tr-empty">{t('ui.tilerummy.pick')}</span>}
        </div>
        <Status>{status()}</Status>
        <div className="tr-rack">
          {rack.map((x) => (
            <TileView key={x} tile={x} picked={sel.includes(x)} onClick={mine ? () => toggle(x) : undefined} />
          ))}
        </div>
        <Row>
          <Btn primary disabled={!mine || problem !== null} onClick={() => act(playRummy(s, table))}>
            {t('ui.endTurn')}
          </Btn>
          <Btn disabled={!mine || draft !== null} onClick={() => act(drawRummy(s))}>
            {t(s.stock.length ? 'ui.drawTile' : 'ui.pass')}
          </Btn>
          {canReturn ? (
            <Btn onClick={() => moveTo(-1)}>{t('ui.tilerummy.takeBack')}</Btn>
          ) : (
            <Btn
              disabled={!draft && !sel.length}
              onClick={() => {
                sfx.tap();
                setDraft(null);
                setSel([]);
              }}
            >
              {t('ui.reset')}
            </Btn>
          )}
          <Btn disabled={!mine} onClick={hint}>
            {t('ui.hint')}
          </Btn>
          <Btn onClick={() => setPrefs({ byNumber: 1 - prefs.byNumber })}>{t('ui.sort')}</Btn>
        </Row>
        {over && (
          <Banner
            title={t(s.winner === 0 ? 'ui.youWin' : 'ui.youLost')}
            sub={s.racks.map((r, p) => `${name(p)}: ${r.length ? `−${rackValue(r)}` : '✓'}`).join(' · ')}
          >
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
