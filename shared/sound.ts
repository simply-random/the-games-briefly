import { vibrate } from './prefs';

const SOUND_KEY = 'the-games-briefly-sound';

export type SoundVolume = 'off' | 'soft' | 'normal';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

export function getSoundVolume(): SoundVolume {
  try {
    const raw = localStorage.getItem(SOUND_KEY);
    if (raw === 'off') return 'off';
    if (raw === 'soft') return 'soft';
    return 'normal';
  } catch {
    return 'normal';
  }
}

export function setSoundVolume(volume: SoundVolume): void {
  try {
    localStorage.setItem(SOUND_KEY, volume === 'normal' ? 'on' : volume);
  } catch {
    // ignore
  }
}

export function isSoundEnabled(): boolean {
  return getSoundVolume() !== 'off';
}

export function setSoundEnabled(enabled: boolean): void {
  setSoundVolume(enabled ? 'normal' : 'off');
}

function volumeScale(): number {
  const v = getSoundVolume();
  if (v === 'off') return 0;
  return v === 'soft' ? 0.42 : 1;
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 0.15);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buf;
  return buf;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainVal = 0.08,
  delay = 0,
  endFreq?: number,
) {
  const scale = volumeScale();
  if (scale <= 0) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }
  const peak = Math.max(0.0005, gainVal * scale);
  const attack = Math.min(0.006, duration * 0.2);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peak, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

function noiseBurst(duration: number, filterFreq: number, gainVal = 0.045, delay = 0) {
  const scale = volumeScale();
  if (scale <= 0) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, now);
  filter.Q.setValueAtTime(1.4, now);
  const gain = ctx.createGain();
  const peak = Math.max(0.0005, gainVal * scale);
  gain.gain.setValueAtTime(peak, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration + 0.01);
}

export const sfx = {
  tap: () => {
    tone(460, 0.042, 'triangle', 0.055, 0, 390);
    vibrate(8);
  },
  place: () => {
    tone(320, 0.055, 'triangle', 0.07, 0, 240);
    noiseBurst(0.028, 1200, 0.028);
    vibrate(10);
  },
  flip: () => {
    noiseBurst(0.045, 2200, 0.038);
    tone(540, 0.05, 'sine', 0.045, 0.006, 680);
    vibrate(8);
  },
  card: () => {
    noiseBurst(0.05, 2600, 0.042);
    tone(480, 0.04, 'triangle', 0.035, 0.008, 600);
    vibrate(8);
  },
  flag: () => {
    tone(640, 0.055, 'triangle', 0.055, 0, 740);
    vibrate(12);
  },
  dice: () => {
    noiseBurst(0.04, 1800, 0.05, 0);
    noiseBurst(0.04, 2400, 0.045, 0.05);
    noiseBurst(0.045, 1600, 0.04, 0.1);
    tone(380, 0.03, 'triangle', 0.03, 0.11);
    vibrate([10, 25, 10]);
  },
  capture: () => {
    tone(340, 0.07, 'triangle', 0.075, 0, 220);
    tone(510, 0.08, 'sine', 0.05, 0.02, 680);
    vibrate(16);
  },
  merge: () => {
    tone(440, 0.07, 'triangle', 0.075, 0);
    tone(660, 0.095, 'triangle', 0.075, 0.038);
    vibrate(14);
  },
  clear: () => {
    tone(523.25, 0.085, 'triangle', 0.075, 0);
    tone(659.25, 0.085, 'triangle', 0.075, 0.055);
    tone(783.99, 0.13, 'triangle', 0.08, 0.11);
    vibrate([14, 24, 18]);
  },
  error: () => {
    tone(210, 0.09, 'sawtooth', 0.045, 0, 170);
    vibrate([16, 20, 16]);
  },
  tick: () => {
    tone(780, 0.022, 'sine', 0.03);
  },
  win: () => {
    tone(523.25, 0.11, 'triangle', 0.085, 0);
    tone(659.25, 0.11, 'triangle', 0.085, 0.08);
    tone(783.99, 0.12, 'triangle', 0.085, 0.16);
    tone(1046.5, 0.28, 'triangle', 0.09, 0.24);
    tone(1318.5, 0.24, 'sine', 0.045, 0.26);
    vibrate([24, 35, 45]);
  },
  lose: () => {
    tone(280, 0.14, 'triangle', 0.07, 0, 240);
    tone(210, 0.24, 'triangle', 0.065, 0.12, 165);
    vibrate([35, 30, 50]);
  },
};
