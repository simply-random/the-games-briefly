import { announceProgress, type GameId } from './stats';

export const DAILY_GAME_IDS = [
  'wordplay',
  'sudoku',
  'nonogram',
  'kenken',
  'minesweeper',
  'klondike',
  'slitherlink',
  'kakuro',
  'hashi',
  'starbattle',
  'killersudoku',
  'wordsearch',
] as const satisfies readonly GameId[];

export type DailyGameId = (typeof DAILY_GAME_IDS)[number];

export interface DailyStore {
  /** Map of YYYY-MM-DD (local date) -> completed DailyGameId list */
  completed: Record<string, DailyGameId[]>;
  /** The same for past challenges that were made up later; these do not count towards streaks. */
  late?: Record<string, DailyGameId[]>;
}

export const DAILY_KEY = 'the-games-briefly-daily';

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic Mulberry32 PRNG in [0, 1). */
export function createSeededRng(seed: string): () => number {
  let a = hashSeed(seed) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const isDailyGame = (id: GameId): id is DailyGameId => (DAILY_GAME_IDS as readonly GameId[]).includes(id);

/** `variant` separates puzzles that differ on the same day, such as one per language. */
export function getDailyRng(gameId: DailyGameId, dateKey: string = getTodayKey(), variant = ''): () => number {
  return createSeededRng(`the-games-briefly:daily:${dateKey}:${gameId}${variant && `:${variant}`}`);
}

export function isDailyUrl(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('daily') === '1';
  } catch {
    return false;
  }
}

const LOADED_ON = getTodayKey();
/** First day offered as a past challenge. */
export const FIRST_DAILY = '2026-12-01';

/** Local date for a YYYY-MM-DD key. */
export const dateOf = (key: string): Date => parseDateKey(key) ?? new Date();

/** The challenge's day: a valid past `date` in the address, otherwise today. */
export function getDailyDate(): string {
  const today = getTodayKey();
  if (typeof window === 'undefined') return today;
  const asked = new URLSearchParams(window.location.search).get('date') ?? '';
  const date = parseDateKey(asked);
  return date && getTodayKey(date) === asked && asked >= FIRST_DAILY && asked < today ? asked : today;
}

export function loadDailyStore(): DailyStore {
  try {
    const raw = localStorage.getItem(DAILY_KEY);
    if (!raw) return { completed: {} };
    const parsed = JSON.parse(raw) as Partial<DailyStore>;
    if (!parsed || typeof parsed !== 'object' || !parsed.completed || typeof parsed.completed !== 'object') {
      return { completed: {} };
    }
    return { completed: parsed.completed, late: parsed.late && typeof parsed.late === 'object' ? parsed.late : {} };
  } catch {
    return { completed: {} };
  }
}

export function saveDailyStore(store: DailyStore): void {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

export function recordDailyCompletion(gameId: DailyGameId, dateKey: string = getTodayKey()): DailyStore {
  const store = loadDailyStore();
  if (!isDailyCompleted(gameId, dateKey, store)) {
    // A game that ran past midnight still counts for the day it was opened.
    const onTime = dateKey === getTodayKey() || dateKey === LOADED_ON;
    const days = onTime ? store.completed : (store.late ??= {});
    days[dateKey] = [...(days[dateKey] ?? []), gameId];
    saveDailyStore(store);
    announceProgress();
  }
  return store;
}

export function isDailyCompleted(
  gameId: DailyGameId,
  dateKey: string = getTodayKey(),
  store: DailyStore = loadDailyStore(),
): boolean {
  return [store.completed, store.late].some((days) => days?.[dateKey]?.includes(gameId));
}

function parseDateKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function addDays(date: Date, delta: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
  return d;
}

export interface DailyStreakInfo {
  current: number;
  best: number;
  todayCount: number;
  totalDays: number;
}

export function getDailyStreak(
  todayKey: string = getTodayKey(),
  store: DailyStore = loadDailyStore(),
): DailyStreakInfo {
  const activeDays = Object.entries(store.completed)
    .filter(([, list]) => Array.isArray(list) && list.length > 0)
    .map(([k]) => k)
    .sort();

  const activeSet = new Set(activeDays);
  const todayCount = (store.completed[todayKey] ?? []).length;

  // Current streak: consecutive days ending today (or yesterday if today not yet done)
  let current = 0;
  const todayDate = parseDateKey(todayKey);
  if (todayDate) {
    let cursor = activeSet.has(todayKey) ? todayDate : addDays(todayDate, -1);
    while (activeSet.has(getTodayKey(cursor))) {
      current++;
      cursor = addDays(cursor, -1);
    }
  }

  // Best streak across all recorded days
  let best = 0;
  let run = 0;
  let prevDate: Date | null = null;
  for (const key of activeDays) {
    const d = parseDateKey(key);
    if (!d) continue;
    if (prevDate && getTodayKey(addDays(prevDate, 1)) === key) {
      run++;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevDate = d;
  }

  return {
    current,
    best,
    todayCount,
    totalDays: activeDays.length,
  };
}
