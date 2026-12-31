import { useState } from 'react';
import type { TutorialSpec } from '../../shared/tutorial';
import { applyHnefataflMove, createHnefataflState, getValidMovesFrom, isCorner, isThrone, type TaflMove, type TaflPiece } from './engine';

const N = 7;
const at = (r: number, c: number) => r * N + c;
const rows = (s: readonly number[]) => Array.from({ length: N }, (_, r) => s.slice(r * N, r * N + N) as TaflPiece[]);

/** The board after a defender's move; the attackers wait during the tutorial. */
export function play(s: readonly number[], { from, to }: TaflMove): number[] {
  return applyHnefataflMove({ ...createHnefataflState(N), board: rows(s), turn: 'defenders' }, { from, to }).board.flat();
}

const START: number[] = Array(N * N).fill(0);
for (const [r, c, piece] of [[3, 3, 3], [1, 5, 2], [4, 1, 2], [1, 4, 1], [5, 5, 1], [6, 2, 1]]) START[at(r, c)] = piece;

export const MOVES: TaflMove[] = [
  { from: [4, 1], to: [1, 1] },
  { from: [1, 1], to: [1, 3] },
  { from: [3, 3], to: [3, 6] },
  { from: [3, 6], to: [0, 6] },
];
const TEXTS = ['tut.hnefatafl.1', 'tut.hnefatafl.2', 'tut.hnefatafl.3', 'tut.hnefatafl.4'] as const;

let board = START;
const steps = MOVES.map((move, k) => {
  const next = play(board, move);
  const goal = next.flatMap((v, i) => (v === board[i] ? [] : [[i, v] as const]));
  board = next;
  return { text: TEXTS[k], goal };
});

function Board({ s, set, step }: { s: number[]; set: (next: number[]) => void; step: number }) {
  const [sel, setSel] = useState(-1);
  const move = MOVES[step];
  const [from, to] = [at(...move.from), at(...move.to)];
  const finished = s[from] === 0;
  const targets = sel < 0 ? [] : getValidMovesFrom(rows(s), N, Math.floor(sel / N), sel % N).map(([r, c]) => at(r, c));
  return (
    <div className="tafl-board-wrap">
      <div className="tafl-grid" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
        {s.map((piece, i) => {
          const [r, c] = [Math.floor(i / N), i % N];
          const corner = isCorner(N, r, c);
          const throne = isThrone(N, r, c);
          return (
            <button
              key={i}
              type="button"
              aria-label={`${r + 1}, ${c + 1}: ${['–', '●', '○', '♛'][piece]}`}
              className={`tafl-cell${(r + c) % 2 ? ' alt' : ''}${corner ? ' corner' : ''}${throne ? ' throne' : ''}${i === sel ? ' selected' : ''}${targets.includes(i) ? ' valid-dest' : ''}${!finished && i === (sel === from ? to : from) ? ' tut-mark' : ''}`}
              onClick={() => {
                if (targets.includes(i)) {
                  set(play(s, { from: [Math.floor(sel / N), sel % N], to: [r, c] }));
                  setSel(-1);
                } else setSel(piece > 1 && i !== sel ? i : -1);
              }}
            >
              {corner && !piece && <span className="tafl-marker">✦</span>}
              {throne && !piece && <span className="tafl-marker">❖</span>}
              {targets.includes(i) && <span className="tafl-dest-dot" />}
              {piece > 0 && <span className={`tafl-piece ${['', 'attacker', 'defender', 'king'][piece]}`}>{piece === 3 ? '♛' : ''}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const TUTORIAL: TutorialSpec = { start: START, steps, Board };
