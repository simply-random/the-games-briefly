import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import {
  Banner, Btn, Seg, Status, svgButton, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { konaneAI, konaneMoves, moveKonane, newKonane, type KonaneMove } from './engine';

interface Prefs extends VersusPrefs {
  side: 1 | 2;
}

export function AppKonane() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<Prefs>('konane', { mode: 'ai', level: 2, side: 1 });
  const saved = useSaved('konane');
  const [s, setS] = useState(() => saved.get('s', newKonane));
  const [sel, setSel] = useState(-1);
  const ai = prefs.mode === 'ai';
  const over = s.result > 0;
  const aiTurn = ai && !over && s.turn !== prefs.side;
  useResult('konane', over && ai, () => ({ won: s.result === prefs.side }));

  const play = (m: KonaneMove) => {
    if (m.from === m.to) sfx.place();
    else sfx.capture();
    setS(moveKonane(s, m));
    setSel(-1);
  };
  useDelayed(aiTurn, 500, s, () => play(konaneAI(s, prefs.level)));
  const restart = () => {
    sfx.tap();
    setS(newKonane());
    setSel(-1);
  };
  const moves = aiTurn || over ? [] : konaneMoves(s);
  const targets = new Set(moves.filter((m) => m.from === sel).map((m) => m.to));
  const opening = s.opened < 2;
  const movable = new Set(moves.map((m) => m.from));
  const tap = (i: number) => {
    if (opening) play({ from: i, to: i });
    else if (targets.has(i)) play({ from: sel, to: i });
    else {
      sfx.tap();
      setSel(sel === i ? -1 : i);
    }
  };
  const side = (p: number) => t(p === 1 ? 'ui.black' : 'ui.white');

  useSave('konane', !over && s.opened > 0, { s });
  return (
    <GameShell
      title="Konane"
      accent="#92400e"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Turn', value: side(s.turn) },
        { label: 'Stones', value: [1, 2].map((p) => s.cells.filter((x) => x === p).length).join(' : ') },
        winsPill('konane'),
      ]}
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
              [1, t('ui.black')],
              [2, t('ui.white')],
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
      <Status>{!over && (aiTurn ? t('ui.aiThinking') : opening ? t('ui.konane.remove') : t('ui.turnOf', { player: side(s.turn) }))}</Status>
      <div className="k-panel kn-panel">
        <svg viewBox="0 0 8 8">
          {s.cells.map((piece, i) => {
            const [x, y] = [i % 8, Math.floor(i / 8)];
            const target = targets.has(i);
            const usable = target || movable.has(i);
            const moved = s.last && (s.last.from === i || s.last.to === i);
            return (
              <g
                key={i}
                {...svgButton(`${y + 1}, ${x + 1}: ${piece ? side(piece) : '–'}`, usable ? () => tap(i) : undefined)}
              >
                <rect x={x} y={y} width="1" height="1" className={`sq${(x + y) % 2 ? ' alt' : ''}${moved ? ' last' : ''}${sel === i ? ' sel' : ''}`} />
                <circle cx={x + 0.5} cy={y + 0.5} r="0.3" className="pit" />
                {piece > 0 && <circle cx={x + 0.5} cy={y + 0.5} r="0.38" className={`man m${piece}${movable.has(i) ? ' free' : ''}`} />}
                {target && <circle cx={x + 0.5} cy={y + 0.5} r="0.17" className="dot" />}
              </g>
            );
          })}
        </svg>
        {over && (
          <Banner title={ai ? t(s.result === prefs.side ? 'ui.youWin' : 'ui.youLost') : t('ui.winnerWins', { winner: side(s.result) })}>
            <Btn primary onClick={restart}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
