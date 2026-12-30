import { useEffect, useState } from 'react';

export type ThemeSetting = 'auto' | 'light' | 'dark';

const STORAGE_KEY = 'the-games-briefly-theme';

export function loadTheme(): ThemeSetting {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') return raw;
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

export function applyThemeMeta(theme: ThemeSetting): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = theme === 'auto' ? 'light dark' : theme;
  }
}

export function saveTheme(theme: ThemeSetting): void {
  applyThemeMeta(theme);
  try {
    if (theme === 'auto') {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, theme);
    }
  } catch {
    // ignore storage errors
  }
}

export function useTheme(): [ThemeSetting, (next: ThemeSetting) => void] {
  const [theme, setThemeState] = useState<ThemeSetting>(() => loadTheme());

  useEffect(() => {
    applyThemeMeta(theme);
  }, [theme]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        const next = loadTheme();
        setThemeState(next);
        applyThemeMeta(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setTheme = (next: ThemeSetting) => {
    setThemeState(next);
    saveTheme(next);
  };

  return [theme, setTheme];
}
