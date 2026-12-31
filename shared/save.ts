import { useEffect, useRef, useState } from 'react';
import type { GameId } from './stats';

const PREFIX = 'the-games-briefly-save-';
/** Raise this when a game state changes shape, so that older saves are ignored. */
const VERSION = 1;
const MAX_AGE = 60 * 864e5;

type Data = Record<string, unknown>;
interface Stored {
  v: number;
  /** When the game was last changed, in milliseconds since 1970. */
  t: number;
  data: Data;
}
export interface SavedGame {
  id: GameId;
  /** Set for a Daily Challenge: its date as YYYY-MM-DD. */
  date?: string;
  t: number;
}

const keyOf = (id: GameId, date?: string) => `${PREFIX}${id}${date ? `@${date}` : ''}`;

function parse(raw: string | null): Stored | null {
  try {
    const s = JSON.parse(raw ?? 'null') as Stored | null;
    return s && s.v === VERSION && typeof s.t === 'number' && s.data && typeof s.data === 'object' ? s : null;
  } catch {
    return null;
  }
}

export function loadSave(id: GameId, date?: string): Data | null {
  try {
    return parse(localStorage.getItem(keyOf(id, date)))?.data ?? null;
  } catch {
    return null;
  }
}

/** Longer saves lose their oldest undo steps. */
const MAX_LENGTH = 200_000;

export function writeSave(id: GameId, date: string | undefined, data: Data, now = Date.now()): void {
  const pack = (d: Data) => JSON.stringify({ v: VERSION, t: now, data: d } satisfies Stored);
  let text = pack(data);
  if (text.length > MAX_LENGTH && Array.isArray(data.history)) text = pack({ ...data, history: data.history.slice(-40) });
  try {
    localStorage.setItem(keyOf(id, date), text);
  } catch {
    // Storage is full: make room by giving up the oldest game, or else do not keep this one.
    const oldest = listSaves(now).filter((g) => g.id !== id || g.date !== date).pop();
    if (!oldest) return;
    dropSave(oldest.id, oldest.date);
    try {
      localStorage.setItem(keyOf(id, date), text);
    } catch {
      // Still no room.
    }
  }
}

export function dropSave(id: GameId, date?: string): void {
  try {
    localStorage.removeItem(keyOf(id, date));
  } catch {
    // ignore storage errors
  }
}

/** All unfinished games, latest first. Outdated and unreadable ones are removed. */
export function listSaves(now = Date.now()): SavedGame[] {
  const out: SavedGame[] = [];
  try {
    const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i) ?? '').filter((k) => k.startsWith(PREFIX));
    for (const key of keys) {
      const saved = parse(localStorage.getItem(key));
      if (!saved || now - saved.t > MAX_AGE) {
        localStorage.removeItem(key);
        continue;
      }
      const [id, date] = key.slice(PREFIX.length).split('@');
      out.push({ id: id as GameId, date, t: saved.t });
    }
  } catch {
    // ignore storage errors
  }
  return out.sort((a, b) => b.t - a.t);
}

export interface Saved {
  /** Whether an unfinished game was found. */
  found: boolean;
  /** A stored value, or a new one from `init`. */
  get: <T>(name: string, init: () => T) => T;
}

/** Looks up the unfinished game when the page opens; `lang` skips games saved in another language. */
export function useSaved(id: GameId, date?: string, lang?: string): Saved {
  const [saved] = useState<Saved>(() => {
    const stored = loadSave(id, date);
    const data = stored && (lang === undefined || stored.lang === lang) ? stored : null;
    if (data && typeof window !== 'undefined') {
      // A save that breaks the game must not do so on every visit.
      const discard = () => dropSave(id, date);
      window.addEventListener('error', discard);
      window.setTimeout(() => window.removeEventListener('error', discard), 1500);
    }
    return { found: data !== null, get: (name, init) => (data && name in data ? (data[name] as never) : init()) };
  });
  return saved;
}

/**
 * Keeps an unfinished game while `active`, and forgets it once it is finished or restarted.
 * Values named `sec` are stored along with the next change instead of causing one.
 */
export function useSave(id: GameId, active: boolean, data: Data, date?: string): void {
  const latest = useRef(data);
  latest.current = data;
  const seen = useRef<Data>({});
  const timer = useRef(0);
  const owned = useRef('');
  const key = keyOf(id, date);

  useEffect(() => {
    const before = seen.current;
    seen.current = data;
    if (!active) {
      window.clearTimeout(timer.current);
      timer.current = 0;
      // Leave a save alone that this page neither opened nor wrote.
      if (owned.current === key || (!owned.current && loadSave(id, date))) dropSave(id, date);
      owned.current = key;
      return;
    }
    const changed = owned.current !== key || Object.keys(data).some((k) => k !== 'sec' && data[k] !== before[k]);
    owned.current = key;
    if (!changed || timer.current) return;
    timer.current = window.setTimeout(() => {
      timer.current = 0;
      writeSave(id, date, latest.current);
    }, 300);
  });

  useEffect(() => {
    if (!active) return;
    const flush = () => writeSave(id, date, latest.current);
    const onHide = () => document.hidden && flush();
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [id, date, active]);
}
