import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  HAND_ORDER,
  SHOGI_ENGLISH,
  SHOGI_KANJI,
  applyShogiMove,
  chooseShogiAI,
  createShogiState,
  findKing,
  getLegalDropsFor,
  getLegalMovesFrom,
  getMaterialAdvantage,
  type ShogiBaseType,
  type ShogiColor,
  type ShogiDifficulty,
  type ShogiHandType,
  type ShogiMove,
  type ShogiState,
} from './engine';

interface ShogiPrefs {
  mode: 'ai' | 'pvp';
  difficulty: ShogiDifficulty;
  playerColor: ShogiColor;
  showHints: boolean;
  englishLabels: boolean;
}

type Selection =
  | { kind: 'board'; r: number; c: number }
  | { kind: 'hand'; piece: ShogiHandType };

const FILE_LABELS = ['9', '8', '7', '6', '5', '4', '3', '2', '1'];
const RANK_LABELS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];

function getPieceLabel(
  type: ShogiBaseType,
  color: ShogiColor,
  promoted: boolean,
  englishLabels: boolean,
): string {
  if (englishLabels) {
    return promoted && SHOGI_ENGLISH[type].promotedShort
      ? SHOGI_ENGLISH[type].promotedShort!
      : SHOGI_ENGLISH[type].short;
  }
  if (type === 'k') return color === 'b' ? SHOGI_KANJI.k.senteKing! : SHOGI_KANJI.k.base;
  return promoted && SHOGI_KANJI[type].promoted
    ? SHOGI_KANJI[type].promoted!
    : SHOGI_KANJI[type].base;
}

