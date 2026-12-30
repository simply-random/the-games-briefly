const SOUND_KEY = 'the-games-briefly-sound';

let audioCtx: AudioContext | null = null;

export function isSoundEnabled(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, enabled ? 'on' : 'off');
  } catch {
    // ignore
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
  if (!isSoundEnabled()) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(gainVal, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export const sfx = {
  tap: () => tone(420, 0.045, 'triangle', 0.06),
  flip: () => tone(520, 0.055, 'sine', 0.07),
  flag: () => tone(620, 0.06, 'square', 0.04),
  merge: () => {
    tone(440, 0.07, 'triangle', 0.08, 0);
    tone(660, 0.09, 'triangle', 0.08, 0.04);
  },
  clear: () => {
    tone(523.25, 0.08, 'triangle', 0.08, 0);
    tone(659.25, 0.08, 'triangle', 0.08, 0.06);
    tone(783.99, 0.12, 'triangle', 0.08, 0.12);
  },
  win: () => {
    tone(523.25, 0.1, 'triangle', 0.09, 0);
    tone(659.25, 0.1, 'triangle', 0.09, 0.08);
    tone(783.99, 0.1, 'triangle', 0.09, 0.16);
    tone(1046.5, 0.22, 'triangle', 0.09, 0.24);
  },
  lose: () => {
    tone(260, 0.14, 'sawtooth', 0.06, 0);
    tone(190, 0.24, 'sawtooth', 0.06, 0.12);
  },
};
