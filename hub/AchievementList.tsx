import { ACHIEVEMENTS, loadProgress } from '../shared/achievements';
import type { DailyStore } from '../shared/daily';
import { Icon } from '../shared/Icon';
import { t, useLanguage } from '../shared/i18n';
import type { StatsStore } from '../shared/stats';

/** All achievements with their progress, reached ones first. */
export function AchievementList({ stats, daily, unlocked }: { stats: StatsStore; daily: DailyStore; unlocked: Record<string, number> }) {
  const lang = useLanguage();
  const progress = loadProgress(stats, daily);
  const sorted = [...ACHIEVEMENTS].sort((a, b) => Number(Boolean(unlocked[b.id])) - Number(Boolean(unlocked[a.id])));
  return (
    <ul className="ach-list">
      {sorted.map((a) => {
        const at = unlocked[a.id];
        const have = Math.min(a.n, a.value(progress));
        return (
          <li key={a.id} className={at ? 'is-done' : ''}>
            <Icon name={at ? 'trophy' : 'star'} size={18} />
            <div>
              <span>{t(a.text, { n: a.n })}</span>
              {at ? (
                <small>{new Date(at).toLocaleDateString(lang, { dateStyle: 'medium' })}</small>
              ) : (
                <div className="ach-bar" role="progressbar" aria-valuenow={have} aria-valuemax={a.n}>
                  <span style={{ width: `${(have / a.n) * 100}%` }} />
                </div>
              )}
            </div>
            {!at && <small>{`${have}/${a.n}`}</small>}
          </li>
        );
      })}
    </ul>
  );
}
