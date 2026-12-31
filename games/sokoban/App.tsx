import { useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, DPad, keyDir, Row, useKeys, usePrefs, useResult, useSwipe, type Dir } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { createSokobanLevel, H, moveSokoban, sokobanSolved, startSokoban, W } from './engine';

export function AppSokoban() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('sokoban', { level: 1, reached: 1 });
  const level = useMemo(() => createSokobanLevel(prefs.level), [prefs.level]);
  const saved = useSaved('sokoban');
  const [history, setHistory] = useState(() => saved.get('history', () => [startSokoban(level)]));
  const s = history[history.length - 1];
  const done = sokobanSolved(level, s);
  useResult('sokoban', done, () => ({
    won: true,
    score: prefs.level * 100 + Math.max(0, 50 - (s.pushes - level.par) * 5),
  }));

  const go = (n: number) => {
    sfx.tap();
    setPrefs({ level: n, reached: Math.max(n, prefs.reached) });
    setHistory([startSokoban(createSokobanLevel(n))]);
  };
  const move = (dir: Dir) => {
    if (done) return;
    const next = moveSokoban(level, s, dir);
    if (!next) return;
    if (next.pushes > s.pushes) sfx.place();
    else sfx.tick();
    setHistory([...history, next]);
  };
  const undo = () => history.length > 1 && !done && setHistory(history.slice(0, -1));
  useKeys((key) => {
    const dir = keyDir(key);
    if (dir) move(dir);
    else if (key === 'z' || key === 'Backspace') undo();
    else return false;
    return true;
  });
  const swipe = useSwipe(move);

  useSave('sokoban', history.length > 1 && !done, { history });
  return (
    <GameShell
      title="Sokoban"
      accent="#b45309"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Level', value: prefs.level },
        { label: 'Moves', value: s.moves },
        { label: 'Pushes', value: s.pushes },
        { label: 'Par', value: level.par },
      ]}
      controls={
        <Row>
          <Btn disabled={done || history.length < 2} onClick={undo}>
            {t('ui.undo')}
          </Btn>
          <Btn disabled={prefs.level <= 1} onClick={() => go(prefs.level - 1)}>
            {t('ui.back')}
          </Btn>
          <Btn disabled={prefs.level >= prefs.reached && !done} onClick={() => go(prefs.level + 1)}>
            {t('ui.next')}
          </Btn>
        </Row>
      }
      onRestart={() => {
        sfx.tap();
        setHistory([startSokoban(level)]);
      }}
      helpContent={null}
    >
      <div className="k-panel so-panel" {...swipe}>
        <svg viewBox={`0 0 ${W * 10} ${H * 10}`} role="img" aria-label={`Sokoban ${prefs.level}`}>
          {level.floor.map((open, i) => {
            const [x, y] = [(i % W) * 10, Math.floor(i / W) * 10];
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <rect width="10.1" height="10.1" className={open ? 'floor' : 'wall'} />
                {level.goals.includes(i) && <circle cx="5" cy="5" r="2" className="goal" />}
              </g>
            );
          })}
          {s.boxes.map((b, k) => (
            <g key={k} className={`box${level.goals.includes(b) ? ' home' : ''}`} style={{ transform: `translate(${(b % W) * 10}px, ${Math.floor(b / W) * 10}px)` }}>
              <rect x="1" y="1" width="8" height="8" rx="1" />
              <path d="M2.2 2.2L7.8 7.8M7.8 2.2L2.2 7.8" />
            </g>
          ))}
          <g className="man" style={{ transform: `translate(${(s.player % W) * 10}px, ${Math.floor(s.player / W) * 10}px)` }}>
            <circle cx="5" cy="5" r="3.6" />
            <circle cx="3.8" cy="4.4" r="0.6" className="eye" />
            <circle cx="6.2" cy="4.4" r="0.6" className="eye" />
          </g>
        </svg>
        {done && (
          <Banner title={t('ui.levelComplete')} sub={t('ui.movesCount', { moves: s.moves })}>
            <Btn primary onClick={() => go(prefs.level + 1)}>
              {t('ui.next')}
            </Btn>
          </Banner>
        )}
      </div>
      <DPad onDir={move} />
    </GameShell>
  );
}
