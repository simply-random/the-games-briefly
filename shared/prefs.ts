import { useEffect, useState } from 'react';

export interface GlobalPrefs {
  haptics: boolean;
  highContrast: boolean;
}

const PREFS_KEY = 'the-games-briefly-prefs';

const DEFAULT_PREFS: GlobalPrefs = {
  haptics: true,
  highContrast: false,
};

export function loadGlobalPrefs(): GlobalPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<GlobalPrefs>;
    return {
      haptics: parsed.haptics ?? true,
      highContrast: parsed.highContrast ?? false,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function applyGlobalPrefs(prefs: GlobalPrefs): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.contrast = prefs.highContrast ? 'high' : 'normal';
}

export function saveGlobalPrefs(prefs: GlobalPrefs): void {
  applyGlobalPrefs(prefs);
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

let lastVibrateAt = 0;

export function vibrate(pattern: number | number[] = 12): void {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  if (!loadGlobalPrefs().haptics) return;
  const now = Date.now();
  if (now - lastVibrateAt < 35) return;
  lastVibrateAt = now;
  try {
    navigator.vibrate(pattern);
  } catch {
    // ignore unsupported
  }
}

export function useGlobalPrefs(): [GlobalPrefs, (patch: Partial<GlobalPrefs>) => void] {
  const [prefs, setPrefs] = useState<GlobalPrefs>(() => loadGlobalPrefs());

  useEffect(() => {
    applyGlobalPrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PREFS_KEY || e.key === null) {
        const next = loadGlobalPrefs();
        setPrefs(next);
        applyGlobalPrefs(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const update = (patch: Partial<GlobalPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveGlobalPrefs(next);
      return next;
    });
  };

  return [prefs, update];
}

export function loadGamePrefs<T extends object>(gameKey: string, defaults: T): T {
  try {
    const raw = localStorage.getItem(`the-games-briefly-cfg-${gameKey}`);
    if (!raw) return defaults;
    return { ...defaults, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return defaults;
  }
}

export function saveGamePrefs<T extends object>(gameKey: string, prefs: T): void {
  try {
    localStorage.setItem(`the-games-briefly-cfg-${gameKey}`, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}
