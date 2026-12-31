import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import {
  Banner, Btn, Seg, Status, svgButton, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { foxAI, foxMoves, geeseLeft, moveFox, newFox, ON_BOARD, stopJump } from './engine';

interface Prefs extends VersusPrefs {
  side: 1 | 2;
}
const xy = (i: number) => [(i % 7) * 40 + 24, Math.floor(i / 7) * 40 + 24];

export function AppFoxGeese() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<Prefs>('foxgeese', { mode: 'ai', level: 2, side: 1 });
  const saved = useSaved('foxgeese');
  const [s, setS] = useState(() => saved.get('s', newFox));
  const [sel, setSel] = useState(-1);
  const ai = prefs.mode === 'ai';
  const over = s.result > 0;
  const aiTurn = ai && !over && s.turn !== prefs.side;
  useResult('foxgeese', over && ai, () => ({ won: s.result === prefs.side }));
  useDelayed(aiTurn, 600, s, () => {
    const next = foxAI(s, prefs.level);
    if (geeseLeft(next) < geeseLeft(s)) sfx.capture();
    else sfx.place();
    setS(next);
  });
  const restart = () => {
    sfx.tap();
    setS(newFox());
    setSel(-1);
  };
  const moves = aiTurn ? [] : foxMoves(s);
  const from = s.turn === 2 ? s.cells.indexOf(2) : sel;
  const targets = new Map(moves.filter((m) => m.from === from).map((m) => [m.to, m]));
  const tap = (i: number) => {
    const move = targets.get(i);
    if (move) {
      if (move.over !== undefined) sfx.capture();
      else sfx.place();
      setS(moveFox(s, move));
      setSel(-1);
    } else if (s.cells[i] === s.turn) {
      sfx.tap();
      setSel(sel === i ? -1 : i);
    }
  };
  const side = (p: number) => t(p === 1 ? 'ui.geese' : 'ui.fox');

  useSave('foxgeese', !over && (s.quiet > 0 || s.turn === 2 || geeseLeft(s) < geeseLeft(newFox())), { s });
  return (
    <GameShell
      title="Fox & Geese"
      accent="#ea580c"
      iconUrl="./icon.svg"
      pills={[{ label: 'Turn', value: side(s.turn) }, { label: 'Geese', value: geeseLeft(s) }, winsPill('foxgeese')]}
      onRestart={restart}
      settingsContent={
        <VersusSettings
          prefs={prefs}
          onChange={(patch) => {
            setPrefs(patch);
            restart();
          }}
        >
          <Seg
            label={t('ui.playAs')}
            value={prefs.side}
            options={[
              [1, t('ui.geese')],
              [2, t('ui.fox')],
            ]}
            onChange={(v) => {
              setPrefs({ side: v });
              restart();
            }}
          />
        </VersusSettings>
      }
      helpContent={null}
    >
      <Status>{!over && (aiTurn ? t('ui.aiThinking') : t('ui.turnOf', { player: side(s.turn) }))}</Status>
      <div className="k-panel fg-panel">
        <svg viewBox="0 0 288 288">
          {ON_BOARD.map((on, i) => {
            if (!on) return null;
            const [x, y] = xy(i);
            return (
              <g key={i} className="fg-line">
                {i % 7 < 6 && ON_BOARD[i + 1] && <path d={`M${x} ${y}h40`} />}
                {ON_BOARD[i + 7] && <path d={`M${x} ${y}v40`} />}
              </g>
            );
          })}
          {ON_BOARD.map((on, i) => {
            if (!on) return null;
            const [x, y] = xy(i);
            const piece = s.cells[i];
            const target = targets.has(i);
            const usable = !aiTurn && !over && (target || piece === s.turn);
            return (
              <g
                key={i}
                className={`fg-spot${from === i && !aiTurn ? ' sel' : ''}${target ? ' target' : ''}`}
                {...svgButton(`${Math.floor(i / 7) + 1}, ${(i % 7) + 1}: ${['–', side(1), side(2)][piece]}`, usable ? () => tap(i) : undefined)}
              >
                <circle cx={x} cy={y} r="17" className="hit" />
                {piece === 0 && <circle cx={x} cy={y} r={target ? 9 : 5} className="dot" />}
                {piece === 1 && (
                  <g transform={`translate(${x} ${y})`}>
                    <circle r="14" className="goose" />
                    <path d="M4 -1l8 2l-8 3z" fill="#f97316" />
                    <circle cx="1" cy="-4" r="1.8" fill="#0f172a" />
                  </g>
                )}
                {piece === 2 && (
                  <g transform={`translate(${x} ${y})`}>
                    <path d="M-15 -15L-5 -9H5L15 -15L13 4L0 16L-13 4Z" className="fox" />
                    <path d="M-9 4L0 16L9 4L0 7Z" fill="#fff" />
                    <circle cx="-5" cy="-1" r="1.8" fill="#0f172a" />
                    <circle cx="5" cy="-1" r="1.8" fill="#0f172a" />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
        {over && (
          <Banner
            title={s.result === 3 ? t('ui.draw') : ai ? t(s.result === prefs.side ? 'ui.youWin' : 'ui.youLost') : t(s.result === 1 ? 'ui.geeseWin' : 'ui.foxWins')}
          >
            <Btn primary onClick={restart}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
      {s.chain && !aiTurn && !over && (
        <Btn
          onClick={() => {
            sfx.tap();
            setS(stopJump(s));
          }}
        >
          {t('ui.endTurn')}
        </Btn>
      )}
    </GameShell>
  );
}
