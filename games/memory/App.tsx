import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { GameShell } from '../../shared/GameShell';
import { sfx } from '../../shared/sound';
import { formatTime, loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import {
  closeMismatched,
  createMemoryState,
  flipCard,
  type MemoryMode,
  type MemoryState,
} from './engine';

export function AppMemory() {
  const [mode, setMode] = useState<MemoryMode>('4x4');
  const [state, setState] = useState<MemoryState>(() => createMemoryState('4x4'));
  const [elapsed, setElapsed] = useState(0);
  const [best, setBest] = useState(() => loadGameStat('memory').bestScore ?? 0);

  useEffect(() => {
    if (state.won || state.moves === 0) return;
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [state.won, state.moves]);

  useEffect(() => {
    if (state.openIndices.length !== 2) return;
    const id = window.setTimeout(() => {
      setState((curr) => closeMismatched(curr));
    }, 680);
    return () => window.clearTimeout(id);
  }, [state.openIndices]);

  const restart = useCallback(
    (nextMode: MemoryMode = mode) => {
      setMode(nextMode);
      setState(createMemoryState(nextMode));
      setElapsed(0);
      sfx.tap();
    },
    [mode],
  );

  const handleFlip = (idx: number) => {
    setState((curr) => {
      const res = flipCard(curr, idx);
      if (res.result === 'none') return curr;
      if (res.result === 'open') {
        sfx.flip();
      } else if (res.result === 'match') {
        if (res.state.won) {
          sfx.win();
          const finalScore = res.state.score + Math.max(0, 300 - elapsed * 2);
          if (finalScore > best) {
            setBest(finalScore);
            recordHighScore('memory', finalScore);
          }
          recordGameResult('memory', { won: true, score: finalScore, timeSec: elapsed });
          return { ...res.state, score: finalScore };
        }
        sfx.merge();
      } else if (res.result === 'mismatch') {
        sfx.tap();
      }
      return res.state;
    });
  };

  return (
    <GameShell
      title="Memory Match"
      accent="#ec4899"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Score', value: state.score.toLocaleString() },
        { label: 'Best', value: best.toLocaleString() },
        { label: 'Moves', value: state.moves },
        { label: 'Time', value: formatTime(elapsed) },
      ]}
      controls={
        <div className="seg-group" role="group" aria-label="Board size">
          <button
            type="button"
            className="seg-btn"
            aria-pressed={mode === '4x4'}
            onClick={() => restart('4x4')}
          >
            4×4
          </button>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={mode === '6x4'}
            onClick={() => restart('6x4')}
          >
            6×4
          </button>
        </div>
      }
      onRestart={() => restart(mode)}
      helpContent={
        <>
          <p>Flip two cards at a time to uncover matching pairs.</p>
          <ul>
            <li><strong>Combos:</strong> Consecutive matches multiply your points (100×, 200×, 300×...).</li>
            <li><strong>Speed bonus:</strong> Finish quickly for an extra completion bonus!</li>
          </ul>
        </>
      }
    >
      <div className="memory-board-wrap">
        <div className={`memory-grid ${mode === '4x4' ? 'm4x4' : 'm6x4'}`}>
          {state.cards.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              className={`memory-card${card.flipped ? ' flipped' : ''}${card.matched ? ' matched' : ''}`}
              style={{ '--card-color': card.color, color: card.color } as CSSProperties}
              onClick={() => handleFlip(idx)}
              aria-label={card.flipped || card.matched ? card.symbol : 'Hidden card'}
            >
              {card.flipped || card.matched ? card.symbol : <span className="memory-back-dot" />}
            </button>
          ))}
        </div>

        {state.won && (
          <div className="board-banner">
            <h2>All Pairs Found!</h2>
            <p>
              Score: {state.score.toLocaleString()} · {state.moves} moves · {formatTime(elapsed)}
            </p>
            <div className="board-banner-actions">
              <button type="button" className="btn-primary" onClick={() => restart(mode)}>
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
