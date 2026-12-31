import { ACHIEVEMENTS_KEY } from './achievements';
import { DAILY_KEY, loadDailyStore, saveDailyStore, type DailyStore } from './daily';
import { getTodayKey } from './daily';
import { OPENED_KEY } from './recent';
import { loadAllStats, type StatsStore } from './stats';

const PREFIX = 'the-games-briefly-';
const STATS_KEY = 'the-games-briefly-stats';
const FAVORITES_KEY = 'the-games-briefly-favorites';

export interface SaveBackup {
  app: 'the-games-briefly';
  version: 1;
  exportedAt: string;
  stats: StatsStore;
  daily: DailyStore;
  favorites: string[];
  settings: Record<string, string>;
}

export function exportSaveData(): SaveBackup {
  const settings: Record<string, string> = {};
  let favorites: string[] = [];

  try {
    const favRaw = localStorage.getItem(FAVORITES_KEY);
    if (favRaw) {
      const parsed = JSON.parse(favRaw);
      if (Array.isArray(parsed)) favorites = parsed.filter((x): x is string => typeof x === 'string');
    }
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(PREFIX)) continue;
      if (key === STATS_KEY || key === DAILY_KEY || key === FAVORITES_KEY) continue;
      const val = localStorage.getItem(key);
      if (val !== null) settings[key] = val;
    }
  } catch {
    // ignore storage errors
  }

  return {
    app: 'the-games-briefly',
    version: 1,
    exportedAt: new Date().toISOString(),
    stats: loadAllStats(),
    daily: loadDailyStore(),
    favorites,
    settings,
  };
}

export function downloadSaveBackup(): void {
  const data = exportSaveData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `the-games-briefly-backup-${getTodayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export type ImportResult =
  | { ok: true; gamesImported: number; dailyDays: number }
  | { ok: false; error: string };

export function importSaveData(jsonText: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'invalid_json' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'invalid_format' };
  }

  const obj = parsed as Partial<SaveBackup>;
  if (obj.app !== 'the-games-briefly' || obj.version !== 1) {
    return { ok: false, error: 'invalid_format' };
  }

  let gamesImported = 0;
  let dailyDays = 0;

  try {
    if (obj.stats && typeof obj.stats === 'object') {
      localStorage.setItem(STATS_KEY, JSON.stringify(obj.stats));
      gamesImported = Object.keys(obj.stats).length;
    }
    if (obj.daily && typeof obj.daily === 'object' && obj.daily.completed && typeof obj.daily.completed === 'object') {
      saveDailyStore({ completed: obj.daily.completed, late: obj.daily.late ?? {} });
      dailyDays = Object.keys(obj.daily.completed).length;
    }
    if (Array.isArray(obj.favorites)) {
      localStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(obj.favorites.filter((x): x is string => typeof x === 'string')),
      );
    }
    if (obj.settings && typeof obj.settings === 'object') {
      for (const [k, v] of Object.entries(obj.settings)) {
        if (k.startsWith(PREFIX) && typeof v === 'string') {
          localStorage.setItem(k, v);
        }
      }
    }
  } catch {
    return { ok: false, error: 'storage_error' };
  }

  return { ok: true, gamesImported, dailyDays };
}

export function resetAllStats(): void {
  try {
    localStorage.removeItem(STATS_KEY);
    localStorage.removeItem(DAILY_KEY);
    localStorage.removeItem(OPENED_KEY);
    localStorage.removeItem(ACHIEVEMENTS_KEY);
  } catch {
    // ignore
  }
}
