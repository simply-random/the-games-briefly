import { ArcadeGame, useArcade } from '../../shared/arcade';
import { useT } from '../../shared/i18n';
import { useKeys } from '../../shared/kit';
import { BLOCK, dropStack, H, newStack, stepStack, W } from './engine';

const GOAL = 30;
const colour = (k: number) => `hsl(${(200 + k * 11) % 360} 72% 56%)`;

export function AppStack() {
  const t = useT();
  const game = useArcade('stack', newStack, stepStack, (s) => s.score >= GOAL);
  const { s, phase, setS } = game;
  // The random side is chosen here because React may run a state update twice.
  const drop = () => {
    const side = Math.random();
    setS((x) => dropStack(x, () => side));
  };
  useKeys((key, e) => {
    if (phase !== 'run' || ![' ', 'Enter', 'ArrowDown'].includes(key)) return false;
    if (!e.repeat) drop();
    return true;
  });
  const top = (y: number) => H - 10 - (y + BLOCK - s.camera);
  const first = Math.max(0, Math.floor(s.camera / BLOCK) - 2);

  return (
    <ArcadeGame id="stack" title="Tower Stack" accent="#0284c7" game={game} maxWidth={440} pills={[{ label: 'Streak', value: s.streak }]}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="st-board"
        role="img"
        aria-label={t('game.stack.name')}
        onPointerDown={() => phase === 'run' && drop()}
      >
        <rect x="0" y={H - 10 + s.camera} width={W} height="40" fill="#166534" />
        {s.tower.slice(first).map((b, k) => (
          <rect key={first + k} x={b.x} y={top((first + k) * BLOCK)} width={b.w} height={BLOCK} rx="0.8" fill={colour(first + k)} stroke="rgba(0,0,0,.25)" strokeWidth="0.4" />
        ))}
        {s.chips.map((c, k) => (
          <rect key={k} x={c.x} y={top(c.y)} width={c.w} height={BLOCK} rx="0.8" fill={colour(Math.round(s.tower.length))} opacity={Math.min(1, c.left)} />
        ))}
        {!s.over && (
          <rect x={s.block.x} y={top(s.tower.length * BLOCK)} width={s.block.w} height={BLOCK} rx="0.8" fill={colour(s.tower.length)} stroke="#fff" strokeWidth="0.5" />
        )}
        {s.streak > 0 && s.age < 0.9 && (
          <text x={W / 2} y="22">
            {t('ui.stack.perfect')}
            {s.streak > 1 && ` ×${s.streak}`}
          </text>
        )}
      </svg>
    </ArcadeGame>
  );
}
