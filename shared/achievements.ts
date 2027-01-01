import { getDailyStreak, loadDailyStore, type DailyStore } from './daily';
import type { MessageKey } from './i18n';
import { loadAllStats, type GameStat, type StatsStore } from './stats';

export const ACHIEVEMENTS_KEY = 'the-games-briefly-achievements';

export interface Achievement {
  id: string;
  text: MessageKey;
  /** The value to reach. */
  n: number;
  value: (p: Progress) => number;
}
interface Progress {
  stats: GameStat[];
  daily: DailyStore;
}

const total = (stats: GameStat[], get: (s: GameStat) => number) => stats.reduce((sum, s) => sum + get(s), 0);
const count = (stats: GameStat[], ok: (s: GameStat) => boolean) => stats.filter(ok).length;
const days = (map: DailyStore['late']) => Object.values(map ?? {}).filter(Array.isArray);
const dailies = (map: DailyStore['late']) => days(map).reduce((sum, list) => sum + list.length, 0);
const fullestDay = ({ completed, late }: DailyStore) =>
  Math.max(0, ...Object.keys({ ...completed, ...late }).map((k) => (completed[k]?.length ?? 0) + (late?.[k]?.length ?? 0)));

const tiers = (id: string, text: MessageKey, goals: number[], value: Achievement['value']): Achievement[] =>
  goals.map((n) => ({ id: `${id}${n}`, text, n, value }));

const wins = (p: Progress) => total(p.stats, (s) => s.wins);
const hardGames = (p: Progress) => count(p.stats, (s) => (s.hardWins ?? 0) > 0);
const allDailies = (p: Progress) => dailies(p.daily.completed) + dailies(p.daily.late);

export const ACHIEVEMENTS: readonly Achievement[] = [
  ...tiers('wins', 'ach.firstWin', [1], wins),
  ...tiers('wins', 'ach.wins', [25, 100, 500], wins),
  ...tiers('played', 'ach.played', [10, 100, 500], (p) => total(p.stats, (s) => s.played)),
  ...tiers('tried', 'ach.tried', [10, 25, 50, 84, 125], (p) => count(p.stats, (s) => s.played > 0)),
  ...tiers('won', 'ach.won', [5, 25, 50], (p) => count(p.stats, (s) => s.wins > 0)),
  ...tiers('hard', 'ach.firstHard', [1], hardGames),
  ...tiers('hard', 'ach.hard', [5, 15], hardGames),
  ...tiers('row', 'ach.row', [5, 10], (p) => Math.max(0, ...p.stats.map((s) => s.maxStreak))),
  ...tiers('fast', 'ach.fast', [1], (p) => count(p.stats, (s) => (s.bestTimeSec ?? 60) < 60)),
  ...tiers('daily', 'ach.firstDaily', [1], allDailies),
  ...tiers('daily', 'ach.daily', [25, 100], allDailies),
  ...tiers('days', 'ach.days', [3, 7, 30], (p) => getDailyStreak(undefined, p.daily).best),
  ...tiers('sweep', 'ach.sweep', [12], (p) => fullestDay(p.daily)),
  ...tiers('late', 'ach.late', [5], (p) => dailies(p.daily.late)),
];

export const loadProgress = (stats: StatsStore = loadAllStats(), daily: DailyStore = loadDailyStore()): Progress => ({
  stats: Object.values(stats).filter((s) => s && typeof s === 'object'),
  daily,
});

/** When each achievement was reached, in milliseconds since 1970. */
export function loadUnlocked(): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

/** Stores and returns the achievements reached since the last call. */
export function unlockNew(progress: Progress = loadProgress(), now = Date.now()): Achievement[] {
  const unlocked = loadUnlocked();
  const fresh = ACHIEVEMENTS.filter((a) => !unlocked[a.id] && a.value(progress) >= a.n);
  if (!fresh.length) return fresh;
  try {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify({ ...unlocked, ...Object.fromEntries(fresh.map((a) => [a.id, now])) }));
  } catch {
    // ignore quota errors
  }
  return fresh;
}
