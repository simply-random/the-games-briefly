import { useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useLanguage, useT } from '../../shared/i18n';
import { Btn, Status, useKeys, useResult, winsPill } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { loadGameStat } from '../../shared/stats';
import { keyboardFor } from '../../shared/words';
import { useSave, useSaved } from '../../shared/save';
import { guess, hangmanLost, hangmanWon, LIVES, newHangman, wrongGuesses } from './engine';

/** The balloon loses one string per mistake and drifts away with the last one. */
function Balloon({ wrong }: { wrong: number }) {
  const strings = LIVES - wrong;
  return (
    <svg viewBox="0 0 120 120" className="hm-art" role="img" aria-label={`${strings}/${LIVES}`}>
      <g className={strings ? '' : 'hm-gone'}>
        <path d="M60 6c24 0 34 18 34 34c0 18 -16 32 -34 42c-18 -10 -34 -24 -34 -42c0 -16 10 -34 34 -34Z" fill="#f43f5e" />
        <path d="M44 18c-7 6 -9 14 -8 22" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.6" />
      </g>
      {Array.from({ length: strings }, (_, i) => (
        <path key={i} d={`M60 82L${24 + i * 12} 110`} className="hm-string" />
      ))}
      <rect x="16" y="110" width="88" height="6" rx="3" fill="#64748b" />
    </svg>
  );
}

export function AppHangman() {
  const t = useT();
  const lang = useLanguage();
  const saved = useSaved('hangman', undefined, lang);
  const [s, setS] = useState(() => saved.get('s', () => newHangman(lang)));
  const won = hangmanWon(s);
  const lost = hangmanLost(s);
  const over = won || lost;
  const wrong = wrongGuesses(s);
  useResult('hangman', over, () => ({ won, score: won ? 100 + (LIVES - wrong) * 20 : 0 }));

  const restart = () => setS(newHangman(lang, s.secret.word));
  const known = useRef(lang);
  useEffect(() => {
    if (known.current === lang) return;
    known.current = lang;
    restart();
  });
  const keys = keyboardFor(lang);
  const press = (letter: string) => {
    if (over || s.guessed.includes(letter)) return;
    if (s.secret.letters.includes(letter)) sfx.place();
    else sfx.error();
    setS(guess(s, letter));
  };
  useKeys((key) => {
    const letter = key.toUpperCase();
    if (!keys.includes(letter)) return false;
    press(letter);
    return true;
  });

  useSave('hangman', s.guessed.length > 0 && !over, { s, lang });
  return (
    <GameShell
      title="Hangman"
      accent="#f43f5e"
      iconUrl="./icon.svg"
      pills={[{ label: 'Lives', value: LIVES - wrong }, { label: 'Streak', value: loadGameStat('hangman').streak }, winsPill('hangman')]}
      onRestart={() => {
        sfx.tap();
        restart();
      }}
      helpContent={null}
    >
      <div className="k-panel hm-panel">
        <Balloon wrong={wrong} />
        <div className="hm-word">
          {s.secret.letters.map((l, i) => (
            <span key={i} className={!s.guessed.includes(l) && over ? 'missed' : ''}>
              {s.guessed.includes(l) || over ? l : '\u00a0'}
            </span>
          ))}
        </div>
        <Status>
          {over && (
            <>
              {won ? t('ui.youWin') : t('ui.youLost')} · {s.secret.word}
            </>
          )}
        </Status>
        {over ? (
          <div className="k-row">
            <Btn
              primary
              onClick={() => {
                sfx.tap();
                restart();
              }}
            >
              {t('ui.playAgain')}
            </Btn>
          </div>
        ) : (
          <div className="hm-keys">
            {keys.map((k) => {
              const used = s.guessed.includes(k);
              const good = used && s.secret.letters.includes(k);
              return (
                <button key={k} type="button" className={used ? (good ? 'good' : 'bad') : ''} disabled={used} onClick={() => press(k)}>
                  {k}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </GameShell>
  );
}
