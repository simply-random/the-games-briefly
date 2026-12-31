import { useEffect, useState } from 'react';
import { unlockNew, type Achievement } from './achievements';
import { Icon } from './Icon';
import { t } from './i18n';
import { PROGRESS_EVENT } from './stats';

/** Announces achievements reached with the game that just ended. */
export function AchievementToast() {
  const [shown, setShown] = useState<Achievement[]>([]);
  useEffect(() => {
    let wait = 0;
    const check = () => {
      window.clearTimeout(wait);
      // A daily is recorded in two steps; look once both are done.
      wait = window.setTimeout(() => {
        const fresh = unlockNew();
        if (fresh.length) setShown(fresh);
      }, 50);
    };
    window.addEventListener(PROGRESS_EVENT, check);
    return () => {
      window.clearTimeout(wait);
      window.removeEventListener(PROGRESS_EVENT, check);
    };
  }, []);
  useEffect(() => {
    if (!shown.length) return;
    const id = window.setTimeout(() => setShown([]), 6000);
    return () => window.clearTimeout(id);
  }, [shown]);

  return (
    <div className="ach-toast-area" role="status">
      {shown.length > 0 && (
        <div className="ach-toast">
          <Icon name="trophy" size={20} />
          <div>
            <strong>{t('ach.unlocked')}</strong>
            <span>
              {t(shown[0].text, { n: shown[0].n })}
              {shown.length > 1 && ` +${shown.length - 1}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
