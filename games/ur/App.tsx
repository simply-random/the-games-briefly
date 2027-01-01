import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import {
  Banner, Btn, Status, svgButton, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { range, sum } from '../../shared/util';
import { useSave, useSaved } from '../../shared/save';
import { chooseUr, HOME, moveUr, newUr, passUr, PIECES, ROSETTES, squareOf, throwUr, urMoves } from './engine';

/** Squares of the board with whether they bear a rosette. */
const SQUARES = [0, 1].flatMap((p) =>
  range(14)
    .map((k) => k + 1)
    .filter((step) => p === 0 || step < 5 || step > 12)
    .map((step) => ({ at: squareOf(p, step), rosette: ROSETTES.includes(step) })),
);

export function AppUr() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<VersusPrefs>('ur', { mode: 'ai', level: 2 });
  const saved = useSaved('ur');
  const [s, setS] = useState(() => saved.get('s', newUr));
  const ai = prefs.mode === 'ai';
  const over = s.winner >= 0;
  const aiTurn = ai && !over && s.turn === 1;
  const roll = sum(s.dice ?? []);
  const moves = over || !s.dice ? [] : urMoves(s);
  const stuck = !over && s.dice !== null && !moves.length;
  useResult('ur', over && ai, () => ({ won: s.winner === 0 }));

  const cast = () => {
    sfx.dice();
    setS(throwUr(s));
  };
  const move = (k: number) => {
    const { next, captured } = moveUr(s, k);
    if (captured) sfx.capture();
    else sfx.place();
    setS(next);
  };
  useDelayed(!over && (aiTurn || stuck), stuck ? 1100 : 750, s, () => {
    if (stuck) setS(passUr(s));
    else if (!s.dice) cast();
    else move(chooseUr(s, prefs.level));
  });
  const restart = () => {
    sfx.tap();
    setS(newUr());
  };
  const name = (p: number) => (ai ? t(p ? 'ui.ai' : 'ui.you') : t(p ? 'ui.black' : 'ui.white'));

  /** Waiting pieces lie beside the start square and finished ones at the other end. */
  const spot = (p: number, k: number): [number, number] => {
    const step = s.pieces[p][k];
    const row = p === 0 ? 4.55 : 0.45;
    if (step === 0) return [0.42 + s.pieces[p].slice(0, k).filter((x) => x === 0).length * 0.5, row];
    if (step === HOME) return [7.58 - s.pieces[p].slice(0, k).filter((x) => x === HOME).length * 0.5, row];
    const [r, c] = squareOf(p, step);
    return [c + 0.5, r + 1.5];
  };

  useSave('ur', !over && (s.dice !== null || s.turn > 0 || s.pieces.some((own) => own.some(Boolean))), { s });
  return (
    <GameShell
      title="Royal Game of Ur"
      accent="#1d4ed8"
      iconUrl="./icon.svg"
      pills={[
        { label: ai ? 'You' : 'White', value: `${s.pieces[0].filter((x) => x === HOME).length} / ${PIECES}` },
        { label: ai ? 'AI' : 'Black', value: `${s.pieces[1].filter((x) => x === HOME).length} / ${PIECES}` },
        winsPill('ur'),
      ]}
      onRestart={restart}
      settingsContent={
        <VersusSettings
          prefs={prefs}
          onChange={(patch) => {
            setPrefs(patch);
            restart();
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel ur-panel">
        <svg viewBox="0 0 8 5">
          {SQUARES.map(({ at: [r, c], rosette }) => (
            <g key={`${r}-${c}`} transform={`translate(${c} ${r + 1})`}>
              <rect x="0.04" y="0.04" width="0.92" height="0.92" rx="0.1" className={rosette ? 'ur-star' : 'ur-square'} />
              {rosette
                ? range(8).map((k) => <ellipse key={k} cx="0.5" cy="0.27" rx="0.09" ry="0.17" transform={`rotate(${k * 45} 0.5 0.5)`} className="ur-petal" />)
                : [0.24, 0.5, 0.76].map((x) => <circle key={x} cx={x} cy={x} r="0.05" className="ur-dot" />)}
            </g>
          ))}
          {s.pieces.flatMap((own, p) =>
            own.map((step, k) => {
              const [x, y] = spot(p, k);
              const usable = !aiTurn && s.turn === p && moves.includes(k);
              const onBoard = step > 0 && step < HOME;
              return (
                <g
                  key={`${p}-${k}`}
                  className={`ur-piece p${p}${usable ? ' ready' : ''}`}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  {...svgButton(`${name(p)} ${k + 1}: ${step} / ${HOME}`, usable ? () => move(k) : undefined)}
                >
                  {usable && <circle r="0.45" fill="transparent" stroke="none" />}
                  <circle r={onBoard ? 0.33 : 0.23} />
                  <circle r={onBoard ? 0.1 : 0.07} className="eye" />
                </g>
              );
            }),
          )}
        </svg>
        {over && (
          <Banner title={ai ? t(s.winner === 0 ? 'ui.youWin' : 'ui.youLost') : t('ui.winnerWins', { winner: name(s.winner) })}>
            <Btn primary onClick={restart}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
      <div className="k-row ur-throw">
        {range(4).map((k) => (
          <svg key={k} viewBox="0 0 24 22" className="ur-die" aria-hidden="true">
            <path d="M12 1L23 21H1Z" />
            {s.dice && s.dice[k] === 1 && <circle cx="12" cy="6" r="3.2" />}
          </svg>
        ))}
        <b aria-live="polite">{s.dice ? roll : '–'}</b>
        {!over && (
          <Btn primary disabled={aiTurn || s.dice !== null} onClick={cast}>
            {t('ui.roll')}
          </Btn>
        )}
      </div>
      <Status>
        {!over && (stuck ? t('ui.noMovesLeft') : s.dice && !aiTurn ? t('ui.choosePiece') : aiTurn ? t('ui.aiThinking') : ai ? t('ui.yourTurn') : t('ui.turnOf', { player: name(s.turn) }))}
      </Status>
    </GameShell>
  );
}
