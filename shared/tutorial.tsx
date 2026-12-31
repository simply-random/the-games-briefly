import { useState, type ReactNode } from 'react';
import { t, type MessageKey } from './i18n';
import { sfx } from './sound';
import { loadGameStat, type GameId } from './stats';

type Values = readonly number[];

export interface TutorialStep {
  text: MessageKey;
  /** Board for this step, when it does not carry on from the one before. */
  start?: Values;
  /** Entries to change, as [index, value]; only these react. */
  goal: readonly (readonly [number, number])[];
}
export interface TutorialSpec {
  start: Values;
  steps: readonly TutorialStep[];
  Board: (props: { s: number[]; set: (next: number[]) => void; marks: ReadonlySet<number>; step: number }) => ReactNode;
  /** CSS rule that points out entry `i` on boards that do not draw `marks` themselves. */
  mark?: (i: number) => string;
}

const met = (s: Values, step: TutorialStep) => step.goal.every(([i, v]) => s[i] === v);

/** The board after `next` was tried: unchanged unless every difference belongs to the step. */
export function tryMove(s: Values, next: Values, step: TutorialStep): Values {
  const open = new Map(step.goal.filter(([i, v]) => s[i] !== v));
  return next.every((v, i) => v === s[i] || open.has(i)) ? next : s;
}

export function Tutorial({ spec, onDone }: { spec: TutorialSpec; onDone: () => void }) {
  const [at, setAt] = useState(0);
  const [s, setS] = useState<Values>(spec.steps[0].start ?? spec.start);
  const step = spec.steps[at];
  const done = met(s, step);
  const last = at === spec.steps.length - 1;
  const marks = new Set(step.goal.filter(([i, v]) => s[i] !== v).map(([i]) => i));
  const { Board, mark } = spec;

  const set = (next: number[]) => {
    const result = tryMove(s, next, step);
    if (result === s) return sfx.error();
    if (met(result, step)) sfx.merge();
    else sfx.place();
    setS(result);
  };
  const go = () => {
    sfx.tap();
    if (last) return onDone();
    setAt(at + 1);
    setS(spec.steps[at + 1].start ?? s);
  };

  return (
    <div className="tut">
      <div className="tut-dots" role="img" aria-label={`${at + 1} / ${spec.steps.length}`}>
        {spec.steps.map((_, i) => (
          <span key={i} className={i <= at ? 'on' : ''} />
        ))}
      </div>
      <p aria-live="polite">{t(step.text)}</p>
      {mark && <style>{[...marks].map((i) => `.tut-board ${mark(i)}`).join('\n')}</style>}
      <div className="tut-board">
        <Board s={[...s]} set={set} marks={marks} step={at} />
      </div>
      <div className="tut-actions">
        {done ? (
          <button type="button" className="btn-primary" onClick={go}>
            {last ? t('tut.play') : t('tut.next')}
          </button>
        ) : (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              sfx.place();
              setS(s.map((v, i) => step.goal.find(([k]) => k === i)?.[1] ?? v));
            }}
          >
            {t('tut.show')}
          </button>
        )}
      </div>
    </div>
  );
}

const SEEN_KEY = 'the-games-briefly-tutorials';

function loadSeen(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
/** Whether to offer the tutorial: until it was opened or declined, or a game was finished. */
export const offersTutorial = (id: GameId): boolean => !loadSeen().includes(id) && loadGameStat(id).played === 0;

export function markTutorialSeen(id: GameId): void {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...loadSeen(), id])]));
  } catch {
    // ignore storage errors
  }
}
