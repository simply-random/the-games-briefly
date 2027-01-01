import { useEffect, useRef, useState, type ReactNode } from 'react';
import './kit.css';
import { getDailyRng, getDailyDate, isDailyCompleted, isDailyGame, isDailyUrl, recordDailyCompletion } from './daily';
import { t } from './i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from './prefs';
import { sfx } from './sound';
import { loadGameStat, recordGameResult, type GameId } from './stats';

type Options<T> = readonly (readonly [T, string])[];

/** Labelled segmented control for the settings dialog. */
export function Seg<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Options<T>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="setting-row">
      <span>{label}</span>
      <div className="seg-group" role="group" aria-label={label}>
        {options.map(([v, text]) => (
          <button key={v} type="button" className="seg-btn" aria-pressed={v === value} onClick={() => onChange(v)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="setting-row setting-toggle">
      <span>{label}</span>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function Btn({
  children,
  onClick,
  disabled,
  primary,
  pressed,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      className={`${primary ? 'btn-primary' : 'btn-secondary'} k-btn`}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
    >
      {children}
    </button>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <div className="k-row">{children}</div>;

/** Overlay for the end of a game; its parent must be positioned. */
export function Banner({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="board-banner" role="status">
      <h2>{title}</h2>
      {sub !== undefined && <p>{sub}</p>}
      <div className="board-banner-actions">{children}</div>
    </div>
  );
}

export const Status = ({ children }: { children: ReactNode }) => (
  <div className="k-status" role="status">
    {children}
  </div>
);


/** Per-game settings kept in localStorage. */
export function usePrefs<T extends object>(id: GameId, defaults: T): [T, (patch: Partial<T>) => T] {
  const [prefs, setPrefs] = useState<T>(() => loadGamePrefs(id, defaults));
  const update = (patch: Partial<T>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs(id, next);
    return next;
  };
  return [prefs, update];
}

/** Seconds elapsed while `running`; returns to zero whenever `resetKey` changes. */
export function useClock(running: boolean, resetKey: unknown, initial = 0): number {
  const [sec, setSec] = useState(initial);
  const key = useRef(resetKey);
  useEffect(() => {
    if (key.current === resetKey) return;
    key.current = resetKey;
    setSec(0);
  }, [resetKey]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running, resetKey]);
  return sec;
}

/** Records one finished game in the shared stats, with win/lose feedback. */
export function useResult(
  id: GameId,
  over: boolean,
  result: () => { won: boolean; score?: number; timeSec?: number },
): void {
  const recorded = useRef(false);
  const latest = useRef(result);
  latest.current = result;
  useEffect(() => {
    if (!over) {
      recorded.current = false;
      return;
    }
    if (recorded.current) return;
    recorded.current = true;
    const r = latest.current();
    recordGameResult(id, r);
    if (r.won) sfx.win();
    else sfx.lose();
    vibrate(r.won ? [30, 40, 60] : 60);
  }, [id, over]);
}

/** Daily Challenge mode, entered through the `?daily=1` link; `done` marks today's puzzle as completed. */
export function useDaily(id: GameId, done: boolean) {
  const [dateKey] = useState(() => getDailyDate());
  const [on, setOn] = useState(() => isDailyUrl() && isDailyGame(id));
  const [completed, setCompleted] = useState(() => isDailyGame(id) && isDailyCompleted(id, dateKey));
  useEffect(() => {
    if (!on || !done || !isDailyGame(id)) return;
    recordDailyCompletion(id, dateKey);
    setCompleted(true);
  }, [id, on, done, dateKey]);
  return { on, leave: () => setOn(false), badge: on ? { date: dateKey, completed } : undefined };
}
/** Random source for today's puzzle; it gives everyone the same one. */
export const dailyRng = (id: GameId, variant?: string): (() => number) =>
  isDailyGame(id) ? getDailyRng(id, getDailyDate(), variant) : Math.random;

/** Runs `step` after a delay while `active`; pass a new `key` for each consecutive step. */
export function useDelayed(active: boolean, delay: number, key: unknown, step: () => void): void {
  const latest = useRef(step);
  latest.current = step;
  useEffect(() => {
    if (!active) return;
    const id = window.setTimeout(() => latest.current(), delay);
    return () => window.clearTimeout(id);
  }, [active, delay, key]);
}

/** Calls `frame` with the elapsed seconds on every animation frame while `running`. */
export function useFrame(running: boolean, frame: (dt: number) => void): void {
  const latest = useRef(frame);
  latest.current = frame;
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let id = requestAnimationFrame(function loop(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      latest.current(dt);
      id = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(id);
  }, [running]);
}

/** Window key handler; return true from `handler` when the key was used. */
export function useKeys(handler: (key: string, e: KeyboardEvent) => boolean | void): void {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest('input, select')) return;
      // Enter and Space keep activating whichever button has focus.
      if ((e.key === 'Enter' || e.key === ' ') && target?.closest('button, [role="button"]')) return;
      if (latest.current(e.key.length === 1 ? e.key.toLowerCase() : e.key, e)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

export type Dir = 'up' | 'down' | 'left' | 'right';
const KEY_DIRS: Record<string, Dir> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};
export const keyDir = (key: string): Dir | undefined => KEY_DIRS[key];

export function DPad({ onDir }: { onDir: (d: Dir) => void }) {
  const button = (d: Dir, sign: string, col: number, row: number) => (
    <button
      type="button"
      className="touch-dpad-btn"
      style={{ gridColumn: col, gridRow: row }}
      aria-label={t(`ui.${d}`)}
      onPointerDown={() => onDir(d)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onDir(d)}
    >
      {sign}
    </button>
  );
  return (
    <div className="touch-dpad">
      {button('up', '▲', 2, 1)}
      {button('left', '◀', 1, 2)}
      {button('down', '▼', 2, 2)}
      {button('right', '▶', 3, 2)}
    </div>
  );
}

/** Pointer handlers that turn a swipe into a direction. */
export function useSwipe(onDir: (d: Dir) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: (e: React.PointerEvent) => {
      start.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (!start.current) return;
      const dx = e.clientX - start.current.x;
      const dy = e.clientY - start.current.y;
      start.current = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      onDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
    },
  };
}

export const winsPill = (id: GameId) => ({ label: 'Wins', value: loadGameStat(id).wins });
export const bestPill = (id: GameId, current = 0) => ({
  label: 'Best',
  value: Math.max(loadGameStat(id).bestScore ?? 0, current),
});

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};
export function Die({ value, dim, mark }: { value: number; dim?: boolean; mark?: boolean }) {
  return (
    <svg
      className={`k-die${dim ? ' dim' : ''}${mark ? ' mark' : ''}`}
      viewBox="0 0 40 40"
      role="img"
      aria-label={value ? String(value) : '?'}
    >
      <rect x="1.5" y="1.5" width="37" height="37" rx="8" />
      {value ? (
        PIPS[value].map((p) => <circle key={p} cx={10 + (p % 3) * 10} cy={10 + Math.floor(p / 3) * 10} r="3.6" />)
      ) : (
        <text x="20" y="27" textAnchor="middle" fontSize="20" fontWeight="800">
          ?
        </text>
      )}
    </svg>
  );
}

export interface VersusPrefs {
  mode: 'ai' | '2p';
  level: number;
}

/** Opponent and difficulty choices shared by the two-player board games. */
export function VersusSettings<T extends VersusPrefs>({
  prefs,
  onChange,
  children,
}: {
  prefs: T;
  onChange: (patch: Partial<VersusPrefs>) => void;
  children?: ReactNode;
}) {
  return (
    <>
      <Seg
        label={t('ui.mode')}
        value={prefs.mode}
        options={[
          ['ai', t('ui.vsAi')],
          ['2p', t('ui.twoPlayers')],
        ]}
        onChange={(mode) => onChange({ mode })}
      />
      {prefs.mode === 'ai' && (
        <>
          <Seg
            label={t('ui.difficulty')}
            value={prefs.level}
            options={[
              [1, t('ui.easy')],
              [2, t('ui.medium')],
              [3, t('ui.hard')],
            ]}
            onChange={(level) => onChange({ level })}
          />
          {children}
        </>
      )}
    </>
  );
}

/** Makes an SVG shape act as a button for pointer and keyboard. */
export const svgButton = (label: string, onPress: (() => void) | undefined) =>
  onPress
    ? {
        role: 'button',
        tabIndex: 0,
        'aria-label': label,
        onClick: onPress,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          onPress();
        },
      }
    : { 'aria-label': label };

/** Pointer position in the units of a square-pixel SVG that is `width` units wide. */
export function svgPoint(e: React.PointerEvent<SVGSVGElement>, width: number): [number, number] {
  const box = e.currentTarget.getBoundingClientRect();
  return [((e.clientX - box.left) / box.width) * width, ((e.clientY - box.top) / box.width) * width];
}
