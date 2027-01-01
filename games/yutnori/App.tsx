import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import {
  Banner, Btn, Row, Seg, Status, svgButton, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import { CENTRE, chooseYut, HOME, isStuck, LAST, movable, moveYut, newYut, passYut, pathOf, throwSticks, YARD, type YutState } from './engine';

interface Prefs extends VersusPrefs {
  count: number;
}

/** Position of every station on a board of 5 × 5 units. */
function spot(i: number): [number, number] {
  if (i === LAST || i === 0) return [5, 5];
  if (i <= 5) return [5, 5 - i];
  if (i <= 10) return [10 - i, 0];
  if (i <= 15) return [0, i - 10];
  if (i < 20) return [i - 15, 5];
  if (i === CENTRE) return [2.5, 2.5];
  const third = (k: number) => (k * 5) / 6;
  if (i < CENTRE) return [5 - third(i - 19), third(i - 19)];
  if (i < 25) return [5 - third(i - 19), third(i - 19)];
  return i < 27 ? [third(i - 24), third(i - 24)] : [third(i - 23), third(i - 23)];
}
const STATIONS = [...range(19).map((i) => i + 1), ...range(10).map((i) => i + 20)];
const COLORS = ['#dc2626', '#2563eb'];

export function AppYutnori() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<Prefs>('yutnori', { mode: 'ai', level: 2, count: 4 });
  const saved = useSaved('yutnori');
  const [s, setS] = useState(() => saved.get('s', () => newYut(prefs.count)));
  const [picked, setPicked] = useState(0);
  const ai = prefs.mode === 'ai';
  const over = s.winner >= 0;
  const aiTurn = ai && !over && s.turn === 1;
  const stuck = !over && s.steps.length > 0 && isStuck(s);
  const moving = !over && !s.rolls && !stuck;
  useResult('yutnori', over && ai, () => ({ won: s.winner === 0 }));

  const toss = () => {
    sfx.dice();
    setS(throwSticks(s));
    setPicked(0);
  };
  const move = (k: number, use: number) => {
    const next = moveYut(s, k, use);
    if (next.event) sfx.capture();
    else sfx.place();
    setS(next);
    setPicked(0);
  };
  const restart = (count = prefs.count) => {
    sfx.tap();
    setS(newYut(count));
    setPicked(0);
  };
  useDelayed(!over && (aiTurn || stuck), stuck ? 1400 : 950, s, () => {
    if (stuck) setS(passYut(s));
    else if (s.rolls) toss();
    else {
      const m = chooseYut(s, prefs.level);
      move(m.k, m.use);
    }
  });

  const names = t('ui.yutnori.throws').split('\n');
  const nameOf = (n: number) => names[n < 0 ? 0 : n];
  const playerName = (p: number) => (ai ? t(p ? 'ui.ai' : 'ui.you') : t(p ? 'ui.blue' : 'ui.red'));
  const use = Math.min(picked, s.steps.length - 1);
  const ready = moving && !aiTurn ? movable(s, s.steps[use]) : [];
  const ends = new Set(ready.map((k) => pathOf(s.pieces[s.turn][k], s.steps[use]).pop()));

  const place = (p: number, k: number): { x: number; y: number; r: number } => {
    const at = s.pieces[p][k];
    const count = s.pieces[p].length;
    if (at === YARD || at === HOME) return { x: p ? 5 - (count - 1 - k) * 0.56 : k * 0.56, y: 6.2, r: 0.24 };
    const [x, y] = spot(at);
    const nth = s.pieces[p].slice(0, k).filter((o) => o === at).length;
    return { x: x + nth * 0.1, y: y - nth * 0.13, r: 0.3 };
  };

  useSave('yutnori', !over && (s.sticks !== null || s.turn > 0), { s } satisfies { s: YutState });
  return (
    <GameShell
      title="Yut Nori"
      accent="#b45309"
      iconUrl="./icon.svg"
      pills={[{ label: 'Turn', value: playerName(s.turn) }, winsPill('yutnori')]}
      onRestart={() => restart()}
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
            label={t('ui.tokens')}
            value={prefs.count}
            options={[
              [2, '2'],
              [4, '4'],
            ]}
            onChange={(count) => {
              setPrefs({ count });
              restart(count);
            }}
          />
        </>
      }
      helpContent={null}
    >
      <div className="k-panel yn">
        <svg viewBox="-.6 -.6 6.2 7.2">
          <path d="M5 5V0H0V5ZM5 0L0 5M0 0L5 5" className="road" />
          {[0, ...STATIONS].map((i) => {
            const [x, y] = spot(i);
            const big = i === 0 || i === 5 || i === 10 || i === 15 || i === CENTRE;
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={big ? 0.38 : 0.24} className={`stop${ends.has(i) || (i === 0 && ends.has(LAST)) ? ' end' : ''}`} />
                {big && <circle cx={x} cy={y} r="0.28" className="ring" />}
              </g>
            );
          })}
          <path d="M4.86 5V4.82M4.76 4.9L4.86 4.78L4.96 4.9" className="arrow" />
          {range(2).flatMap((p) =>
            s.pieces[p].map((at, k) => {
              const { x, y, r } = place(p, k);
              const act = p === s.turn && ready.some((j) => j === k || (at !== YARD && s.pieces[p][j] === at));
              return (
                <g
                  key={`${p}${k}`}
                  className={`man${act ? ' ready' : ''}${at === HOME ? ' home' : ''}`}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  {...svgButton(`${playerName(p)} ${k + 1}: ${at === HOME ? '✓' : at === YARD ? 0 : at}`, act ? () => move(k, use) : undefined)}
                >
                  <circle r={r} fill={COLORS[p]} />
                  {at === HOME && <path d="M-.1 0L-.02 .09L.12 -.09" />}
                </g>
              );
            }),
          )}
        </svg>
        {over && (
          <Banner title={ai ? t(s.winner ? 'ui.youLost' : 'ui.youWin') : t('ui.winnerWins', { winner: playerName(s.winner) })}>
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
      <div className="yn-sticks" aria-hidden="true">
        {range(4).map((i) => (
          <i key={i} className={s.sticks ? (s.sticks[i] ? 'flat' : 'round') : 'round'}>
            {s.sticks?.[i] ? (i ? '' : '●') : '×××'}
          </i>
        ))}
      </div>
      <Status>
        {!over &&
          (stuck
            ? `${nameOf(s.steps[0])}: ${t('ui.noMovesLeft')}`
            : aiTurn
              ? t('ui.aiThinking')
              : `${ai ? '' : `${playerName(s.turn)}: `}${t(s.rolls ? (s.event || s.steps.length ? 'ui.yutnori.again' : 'ui.yutnori.throw') : 'ui.chooseToken')}`)}
      </Status>
      <Row>
        {s.steps.map((n, i) => (
          <Btn key={i} pressed={moving && !aiTurn && i === use} disabled={!moving || aiTurn || !movable(s, n).length} onClick={() => setPicked(i)}>
            {nameOf(n)} · {n > 0 ? `+${n}` : '−1'}
          </Btn>
        ))}
        {!over && s.rolls > 0 && !aiTurn && (
          <Btn primary onClick={toss}>
            {t('ui.yutnori.toss')}
          </Btn>
        )}
      </Row>
    </GameShell>
  );
}
