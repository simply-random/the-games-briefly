import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import {
  Banner, Btn, Seg, Status, svgButton, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import { amazonsAI, amazonsMoves, arrowsAt, moveAmazons, newAmazons, reach, type AmazonsMove } from './engine';

interface Prefs extends VersusPrefs {
  size: number;
}

export function AppAmazons() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<Prefs>('amazons', { mode: 'ai', level: 2, size: 8 });
  const saved = useSaved('amazons');
  const [s, setS] = useState(() => saved.get('s', () => newAmazons(prefs.size)));
  const [from, setFrom] = useState(-1);
  const [to, setTo] = useState(-1);
  const { n } = s;
  const ai = prefs.mode === 'ai';
  const over = s.result > 0;
  const aiTurn = ai && !over && s.turn === 2;
  useResult('amazons', over && ai, () => ({ won: s.result === 1 }));

  const play = (m: AmazonsMove) => {
    sfx.place();
    setS(moveAmazons(s, m));
    setFrom(-1);
    setTo(-1);
  };
  useDelayed(aiTurn, 450, s, () => play(amazonsAI(s, prefs.level)));
  const restart = (size = prefs.size) => {
    sfx.tap();
    setS(newAmazons(size));
    setFrom(-1);
    setTo(-1);
  };

  const cells = s.cells.map((x, i) => (to >= 0 && i === from ? 0 : i === to ? s.turn : x));
  const targets = new Set(aiTurn || over || from < 0 ? [] : to >= 0 ? arrowsAt(s, from, to) : reach(n, s.cells, from));
  const tap = (i: number) => {
    if (targets.has(i)) {
      if (to >= 0) return play({ from, to, arrow: i });
      sfx.tap();
      return setTo(i);
    }
    sfx.tap();
    // Tapping the moved amazon takes the move back.
    if (to >= 0) return setTo(-1);
    setFrom(from === i ? -1 : i);
  };
  const side = (p: number) => t(p === 1 ? 'ui.white' : 'ui.black');
  const usable = (i: number) => !aiTurn && !over && (targets.has(i) || (to >= 0 ? i === to : s.cells[i] === s.turn));
  const count = over ? 0 : amazonsMoves(s).length;

  useSave('amazons', !over && s.last !== null, { s });
  return (
    <GameShell
      title="Amazons"
      accent="#a16207"
      iconUrl="./icon.svg"
      pills={[{ label: 'Turn', value: side(s.turn) }, { label: 'Moves', value: count }, winsPill('amazons')]}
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
            label={t('ui.boardSize')}
            value={prefs.size}
            options={[
              [6, '6×6'],
              [8, '8×8'],
              [10, '10×10'],
            ]}
            onChange={(size) => {
              setPrefs({ size });
              restart(size);
            }}
          />
        </>
      }
      helpContent={null}
    >
      <Status>
        {!over && (aiTurn ? t('ui.aiThinking') : `${side(s.turn)}: ${t(to >= 0 ? 'ui.amazons.shoot' : from >= 0 ? 'ui.amazons.move' : 'ui.amazons.pick')}`)}
      </Status>
      <div className="k-panel az-panel">
        <svg viewBox={`0 0 ${n} ${n}`}>
          {range(n * n).map((i) => {
            const [r, c] = [Math.floor(i / n), i % n];
            const x = cells[i];
            const mark = to < 0 && s.last !== null && (i === s.last.to || i === s.last.from);
            return (
              <g
                key={i}
                transform={`translate(${c + 0.5} ${r + 0.5})`}
                {...svgButton(`${r + 1}, ${c + 1}: ${x === 3 ? '×' : x ? side(x) : '–'}`, usable(i) ? () => tap(i) : undefined)}
              >
                <rect x="-.5" y="-.5" width="1" height="1" className={`sq${(r + c) % 2 ? ' odd' : ''}${mark ? ' last' : ''}`} />
                {x === 3 && <rect x="-.38" y="-.38" width=".76" height=".76" rx=".16" className={`stone${s.last?.arrow === i ? ' new' : ''}`} />}
                {(x === 1 || x === 2) && (
                  <path
                    d="M-.27 .3L-.35 -.2L-.17 .02L0 -.33L.17 .02L.35 -.2L.27 .3Z"
                    className={`queen q${x}${i === (to >= 0 ? to : from) ? ' sel' : ''}`}
                  />
                )}
                {targets.has(i) && (to >= 0 ? <path d="M-.14 -.14L.14 .14M.14 -.14L-.14 .14" className="aim" /> : <circle r=".15" className="dot" />)}
              </g>
            );
          })}
        </svg>
        {over && (
          <Banner title={ai ? t(s.result === 1 ? 'ui.youWin' : 'ui.youLost') : t('ui.winnerWins', { winner: side(s.result) })} sub={`${side(3 - s.result)}: ${t('ui.noMovesLeft')}`}>
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
