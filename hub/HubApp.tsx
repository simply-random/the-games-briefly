import { useEffect, useState, type CSSProperties } from 'react';
import { Icon } from '../shared/Icon';
import { registerOfflineSW } from '../shared/pwa';
import { formatTime, loadAllStats, type GameStat, type StatsStore } from '../shared/stats';
import { useTheme, type ThemeSetting } from '../shared/theme';
import { HUB_GAMES, type GameEntry } from './games';

const GROUPS: Array<{ id: GameEntry['group']; title: string }> = [
  { id: 'puzzle', title: 'Puzzles — Numbers & Grids' },
  { id: 'arcade', title: 'Arcade — Reflex & Flow' },
  { id: 'tabletop', title: 'Tabletop — Strategy vs. AI or 2P' },
  { id: 'logic', title: 'Quick Logic — Words & Memory' },
];

function formatStatBadge(game: GameEntry, stat?: GameStat): string | null {
  if (!stat || (stat.played === 0 && stat.bestScore === undefined)) return null;
  if (game.id === 'minesweeper' || game.id === 'sudoku' || game.id === 'nonogram') {
    if (stat.bestTimeSec !== undefined) return `Best ${formatTime(stat.bestTimeSec)} · ${stat.wins} wins`;
    return `${stat.wins} wins`;
  }
  if (game.id === 'wordplay' || game.id === 'connect4' || game.id === 'reversi') {
    return `${stat.wins} wins · Streak ${stat.streak}`;
  }
  if (stat.bestScore !== undefined && stat.bestScore > 0) {
    return `Best ${stat.bestScore.toLocaleString()}`;
  }
  return `${stat.played} played`;
}

export function HubApp() {
  const [theme, setTheme] = useTheme();
  const [stats, setStats] = useState<StatsStore>(() => loadAllStats());

  useEffect(() => {
    registerOfflineSW();
    const refresh = () => setStats(loadAllStats());
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const totalWins = Object.values(stats).reduce((sum, s) => sum + (s?.wins ?? 0), 0);
  const totalPlayed = Object.values(stats).reduce((sum, s) => sum + (s?.played ?? 0), 0);

  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const getHref = (game: GameEntry) =>
    import.meta.env.DEV ? `http://localhost:${game.devPort}/` : `${baseUrl}${game.id}/`;

  return (
    <main className="hub-page">
      <div className="hub-inner">
        <header className="hub-header">
          <div className="hub-brand">
            <img src={`${baseUrl}icon.svg`} alt="" width={46} height={46} />
            <div>
              <h1>The Games, Briefly</h1>
              <p>
                Just one quick round · 11 offline-ready games · Shared stats &amp; settings
                {totalPlayed > 0 ? ` · ${totalWins} wins / ${totalPlayed} played` : ''}
              </p>
            </div>
          </div>

          <div className="hub-controls">
            <div className="seg-group" role="group" aria-label="Color theme">
              {(
                [
                  { value: 'auto', label: 'Auto' },
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' },
                ] as Array<{ value: ThemeSetting; label: string }>
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="seg-btn"
                  aria-pressed={theme === opt.value}
                  onClick={() => setTheme(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        {GROUPS.map((group) => {
          const games = HUB_GAMES.filter((g) => g.group === group.id);
          return (
            <section key={group.id} aria-label={group.title}>
              <h2 className="hub-section-title">{group.title}</h2>
              <div className="hub-grid">
                {games.map((game) => {
                  const statText = formatStatBadge(game, stats[game.id]);
                  return (
                    <a
                      key={game.id}
                      href={getHref(game)}
                      className="hub-card"
                      style={{ '--card-accent': game.accent } as CSSProperties}
                    >
                      <div className="hub-card-top">
                        <div className="hub-card-id">
                          <img className="hub-card-icon" src={game.icon} alt="" width={42} height={42} />
                          <span className="hub-card-badge">
                            <span className="hub-card-dot" />
                            {game.badge}
                          </span>
                        </div>
                        <Icon name="chevron" size={16} />
                      </div>
                      <h2>{game.name}</h2>
                      <p>{game.tagline}</p>
                      <ul className="hub-highlights">
                        {game.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                      {statText && (
                        <div className="hub-stat-chip">
                          <Icon name="trophy" size={13} />
                          <span>{statText}</span>
                        </div>
                      )}
                    </a>
                  );
                })}
              </div>
            </section>
          );
        })}

        <footer className="hub-footer">
          © 2026 simply-random · The Games, Briefly · 100% client-side PWA game suite
        </footer>
      </div>
    </main>
  );
}
