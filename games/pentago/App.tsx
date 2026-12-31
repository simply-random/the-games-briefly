import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Status, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { range } from '../../shared/util';
import { useSave, useSaved } from '../../shared/save';
import { choosePentago, newPentago, placeMarble, quadrant, twistQuadrant, type PentagoMove } from './engine';

export function AppPentago() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<VersusPrefs>('pentago', { mode: 'ai', level: 2 });
  const saved = useSaved('pentago');
  const [s, setS] = useState(() => saved.get('s', newPentago));
  const [plan, setPlan] = useState<PentagoMove | null>(() => saved.get<PentagoMove | null>('plan', () => null));
  const [last, setLast] = useState(() => saved.get('last', () => -1));
  const ai = prefs.mode === 'ai';
  const over = s.result > 0;
  useResult('pentago', over && ai, () => ({ won: s.result === 1 }));

  const restart = () => {
    sfx.tap();
    setS(newPentago());
    setPlan(null);
    setLast(-1);
  };
  const place = (i: number) => {
    const next = placeMarble(s, i);
    if (!next) return;
    sfx.place();
    setS(next);
    setLast(i);
  };
  const twist = (q: number, clockwise: boolean) => {
    const next = twistQuadrant(s, q, clockwise);
    if (!next) return;
    sfx.flip();
    setS(next);
    setLast(-1);
  };
  const aiTurn = ai && s.turn === 2 && !over;
  useDelayed(aiTurn, 650, s, () => {
    if (s.twist && plan) return twist(plan.q, plan.clockwise);
    const move = choosePentago(s, prefs.level);
    setPlan(move);
    place(move.cell);
  });
  const name = (p: number) => (ai ? (p === 1 ? t('ui.you') : t('ui.ai')) : t(p === 1 ? 'ui.player1' : 'ui.player2'));

  useSave('pentago', !over && s.board.some((x) => x > 0), { s, plan, last });
  return (
    <GameShell
      title="Pentago"
      accent="#b91c1c"
      iconUrl="./icon.svg"
      pills={[{ label: 'Turn', value: name(s.turn) }, winsPill('pentago')]}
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
      <Status>
        {!over && (aiTurn ? t('ui.aiThinking') : `${name(s.turn)}: ${t(s.twist ? 'ui.twistQuadrant' : 'ui.placeMarble')}`)}
      </Status>
      <div className="k-panel pe-panel">
        <div className="pe-board">
          {range(4).map((q) => (
            <div key={q} className={`pe-quad q${q}`}>
              {quadrant(q).map((i) => (
                <button
                  key={i}
                  type="button"
                  className={`pe-hole p${s.board[i]}${last === i ? ' last' : ''}`}
                  disabled={over || s.twist || aiTurn || s.board[i] > 0}
                  onClick={() => place(i)}
                  aria-label={`${Math.floor(i / 6) + 1}, ${(i % 6) + 1}: ${['–', '●', '○'][s.board[i]]}`}
                />
              ))}
              {s.twist && !aiTurn && !over && (
                <div className="pe-twist">
                  <button type="button" onClick={() => twist(q, false)} aria-label={`${q + 1} ↺`}>
                    ↺
                  </button>
                  <button type="button" onClick={() => twist(q, true)} aria-label={`${q + 1} ↻`}>
                    ↻
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        {over && (
          <Banner title={s.result === 3 ? t('ui.draw') : ai && s.result === 1 ? t('ui.youWin') : t('ui.winnerWins', { winner: name(s.result) })}>
            <Btn primary onClick={restart}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
