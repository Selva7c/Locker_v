import type { AudioSamplePreset } from '../data/cinemaVisuals';

let sharedAudioCtx: AudioContext | null = null;
let activeMasterGain: GainNode | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let stopTimer: number | null = null;
let currentActivePreset: AudioSamplePreset | null = null;
let activeOnEnded: (() => void) | null = null;

type PresetListener = (preset: AudioSamplePreset | null) => void;
const presetListeners = new Set<PresetListener>();

function notifyPresetListeners(preset: AudioSamplePreset | null): void {
  currentActivePreset = preset;
  for (const listener of presetListeners) {
    try {
      listener(preset);
    } catch {
      // ignore listener errors
    }
  }
}

export function subscribeActiveAudioPreset(listener: PresetListener): () => void {
  presetListeners.add(listener);
  listener(currentActivePreset);
  return () => {
    presetListeners.delete(listener);
  };
}

export function getActiveAudioPreset(): AudioSamplePreset | null {
  return currentActivePreset;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

export function stopAllStudioAudio(): void {
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  if (activeMasterGain && sharedAudioCtx) {
    try {
      const now = sharedAudioCtx.currentTime;
      activeMasterGain.gain.cancelScheduledValues(now);
      activeMasterGain.gain.setValueAtTime(activeMasterGain.gain.value, now);
      activeMasterGain.gain.linearRampToValueAtTime(0.0001, now + 0.05);
      const oldGain = activeMasterGain;
      window.setTimeout(() => {
        try {
          oldGain.disconnect();
        } catch {
          // ignore
        }
      }, 70);
    } catch {
      // ignore
    }
    activeMasterGain = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  const prevCb = activeOnEnded;
  activeOnEnded = null;
  notifyPresetListeners(null);
  prevCb?.();
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function playTone(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  dur: number,
  type: OscillatorType,
  gainPeak: number,
  endFreq?: number,
): void {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  if (endFreq && endFreq > 0) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + dur);
  }
  g.gain.setValueAtTime(0.0001, startTime);
  g.gain.linearRampToValueAtTime(gainPeak, startTime + Math.min(0.03, dur * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);
  osc.connect(g);
  g.connect(dest);
  osc.start(startTime);
  osc.stop(startTime + dur + 0.03);
}

/**
 * Plays 24 distinct, zero-dependency Web Audio API studio previews + free Gemini TTS
 * voice samples covering Score/Music, Ambience, Magic/VFX, Foley, Transitions, and Dialogue.
 */
export function playAudioSample(
  preset: AudioSamplePreset,
  onEnded?: () => void,
): number {
  stopAllStudioAudio();

  // Voice presets use free Gemini TTS with instant Web Speech fallback
  if (
    preset === 'dialogue_sample' ||
    preset === 'voice_weary_mentor' ||
    preset === 'voice_hushed_whisper'
  ) {
    notifyPresetListeners(preset);
    activeOnEnded = onEnded ?? null;
    const voiceSpec =
      preset === 'voice_weary_mentor'
        ? {
            text: 'Nobody was here. Every nine hours... forever. Shift is over.',
            voice: 'Charon',
            style: 'weary elderly night watchman gravelly baritone calm slow pace',
          }
        : preset === 'voice_hushed_whisper'
          ? {
              text: 'Someone left a bag in locker thirteen... I want everything.',
              voice: 'Aoede',
              style: 'hushed intense thriller whisper close microphone',
            }
          : {
              text: 'Wish I had new ones! Wait—fifty thousand dollars, small bills!',
              voice: 'Puck',
              style: 'bright expressive young protagonist energetic cinematic acting',
            };

    void speakStudioVoice(
      voiceSpec.text,
      'en',
      voiceSpec.voice,
      voiceSpec.style,
      () => {
        if (currentActivePreset === preset) {
          notifyPresetListeners(null);
        }
        const cb = activeOnEnded;
        activeOnEnded = null;
        cb?.();
      },
      true,
    );
    return 3500;
  }

  const ctx = getAudioContext();
  if (!ctx) {
    onEnded?.();
    return 0;
  }

  notifyPresetListeners(preset);
  activeOnEnded = onEnded ?? null;

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.32, now);
  master.connect(ctx.destination);
  activeMasterGain = master;

  let durationMs = 2800;

  // ==================== 1. SCORE & MUSIC (5) ====================
  if (preset === 'heist_jazz') {
    durationMs = 3400;
    // Walking upright bass (Cm7 -> Fm7 -> G7 -> Cm7) + muted brass stabs + ride brush
    const bassNotes = [65.41, 77.78, 87.31, 98.0, 87.31, 77.78, 98.0, 65.41];
    bassNotes.forEach((freq, i) => {
      playTone(ctx, master, freq, now + i * 0.38, 0.34, 'triangle', 0.48, freq * 0.98);
    });
    const brassStabs = [
      { t: 0.38, notes: [261.63, 311.13, 392.0] },
      { t: 1.14, notes: [293.66, 349.23, 440.0] },
      { t: 2.28, notes: [261.63, 311.13, 466.16] },
    ];
    brassStabs.forEach(({ t, notes }) => {
      notes.forEach((f) => playTone(ctx, master, f, now + t, 0.24, 'sawtooth', 0.1));
    });
    for (let i = 0; i < 8; i += 1) {
      const brush = ctx.createBufferSource();
      brush.buffer = createNoiseBuffer(ctx, 0.08);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(5200, now + i * 0.38);
      const g = ctx.createGain();
      g.gain.setValueAtTime(i % 2 === 0 ? 0.07 : 0.12, now + i * 0.38);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.38 + 0.07);
      brush.connect(hp);
      hp.connect(g);
      g.connect(master);
      brush.start(now + i * 0.38);
    }
  } else if (preset === 'melancholic_piano') {
    durationMs = 3800;
    // Sparse emotional minor piano motif + warm string pad
    const pianoNotes = [
      { t: 0.0, f: 220.0, d: 1.4 }, // A3
      { t: 0.75, f: 329.63, d: 1.2 }, // E4
      { t: 1.5, f: 261.63, d: 1.3 }, // C4
      { t: 2.25, f: 246.94, d: 1.5 }, // B3
    ];
    pianoNotes.forEach(({ t, f, d }) => {
      playTone(ctx, master, f, now + t, d, 'sine', 0.3);
      playTone(ctx, master, f * 2, now + t, d * 0.65, 'triangle', 0.08);
    });
    [110.0, 164.81, 220.0].forEach((padF) => {
      playTone(ctx, master, padF, now, 3.6, 'sine', 0.08);
    });
  } else if (preset === 'cyberpunk_synth') {
    durationMs = 3400;
    // Driving analog synthwave arpeggio + sub pulse
    const arp = [130.81, 155.56, 196.0, 233.08, 261.63, 233.08, 196.0, 155.56];
    for (let i = 0; i < 16; i += 1) {
      const f = arp[i % arp.length];
      const t = now + i * 0.19;
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1400 + (i % 4) * 350, t);
      lp.frequency.exponentialRampToValueAtTime(320, t + 0.17);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.18);
    }
    for (let b = 0; b < 4; b += 1) {
      playTone(ctx, master, 65.41, now + b * 0.76, 0.35, 'sine', 0.42, 42);
    }
  } else if (preset === 'epic_orchestral') {
    durationMs = 3600;
    // Sweeping low horn + layered string chord swell + timpani hit
    const chord = [130.81, 196.0, 261.63, 329.63, 392.0];
    chord.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, now);
      lp.frequency.linearRampToValueAtTime(2200, now + 2.2);
      lp.frequency.exponentialRampToValueAtTime(520, now + 3.4);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.13, now + 2.1);
      g.gain.exponentialRampToValueAtTime(0.001, now + 3.5);
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 3.55);
    });
    playTone(ctx, master, 98, now + 2.15, 0.9, 'sine', 0.55, 44);
  } else if (preset === 'suspense_drone') {
    durationMs = 3500;
    // Deep dissonant thriller drone + sharp clockwork ticks
    [55.0, 58.27, 110.0].forEach((f) => {
      playTone(ctx, master, f, now, 3.4, 'sawtooth', 0.09);
    });
    for (let i = 0; i < 6; i += 1) {
      const t = now + i * 0.55;
      playTone(ctx, master, i % 2 === 0 ? 1800 : 1400, t, 0.04, 'square', 0.14);
    }
  }

  // ==================== 2. AMBIENCE & ROOM TONE (4) ====================
  else if (preset === 'basement_ambience') {
    durationMs = 3400;
    // 60Hz + 120Hz fluorescent tube hum + resonant echoing pipe drips
    const hum60 = ctx.createOscillator();
    const hum120 = ctx.createOscillator();
    const humGain = ctx.createGain();
    hum60.type = 'sine';
    hum60.frequency.setValueAtTime(60, now);
    hum120.type = 'triangle';
    hum120.frequency.setValueAtTime(120, now);
    humGain.gain.setValueAtTime(0.11, now);
    humGain.gain.exponentialRampToValueAtTime(0.001, now + 3.3);
    hum60.connect(humGain);
    hum120.connect(humGain);
    humGain.connect(master);
    hum60.start(now);
    hum120.start(now);
    hum60.stop(now + 3.35);
    hum120.stop(now + 3.35);

    [0.45, 1.35, 2.35].forEach((offset, idx) => {
      playTone(ctx, master, 1150 + idx * 140, now + offset, 0.14, 'sine', 0.24, 520);
      playTone(ctx, master, 1080 + idx * 120, now + offset + 0.18, 0.12, 'sine', 0.08, 490);
    });
  } else if (preset === 'retro_diner') {
    durationMs = 3400;
    // Warm mid-band crowd murmur + occasional ceramic cup & spoon clinks
    const chatter = ctx.createBufferSource();
    chatter.buffer = createNoiseBuffer(ctx, 3.3);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(680, now);
    bp.Q.setValueAtTime(1.4, now);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.14, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 3.25);
    chatter.connect(bp);
    bp.connect(cg);
    cg.connect(master);
    chatter.start(now);

    [0.35, 0.85, 1.65, 2.4, 2.75].forEach((offset, i) => {
      playTone(ctx, master, 2600 + i * 280, now + offset, 0.09, 'sine', 0.14);
    });
  } else if (preset === 'rain_alley') {
    durationMs = 3600;
    // Steady rain patter (filtered white noise) + soft low thunder swell
    const rain = ctx.createBufferSource();
    rain.buffer = createNoiseBuffer(ctx, 3.5);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2400, now);
    hp.Q.setValueAtTime(0.7, now);
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.001, now);
    rg.gain.linearRampToValueAtTime(0.24, now + 0.35);
    rg.gain.setValueAtTime(0.22, now + 3.0);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 3.5);
    rain.connect(hp);
    hp.connect(rg);
    rg.connect(master);
    rain.start(now);

    const thunder = ctx.createBufferSource();
    thunder.buffer = createNoiseBuffer(ctx, 2.0);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(125, now + 0.9);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.001, now + 0.9);
    tg.gain.linearRampToValueAtTime(0.32, now + 1.4);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    thunder.connect(lp);
    lp.connect(tg);
    tg.connect(master);
    thunder.start(now + 0.9);
  } else if (preset === 'city_traffic') {
    durationMs = 3400;
    // Distant highway air bed + passing car Doppler sweep
    const bed = ctx.createBufferSource();
    bed.buffer = createNoiseBuffer(ctx, 3.3);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(280, now);
    lp.frequency.linearRampToValueAtTime(750, now + 1.6);
    lp.frequency.linearRampToValueAtTime(240, now + 3.2);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.2, now);
    g.gain.linearRampToValueAtTime(0.34, now + 1.6);
    g.gain.exponentialRampToValueAtTime(0.001, now + 3.25);
    bed.connect(lp);
    lp.connect(g);
    g.connect(master);
    bed.start(now);
  }

  // ==================== 3. MAGIC & SCI-FI VFX (4) ====================
  else if (preset === 'wish_chime') {
    durationMs = 2800;
    // Crystalline bell arpeggio + warm chest-thumping whoosh
    const notes = [1046.5, 1318.5, 1567.98, 2093.0, 2637.02];
    notes.forEach((f, idx) => {
      playTone(ctx, master, f, now + idx * 0.11, 1.0, 'sine', 0.22);
    });
    const whoosh = ctx.createBufferSource();
    whoosh.buffer = createNoiseBuffer(ctx, 1.5);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(160, now + 0.1);
    lp.frequency.exponentialRampToValueAtTime(1100, now + 0.7);
    lp.frequency.exponentialRampToValueAtTime(90, now + 1.5);
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.001, now + 0.1);
    wg.gain.linearRampToValueAtTime(0.36, now + 0.65);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 1.55);
    whoosh.connect(lp);
    lp.connect(wg);
    wg.connect(master);
    whoosh.start(now + 0.1);
  } else if (preset === 'dissolve_fizz') {
    durationMs = 2800;
    // Sparkling high-frequency crackle + shimmering dust fade
    const fizz = ctx.createBufferSource();
    fizz.buffer = createNoiseBuffer(ctx, 2.5);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(3600, now);
    hp.frequency.exponentialRampToValueAtTime(7800, now + 2.3);
    hp.Q.setValueAtTime(2.0, now);
    const fg = ctx.createGain();
    fg.gain.setValueAtTime(0.01, now);
    fg.gain.linearRampToValueAtTime(0.28, now + 0.3);
    fg.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
    fizz.connect(hp);
    hp.connect(fg);
    fg.connect(master);
    fizz.start(now);

    for (let i = 0; i < 16; i += 1) {
      playTone(ctx, master, 2200 + (i % 5) * 650, now + 0.08 + i * 0.12, 0.05, 'sine', 0.1);
    }
  } else if (preset === 'portal_boom') {
    durationMs = 2800;
    // Rising energy charge -> massive white-out sub-bass boom
    playTone(ctx, master, 110, now, 0.7, 'sawtooth', 0.2, 680);
    playTone(ctx, master, 120, now + 0.72, 1.8, 'sine', 0.72, 34);
    const blast = ctx.createBufferSource();
    blast.buffer = createNoiseBuffer(ctx, 1.6);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, now + 0.72);
    lp.frequency.exponentialRampToValueAtTime(110, now + 2.2);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.55, now + 0.72);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 2.3);
    blast.connect(lp);
    lp.connect(bg);
    bg.connect(master);
    blast.start(now + 0.72);
  } else if (preset === 'glitch_spark') {
    durationMs = 2200;
    // Sharp plastic snap + erratic high-voltage crackle bursts
    [0.05, 0.22, 0.55, 0.68, 1.15, 1.24].forEach((offset, idx) => {
      playTone(ctx, master, 950 + (idx % 3) * 1100, now + offset, 0.06, 'sawtooth', 0.26, 220);
      const zap = ctx.createBufferSource();
      zap.buffer = createNoiseBuffer(ctx, 0.09);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2800, now + offset);
      const zg = ctx.createGain();
      zg.gain.setValueAtTime(0.28, now + offset);
      zg.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
      zap.connect(hp);
      hp.connect(zg);
      zg.connect(master);
      zap.start(now + offset);
    });
  }

  // ==================== 4. FOLEY & PHYSICAL IMPACTS (4) ====================
  else if (preset === 'foley_pack') {
    durationMs = 2400;
    // Ceramic dish stack clatter + wobbling plate settle
    [0.05, 0.16, 0.29, 0.44, 0.62, 0.95, 1.18, 1.48].forEach((offset, i) => {
      playTone(ctx, master, 1780 + (i % 4) * 310, now + offset, 0.11, 'sine', 0.25);
      playTone(ctx, master, 3200 + (i % 3) * 410, now + offset, 0.06, 'triangle', 0.1);
    });
  } else if (preset === 'locker_slam') {
    durationMs = 2200;
    // Metallic latch click (0.05s) + heavy hollow locker slam (0.45s) + spring rattle
    playTone(ctx, master, 2100, now + 0.05, 0.04, 'square', 0.2);
    const slamT = now + 0.45;
    playTone(ctx, master, 155, slamT, 0.3, 'square', 0.48, 44);
    const clang = ctx.createBufferSource();
    clang.buffer = createNoiseBuffer(ctx, 0.35);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1280, slamT);
    bp.Q.setValueAtTime(3.2, slamT);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.42, slamT);
    cg.gain.exponentialRampToValueAtTime(0.001, slamT + 0.32);
    clang.connect(bp);
    bp.connect(cg);
    cg.connect(master);
    clang.start(slamT);
    // Locker metal ring decay
    playTone(ctx, master, 420, slamT + 0.02, 0.65, 'triangle', 0.16);
  } else if (preset === 'car_chase') {
    durationMs = 3000;
    // Engine growl rev + rubber tire screech + distant police siren wail
    playTone(ctx, master, 78, now, 1.1, 'sawtooth', 0.24, 195);
    playTone(ctx, master, 1020, now + 0.55, 0.75, 'sawtooth', 0.13, 1340);
    // Siren wail
    const siren = ctx.createOscillator();
    const sg = ctx.createGain();
    siren.type = 'sine';
    siren.frequency.setValueAtTime(620, now + 1.1);
    siren.frequency.linearRampToValueAtTime(980, now + 1.85);
    siren.frequency.linearRampToValueAtTime(620, now + 2.65);
    sg.gain.setValueAtTime(0.001, now + 1.1);
    sg.gain.linearRampToValueAtTime(0.14, now + 1.45);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 2.85);
    siren.connect(sg);
    sg.connect(master);
    siren.start(now + 1.1);
    siren.stop(now + 2.9);
  } else if (preset === 'wet_footsteps') {
    durationMs = 2600;
    // Rhythmic wet tile steps (heel thump + crisp water splash)
    [0.1, 0.62, 1.14, 1.66, 2.15].forEach((offset) => {
      playTone(ctx, master, 145, now + offset, 0.09, 'sine', 0.34, 58);
      const splash = ctx.createBufferSource();
      splash.buffer = createNoiseBuffer(ctx, 0.11);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200, now + offset);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16, now + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
      splash.connect(bp);
      bp.connect(g);
      g.connect(master);
      splash.start(now + offset + 0.02);
    });
  }

  // ==================== 5. TRANSITIONS, RISERS & STINGERS (4) ====================
  else if (preset === 'whip_whoosh') {
    durationMs = 1800;
    // Double fast air-swipe whip-pan whooshes
    [0.08, 0.88].forEach((offset) => {
      const swipe = ctx.createBufferSource();
      swipe.buffer = createNoiseBuffer(ctx, 0.45);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(320, now + offset);
      bp.frequency.exponentialRampToValueAtTime(3200, now + offset + 0.18);
      bp.frequency.exponentialRampToValueAtTime(280, now + offset + 0.42);
      bp.Q.setValueAtTime(1.8, now + offset);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.45, now + offset + 0.17);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.44);
      swipe.connect(bp);
      bp.connect(g);
      g.connect(master);
      swipe.start(now + offset);
    });
  } else if (preset === 'cinematic_riser') {
    durationMs = 3100;
    // Escalating pitch riser -> sudden silence beat -> massive trailer slam hit
    playTone(ctx, master, 110, now, 2.0, 'sawtooth', 0.22, 1320);
    const noiseRise = ctx.createBufferSource();
    noiseRise.buffer = createNoiseBuffer(ctx, 2.0);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(300, now);
    bp.frequency.exponentialRampToValueAtTime(5200, now + 1.98);
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.01, now);
    rg.gain.linearRampToValueAtTime(0.32, now + 1.95);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 2.02);
    noiseRise.connect(bp);
    bp.connect(rg);
    rg.connect(master);
    noiseRise.start(now);

    // Slam hit after 120ms tension gap
    playTone(ctx, master, 135, now + 2.15, 0.85, 'sine', 0.75, 36);
    playTone(ctx, master, 260, now + 2.15, 0.25, 'square', 0.24, 65);
  } else if (preset === 'heartbeat_thump') {
    durationMs = 3200;
    // Deep muffled lub-dub cinematic heartbeat slowing down
    [0.15, 1.15, 2.15].forEach((offset) => {
      playTone(ctx, master, 86, now + offset, 0.16, 'sine', 0.58, 38);
      playTone(ctx, master, 74, now + offset + 0.24, 0.2, 'sine', 0.42, 34);
    });
  } else if (preset === 'comic_record_scratch') {
    durationMs = 1900;
    // Brief playful jazz note cut short by rapid vinyl scratch-zip + freeze silence
    playTone(ctx, master, 329.63, now, 0.35, 'triangle', 0.25);
    playTone(ctx, master, 392.0, now + 0.22, 0.25, 'triangle', 0.25);
    // Vinyl scratch zip
    const sc = ctx.createOscillator();
    const scg = ctx.createGain();
    sc.type = 'sawtooth';
    sc.frequency.setValueAtTime(1600, now + 0.5);
    sc.frequency.exponentialRampToValueAtTime(180, now + 0.68);
    sc.frequency.exponentialRampToValueAtTime(1450, now + 0.82);
    sc.frequency.exponentialRampToValueAtTime(140, now + 1.05);
    scg.gain.setValueAtTime(0.32, now + 0.5);
    scg.gain.exponentialRampToValueAtTime(0.001, now + 1.12);
    sc.connect(scg);
    scg.connect(master);
    sc.start(now + 0.5);
    sc.stop(now + 1.15);
  }

  stopTimer = window.setTimeout(() => {
    stopTimer = null;
    if (currentActivePreset === preset) {
      notifyPresetListeners(null);
    }
    const cb = activeOnEnded;
    activeOnEnded = null;
    cb?.();
  }, durationMs);

  return durationMs;
}

