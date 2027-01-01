import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import {
  Banner, Btn, Seg, Status, svgButton, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { ataxxAI, ataxxMoves, countOf, isJump, moveAtaxx, newAtaxx, N, type AtaxxMove } from './engine';

interface Prefs extends VersusPrefs {
  board: number;
}

export function AppAtaxx() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<Prefs>('ataxx', { mode: 'ai', level: 2, board: 0 });
  const saved = useSaved('ataxx');
  const [s, setS] = useState(() => saved.get('s', () => newAtaxx(prefs.board)));
  const [sel, setSel] = useState(-1);
  const ai = prefs.mode === 'ai';
  const over = s.result > 0;
  const aiTurn = ai && !over && s.turn === 2;
  const counts = [countOf(s.cells, 1), countOf(s.cells, 2)];
  useResult('ataxx', over && ai, () => ({ won: s.result === 1, score: counts[0] }));

  const play = (m: AtaxxMove) => {
    const next = moveAtaxx(s, m);
    if (countOf(next.cells, 3 - s.turn) < countOf(s.cells, 3 - s.turn)) sfx.capture();
    else sfx.place();
    setS(next);
    setSel(-1);
  };
  useDelayed(aiTurn, 550, s, () => play(ataxxAI(s, prefs.level)));
  const restart = (board = prefs.board) => {
    sfx.tap();
    setS(newAtaxx(board));
    setSel(-1);
  };
  const moves = aiTurn || over ? [] : ataxxMoves(s);
  const movable = new Set(s.cells.flatMap((x, i) => (moves.length && x === s.turn ? [i] : [])));
  // Growing is the same from every neighbour, so the move list names only one of them.
  const targets = new Map<number, AtaxxMove>();
  if (sel >= 0) {
    for (const { to } of moves) {
      const m = { from: sel, to };
      const far = Math.max(Math.abs(Math.floor(to / N) - Math.floor(sel / N)), Math.abs((to % N) - (sel % N)));
      if (far <= 2) targets.set(to, m);
    }
  }
  const tap = (i: number) => {
    const m = targets.get(i);
    if (m) play(m);
    else {
      sfx.tap();
      setSel(sel === i ? -1 : i);
    }
  };
  const side = (p: number) => t(p === 1 ? 'ui.orange' : 'ui.blue');

  useSave('ataxx', !over && s.last !== null, { s });
  return (
    <GameShell
      title="Ataxx"
      accent="#ea580c"
      iconUrl="./icon.svg"
      pills={[{ label: 'Orange', value: counts[0] }, { label: 'Blue', value: counts[1] }, winsPill('ataxx')]}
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
            label={t('ui.layout')}
            value={prefs.board}
            options={[
              [0, '1'],
              [1, '2'],
              [2, '3'],
              [3, '4'],
            ]}
            onChange={(board) => {
              setPrefs({ board });
              restart(board);
            }}
          />
        </>
      }
      helpContent={null}
    >
      <Status>
        {!over && `${s.passed ? `${side(3 - s.turn)}: ${t('ui.noMovesLeft')} · ` : ''}${aiTurn ? t('ui.aiThinking') : t('ui.turnOf', { player: side(s.turn) })}`}
      </Status>
      <div className="k-panel ax-panel">
        <svg viewBox={`0 0 ${N} ${N}`}>
          {s.cells.map((x, i) => {
            const m = targets.get(i);
            const label = x === 3 ? '■' : x ? side(x) : '–';
            return (
              <g
                key={i}
                transform={`translate(${(i % N) + 0.5} ${Math.floor(i / N) + 0.5})`}
                {...svgButton(`${Math.floor(i / N) + 1}, ${(i % N) + 1}: ${label}`, m || movable.has(i) ? () => tap(i) : undefined)}
              >
                <rect x="-.47" y="-.47" width=".94" height=".94" rx=".1" className={`sq${x === 3 ? ' wall' : ''}${s.last?.to === i ? ' last' : ''}`} />
                {(x === 1 || x === 2) && (
                  <g className={`man o${x}${sel === i ? ' sel' : ''}`}>
                    <circle r=".36" />
                    <circle cx="-.1" cy="-.13" r=".09" className="shine" />
                  </g>
                )}
                {m && <circle r=".17" className={isJump(m) ? 'dot jump' : 'dot'} />}
              </g>
            );
          })}
        </svg>
        {over && (
          <Banner
            title={s.result === 3 ? t('ui.draw') : ai ? t(s.result === 1 ? 'ui.youWin' : 'ui.youLost') : t('ui.winnerWins', { winner: side(s.result) })}
            sub={counts.join(' : ')}
          >
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
