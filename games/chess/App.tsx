import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  PIECE_VALUES,
  applyChessMove,
  chooseChessAI,
  createChessState,
  findKing,
  getLegalMovesFrom,
  getMaterialAdvantage,
  type ChessDifficulty,
  type ChessMove,
  type ChessState,
  type Color,
  type PieceType,
  type PromotionType,
} from './engine';

interface ChessPrefs {
  mode: 'ai' | 'pvp';
  difficulty: ChessDifficulty;
  playerColor: Color;
  showHints: boolean;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const PROMO_CHOICES: PromotionType[] = ['q', 'r', 'b', 'n'];

function ChessPieceSvg({ type, color, className }: { type: PieceType; color: Color; className?: string }) {
  const isWhite = color === 'w';
  const fill = isWhite ? '#ffffff' : '#1e293b';
  const stroke = isWhite ? '#1e293b' : '#f8fafc';
  const detail = isWhite ? '#334155' : '#cbd5e1';

  return (
    <svg
      viewBox="0 0 45 45"
      className={className ?? 'chess-piece-svg'}
      aria-hidden="true"
    >
      <g
        fill={fill}
        stroke={stroke}
        strokeWidth={isWhite ? 1.7 : 1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {type === 'p' && (
          <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
        )}
        {type === 'r' && (
          <>
            <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
            <path d="M34 14l-3 3H14l-3-3" />
            <path d="M31 17v12.5H14V17" />
            <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
            <path d="M14 17h17M14 29.5h17" fill="none" stroke={detail} strokeWidth="1.2" />
          </>
        )}
        {type === 'n' && (
          <>
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
            <circle cx="15" cy="15.5" r="1.2" fill={stroke} stroke="none" />
          </>
        )}
        {type === 'b' && (
          <>
            <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" />
            <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
            <circle cx="22.5" cy="8" r="2.5" />
            <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" stroke={detail} strokeWidth="1.4" />
          </>
        )}
        {type === 'q' && (
          <>
            <circle cx="6" cy="12" r="2.3" />
            <circle cx="14" cy="9" r="2.3" />
            <circle cx="22.5" cy="8" r="2.3" />
            <circle cx="31" cy="9" r="2.3" />
            <circle cx="39" cy="12" r="2.3" />
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
            <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke={detail} strokeWidth="1.3" />
          </>
        )}
        {type === 'k' && (
          <>
            <path d="M22.5 11.63V6M20 8h5" fill="none" strokeWidth="2" />
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
            <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0" fill="none" stroke={detail} strokeWidth="1.3" />
          </>
        )}
      </g>
    </svg>
  );
}

function sortCaptured(pieces: PieceType[]): PieceType[] {
  return pieces.slice().sort((a, b) => PIECE_VALUES[b] - PIECE_VALUES[a]);
}

export function AppChess() {
  const t = useT();
  const [prefs, setPrefs] = useState<ChessPrefs>(() =>
    loadGamePrefs<ChessPrefs>('chess', {
      mode: 'ai',
      difficulty: 'medium',
      playerColor: 'w',
      showHints: true,
    }),
  );

  const saved = useSaved('chess');
  const [history, setHistory] = useState<ChessState[]>(() => saved.get<ChessState[]>('history', () => [createChessState()]));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [pendingPromo, setPendingPromo] = useState<ChessMove[] | null>(null);

  const state = history[history.length - 1];
  const aiColor: Color = prefs.playerColor === 'w' ? 'b' : 'w';
  const isAiTurn = prefs.mode === 'ai' && state.status === 'playing' && state.turn === aiColor;
  const flipped = prefs.mode === 'ai' && prefs.playerColor === 'b';

  const restart = useCallback(() => {
    setHistory([createChessState()]);
    setSelected(null);
    setPendingPromo(null);
    sfx.tap();
  }, []);

  const updatePrefs = (patch: Partial<ChessPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('chess', next);
    if (
      (patch.mode && patch.mode !== prefs.mode) ||
      (patch.playerColor && patch.playerColor !== prefs.playerColor)
    ) {
      setHistory([createChessState()]);
      setSelected(null);
      setPendingPromo(null);
    }
  };

  const recordFinish = useCallback(
    (next: ChessState) => {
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
      recordGameResult('chess', { won, score: next.fullMoveNumber });
    },
    [prefs.mode, prefs.playerColor],
  );

  const commitMove = useCallback(
    (move: ChessMove) => {
      setHistory((prev) => {
        const curr = prev[prev.length - 1];
        if (curr.status !== 'playing') return prev;
        const next = applyChessMove(curr, move);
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
      setPendingPromo(null);
    },
    [recordFinish],
  );

  // AI turn effect
  useEffect(() => {
    if (!isAiTurn) return;
    const id = window.setTimeout(() => {
      const pick = chooseChessAI(state, prefs.difficulty);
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
    const map = new Map<string, ChessMove[]>();
    for (const m of legalMovesFromSelected) {
      const key = `${m.to[0]},${m.to[1]}`;
      const list = map.get(key) ?? [];
      list.push(m);
      map.set(key, list);
    }
    return map;
  }, [legalMovesFromSelected]);

  const checkedKing = useMemo(() => {
    if (!state.inCheck) return null;
    return findKing(state.board, state.turn);
  }, [state.board, state.inCheck, state.turn]);

  const handleSquareClick = (r: number, c: number) => {
    if (state.status !== 'playing' || isAiTurn || pendingPromo) return;

    const targetMoves = targetMoveMap.get(`${r},${c}`);
    if (targetMoves && targetMoves.length > 0) {
      if (targetMoves.length > 1) {
        setPendingPromo(targetMoves);
        return;
      }
      commitMove(targetMoves[0]);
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
    setPendingPromo(null);
    sfx.tap();
    setHistory((prev) => {
      if (prev.length <= 1) return prev;
      if (prefs.mode === 'ai') {
        // Step back to human's turn if possible
        const steps = prev.length >= 3 && prev[prev.length - 1].turn === prefs.playerColor ? 2 : 1;
        return prev.slice(0, Math.max(1, prev.length - steps));
      }
      return prev.slice(0, prev.length - 1);
    });
  };

  const materialAdv = useMemo(() => getMaterialAdvantage(state.board), [state.board]);
  const bestWins = loadGameStat('chess').wins;

  const diffLabel = (d: ChessDifficulty) =>
    d === 'easy' ? t('ui.easy') : d === 'medium' ? t('ui.medium') : t('ui.hard');

  const statusText = (() => {
    if (state.status === 'checkmate') {
      if (prefs.mode === 'ai') {
        return state.winner === prefs.playerColor
          ? `${t('ui.checkmate')} — ${t('ui.youWin')}`
          : `${t('ui.checkmate')} — ${t('ui.aiWins')}`;
      }
      return `${t('ui.checkmate')} — ${t('ui.winnerWins', { winner: state.winner === 'w' ? t('ui.white') : t('ui.black') })}`;
    }
    if (state.status === 'stalemate') return `${t('ui.draw')} — ${t('ui.stalemate')}`;
    if (state.status === 'draw-50' || state.status === 'draw-material') return t('ui.draw');
    const side = state.turn === 'w' ? t('ui.white') : t('ui.black');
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
        : t('ui.winnerWins', { winner: state.winner === 'w' ? t('ui.white') : t('ui.black') })
      : state.status === 'stalemate'
        ? t('ui.stalemate')
        : t('ui.draw');

  const bannerSub =
    state.status === 'checkmate'
      ? t('ui.movesCount', { moves: state.fullMoveNumber })
      : state.status === 'stalemate'
        ? t('ui.noMovesLeft')
        : state.status === 'draw-50'
          ? '50 moves without capture or pawn advance.'
          : 'Insufficient material to force checkmate.';

  const topColor: Color = flipped ? 'w' : 'b';
  const bottomColor: Color = flipped ? 'b' : 'w';

  const topCaptured = topColor === 'w' ? sortCaptured(state.capturedByWhite) : sortCaptured(state.capturedByBlack);
  const bottomCaptured =
    bottomColor === 'w' ? sortCaptured(state.capturedByWhite) : sortCaptured(state.capturedByBlack);

  const topAdv = topColor === 'w' ? materialAdv : -materialAdv;
  const bottomAdv = bottomColor === 'w' ? materialAdv : -materialAdv;

  const displayRows = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const displayCols = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  useSave('chess', history.length > 1 && state.status === 'playing', { history: history });
  return (
    <GameShell
      title="Chess"
      accent="#4f46e5"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Turn', value: state.turn === 'w' ? t('ui.white') : t('ui.black') },
        { label: 'Move', value: state.fullMoveNumber },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="chess-controls">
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
            className="btn-secondary chess-undo-btn"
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
              {(['easy', 'medium', 'hard'] as ChessDifficulty[]).map((d) => (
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
                aria-pressed={prefs.playerColor === 'w'}
                onClick={() => updatePrefs({ playerColor: 'w' })}
              >
                {t('ui.white')}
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
            Classic 8×8 Chess with full standard rules: castling, en passant, pawn promotion, checkmate,
            stalemate, 50-move draw, and insufficient material detection.
          </p>
          <ul>
            <li><strong>Move:</strong> Tap a piece to see its legal moves, then tap a destination square.</li>
            <li><strong>Castling:</strong> Select your King and tap two squares toward an unmoved Rook.</li>
            <li><strong>Promotion:</strong> Advance a pawn to the far rank to promote it to a Queen, Rook, Bishop, or Knight.</li>
          </ul>
        </>
      }
    >
      <div className={`chess-status${state.inCheck && state.status === 'playing' ? ' in-check' : ''}`}>
        {statusText}
      </div>

      <div className="chess-player-bar">
        <div className="chess-player-label">
          <span className={`chess-swatch ${topColor}`} />
          <span>
            {prefs.mode === 'ai'
              ? topColor === aiColor
                ? `${t('ui.ai')} (${diffLabel(prefs.difficulty)})`
                : t('ui.you')
              : topColor === 'w'
                ? t('ui.white')
                : t('ui.black')}
          </span>
          {topAdv > 0 && <span className="chess-adv">+{topAdv}</span>}
        </div>
        <div className="chess-captured">
          {topCaptured.map((t, i) => (
            <ChessPieceSvg
              key={`${t}-${i}`}
              type={t}
              color={topColor === 'w' ? 'b' : 'w'}
              className="chess-cap-svg"
            />
          ))}
        </div>
      </div>

      <div className="chess-board-wrap">
        <div className="chess-grid" role="grid" aria-label="Chess board">
          {displayRows.flatMap((r, visualR) =>
            displayCols.map((c, visualC) => {
              const piece = state.board[r][c];
              const isLight = (r + c) % 2 === 0;
              const isSelected = selected?.[0] === r && selected?.[1] === c;
              const isLastFrom = state.lastMove?.from[0] === r && state.lastMove?.from[1] === c;
              const isLastTo = state.lastMove?.to[0] === r && state.lastMove?.to[1] === c;
              const isCheckSq = checkedKing?.[0] === r && checkedKing?.[1] === c;
              const targetMoves = targetMoveMap.get(`${r},${c}`);
              const isLegalTarget = Boolean(targetMoves && targetMoves.length > 0);
              const isCaptureTarget = Boolean(
                isLegalTarget && (piece !== null || targetMoves?.[0]?.isEnPassant),
              );

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={[
                    'chess-sq',
                    isLight ? 'light' : 'dark',
                    isLastFrom || isLastTo ? 'last-move' : '',
                    isSelected ? 'selected' : '',
                    isCheckSq ? 'in-check' : '',
                    isLegalTarget ? 'legal' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleSquareClick(r, c)}
                  aria-label={`${FILES[c]}${8 - r}${piece ? ` ${piece.color === 'w' ? 'White' : 'Black'} ${piece.type}` : ''}`}
                >
                  {visualC === 0 && <span className="chess-coord rank">{8 - r}</span>}
                  {visualR === 7 && <span className="chess-coord file">{FILES[c]}</span>}

                  {piece && <ChessPieceSvg type={piece.type} color={piece.color} />}

                  {prefs.showHints && isLegalTarget && !isCaptureTarget && (
                    <span className="chess-hint-dot" />
                  )}
                  {prefs.showHints && isLegalTarget && isCaptureTarget && (
                    <span className="chess-hint-ring" />
                  )}
                </button>
              );
            }),
          )}
        </div>

        {pendingPromo && (
          <div className="chess-promo-overlay" role="dialog" aria-label={t('ui.choosePromotion')}>
            <div className="chess-promo-card">
              <div className="chess-promo-title">{t('ui.choosePromotion')}</div>
              <div className="chess-promo-options">
                {PROMO_CHOICES.map((promoType) => {
                  const move = pendingPromo.find((m) => m.promotion === promoType);
                  if (!move) return null;
                  return (
                    <button
                      key={promoType}
                      type="button"
                      className="chess-promo-btn"
                      onClick={() => commitMove(move)}
                      aria-label={`Promote to ${promoType}`}
                    >
                      <ChessPieceSvg type={promoType} color={state.turn} />
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setPendingPromo(null)}
              >
                {t('ui.cancel')}
              </button>
            </div>
          </div>
        )}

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

      <div className="chess-player-bar">
        <div className="chess-player-label">
          <span className={`chess-swatch ${bottomColor}`} />
          <span>
            {prefs.mode === 'ai'
              ? bottomColor === aiColor
                ? `${t('ui.ai')} (${diffLabel(prefs.difficulty)})`
                : t('ui.you')
              : bottomColor === 'w'
                ? t('ui.white')
                : t('ui.black')}
          </span>
          {bottomAdv > 0 && <span className="chess-adv">+{bottomAdv}</span>}
        </div>
        <div className="chess-captured">
          {bottomCaptured.map((t, i) => (
            <ChessPieceSvg
              key={`${t}-${i}`}
              type={t}
              color={bottomColor === 'w' ? 'b' : 'w'}
              className="chess-cap-svg"
            />
          ))}
        </div>
      </div>
    </GameShell>
  );
}
