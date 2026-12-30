import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/Icon';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import {
  COLS,
  createBlocksState,
  getDropMs,
  getGhostY,
  getShapePreview,
  hardDrop,
  movePiece,
  PIECE_COLORS,
  rotatePiece,
  ROWS,
  stepGravity,
  type BlocksState,
} from './engine';

interface BlocksPrefs {
  showGhost: boolean;
  startLevel: 1 | 3 | 5 | 8;
}

export function AppBlocks() {
  const t = useT();
  const [prefs, setPrefs] = useState<BlocksPrefs>(() =>
    loadGamePrefs<BlocksPrefs>('blocks', { showGhost: true, startLevel: 1 }),
  );
  const [state, setState] = useState<BlocksState>(() =>
    createBlocksState(Math.random, prefs.startLevel),
  );
  const [best, setBest] = useState(() => loadGameStat('blocks').bestScore ?? 0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const updatePrefs = (patch: Partial<BlocksPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('blocks', next);
    if (patch.startLevel !== undefined) {
      setState(createBlocksState(Math.random, next.startLevel));
    }
  };

  const syncScore = useCallback(
    (next: BlocksState, cleared: number, over: boolean) => {
      if (next.score > best) {
        setBest(next.score);
        recordHighScore('blocks', next.score);
      }
      if (over) {
        sfx.lose();
        vibrate(70);
        recordGameResult('blocks', { won: next.lines >= 10, score: next.score });
      } else if (cleared > 0) {
        sfx.clear();
        vibrate(cleared >= 4 ? [20, 30, 40] : 16);
      }
    },
    [best],
  );

  const restart = useCallback(() => {
    setState({ ...createBlocksState(Math.random, prefs.startLevel), status: 'playing' });
    sfx.tap();
  }, [prefs.startLevel]);

  const togglePause = useCallback(() => {
    setState((curr) => {
      if (curr.status === 'playing') return { ...curr, status: 'paused' };
      if (curr.status === 'paused' || curr.status === 'ready') return { ...curr, status: 'playing' };
      return curr;
    });
  }, []);

  const doHardDrop = useCallback(() => {
    setState((curr) => {
      const res = hardDrop(curr);
      if (res.state !== curr) {
        if (!res.over && res.cleared === 0) sfx.tap();
        syncScore(res.state, res.cleared, res.over);
      }
      return res.state;
    });
  }, [syncScore]);

  useEffect(() => {
    if (state.status !== 'playing') return;
    const id = window.setInterval(() => {
      setState((curr) => {
        const res = stepGravity(curr);
        if (res.locked) syncScore(res.state, res.cleared, res.over);
        return res.state;
      });
    }, getDropMs(state.level));
    return () => window.clearInterval(id);
  }, [state.status, state.level, syncScore]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'p' || e.key === 'P') {
        togglePause();
        return;
      }
      if (state.status === 'ready' && ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)) {
        e.preventDefault();
        setState((s) => ({ ...s, status: 'playing' }));
        return;
      }
      if (state.status !== 'playing') return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setState((s) => movePiece(s, -1, 0));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setState((s) => movePiece(s, 1, 0));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setState((s) => movePiece(s, 0, 1));
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        sfx.tap();
        setState((s) => rotatePiece(s));
      } else if (e.key === ' ') {
        e.preventDefault();
        doHardDrop();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.status, togglePause, doHardDrop]);

  // Canvas render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 280;
    const h = 560;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== w * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cell = w / COLS;
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content;
    const dark = metaTheme === 'dark' || (metaTheme !== 'light' && isDark);

    ctx.fillStyle = dark ? '#0b1220' : '#f1f5f9';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.07)';
    ctx.lineWidth = 1;
    for (let x = 1; x < COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * cell, 0);
      ctx.lineTo(x * cell, h);
      ctx.stroke();
    }
    for (let y = 1; y < ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * cell);
      ctx.lineTo(w, y * cell);
      ctx.stroke();
    }

    const drawCell = (cx: number, cy: number, color: string, alpha = 1) => {
      if (cy < 0) return;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(cx * cell + 1.5, cy * cell + 1.5, cell - 3, cell - 3, 5);
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = state.board[r][c];
        if (t) drawCell(c, r, PIECE_COLORS[t]);
      }
    }

    // Ghost piece
    const { matrix, x, y, type } = state.active;
    const color = PIECE_COLORS[type];
    if (prefs.showGhost) {
      const ghostY = getGhostY(state);
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (matrix[r][c]) drawCell(x + c, ghostY + r, color, 0.22);
        }
      }
    }
    // Active piece
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c]) drawCell(x + c, y + r, color, 1);
      }
    }
  }, [state, prefs.showGhost]);

  const nextShape = getShapePreview(state.nextType);

  return (
    <GameShell
      title="Blocks"
      accent="#a855f7"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Score', value: state.score.toLocaleString() },
        { label: 'Best', value: best.toLocaleString() },
        { label: 'Lines', value: state.lines },
        { label: 'Level', value: state.level },
      ]}
      controls={
        <button type="button" className="btn-secondary" onClick={togglePause}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Icon name={state.status === 'playing' ? 'pause' : 'play'} size={14} />
            {state.status === 'playing'
              ? t('ui.pause')
              : state.status === 'ready'
                ? t('ui.start')
                : t('ui.resume')}
          </span>
        </button>
      }
      onRestart={restart}
      settingsContent={
        <>
          <label className="setting-row setting-toggle">
            <span>{t('ui.ghostPiece')}</span>
            <input
              type="checkbox"
              checked={prefs.showGhost}
              onChange={(e) => updatePrefs({ showGhost: e.target.checked })}
            />
          </label>
          <div className="setting-row">
            <span>{t('ui.startingLevel')}</span>
            <div className="seg-group">
              {([1, 3, 5, 8] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className="seg-btn"
                  aria-pressed={prefs.startLevel === lvl}
                  onClick={() => updatePrefs({ startLevel: lvl })}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      helpContent={
        <>
          <p>Rotate and position falling blocks to complete full horizontal lines. Clearing multiple lines at once awards combo points!</p>
          <ul>
            <li><strong>Move:</strong> Left / Right arrows or A / D.</li>
            <li><strong>Rotate:</strong> Up arrow or W.</li>
            <li><strong>Soft / Hard Drop:</strong> Down arrow (soft) or Spacebar (instant hard drop).</li>
          </ul>
        </>
      }
    >
      <div className="blocks-layout">
        <div className="blocks-board-wrap">
          <canvas ref={canvasRef} className="blocks-canvas" />

          {state.status === 'ready' && (
            <div className="board-banner">
              <h2>{t('ui.readyToPlay')}</h2>
              <p>{t('ui.tapToStart')}</p>
              <div className="board-banner-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setState((s) => ({ ...s, status: 'playing' }))}
                >
                  {t('ui.startGame')}
                </button>
              </div>
            </div>
          )}

          {state.status === 'paused' && (
            <div className="board-banner">
              <h2>{t('ui.paused')}</h2>
              <div className="board-banner-actions">
                <button type="button" className="btn-primary" onClick={togglePause}>
                  {t('ui.resume')}
                </button>
              </div>
            </div>
          )}

          {state.status === 'over' && (
            <div className="board-banner">
              <h2>{t('ui.gameOver')}</h2>
              <p>{t('ui.finalScore', { score: state.score.toLocaleString() })}</p>
              <div className="board-banner-actions">
                <button type="button" className="btn-primary" onClick={restart}>
                  {t('ui.playAgain')}
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="blocks-side">
          <div className="blocks-next-card">
            <span className="blocks-next-label">{t('ui.next')}</span>
            <div
              className="blocks-next-grid"
              style={{ gridTemplateColumns: `repeat(${nextShape[0].length}, 16px)` }}
            >
              {nextShape.flatMap((row, r) =>
                row.map((v, c) => (
                  <div
                    key={`${r}-${c}`}
                    className="blocks-next-cell"
                    style={{
                      background: v ? PIECE_COLORS[state.nextType] : 'transparent',
                    }}
                  />
                )),
              )}
            </div>
          </div>
        </aside>
      </div>

      <div className="blocks-touch-bar" aria-label="Touch controls">
        <button type="button" className="blocks-touch-btn" onClick={() => setState((s) => movePiece(s, -1, 0))}>
          ◀
        </button>
        <button type="button" className="blocks-touch-btn" onClick={() => setState((s) => rotatePiece(s))}>
          ↻
        </button>
        <button type="button" className="blocks-touch-btn" onClick={() => setState((s) => movePiece(s, 0, 1))}>
          ▼
        </button>
        <button type="button" className="blocks-touch-btn" onClick={() => setState((s) => movePiece(s, 1, 0))}>
          ▶
        </button>
        <button type="button" className="blocks-touch-btn" onClick={doHardDrop}>
          {t('ui.drop')}
        </button>
      </div>
    </GameShell>
  );
}
