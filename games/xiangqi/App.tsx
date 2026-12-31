import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  XIANGQI_CHARS,
  XIANGQI_COLS,
  XIANGQI_ENGLISH,
  XIANGQI_PIECE_VALUES,
  XIANGQI_ROWS,
  applyXiangqiMove,
  chooseXiangqiAI,
  createXiangqiState,
  findGeneral,
  getLegalMovesFrom,
  getMaterialAdvantage,
  type XiangqiColor,
  type XiangqiDifficulty,
  type XiangqiMove,
  type XiangqiPieceType,
  type XiangqiState,
} from './engine';

interface XiangqiPrefs {
  mode: 'ai' | 'pvp';
  difficulty: XiangqiDifficulty;
  playerColor: XiangqiColor;
  showHints: boolean;
  englishLabels: boolean;
}

const MARK_POINTS: ReadonlyArray<[number, number]> = [
  [2, 1],
  [2, 7],
  [7, 1],
  [7, 7],
  [3, 0],
  [3, 2],
  [3, 4],
  [3, 6],
  [3, 8],
  [6, 0],
  [6, 2],
  [6, 4],
  [6, 6],
  [6, 8],
];

function RegistrationMark({ r, c }: { r: number; c: number }) {
  const cx = c * 100 + 50;
  const cy = r * 100 + 50;
  const g = 10;
  const l = 16;
  const paths: string[] = [];

  if (c > 0) {
    paths.push(`M ${cx - g - l} ${cy - g} H ${cx - g} V ${cy - g - l}`);
    paths.push(`M ${cx - g - l} ${cy + g} H ${cx - g} V ${cy + g + l}`);
  }
  if (c < XIANGQI_COLS - 1) {
    paths.push(`M ${cx + g + l} ${cy - g} H ${cx + g} V ${cy - g - l}`);
    paths.push(`M ${cx + g + l} ${cy + g} H ${cx + g} V ${cy + g + l}`);
  }

  return <path d={paths.join(' ')} fill="none" stroke="#5c3a1e" strokeWidth="2.4" />;
}

function XiangqiBoardSvg({ flipped }: { flipped: boolean }) {
  return (
    <svg
      className="xq-board-svg"
      viewBox="0 0 900 1000"
      aria-hidden="true"
    >
      {/* Outer decorative border */}
      <rect
        x="38"
        y="38"
        width="824"
        height="924"
        fill="none"
        stroke="#5c3a1e"
        strokeWidth="4.5"
      />
      <rect
        x="50"
        y="50"
        width="800"
        height="900"
        fill="none"
        stroke="#5c3a1e"
        strokeWidth="2.6"
      />

      {/* Horizontal rank lines */}
      {Array.from({ length: XIANGQI_ROWS }, (_, r) => (
        <line
          key={`h-${r}`}
          x1="50"
          y1={r * 100 + 50}
          x2="850"
          y2={r * 100 + 50}
          stroke="#5c3a1e"
          strokeWidth="2.4"
        />
      ))}

      {/* Inner vertical file lines broken at the river */}
      {Array.from({ length: XIANGQI_COLS - 2 }, (_, i) => {
        const x = (i + 1) * 100 + 50;
        return (
          <g key={`v-${i}`}>
            <line x1={x} y1="50" x2={x} y2="450" stroke="#5c3a1e" strokeWidth="2.4" />
            <line x1={x} y1="550" x2={x} y2="950" stroke="#5c3a1e" strokeWidth="2.4" />
          </g>
        );
      })}

      {/* Palace diagonal X lines */}
      <g stroke="#5c3a1e" strokeWidth="2.4">
        <line x1="350" y1="50" x2="550" y2="250" />
        <line x1="550" y1="50" x2="350" y2="250" />
        <line x1="350" y1="750" x2="550" y2="950" />
        <line x1="550" y1="750" x2="350" y2="950" />
      </g>

      {/* Cannon & Soldier registration marks */}
      {MARK_POINTS.map(([r, c]) => (
        <RegistrationMark key={`m-${r}-${c}`} r={r} c={c} />
      ))}

      {/* River band */}
      <rect x="52" y="452" width="796" height="96" fill="rgba(180, 130, 70, 0.14)" />
      <text
        x="245"
        y="516"
        textAnchor="middle"
        className="xq-river-text"
      >
        {flipped ? '漢 界' : '楚 河'}
      </text>
      <text
        x="655"
        y="516"
        textAnchor="middle"
        className="xq-river-text"
      >
        {flipped ? '楚 河' : '漢 界'}
      </text>
    </svg>
  );
}

