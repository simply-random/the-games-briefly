import { ArcadeGame, useArcade } from '../../shared/arcade';
import { useKeys } from '../../shared/kit';
import { newMoles, stepMoles, whack } from './engine';

export function AppMoles() {
  const game = useArcade('moles', newMoles, (s, dt) => stepMoles(s, dt), (s) => s.score >= 1000);
  const { s, setS, phase } = game;
  const hit = (i: number) => phase === 'run' && setS((x) => whack(x, i));
  useKeys((key, e) => {
    if (!/^[1-9]$/.test(key) || phase !== 'run') return false;
    // Number-pad layout: 7 8 9 is the top row.
    const n = +key - 1;
    if (!e.repeat) hit((2 - Math.floor(n / 3)) * 3 + (n % 3));
    return true;
  });
  return (
    <ArcadeGame
      id="moles"
      title="Mole Bop"
      accent="#92400e"
      game={game}
      maxWidth={440}
      pills={[
        { label: 'Time', value: Math.ceil(s.clock) },
        { label: 'Streak', value: s.streak },
      ]}
    >
      <div className="mo-field">
        {s.holes.map((h, i) => (
          <button
            key={i}
            type="button"
            className="mo-hole"
            onPointerDown={() => hit(i)}
            aria-label={`${i + 1}: ${h ? { mole: '●', gold: '★', bomb: '✹' }[h.kind] : '–'}`}
          >
            <svg viewBox="0 0 100 100">
              <ellipse cx="50" cy="78" rx="42" ry="16" fill="#451a03" />
              {h && (
                <g className={`mo-pop${h.hit ? ' hit' : ''}`}>
                  {h.kind === 'bomb' ? (
                    <>
                      <circle cx="50" cy="56" r="24" fill="#1e293b" />
                      <path d="M62 34q8 -12 16 -6" stroke="#a8a29e" strokeWidth="4" fill="none" />
                      <circle cx="80" cy="27" r="6" fill="#f97316" />
                    </>
                  ) : (
                    <>
                      <path d="M24 80V52a26 28 0 0 1 52 0V80Z" fill={h.kind === 'gold' ? '#facc15' : '#a16207'} />
                      <circle cx="40" cy="48" r="4" fill="#0f172a" />
                      <circle cx="60" cy="48" r="4" fill="#0f172a" />
                      <ellipse cx="50" cy="58" rx="7" ry="5" fill="#f9a8d4" />
                      <path d="M46 64h8v7h-8z" fill="#fff" />
                    </>
                  )}
                </g>
              )}
              <path d="M8 78a42 16 0 0 0 84 0v22H8Z" className="mo-front" />
            </svg>
          </button>
        ))}
      </div>
    </ArcadeGame>
  );
}
