import { useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, bestPill, Btn, useResult } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { cellsFor, fitOver, fitsAnywhere, N, newFit, placeShape, SHAPES, type FitState } from './engine';

const COLORS = ['#38bdf8', '#4ade80', '#facc15', '#fb923c', '#f472b6', '#a78bfa'];
const colorOf = (shape: number) => COLORS[shape % COLORS.length];

interface Drag {
  slot: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

export function AppBlockFit() {
  const t = useT();
  const saved = useSaved('blockfit');
  const [s, setS] = useState<FitState>(() => saved.get<FitState>('s', () => newFit()));
  const [sel, setSel] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const over = fitOver(s);
  useResult('blockfit', over, () => ({ won: s.score >= 500, score: s.score }));

  const restart = () => {
    sfx.tap();
    setS(newFit());
    setSel(null);
  };
  const place = (slot: number, r: number, c: number) => {
    const next = placeShape(s, slot, r, c);
    if (!next) {
      sfx.error();
      return;
    }
    if (next.cleared.length) sfx.clear();
    else sfx.place();
    setS(next);
    setSel(null);
    setHover(null);
  };

  /** Board cell under the dragged shape's top-left square; the shape floats above the finger. */
  const target = (d: Drag): [number, number] | null => {
    const shape = s.tray[d.slot];
    const box = board.current?.getBoundingClientRect();
    if (!box || shape === null) return null;
    const cell = box.width / N;
    const h = Math.max(...SHAPES[shape].map(([r]) => r)) + 1;
    const w = Math.max(...SHAPES[shape].map(([, c]) => c)) + 1;
    return [
      Math.round((d.y - box.top - 40) / cell - h),
      Math.round((d.x - box.left) / cell - w / 2),
    ];
  };

  const latest = useRef({ drag, target, place });
  latest.current = { drag, target, place };
  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) =>
      setDrag((d) => d && { ...d, x: e.clientX, y: e.clientY, moved: d.moved || Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 8 });
    const up = () => {
      const { drag: d, target: at, place: put } = latest.current;
      if (d?.moved) {
        const cell = at(d);
        if (cell) put(d.slot, ...cell);
      }
      setDrag(null);
    };
    const cancel = () => setDrag(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [dragging]);

  const active = drag?.moved ? drag.slot : sel;
  const spot: [number, number] | null = drag?.moved ? target(drag) : hover === null ? null : [Math.floor(hover / N), hover % N];
  const shape = active === null ? null : s.tray[active];
  const ghost = spot && shape !== null ? cellsFor(s.board, shape, ...spot) : null;

  useSave('blockfit', s.score > 0 && !over, { s });
  return (
    <GameShell
      title="Block Fit"
      accent="#f97316"
      iconUrl="./icon.svg"
      pills={[{ label: 'Score', value: s.score }, bestPill('blockfit', s.score)]}
      onRestart={restart}
      helpContent={null}
    >
      <div className="k-panel bf-panel">
        <div className="bf-board" ref={board} onPointerLeave={() => setHover(null)}>
          {s.board.map((x, i) => (
            <button
              key={i}
              type="button"
              className={`bf-cell${x ? ' on' : ''}${ghost?.includes(i) ? ' ghost' : ''}${s.cleared.includes(i) && !x ? ' flash' : ''}`}
              style={{ '--c': x ? colorOf(x - 1) : shape !== null ? colorOf(shape) : undefined } as React.CSSProperties}
              onPointerEnter={() => sel !== null && setHover(i)}
              onFocus={() => sel !== null && setHover(i)}
              onClick={() => sel !== null && place(sel, Math.floor(i / N), i % N)}
              aria-label={`${Math.floor(i / N) + 1}, ${(i % N) + 1}: ${x ? '■' : '–'}`}
            />
          ))}
        </div>
        {over && (
          <Banner title={t('ui.gameOver')} sub={t('ui.finalScore', { score: s.score })}>
            <Btn primary onClick={restart}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
      <div className="bf-tray">
        {s.tray.map((x, slot) => (
          <button
            key={slot}
            type="button"
            className={`bf-slot${sel === slot ? ' sel' : ''}${x !== null && !fitsAnywhere(s.board, x) ? ' blocked' : ''}`}
            disabled={x === null || over}
            aria-pressed={sel === slot}
            aria-label={x === null ? '–' : SHAPES[x].map(([r, c]) => `${r + 1},${c + 1}`).join(' ')}
            onPointerDown={(e) =>
              setDrag({ slot, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false })
            }
            onClick={() => {
              sfx.tap();
              setSel(sel === slot ? null : slot);
            }}
          >
            {x !== null && <ShapeView shape={x} />}
          </button>
        ))}
      </div>
      {drag?.moved && s.tray[drag.slot] !== null && (
        <div className="bf-drag" style={{ left: drag.x, top: drag.y - 40 }}>
          <ShapeView shape={s.tray[drag.slot]!} />
        </div>
      )}
    </GameShell>
  );
}

function ShapeView({ shape }: { shape: number }) {
  const cells = SHAPES[shape];
  const h = Math.max(...cells.map(([r]) => r)) + 1;
  const w = Math.max(...cells.map(([, c]) => c)) + 1;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: `calc(var(--u) * ${w})`, height: `calc(var(--u) * ${h})` }}>
      {cells.map(([r, c]) => (
        <rect key={`${r}${c}`} x={c + 0.05} y={r + 0.05} width="0.9" height="0.9" rx="0.15" fill={colorOf(shape)} />
      ))}
    </svg>
  );
}
