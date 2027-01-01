import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { currentLanguage, useT } from '../../shared/i18n';
import {
  Banner, Btn, Seg, Status, svgButton, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { range } from '../../shared/util';
import { COLS, DENS, ROWS, isWater, jungleAI, jungleMoves, moveJungle, newJungle, ownerOf, strength, trapOf, type JungleMove } from './engine';

interface Prefs extends VersusPrefs {
  side: 1 | 2;
  labels: 'zh' | 'pic';
}
const PICTURES = ['', '🐀', '🐈', '🐕', '🐺', '🐆', '🐅', '🦁', '🐘'];
const ZH = ' 鼠猫狗狼豹虎狮象';

export function AppJungle() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<Prefs>('jungle', { mode: 'ai', level: 2, side: 1, labels: currentLanguage() === 'zh' ? 'zh' : 'pic' });
  const saved = useSaved('jungle');
  const [s, setS] = useState(() => saved.get('s', newJungle));
  const [sel, setSel] = useState(-1);
  const ai = prefs.mode === 'ai';
  const over = s.result > 0;
  const aiTurn = ai && !over && s.turn !== prefs.side;
  useResult('jungle', over && ai, () => ({ won: s.result === prefs.side }));

  const play = (m: JungleMove) => {
    if (s.cells[m.to]) sfx.capture();
    else sfx.place();
    setS(moveJungle(s, m));
    setSel(-1);
  };
  useDelayed(aiTurn, 450, s, () => play(jungleAI(s, prefs.level)));
  const restart = () => {
    sfx.tap();
    setS(newJungle());
    setSel(-1);
  };
  const moves = aiTurn || over ? [] : jungleMoves(s);
  const targets = new Set(moves.filter((m) => m.from === sel).map((m) => m.to));
  const movable = new Set(moves.map((m) => m.from));
  const tap = (i: number) => {
    if (targets.has(i)) play({ from: sel, to: i });
    else {
      sfx.tap();
      setSel(sel === i ? -1 : i);
    }
  };
  const side = (p: number) => t(p === 1 ? 'ui.blue' : 'ui.red');
  const names = t('ui.jungle.pieces').split('\n');
  const count = (o: number) => s.cells.filter((x) => ownerOf(x) === o).length;
  // The human always sits at the bottom.
  const place = (i: number) => (ai && prefs.side === 2 ? ROWS * COLS - 1 - i : i);

  useSave('jungle', !over && s.last !== null, { s });
  return (
    <GameShell
      title="Jungle"
      accent="#15803d"
      iconUrl="./icon.svg"
      pills={[{ label: 'Turn', value: side(s.turn) }, { label: 'Pieces', value: `${count(1)} : ${count(2)}` }, winsPill('jungle')]}
      onRestart={restart}
      settingsContent={
        <>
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
                [1, t('ui.blue')],
                [2, t('ui.red')],
              ]}
              onChange={(v) => {
                setPrefs({ side: v });
                restart();
              }}
            />
          </VersusSettings>
          <Seg
            label={t('ui.junqi.labels')}
            value={prefs.labels}
            options={[
              ['pic', '🐘'],
              ['zh', '中文'],
            ]}
            onChange={(labels) => setPrefs({ labels })}
          />
        </>
      }
      helpContent={null}
    >
      <Status>
        {!over && (sel >= 0 ? `${strength(s.cells[sel])} · ${names[strength(s.cells[sel]) - 1]}` : aiTurn ? t('ui.aiThinking') : t('ui.turnOf', { player: side(s.turn) }))}
      </Status>
      <div className="k-panel jg-panel">
        <svg viewBox={`0 0 ${COLS} ${ROWS}`}>
          {range(ROWS * COLS).map((n) => {
            const i = place(n);
            const piece = s.cells[i];
            const [x, y] = [n % COLS, Math.floor(n / COLS)];
            const target = targets.has(i);
            const kind = isWater[i] ? ' water' : DENS.includes(i) ? ' den' : trapOf[i] ? ' trap' : '';
            const moved = s.last && (s.last.from === i || s.last.to === i);
            const label = piece ? `${side(ownerOf(piece))}, ${names[strength(piece) - 1]}` : '–';
            return (
              <g
                key={n}
                transform={`translate(${x + 0.5} ${y + 0.5})`}
                {...svgButton(`${y + 1}, ${x + 1}: ${label}`, target || movable.has(i) ? () => tap(i) : undefined)}
              >
                <rect x="-.5" y="-.5" width="1" height="1" className={`sq${kind}${moved ? ' last' : ''}`} />
                {isWater[i] && <path d="M-.3 -.1Q-.15 -.25 0 -.1T.3 -.1M-.3 .15Q-.15 0 0 .15T.3 .15" className="wave" />}
                {trapOf[i] > 0 && <path d="M-.3 -.3L.3 .3M.3 -.3L-.3 .3M0 -.4V.4M-.4 0H.4" className="net" />}
                {DENS.includes(i) && <path d="M-.3 .34V0A.3 .3 0 0 1 .3 0V.34Z" className="cave" />}
                {piece > 0 && (
                  <g className={`man o${ownerOf(piece)}${sel === i ? ' sel' : ''}`}>
                    <circle r=".42" />
                    {prefs.labels === 'zh' ? (
                      <text y=".17" fontSize=".46">{ZH[strength(piece)]}</text>
                    ) : (
                      <text y=".17" fontSize=".46">{PICTURES[strength(piece)]}</text>
                    )}
                    <circle cx=".3" cy="-.3" r=".15" className="badge" />
                    <text x=".3" y="-.22" fontSize=".22" className="num">{strength(piece)}</text>
                  </g>
                )}
                {target && (piece ? <circle r=".45" className="aim" /> : <circle r=".14" className="dot" />)}
              </g>
            );
          })}
        </svg>
        {over && (
          <Banner
            title={s.result === 3 ? t('ui.draw') : ai ? t(s.result === prefs.side ? 'ui.youWin' : 'ui.youLost') : t('ui.winnerWins', { winner: side(s.result) })}
          >
            <Btn primary onClick={restart}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
