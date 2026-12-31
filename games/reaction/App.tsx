import { useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { bestPill, useKeys, useResult } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { average, newReaction, reactionScore, ROUNDS, tapReaction } from './engine';

export function AppReaction() {
  const t = useT();
  const [s, setS] = useState(newReaction);
  const signal = useRef(0);
  useResult('reaction', s.phase === 'done', () => ({ won: average(s.times) < 300, score: reactionScore(s.times) }));

  useEffect(() => {
    if (s.phase !== 'wait') return;
    const id = window.setTimeout(() => setS((x) => ({ ...x, phase: 'go' })), 1200 + Math.random() * 2800);
    return () => window.clearTimeout(id);
  }, [s.phase]);
  useEffect(() => {
    if (s.phase !== 'go') return;
    // Start timing when the green screen has actually been painted.
    const id = requestAnimationFrame(() => (signal.current = performance.now()));
    signal.current = performance.now();
    return () => cancelAnimationFrame(id);
  }, [s.phase]);

  const tap = (time: number) => {
    const next = tapReaction(s, Math.max(1, time - signal.current));
    if (next.phase === 'early') sfx.error();
    else if (next.phase !== 'done') sfx.tap();
    setS(next);
  };
  useKeys((key, e) => {
    if (key !== ' ' && key !== 'Enter') return false;
    if (!e.repeat) tap(e.timeStamp);
    return true;
  });
  const last = s.times[s.times.length - 1];
  const text = {
    idle: t('ui.react.start'),
    wait: t('ui.react.wait'),
    go: t('ui.react.go'),
    early: t('ui.react.early'),
    shown: `${last} ms`,
    done: `${average(s.times)} ms`,
  }[s.phase];

  return (
    <GameShell
      title="Reaction Test"
      accent="#22c55e"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Round', value: `${Math.min(ROUNDS, s.times.length + (s.phase === 'done' ? 0 : 1))}/${ROUNDS}` },
        { label: 'Average', value: s.times.length ? `${average(s.times)} ms` : '–' },
        bestPill('reaction'),
      ]}
      onRestart={() => {
        sfx.tap();
        setS(newReaction());
      }}
      helpContent={null}
    >
      <button
        type="button"
        className={`re-pad ${s.phase}`}
        onPointerDown={(e) => tap(e.timeStamp)}
        onKeyDown={(e) => {
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault();
            tap(e.timeStamp);
          }
        }}
      >
        <strong>{text}</strong>
        {(s.phase === 'shown' || s.phase === 'early') && <span>{t('ui.react.next')}</span>}
        {s.phase === 'done' && <span>{t('ui.playAgain')}</span>}
      </button>
      <ol className="re-times">
        {s.times.map((ms, i) => (
          <li key={i}>{ms} ms</li>
        ))}
      </ol>
    </GameShell>
  );
}
