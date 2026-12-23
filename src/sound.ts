let audioCtx: AudioContext | null = null;
let bgmTimer: number | null = null;
let bgmMasterGain: GainNode | null = null;
let bgmStep = 0;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08,
  delay = 0
): void {
  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

// ==================== MUSIK INSTRUMENTAL KECAPI SULING ====================
// Tangga nada Sunda bernuansa Degung / Pélog lembut (Da-Mi-Na-Ti-La)
const KECAPI_PATTERN = [
  293.66, // D4
  311.13, // Eb4
  392.0,  // G4
  440.0,  // A4
  587.33, // D5
  440.0,  // A4
  392.0,  // G4
  311.13, // Eb4
  233.08, // Bb3
  293.66, // D4
  392.0,  // G4
  466.16, // Bb4
  587.33, // D5
  466.16, // Bb4
  440.0,  // A4
  392.0,  // G4
];

const SULING_PHRASES: Record<number, { freq: number; dur: number }> = {
  0: { freq: 587.33, dur: 1.4 },  // D5
  4: { freq: 622.25, dur: 0.9 },  // Eb5
  6: { freq: 783.99, dur: 1.5 },  // G5
  10: { freq: 622.25, dur: 1.1 }, // Eb5
  12: { freq: 587.33, dur: 1.6 }, // D5
  16: { freq: 440.0, dur: 1.4 },  // A4
  20: { freq: 466.16, dur: 1.0 }, // Bb4
  22: { freq: 587.33, dur: 1.7 }, // D5
  26: { freq: 440.0, dur: 1.3 },  // A4
  28: { freq: 392.0, dur: 1.8 },  // G4
};

function pluckKecapi(ctx: AudioContext, dest: AudioNode, freq: number, when: number) {
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, when);

  harmonic.type = 'sine';
  harmonic.frequency.setValueAtTime(freq * 2, when);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1900, when);
  filter.frequency.exponentialRampToValueAtTime(480, when + 1.1);

  const hGain = ctx.createGain();
  hGain.gain.setValueAtTime(0.18, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(0.14, when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.45);

  osc.connect(filter);
  harmonic.connect(hGain);
  hGain.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  osc.start(when);
  harmonic.start(when);
  osc.stop(when + 1.5);
  harmonic.stop(when + 1.5);
}

function blowSuling(ctx: AudioContext, dest: AudioNode, freq: number, duration: number, when: number) {
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  // Nada suling bambu lembut dengan vibrato halus
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq * 0.992, when);
  osc.frequency.exponentialRampToValueAtTime(freq, when + 0.14);

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(4.6, when);
  lfoGain.gain.setValueAtTime(3.2, when);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1450, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(0.09, when + 0.22);
  gain.gain.setValueAtTime(0.075, when + Math.max(0.25, duration - 0.35));
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  osc.start(when);
  lfo.start(when);
  osc.stop(when + duration + 0.05);
  lfo.stop(when + duration + 0.05);
}

export function startKecapiSuling(): void {
  const ctx = getContext();
  if (!ctx) return;

  if (bgmTimer !== null) return;

  bgmMasterGain = ctx.createGain();
  bgmMasterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  bgmMasterGain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 1.2);
  bgmMasterGain.connect(ctx.destination);

  const stepMs = 460;
  const playTick = () => {
    if (!audioCtx || !bgmMasterGain) return;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    const now = audioCtx.currentTime + 0.04;

    const kecapiFreq = KECAPI_PATTERN[bgmStep % KECAPI_PATTERN.length];
    pluckKecapi(audioCtx, bgmMasterGain, kecapiFreq, now);

    // Petikan bas kecapi lembut di awal bar
    if (bgmStep % 8 === 0) {
      pluckKecapi(audioCtx, bgmMasterGain, kecapiFreq * 0.5, now);
    }

    const sulingNote = SULING_PHRASES[bgmStep % 32];
    if (sulingNote) {
      blowSuling(audioCtx, bgmMasterGain, sulingNote.freq, sulingNote.dur, now);
    }

    bgmStep += 1;
  };

  playTick();
  bgmTimer = window.setInterval(playTick, stepMs);
}

export function stopKecapiSuling(): void {
  if (bgmTimer !== null) {
    window.clearInterval(bgmTimer);
    bgmTimer = null;
  }
  if (bgmMasterGain && audioCtx) {
    const g = bgmMasterGain;
    try {
      g.gain.cancelScheduledValues(audioCtx.currentTime);
      g.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
    } catch {
      // Ignore cleanup audio errors
    }
    bgmMasterGain = null;
  }
}

// ==================== EFEK SUARA GRATIS (SFX) ====================
export function playBuyBamboo(enabled: boolean): void {
  if (!enabled) return;
  playTone(260, 0.09, 'triangle', 0.09, 0);
  playTone(392, 0.14, 'triangle', 0.07, 0.06);
}

export function playReadyChime(enabled: boolean): void {
  if (!enabled) return;
  playTone(587.33, 0.18, 'sine', 0.06, 0);
  playTone(880, 0.28, 'sine', 0.05, 0.1);
}

export function playOpenWobble(enabled: boolean): void {
  if (!enabled) return;
  playTone(220, 0.08, 'triangle', 0.07, 0);
  playTone(246.94, 0.08, 'triangle', 0.07, 0.18);
  playTone(293.66, 0.09, 'triangle', 0.08, 0.36);
  playTone(392, 0.11, 'triangle', 0.08, 0.56);
}

export function playRevealPop(enabled: boolean, isGold: boolean): void {
  if (!enabled) return;
  const notes = isGold ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [440, 554.37, 659.25, 880];
  notes.forEach((freq, i) => {
    playTone(freq, isGold ? 0.36 : 0.24, isGold ? 'sine' : 'triangle', isGold ? 0.085 : 0.075, i * 0.065);
  });
}

export function playCorrectAnswer(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.16, 'sine', 0.08, 0);
  playTone(659.25, 0.18, 'sine', 0.08, 0.08);
  playTone(783.99, 0.28, 'sine', 0.09, 0.16);
}

export function playWrongAnswer(enabled: boolean): void {
  if (!enabled) return;
  playTone(330, 0.18, 'triangle', 0.065, 0);
  playTone(261.63, 0.24, 'triangle', 0.06, 0.11);
}

export function playSellCoin(enabled: boolean): void {
  if (!enabled) return;
  playTone(987.77, 0.1, 'sine', 0.065, 0);
  playTone(1318.5, 0.2, 'sine', 0.06, 0.07);
}

export function playUnlockChime(enabled: boolean): void {
  if (!enabled) return;
  playTone(392, 0.16, 'triangle', 0.08, 0);
  playTone(587.33, 0.22, 'sine', 0.08, 0.1);
  playTone(783.99, 0.32, 'sine', 0.075, 0.22);
}

export function playVictoryFanfare(enabled: boolean): void {
  if (!enabled) return;
  const melody = [
    { f: 523.25, d: 0.18, t: 0 },
    { f: 659.25, d: 0.18, t: 0.12 },
    { f: 783.99, d: 0.2, t: 0.24 },
    { f: 1046.5, d: 0.32, t: 0.36 },
    { f: 783.99, d: 0.18, t: 0.56 },
    { f: 1046.5, d: 0.52, t: 0.7 },
  ];
  melody.forEach((n) => playTone(n.f, n.d, 'triangle', 0.085, n.t));
}
