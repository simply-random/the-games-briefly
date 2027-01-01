const HAN = '一二三四五六七八九';
const HONORS = '東南西北中發';
const WINDS = 'ESWN';
/** Positions on a 3 × 3 pattern (column, row) for one to nine. */
const SPOTS: [number, number][][] = [
  [[1, 1]],
  [[1, 0], [1, 2]],
  [[0, 0], [1, 1], [2, 2]],
  [[0, 0], [2, 0], [0, 2], [2, 2]],
  [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
  [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [0.5, 2], [1.5, 2]],
  [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [0, 2], [1, 2], [2, 2]],
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
];
const TINTS = ['#15803d', '#dc2626', '#1d4ed8'];

/** The picture on a tile of kind 0–33; `index` adds a small number or letter for beginners. */
export function TileFace({ kind, index }: { kind: number; index: boolean }) {
  const suit = Math.floor(kind / 9);
  const n = kind % 9;
  const mark = kind < 27 ? String(n + 1) : kind < 31 ? WINDS[kind - 27] : '';
  return (
    <svg viewBox="0 0 30 40" aria-hidden="true">
      {index && mark && (
        <text x="3.2" y="8.5" className="mj-index">
          {mark}
        </text>
      )}
      {suit === 0 && (
        <>
          <text x="15" y="18.5" fontSize="15" fill="#0f172a">
            {HAN[n]}
          </text>
          <text x="15" y="35" fontSize="15" fill="#c81e1e">
            萬
          </text>
        </>
      )}
      {suit === 1 &&
        SPOTS[n].map(([x, y], i) => {
          const r = n === 0 ? 9 : n < 4 ? 5 : 3.9;
          return (
            <g key={i} transform={`translate(${15 + (x - 1) * 8.4} ${21 + (y - 1) * 10.5})`}>
              <circle r={r} fill={n === 0 ? '#dc2626' : TINTS[(i + n) % 3]} />
              <circle r={r * 0.45} fill="#fffdf4" />
              <circle r={r * 0.2} fill="#0f172a" />
            </g>
          );
        })}
      {suit === 2 &&
        SPOTS[n].map(([x, y], i) => (
          <g key={i} transform={`translate(${15 + (x - 1) * 8} ${21 + (y - 1) * 11})`}>
            {n === 0 ? (
              <path d="M0 13V-3M0 -3C-9 -3 -9 -13 0 -12C9 -13 9 -3 0 -3M0 5L7 0M0 9L-7 4" fill="none" stroke="#15803d" strokeWidth="2.6" strokeLinecap="round" />
            ) : (
              <path d="M-1.7 -4.6H1.7V4.6H-1.7ZM-1.7 0H1.7" fill={i === 0 && n % 2 === 0 ? '#dc2626' : '#16a34a'} stroke="#fffdf4" strokeWidth=".7" />
            )}
          </g>
        ))}
      {kind >= 27 && kind < 33 && (
        <text x="15" y="29.5" fontSize="22" fill={kind === 31 ? '#c81e1e' : kind === 32 ? '#15803d' : '#1e3a8a'}>
          {HONORS[kind - 27]}
        </text>
      )}
      {kind === 33 && <path d="M7 9H23V33H7ZM10 12H20V30H10Z" fill="none" stroke="#1d4ed8" strokeWidth="1.8" />}
    </svg>
  );
}
