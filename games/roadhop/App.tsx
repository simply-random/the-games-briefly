import { ArcadeGame, useArcade } from '../../shared/arcade';
import { DPad, keyDir, useKeys, useSwipe, type Dir } from '../../shared/kit';
import { HEIGHT, hop, itemsIn, LANES, newRoad, stepRoad, WIDTH } from './engine';

const CARS = ['#ef4444', '#3b82f6', '#f59e0b', '#a855f7', '#14b8a6'];

export function AppRoadHop() {
  const game = useArcade('roadhop', newRoad, stepRoad, (s) => s.level > 1);
  const { s, setS, phase } = game;
  const go = (d: Dir) => phase === 'run' && setS((x) => hop(x, d));
  useKeys((key, e) => {
    const d = keyDir(key);
    if (!d || phase !== 'run') return false;
    if (!e.repeat) go(d);
    return true;
  });
  const swipe = useSwipe(go);

  return (
    <ArcadeGame
      id="roadhop"
      title="Road Hopper"
      accent="#65a30d"
      game={game}
      pills={[
        { label: 'Level', value: s.level },
        { label: 'Lives', value: s.lives },
        { label: 'Time', value: Math.ceil(s.clock) },
      ]}
      maxWidth={440}
      below={<DPad onDir={go} />}
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="rh-board" role="img" aria-label="Road Hopper" {...swipe}>
        <rect width={WIDTH} height={HEIGHT} className="rh-grass" />
        <rect y="1" width={WIDTH} height="5" className="rh-water" />
        <rect y="7" width={WIDTH} height="5" className="rh-road" />
        {[8, 9, 10, 11].map((y) => (
          <line key={y} x1="0" x2={WIDTH} y1={y} y2={y} className="rh-mark" />
        ))}
        {LANES.map((lane, k) =>
          itemsIn(lane, s.time).map((x, i) => (
            <g key={`${k}-${i}`} transform={`translate(${x} ${lane.row})`}>
              {lane.river ? (
                <rect x="0.03" y="0.14" width={lane.length - 0.06} height="0.72" rx="0.32" className="rh-log" />
              ) : (
                <>
                  <rect x="0.08" y="0.15" width={lane.length - 0.16} height="0.7" rx="0.18" fill={CARS[k]} />
                  <rect x={lane.speed > 0 ? lane.length - 0.42 : 0.24} y="0.24" width="0.18" height="0.52" rx="0.05" fill="#e0f2fe" />
                </>
              )}
            </g>
          )),
        )}
        <g transform={`translate(${s.x + 0.5} ${s.row + 0.5})`}>
          <circle r="0.36" fill="#fde047" stroke="#a16207" strokeWidth="0.04" />
          <path d="M-0.1 -0.3L0 -0.48L0.1 -0.3Z" fill="#f97316" />
          <circle cx="-0.14" cy="-0.1" r="0.05" fill="#0f172a" />
          <circle cx="0.14" cy="-0.1" r="0.05" fill="#0f172a" />
        </g>
      </svg>
    </ArcadeGame>
  );
}
