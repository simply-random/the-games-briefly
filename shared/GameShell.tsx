import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from './Icon';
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
  const [globalPrefs, updateGlobalPrefs] = useGlobalPrefs();
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [helpOpen, setHelpOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    registerOfflineSW();
  }, []);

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
            <a href={hubHref} className="icon-btn" title="All Games" aria-label="All Games">
              <Icon name="grid" size={17} />
            </a>
          )}
          <div className="game-title-wrap">
            {iconUrl && <img src={iconUrl} alt="" className="game-title-icon" width={28} height={28} />}
            <h1 className="game-title">{title}</h1>
          </div>
        </div>

        <div className="game-topbar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleSound}
            title={soundOn ? 'Mute sound' : 'Enable sound'}
            aria-label={soundOn ? 'Mute sound' : 'Enable sound'}
          >
            <Icon name={soundOn ? 'volume' : 'mute'} size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSettingsOpen(true)}
            title="Settings"
            aria-label="Settings"
          >
            <Icon name="settings" size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setHelpOpen(true)}
            title="How to play"
            aria-label="How to play"
          >
            <Icon name="help" size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onRestart}
            title="New game"
            aria-label="New game"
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
                <span className="hud-pill-label">{p.label}</span>
                <span className="hud-pill-value">{p.value}</span>
              </div>
            ))}
          </div>
          {controls && <div>{controls}</div>}
        </div>
      )}

      <main className="game-stage">{children}</main>

      <Modal open={helpOpen} title={`How to Play ${title}`} onClose={() => setHelpOpen(false)}>
        {helpContent}
      </Modal>

      <Modal open={settingsOpen} title={`${title} Settings`} onClose={() => setSettingsOpen(false)}>
        <div className="settings-stack">
          {settingsContent && (
            <div className="settings-section">
              <div className="settings-section-title">Game Options</div>
              {settingsContent}
            </div>
          )}

          <div className="settings-section">
            <div className="settings-section-title">Appearance &amp; Feedback</div>
            <div className="setting-row">
              <span>Theme</span>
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

            <label className="setting-row setting-toggle">
              <span>Sound effects</span>
              <input
                type="checkbox"
                checked={soundOn}
                onChange={toggleSound}
              />
            </label>

            <label className="setting-row setting-toggle">
              <span>Haptic vibration (mobile)</span>
              <input
                type="checkbox"
                checked={globalPrefs.haptics}
                onChange={(e) => updateGlobalPrefs({ haptics: e.target.checked })}
              />
            </label>

            <label className="setting-row setting-toggle">
              <span>High-contrast colors</span>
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
