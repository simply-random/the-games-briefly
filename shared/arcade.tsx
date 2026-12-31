import { useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { GameShell, type HudPill } from './GameShell';
import { useT } from './i18n';
import { Banner, bestPill, Btn, useFrame, useKeys, useResult } from './kit';
import { sfx } from './sound';
import type { GameId } from './stats';

export interface ArcadeState {
  score: number;
  over: boolean;
  /** Latest sound cue; `n` increases with every cue so that repeats are heard. */
  cue: { n: number; sound: keyof typeof sfx };
}

export const NO_CUE: ArcadeState['cue'] = { n: 0, sound: 'tap' };
export const cue = (s: ArcadeState, sound: keyof typeof sfx): ArcadeState['cue'] => ({ n: s.cue.n + 1, sound });

export interface Arcade<S> {
  s: S;
  setS: Dispatch<SetStateAction<S>>;
  phase: 'ready' | 'run' | 'paused' | 'over';
  start: () => void;
  togglePause: () => void;
}

/** Real-time loop with start, pause, sound cues and stats around a pure `step` function. */
export function useArcade<S extends ArcadeState>(
  id: GameId,
  init: () => S,
  step: (s: S, dt: number) => S,
  won: (s: S) => boolean,
): Arcade<S> {
  const [s, setS] = useState(init);
  const [mode, setMode] = useState<'ready' | 'run' | 'paused'>('ready');
  const phase = s.over ? 'over' : mode;
  useFrame(phase === 'run', (dt) => setS((x) => (x.over ? x : step(x, dt))));
  useResult(id, s.over, () => ({ won: won(s), score: s.score }));
  useEffect(() => {
    if (s.cue.n > 0) sfx[s.cue.sound]();
  }, [s.cue]);
  useEffect(() => {
    const onHide = () => document.hidden && setMode((m) => (m === 'run' ? 'paused' : m));
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);
  const start = () => {
    setS(init());
    setMode('run');
  };
  const togglePause = () => setMode((m) => (m === 'run' ? 'paused' : m === 'paused' ? 'run' : m));
  useKeys((key) => {
    if (key === 'p' && phase !== 'over') togglePause();
    else if ((key === ' ' || key === 'Enter') && phase !== 'run') {
      if (phase === 'paused') togglePause();
      else start();
    } else return false;
    return true;
  });
  return { s, setS, phase, start, togglePause };
}

export function ArcadeGame<S extends ArcadeState>({
  id,
  title,
  accent,
  game,
  pills = [],
  settings,
  maxWidth = 480,
  children,
  below,
}: {
  id: GameId;
  title: string;
  accent: string;
  game: Arcade<S>;
  pills?: HudPill[];
  settings?: ReactNode;
  maxWidth?: number;
  children: ReactNode;
  below?: ReactNode;
}) {
  const t = useT();
  const { s, phase, start, togglePause } = game;
  return (
    <GameShell
      title={title}
      accent={accent}
      iconUrl="./icon.svg"
      pills={[{ label: 'Score', value: s.score }, ...pills, bestPill(id, s.score)]}
      controls={
        <Btn disabled={phase !== 'run' && phase !== 'paused'} onClick={togglePause}>
          {phase === 'paused' ? t('ui.resume') : t('ui.pause')}
        </Btn>
      }
      onRestart={start}
      settingsContent={settings}
      helpContent={null}
    >
      <div className="k-panel" style={{ maxWidth }}>
        {children}
        {phase !== 'run' && (
          <Banner
            title={phase === 'ready' ? t('ui.ready') : phase === 'paused' ? t('ui.paused') : t('ui.gameOver')}
            sub={phase === 'over' ? t('ui.finalScore', { score: s.score }) : phase === 'ready' ? t('ui.tapToStart') : undefined}
          >
            <Btn primary onClick={phase === 'paused' ? togglePause : start}>
              {phase === 'ready' ? t('ui.start') : phase === 'paused' ? t('ui.resume') : t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
      {below}
    </GameShell>
  );
}