/**
 * Speaks dialogue or AI Director replies using FREE-tier Gemini 3.8 Flash Lite TTS
 * (/api/tts), automatically falling back to browser Web Speech API if offline or rate-limited.
 */
export async function speakStudioVoice(
  text: string,
  language: 'en' | 'ta' | 'ta-en' = 'en',
  voice = 'Kore',
  style = 'clear warm film director voice',
  onEnded?: () => void,
  preservePresetState = false,
): Promise<boolean> {
  if (!preservePresetState) {
    stopAllStudioAudio();
  }
  const clean = text.replace(/[*#`_]/g, '').trim().slice(0, 750);
  if (!clean) {
    onEnded?.();
    return false;
  }

  // Try free-tier Gemini TTS backend first
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: clean,
        language,
        voice,
        style,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        const mime = data.mimeType || 'audio/wav';
        const audio = new Audio(`data:${mime};base64,${data.audioBase64}`);
        activeAudioEl = audio;
        audio.onended = () => {
          activeAudioEl = null;
          onEnded?.();
        };
        audio.onerror = () => {
          activeAudioEl = null;
          fallbackBrowserSpeech(clean, language, onEnded);
        };
        await audio.play();
        return true;
      }
    }
  } catch {
    // Fall back gracefully to browser SpeechSynthesis
  }

  return fallbackBrowserSpeech(clean, language, onEnded);
}

function fallbackBrowserSpeech(
  text: string,
  language: 'en' | 'ta' | 'ta-en',
  onEnded?: () => void,
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnded?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = language === 'ta' ? 'ta-IN' : 'en-US';
    utter.rate = 0.98;
    utter.onend = () => onEnded?.();
    utter.onerror = () => onEnded?.();
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    onEnded?.();
    return false;
  }
}