function KomaPiece({
  type,
  color,
  promoted,
  rotated,
  englishLabels,
  className,
}: {
  type: ShogiBaseType;
  color: ShogiColor;
  promoted: boolean;
  rotated: boolean;
  englishLabels: boolean;
  className?: string;
}) {
  const gradId = useId();
  const label = getPieceLabel(type, color, promoted, englishLabels);
  return (
    <svg
      viewBox="0 0 100 100"
      className={`shogi-koma${rotated ? ' rotated' : ''}${promoted ? ' promoted' : ''}${className ? ` ${className}` : ''}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7df" />
          <stop offset="65%" stopColor="#f2d59b" />
          <stop offset="100%" stopColor="#dbb46c" />
        </linearGradient>
      </defs>
      <polygon
        points="50,6 84,22 92,94 8,94 16,22"
        fill={`url(#${gradId})`}
        stroke="#6b4418"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <text
        x="50"
        y={englishLabels ? '68' : '70'}
        textAnchor="middle"
        className={englishLabels ? 'shogi-koma-eng' : 'shogi-koma-kanji'}
        fill={promoted ? '#b91c1c' : '#1c1917'}
      >
        {label}
      </text>
    </svg>
  );
}

export function AppShogi() {
  const t = useT();
  const [prefs, setPrefs] = useState<ShogiPrefs>(() =>
    loadGamePrefs<ShogiPrefs>('shogi', {
      mode: 'ai',
      difficulty: 'medium',
      playerColor: 'b',
      showHints: true,
      englishLabels: false,
    }),
  );

  const saved = useSaved('shogi');
  const [history, setHistory] = useState<ShogiState[]>(() => saved.get<ShogiState[]>('history', () => [createShogiState()]));
  const [selection, setSelection] = useState<Selection | null>(null);
  const [pendingPromo, setPendingPromo] = useState<ShogiMove[] | null>(null);

  const state = history[history.length - 1];
  const aiColor: ShogiColor = prefs.playerColor === 'b' ? 'w' : 'b';
  const isAiTurn = prefs.mode === 'ai' && state.status === 'playing' && state.turn === aiColor;
  const flipped = prefs.mode === 'ai' && prefs.playerColor === 'w';

  const restart = useCallback(() => {
    setHistory([createShogiState()]);
    setSelection(null);
    setPendingPromo(null);
    sfx.tap();
  }, []);

  const updatePrefs = (patch: Partial<ShogiPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('shogi', next);
    if (
      (patch.mode && patch.mode !== prefs.mode) ||
      (patch.playerColor && patch.playerColor !== prefs.playerColor)
    ) {
      setHistory([createShogiState()]);
      setSelection(null);
      setPendingPromo(null);
    }
  };

  const recordFinish = useCallback(
    (next: ShogiState) => {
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
      recordGameResult('shogi', { won, score: next.moveCount });
    },
    [prefs.mode, prefs.playerColor],
  );

  const commitMove = useCallback(
    (move: ShogiMove) => {
      setHistory((prev) => {
        const curr = prev[prev.length - 1];
        if (curr.status !== 'playing') return prev;
        const next = applyShogiMove(curr, move);
        if (next === curr) return prev;
        if (move.kind === 'move' && move.captured) {
          sfx.merge();
          vibrate(16);
        } else if (move.kind === 'drop') {
          sfx.flag();
          vibrate(12);
        } else {
          sfx.flip();
          vibrate(10);
        }
        recordFinish(next);
        return [...prev, next];
      });
      setSelection(null);
      setPendingPromo(null);
    },
    [recordFinish],
  );

  useEffect(() => {
    if (!isAiTurn) return;
    const id = window.setTimeout(() => {
      const pick = chooseShogiAI(state, prefs.difficulty);
      if (!pick) return;
      commitMove(pick);
    }, 260);
    return () => window.clearTimeout(id);
  }, [isAiTurn, state, prefs.difficulty, commitMove]);

  const legalMovesForSelection = useMemo(() => {
    if (!selection || isAiTurn || state.status !== 'playing') return [];
    if (selection.kind === 'board') {
      return getLegalMovesFrom(state, selection.r, selection.c);
    }
    return getLegalDropsFor(state, selection.piece);
  }, [selection, isAiTurn, state]);

  const targetMoveMap = useMemo(() => {
    const map = new Map<string, ShogiMove[]>();
    for (const m of legalMovesForSelection) {
      const key = `${m.to[0]},${m.to[1]}`;
      const list = map.get(key) ?? [];
      list.push(m);
      map.set(key, list);
    }
    return map;
  }, [legalMovesForSelection]);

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
      if (selection?.kind === 'board' && selection.r === r && selection.c === c) {
        setSelection(null);
      } else {
        setSelection({ kind: 'board', r, c });
        sfx.tap();
      }
    } else {
      setSelection(null);
    }
  };

  const handleHandClick = (color: ShogiColor, piece: ShogiHandType) => {
    if (state.status !== 'playing' || isAiTurn || pendingPromo) return;
    if (color !== state.turn || state.hands[color][piece] <= 0) return;

    if (selection?.kind === 'hand' && selection.piece === piece) {
      setSelection(null);
    } else {
      setSelection({ kind: 'hand', piece });
      sfx.tap();
    }
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    setSelection(null);
    setPendingPromo(null);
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

  const materialAdv = useMemo(
    () => getMaterialAdvantage(state.board, state.hands),
    [state.board, state.hands],
  );
  const bestWins = loadGameStat('shogi').wins;

  const diffLabel = (d: ShogiDifficulty) =>
    d === 'easy' ? t('ui.easy') : d === 'medium' ? t('ui.medium') : t('ui.hard');

  const sideName = (c: ShogiColor) => (c === 'b' ? `${t('ui.sente')} (☗)` : `${t('ui.gote')} (☖)`);

  const statusText = (() => {
    if (state.status === 'checkmate') {
      if (prefs.mode === 'ai') {
        return state.winner === prefs.playerColor
          ? `${t('ui.checkmate')} — ${t('ui.youWin')}`
          : `${t('ui.checkmate')} — ${t('ui.aiWins')}`;
      }
      return `${t('ui.checkmate')} — ${t('ui.winnerWins', { winner: state.winner === 'b' ? t('ui.sente') : t('ui.gote') })}`;
    }
    if (state.status === 'stalemate') return t('ui.stalemate');
    const side = sideName(state.turn);
    const checkSuffix = state.inCheck ? ` (${t('ui.inCheck')})` : '';
    if (prefs.mode === 'ai') {
      return state.turn === prefs.playerColor
        ? `${t('ui.yourTurn')} — ${side}${checkSuffix}`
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
        : t('ui.winnerWins', { winner: state.winner === 'b' ? t('ui.sente') : t('ui.gote') })
      : t('ui.stalemate');

  const bannerSub =
    state.status === 'checkmate'
      ? t('ui.movesCount', { moves: state.moveCount })
      : t('ui.noMovesLeft');

  const topColor: ShogiColor = flipped ? 'b' : 'w';
  const bottomColor: ShogiColor = flipped ? 'w' : 'b';

  const topAdv = topColor === 'b' ? materialAdv : -materialAdv;
  const bottomAdv = bottomColor === 'b' ? materialAdv : -materialAdv;

  const displayRows = flipped ? [8, 7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const displayCols = flipped ? [8, 7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7, 8];

  const renderKomadai = (color: ShogiColor, adv: number, isTop: boolean) => {
    const hand = state.hands[color];
    const canDropFrom = state.status === 'playing' && !isAiTurn && state.turn === color;
    const heldPieces = HAND_ORDER.filter((pt) => hand[pt] > 0);

    return (
      <div className={`shogi-komadai${canDropFrom ? ' active-turn' : ''}`}>
        <div className="shogi-player-label">
          <span className={`shogi-swatch ${color}`} />
          <span>
            {prefs.mode === 'ai'
              ? color === aiColor
                ? `${t('ui.ai')} (${diffLabel(prefs.difficulty)})`
                : `${t('ui.you')} (${color === 'b' ? '☗' : '☖'})`
              : sideName(color)}
          </span>
          {adv > 0 && <span className="shogi-adv">+{adv}</span>}
        </div>
        <div className="shogi-hand" aria-label={`${color === 'b' ? 'Sente' : 'Gote'} pieces in hand`}>
          {heldPieces.length === 0 ? (
            <span className="shogi-hand-empty">In hand: none</span>
          ) : (
            heldPieces.map((pt) => {
              const count = hand[pt];
              const isSelected =
                canDropFrom && selection?.kind === 'hand' && selection.piece === pt;
              return (
                <button
                  key={pt}
                  type="button"
                  className={`shogi-hand-btn${isSelected ? ' selected' : ''}`}
                  onClick={() => handleHandClick(color, pt)}
                  disabled={!canDropFrom}
                  aria-label={`Drop ${SHOGI_ENGLISH[pt].name} (${count} in hand)`}
                >
                  <KomaPiece
                    type={pt}
                    color={color}
                    promoted={false}
                    rotated={isTop}
                    englishLabels={prefs.englishLabels}
                    className="shogi-hand-koma"
                  />
                  {count > 1 && <span className="shogi-hand-count">{count}</span>}
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  };

  const pendingPiece =
    pendingPromo && pendingPromo[0].kind === 'move'
      ? state.board[pendingPromo[0].from[0]][pendingPromo[0].from[1]]
      : null;

  useSave('shogi', history.length > 1 && state.status === 'playing', { history: history });
  return (
    <GameShell
      title="Shogi"
      accent="#a16207"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Turn', value: state.turn === 'b' ? `${t('ui.sente')} ☗` : `${t('ui.gote')} ☖` },
        { label: 'Move', value: state.moveCount },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="shogi-controls">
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
            className="btn-secondary shogi-undo-btn"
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
              {(['easy', 'medium', 'hard'] as ShogiDifficulty[]).map((d) => (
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
                aria-pressed={prefs.playerColor === 'b'}
                onClick={() => updatePrefs({ playerColor: 'b' })}
              >
                {t('ui.sente')} (☗)
              </button>
              <button
                type="button"
                className="seg-btn"
                aria-pressed={prefs.playerColor === 'w'}
                onClick={() => updatePrefs({ playerColor: 'w' })}
              >
                {t('ui.gote')} (☖)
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
            Classic 9×9 Japanese Chess (Shogi). Sente (☗) moves first. Captured pieces join your hand (Komadai) and can be dropped back onto the board!
          </p>
          <ul>
            <li><strong>Promotion:</strong> Moving into, within, or out of the opponent’s 3-rank camp allows promotion (red Kanji). Promotion is mandatory when a piece would have no future legal moves.</li>
            <li><strong>Drops:</strong> Tap a captured piece in your hand tray, then tap any highlighted empty square to drop it unpromoted.</li>
            <li><strong>Drop Restrictions:</strong> You cannot drop a Pawn on a file that already has your unpromoted Pawn (<em>Nifu</em>), cannot drop where the piece cannot move, and cannot deliver immediate checkmate with a Pawn drop (<em>Uchifuzume</em>).</li>
          </ul>
        </>
      }
    >
      <div className={`shogi-status${state.inCheck && state.status === 'playing' ? ' in-check' : ''}`}>
        {statusText}
      </div>

      {renderKomadai(topColor, topAdv, true)}

      <div className="shogi-board-wrap">
        <div className="shogi-board-frame">
          <div className="shogi-file-header" aria-hidden="true">
            {displayCols.map((c) => (
              <span key={c}>{FILE_LABELS[c]}</span>
            ))}
          </div>

          <div className="shogi-board-main">
            <div className="shogi-grid" role="grid" aria-label="Shogi board">
              {/* 4 traditional hoshi (star points) at intersections of the promotion zones */}
              <span className="shogi-hoshi h1" aria-hidden="true" />
              <span className="shogi-hoshi h2" aria-hidden="true" />
              <span className="shogi-hoshi h3" aria-hidden="true" />
              <span className="shogi-hoshi h4" aria-hidden="true" />

              {displayRows.flatMap((r) =>
                displayCols.map((c) => {
                  const piece = state.board[r][c];
                  const isSelected =
                    selection?.kind === 'board' && selection.r === r && selection.c === c;
                  const isLastFrom =
                    state.lastMove?.kind === 'move' &&
                    state.lastMove.from[0] === r &&
                    state.lastMove.from[1] === c;
                  const isLastTo =
                    state.lastMove?.to[0] === r && state.lastMove?.to[1] === c;
                  const isCheckSq = checkedKing?.[0] === r && checkedKing?.[1] === c;
                  const targetMoves = targetMoveMap.get(`${r},${c}`);
                  const isLegalTarget = Boolean(targetMoves && targetMoves.length > 0);
                  const isDropTarget = Boolean(isLegalTarget && selection?.kind === 'hand');
                  const isCaptureTarget = Boolean(isLegalTarget && piece !== null);
                  const rotated = piece ? piece.color === topColor : false;

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      className={[
                        'shogi-sq',
                        isLastFrom || isLastTo ? 'last-move' : '',
                        isSelected ? 'selected' : '',
                        isCheckSq ? 'in-check' : '',
                        isDropTarget ? 'drop-target' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => handleSquareClick(r, c)}
                      aria-label={`${FILE_LABELS[c]}${RANK_LABELS[r]}${
                        piece
                          ? ` ${piece.color === 'b' ? 'Sente' : 'Gote'} ${
                              piece.promoted && SHOGI_ENGLISH[piece.type].promotedName
                                ? SHOGI_ENGLISH[piece.type].promotedName
                                : SHOGI_ENGLISH[piece.type].name
                            }`
                          : ''
                      }`}
                    >
                      {piece && (
                        <KomaPiece
                          type={piece.type}
                          color={piece.color}
                          promoted={piece.promoted}
                          rotated={rotated}
                          englishLabels={prefs.englishLabels}
                        />
                      )}
                      {prefs.showHints && isLegalTarget && !isCaptureTarget && (
                        <span className={`shogi-hint-dot${isDropTarget ? ' drop' : ''}`} />
                      )}
                      {prefs.showHints && isLegalTarget && isCaptureTarget && (
                        <span className="shogi-hint-ring" />
                      )}
                    </button>
                  );
                }),
              )}
            </div>

            <div className="shogi-rank-side" aria-hidden="true">
              {displayRows.map((r) => (
                <span key={r}>{RANK_LABELS[r]}</span>
              ))}
            </div>
          </div>
        </div>

        {pendingPromo && pendingPiece && (
          <div className="shogi-promo-overlay" role="dialog" aria-label={t('ui.promoteQuestion')}>
            <div className="shogi-promo-card">
              <div className="shogi-promo-title">{t('ui.promoteQuestion')}</div>
              <div className="shogi-promo-options">
                {pendingPromo
                  .slice()
                  .sort((a, b) => Number(b.kind === 'move' && b.promote) - Number(a.kind === 'move' && a.promote))
                  .map((m) => {
                    if (m.kind !== 'move') return null;
                    return (
                      <button
                        key={m.promote ? 'yes' : 'no'}
                        type="button"
                        className="shogi-promo-btn"
                        onClick={() => commitMove(m)}
                      >
                        <KomaPiece
                          type={pendingPiece.type}
                          color={pendingPiece.color}
                          promoted={m.promote}
                          rotated={false}
                          englishLabels={prefs.englishLabels}
                          className="shogi-promo-koma"
                        />
                        <span>{m.promote ? t('ui.promote') : t('ui.no')}</span>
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

      {renderKomadai(bottomColor, bottomAdv, false)}
    </GameShell>
  );
}
