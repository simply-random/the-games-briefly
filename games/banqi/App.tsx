import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { currentLanguage, useT } from '../../shared/i18n';
import {
  Banner, Btn, Seg, Status, svgButton, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { range } from '../../shared/util';
import { COLS, COUNTS, ROWS, banqiAI, banqiMoves, moveBanqi, newBanqi, ownerOf, rankOf, type BanqiMove } from './engine';

interface Prefs extends VersusPrefs {
  labels: 'zh' | 'num';
}
const ZH = ['', ' 兵炮傌俥相仕帥', ' 卒包馬車象士將'];
/** Cannons capture by jumping, whatever the rank, so they get a symbol instead of a number. */
const NUM = ['', '1', '◎', '2', '3', '4', '5', '6'];

export function AppBanqi() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<Prefs>('banqi', { mode: 'ai', level: 2, labels: currentLanguage() === 'zh' ? 'zh' : 'num' });
  const saved = useSaved('banqi');
  const [s, setS] = useState(() => saved.get('s', () => newBanqi()));
  const [sel, setSel] = useState(-1);
  const ai = prefs.mode === 'ai';
  const over = s.result > 0;
  const human = s.starter || 1;
  const aiTurn = ai && !over && s.starter > 0 && s.turn !== human;
  useResult('banqi', over && ai, () => ({ won: s.result === human }));

  const play = (m: BanqiMove) => {
    if (m.from === m.to) sfx.flip();
    else if (s.cells[m.to]) sfx.capture();
    else sfx.place();
    setS(moveBanqi(s, m));
    setSel(-1);
  };
  useDelayed(aiTurn, 500, s, () => play(banqiAI(s, prefs.level)));
  const restart = () => {
    sfx.tap();
    setS(newBanqi());
    setSel(-1);
  };
  const moves = aiTurn || over ? [] : banqiMoves(s);
  const targets = new Set(moves.filter((m) => m.from === sel && m.to !== sel).map((m) => m.to));
  const usable = new Set(moves.map((m) => m.from));
  const tap = (i: number) => {
    if (targets.has(i)) play({ from: sel, to: i });
    else if (!s.up[i]) play({ from: i, to: i });
    else {
      sfx.tap();
      setSel(sel === i ? -1 : i);
    }
  };
  const side = (p: number) => t(p === 1 ? 'ui.red' : 'ui.black');
  const names = t('ui.banqi.pieces').split('\n');
  const mark = (x: number) => (prefs.labels === 'zh' ? ZH[ownerOf(x)][rankOf(x)] : NUM[rankOf(x)]);
  const count = (o: number) => s.cells.filter((x) => ownerOf(x) === o).length;
  const lost = (o: number) =>
    range(8).flatMap((k) => range(COUNTS[k] - s.cells.filter((x) => x === o * 10 + k).length).map((n) => ({ x: o * 10 + k, n })));

  useSave('banqi', !over && s.last !== null, { s });
  return (
    <GameShell
      title="Banqi"
      accent="#b91c1c"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Turn', value: s.starter ? side(s.turn) : '–' },
        { label: 'Pieces', value: s.starter ? `${count(1)} : ${count(2)}` : '16 : 16' },
        winsPill('banqi'),
      ]}
      onRestart={restart}
      settingsContent={
        <>
          <VersusSettings
            prefs={prefs}
            onChange={(patch) => {
              setPrefs(patch);
              restart();
            }}
          />
          <Seg
            label={t('ui.junqi.labels')}
            value={prefs.labels}
            options={[
              ['num', '1–6'],
              ['zh', '中文'],
            ]}
            onChange={(labels) => setPrefs({ labels })}
          />
        </>
      }
      helpContent={null}
    >
      <Status>
        {!over &&
          (sel >= 0
            ? names[rankOf(s.cells[sel]) - 1]
            : aiTurn
              ? t('ui.aiThinking')
              : !s.starter
                ? t('ui.junqi.flipFirst')
                : ai
                  ? t('ui.junqi.youAre', { player: side(human) })
                  : t('ui.turnOf', { player: side(s.turn) }))}
      </Status>
      <div className="k-panel bq-panel">
        <svg viewBox={`0 0 ${COLS} ${ROWS}`}>
          {s.cells.map((x, i) => {
            const target = targets.has(i);
            const moved = s.last && (s.last.from === i || s.last.to === i);
            const open = s.up[i] || (over && x > 0);
            const label = !x ? '–' : open ? `${side(ownerOf(x))}, ${names[rankOf(x) - 1]}` : '?';
            return (
              <g
                key={i}
                transform={`translate(${(i % COLS) + 0.5} ${Math.floor(i / COLS) + 0.5})`}
                {...svgButton(`${Math.floor(i / COLS) + 1}, ${(i % COLS) + 1}: ${label}`, target || usable.has(i) ? () => tap(i) : undefined)}
              >
                <rect x="-.5" y="-.5" width="1" height="1" className={`sq${moved ? ' last' : ''}`} />
                {x > 0 && (
                  <g className={`man ${open ? `o${ownerOf(x)}` : 'back'}${sel === i ? ' sel' : ''}`}>
                    <circle r=".41" />
                    <circle r=".33" className="rim" />
                    {open && <text y=".17">{mark(x)}</text>}
                  </g>
                )}
                {target && (x ? <circle r=".44" className="aim" /> : <circle r=".13" className="dot" />)}
              </g>
            );
          })}
        </svg>
        {over && (
          <Banner
            title={s.result === 3 ? t('ui.draw') : ai ? t(s.result === human ? 'ui.youWin' : 'ui.youLost') : t('ui.winnerWins', { winner: side(s.result) })}
          >
            <Btn primary onClick={restart}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
      <div className="bq-lost">
        {[1, 2].map((o) => (
          <div key={o} className={`o${o}`}>
            {lost(o).map(({ x, n }) => (
              <span key={`${x}-${n}`}>{mark(x)}</span>
            ))}
          </div>
        ))}
      </div>
    </GameShell>
  );
}
