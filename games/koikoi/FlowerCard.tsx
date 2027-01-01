import type { ReactNode } from 'react';
import { range } from '../../shared/util';
import { BLUE, kindOf, monthOf, POETRY, type Flower } from './engine';

const petals = (x: number, y: number, r: number, fill: string, count = 5, core = '#fde047') => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
    {range(count).map((k) => {
      const a = (k * 2 * Math.PI) / count - Math.PI / 2;
      return <circle key={k} cx={(Math.cos(a) * r * 0.62).toFixed(2)} cy={(Math.sin(a) * r * 0.62).toFixed(2)} r={r * (count > 6 ? 0.34 : 0.52)} fill={fill} />;
    })}
    <circle r={r * 0.3} fill={core} />
  </g>
);
const leaf = (x: number, y: number, turn: number, fill: string) => (
  <path key={`${x}-${y}-${turn}`} transform={`translate(${x} ${y}) rotate(${turn})`} d="M0 0C4 -4 4 -10 0 -15C-4 -10 -4 -4 0 0Z" fill={fill} />
);
const maple = (x: number, y: number, turn: number, fill: string) => (
  <path
    key={`${x}-${y}`}
    transform={`translate(${x} ${y}) rotate(${turn})`}
    d="M0 -11L2.5 -5L8 -7L5.5 -1.5L10 2L3.5 3L4 8L0 4.5L-4 8L-3.5 3L-10 2L-5.5 -1.5L-8 -7L-2.5 -5Z"
    fill={fill}
  />
);
/** The plant of each month on a 50 × 80 card. */
const PLANTS: readonly (() => ReactNode)[] = [
  // Pine
  () => [[14, 62, 13], [36, 66, 13], [25, 50, 12]].map(([x, y, r]) => (
    <g key={x}>
      <path d={`M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z`} fill="#166534" />
      <path d={range(5).map((k) => `M${x} ${y}L${(x + Math.cos((Math.PI * (k + 1)) / 6) * r).toFixed(1)} ${(y - Math.sin((Math.PI * (k + 1)) / 6) * r).toFixed(1)}`).join('')} stroke="#4ade80" strokeWidth="0.9" />
    </g>
  )),
  // Plum
  () => (
    <>
      <path d="M4 76C16 66 18 54 30 50M20 60L42 66" stroke="#57341c" strokeWidth="3" fill="none" />
      {petals(31, 48, 8, '#dc2626')}
      {petals(14, 62, 7, '#dc2626')}
      {petals(40, 67, 7, '#dc2626')}
    </>
  ),
  // Cherry
  () => [[13, 50, 8], [34, 54, 9], [20, 69, 9], [41, 71, 7]].map(([x, y, r]) => petals(x, y, r, '#f9a8d4', 5, '#be185d')),
  // Wisteria
  () => [[10, 40], [21, 52], [32, 46], [42, 36]].map(([x, h]) => (
    <g key={x}>
      <path d={`M${x} 3V${h}`} stroke="#166534" strokeWidth="1.2" />
      {range(5).map((k) => (
        <ellipse key={k} cx={x + (k % 2 ? 1.6 : -1.6)} cy={h - 18 + k * 4.6} rx={4.4 - k * 0.6} ry="2.8" fill="#8b5cf6" />
      ))}
    </g>
  )),
  // Iris
  () => (
    <>
      <path d="M10 78L16 40M25 78V36M40 78L34 42M18 78L8 48M33 78L44 50" stroke="#15803d" strokeWidth="2.6" />
      {[[16, 42], [34, 46], [25, 34]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y + 7}C${x - 11} ${y + 7} ${x - 9} ${y - 3} ${x - 3} ${y}C${x - 4} ${y - 9} ${x + 4} ${y - 9} ${x + 3} ${y}C${x + 9} ${y - 3} ${x + 11} ${y + 7} ${x} ${y + 7}Z`} fill="#4f46e5" />
      ))}
    </>
  ),
  // Peony
  () => (
    <>
      {[[12, 72, -60], [38, 72, 60], [25, 78, 0], [8, 60, -80], [42, 60, 80]].map(([x, y, a]) => leaf(x, y, a, '#15803d'))}
      {petals(25, 58, 15, '#dc2626', 8, '#fde047')}
      {petals(25, 58, 9, '#f87171', 6, '#fde047')}
    </>
  ),
  // Bush clover
  () => (
    <>
      <path d="M8 78C10 60 18 48 30 38M22 78C24 64 32 54 44 48" stroke="#15803d" strokeWidth="1.6" fill="none" />
      {[[9, 68], [13, 58], [19, 49], [27, 41], [24, 68], [29, 60], [36, 53], [43, 49]].map(([x, y], k) => (
        <ellipse key={k} cx={x} cy={y} rx="4" ry="3" fill={k % 2 ? '#c026d3' : '#16a34a'} />
      ))}
    </>
  ),
  // Pampas grass
  () => (
    <>
      <path d="M1.5 79V58C14 44 36 44 48.5 58V79Z" fill="#1f2937" />
      <path d="M10 54L8 46M17 50L15 41M25 48V39M33 50L35 41M40 54L42 46" stroke="#a3a3a3" strokeWidth="1.2" />
    </>
  ),
  // Chrysanthemum
  () => (
    <>
      {leaf(12, 78, -30, '#15803d')}
      {leaf(38, 78, 30, '#15803d')}
      {petals(17, 52, 10, '#facc15', 10, '#b45309')}
      {petals(35, 62, 10, '#facc15', 10, '#b45309')}
    </>
  ),
  // Maple
  () => [[14, 50, -15, '#dc2626'], [35, 54, 20, '#ea580c'], [20, 70, 8, '#ea580c'], [41, 72, -20, '#dc2626']].map(([x, y, a, f]) => maple(+x, +y, +a, String(f))),
  // Willow
  () => <path d="M6 2C10 22 4 40 8 56M15 2C19 26 13 46 18 64M25 2C28 22 23 36 27 52M35 2C38 24 32 44 37 62M44 2C47 18 42 32 45 48" stroke="#4d7c0f" strokeWidth="2.6" fill="none" strokeLinecap="round" />,
  // Paulownia
  () => (
    <>
      <path d="M25 78C8 78 4 66 8 60C16 58 22 62 25 68C28 62 34 58 42 60C46 66 42 78 25 78Z" fill="#15803d" />
      {[[14, 52], [25, 46], [36, 52]].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x} ${y + 12}V${y - 8}`} stroke="#57341c" strokeWidth="1.2" />
          {[[0, -8], [-3.5, -3], [3.5, -3], [-3.5, 3], [3.5, 3]].map(([a, b], k) => (
            <circle key={k} cx={x + a} cy={y + b} r="3" fill="#7e22ce" />
          ))}
        </g>
      ))}
    </>
  ),
];

