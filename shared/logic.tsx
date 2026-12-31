import { useMemo, useState, type ComponentType, type ReactNode } from 'react';
import { GameShell, type HudPill } from './GameShell';
import { useT } from './i18n';
import { Banner, Btn, Row, Seg, Toggle, dailyRng, useClock, useDaily, useKeys, usePrefs, useResult, winsPill } from './kit';
import { sfx } from './sound';
import { getDailyDate, isDailyUrl } from './daily';
import { useSave, useSaved } from './save';
import { formatTime, type GameId } from './stats';
import type { TutorialSpec } from './tutorial';
import { range, type Rng } from './util';

export interface BoardProps<P, S> {
  p: P;
  s: S;
  /** Commit a move; it becomes one undo step. */
  set: (next: S) => void;
  done: boolean;
  showErrors: boolean;
}

export interface LogicSpec<P, S> {
  id: GameId;
  title: string;
  accent: string;
  /** Selectable sizes, or difficulty levels 1–3 when `levels` is set. */
  sizes?: readonly (readonly [number, string])[];
  levels?: boolean;
  defaultSize: number;
  /** Size of the Daily Challenge, for games that have one. */
  daily?: number;
  generate: (size: number, rng?: Rng) => P;
  init: (p: P) => S;
  solved: (p: P, s: S) => boolean;
  /** Corrects or fills one element; null when nothing is left to reveal. */
  hint: (p: P, s: S) => S | null;
  pills?: (p: P, s: S) => HudPill[];
  Board: ComponentType<BoardProps<P, S>>;
  tutorial?: TutorialSpec;
}

/** Tutorial on a small puzzle, shown with the game's own board. */
export function logicTutorial<P>(
  p: P,
  start: readonly number[],
  steps: TutorialSpec['steps'],
  Board: ComponentType<BoardProps<P, number[]>>,
  mark: (i: number) => string,
): TutorialSpec {
  return { start, steps, mark, Board: ({ s, set }) => <Board p={p} s={s} set={set} done={false} showErrors={false} /> };
}
const RING = 'box-shadow: inset 0 0 0 3px var(--game-accent)';
export const markCell = (i: number): string => `.k-cell:nth-child(${i + 1}) { ${RING} }`;

