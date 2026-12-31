import { useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, bestPill, Btn, useDelayed, useResult } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { cascadeScore, collapse, findMatches, findSwap, isAdjacent, MOVES, newGems, reshuffle, SIZE, swapGems, type Gems } from './engine';

const SHAPES = [
  'M20 4L36 20L20 36L4 20Z',
  'M20 4a16 16 0 1 0 0.01 0Z',
  'M6 6H34V34H6Z',
  'M20 4L37 34H3Z',
  'M20 3L25 15L38 15L28 23L32 36L20 28L8 36L12 23L2 15L15 15Z',
  'M12 4H28L37 20L28 36H12L3 20Z',
];
const COLORS = ['#38bdf8', '#ef4444', '#22c55e', '#facc15', '#f97316', '#a855f7'];
const TARGET = 2000;

export function AppMatch3() {
  const t = useT();
  const saved = useSaved('match3');
  const [gems, setGems] = useState<Gems>(() => saved.get<Gems>('gems', () => newGems()));
  const [moves, setMoves] = useState(() => saved.get('moves', () => MOVES));
  const [score, setScore] = useState(() => saved.get('score', () => 0));
  const [cascade, setCascade] = useState(() => saved.get('cascade', () => 0));
  const [clearing, setClearing] = useState<ReadonlySet<number>>(new Set());
  const [sel, setSel] = useState(-1);
  const [hint, setHint] = useState<readonly number[]>([]);
  const start = useRef<{ i: number; x: number; y: number } | null>(null);
  const busy = cascade > 0;
  const over = moves === 0 && !busy;
  useResult('match3', over, () => ({ won: score >= TARGET, score }));

  // Each cascade step first marks the matches, then lets the board fall.
  useDelayed(busy, clearing.size ? 260 : 180, `${cascade}-${clearing.size}-${gems.join('')}`, () => {
    if (clearing.size) {
      setGems(collapse(gems, clearing));
      setClearing(new Set());
      setCascade(cascade + 1);
      return;
    }
    const found = findMatches(gems);
    if (found.size) {
      sfx.merge();
      setScore(score + cascadeScore(found.size, cascade));
      setClearing(found);
    } else {
      setCascade(0);
      if (!findSwap(gems)) setGems(reshuffle(gems));
    }
  });

  const restart = () => {
    sfx.tap();
    setGems(newGems());
    setMoves(MOVES);
    setScore(0);
    setCascade(0);
    setClearing(new Set());
    setSel(-1);
    setHint([]);
  };
  const swap = (a: number, b: number) => {
    setSel(-1);
    setHint([]);
    const next = swapGems(gems, a, b);
    if (!findMatches(next).size) return sfx.error();
    sfx.place();
    setGems(next);
    setMoves(moves - 1);
    setCascade(1);
  };
  const tap = (i: number) => {
    if (busy || over) return;
    if (sel >= 0 && isAdjacent(sel, i)) swap(sel, i);
    else {
      sfx.tap();
      setSel(sel === i ? -1 : i);
    }
  };

  useSave('match3', moves < MOVES && !over, { gems, moves, score, cascade });
  return (
    <GameShell
      title="Gem Match"
      accent="#a855f7"
      iconUrl="./icon.svg"
      pills={[{ label: 'Score', value: score }, { label: 'Target', value: TARGET }, { label: 'Moves', value: moves }, bestPill('match3', score)]}
      controls={
        <Btn disabled={busy || over} onClick={() => setHint(findSwap(gems) ?? [])}>
          {t('ui.hint')}
        </Btn>
      }
      onRestart={restart}
      helpContent={null}
    >
      <div className="k-panel m3-panel">
        <div
          className="m3-board"
          onPointerUp={(e) => {
            const from = start.current;
            start.current = null;
            if (!from || busy || over) return;
            const [dx, dy] = [e.clientX - from.x, e.clientY - from.y];
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
            const to = from.i + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * SIZE);
            if (to >= 0 && to < SIZE * SIZE && isAdjacent(from.i, to)) swap(from.i, to);
          }}
        >
          {gems.map((k, i) => (
            <button
              key={i}
              type="button"
              className={`m3-cell${sel === i ? ' sel' : ''}${clearing.has(i) ? ' gone' : ''}${hint.includes(i) ? ' hint' : ''}`}
              onPointerDown={(e) => {
                start.current = { i, x: e.clientX, y: e.clientY };
                e.currentTarget.releasePointerCapture?.(e.pointerId);
              }}
              onClick={() => tap(i)}
              aria-pressed={sel === i}
              aria-label={`${Math.floor(i / SIZE) + 1}, ${(i % SIZE) + 1}: ${'◆●■▲★⬢'[k]}`}
            >
              <svg viewBox="0 0 40 40">
                <path d={SHAPES[k]} fill={COLORS[k]} />
              </svg>
            </button>
          ))}
        </div>
        {over && (
          <Banner title={score >= TARGET ? t('ui.youWin') : t('ui.gameOver')} sub={t('ui.finalScore', { score })}>
            <Btn primary onClick={restart}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