/** Main figures of the bright and animal cards. */
const FIGURES: Record<number, string> = { 0: '🦢', 4: '🐦', 12: '🐦', 20: '🦋', 24: '🐗', 29: '🦆', 32: '🍶', 36: '🦌', 40: '☔', 41: '🐦', 44: '🦚' };
function figure(c: Flower): ReactNode {
  if (c === 8) return <path d="M2 74V52H48V74C40 66 32 66 25 74C18 66 10 66 2 74Z" fill="#dc2626" stroke="#fff" strokeWidth="1.5" strokeDasharray="5 3" />;
  if (c === 16) return <path d="M4 66L22 60L20 72L46 64" fill="none" stroke="#92400e" strokeWidth="5" />;
  if (c === 28) return <circle cx="25" cy="25" r="13" fill="#fff" stroke="#d6d3d1" />;
  return (
    <text x="25" y="35" fontSize="21" textAnchor="middle">
      {FIGURES[c]}
    </text>
  );
}
function ribbon(c: Flower): ReactNode {
  const blue = BLUE.includes(c);
  return (
    <g>
      <path d="M15 14L29 12L36 66L22 68Z" fill={blue ? '#4338ca' : '#dc2626'} stroke="#fff" strokeWidth="1" />
      {POETRY.includes(c) && <path d="M23 20C27 24 22 28 26 31C22 35 28 39 25 43C29 47 26 52 29 56" stroke="#111827" strokeWidth="2" fill="none" />}
    </g>
  );
}
const MARK = { bright: '★', animal: '●', ribbon: '▮', plain: '' };

export function FlowerCard({
  card, back, onClick, disabled, up, glow, dim, label,
}: {
  card?: Flower;
  back?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  up?: boolean;
  glow?: boolean;
  dim?: boolean;
  label?: string;
}) {
  const cls = `fc${back ? ' back' : ''}${up ? ' up' : ''}${glow ? ' glow' : ''}${dim ? ' dim' : ''}`;
  const kind = card === undefined ? 'plain' : kindOf(card);
  const name = label ?? (card === undefined || back ? '' : `${monthOf(card) + 1} ${MARK[kind]}`.trim());
  const art = card !== undefined && !back && (
    <svg viewBox="0 0 50 80" aria-hidden="true">
      <rect width="50" height="80" fill={card >> 2 === 7 && kind === 'bright' ? '#ef4444' : '#fffbeb'} />
      {PLANTS[monthOf(card)]()}
      {kind === 'ribbon' ? ribbon(card) : kind !== 'plain' && figure(card)}
      <rect x="0" y="0" width="18" height="16" rx="3" fill={kind === 'bright' ? '#facc15' : '#ffffffdd'} />
      <text x="9" y="12.5" fontSize="13" fontWeight="800" textAnchor="middle" fill="#111827">
        {monthOf(card) + 1}
      </text>
    </svg>
  );
  return onClick ? (
    <button type="button" className={cls} onClick={onClick} disabled={disabled} aria-label={name}>
      {art}
    </button>
  ) : (
    <div className={cls} role={name ? 'img' : undefined} aria-label={name || undefined}>
      {art}
    </div>
  );
}
