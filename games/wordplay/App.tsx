import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDailyDate, dateOf, isDailyUrl, isDailyCompleted, recordDailyCompletion } from '../../shared/daily';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  evaluateGuess,
  getDailyWord,
  getKeyboardStatuses,
  getRandomWord,
  MAX_GUESSES,
  validateHardMode,
  WORD_LENGTH,
} from './engine';

const KB_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
];

type WordMode = 'daily' | 'free';

interface WordPrefs {
  hardMode: boolean;
}

export function AppWord() {
  const t = useT();
  const [prefs, setPrefs] = useState<WordPrefs>(() =>
    loadGamePrefs<WordPrefs>('wordplay', { hardMode: false }),
  );
  const todayKey = useMemo(() => getDailyDate(), []);
  const daily = useSaved('wordplay', todayKey);
  const free = useSaved('wordplay');
  const saved = daily.found || isDailyUrl() ? daily : free;
  const [mode, setMode] = useState<WordMode>(() => saved.get<WordMode>('mode', () => 'daily'));
  const [target, setTarget] = useState<string>(() => saved.get<string>('target', () => getDailyWord(dateOf(todayKey))));
  const [guesses, setGuesses] = useState<string[]>(() => saved.get<string[]>('guesses', () => []));
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [toast, setToast] = useState('');
  const [dailyDone, setDailyDone] = useState(() => isDailyCompleted('wordplay', todayKey));
  const [stat, setStat] = useState(() => loadGameStat('wordplay'));

  const updatePrefs = (patch: Partial<WordPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('wordplay', next);
  };

  const startMode = useCallback((nextMode: WordMode) => {
    setMode(nextMode);
    setTarget(nextMode === 'daily' ? getDailyWord(dateOf(todayKey)) : getRandomWord());
    setGuesses([]);
    setCurrent('');
    setStatus('playing');
    setToast('');
    sfx.tap();
  }, [todayKey]);

  const submit = useCallback(() => {
    if (status !== 'playing') return;
    if (current.length < WORD_LENGTH) {
      setToast(t('ui.enterLetters'));
      return;
    }
    const guess = current.toUpperCase();
    if (prefs.hardMode) {
      const err = validateHardMode(guess, guesses, target);
      if (err) {
        setToast(err);
        vibrate(25);
        return;
      }
    }
    const nextGuesses = [...guesses, guess];
    setGuesses(nextGuesses);
    setCurrent('');
    setToast('');

    if (guess === target) {
      setStatus('won');
      sfx.win();
      vibrate([30, 40, 60]);
      if (mode === 'daily') {
        recordDailyCompletion('wordplay', todayKey);
        setDailyDone(true);
      }
      setStat(recordGameResult('wordplay', { won: true, score: (MAX_GUESSES - nextGuesses.length + 1) * 100 }));
    } else if (nextGuesses.length >= MAX_GUESSES) {
      setStatus('lost');
      sfx.lose();
      setStat(recordGameResult('wordplay', { won: false }));
    } else {
      sfx.merge();
    }
  }, [status, current, guesses, target, prefs.hardMode, mode, todayKey, t]);

  const handleKey = useCallback(
    (key: string) => {
      if (status !== 'playing') return;
      if (key === 'ENTER') {
        submit();
      } else if (key === '⌫' || key === 'BACKSPACE') {
        setCurrent((c) => c.slice(0, -1));
        setToast('');
      } else if (/^[A-Z]$/.test(key) && current.length < WORD_LENGTH) {
        setCurrent((c) => c + key);
        setToast('');
        sfx.tap();
      }
    },
    [status, current.length, submit],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') handleKey('ENTER');
      else if (e.key === 'Backspace') handleKey('BACKSPACE');
      else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  const kbStatuses = useMemo(() => getKeyboardStatuses(guesses, target), [guesses, target]);

  useSave('wordplay', guesses.length > 0 && status === 'playing', { mode, target, guesses }, mode === 'daily' ? todayKey : undefined);
  return (
    <GameShell
      title="Wordplay"
      accent="#14b8a6"
      iconUrl="./icon.svg"
      dailyBadge={mode === 'daily' ? { date: todayKey, completed: dailyDone } : undefined}
      pills={[
        { label: 'Solved', value: stat.wins },
        { label: 'Streak', value: stat.streak },
      ]}
      controls={
        <div className="seg-group" role="group" aria-label={t('ui.mode')}>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={mode === 'daily'}
            onClick={() => startMode('daily')}
          >
            {t('ui.daily')}
          </button>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={mode === 'free'}
            onClick={() => startMode('free')}
          >
            {t('ui.freePlay')}
          </button>
        </div>
      }
      onRestart={() => startMode(mode === 'daily' ? 'free' : 'free')}
      settingsContent={
        <label className="setting-row setting-toggle">
          <span>{t('ui.hardMode')}</span>
          <input
            type="checkbox"
            checked={prefs.hardMode}
            onChange={(e) => updatePrefs({ hardMode: e.target.checked })}
          />
        </label>
      }
      helpContent={
        <>
          <p>Guess the hidden 5-letter word in 6 tries.</p>
          <ul>
            <li><strong style={{ color: '#14b8a6' }}>Teal</strong>: Correct letter in the right spot.</li>
            <li><strong style={{ color: '#eab308' }}>Yellow</strong>: Letter is in the word, but in a different spot.</li>
            <li><strong>Gray</strong>: Letter is not in the word.</li>
          </ul>
        </>
      }
    >
      <div className="word-board">
        {Array.from({ length: MAX_GUESSES }, (_, r) => {
          const isSubmitted = r < guesses.length;
          const isCurrent = r === guesses.length;
          const word = isSubmitted ? guesses[r] : isCurrent ? current : '';
          const evals = isSubmitted ? evaluateGuess(word, target) : null;
          return (
            <div key={r} className="word-row">
              {Array.from({ length: WORD_LENGTH }, (_, c) => {
                const ch = word[c] ?? '';
                return (
                  <div
                    key={c}
                    className={`word-tile${ch ? ' filled' : ''}`}
                    data-status={evals ? evals[c] : undefined}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}

        {status !== 'playing' && (
          <div className="board-banner">
            <h2>{status === 'won' ? t('ui.youWin') : t('ui.wordWas', { word: target })}</h2>
            <p>
              {status === 'won'
                ? `${guesses.length} / ${MAX_GUESSES}`
                : t('ui.gameOver')}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => startMode('free')}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="word-toast" role="status" aria-live="polite">
        {toast}
      </div>

      <div className="word-kb" aria-label="On-screen keyboard">
        {KB_ROWS.map((row, idx) => (
          <div key={idx} className="word-kb-row">
            {row.map((k) => (
              <button
                key={k}
                type="button"
                className={`word-key${k === 'ENTER' || k === '⌫' ? ' wide' : ''}`}
                data-status={kbStatuses[k]}
                onClick={() => handleKey(k)}
              >
                {k}
              </button>
            ))}
          </div>
        ))}
      </div>
    </GameShell>
  );
}
