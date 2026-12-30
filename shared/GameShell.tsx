import { useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from './Icon';
import { Modal } from './Modal';
import { isSoundEnabled, setSoundEnabled } from './sound';
import { useTheme } from './theme';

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
  onRestart,
  children,
}: GameShellProps) {
  useTheme();
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [helpOpen, setHelpOpen] = useState(false);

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
    </div>
  );
}
