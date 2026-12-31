import { useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useLanguage, useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, useClock, usePrefs, useResult, winsPill } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { formatTime } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import { generateLetters, touching, tracePath } from './engine';

export function AppLetterGrid() {
  const t = useT();
  const lang = useLanguage();
  const [prefs, setPrefs] = usePrefs('lettergrid', { size: 4 });
  const saved = useSaved('lettergrid', undefined, lang);
  const [p, setP] = useState(() => saved.get('p', () => generateLetters(lang, prefs.size)));
  const [found, setFound] = useState<string[]>(() => saved.get<string[]>('found', () => []));
  const [path, setPath] = useState<number[]>([]);
  const [hint, setHint] = useState<number[]>([]);
  const dragging = useRef(false);
  const grid = useRef<HTMLDivElement>(null);
  const done = found.length === p.words.length;
  const sec = useClock(!done, p, saved.get('sec', () => 0));
  useResult('lettergrid', done, () => ({ won: true, timeSec: sec, score: Math.max(100, p.words.join('').length * 20 - sec) }));

  const restart = (size = prefs.size) => {
    setP(generateLetters(lang, size));
    setFound([]);
    setPath([]);
    setHint([]);
  };
  const known = useRef(lang);
  useEffect(() => {
    if (known.current === lang) return;
    known.current = lang;
    restart();
  });
  /** Adds a cell; a word is accepted as soon as it is complete. */
  const extend = (i: number, start: boolean) => {
    const k = path.indexOf(i);
    let next: number[];
    if (k >= 0) next = start ? path.slice(0, k) : path.slice(0, k + 1);
    else if (!path.length || touching(p.n, path[path.length - 1], i)) next = [...path, i];
    else if (start) next = [i];
    else return;
    if (next.length === path.length && k >= 0) return;
    const text = next.map((c) => p.letters[c]).join('');
    // Longer words may begin with this one, so wait for the finger to lift while dragging.
    if (p.words.includes(text) && !found.includes(text) && !p.words.some((w) => w !== text && w.startsWith(text) && !found.includes(w))) {
      sfx.merge();
      setFound([...found, text]);
      setPath([]);
      setHint([]);
      dragging.current = false;
      return;
    }
    sfx.tick();
    setPath(next);
  };
  const submit = () => {
    const text = path.map((c) => p.letters[c]).join('');
    if (p.words.includes(text) && !found.includes(text)) {
      sfx.merge();
      setFound([...found, text]);
      setHint([]);
    } else if (path.length > 1) sfx.error();
    setPath([]);
  };
  const cellAt = (e: React.PointerEvent): number => {
    const box = grid.current!.getBoundingClientRect();
    const [x, y] = [((e.clientX - box.left) / box.width) * p.n, ((e.clientY - box.top) / box.height) * p.n];
    const [c, r] = [Math.floor(x), Math.floor(y)];
    // Ignore the corners so that diagonal swipes stay on course.
    if (r < 0 || c < 0 || r >= p.n || c >= p.n || Math.hypot(x - c - 0.5, y - r - 0.5) > 0.42) return -1;
    return r * p.n + c;
  };

  useSave('lettergrid', found.length > 0 && !done, { p, found, sec, lang });
  return (
    <GameShell
      title="Letter Grid"
      accent="#0d9488"
      iconUrl="./icon.svg"
      pills={[{ label: 'Time', value: formatTime(sec) }, { label: 'Found', value: `${found.length}/${p.words.length}` }, winsPill('lettergrid')]}
      controls={
        <Row>
          <Btn disabled={path.length < 2} onClick={submit}>
            {t('ui.submit')}
          </Btn>
          <Btn
            disabled={done}
            onClick={() => {
              sfx.tap();
              const word = p.words.find((w) => !found.includes(w));
              if (word) setHint(tracePath(p.n, p.letters, word)!.slice(0, 2));
            }}
          >
            {t('ui.hint')}
          </Btn>
        </Row>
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
            [4, '4×4'],
            [5, '5×5'],
            [6, '6×6'],
          ]}
          onChange={(size) => {
            setPrefs({ size });
            restart(size);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel lg-panel">
        <div className="lg-current">{path.map((i) => p.letters[i]).join('') || '\u00a0'}</div>
        <div
          ref={grid}
          className="lg-grid"
          style={{ gridTemplateColumns: `repeat(${p.n}, 1fr)`, '--n': p.n } as React.CSSProperties}
          onPointerDown={(e) => {
            const i = cellAt(e);
            if (i < 0 || done) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            dragging.current = false;
            extend(i, true);
          }}
          onPointerMove={(e) => {
            if (!e.buttons || !path.length) return;
            const i = cellAt(e);
            if (i < 0 || i === path[path.length - 1]) return;
            dragging.current = true;
            extend(i, false);
          }}
          onPointerUp={() => {
            if (dragging.current) submit();
            dragging.current = false;
          }}
        >
          {p.letters.map((ch, i) => (
            <button
              key={i}
              type="button"
              className={`lg-cell${path.includes(i) ? ' on' : ''}${hint.includes(i) ? ' hint' : ''}`}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                extend(i, true);
              }}
            >
              {ch}
            </button>
          ))}
        </div>
        <ul className="lg-words">
          {p.words.map((w) => (
            <li key={w} className={found.includes(w) ? 'done' : ''}>
              {found.includes(w) ? w : w[0] + ' _'.repeat(w.length - 1)}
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
