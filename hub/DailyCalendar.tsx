import { useState, type CSSProperties } from 'react';
import { DAILY_GAME_IDS, FIRST_DAILY, dateOf, getTodayKey, isDailyCompleted, type DailyStore } from '../shared/daily';
import { Icon } from '../shared/Icon';
import { t, tOptional, useLanguage } from '../shared/i18n';
import type { GameEntry } from './games';

const SUNDAY_FIRST = ['en', 'pt', 'ja', 'ko'];
const monthOf = (key: string) => key.slice(0, 7);
const shift = (month: string, by: number) => {
  const [y, m] = month.split('-').map(Number);
  return monthOf(getTodayKey(new Date(y, m - 1 + by, 1)));
};

/** Month view of all Daily Challenges; picking a day lists its puzzles. */
export function DailyCalendar({
  store,
  games,
  href,
}: {
  store: DailyStore;
  games: ReadonlyMap<string, GameEntry>;
  href: (game: GameEntry, date: string) => string;
}) {
  const lang = useLanguage();
  const today = getTodayKey();
  const [month, setMonth] = useState(monthOf(today));
  const [day, setDay] = useState(today);
  const start = dateOf(`${month}-01`);
  const length = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const offset = SUNDAY_FIRST.includes(lang) ? 0 : 1;
  const blanks = (start.getDay() - offset + 7) % 7;
  // 2023-01-01 was a Sunday.
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Date(2023, 0, 1 + i + offset).toLocaleDateString(lang, { weekday: 'narrow' }),
  );
  const doneOn = (key: string) => DAILY_GAME_IDS.filter((id) => isDailyCompleted(id, key, store)).length;
  const long = (key: string) => dateOf(key).toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" className="icon-btn" disabled={month <= monthOf(FIRST_DAILY)} onClick={() => setMonth(shift(month, -1))} aria-label={t('daily.prevMonth')}>
          <Icon name="chevron" size={16} className="cal-prev" />
        </button>
        <strong>{start.toLocaleDateString(lang, { month: 'long', year: 'numeric' })}</strong>
        <button type="button" className="icon-btn" disabled={month >= monthOf(today)} onClick={() => setMonth(shift(month, 1))} aria-label={t('daily.nextMonth')}>
          <Icon name="chevron" size={16} />
        </button>
      </div>
      <div className="cal-grid">
        {weekdays.map((w, i) => (
          <span key={`w${i}`} className="cal-weekday" aria-hidden>
            {w}
          </span>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={`b${i}`} />
        ))}
        {Array.from({ length }, (_, i) => {
          const key = `${month}-${String(i + 1).padStart(2, '0')}`;
          const done = doneOn(key);
          return (
            <button
              key={key}
              type="button"
              className={`cal-day${done === DAILY_GAME_IDS.length ? ' full' : done ? ' some' : ''}${key === today ? ' today' : ''}`}
              disabled={key > today || key < FIRST_DAILY}
              aria-pressed={key === day}
              aria-label={`${long(key)}: ${done}/${DAILY_GAME_IDS.length}`}
              onClick={() => setDay(key)}
            >
              {i + 1}
              <small>{done > 0 ? `${done}/${DAILY_GAME_IDS.length}` : '\u00a0'}</small>
            </button>
          );
        })}
      </div>
      <strong className="cal-picked">{long(day)}</strong>
      <div className="cal-games">
        {DAILY_GAME_IDS.map((id) => {
          const game = games.get(id)!;
          const done = isDailyCompleted(id, day, store);
          return (
            <a key={id} href={href(game, day)} className={`cal-game${done ? ' is-done' : ''}`} style={{ '--card-accent': game.accent } as CSSProperties}>
              <img src={game.icon} alt="" width={26} height={26} />
              <span>{tOptional(`game.${id}.name`) ?? game.name}</span>
              {done && <Icon name="check" size={14} aria-label={t('daily.done')} />}
            </a>
          );
        })}
      </div>
      <p className="cal-note">{t('daily.pastNote')}</p>
    </div>
  );
}
