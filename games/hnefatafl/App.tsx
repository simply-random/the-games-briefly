import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  applyHnefataflMove,
  chooseHnefataflAI,
  countTaflPieces,
  createHnefataflState,
  getValidMovesFrom,
  isCorner,
  isThrone,
  pieceSide,
  type TaflDifficulty,
  type TaflMove,
  type TaflSide,
  type TaflSize,
  type TaflState,
} from './engine';
import { TUTORIAL } from './tutorial';

interface TaflPrefs {
  mode: 'ai' | 'pvp';
  difficulty: TaflDifficulty;
  size: TaflSize;
  playerSide: TaflSide;
}

export function AppHnefatafl() {
  const t = useT();
  const [prefs, setPrefs] = useState<TaflPrefs>(() =>
    loadGamePrefs<TaflPrefs>('hnefatafl', {
      mode: 'ai',
      difficulty: 'medium',
      size: 7,
      playerSide: 'defenders',
    }),
  );
  const saved = useSaved('hnefatafl');
  const [state, setState] = useState<TaflState>(() => saved.get<TaflState>('state', () => createHnefataflState(prefs.size)));
  const [history, setHistory] = useState<TaflState[]>(() => saved.get<TaflState[]>('history', () => []));
  const [selected, setSelected] = useState<[number, number] | null>(null);

  const updatePrefs = (patch: Partial<TaflPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('hnefatafl', next);
    if (
      (patch.mode !== undefined && patch.mode !== prefs.mode) ||
      (patch.size !== undefined && patch.size !== prefs.size) ||
      (patch.playerSide !== undefined && patch.playerSide !== prefs.playerSide)
    ) {
      setState(createHnefataflState(next.size));
      setHistory([]);
      setSelected(null);
    }
  };

  const restart = useCallback(() => {
    setState(createHnefataflState(prefs.size));
    setHistory([]);
    setSelected(null);
    sfx.tap();
  }, [prefs.size]);

  const finishCheck = useCallback(
    (next: TaflState) => {
      if (!next.over || !next.winner) return;
      const won = prefs.mode === 'ai' ? next.winner === prefs.playerSide : true;
      if (won) {
        sfx.win();
        vibrate([30, 40, 60]);
      } else {
        sfx.lose();
      }
      const counts = countTaflPieces(next.board);
      const myCount = prefs.playerSide === 'defenders' ? counts.defenders : counts.attackers;
      recordGameResult('hnefatafl', { won, score: myCount });
    },
    [prefs.mode, prefs.playerSide],
  );

  const aiSide: TaflSide = prefs.playerSide === 'defenders' ? 'attackers' : 'defenders';
  const isAITurn = prefs.mode === 'ai' && state.turn === aiSide && !state.over;

  const commitMove = useCallback(
    (move: TaflMove, recordUndo: boolean) => {
      setState((curr) => {
        const next = applyHnefataflMove(curr, move);
        if (next === curr) return curr;
        if (recordUndo) {
          setHistory((h) => [...h.slice(-30), curr]);
        }
        const captured =
          next.capturedCount.attackers > curr.capturedCount.attackers ||
          next.capturedCount.defenders > curr.capturedCount.defenders;
        if (captured) {
          sfx.clear();
          vibrate(18);
        } else {
          sfx.flip();
          vibrate(10);
        }
        finishCheck(next);
        return next;
      });
      setSelected(null);
    },
    [finishCheck],
  );

  useEffect(() => {
    if (!isAITurn) return;
    const id = window.setTimeout(() => {
      const move = chooseHnefataflAI(state, prefs.difficulty);
      if (!move) return;
      commitMove(move, false);
    }, 380);
    return () => window.clearTimeout(id);
  }, [isAITurn, state, prefs.difficulty, commitMove]);

  const validDestSet = useMemo(() => {
    if (state.over || isAITurn || !selected) return new Set<string>();
    return new Set(
      getValidMovesFrom(state.board, state.size, selected[0], selected[1]).map(([r, c]) => `${r},${c}`),
    );
  }, [state, isAITurn, selected]);

  const handleCellClick = (r: number, c: number) => {
    if (state.over || isAITurn) return;

    if (selected && validDestSet.has(`${r},${c}`)) {
      commitMove({ from: selected, to: [r, c] }, true);
      return;
    }

    const piece = state.board[r][c];
    if (pieceSide(piece) === state.turn) {
      if (selected && selected[0] === r && selected[1] === c) {
        setSelected(null);
      } else {
        setSelected([r, c]);
        sfx.tap();
      }
      return;
    }

    setSelected(null);
  };

  const handleUndo = () => {
    if (history.length === 0 || isAITurn) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelected(null);
    sfx.tap();
  };

  const counts = useMemo(() => countTaflPieces(state.board), [state.board]);
  const bestWins = loadGameStat('hnefatafl').wins;

  const diffLabel = (d: TaflDifficulty) =>
    d === 'easy' ? t('ui.easy') : d === 'medium' ? t('ui.medium') : t('ui.hard');

  const sideLabel = (side: TaflSide) => {
    const base = side === 'defenders' ? t('ui.defenders') : t('ui.attackers');
    if (prefs.mode === 'pvp') return base;
    return side === prefs.playerSide ? `${base} (${t('ui.you')})` : `${base} (${t('ui.ai')})`;
  };

  const winnerText =
    state.winner === null
      ? ''
      : prefs.mode === 'ai'
        ? state.winner === prefs.playerSide
          ? t('ui.youWin')
          : t('ui.aiWins')
        : t('ui.winnerWins', {
            winner: state.winner === 'defenders' ? t('ui.defenders') : t('ui.attackers'),
          });

  const statusText = state.over
    ? winnerText
    : isAITurn
      ? t('ui.aiThinking')
      : t('ui.turnOf', { player: sideLabel(state.turn) });

  useSave('hnefatafl', state.lastMove !== null && !state.over, { state, history: history });
  return (
    <GameShell
      title="Hnefatafl"
      accent="#64748b"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Defenders', value: counts.defenders },
        { label: 'Attackers', value: counts.attackers },
        { label: 'Wins', value: bestWins },
      ]}
      controls={
        <div className="tafl-controls-bar">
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
            className="btn-secondary"
            onClick={handleUndo}
            disabled={history.length === 0 || isAITurn}
          >
            {t('ui.undo')}
          </button>
        </div>
      }
      onRestart={restart}
      tutorial={TUTORIAL}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.boardSize')}</span>
            <div className="seg-group">
              <button
                type="button"
                className="seg-btn"
                aria-pressed={prefs.size === 7}
                onClick={() => updatePrefs({ size: 7 })}
              >
                7×7 Brandubh
              </button>
              <button
                type="button"
                className="seg-btn"
                aria-pressed={prefs.size === 9}
                onClick={() => updatePrefs({ size: 9 })}
              >
                9×9 Tablut
              </button>
            </div>
          </div>
          {prefs.mode === 'ai' && (
            <div className="setting-row">
              <span>{t('ui.playAs')}</span>
              <div className="seg-group">
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.playerSide === 'defenders'}
                  onClick={() => updatePrefs({ playerSide: 'defenders' })}
                >
                  {t('ui.defenders')}
                </button>
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.playerSide === 'attackers'}
                  onClick={() => updatePrefs({ playerSide: 'attackers' })}
                >
                  {t('ui.attackers')}
                </button>
              </div>
            </div>
          )}
          <div className="setting-row">
            <span>{t('ui.difficulty')}</span>
            <div className="seg-group">
              {(['easy', 'medium', 'hard'] as TaflDifficulty[]).map((d) => (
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
        </>
      }
      helpContent={
        <>
          <p>
            <strong>Hnefatafl (Viking Chess)</strong> is an asymmetric strategy game: the{' '}
            <strong>Defenders</strong> escort their <strong>King</strong> from the center throne to
            any of the 4 corner refuges, while the <strong>Attackers</strong> try to surround and
            capture him.
          </p>
          <ul>
            <li>
              <strong>Movement:</strong> Attackers move first. Every piece moves orthogonally any
              number of empty squares (like a chess rook).
            </li>
            <li>
              <strong>Restricted Squares:</strong> Only the King may land on the 4 corner squares or
              the center throne, though any piece may pass through the empty throne.
            </li>
            <li>
              <strong>Custodial Capture:</strong> Sandwich an enemy piece orthogonally between your
              moved piece and another friendly piece (or a corner / empty throne) to capture it.
            </li>
            <li>
              <strong>Capturing the King:</strong> Attackers win by surrounding the King on all 4
              orthogonal sides (or 3 sides against the center throne or a corner).
            </li>
          </ul>
        </>
      }
    >
      <div className="tafl-status">{statusText}</div>

      <div className="tafl-board-wrap">
        <div
          className="tafl-grid"
          style={{
            gridTemplateColumns: `repeat(${state.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${state.size}, minmax(0, 1fr))`,
          }}
        >
          {state.board.flatMap((row, r) =>
            row.map((cell, c) => {
              const corner = isCorner(state.size, r, c);
              const throne = isThrone(state.size, r, c);
              const isSel = selected?.[0] === r && selected?.[1] === c;
              const isDest = validDestSet.has(`${r},${c}`);
              const isOwn = !state.over && !isAITurn && pieceSide(cell) === state.turn;
              const isLast =
                (state.lastMove?.to[0] === r && state.lastMove?.to[1] === c) ||
                (state.lastMove?.from[0] === r && state.lastMove?.from[1] === c);

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={`tafl-cell${(r + c) % 2 === 1 ? ' alt' : ''}${corner ? ' corner' : ''}${throne ? ' throne' : ''}${isSel ? ' selected' : ''}${isDest ? ' valid-dest' : ''}${isOwn ? ' interactive' : ''}${isLast ? ' last-move' : ''}`}
                  onClick={() => handleCellClick(r, c)}
                  aria-label={`Row ${r + 1} Column ${c + 1}${corner ? ' Corner refuge' : throne ? ' Throne' : ''}`}
                >
                  {corner && cell === 0 && <span className="tafl-marker">✦</span>}
                  {throne && cell === 0 && <span className="tafl-marker">❖</span>}
                  {isDest && <span className="tafl-dest-dot" />}
                  {cell === 1 && <span className="tafl-piece attacker" />}
                  {cell === 2 && <span className="tafl-piece defender" />}
                  {cell === 3 && <span className="tafl-piece king">♛</span>}
                </button>
              );
            }),
          )}
        </div>

        {state.over && (
          <div className="board-banner">
            <h2>{winnerText}</h2>
            <p>
              {t('ui.defenders')} {counts.defenders} — {t('ui.attackers')} {counts.attackers}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={restart}>
                {t('ui.playAgain')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
