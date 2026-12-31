import { useMemo, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, useKeys, usePrefs, useResult } from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { withAt } from '../../shared/util';
import { useSave, useSaved } from '../../shared/save';
import { createTangram, polygonOf, snapPose, tangramSolved, TRAY, VIEW_H, VIEW_W, type Pose } from './engine';

const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#06b6d4', '#ec4899'];
const points = (poly: readonly (readonly [number, number])[]) => poly.map((p) => p.join()).join(' ');

export function AppTangram() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('tangram', { level: 1, reached: 1 });
  const puzzle = useMemo(() => createTangram(prefs.level), [prefs.level]);
  const saved = useSaved('tangram');
  const [poses, setPoses] = useState<readonly Pose[]>(() => saved.get<readonly Pose[]>('poses', () => TRAY));
  const [order, setOrder] = useState(() => saved.get('order', () => [0, 1, 2, 3, 4, 5, 6]));
  const [sel, setSel] = useState(-1);
  const [held, setHeld] = useState(false);
  const [hints, setHints] = useState(() => saved.get('hints', () => 0));
  const svg = useRef<SVGSVGElement>(null);
  const grab = useRef<{ dx: number; dy: number; startX: number; startY: number } | null>(null);
  const done = useMemo(() => !held && tangramSolved(puzzle, poses), [held, puzzle, poses]);
  useResult('tangram', done, () => ({ won: true, score: prefs.level * 100 + Math.max(0, 70 - hints * 10) }));

  const go = (level: number) => {
    sfx.tap();
    setPrefs({ level, reached: Math.max(level, prefs.reached) });
    setPoses(TRAY);
    setSel(-1);
    setHints(0);
  };
  const locate = (e: React.PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * VIEW_W, ((e.clientY - box.top) / box.height) * VIEW_H];
  };
  const change = (patch: Partial<Pose>) => {
    if (sel < 0 || done) return;
    sfx.flip();
    const next = withAt(poses, sel, { ...poses[sel], ...patch });
    setPoses(withAt(next, sel, snapPose(puzzle, next, sel, 0.3)));
  };
  const rotate = () => sel >= 0 && change({ rot: (poses[sel].rot + 1) % 8 });
  const flip = () => sel >= 0 && change({ flip: !poses[sel].flip });
  const hint = () => {
    const k = poses.findIndex((p, i) => {
      const q = puzzle.solution[i];
      return Math.hypot(p.x - q.x, p.y - q.y) > 0.05 || p.rot !== q.rot || p.flip !== q.flip;
    });
    if (k < 0) return;
    sfx.place();
    setPoses(withAt(poses, k, puzzle.solution[k]));
    setHints(hints + 1);
  };
  useKeys((key) => {
    if (key === 'r') rotate();
    else if (key === 'f') flip();
    else if (key.startsWith('Arrow') && sel >= 0) {
      const p = poses[sel];
      change({
        x: p.x + (key === 'ArrowLeft' ? -0.5 : key === 'ArrowRight' ? 0.5 : 0),
        y: p.y + (key === 'ArrowUp' ? -0.5 : key === 'ArrowDown' ? 0.5 : 0),
      });
    } else return false;
    return true;
  });

  useSave('tangram', !done && poses.some((p, i) => p.x !== TRAY[i].x || p.y !== TRAY[i].y || p.rot !== TRAY[i].rot || p.flip !== TRAY[i].flip), { poses, order, hints });
  return (
    <GameShell
      title="Tangram"
      accent="#ec4899"
      iconUrl="./icon.svg"
      pills={[{ label: 'Level', value: prefs.level }]}
      controls={
        <Row>
          <Btn disabled={sel < 0 || done} onClick={rotate}>
            {t('ui.rotate')}
          </Btn>
          <Btn disabled={sel < 0 || done} onClick={flip}>
            {t('ui.flip')}
          </Btn>
          <Btn disabled={done} onClick={hint}>
            {t('ui.hint')}
          </Btn>
          <Btn disabled={prefs.level <= 1} onClick={() => go(prefs.level - 1)}>
            {t('ui.back')}
          </Btn>
          <Btn onClick={() => go(prefs.level + 1)}>{t('ui.next')}</Btn>
        </Row>
      }
      onRestart={() => go(prefs.level)}
      helpContent={null}
    >
      <div className="k-panel tg-panel">
        <svg
          ref={svg}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          onPointerMove={(e) => {
            if (!grab.current || sel < 0) return;
            const [x, y] = locate(e);
            setPoses(
              withAt(poses, sel, {
                ...poses[sel],
                x: Math.min(VIEW_W - 0.5, Math.max(0.5, x + grab.current.dx)),
                y: Math.min(VIEW_H - 0.5, Math.max(0.5, y + grab.current.dy)),
              }),
            );
          }}
          onPointerUp={(e) => {
            if (!grab.current || sel < 0) return;
            const tapped = Math.hypot(e.clientX - grab.current.startX, e.clientY - grab.current.startY) < 5;
            grab.current = null;
            setHeld(false);
            if (tapped) rotate();
            else {
              sfx.place();
              setPoses(withAt(poses, sel, snapPose(puzzle, poses, sel)));
            }
          }}
        >
          {puzzle.target.map((poly, k) => (
            <polygon key={k} points={points(poly)} className="tg-target" />
          ))}
          {order.map((k) => (
            <polygon
              key={k}
              points={points(polygonOf(k, poses[k]))}
              fill={COLORS[k]}
              className={`tg-piece${sel === k && !done ? ' sel' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={String(k + 1)}
              aria-pressed={sel === k}
              onFocus={() => setSel(k)}
              onPointerDown={(e) => {
                if (done) return;
                const [x, y] = locate(e);
                svg.current!.setPointerCapture(e.pointerId);
                grab.current = { dx: poses[k].x - x, dy: poses[k].y - y, startX: e.clientX, startY: e.clientY };
                setHeld(true);
                setSel(k);
                setOrder([...order.filter((i) => i !== k), k]);
              }}
            />
          ))}
        </svg>
        {done && (
          <Banner title={t('ui.puzzleSolved')}>
            <Btn primary onClick={() => go(prefs.level + 1)}>
              {t('ui.next')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
