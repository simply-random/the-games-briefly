import { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { isSoundEnabled, sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult, recordHighScore } from '../../shared/stats';
import {
  appendNextRound,
  createSimonState,
  DEFAULT_SIMON_CONFIG,
  getPlaybackTimings,
  PAD_FREQUENCIES,
  startSimonGame,
  submitSimonInput,
  type SimonConfig,
  type SimonPad,
  type SimonSpeed,
  type SimonState,
} from './engine';

let simonAudioCtx: AudioContext | null = null;

function playSimonTone(freq: number, durationMs: number, type: OscillatorType = 'sine') {
  if (!isSoundEnabled() || typeof window === 'undefined') return;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  if (!simonAudioCtx) simonAudioCtx = new Ctor();
  if (simonAudioCtx.state === 'suspended') {
    simonAudioCtx.resume().catch(() => {});
  }

  const now = simonAudioCtx.currentTime;
  const dur = Math.max(0.08, durationMs / 1000);
  const osc = simonAudioCtx.createOscillator();
  const gain = simonAudioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(simonAudioCtx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.01);
}

function playMistakeBuzz() {
  playSimonTone(110, 380, 'sawtooth');
}

const PAD_META: Array<{
  id: SimonPad;
  name: string;
  keyHint: string;
  path: string;
  lx: number;
  ly: number;
}> = [
  {
    id: 0,
    name: 'Green (Top-Left)',
    keyHint: '1 / Q',
    path: 'M 144 16 A 134 134 0 0 0 16 144 L 88 144 A 62 62 0 0 1 144 88 Z',
    lx: 78,
    ly: 78,
  },
  {
    id: 1,
    name: 'Red (Top-Right)',
    keyHint: '2 / W',
    path: 'M 156 16 A 134 134 0 0 1 284 144 L 212 144 A 62 62 0 0 0 156 88 Z',
    lx: 222,
    ly: 78,
  },
  {
    id: 2,
    name: 'Yellow (Bottom-Left)',
    keyHint: '3 / A',
    path: 'M 16 156 A 134 134 0 0 0 144 284 L 144 212 A 62 62 0 0 1 88 156 Z',
    lx: 78,
    ly: 222,
  },
  {
    id: 3,
    name: 'Blue (Bottom-Right)',
    keyHint: '4 / S',
    path: 'M 284 156 A 134 134 0 0 1 156 284 L 156 212 A 62 62 0 0 0 212 156 Z',
    lx: 222,
    ly: 222,
  },
];

export function AppSimon() {
  const t = useT();
  const [config, setConfig] = useState<SimonConfig>(() =>
    loadGamePrefs<SimonConfig>('simon', DEFAULT_SIMON_CONFIG),
  );
  const configRef = useRef(config);
  configRef.current = config;

  const [state, setState] = useState<SimonState>(() => createSimonState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const [litPad, setLitPad] = useState<SimonPad | null>(null);
  const [best, setBest] = useState(() => loadGameStat('simon').bestScore ?? 0);
  const bestRef = useRef(best);
  bestRef.current = best;

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const playSequence = useCallback(
    (seq: SimonPad[], round: number) => {
      clearTimers();
      setLitPad(null);
      const { toneMs, gapMs } = getPlaybackTimings(round, configRef.current.speed);
      let cursor = 360;

      seq.forEach((pad) => {
        schedule(() => {
          setLitPad(pad);
          playSimonTone(PAD_FREQUENCIES[pad], toneMs, 'triangle');
        }, cursor);
        cursor += toneMs;
        schedule(() => {
          setLitPad(null);
        }, cursor);
        cursor += gapMs;
      });

      schedule(() => {
        setState((prev) => (prev.status === 'showing' ? { ...prev, status: 'input' } : prev));
      }, cursor);
    },
    [clearTimers, schedule],
  );

  const startGame = useCallback(() => {
    clearTimers();
    const next = startSimonGame();
    stateRef.current = next;
    setState(next);
    playSequence(next.sequence, next.round);
  }, [clearTimers, playSequence]);

  const updateConfig = (patch: Partial<SimonConfig>) => {
    const next = { ...config, ...patch };
    setConfig(next);
    configRef.current = next;
    saveGamePrefs('simon', next);
  };

  const handlePadPress = useCallback(
    (pad: SimonPad) => {
      const cur = stateRef.current;
      if (cur.status !== 'input') return;

      const { state: next, result } = submitSimonInput(cur, pad, configRef.current.strict);
      stateRef.current = next;
      setState(next);

      if (result === 'correct' || result === 'roundComplete') {
        setLitPad(pad);
        playSimonTone(PAD_FREQUENCIES[pad], 220, 'triangle');
        vibrate(10);
        schedule(() => {
          setLitPad((prev) => (prev === pad ? null : prev));
        }, 210);

        if (result === 'roundComplete') {
          if (next.completedRounds > bestRef.current) {
            setBest(next.completedRounds);
            recordHighScore('simon', next.completedRounds);
          }
          schedule(() => {
            sfx.clear();
            const advanced = appendNextRound(stateRef.current);
            stateRef.current = advanced;
            setState(advanced);
            playSequence(advanced.sequence, advanced.round);
          }, 520);
        }
      } else if (result === 'mistakeReplay') {
        playMistakeBuzz();
        vibrate([40, 30, 40]);
        schedule(() => {
          const replayState: SimonState = { ...stateRef.current, status: 'showing' };
          stateRef.current = replayState;
          setState(replayState);
          playSequence(replayState.sequence, replayState.round);
        }, 780);
      } else if (result === 'gameOver') {
        playMistakeBuzz();
        vibrate(85);
        recordGameResult('simon', {
          won: next.completedRounds >= 5,
          score: next.completedRounds,
        });
        if (next.completedRounds > bestRef.current) {
          setBest(next.completedRounds);
        }
      }
    },
    [playSequence, schedule],
  );

  // Keyboard shortcuts: 1-4 or Q/W/A/S, Space/Enter to start
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === '1' || k === 'q') handlePadPress(0);
      else if (k === '2' || k === 'w') handlePadPress(1);
      else if (k === '3' || k === 'a') handlePadPress(2);
      else if (k === '4' || k === 's') handlePadPress(3);
      else if (k === ' ' || k === 'enter') {
        const st = stateRef.current.status;
        if (st === 'idle' || st === 'over') {
          e.preventDefault();
          startGame();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePadPress, startGame]);

  useEffect(() => clearTimers, [clearTimers]);

  const statusText =
    state.status === 'idle'
      ? t('ui.readyToPlay')
      : state.status === 'showing'
        ? t('ui.watch')
        : state.status === 'input'
          ? `${t('ui.repeat')} (${state.inputIndex + 1} / ${state.sequence.length})`
          : state.status === 'mistake'
            ? 'Oops! Replaying sequence…'
            : `${t('ui.gameOver')} — ${state.completedRounds}`;

  return (
    <GameShell
      title="Simon Says"
      accent="#f43f5e"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Round', value: state.round },
        { label: 'Streak', value: state.completedRounds },
        { label: 'Best', value: best },
        { label: 'Mode', value: config.strict ? 'Strict' : 'Relaxed' },
      ]}
      onRestart={startGame}
      settingsContent={
        <>
          <div className="setting-row">
            <span>{t('ui.speed')}</span>
            <div className="seg-group">
              {(['normal', 'fast'] as SimonSpeed[]).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  className="seg-btn"
                  aria-pressed={config.speed === sp}
                  onClick={() => updateConfig({ speed: sp })}
                >
                  {t(`ui.${sp}`)}
                </button>
              ))}
            </div>
          </div>

          <label className="setting-row setting-toggle">
            <span>Strict Mode (restart on mistake)</span>
            <input
              type="checkbox"
              checked={config.strict}
              onChange={(e) => updateConfig({ strict: e.target.checked })}
            />
          </label>
        </>
      }
      helpContent={
        <>
          <p>Watch and listen to the glowing sequence of pads, then repeat it in the exact same order.</p>
          <ul>
            <li><strong>Controls:</strong> Tap/click the colored pads, or press keys <code>1–4</code> or <code>Q / W / A / S</code>.</li>
            <li><strong>Strict Mode:</strong> A single mistake ends the game immediately. Turn Strict Mode off to replay the current sequence after a slip.</li>
            <li><strong>Speed:</strong> Choose Normal or Fast playback — tempo also gradually quickens as your streak grows!</li>
          </ul>
        </>
      }
    >
      <div className="simon-status" aria-live="polite">
        {statusText}
      </div>

      <div className="simon-board">
        <svg viewBox="0 0 300 300" className="simon-svg" role="group" aria-label="Simon Says pads">
          <circle cx="150" cy="150" r="144" fill="#0f172a" stroke="rgba(255,255,255,0.14)" strokeWidth="4" />
          {PAD_META.map((pad) => (
            <g key={pad.id}>
              <path
                d={pad.path}
                className={`simon-pad simon-pad--${pad.id}`}
                data-lit={litPad === pad.id}
                data-disabled={state.status !== 'input'}
                role="button"
                tabIndex={state.status === 'input' ? 0 : -1}
                aria-label={pad.name}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handlePadPress(pad.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePadPress(pad.id);
                  }
                }}
              />
              <text x={pad.lx} y={pad.ly} className="simon-pad-label">
                {pad.keyHint}
              </text>
            </g>
          ))}
        </svg>

        <div className="simon-hub">
          {state.status === 'idle' || state.status === 'over' ? (
            <button type="button" className="simon-hub-btn" onClick={startGame}>
              <span className="simon-hub-round">{state.status === 'over' ? '↻' : '▶'}</span>
              <span className="simon-hub-sub">
                {state.status === 'over' ? t('ui.restart') : t('ui.start')}
              </span>
            </button>
          ) : (
            <>
              <span className="simon-hub-round">{state.round}</span>
              <span className="simon-hub-sub">
                {state.status === 'showing'
                  ? t('ui.watch')
                  : state.status === 'mistake'
                    ? '!'
                    : t('ui.yourTurn')}
              </span>
            </>
          )}
        </div>
      </div>

      <p className="simon-hint">Click pads or press 1–4 / Q W A S · Space to start</p>
    </GameShell>
  );
}
