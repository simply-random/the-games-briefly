import { useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useLanguage, useT } from '../../shared/i18n';
import { Btn, Row, Seg, useClock, useKeys, usePrefs, useResult, winsPill } from '../../shared/kit';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import { formatTime } from '../../shared/stats';
import { ALPHABET, clashes, cryptogramSolved, newCryptogram, reveal, write, type Cryptogram } from './engine';

export function AppCryptogram() {
  const t = useT();
  const lang = useLanguage();
  const [prefs, setPrefs] = usePrefs('cryptogram', { level: 1 });
  const saved = useSaved('cryptogram', undefined, lang);
  const [s, setS] = useState(() => saved.get('s', () => newCryptogram(lang, prefs.level)));
  const [at, setAt] = useState(-1);
  const [deal, setDeal] = useState(0);
  const [started, setStarted] = useState(saved.found);
  const won = cryptogramSolved(s);
  const sec = useClock(started && !won, deal, saved.get('sec', () => 0));
  useResult('cryptogram', won, () => ({ won: true, timeSec: sec, score: Math.max(50, 1000 - sec - s.hints * 100) }));

  const restart = (level = prefs.level) => {
    sfx.tap();
    setS(newCryptogram(lang, level, s.saying));
    setDeal(deal + 1);
    setStarted(false);
    setAt(-1);
  };
  const known = useRef(lang);
  useEffect(() => {
    if (known.current === lang) return;
    known.current = lang;
    restart();
  });

  const sel = won ? '' : (s.code[at] ?? '');
  const bad = clashes(s);
  const used = Object.values(s.guess);
  const change = (next: Cryptogram) => {
    setS(next);
    setStarted(true);
  };
  /** Moves to the next square that can be written in; `open` skips those with a letter. */
  const step = (by: 1 | -1, open: boolean, state = s) => {
    const n = state.code.length;
    for (let k = 1; k <= n; k++) {
      const i = (((at < 0 && by < 0 ? 0 : at) + by * k) % n + n) % n;
      const c = state.code[i];
      if (c in state.key && !state.fixed.includes(c) && !(open && state.guess[c])) return setAt(i);
    }
  };
  const put = (letter: string) => {
    if (!sel || s.fixed.includes(sel)) return;
    if (letter) sfx.place();
    else sfx.tap();
    const next = write(s, sel, letter);
    change(next);
    if (letter) step(1, true, next);
  };
  const hint = () => {
    sfx.place();
    change(reveal(s, sel));
  };
  useKeys((key) => {
    if (won) return false;
    const letter = key.toUpperCase();
    if (ALPHABET.includes(letter) && letter.length === 1) put(letter);
    else if (key === 'Backspace' || key === 'Delete') put('');
    else if (key === 'ArrowRight' || key === 'ArrowLeft') step(key === 'ArrowRight' ? 1 : -1, false);
    else return false;
    return true;
  });

  let pos = 0;
  useSave('cryptogram', started && !won, { s, lang, sec });
  return (
    <GameShell
      title="Cryptogram"
      accent="#be185d"
      iconUrl="./icon.svg"
      pills={[{ label: 'Time', value: formatTime(sec) }, { label: 'Hints', value: s.hints }, winsPill('cryptogram')]}
      controls={
        <Row>
          <Btn disabled={won} onClick={hint}>
            {t('ui.hint')}
          </Btn>
          <Btn
            disabled={won || used.length === s.fixed.length}
            onClick={() => {
              sfx.tap();
              change({ ...s, guess: Object.fromEntries(s.fixed.map((c) => [c, s.key[c]])) });
            }}
          >
            {t('ui.reset')}
          </Btn>
        </Row>
      }
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.difficulty')}
          value={prefs.level}
          options={[
            [1, t('ui.easy')],
            [2, t('ui.medium')],
            [3, t('ui.hard')],
          ]}
          onChange={(level) => {
            setPrefs({ level });
            restart(level);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel cg">
        <div className="cg-text">
          {s.code.split(' ').map((word, w) => {
            const start = pos;
            pos += word.length + 1;
            return (
              <span key={w} className="cg-word">
                {[...word].map((c, k) => {
                  const i = start + k;
                  if (!(c in s.key)) return <i key={i}>{c}</i>;
                  const cls = `${c === sel ? ' same' : ''}${i === at && !won ? ' sel' : ''}${s.fixed.includes(c) ? ' fixed' : ''}${bad.has(c) ? ' bad' : ''}`;
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`cg-cell${cls}`}
                      disabled={won}
                      aria-label={`${c}: ${s.guess[c] ?? '–'}`}
                      onClick={() => {
                        sfx.tap();
                        setAt(i);
                      }}
                    >
                      <b>{s.guess[c] ?? '\u00a0'}</b>
                      <small>{c}</small>
                    </button>
                  );
                })}
              </span>
            );
          })}
        </div>
        {won ? (
          <div className="cg-done" role="status">
            <h2>{t('ui.puzzleSolved')}</h2>
            <p>{s.saying}</p>
            <Btn primary onClick={() => restart()}>
              {t('ui.newGame')}
            </Btn>
          </div>
        ) : (
          <div className="cg-keys">
            {[...ALPHABET].map((l) => (
              <button key={l} type="button" className={used.includes(l) ? 'used' : ''} disabled={!sel || s.fixed.includes(sel)} onClick={() => put(l)}>
                {l}
              </button>
            ))}
            <button type="button" disabled={!sel || s.fixed.includes(sel)} aria-label={t('ui.clear')} onClick={() => put('')}>
              ⌫
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
