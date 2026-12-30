export function registerOfflineSW(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (import.meta.env.DEV) return;

  window.addEventListener('load', () => {
    // In Hub subpath builds (/the-games-briefly/2048/ or /2048/), sw.js sits at the Hub root (../sw.js)
    // At Hub root (/the-games-briefly/ or /), sw.js sits at ./sw.js
    const base = import.meta.env.BASE_URL || '/';
    const segments = base.split('/').filter(Boolean);
    const knownGames = new Set([
      '2048',
      'minesweeper',
      'sudoku',
      'snake',
      'blocks',
      'wordplay',
      'memory',
      'connect4',
      'reversi',
      'breakout',
      'nonogram',
    ]);
    const inGameSubpath = segments.length > 0 && knownGames.has(segments[segments.length - 1]);
    const swUrl = inGameSubpath ? '../sw.js' : './sw.js';
    const scope = inGameSubpath ? '../' : './';

    navigator.serviceWorker.register(swUrl, { scope }).catch(() => {
      // Ignore registration failures (e.g. standalone build without Hub sw.js)
    });
  });
}
