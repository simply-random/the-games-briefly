import { useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import { useSave, useSaved } from '../../shared/save';
import { canMove, dominoAI, drawOrPass, endsFor, newDominoes, nextDominoRound, playTile, type End, type Tile } from './engine';

export function AppDominoes() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('dominoes', { players: 2, target: 50 });
  const saved = useSaved('dominoes');
  const [s, setS] = useState(() => saved.get('s', () => newDominoes(prefs.players, prefs.target)));
  const [sel, setSel] = useState<Tile | null>(null);
  const table = useRef<HTMLDivElement>(null);
  const over = s.phase === 'over';
  const won = over && s.scores[0] === Math.max(...s.scores);
  useResult('dominoes', over, () => ({ won, score: s.scores[0] }));
  const mine = s.phase === 'play' && s.turn === 0;
  useDelayed(s.phase === 'play' && !mine, 800, s, () => {
    const next = dominoAI(s);
    if (next.chain.length > s.chain.length) sfx.place();
    else sfx.tick();
    setS(next);
  });
  const restart = (players = prefs.players, target = prefs.target) => {
    sfx.tap();
    setS(newDominoes(players, target));
    setSel(null);
  };
  const put = (tile: Tile, end: End) => {
    sfx.place();
    setS(playTile(s, tile, end));
    setSel(null);
  };
  const tap = (tile: Tile) => {
    const ends = endsFor(s.chain, tile);
    // Ask for a side only when the two ends differ.
    const same = s.chain.length > 0 && s.chain[0][0] === s.chain[s.chain.length - 1][1];
    if (ends.length === 1 || same) put(tile, ends[0]);
    else {
      sfx.tap();
      setSel(sel === tile ? null : tile);
    }
  };
  useEffect(() => {
    table.current?.scrollTo({ top: table.current.scrollHeight });
  }, [s.chain.length]);
  const name = (p: number) => (p === 0 ? t('ui.you') : `${t('ui.ai')} ${p}`);
  const stuck = mine && !canMove(s);

  useSave('dominoes', !over && (s.chain.length > 0 || s.scores.some((x) => x > 0)), { s });
  return (
    <GameShell
      title="Dominoes"
      accent="#475569"
      iconUrl="./icon.svg"
      pills={[{ label: 'Score', value: s.scores[0] }, { label: 'Target', value: s.target }, { label: 'Stock', value: s.stock.length }, winsPill('dominoes')]}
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
            label={t('ui.pointLimit')}
            value={prefs.target}
            options={[
              [50, '50'],
              [100, '100'],
            ]}
            onChange={(target) => {
              setPrefs({ target });
              restart(prefs.players, target);
            }}
          />
        </>
      }
      helpContent={null}
    >
      <div className="k-panel">
        <div className="do-foes">
          {s.hands.slice(1).map((h, i) => (
            <span key={i} className={s.phase === 'play' && s.turn === i + 1 ? 'on' : ''}>
              {name(i + 1)} · {h.length} ▯ · {s.scores[i + 1]}
            </span>
          ))}
        </div>
        <div className="do-table" ref={table}>
          {s.chain.map((tile) => (
            <TileView key={`${Math.min(...tile)}${Math.max(...tile)}`} tile={tile} upright={tile[0] === tile[1]} />
          ))}
        </div>
        <Status>
          {s.phase === 'play' && (sel ? t('ui.chooseEnd') : stuck ? (s.stock.length ? t('ui.mustDraw') : t('ui.noMovesLeft')) : mine ? t('ui.yourTurn') : t('ui.turnOf', { player: name(s.turn) }))}
        </Status>
        {sel && (
          <div className="k-row">
            <Btn onClick={() => put(sel, 'left')}>
              ◀ {t('ui.left')} ({s.chain[0][0]})
            </Btn>
            <Btn onClick={() => put(sel, 'right')}>
              {t('ui.right')} ({s.chain[s.chain.length - 1][1]}) ▶
            </Btn>
          </div>
        )}
        <div className="do-hand">
          {s.hands[0].map((tile) => {
            const playable = mine && endsFor(s.chain, tile).length > 0;
            return (
              <button
                key={tile.join('')}
                type="button"
                className={`do-pick${sel === tile ? ' sel' : ''}${mine && !playable ? ' dim' : ''}`}
                disabled={!playable}
                onClick={() => tap(tile)}
                aria-label={tile.join('–')}
              >
                <TileView tile={tile} upright />
              </button>
            );
          })}
        </div>
        {stuck && (
          <div className="k-row" style={{ marginTop: 10 }}>
            <Btn
              primary
              onClick={() => {
                sfx.tick();
                setS(drawOrPass(s));
              }}
            >
              {s.stock.length ? t('ui.drawTile') : t('ui.skipTurn')}
            </Btn>
          </div>
        )}
        {s.phase !== 'play' && s.round && (
          <Banner
            title={over ? (won ? t('ui.youWin') : t('ui.youLost')) : s.round.winner < 0 ? t('ui.draw') : `${name(s.round.winner)} +${s.round.points}`}
            sub={s.scores.map((x, p) => `${name(p)}: ${x}`).join(' · ')}
          >
            <Btn
              primary
              onClick={() => {
                if (over) restart();
                else {
                  sfx.tap();
                  setS(nextDominoRound(s));
                }
              }}
            >
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}

const SPOTS: number[][] = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 3, 6, 2, 5, 8]];

function TileView({ tile, upright }: { tile: Tile; upright?: boolean }) {
  return (
    <svg className={`do-tile${upright ? ' up' : ''}`} viewBox={upright ? '0 0 20 40' : '0 0 40 20'} role="img" aria-label={tile.join('–')}>
      <rect x="0.7" y="0.7" width={upright ? 18.6 : 38.6} height={upright ? 38.6 : 18.6} rx="3" />
      <path d={upright ? 'M3 20H17' : 'M20 3V17'} />
      {range(2).map((half) =>
        SPOTS[tile[half]].map((p) => {
          // Sixes lie along the tile, so the pattern turns with it.
          const [a, b] = upright ? [p % 3, Math.floor(p / 3)] : [Math.floor(p / 3), p % 3];
          return <circle key={`${half}${p}`} cx={5 + a * 5 + (upright ? 0 : half * 20)} cy={5 + b * 5 + (upright ? half * 20 : 0)} r="1.7" />;
        }),
      )}
    </svg>
  );
}
