import { useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type MouseEvent } from 'react';
import { downloadSaveBackup, importSaveData, resetAllStats } from '../shared/backup';
import {
  DAILY_GAME_IDS,
  dateOf,
  getDailyStreak,
  getTodayKey,
  isDailyCompleted,
  loadDailyStore,
  type DailyGameId,
  type DailyStore,
} from '../shared/daily';
import { Icon } from '../shared/Icon';
import {
  LANGUAGES,
  isLanguageSetting,
  t,
  tOptional,
  useLanguage,
  useLanguageSetting,
  type MessageKey,
} from '../shared/i18n';
import { Modal } from '../shared/Modal';
import { loadUnlocked, unlockNew, ACHIEVEMENTS } from '../shared/achievements';
import { registerOfflineSW } from '../shared/pwa';
import { loadOpened, type OpenedStore } from '../shared/recent';
import { formatTime, loadAllStats, type GameId, type GameStat, type StatsStore } from '../shared/stats';
import { useTheme, type ThemeSetting } from '../shared/theme';
import { dropSave, listSaves, type SavedGame } from '../shared/save';
import { AchievementList } from './AchievementList';
import { DailyCalendar } from './DailyCalendar';
import { HUB_GAMES, type GameEntry } from './games';

const FAVORITES_KEY = 'the-games-briefly-favorites';
const VIEW_KEY = 'the-games-briefly-hub-view';

const GAME_BY_ID = new Map<string, GameEntry>(HUB_GAMES.map((g) => [g.id, g]));
const knownSaves = () => listSaves().filter((s) => GAME_BY_ID.has(s.id));
function currentUnlocked(): Record<string, number> {
  unlockNew();
  return loadUnlocked();
}

/** Days a game counts as new after its release. */
const NEW_DAYS = 60;

type FilterId = 'all' | 'favorites' | 'new' | GameEntry['group'];
type ViewMode = 'compact' | 'detailed';

const GROUPS: Array<{ id: GameEntry['group']; titleKey: MessageKey; filterKey: MessageKey }> = [
  { id: 'puzzle', titleKey: 'hub.group.puzzle', filterKey: 'hub.filter.puzzle' },
  { id: 'card', titleKey: 'hub.group.card', filterKey: 'hub.filter.card' },
  { id: 'arcade', titleKey: 'hub.group.arcade', filterKey: 'hub.filter.arcade' },
  { id: 'tabletop', titleKey: 'hub.group.tabletop', filterKey: 'hub.filter.tabletop' },
  { id: 'logic', titleKey: 'hub.group.logic', filterKey: 'hub.filter.logic' },
];

function loadFavorites(): GameId[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GameId[]) : [];
  } catch {
    return [];
  }
}

