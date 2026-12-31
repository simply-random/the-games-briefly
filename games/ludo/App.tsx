import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Die, Seg, Status, svgButton, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import { useSave, useSaved } from '../../shared/save';
import {
  chooseLudo, HOME, movable, moveLudo, mustPass, newLudo, passLudo, rollLudo, SAFE, squareOf, TRACK, trackIndex, YARD,
} from './engine';

const COLORS = ['#ef4444', '#22c55e', '#eab308', '#3b82f6'];
const YARDS = [
  [0, 0],
  [0, 9],
  [9, 9],
  [9, 0],
];

export function AppLudo() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('ludo', { players: 4, tokens: 2 });
  const saved = useSaved('ludo');
  const [s, setS] = useState(() => saved.get('s', () => newLudo(prefs.players, prefs.tokens)));
  const over = s.winner >= 0;
  useResult('ludo', over, () => ({ won: s.winner === 0 }));
  const restart = (players = prefs.players, tokens = prefs.tokens) => {
    sfx.tap();
    setS(newLudo(players, tokens));
  };
  const roll = () => {
    sfx.dice();
    setS(rollLudo(s));
  };
  const move = (k: number) => {
    const { next, captured } = moveLudo(s, k);
    if (captured) sfx.capture();
    else sfx.place();
    setS(next);
  };
  const stuck = mustPass(s);
  const mine = s.turn === 0 && !over;
  useDelayed(!over && (!mine || stuck), stuck ? 900 : 600, s, () => {
    if (stuck) setS(passLudo(s));
    else if (s.die === null) roll();
    else move(chooseLudo(s));
  });
  const options = mine && !stuck ? movable(s) : [];
  const name = (p: number) => (p === 0 ? t('ui.you') : `${t('ui.ai')} ${p}`);

  const tokenSpot = (p: number, k: number): [number, number] => {
    const step = s.tokens[p][k];
    const color = s.colors[p];
    if (step === YARD) {
      const [r, c] = YARDS[color];
      return [r + 2 + (k > 1 ? 2 : 0), c + 2 + (k % 2) * 2];
    }
    if (step === HOME) {
      const [r, c] = squareOf(color, HOME);
      return [r + 0.5 + (k - 1.5) * 0.12, c + 0.5 + (k - 1.5) * 0.12];
    }
    const [r, c] = squareOf(color, step);
    // Fan out tokens that share a square.
    const here = s.tokens.flatMap((own, q) => own.flatMap((x, j) => (x >= 0 && x < HOME && String(squareOf(s.colors[q], x)) === `${r},${c}` ? [`${q}-${j}`] : [])));
    const n = here.indexOf(`${p}-${k}`);
    const spread = here.length > 1 ? (n - (here.length - 1) / 2) * Math.min(0.32, 0.7 / here.length) : 0;
    return [r + 0.5 + spread * 0.5, c + 0.5 + spread];
  };

  useSave('ludo', !over && (s.die !== null || s.turn > 0 || s.tokens.some((own) => own.some((x) => x >= 0))), { s });
  return (
    <GameShell
      title="Ludo"
      accent="#16a34a"
      iconUrl="./icon.svg"
      pills={[{ label: 'Turn', value: name(s.turn) }, winsPill('ludo')]}
      onRestart={() => restart()}
      settingsContent={
        <>
          <Seg
            label={t('ui.opponents')}
            value={prefs.players}
            options={[
              [2, '1'],
              [4, '3'],
            ]}
            onChange={(players) => {
              setPrefs({ players });
              restart(players);
            }}
          />
          <Seg
            label={t('ui.tokens')}
            value={prefs.tokens}
            options={[
              [2, '2'],
              [4, '4'],
            ]}
            onChange={(tokens) => {
              setPrefs({ tokens });
              restart(prefs.players, tokens);
            }}
          />
        </>
      }
      helpContent={null}
    >
      <div className="k-panel lu-panel">
        <svg viewBox="0 0 15 15">
          {YARDS.map(([r, c], color) => (
            <g key={color} opacity={s.colors.includes(color) ? 1 : 0.35}>
              <rect x={c} y={r} width="6" height="6" fill={COLORS[color]} />
              <rect x={c + 1} y={r + 1} width="4" height="4" rx="0.6" className="yard" />
            </g>
          ))}
          {TRACK.map(([r, c], i) => (
            <g key={i}>
              <rect x={c} y={r} width="1" height="1" className="square" style={i % 13 === 0 ? { fill: COLORS[i / 13] } : undefined} />
              {SAFE.includes(i) && i % 13 > 0 && (
                <text x={c + 0.5} y={r + 0.78} className="star">
                  ★
                </text>
              )}
            </g>
          ))}
          {range(4).flatMap((color) =>
            range(5).map((k) => {
              const [r, c] = squareOf(color, 51 + k);
              return <rect key={`${color}-${k}`} x={c} y={r} width="1" height="1" className="square" style={{ fill: COLORS[color] }} />;
            }),
          )}
          {['M6 6L7.5 7.5L6 9Z', 'M6 6L7.5 7.5L9 6Z', 'M9 6L7.5 7.5L9 9Z', 'M6 9L7.5 7.5L9 9Z'].map((d, i) => (
            <path key={d} d={d} fill={COLORS[i]} />
          ))}
          {s.tokens.flatMap((own, p) =>
            own.map((step, k) => {
              const [y, x] = tokenSpot(p, k);
              const ready = p === 0 && options.includes(k);
              return (
                <g
                  key={`${p}-${k}`}
                  className={`token${ready ? ' ready' : ''}`}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  {...svgButton(`${name(p)} ${k + 1}: ${step < 0 ? 0 : step > 50 ? step : trackIndex(s.colors[p], step) + 1}`, ready ? () => move(k) : undefined)}
                >
                  <circle r="0.4" fill={COLORS[s.colors[p]]} />
                  <circle r="0.17" fill="#fff" />
                </g>
              );
            }),
          )}
        </svg>
        {over && (
          <Banner title={s.winner === 0 ? t('ui.youWin') : t('ui.winnerWins', { winner: name(s.winner) })}>
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
      <div className="k-row">
        {s.die !== null && <Die value={s.die} />}
        {mine && s.die === null && (
          <Btn primary onClick={roll}>
            {t('ui.rollDice')}
          </Btn>
        )}
        <Status>{!over && (mine ? (options.length ? t('ui.chooseToken') : stuck ? t('ui.noMovesLeft') : t('ui.yourTurn')) : t('ui.turnOf', { player: name(s.turn) }))}</Status>
      </div>
    </GameShell>
  );
}