function XiangqiDisc({
  type,
  color,
  englishLabels,
  small = false,
}: {
  type: XiangqiPieceType;
  color: XiangqiColor;
  englishLabels: boolean;
  small?: boolean;
}) {
  const char = XIANGQI_CHARS[color][type];
  const eng = XIANGQI_ENGLISH[type].short;
  return (
    <span className={`xq-disc ${color === 'r' ? 'red' : 'black'}${small ? ' small' : ''}`}>
      <span className="xq-disc-ring">
        {englishLabels ? (
          <span className="xq-disc-eng">{eng}</span>
        ) : (
          <span className="xq-disc-char">{char}</span>
        )}
      </span>
    </span>
  );
}

function sortCaptured(pieces: XiangqiPieceType[]): XiangqiPieceType[] {
  return pieces.slice().sort((a, b) => XIANGQI_PIECE_VALUES[b] - XIANGQI_PIECE_VALUES[a]);
}

export function AppXiangqi() {
  const t = useT();
  const [prefs, setPrefs] = useState<XiangqiPrefs>(() =>
    loadGamePrefs<XiangqiPrefs>('xiangqi', {
      mode: 'ai',
      difficulty: 'medium',
      playerColor: 'r',
      showHints: true,
      englishLabels: false,
    }),
  );

  const saved = useSaved('xiangqi');
  const [history, setHistory] = useState<XiangqiState[]>(() => saved.get<XiangqiState[]>('history', () => [createXiangqiState()]));
  const [selected, setSelected] = useState<[number, number] | null>(null);

  const state = history[history.length - 1];
  const aiColor: XiangqiColor = prefs.playerColor === 'r' ? 'b' : 'r';
  const isAiTurn = prefs.mode === 'ai' && state.status === 'playing' && state.turn === aiColor;
  const flipped = prefs.mode === 'ai' && prefs.playerColor === 'b';

  const restart = useCallback(() => {
    setHistory([createXiangqiState()]);
    setSelected(null);
    sfx.tap();
  }, []);

  const updatePrefs = (patch: Partial<XiangqiPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('xiangqi', next);
    if (
      (patch.mode && patch.mode !== prefs.mode) ||
      (patch.playerColor && patch.playerColor !== prefs.playerColor)
    ) {
      setHistory([createXiangqiState()]);
      setSelected(null);
    }
  };

  const recordFinish = useCallback(
    (next: XiangqiState) => {
      if (next.status === 'playing') return;
      const won =
        next.status === 'checkmate' &&
        (prefs.mode === 'ai' ? next.winner === prefs.playerColor : true);
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      recordGameResult('xiangqi', { won, score: next.moveCount });
    },
    [prefs.mode, prefs.playerColor],
  );

  const commitMove = useCallback(
    (move: XiangqiMove) => {
      setHistory((prev) => {
        const curr = prev[prev.length - 1];
        if (curr.status !== 'playing') return prev;
        const next = applyXiangqiMove(curr, move);
        if (next === curr) return prev;
        if (move.captured) {
          sfx.merge();
          vibrate(16);
        } else {
          sfx.flip();
          vibrate(10);
        }
        recordFinish(next);
        return [...prev, next];
      });
      setSelected(null);
    },
    [recordFinish],
  );

  useEffect(() => {
    if (!isAiTurn) return;
    const id = window.setTimeout(() => {
      const pick = chooseXiangqiAI(state, prefs.difficulty);
      if (!pick) return;
      commitMove(pick);
    }, 260);
    return () => window.clearTimeout(id);
  }, [isAiTurn, state, prefs.difficulty, commitMove]);

  const legalMovesFromSelected = useMemo(() => {
    if (!selected || isAiTurn || state.status !== 'playing') return [];
    return getLegalMovesFrom(state, selected[0], selected[1]);
  }, [selected, isAiTurn, state]);

  const targetMoveMap = useMemo(() => {
    const map = new Map<string, XiangqiMove>();
    for (const m of legalMovesFromSelected) {
      map.set(`${m.to[0]},${m.to[1]}`, m);
    }
    return map;
  }, [legalMovesFromSelected]);

  const checkedGeneral = useMemo(() => {
    if (!state.inCheck) return null;
    return findGeneral(state.board, state.turn);
  }, [state.board, state.inCheck, state.turn]);

  const handlePointClick = (r: number, c: number) => {
    if (state.status !== 'playing' || isAiTurn) return;

    const targetMove = targetMoveMap.get(`${r},${c}`);
    if (targetMove) {
      commitMove(targetMove);
      return;
    }

    const clickedPiece = state.board[r][c];
    if (clickedPiece && clickedPiece.color === state.turn) {
      if (selected && selected[0] === r && selected[1] === c) {
        setSelected(null);
      } else {
        setSelected([r, c]);
        sfx.tap();
      }
    } else {
      setSelected(null);
    }
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    setSelected(null);
    sfx.tap();
    setHistory((prev) => {
      if (prev.length <= 1) return prev;
      if (prefs.mode === 'ai') {
        const steps = prev.length >= 3 && prev[prev.length - 1].turn === prefs.playerColor ? 2 : 1;
        return prev.slice(0, Math.max(1, prev.length - steps));
      }
      return prev.slice(0, prev.length - 1);
    });
  };

  const materialAdv = useMemo(() => getMaterialAdvantage(state.board), [state.board]);
  const bestWins = loadGameStat('xiangqi').wins;

  const diffLabel = (d: XiangqiDifficulty) =>
    d === 'easy' ? t('ui.easy') : d === 'medium' ? t('ui.medium') : t('ui.hard');

  const statusText = (() => {
    if (state.status === 'checkmate') {
      if (prefs.mode === 'ai') {
        return state.winner === prefs.playerColor
          ? `${t('ui.checkmate')} — ${t('ui.youWin')}`
          : `${t('ui.checkmate')} — ${t('ui.aiWins')}`;
      }
      return `${t('ui.checkmate')} — ${t('ui.winnerWins', { winner: state.winner === 'r' ? t('ui.red') : t('ui.black') })}`;
    }
    if (state.status === 'stalemate') return t('ui.stalemate');
    if (state.status === 'draw-moves') return t('ui.draw');
    const side = state.turn === 'r' ? t('ui.red') : t('ui.black');
    const checkSuffix = state.inCheck ? ` (${t('ui.inCheck')})` : '';
    if (prefs.mode === 'ai') {
      return state.turn === prefs.playerColor
        ? `${t('ui.yourTurn')} (${side})${checkSuffix}`
        : `${t('ui.aiThinking')}${checkSuffix}`;
    }
    return `${t('ui.turnOf', { player: side })}${checkSuffix}`;
  })();

  const bannerTitle =
    state.status === 'checkmate'
      ? prefs.mode === 'ai'
        ? state.winner === prefs.playerColor
          ? t('ui.youWin')
          : t('ui.aiWins')
        : t('ui.winnerWins', { winner: state.winner === 'r' ? t('ui.red') : t('ui.black') })
      : state.status === 'stalemate'
        ? t('ui.stalemate')
        : t('ui.draw');

  const bannerSub =
    state.status === 'checkmate'
      ? t('ui.movesCount', { moves: state.moveCount })
      : state.status === 'stalemate'
        ? t('ui.noMovesLeft')
        : t('ui.draw');

  const topColor: XiangqiColor = flipped ? 'r' : 'b';
  const bottomColor: XiangqiColor = flipped ? 'b' : 'r';

  const topCaptured = topColor === 'r' ? sortCaptured(state.capturedByRed) : sortCaptured(state.capturedByBlack);
  const bottomCaptured = bottomColor === 'r' ? sortCaptured(state.capturedByRed) : sortCaptured(state.capturedByBlack);

  const topAdv = topColor === 'r' ? materialAdv : -materialAdv;
  const bottomAdv = bottomColor === 'r' ? materialAdv : -materialAdv;

  const displayRows = flipped
    ? [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
    : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const displayCols = flipped
    ? [8, 7, 6, 5, 4, 3, 2, 1, 0]
    : [0, 1, 2, 3, 4, 5, 6, 7, 8];

  useSave('xiangqi', history.length > 1 && state.status === 'playing', { history: history });
  return (
    <GameShell
      title="Xiangqi"
      accent="#b91c1c"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Turn', value: state.turn === 'r' ? t('ui.red') : t('ui.black') },
        { label: 'Move', value: state.moveCount },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="xq-controls">
          <div className="seg-group" role="group" aria-label={t('ui.mode')}>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.mode === 'ai'}
              onClick={() => updatePrefs({ mode: 'ai' })}
            >
              {t('ui.vsAi')}
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={prefs.mode === 'pvp'}
              onClick={() => updatePrefs({ mode: 'pvp' })}
            >
              {t('ui.twoPlayers')}
            </button>
          </div>
          <button
            type="button"
            className="btn-secondary xq-undo-btn"
            onClick={handleUndo}
            disabled={history.length <= 1 || isAiTurn}
          >
            {t('ui.undo')}
          </button>
        </div>
      }
      onRestart={restart}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.difficulty')}</span>
            <div className="seg-group">
              {(['easy', 'medium', 'hard'] as XiangqiDifficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.difficulty === d}
                  onClick={() => updatePrefs({ difficulty: d })}
                >
                  {diffLabel(d)}
                </button>
              ))}
            </div>
          </div>
          <div className="setting-row">
            <span>{t('ui.playAs')}</span>
            <div className="seg-group">
              <button
                type="button"
                className="seg-btn"
                aria-pressed={prefs.playerColor === 'r'}
                onClick={() => updatePrefs({ playerColor: 'r' })}
              >
                {t('ui.red')}
              </button>
              <button
                type="button"
                className="seg-btn"
                aria-pressed={prefs.playerColor === 'b'}
                onClick={() => updatePrefs({ playerColor: 'b' })}
              >
                {t('ui.black')}
              </button>
            </div>
          </div>
          <label className="setting-row setting-toggle">
            <span>English piece labels</span>
            <input
              type="checkbox"
              checked={prefs.englishLabels}
              onChange={(e) => updatePrefs({ englishLabels: e.target.checked })}
            />
          </label>
          <label className="setting-row setting-toggle">
            <span>{t('ui.showLegalMoves')}</span>
            <input
              type="checkbox"
              checked={prefs.showHints}
              onChange={(e) => updatePrefs({ showHints: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>
            Classic 9×10 Chinese Chess (Xiangqi). Pieces sit on the line intersections. Red moves first.
          </p>
          <ul>
            <li><strong>General (帥/將):</strong> Moves 1 step orthogonally inside the 3×3 Palace. Generals may never face each other on an open file (Flying General rule).</li>
            <li><strong>Advisor (仕/士):</strong> Moves 1 step diagonally inside the Palace.</li>
            <li><strong>Elephant (相/象):</strong> Moves 2 steps diagonally, blocked if the center point is occupied, and cannot cross the River.</li>
            <li><strong>Horse (傌/馬):</strong> Moves in an L-shape, blocked if the adjacent orthogonal point is occupied.</li>
            <li><strong>Chariot (俥/車):</strong> Slides any distance orthogonally.</li>
            <li><strong>Cannon (炮/包):</strong> Moves orthogonally like a Chariot, but must jump over exactly 1 piece to capture.</li>
            <li><strong>Soldier (兵/卒):</strong> Moves 1 step forward; after crossing the River, may also move 1 step sideways.</li>
          </ul>
        </>
      }
    >
      <div className={`xq-status${state.inCheck && state.status === 'playing' ? ' in-check' : ''}`}>
        {statusText}
      </div>

      <div className="xq-player-bar">
        <div className="xq-player-label">
          <span className={`xq-swatch ${topColor}`} />
          <span>
            {prefs.mode === 'ai'
              ? topColor === aiColor
                ? `${t('ui.ai')} (${diffLabel(prefs.difficulty)})`
                : t('ui.you')
              : topColor === 'r'
                ? t('ui.red')
                : t('ui.black')}
          </span>
          {topAdv > 0 && <span className="xq-adv">+{topAdv}</span>}
        </div>
        <div className="xq-captured">
          {topCaptured.map((t, i) => (
            <XiangqiDisc
              key={`${t}-${i}`}
              type={t}
              color={topColor === 'r' ? 'b' : 'r'}
              englishLabels={prefs.englishLabels}
              small
            />
          ))}
        </div>
      </div>

      <div className="xq-board-wrap">
        <div className="xq-board-inner">
          <XiangqiBoardSvg flipped={flipped} />
          <div className="xq-grid" role="grid" aria-label="Xiangqi board">
            {displayRows.flatMap((r) =>
              displayCols.map((c) => {
                const piece = state.board[r][c];
                const isSelected = selected?.[0] === r && selected?.[1] === c;
                const isLastFrom = state.lastMove?.from[0] === r && state.lastMove?.from[1] === c;
                const isLastTo = state.lastMove?.to[0] === r && state.lastMove?.to[1] === c;
                const isCheckSq = checkedGeneral?.[0] === r && checkedGeneral?.[1] === c;
                const isLegalTarget = targetMoveMap.has(`${r},${c}`);
                const isCaptureTarget = isLegalTarget && piece !== null;

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className={[
                      'xq-pt',
                      isLastFrom || isLastTo ? 'last-move' : '',
                      isSelected ? 'selected' : '',
                      isCheckSq ? 'in-check' : '',
                      isLegalTarget ? 'legal' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => handlePointClick(r, c)}
                    aria-label={`Row ${r + 1} Col ${c + 1}${
                      piece
                        ? ` ${piece.color === 'r' ? 'Red' : 'Black'} ${XIANGQI_ENGLISH[piece.type].name}`
                        : ''
                    }`}
                  >
                    {piece && (
                      <XiangqiDisc
                        type={piece.type}
                        color={piece.color}
                        englishLabels={prefs.englishLabels}
                      />
                    )}
                    {prefs.showHints && isLegalTarget && !isCaptureTarget && (
                      <span className="xq-hint-dot" />
                    )}
                    {prefs.showHints && isLegalTarget && isCaptureTarget && (
                      <span className="xq-hint-ring" />
                    )}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        {state.status !== 'playing' && (
          <div className="board-banner">
            <h2>{bannerTitle}</h2>
            <p>{bannerSub}</p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={restart}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="xq-player-bar">
        <div className="xq-player-label">
          <span className={`xq-swatch ${bottomColor}`} />
          <span>
            {prefs.mode === 'ai'
              ? bottomColor === aiColor
                ? `${t('ui.ai')} (${diffLabel(prefs.difficulty)})`
                : t('ui.you')
              : bottomColor === 'r'
                ? t('ui.red')
                : t('ui.black')}
          </span>
          {bottomAdv > 0 && <span className="xq-adv">+{bottomAdv}</span>}
        </div>
        <div className="xq-captured">
          {bottomCaptured.map((t, i) => (
            <XiangqiDisc
              key={`${t}-${i}`}
              type={t}
              color={bottomColor === 'r' ? 'b' : 'r'}
              englishLabels={prefs.englishLabels}
              small
            />
          ))}
        </div>
      </div>
    </GameShell>
  );
}
