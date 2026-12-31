import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { AchievementToast } from './AchievementToast';
import { Icon } from './Icon';
import {
  LANGUAGES,
  isLanguageSetting,
  t,
  titleToId,
  translateHelp,
  translatePillLabel,
  translateTitle,
  useLanguageSetting,
} from './i18n';
import { Modal } from './Modal';
import { useGlobalPrefs } from './prefs';
import { registerOfflineSW } from './pwa';
import { recordOpened } from './recent';
import {
  getSoundVolume,
  setSoundVolume,
  sfx,
  type SoundVolume,
} from './sound';
import { markTutorialSeen, offersTutorial, Tutorial, type TutorialSpec } from './tutorial';
import { useTheme, type ThemeSetting } from './theme';

export interface HudPill {
  label: string;
  value: string | number;
}

interface GameShellProps {
  title: string;
  accent: string;
  iconUrl?: string;
  pills?: HudPill[];
  controls?: ReactNode;
  dailyBadge?: { date: string; completed?: boolean };
  helpContent: ReactNode;
  tutorial?: TutorialSpec;
  settingsContent?: ReactNode;
  onRestart: () => void;
  children: ReactNode;
}

export function GameShell({
  title,
  accent,
  iconUrl,
  pills = [],
  controls,
  dailyBadge,
  helpContent,
  tutorial,
  settingsContent,
  onRestart,
  children,
}: GameShellProps) {
  const [theme, setTheme] = useTheme();
  const [langSetting, setLangSetting] = useLanguageSetting();
  const [globalPrefs, updateGlobalPrefs] = useGlobalPrefs();
  const [soundVolume, setSoundVolumeState] = useState<SoundVolume>(() => getSoundVolume());
  const soundOn = soundVolume !== 'off';
  const [helpOpen, setHelpOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const gameId = titleToId(title);
  const [offer, setOffer] = useState(() => Boolean(tutorial && gameId && offersTutorial(gameId)));
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const closeOffer = () => {
    if (gameId) markTutorialSeen(gameId);
    setOffer(false);
  };
  const openTutorial = () => {
    closeOffer();
    setHelpOpen(false);
    setTutorialOpen(true);
  };

  const displayTitle = translateTitle(title);
  const localizedHelp = translateHelp(title);

  useEffect(() => {
    registerOfflineSW('game');
    if (gameId) recordOpened(gameId);
  }, [gameId]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${displayTitle} — ${t('app.title')}`;
    }
  }, [displayTitle, langSetting]);

  const besideHub = import.meta.env.VITE_IN_SUITE || import.meta.env.BASE_URL !== '/';
  const hubHref = besideHub ? '../' : import.meta.env.DEV ? 'http://localhost:5190/' : null;

  const changeSoundVolume = (next: SoundVolume) => {
    setSoundVolumeState(next);
    setSoundVolume(next);
    if (next !== 'off') {
      sfx.tap();
    }
  };

  const toggleSound = () => {
    changeSoundVolume(soundOn ? 'off' : 'normal');
  };

  return (
    <div className="game-shell" style={{ '--game-accent': accent } as CSSProperties}>
      <header className="game-topbar">
        <div className="game-topbar-left">
          {hubHref && (
            <a href={hubHref} className="icon-btn" title={t('shell.allGames')} aria-label={t('shell.allGames')}>
              <Icon name="grid" size={17} />
            </a>
          )}
          <div className="game-title-wrap">
            {iconUrl && <img src={iconUrl} alt="" className="game-title-icon" width={28} height={28} />}
            <h1 className="game-title">{displayTitle}</h1>
          </div>
        </div>

        <div className="game-topbar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleSound}
            title={soundOn ? t('shell.mute') : t('shell.unmute')}
            aria-label={soundOn ? t('shell.mute') : t('shell.unmute')}
          >
            <Icon name={soundOn ? 'volume' : 'mute'} size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSettingsOpen(true)}
            title={t('shell.settings')}
            aria-label={t('shell.settings')}
          >
            <Icon name="settings" size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setHelpOpen(true)}
            title={t('shell.howToPlay')}
            aria-label={t('shell.howToPlay')}
          >
            <Icon name="help" size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onRestart}
            title={t('shell.newGame')}
            aria-label={t('shell.newGame')}
          >
            <Icon name="restart" size={17} />
          </button>
        </div>
      </header>

      {dailyBadge && (
        <div className={`daily-banner${dailyBadge.completed ? ' is-done' : ''}`}>
          <Icon name={dailyBadge.completed ? 'check' : 'calendar'} size={14} />
          <span>
            {dailyBadge.completed
              ? t('daily.completedBanner', { date: dailyBadge.date })
              : t('daily.activeBanner', { date: dailyBadge.date })}
          </span>
        </div>
      )}

      {(pills.length > 0 || controls) && (
        <div className="game-hud">
          <div className="hud-pills">
            {pills.map((p) => (
              <div key={p.label} className="hud-pill">
                <span className="hud-pill-label">{translatePillLabel(p.label)}</span>
                <span className="hud-pill-value">{p.value}</span>
              </div>
            ))}
          </div>
          {controls && <div>{controls}</div>}
        </div>
      )}

      {offer && (
        <div className="tut-offer">
          <span>{t('tut.offer')}</span>
          <div>
            <button type="button" className="btn-secondary" onClick={closeOffer}>
              {t('tut.skip')}
            </button>
            <button type="button" className="btn-primary" onClick={openTutorial}>
              {t('tut.start')}
            </button>
          </div>
        </div>
      )}

      <main className="game-stage">{children}</main>

      <Modal open={helpOpen} title={t('shell.helpTitle', { title: displayTitle })} onClose={() => setHelpOpen(false)}>
        {localizedHelp ? (
          <ul>
            {localizedHelp.split('\n').map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        ) : (
          helpContent
        )}
        {tutorial && (
          <button type="button" className="btn-secondary" onClick={openTutorial}>
            {t('tut.start')}
          </button>
        )}
      </Modal>

      {tutorial && (
        <Modal open={tutorialOpen} title={t('tut.title')} onClose={() => setTutorialOpen(false)} bare>
          {tutorialOpen && <Tutorial spec={tutorial} onDone={() => setTutorialOpen(false)} />}
        </Modal>
      )}
      <AchievementToast />

      <Modal open={settingsOpen} title={t('shell.settingsTitle', { title: displayTitle })} onClose={() => setSettingsOpen(false)}>
        <div className="settings-stack">
          {settingsContent && (
            <div className="settings-section">
              <div className="settings-section-title">{t('shell.gameOptions')}</div>
              {settingsContent}
            </div>
          )}

          <div className="settings-section">
            <div className="settings-section-title">{t('shell.appearanceFeedback')}</div>
            <div className="setting-row">
              <span>{t('theme')}</span>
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

            <div className="setting-row">
              <label htmlFor="game-lang-select">{t('language')}</label>
              <select
                id="game-lang-select"
                className="lang-select"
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
            </div>

            <div className="setting-row">
              <span>{t('shell.soundEffects')}</span>
              <div className="seg-group" role="group" aria-label={t('shell.soundEffects')}>
                {(
                  [
                    { value: 'off', label: t('shell.soundOff') },
                    { value: 'soft', label: t('shell.soundSoft') },
                    { value: 'normal', label: t('shell.soundNormal') },
                  ] as Array<{ value: SoundVolume; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className="seg-btn"
                    aria-pressed={soundVolume === opt.value}
                    onClick={() => changeSoundVolume(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="setting-row setting-toggle">
              <span>{t('shell.haptics')}</span>
              <input
                type="checkbox"
                checked={globalPrefs.haptics}
                onChange={(e) => updateGlobalPrefs({ haptics: e.target.checked })}
              />
            </label>

            <label className="setting-row setting-toggle">
              <span>{t('shell.highContrast')}</span>
              <input
                type="checkbox"
                checked={globalPrefs.highContrast}
                onChange={(e) => updateGlobalPrefs({ highContrast: e.target.checked })}
              />
            </label>
          </div>
        </div>
      </Modal>
    </div>
  );
}
