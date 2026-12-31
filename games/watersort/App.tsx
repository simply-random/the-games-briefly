import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, usePrefs, useResult, winsPill } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { CAPACITY, generateWater, pour, pourable, solveWater, waterSolved, type Tubes } from './engine';

const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#f97316', '#06b6d4', '#ec4899', '#78350f', '#94a3b8'];
const SIGNS = '●▲■◆★✚♥♣♠✿';

export function AppWaterSort() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('watersort', { colors: 6 });
  const saved = useSaved('watersort');
  const [history, setHistory] = useState<Tubes[]>(() => saved.get<Tubes[]>('history', () => [generateWater(prefs.colors)]));
  const [from, setFrom] = useState(-1);
  const [stuck, setStuck] = useState(false);
  const tubes = history[history.length - 1];
  const done = waterSolved(tubes);
  const moves = history.length - 1;
  useResult('watersort', done, () => ({ won: true, score: Math.max(100, prefs.colors * 150 - moves * 5) }));

  const restart = (colors = prefs.colors) => {
    sfx.tap();
    setHistory([generateWater(colors)]);
    setFrom(-1);
    setStuck(false);
  };
  const move = (a: number, b: number) => {
    sfx.place();
    setHistory([...history, pour(tubes, a, b)]);
    setFrom(-1);
    setStuck(false);
  };
  const tap = (i: number) => {
    if (done) return;
    if (from < 0) {
      if (tubes[i].length) setFrom(i);
      sfx.tap();
    } else if (pourable(tubes, from, i)) move(from, i);
    else {
      setFrom(i === from || !tubes[i].length ? -1 : i);
      sfx.tap();
    }
  };
  const back = (steps: number) => {
    sfx.tap();
    setHistory(history.slice(0, Math.max(1, history.length - steps)));
    setFrom(-1);
    setStuck(false);
  };

  useSave('watersort', moves > 0 && !done, { history });
  return (
    <GameShell
      title="Water Sort"
      accent="#06b6d4"
      iconUrl="./icon.svg"
      pills={[{ label: 'Moves', value: moves }, winsPill('watersort')]}
      controls={
        <Row>
          <Btn disabled={done || !moves} onClick={() => back(1)}>
            {t('ui.undo')}
          </Btn>
          <Btn
            disabled={done}
            onClick={() => {
              const path = solveWater(tubes, 20000);
              if (path) move(...path[0]);
              else {
                sfx.error();
                setStuck(true);
              }
            }}
          >
            {t('ui.hint')}
          </Btn>
          <Btn disabled={!moves} onClick={() => back(moves)}>
            {t('ui.reset')}
          </Btn>
        </Row>
      }
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.difficulty')}
          value={prefs.colors}
          options={[
            [4, t('ui.easy')],
            [6, t('ui.medium')],
            [9, t('ui.hard')],
          ]}
          onChange={(colors) => {
            setPrefs({ colors });
            restart(colors);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel ws-panel">
        <div className="ws-tubes">
          {tubes.map((tube, i) => (
            <button
              key={i}
              type="button"
              className={`ws-tube${from === i ? ' sel' : ''}${from >= 0 && pourable(tubes, from, i) ? ' ok' : ''}`}
              onClick={() => tap(i)}
              aria-pressed={from === i}
              aria-label={`${i + 1}: ${tube.map((c) => SIGNS[c]).join(' ') || '–'}`}
            >
              {Array.from({ length: CAPACITY }, (_, k) => (
                <span key={k} style={{ background: tube[k] === undefined ? 'transparent' : COLORS[tube[k]] }}>
                  {tube[k] === undefined ? '' : SIGNS[tube[k]]}
                </span>
              ))}
            </button>
          ))}
        </div>
        {done && (
          <Banner title={t('ui.puzzleSolved')} sub={t('ui.movesCount', { moves })}>
            <Btn primary onClick={() => restart()}>
              {t('ui.newGame')}
            </Btn>
          </Banner>
        )}
      </div>
      <Status>{stuck && t('ui.noSolutionHere')}</Status>
    </GameShell>
  );
}
