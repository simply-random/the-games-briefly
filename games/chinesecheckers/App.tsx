import { useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import {
  Banner, Btn, Status, svgButton, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { chooseStar, HOLES, homeOf, moveStar, newStar, starHome, starMoves } from './engine';

const point = (i: number) => `${HOLES[i].x} ${HOLES[i].y}`;

export function AppChineseCheckers() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<VersusPrefs>('chinesecheckers', { mode: 'ai', level: 2 });
  const saved = useSaved('chinesecheckers');
  const [s, setS] = useState(() => saved.get('s', newStar));
  const [sel, setSel] = useState(-1);
  const [trail, setTrail] = useState<number[]>([]);
  const ai = prefs.mode === 'ai';
  const over = s.winner > 0;
  const aiTurn = ai && !over && s.turn === 2;
  useResult('chinesecheckers', over && ai, () => ({ won: s.winner === 1 }));

  const play = (from: number, to: number) => {
    sfx.place();
    setTrail(starMoves(s.board, from).get(to) ?? []);
    setS(moveStar(s, from, to));
    setSel(-1);
  };
  useDelayed(aiTurn, 600, s, () => {
    const m = chooseStar(s, prefs.level);
    if (m) play(m.from, m.to);
  });
  const restart = () => {
    sfx.tap();
    setS(newStar());
    setSel(-1);
    setTrail([]);
  };
  const targets = useMemo(() => (sel < 0 ? new Map<number, number[]>() : starMoves(s.board, sel)), [s.board, sel]);
  const name = (p: number) => (ai ? (p === 1 ? t('ui.you') : t('ui.ai')) : t(p === 1 ? 'ui.player1' : 'ui.player2'));

  useSave('chinesecheckers', !over && (s.turn === 2 || starHome(s.board, 1) > 0 || homeOf(1).some((i) => s.board[i] !== 1)), { s });
  return (
    <GameShell
      title="Chinese Checkers"
      accent="#db2777"
      iconUrl="./icon.svg"
      pills={[
        { label: ai ? 'You' : 'P1', value: `${starHome(s.board, 1)}/10` },
        { label: ai ? 'AI' : 'P2', value: `${starHome(s.board, 2)}/10` },
        winsPill('chinesecheckers'),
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
      <Status>{!over && (aiTurn ? t('ui.aiThinking') : ai && s.turn === 1 ? t('ui.yourTurn') : t('ui.turnOf', { player: name(s.turn) }))}</Status>
      <div className="k-panel cc-panel">
        <svg viewBox="-6.8 -7.7 13.6 15.4">
          {HOLES.map((h, i) => {
            const p = s.board[i];
            const target = targets.has(i);
            const usable = !aiTurn && !over && (target || p === s.turn);
            const zone = homeOf(1).includes(i) ? ' z1' : homeOf(2).includes(i) ? ' z2' : '';
            return (
              <g
                key={i}
                {...svgButton(
                  `${i + 1}: ${p ? name(p) : '–'}`,
                  usable
                    ? () => {
                        if (target) play(sel, i);
                        else {
                          sfx.tap();
                          setSel(sel === i ? -1 : i);
                        }
                      }
                    : undefined,
                )}
              >
                <circle cx={h.x} cy={h.y} r="0.42" className={`hole${zone}${target ? ' target' : ''}`} />
                {p > 0 && <circle cx={h.x} cy={h.y} r="0.37" className={`marble p${p}${sel === i ? ' sel' : ''}`} />}
              </g>
            );
          })}
          {trail.length > 1 && <path d={`M${trail.map(point).join('L')}`} className="trail" />}
        </svg>
        {over && (
          <Banner title={ai && s.winner === 1 ? t('ui.youWin') : t('ui.winnerWins', { winner: name(s.winner) })}>
            <Btn primary onClick={restart}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
