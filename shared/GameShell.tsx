import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from './Icon';
import {
  LANGUAGES,
  isLanguageSetting,
  t,
  translateHelp,
  translatePillLabel,
  translateTitle,
  useLanguageSetting,
} from './i18n';
import { Modal } from './Modal';
import { useGlobalPrefs } from './prefs';
import { registerOfflineSW } from './pwa';
import { isSoundEnabled, setSoundEnabled } from './sound';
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
  helpContent: ReactNode;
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
  helpContent,
  settingsContent,
  onRestart,
  children,
}: GameShellProps) {
  const [theme, setTheme] = useTheme();
  const [langSetting, setLangSetting] = useLanguageSetting();
  const [globalPrefs, updateGlobalPrefs] = useGlobalPrefs();
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [helpOpen, setHelpOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const displayTitle = translateTitle(title);
  const localizedHelp = translateHelp(title);

  useEffect(() => {
    registerOfflineSW();
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${displayTitle} — ${t('app.title')}`;
    }
  }, [displayTitle, langSetting]);

  const isSubpath = import.meta.env.BASE_URL !== '/';
  const hubHref = isSubpath ? '../' : import.meta.env.DEV ? 'http://localhost:5190/' : null;

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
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
      </Modal>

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

            <label className="setting-row setting-toggle">
              <span>{t('shell.soundEffects')}</span>
              <input
                type="checkbox"
                checked={soundOn}
                onChange={toggleSound}
              />
            </label>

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