function saveFavorites(ids: GameId[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

function loadInitialView(): ViewMode {
  try {
    const saved = localStorage.getItem(VIEW_KEY);
    if (saved === 'compact' || saved === 'detailed') return saved;
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined' && window.innerWidth <= 640) {
    return 'compact';
  }
  return 'detailed';
}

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
  const lang = useLanguage();
  const [stats, setStats] = useState<StatsStore>(() => loadAllStats());
  const [dailyStore, setDailyStore] = useState<DailyStore>(() => loadDailyStore());
  const [opened, setOpened] = useState<OpenedStore>(() => loadOpened());
  const [saves, setSaves] = useState<SavedGame[]>(knownSaves);
  const [unlocked, setUnlocked] = useState(currentUnlocked);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [achOpen, setAchOpen] = useState(false);
  const [favorites, setFavorites] = useState<GameId[]>(() => loadFavorites());
  const [viewMode, setViewMode] = useState<ViewMode>(() => loadInitialView());
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState('');
  const [statsOpen, setStatsOpen] = useState(false);
  const [backupMsg, setBackupMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const todayKey = useMemo(() => getTodayKey(), []);
  const dailyStreak = useMemo(() => getDailyStreak(todayKey, dailyStore), [todayKey, dailyStore]);

  useEffect(() => {
    registerOfflineSW('hub');
    const refresh = () => {
      setStats(loadAllStats());
      setOpened(loadOpened());
      setSaves(knownSaves());
      setUnlocked(currentUnlocked());
      setDailyStore(loadDailyStore());
      setFavorites(loadFavorites());
    };
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    // Coming back with the browser's back button restores the page without reloading it.
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = t('app.title');
    }
  }, [langSetting]);

  const favSet = useMemo(() => new Set<GameId>(favorites), [favorites]);

  const toggleFavorite = (e: MouseEvent, id: GameId) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      saveFavorites(next);
      return next;
    });
  };

  const toggleViewMode = () => {
    setViewMode((prev) => {
      const next: ViewMode = prev === 'compact' ? 'detailed' : 'compact';
      try {
        localStorage.setItem(VIEW_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const totalWins = Object.values(stats).reduce((sum, s) => sum + (s?.wins ?? 0), 0);
  const totalPlayed = Object.values(stats).reduce((sum, s) => sum + (s?.played ?? 0), 0);
  const winRate = totalPlayed > 0 ? Math.round((totalWins / totalPlayed) * 100) : 0;
  const bestStreak = Object.values(stats).reduce((best, s) => Math.max(best, s?.maxStreak ?? 0), 0);
  const gamesTried = HUB_GAMES.filter((g) => (stats[g.id]?.played ?? 0) > 0).length;

  const dailyGames = useMemo(
    () =>
      DAILY_GAME_IDS.map((id) => {
        const game = HUB_GAMES.find((g) => g.id === id);
        return game ? { id, game } : null;
      }).filter((entry): entry is { id: DailyGameId; game: GameEntry } => Boolean(entry)),
    [],
  );

  const statsRows = useMemo(
    () =>
      HUB_GAMES.map((game) => ({ game, stat: stats[game.id] }))
        .filter((row): row is { game: GameEntry; stat: GameStat } => Boolean(row.stat && row.stat.played > 0))
        .sort((a, b) => b.stat.played - a.stat.played || b.stat.wins - a.stat.wins),
    [stats],
  );

  const handleExport = () => {
    downloadSaveBackup();
    setBackupMsg({ kind: 'ok', text: t('stats.exportDone') });
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importSaveData(text);
      if (res.ok) {
        setStats(loadAllStats());
        setSaves(knownSaves());
        setUnlocked(currentUnlocked());
        setDailyStore(loadDailyStore());
        setFavorites(loadFavorites());
        setBackupMsg({
          kind: 'ok',
          text: t('stats.importDone', { games: res.gamesImported, days: res.dailyDays }),
        });
      } else {
        setBackupMsg({ kind: 'err', text: t('stats.importError') });
      }
    };
    reader.readAsText(file);
  };

  const handleResetStats = () => {
    resetAllStats();
    setStats(loadAllStats());
    setOpened(loadOpened());
    setUnlocked(currentUnlocked());
    setDailyStore(loadDailyStore());
    setConfirmReset(false);
    setBackupMsg({ kind: 'ok', text: t('stats.resetDone') });
  };

  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const reached = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length;
  const dailyHref = (game: GameEntry, date: string) => `${getHref(game)}?daily=1${date === todayKey ? '' : `&date=${date}`}`;
  const getHref = (game: GameEntry) =>
    import.meta.env.DEV ? `http://localhost:${game.devPort}/` : `${baseUrl}${game.id}/`;

  const recentGames = useMemo(() => {
    const last = (g: GameEntry) => Math.max(opened[g.id] ?? 0, stats[g.id]?.lastPlayed ?? 0);
    return HUB_GAMES.filter((g) => last(g) > 0)
      .sort((a, b) => last(b) - last(a))
      .slice(0, 8);
  }, [stats, opened]);

  /** Recently released games that have not been tried yet. */
  const newSet = useMemo(() => {
    const now = Date.now();
    return new Set<GameId>(
      HUB_GAMES.filter(
        (g) => g.added && now - Date.parse(g.added) < NEW_DAYS * 864e5 && !opened[g.id] && !stats[g.id]?.lastPlayed,
      ).map((g) => g.id),
    );
  }, [stats, opened]);

  const normalizedQuery = query.trim().toLowerCase();

  const matchesQuery = (game: GameEntry): boolean => {
    if (!normalizedQuery) return true;
    const locName = (tOptional(`game.${game.id}.name`) ?? game.name).toLowerCase();
    const locBadge = (tOptional(`game.${game.id}.badge`) ?? game.badge).toLowerCase();
    const locTagline = (tOptional(`game.${game.id}.tagline`) ?? game.tagline).toLowerCase();
    return (
      locName.includes(normalizedQuery) ||
      locBadge.includes(normalizedQuery) ||
      locTagline.includes(normalizedQuery) ||
      game.name.toLowerCase().includes(normalizedQuery) ||
      game.badge.toLowerCase().includes(normalizedQuery) ||
      game.id.toLowerCase().includes(normalizedQuery)
    );
  };

  const filteredGames = useMemo(() => {
    return HUB_GAMES.filter((g) => {
      if (activeFilter === 'favorites' && !favSet.has(g.id)) return false;
      if (activeFilter === 'new' && !newSet.has(g.id)) return false;
      if (activeFilter !== 'all' && activeFilter !== 'favorites' && activeFilter !== 'new' && g.group !== activeFilter) {
        return false;
      }
      return matchesQuery(g);
    });
  }, [activeFilter, favSet, newSet, normalizedQuery, langSetting]);

  const favoriteGames = useMemo(
    () => HUB_GAMES.filter((g) => favSet.has(g.id)),
    [favSet],
  );

  const launchRandom = () => {
    const pool = filteredGames.length > 0 ? filteredGames : HUB_GAMES;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) {
      window.location.href = getHref(pick);
    }
  };

  const renderCard = (game: GameEntry) => {
    const statText = formatStatBadge(game, stats[game.id]);
    const gameName = tOptional(`game.${game.id}.name`) ?? game.name;
    const gameBadge = tOptional(`game.${game.id}.badge`) ?? game.badge;
    const gameTagline = tOptional(`game.${game.id}.tagline`) ?? game.tagline;
    const gameHighlights = tOptional(`game.${game.id}.highlights`)?.split('\n') ?? game.highlights;
    const isFav = favSet.has(game.id);
    const isCompact = viewMode === 'compact';

    return (
      <a
        key={game.id}
        href={getHref(game)}
        className={`hub-card${isCompact ? ' hub-card--compact' : ''}`}
        style={{ '--card-accent': game.accent } as CSSProperties}
      >
        <div className="hub-card-top">
          <div className="hub-card-id">
            <img
              className="hub-card-icon"
              src={game.icon}
              alt=""
              width={isCompact ? 38 : 42}
              height={isCompact ? 38 : 42}
            />
            {!isCompact && (
              <span className="hub-card-badge">
                <span className="hub-card-dot" />
                {gameBadge}
              </span>
            )}
          </div>
          <div className="hub-card-actions">
            {newSet.has(game.id) && <span className="hub-new">{t('hub.new')}</span>}
            <button
              type="button"
              className={`hub-fav-btn${isFav ? ' is-fav' : ''}`}
              aria-pressed={isFav}
              aria-label={isFav ? t('hub.favoriteRemove') : t('hub.favoriteAdd')}
              title={isFav ? t('hub.favoriteRemove') : t('hub.favoriteAdd')}
              onClick={(e) => toggleFavorite(e, game.id)}
            >
              <Icon name={isFav ? 'starFilled' : 'star'} size={15} />
            </button>
            {!isCompact && <Icon name="chevron" size={16} />}
          </div>
        </div>

        <h2>{gameName}</h2>

        {isCompact ? (
          <span className="hub-card-badge hub-card-badge--compact">
            <span className="hub-card-dot" />
            {gameBadge}
          </span>
        ) : (
          <>
            <p>{gameTagline}</p>
            <ul className="hub-highlights">
              {gameHighlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </>
        )}

        {statText && (
          <div className="hub-stat-chip">
            <Icon name="trophy" size={12} />
            <span>{statText}</span>
          </div>
        )}
      </a>
    );
  };

  const filterChips: Array<{ id: FilterId; label: string; count: number; star?: boolean }> = [
    { id: 'all', label: t('hub.filter.all'), count: HUB_GAMES.length },
    { id: 'favorites', label: t('hub.filter.favorites'), count: favoriteGames.length, star: true },
    ...(newSet.size > 0 || activeFilter === 'new' ? [{ id: 'new' as FilterId, label: t('hub.new'), count: newSet.size }] : []),
    ...GROUPS.map((g) => ({
      id: g.id as FilterId,
      label: t(g.filterKey),
      count: HUB_GAMES.filter((game) => game.group === g.id).length,
    })),
  ];

  const showShelves = activeFilter === 'all' && !normalizedQuery;
  const isFlatList = activeFilter === 'favorites' || activeFilter === 'new' || normalizedQuery.length > 0;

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
            <button
              type="button"
              className="hub-tool-btn"
              onClick={() => {
                setBackupMsg(null);
                setConfirmReset(false);
                setStatsOpen(true);
              }}
              title={t('stats.openTitle')}
            >
              <Icon name="chart" size={16} />
              <span>{t('stats.button')}</span>
            </button>
            <button
              type="button"
              className="hub-tool-btn"
              onClick={() => setAchOpen(true)}
              title={t('ach.title')}
              aria-label={`${t('ach.title')} ${reached}/${ACHIEVEMENTS.length}`}
            >
              <Icon name="trophy" size={16} />
              <span>{`${reached}/${ACHIEVEMENTS.length}`}</span>
            </button>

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

        <nav className="hub-toolbar" aria-label={t('hub.searchPlaceholder')}>
          <div className="hub-toolbar-row">
            <div className="hub-search-wrap">
              <Icon name="search" size={16} className="hub-search-icon" />
              <input
                type="search"
                className="hub-search-input"
                placeholder={t('hub.searchPlaceholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t('hub.searchPlaceholder')}
              />
              {query && (
                <button
                  type="button"
                  className="hub-search-clear"
                  onClick={() => setQuery('')}
                  aria-label={t('hub.searchClear')}
                >
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="hub-tool-btn"
              onClick={toggleViewMode}
              title={viewMode === 'compact' ? t('hub.view.detailed') : t('hub.view.compact')}
              aria-label={viewMode === 'compact' ? t('hub.view.detailed') : t('hub.view.compact')}
            >
              <Icon name={viewMode === 'compact' ? 'list' : 'grid'} size={17} />
            </button>

            <button
              type="button"
              className="hub-tool-btn hub-random-btn"
              onClick={launchRandom}
              title={t('hub.randomTitle')}
            >
              <Icon name="shuffle" size={16} />
              <span>{t('hub.random')}</span>
            </button>
          </div>

          <div className="hub-filter-bar" role="tablist" aria-label={t('hub.filter.all')}>
            {filterChips.map((chip) => {
              const active = activeFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`hub-filter-pill${active ? ' is-active' : ''}`}
                  onClick={() => setActiveFilter(chip.id)}
                >
                  {chip.star && <Icon name="starFilled" size={12} />}
                  <span>{chip.label}</span>
                  <span className="hub-filter-count">{chip.count}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {showShelves && saves.length > 0 && (
          <section className="hub-shelf-section" aria-label={t('ui.continue')}>
            <h2 className="hub-section-title">{t('ui.continue')}</h2>
            <div className="hub-recent-strip">
              {saves.map((save) => {
                const game = GAME_BY_ID.get(save.id)!;
                const gameName = tOptional(`game.${game.id}.name`) ?? game.name;
                return (
                  <div
                    key={`${save.id}${save.date ?? ''}`}
                    className="hub-recent-chip hub-save-chip"
                    style={{ '--card-accent': game.accent } as CSSProperties}
                  >
                    <a href={save.date ? dailyHref(game, save.date) : getHref(game)}>
                      <img src={game.icon} alt="" width={32} height={32} className="hub-recent-icon" />
                      <div className="hub-recent-meta">
                        <span className="hub-recent-name">{gameName}</span>
                        {save.date && (
                          <span className="hub-recent-stat">
                            {t('ui.daily')} · {dateOf(save.date).toLocaleDateString(lang, { day: 'numeric', month: 'short' })}
                          </span>
                        )}
                      </div>
                    </a>
                    <button
                      type="button"
                      aria-label={`${t('hub.discard')}: ${gameName}`}
                      title={t('hub.discard')}
                      onClick={() => {
                        dropSave(save.id, save.date);
                        setSaves(knownSaves());
                      }}
                    >
                      <Icon name="close" size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {showShelves && (
          <section className="hub-daily-section" aria-label={t('daily.hubTitle')}>
            <div className="hub-daily-head">
              <div className="hub-daily-title-wrap">
                <Icon name="calendar" size={14} />
                <h2 className="hub-section-title" style={{ margin: 0 }}>{t('daily.hubTitle')}</h2>
                <span className="hub-daily-progress">
                  {dailyStreak.todayCount}/{dailyGames.length}
                </span>
              </div>
              <div className="hub-daily-side">
                {dailyStreak.current > 0 && (
                  <span className="hub-daily-streak">
                    <Icon name="flame" size={13} />
                    {t('daily.streakBadge', { count: dailyStreak.current })}
                  </span>
                )}
                <button type="button" className="hub-past-btn" onClick={() => setCalendarOpen(true)}>
                  {t('daily.past')}
                </button>
              </div>
            </div>
            <div className="hub-daily-strip">
              {dailyGames.map(({ id, game }) => {
                const gameName = tOptional(`game.${game.id}.name`) ?? game.name;
                const done = isDailyCompleted(id, todayKey, dailyStore);
                return (
                  <a
                    key={game.id}
                    href={dailyHref(game, todayKey)}
                    className={`hub-daily-chip${done ? ' is-done' : ''}`}
                    style={{ '--card-accent': game.accent } as CSSProperties}
                  >
                    <img src={game.icon} alt="" width={30} height={30} className="hub-recent-icon" />
                    <div className="hub-recent-meta">
                      <span className="hub-recent-name">{gameName}</span>
                      <span className="hub-daily-status">
                        {done ? (
                          <>
                            <Icon name="check" size={11} />
                            {t('daily.done')}
                          </>
                        ) : (
                          t(saves.some((s) => s.id === id && s.date === todayKey) ? 'ui.continue' : 'daily.play')
                        )}
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {showShelves && recentGames.length > 0 && (
          <section className="hub-shelf-section" aria-label={t('hub.recent')}>
            <h2 className="hub-section-title">{t('hub.recent')}</h2>
            <div className="hub-recent-strip">
              {recentGames.map((game) => {
                const gameName = tOptional(`game.${game.id}.name`) ?? game.name;
                const statText = formatStatBadge(game, stats[game.id]);
                return (
                  <a
                    key={game.id}
                    href={getHref(game)}
                    className="hub-recent-chip"
                    style={{ '--card-accent': game.accent } as CSSProperties}
                  >
                    <img src={game.icon} alt="" width={32} height={32} className="hub-recent-icon" />
                    <div className="hub-recent-meta">
                      <span className="hub-recent-name">{gameName}</span>
                      {statText && <span className="hub-recent-stat">{statText}</span>}
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {showShelves && favoriteGames.length > 0 && (
          <section aria-label={t('hub.filter.favorites')}>
            <h2 className="hub-section-title">{t('hub.filter.favorites')}</h2>
            <div className={`hub-grid${viewMode === 'compact' ? ' hub-grid--compact' : ''}`}>
              {favoriteGames.map(renderCard)}
            </div>
          </section>
        )}

        {filteredGames.length === 0 ? (
          <div className="hub-empty">
            <p>{activeFilter === 'favorites' && !normalizedQuery ? t('hub.emptyFavorites') : t('hub.empty')}</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setActiveFilter('all');
                setQuery('');
              }}
            >
              {t('hub.resetFilters')}
            </button>
          </div>
        ) : isFlatList ? (
          <section aria-label={activeFilter === 'favorites' ? t('hub.filter.favorites') : activeFilter === 'new' ? t('hub.new') : t('hub.filter.all')}>
            <div className={`hub-grid${viewMode === 'compact' ? ' hub-grid--compact' : ''}`}>
              {filteredGames.map(renderCard)}
            </div>
          </section>
        ) : (
          GROUPS.filter((group) => activeFilter === 'all' || activeFilter === group.id).map((group) => {
            const games = filteredGames.filter((g) => g.group === group.id);
            if (games.length === 0) return null;
            const groupTitle = t(group.titleKey);
            return (
              <section key={group.id} aria-label={groupTitle}>
                <h2 className="hub-section-title">{groupTitle}</h2>
                <div className={`hub-grid${viewMode === 'compact' ? ' hub-grid--compact' : ''}`}>
                  {games.map(renderCard)}
                </div>
              </section>
            );
          })
        )}

        <footer className="hub-footer">{t('hub.footer')}</footer>
      </div>

      <Modal open={calendarOpen} title={t('daily.past')} onClose={() => setCalendarOpen(false)}>
        <DailyCalendar store={dailyStore} games={GAME_BY_ID} href={dailyHref} />
      </Modal>
      <Modal open={achOpen} title={`${t('ach.title')} · ${reached}/${ACHIEVEMENTS.length}`} onClose={() => setAchOpen(false)}>
        <AchievementList stats={stats} daily={dailyStore} unlocked={unlocked} />
      </Modal>

      <Modal open={statsOpen} title={t('stats.modalTitle')} onClose={() => setStatsOpen(false)}>
        <div className="stats-modal-body">
          <div className="stats-kpi-grid">
            <div className="stats-kpi">
              <span className="stats-kpi-val">{totalPlayed.toLocaleString()}</span>
              <span className="stats-kpi-lbl">{t('stats.played')}</span>
            </div>
            <div className="stats-kpi">
              <span className="stats-kpi-val">{totalWins.toLocaleString()}</span>
              <span className="stats-kpi-lbl">{t('stats.wins')}</span>
            </div>
            <div className="stats-kpi">
              <span className="stats-kpi-val">{winRate}%</span>
              <span className="stats-kpi-lbl">{t('stats.winRate')}</span>
            </div>
            <div className="stats-kpi">
              <span className="stats-kpi-val">{bestStreak}</span>
              <span className="stats-kpi-lbl">{t('stats.bestStreak')}</span>
            </div>
            <div className="stats-kpi">
              <span className="stats-kpi-val">{dailyStreak.current}</span>
              <span className="stats-kpi-lbl">{t('stats.dailyStreak')}</span>
            </div>
            <div className="stats-kpi">
              <span className="stats-kpi-val">{gamesTried}/{HUB_GAMES.length}</span>
              <span className="stats-kpi-lbl">{t('stats.gamesTried')}</span>
            </div>
          </div>

          <div className="stats-section">
            <div className="settings-section-title">{t('stats.perGame')}</div>
            {statsRows.length === 0 ? (
              <p className="stats-empty">{t('stats.empty')}</p>
            ) : (
              <div className="stats-list">
                {statsRows.map(({ game, stat }) => {
                  const name = tOptional(`game.${game.id}.name`) ?? game.name;
                  const rate = stat.played > 0 ? Math.round((stat.wins / stat.played) * 100) : 0;
                  const bestText =
                    stat.bestTimeSec !== undefined
                      ? formatTime(stat.bestTimeSec)
                      : stat.bestScore !== undefined && stat.bestScore > 0
                        ? stat.bestScore.toLocaleString()
                        : '—';
                  return (
                    <div key={game.id} className="stats-row">
                      <div className="stats-row-game">
                        <img src={game.icon} alt="" width={22} height={22} className="stats-row-icon" />
                        <span>{name}</span>
                      </div>
                      <div className="stats-row-nums">
                        <span>{stat.wins}/{stat.played} ({rate}%)</span>
                        <span className="stats-row-best">{bestText}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="stats-section">
            <div className="settings-section-title">{t('stats.backupTitle')}</div>
            <p className="stats-backup-desc">{t('stats.backupDesc')}</p>
            <div className="stats-backup-actions">
              <button type="button" className="btn-secondary" onClick={handleExport}>
                <Icon name="download" size={14} /> {t('stats.export')}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                <Icon name="upload" size={14} /> {t('stats.import')}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                style={{ display: 'none' }}
                onChange={handleImportFile}
              />
              {!confirmReset ? (
                <button
                  type="button"
                  className="btn-secondary stats-reset-btn"
                  onClick={() => setConfirmReset(true)}
                >
                  <Icon name="trash" size={14} /> {t('stats.reset')}
                </button>
              ) : (
                <div className="stats-reset-confirm">
                  <button type="button" className="btn-secondary stats-reset-btn" onClick={handleResetStats}>
                    {t('stats.confirmReset')}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setConfirmReset(false)}>
                    {t('ui.cancel')}
                  </button>
                </div>
              )}
            </div>
            {backupMsg && (
              <p className={`stats-feedback ${backupMsg.kind === 'err' ? 'is-err' : 'is-ok'}`}>
                {backupMsg.text}
              </p>
            )}
          </div>
        </div>
      </Modal>
    </main>
  );
}
