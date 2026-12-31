import type { GameId } from './stats';

export const OPENED_KEY = 'the-games-briefly-opened';

/** When each game was last opened, in milliseconds since 1970. */
export type OpenedStore = Partial<Record<GameId, number>>;

export function loadOpened(): OpenedStore {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(OPENED_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as OpenedStore) : {};
  } catch {
    return {};
  }
}

export function recordOpened(id: GameId, now: number = Date.now()): void {
  try {
    localStorage.setItem(OPENED_KEY, JSON.stringify({ ...loadOpened(), [id]: now }));
  } catch {
    // ignore quota errors
  }
}
