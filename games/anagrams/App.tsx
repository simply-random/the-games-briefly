import { useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useLanguage, useT } from '../../shared/i18n';
import { Banner, bestPill, Btn, Row, Status, useKeys, useResult } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { range, shuffled } from '../../shared/util';
import { anagramHint, anagramSolved, DURATION, newAnagram } from './engine';

export function AppAnagrams() {
  const t = useT();
  const lang = useLanguage();
  const [a, setA] = useState(() => newAnagram(lang));
  const [picked, setPicked] = useState<number[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(0);
  const [clock, setClock] = useState(DURATION);
  const [running, setRunning] = useState(false);
  const [hinted, setHinted] = useState(0);
  const [missed, setMissed] = useState('');
  const over = clock <= 0;
  useResult('anagrams', over, () => ({ won: solved >= 5, score }));
  useEffect(() => {
    if (!running || over) return;
    const id = window.setInterval(() => setClock((c) => c - 1), 1000);
    return () => window.clearInterval(id);
  }, [running, over]);

  const restart = (run = false) => {
    setA(newAnagram(lang));
    setPicked([]);
    setSeen([]);
    setScore(0);
    setSolved(0);
    setClock(DURATION);
    setRunning(run);
    setHinted(0);
    setMissed('');
  };
  const known = useRef(lang);
  useEffect(() => {
    if (known.current === lang) return;
    known.current = lang;
    restart();
  });
  const nextWord = () => {
    const past = [...seen, a.word];
    setSeen(past);
    setA(newAnagram(lang, past));
    setPicked([]);
    setHinted(0);
  };
  const choose = (order: number[]) => {
    setMissed('');
    if (anagramSolved(a, lang, order)) {
      sfx.merge();
      setScore(score + Math.max(10, (a.word.length - hinted) * 10));
      setSolved(solved + 1);
      nextWord();
      return;
    }
    if (order.length === a.tiles.length) sfx.error();
    else sfx.tap();
    setPicked(order);
  };
  const active = running && !over;
  useKeys((key) => {
    if (!active) return false;
    if (key === 'Backspace') setPicked(picked.slice(0, -1));
    else {
      const i = range(a.tiles.length).find((k) => !picked.includes(k) && a.tiles[k].toLowerCase() === key);
      if (i === undefined) return false;
      choose([...picked, i]);
    }
    return true;
  });

  return (
    <GameShell
      title="Anagrams"
      accent="#8b5cf6"
      iconUrl="./icon.svg"
      pills={[{ label: 'Time', value: Math.max(0, clock) }, { label: 'Score', value: score }, { label: 'Solved', value: solved }, bestPill('anagrams', score)]}
      onRestart={() => {
        sfx.tap();
        restart(true);
      }}
      helpContent={null}
    >
      <div className="k-panel an-panel">
        <div className="an-row slots">
          {a.tiles.map((_, k) => (
            <button key={k} type="button" className="an-tile slot" disabled={!active || k >= picked.length} onClick={() => setPicked(picked.filter((_, i) => i !== k))}>
              {picked[k] === undefined ? '\u00a0' : a.tiles[picked[k]]}
            </button>
          ))}
        </div>
        <div className="an-row">
          {a.tiles.map((ch, i) => (
            <button key={i} type="button" className="an-tile" disabled={!active || picked.includes(i)} onClick={() => choose([...picked, i])}>
              {ch}
            </button>
          ))}
        </div>
        <Status>{missed && `→ ${missed}`}</Status>
        <Row>
          <Btn
            disabled={!active}
            onClick={() => {
              sfx.flip();
              setA({ ...a, tiles: shuffled(a.tiles) });
              setPicked([]);
            }}
          >
            {t('ui.shuffle')}
          </Btn>
          <Btn disabled={!active || !picked.length} onClick={() => setPicked([])}>
            {t('ui.clear')}
          </Btn>
          <Btn
            disabled={!active}
            onClick={() => {
              setHinted(hinted + 1);
              choose(anagramHint(a, picked));
            }}
          >
            {t('ui.hint')}
          </Btn>
          <Btn
            disabled={!active}
            onClick={() => {
              sfx.tap();
              const word = a.word;
              nextWord();
              setMissed(word);
            }}
          >
            {t('ui.skip')}
          </Btn>
        </Row>
        {!active && (
          <Banner title={over ? t('ui.gameOver') : t('ui.ready')} sub={over ? t('ui.finalScore', { score }) : undefined}>
            <Btn
              primary
              onClick={() => {
                sfx.tap();
                restart(true);
              }}
            >
              {over ? t('ui.playAgain') : t('ui.start')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
