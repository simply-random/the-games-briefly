import { useEffect, useMemo, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useLanguage, useT } from '../../shared/i18n';
import { Banner, Btn, Seg, dailyRng, useClock, useDaily, usePrefs, useResult, winsPill } from '../../shared/kit';
import { getDailyDate, isDailyUrl } from '../../shared/daily';
import { sfx } from '../../shared/sound';
import { formatTime } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import { generateSearch, lineBetween, matchLine } from './engine';

const DAILY_SIZE = 10;

export function AppWordSearch() {
  const t = useT();
  const lang = useLanguage();
  const [prefs, setPrefs] = usePrefs('wordsearch', { size: 8 });
  const deal = (size: number, daily: boolean) =>
    daily ? generateSearch(lang, DAILY_SIZE, dailyRng('wordsearch', lang)) : generateSearch(lang, size);
  const saved = useSaved('wordsearch', isDailyUrl() ? getDailyDate() : undefined, lang);
  const [p, setP] = useState(() => saved.get('p', () => deal(prefs.size, isDailyUrl())));
  /** Found words with the cells that were actually marked. */
  const [found, setFound] = useState<ReadonlyMap<number, number[]>>(() => new Map(saved.get<[number, number[]][]>('found', () => [])));
  const [from, setFrom] = useState(-1);
  const [to, setTo] = useState(-1);
  const [hint, setHint] = useState(-1);
  const grid = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const done = found.size === p.words.length;
  const daily = useDaily('wordsearch', done);
  const sec = useClock(!done, p, saved.get('sec', () => 0));
  useResult('wordsearch', done, () => ({ won: true, timeSec: sec, score: Math.max(100, p.words.length * 100 - sec) }));

  /** Repeats an unfinished Daily Challenge unless a size is picked; otherwise deals a new puzzle. */
  const restart = (size?: number) => {
    const keep = daily.on && !done && size === undefined;
    if (!keep) daily.leave();
    setP(deal(size ?? prefs.size, keep));
    setFound(new Map());
    setFrom(-1);
    setTo(-1);
    setHint(-1);
  };
  const known = useRef(lang);
  useEffect(() => {
    if (known.current === lang) return;
    known.current = lang;
    restart();
  });

  const finish = (a: number, b: number) => {
    const line = lineBetween(p.n, a, b);
    const k = line ? matchLine(p, line) : -1;
    if (k >= 0 && !found.has(k)) {
      sfx.merge();
      setFound(new Map(found).set(k, line!));
      setHint(-1);
    } else sfx.error();
    setFrom(-1);
    setTo(-1);
  };
  const cellAt = (e: React.PointerEvent): number => {
    const box = grid.current!.getBoundingClientRect();
    const c = Math.floor(((e.clientX - box.left) / box.width) * p.n);
    const r = Math.floor(((e.clientY - box.top) / box.height) * p.n);
    return r >= 0 && c >= 0 && r < p.n && c < p.n ? r * p.n + c : -1;
  };
  const marked = new Set([...found.values()].flat());
  const line = from >= 0 && to >= 0 ? (lineBetween(p.n, from, to) ?? [from]) : from >= 0 ? [from] : [];

  const foundList = useMemo(() => [...found], [found]);
  useSave('wordsearch', found.size > 0 && !done, { p, found: foundList, sec, lang }, daily.on ? getDailyDate() : undefined);
  return (
    <GameShell
      title="Word Search"
      accent="#0ea5e9"
      iconUrl="./icon.svg"
      dailyBadge={daily.badge}
      pills={[{ label: 'Time', value: formatTime(sec) }, { label: 'Found', value: `${found.size}/${p.words.length}` }, winsPill('wordsearch')]}
      controls={
        <Btn
          disabled={done}
          onClick={() => {
            sfx.tap();
            setHint(p.words[p.words.findIndex((_, i) => !found.has(i))].cells[0]);
          }}
        >
          {t('ui.hint')}
        </Btn>
      }
      onRestart={() => {
        sfx.tap();
        restart();
      }}
      settingsContent={
        <Seg
          label={t('ui.gridSize')}
          value={prefs.size}
          options={[
            [8, '8×8'],
            [10, '10×10'],
            [12, '12×12'],
          ]}
          onChange={(size) => {
            setPrefs({ size });
            restart(size);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel ws-panel">
        <div
          ref={grid}
          className="ws-grid"
          style={{ gridTemplateColumns: `repeat(${p.n}, 1fr)`, '--n': p.n } as React.CSSProperties}
          onPointerDown={(e) => {
            const i = cellAt(e);
            if (i < 0 || done) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            dragged.current = false;
            // A second tap ends a line that was started with a first tap.
            if (from >= 0 && from !== i) finish(from, i);
            else {
              sfx.tap();
              setFrom(i);
              setTo(i);
            }
          }}
          onPointerMove={(e) => {
            if (from < 0 || !e.buttons) return;
            const i = cellAt(e);
            if (i >= 0 && i !== to) {
              dragged.current = true;
              setTo(i);
            }
          }}
          onPointerUp={() => {
            if (from >= 0 && dragged.current && to !== from) finish(from, to);
          }}
        >
          {p.letters.map((ch, i) => (
            <button
              key={i}
              type="button"
              className={`ws-cell${marked.has(i) ? ' found' : ''}${line.includes(i) ? ' on' : ''}${hint === i ? ' hint' : ''}`}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                if (from >= 0 && from !== i) finish(from, i);
                else setFrom(from === i ? -1 : i);
              }}
            >
              {ch}
            </button>
          ))}
        </div>
        <ul className="ws-words">
          {p.words.map(({ word }, k) => (
            <li key={word} className={found.has(k) ? 'done' : ''}>
              {word}
            </li>
          ))}
        </ul>
        {done && (
          <Banner title={t('ui.puzzleSolved')} sub={t('ui.solvedIn', { time: formatTime(sec) })}>
            <Btn primary onClick={() => restart()}>
              {t('ui.newGame')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