/** Complete screen for a generated pen-and-paper puzzle: timer, undo, hints, settings and stats. */
export function LogicGame<P, S>({ spec }: { spec: LogicSpec<P, S> }) {
  const t = useT();
  const [prefs, setPrefs] = usePrefs(spec.id, { size: spec.defaultSize, showErrors: true });
  const saved = useSaved(spec.id, isDailyUrl() && spec.daily ? getDailyDate() : undefined);
  const deal = (size: number, daily = false) => {
    const p = daily && spec.daily ? spec.generate(spec.daily, dailyRng(spec.id)) : spec.generate(size);
    return { p, history: [spec.init(p)] };
  };
  const [game, setGame] = useState(() => saved.get('game', () => deal(prefs.size, isDailyUrl())));
  const s = game.history[game.history.length - 1];
  const done = useMemo(() => spec.solved(game.p, s), [spec, game.p, s]);
  const daily = useDaily(spec.id, done);
  const sec = useClock(!done && game.history.length > 1, game.p, saved.get('sec', () => 0));
  useSave(spec.id, !done && game.history.length > 1, { game, sec }, daily.on ? getDailyDate() : undefined);
  useResult(spec.id, done, () => ({ won: true, timeSec: sec, score: Math.max(100, 1500 - sec) }));

  /** Repeats an unfinished Daily Challenge unless a size is picked; otherwise deals a new puzzle. */
  const restart = (size?: number) => {
    const keep = daily.on && !done && size === undefined;
    if (!keep) daily.leave();
    sfx.tap();
    setGame(deal(size ?? prefs.size, keep));
  };
  const commit = (next: S) => {
    if (done) return;
    sfx.place();
    setGame({ ...game, history: [...game.history, next] });
  };
  const hint = () => {
    const next = spec.hint(game.p, s);
    if (next) commit(next);
  };
  const sizes = spec.levels
    ? ([
        [1, t('ui.easy')],
        [2, t('ui.medium')],
        [3, t('ui.hard')],
      ] as const)
    : (spec.sizes ?? []);
  const { Board } = spec;

  return (
    <GameShell
      title={spec.title}
      accent={spec.accent}
      iconUrl="./icon.svg"
      dailyBadge={daily.badge}
      pills={[{ label: 'Time', value: formatTime(sec) }, ...(spec.pills?.(game.p, s) ?? []), winsPill(spec.id)]}
      controls={
        <Row>
          <Btn
            disabled={done || game.history.length < 2}
            onClick={() => {
              sfx.tap();
              setGame({ ...game, history: game.history.slice(0, -1) });
            }}
          >
            {t('ui.undo')}
          </Btn>
          <Btn disabled={done} onClick={hint}>
            {t('ui.hint')}
          </Btn>
          <Btn
            disabled={done || game.history.length < 2}
            onClick={() => {
              sfx.tap();
              setGame({ ...game, history: [...game.history, game.history[0]] });
            }}
          >
            {t('ui.reset')}
          </Btn>
        </Row>
      }
      onRestart={() => restart()}
      settingsContent={
        <>
          <Seg
            label={t(spec.levels ? 'ui.difficulty' : 'ui.gridSize')}
            value={prefs.size}
            options={sizes}
            onChange={(size) => {
              setPrefs({ size });
              restart(size);
            }}
          />
          <Toggle label={t('ui.showMistakes')} value={prefs.showErrors} onChange={(showErrors) => setPrefs({ showErrors })} />
        </>
      }
      helpContent={null}
      tutorial={spec.tutorial}
    >
      <div className="k-panel" style={{ maxWidth: 484 }}>
        <Board p={game.p} s={s} set={commit} done={done} showErrors={prefs.showErrors} />
        {done && (
          <Banner title={t('ui.puzzleSolved')} sub={t('ui.solvedIn', { time: formatTime(sec) })}>
            <Btn primary onClick={() => restart()}>
              {t('ui.newGame')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}

export interface NumState {
  v: readonly number[];
  /** Pencil marks as bitmasks: bit d means digit d. */
  notes: readonly number[];
}

export const emptyNums = (v: readonly number[]): NumState => ({ v, notes: v.map(() => 0) });

/** Fills the first cell that is empty or differs from the solution. */
export function hintNums(solution: readonly number[], s: NumState): NumState | null {
  const wrong = solution.findIndex((d, i) => d > 0 && s.v[i] > 0 && s.v[i] !== d);
  const i = wrong >= 0 ? wrong : solution.findIndex((d, k) => d > 0 && s.v[k] !== d);
  if (i < 0) return null;
  return { v: s.v.map((d, k) => (k === i ? solution[i] : d)), notes: s.notes.map((n, k) => (k === i ? 0 : n)) };
}

/** Digit-entry grid with selection, pencil notes, keyboard and touch pad. */
export function NumBoard({
  cols,
  max,
  s,
  set,
  given,
  blocked,
  error,
  className,
  extra,
}: {
  cols: number;
  max: number;
  s: NumState;
  set: (s: NumState) => void;
  given: (i: number) => boolean;
  /** Cells that never hold a digit. */
  blocked?: (i: number) => boolean;
  error: (i: number) => boolean;
  className?: (i: number) => string;
  extra?: (i: number) => ReactNode;
}) {
  const t = useT();
  const [sel, setSel] = useState(-1);
  const [noteMode, setNoteMode] = useState(false);
  const editable = (i: number) => i >= 0 && i < s.v.length && !given(i) && !blocked?.(i);

  const enter = (d: number) => {
    if (!editable(sel)) return;
    if (d === 0 || !noteMode) {
      const value = s.v[sel] === d ? 0 : d;
      if (!value && !s.v[sel] && !s.notes[sel]) return;
      set({
        v: s.v.map((x, i) => (i === sel ? value : x)),
        notes: s.notes.map((x, i) => (i === sel ? 0 : x)),
      });
    } else if (!s.v[sel]) {
      set({ v: s.v, notes: s.notes.map((x, i) => (i === sel ? x ^ (1 << d) : x)) });
    }
  };

  useKeys((key) => {
    if (/^[1-9]$/.test(key) && +key <= max) enter(+key);
    else if (key === '0' || key === 'Backspace' || key === 'Delete') enter(0);
    else if (key === 'n') setNoteMode(!noteMode);
    else if (key.startsWith('Arrow')) {
      const step = key === 'ArrowUp' ? -cols : key === 'ArrowDown' ? cols : key === 'ArrowLeft' ? -1 : 1;
      const next = sel < 0 ? 0 : sel + step;
      if (next < 0 || next >= s.v.length) return true;
      if (Math.abs(step) === 1 && sel >= 0 && Math.floor(next / cols) !== Math.floor(sel / cols)) return true;
      setSel(next);
    } else return false;
    return true;
  });

  return (
    <>
      <div className="k-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, '--n': cols } as React.CSSProperties}>
        {s.v.map((d, i) => {
          if (blocked?.(i)) {
            return (
              <div key={i} className={`k-cell ${className?.(i) ?? ''}`}>
                {extra?.(i)}
              </div>
            );
          }
          const peer = sel >= 0 && (i % cols === sel % cols || Math.floor(i / cols) === Math.floor(sel / cols));
          return (
            <button
              key={i}
              type="button"
              className={`k-cell ${given(i) ? 'given' : 'entry'}${peer ? ' peer' : ''}${i === sel ? ' sel' : ''}${error(i) ? ' err' : ''} ${className?.(i) ?? ''}`}
              aria-label={`${Math.floor(i / cols) + 1}, ${(i % cols) + 1}: ${d || '–'}`}
              aria-pressed={i === sel}
              onClick={() => setSel(i)}
            >
              {d ? (
                d
              ) : s.notes[i] ? (
                <span className="k-notes">
                  {range(max).map((k) => (
                    <span key={k}>{s.notes[i] & (1 << (k + 1)) ? k + 1 : '\u00a0'}</span>
                  ))}
                </span>
              ) : null}
              {extra?.(i)}
            </button>
          );
        })}
      </div>
      <div className="k-row" style={{ marginTop: 12 }}>
        <div className="k-pad">
          {range(max).map((k) => (
            <button key={k} type="button" className="btn-secondary" disabled={!editable(sel)} onClick={() => enter(k + 1)}>
              {k + 1}
            </button>
          ))}
          <button type="button" className="btn-secondary wide" disabled={!editable(sel)} onClick={() => enter(0)} aria-label={t('ui.clear')}>
            ⌫
          </button>
          <button type="button" className={`${noteMode ? 'btn-primary' : 'btn-secondary'} wide`} aria-pressed={noteMode} onClick={() => setNoteMode(!noteMode)}>
            {t('ui.notes')}
          </button>
        </div>
      </div>
    </>
  );
}
