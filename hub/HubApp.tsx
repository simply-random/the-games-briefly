import { useEffect, useState, type CSSProperties } from 'react';
import { Icon } from '../shared/Icon';
import {
  LANGUAGES,
  isLanguageSetting,
  t,
  tOptional,
  useLanguageSetting,
  type MessageKey,
} from '../shared/i18n';
import { registerOfflineSW } from '../shared/pwa';
import { formatTime, loadAllStats, type GameStat, type StatsStore } from '../shared/stats';
import { useTheme, type ThemeSetting } from '../shared/theme';
import { HUB_GAMES, type GameEntry } from './games';

const GROUPS: Array<{ id: GameEntry['group']; titleKey: MessageKey }> = [
  { id: 'puzzle', titleKey: 'hub.group.puzzle' },
  { id: 'card', titleKey: 'hub.group.card' },
  { id: 'arcade', titleKey: 'hub.group.arcade' },
  { id: 'tabletop', titleKey: 'hub.group.tabletop' },
  { id: 'logic', titleKey: 'hub.group.logic' },
];

function formatStatBadge(game: GameEntry, stat?: GameStat): string | null {
  if (!stat || (stat.played === 0 && stat.bestScore === undefined)) return null;
  if (
    game.id === 'minesweeper' ||
    game.id === 'sudoku' ||
    game.id === 'nonogram' ||
    game.id === 'klondike' ||
    game.id === 'freecell' ||
    game.id === 'mahjong' ||
    game.id === 'fifteen' ||
    game.id === 'kenken' ||
    game.id === 'pipes'
  ) {
    if (stat.bestTimeSec !== undefined) {
      return t('hub.stat.bestTime', { time: formatTime(stat.bestTimeSec), wins: stat.wins });
    }
    return t('hub.stat.wins', { wins: stat.wins });
  }
  if (game.id === 'wordplay' || game.group === 'tabletop' || game.id === 'blackjack') {
    return t('hub.stat.winsStreak', { wins: stat.wins, streak: stat.streak });
  }
  if (stat.bestScore !== undefined && stat.bestScore > 0) {
    return t('hub.stat.bestScore', { score: stat.bestScore.toLocaleString() });
  }
  return t('hub.stat.played', { played: stat.played });
}

export function HubApp() {
  const [theme, setTheme] = useTheme();
  const [langSetting, setLangSetting] = useLanguageSetting();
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

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = t('app.title');
    }
  }, [langSetting]);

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
              <h1>{t('app.title')}</h1>
              <p>
                {t('hub.subtitle', { count: HUB_GAMES.length })}
                {totalPlayed > 0 ? t('hub.statsSummary', { wins: totalWins, played: totalPlayed }) : ''}
              </p>
            </div>
          </div>

          <div className="hub-controls">
            <select
              className="lang-select"
              aria-label={t('language')}
              value={langSetting}
              onChange={(e) => {
                if (isLanguageSetting(e.target.value)) setLangSetting(e.target.value);
              }}
            >
              <option value="auto">{t('language.auto')}</option>
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>

            <div className="seg-group" role="group" aria-label={t('theme')}>
              {(
                [
                  { value: 'auto', label: t('theme.auto') },
                  { value: 'light', label: t('theme.light') },
                  { value: 'dark', label: t('theme.dark') },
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
          const groupTitle = t(group.titleKey);
          return (
            <section key={group.id} aria-label={groupTitle}>
              <h2 className="hub-section-title">{groupTitle}</h2>
              <div className="hub-grid">
                {games.map((game) => {
                  const statText = formatStatBadge(game, stats[game.id]);
                  const gameName = tOptional(`game.${game.id}.name`) ?? game.name;
                  const gameBadge = tOptional(`game.${game.id}.badge`) ?? game.badge;
                  const gameTagline = tOptional(`game.${game.id}.tagline`) ?? game.tagline;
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
                            {gameBadge}
                          </span>
                        </div>
                        <Icon name="chevron" size={16} />
                      </div>
                      <h2>{gameName}</h2>
                      <p>{gameTagline}</p>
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

        <footer className="hub-footer">{t('hub.footer')}</footer>
      </div>
    </main>
  );
}
