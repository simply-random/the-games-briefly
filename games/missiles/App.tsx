import { useRef } from 'react';
import { ArcadeGame, useArcade } from '../../shared/arcade';
import { BASE, blastRadius, CITIES, GROUND, H, launch, newDefense, stepDefense, W } from './engine';

export function AppMissiles() {
  const game = useArcade('missiles', newDefense, (s, dt) => stepDefense(s, dt), (s) => s.wave > 5);
  const { s, setS, phase } = game;
  const svg = useRef<SVGSVGElement>(null);
  return (
    <ArcadeGame
      id="missiles"
      title="Meteor Defense"
      accent="#f43f5e"
      game={game}
      maxWidth={640}
      pills={[
        { label: 'Wave', value: s.wave },
        { label: 'Ammo', value: s.ammo },
      ]}
    >
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        className="md-board"
        role="img"
        aria-label="Meteor Defense"
        onPointerDown={(e) => {
          if (phase !== 'run') return;
          const box = svg.current!.getBoundingClientRect();
          const x = ((e.clientX - box.left) / box.width) * W;
          const y = ((e.clientY - box.top) / box.height) * H;
          setS((v) => launch(v, x, y));
        }}
      >
        <rect y={GROUND} width={W} height={H - GROUND} fill="#3f6212" />
        {CITIES.map((x, i) =>
          s.cities[i] ? (
            <path key={x} d={`M${x - 4} ${GROUND}v-3h2v-3h2v2h2v-4h1.5v8Z`} fill="#38bdf8" />
          ) : (
            <path key={x} d={`M${x - 4} ${GROUND}l2 -1l2 0.6l2 -1l2 1.4Z`} fill="#78716c" />
          ),
        )}
        <path d={`M${BASE - 5} ${GROUND}l3 -4h4l3 4Z`} fill="#fbbf24" />
        {s.rocks.map((r) => (
          <g key={r.id}>
            <line x1={r.x0} y1="0" x2={r.x} y2={r.y} className="md-trail" />
            <circle cx={r.x} cy={r.y} r="1.1" fill="#fb923c" />
          </g>
        ))}
        {s.rockets.map((m) => (
          <g key={m.id}>
            <line x1={BASE} y1={GROUND - 3} x2={m.x} y2={m.y} className="md-rocket" />
            <path d={`M${m.tx - 1} ${m.ty - 1}l2 2m0 -2l-2 2`} className="md-aim" />
          </g>
        ))}
        {s.blasts.map((b) => (
          <circle key={b.id} cx={b.x} cy={b.y} r={blastRadius(b)} className="md-blast" />
        ))}
      </svg>
    </ArcadeGame>
  );
}
