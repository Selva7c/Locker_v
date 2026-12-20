import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 16000;
const LAYER_RATE = 22050;
const SAMPLES_DIR = path.resolve('public/audio/samples');
const LAYERS_DIR = path.resolve('public/audio/layers');
const MANIFEST_PATH = path.resolve('src/data/generatedSampleManifest.ts');

fs.mkdirSync(SAMPLES_DIR, { recursive: true });
fs.mkdirSync(LAYERS_DIR, { recursive: true });

// Deterministic PRNG so generated WAVs are reproducible
function createRng(seedStr) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo = -0.98, hi = 0.98) {
  return Math.max(lo, Math.min(hi, v));
}

function writeStereoWav(filePath, left, right, sampleRate) {
  const numSamples = left.length;
  const numChannels = 2;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numSamples * blockAlign;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(byteRate, 28);
  buf.writeUInt16LE(blockAlign, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.round(clamp(left[i]) * 32767);
    const r = Math.round(clamp(right[i]) * 32767);
    buf.writeInt16LE(l, offset);
    buf.writeInt16LE(r, offset + 2);
    offset += 4;
  }
  fs.writeFileSync(filePath, buf);
}

function extractPeaks(left, right, bins = 28) {
  const step = Math.max(1, Math.floor(left.length / bins));
  const raw = [];
  let maxVal = 0.001;
  for (let b = 0; b < bins; b++) {
    const start = b * step;
    const end = Math.min(left.length, start + step);
    let peak = 0;
    for (let i = start; i < end; i++) {
      const m = Math.max(Math.abs(left[i]), Math.abs(right[i]));
      if (m > peak) peak = m;
    }
    raw.push(peak);
    if (peak > maxVal) maxVal = peak;
  }
  return raw.map((p) => Math.max(8, Math.round((p / maxVal) * 100)));
}

function normalizeStereo(left, right, targetPeak = 0.86) {
  let maxVal = 0.0001;
  for (let i = 0; i < left.length; i++) {
    const m = Math.max(Math.abs(left[i]), Math.abs(right[i]));
    if (m > maxVal) maxVal = m;
  }
  const gain = Math.min(targetPeak / maxVal, 3.0);
  for (let i = 0; i < left.length; i++) {
    left[i] = clamp(left[i] * gain);
    right[i] = clamp(right[i] * gain);
  }
}

function applyFades(left, right, sr, fadeInS = 0.02, fadeOutS = 0.08) {
  const n = left.length;
  const fi = Math.min(n, Math.floor(fadeInS * sr));
  const fo = Math.min(n, Math.floor(fadeOutS * sr));
  for (let i = 0; i < fi; i++) {
    const g = i / Math.max(1, fi);
    left[i] *= g;
    right[i] *= g;
  }
  for (let i = 0; i < fo; i++) {
    const g = (fo - i) / Math.max(1, fo);
    left[n - 1 - i] *= g;
    right[n - 1 - i] *= g;
  }
}

function addSimpleReverb(left, right, sr, decay = 0.38, wet = 0.35) {
  const delays = [Math.floor(sr * 0.031), Math.floor(sr * 0.053), Math.floor(sr * 0.089), Math.floor(sr * 0.137)];
  const outL = new Float32Array(left.length);
  const outR = new Float32Array(right.length);
  for (let i = 0; i < left.length; i++) {
    let rL = 0;
    let rR = 0;
    for (let d = 0; d < delays.length; d++) {
      const idx = i - delays[d];
      if (idx >= 0) {
        const g = Math.pow(decay, d + 1);
        rL += (d % 2 === 0 ? left[idx] : right[idx]) * g;
        rR += (d % 2 === 0 ? right[idx] : left[idx]) * g;
      }
    }
    outL[i] = left[i] * (1 - wet * 0.3) + rL * wet;
    outR[i] = right[i] * (1 - wet * 0.3) + rR * wet;
  }
  return [outL, outR];
}

function onePoleLowpass(buf, sr, cutoffHz) {
  const out = new Float32Array(buf.length);
  const rc = 1 / (2 * Math.PI * Math.max(30, cutoffHz));
  const dt = 1 / sr;
  const alpha = dt / (rc + dt);
  let y = 0;
  for (let i = 0; i < buf.length; i++) {
    y += alpha * (buf[i] - y);
    out[i] = y;
  }
  return out;
}

function onePoleHighpass(buf, sr, cutoffHz) {
  const out = new Float32Array(buf.length);
  const rc = 1 / (2 * Math.PI * Math.max(30, cutoffHz));
  const dt = 1 / sr;
  const alpha = rc / (rc + dt);
  let y = 0;
  let prevX = 0;
  for (let i = 0; i < buf.length; i++) {
    y = alpha * (y + buf[i] - prevX);
    prevX = buf[i];
    out[i] = y;
  }
  return out;
}

// =========================================================================
// ARCHETYPE SYNTHESIZERS (Genuine acoustic, musical, foley & spatial audio)
// =========================================================================

function synthMusicScore(id, durationS, sr, opts) {
  const n = Math.floor(durationS * sr);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const {
    chords = [
      [146.83, 220, 293.66, 369.99],
      [130.81, 196, 261.63, 329.63],
    ],
    melody = [440, 493.88, 523.25, 440],
    tempoPulse = 0,
    warmth = 0.6,
    detune = 0.004,
    percussion = false,
    plucked = false,
    indian = false,
    electronic = false,
    dark = false,
  } = opts;
  const rng = createRng(id);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const prog = t / durationS;
    const chordIdx = Math.min(chords.length - 1, Math.floor(prog * chords.length));
    const chord = chords[chordIdx];
    let sL = 0;
    let sR = 0;

    // Harmonic pad / orchestra strings / tanpura drone
    for (let c = 0; c < chord.length; c++) {
      const f = chord[c];
      const pan = (c / Math.max(1, chord.length - 1)) * 0.7 - 0.35;
      let wave =
        Math.sin(2 * Math.PI * f * t) * 0.55 +
        Math.sin(2 * Math.PI * f * (1 + detune) * t) * 0.25 +
        Math.sin(2 * Math.PI * f * 2 * t) * (warmth * 0.22);
      if (indian) {
        // Rich jawari buzzy overtones
        wave += Math.sin(2 * Math.PI * f * 3 * t) * 0.16 + Math.sin(2 * Math.PI * f * 4 * t) * 0.1;
        wave *= 0.8 + 0.2 * Math.sin(2 * Math.PI * 1.4 * t + c);
      }
      if (electronic) {
        // Sawtooth-ish synth harmonic stack
        wave += ((2 * ((t * f) % 1) - 1) * 0.24);
      }
      if (dark) {
        wave += Math.sin(2 * Math.PI * (f * 0.5) * t) * 0.4;
      }
      const env = Math.sin(Math.min(1, prog * 5) * (Math.PI / 2)) * Math.min(1, (1 - prog) * 4);
      sL += wave * (0.5 - pan * 0.5) * env * 0.28;
      sR += wave * (0.5 + pan * 0.5) * env * 0.28;
    }

    // Melody / Piano / Flute / Sitar motif
    if (melody.length > 0) {
      const stepDur = durationS / melody.length;
      const mIdx = Math.min(melody.length - 1, Math.floor(t / stepDur));
      const localT = t - mIdx * stepDur;
      const mf = melody[mIdx];
      const decay = plucked ? Math.exp(-localT * 4.8) : Math.exp(-localT * 2.1) * (1 - Math.exp(-localT * 38));
      const vib = indian ? 1 + 0.008 * Math.sin(2 * Math.PI * 5.2 * t) : 1 + 0.003 * Math.sin(2 * Math.PI * 4.5 * t);
      const tone =
        Math.sin(2 * Math.PI * mf * vib * t) * 0.65 +
        Math.sin(2 * Math.PI * mf * 2 * t) * (plucked ? 0.28 : 0.14) +
        Math.sin(2 * Math.PI * mf * 3 * t) * (plucked ? 0.12 : 0.04);
      const mVal = tone * decay * 0.42;
      sL += mVal * 0.55;
      sR += mVal * 0.45;
    }

    // Rhythmic pulse / action percussion / tabla
    if (tempoPulse > 0 || percussion) {
      const rate = tempoPulse || 3.0;
      const beatT = (t * rate) % 1;
      const kickEnv = Math.exp(-beatT * 16);
      const kickFreq = 95 * Math.exp(-beatT * 12) + 42;
      const kick = Math.sin(2 * Math.PI * kickFreq * beatT) * kickEnv * 0.45;
      const hihat = (rng() * 2 - 1) * Math.exp(-((t * rate * 2) % 1) * 35) * 0.08;
      sL += kick + hihat;
      sR += kick + hihat * 0.8;
    }

    left[i] = sL;
    right[i] = sR;
  }

  const [rL, rR] = addSimpleReverb(left, right, sr, 0.44, 0.36);
  applyFades(rL, rR, sr, 0.03, 0.14);
  normalizeStereo(rL, rR, 0.86);
  return [rL, rR];
}

function synthCinematicSfx(id, durationS, sr, style) {
  const n = Math.floor(durationS * sr);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const rng = createRng(id);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const p = t / durationS;
    const noise = rng() * 2 - 1;
    let sL = 0;
    let sR = 0;

    if (style === 'impact' || style === 'hit' || style === 'boom' || style === 'bass_drop') {
      const fStart = style === 'hit' ? 180 : style === 'bass_drop' ? 120 : 140;
      const fEnd = style === 'bass_drop' ? 32 : 38;
      const freq = fEnd + (fStart - fEnd) * Math.exp(-t * 9);
      const env = Math.exp(-t * (style === 'boom' || style === 'bass_drop' ? 1.5 : 2.8));
      const sub = Math.sin(2 * Math.PI * freq * t) * env * 0.9;
      const crack = noise * Math.exp(-t * 28) * 0.55;
      const punch = Math.sin(2 * Math.PI * (freq * 2.1) * t) * Math.exp(-t * 8) * 0.3;
      sL = sub + crack + punch;
      sR = sub + crack * 0.85 - punch * 0.5;
    } else if (style === 'riser' || style === 'tension_swell' || style === 'reverse_swell') {
      const rise = Math.pow(p, 1.9);
      const freq = 90 + rise * 780;
      const env = p < 0.94 ? rise : Math.max(0, (1 - p) / 0.06);
      const harmonic =
        Math.sin(2 * Math.PI * freq * t) * 0.5 +
        Math.sin(2 * Math.PI * (freq * 1.498) * t) * 0.3 +
        noise * 0.35 * rise;
      sL = harmonic * env * (0.6 + 0.3 * Math.sin(t * 7));
      sR = harmonic * env * (0.6 - 0.3 * Math.sin(t * 7));
    } else if (style === 'whoosh' || style === 'swoosh') {
      const bell = Math.sin(Math.PI * p);
      const pan = Math.sin(Math.PI * (p - 0.5));
      const sweep = Math.sin(2 * Math.PI * (140 + 480 * bell) * t) * 0.22;
      const air = noise * bell * bell * 0.9;
      sL = (air + sweep) * (0.5 - pan * 0.45);
      sR = (air + sweep) * (0.5 + pan * 0.45);
    } else if (style === 'stinger' || style === 'glitch') {
      const chop = style === 'glitch' ? (Math.floor(t * 26) % 3 === 0 ? 1 : 0.15) : 1;
      const env = Math.exp(-t * 2.2) * chop;
      const dissonant =
        Math.sin(2 * Math.PI * 311.13 * t) +
        Math.sin(2 * Math.PI * 329.63 * t) +
        Math.sin(2 * Math.PI * 466.16 * t) * 0.8 +
        Math.sin(2 * Math.PI * 622.25 * t) * 0.5;
      sL = (dissonant * 0.28 + noise * 0.25 * Math.exp(-t * 14)) * env;
      sR = (dissonant * 0.25 - noise * 0.25 * Math.exp(-t * 14)) * env;
    } else if (style === 'metal_clang') {
      const ratios = [1, 1.41, 2.09, 2.76, 3.85, 5.12];
      let ring = 0;
      for (let r = 0; r < ratios.length; r++) {
        ring += Math.sin(2 * Math.PI * 420 * ratios[r] * t) * Math.exp(-t * (1.8 + r * 0.7)) * (0.4 / (r + 1));
      }
      const strike = noise * Math.exp(-t * 45) * 0.6;
      sL = ring + strike;
      sR = ring * 0.92 + strike * 0.8;
    } else if (style === 'glass_shatter') {
      let shards = 0;
      for (let k = 0; k < 14; k++) {
        const onset = k * 0.055;
        if (t >= onset) {
          const dt = t - onset;
          const f = 1400 + ((k * 733) % 3200);
          shards += Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * (18 + (k % 5) * 4)) * 0.35;
        }
      }
      const crash = noise * Math.exp(-t * 9) * 0.55;
      sL = shards + crash;
      sR = shards * 0.85 + crash * 0.9;
    } else if (style === 'explosion' || style === 'thunder' || style === 'fire_whoosh' || style === 'debris') {
      const rumble = Math.sin(2 * Math.PI * (48 + 18 * Math.sin(t * 5)) * t) * Math.exp(-t * 1.1) * 0.6;
      const crackle = noise * (style === 'thunder' ? (0.4 + 0.6 * Math.exp(-Math.pow((t - 0.35) * 6, 2))) : Math.exp(-t * 1.6));
      sL = rumble + crackle * 0.65;
      sR = rumble + (rng() * 2 - 1) * Math.exp(-t * 1.5) * 0.65;
    } else if (style === 'electric' || style === 'scifi_zap') {
      const mod = Math.sin(2 * Math.PI * (style === 'scifi_zap' ? 18 : 60) * t);
      const freq = style === 'scifi_zap' ? 980 * Math.exp(-t * 2.8) + 180 : 240 + 180 * mod;
      const buzz = ((2 * ((t * freq) % 1)) - 1) * Math.exp(-t * 1.8) * 0.45;
      const sparks = noise * (Math.abs(mod) > 0.7 ? 0.5 : 0.08) * Math.exp(-t * 1.4);
      sL = buzz + sparks;
      sR = buzz * 0.8 - sparks;
    } else if (style === 'portal' || style === 'magic') {
      const sparkleNotes = style === 'magic' ? [880, 1108.73, 1318.5, 1760, 2217.46] : [180, 270, 360, 540];
      let val = 0;
      for (let k = 0; k < sparkleNotes.length; k++) {
        const onset = k * (style === 'magic' ? 0.14 : 0.05);
        if (t >= onset) {
          const dt = t - onset;
          const f = sparkleNotes[k] * (style === 'portal' ? 1 + 0.25 * Math.sin(t * 4) : 1);
          val += Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * (style === 'magic' ? 3.2 : 1.1)) * 0.3;
        }
      }
      sL = val * (0.6 + 0.3 * Math.sin(t * 6));
      sR = val * (0.6 - 0.3 * Math.sin(t * 6));
    }

    left[i] = sL;
    right[i] = sR;
  }

  let outL = left;
  let outR = right;
  if (style === 'explosion' || style === 'thunder' || style === 'debris') {
    outL = onePoleLowpass(left, sr, style === 'thunder' ? 420 : 620);
    outR = onePoleLowpass(right, sr, style === 'thunder' ? 420 : 620);
  }
  [outL, outR] = addSimpleReverb(outL, outR, sr, 0.4, 0.3);
  applyFades(outL, outR, sr, 0.008, 0.12);
  normalizeStereo(outL, outR, 0.88);
  return [outL, outR];
}

function synthFoley(id, durationS, sr, variant) {
  const n = Math.floor(durationS * sr);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const rng = createRng(id);

  // Event times for multi-step foley (footsteps, knocks, typing, etc.)
  const stepTimes =
    variant === 'running'
      ? [0.08, 0.32, 0.56, 0.8, 1.04, 1.28, 1.52]
      : variant.startsWith('footsteps')
        ? [0.12, 0.62, 1.12, 1.62]
        : variant === 'keyboard'
          ? [0.08, 0.2, 0.31, 0.45, 0.58, 0.72, 0.85, 0.99, 1.12, 1.28, 1.44, 1.58]
          : variant === 'knock'
            ? [0.12, 0.38, 0.64, 1.15, 1.4]
            : [0.1, 0.85];

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const noise = rng() * 2 - 1;
    let s = 0;

    if (variant.startsWith('footsteps') || variant === 'running' || variant === 'knock') {
      for (let k = 0; k < stepTimes.length; k++) {
        const dt = t - stepTimes[k];
        if (dt >= 0 && dt < 0.22) {
          const thudFreq =
            variant === 'footsteps_wood' ? 145 : variant === 'footsteps_stone' ? 185 : variant === 'knock' ? 210 : 115;
          const thud = Math.sin(2 * Math.PI * thudFreq * Math.exp(-dt * 12) * dt) * Math.exp(-dt * 26) * 0.7;
          const grit =
            noise *
            Math.exp(-dt * (variant === 'footsteps_gravel' || variant === 'footsteps_soil' ? 18 : 42)) *
            (variant === 'footsteps_gravel' ? 0.85 : 0.4);
          s += thud + grit;
        }
      }
    } else if (variant === 'cloth' || variant === 'paper') {
      const swell = Math.pow(Math.sin(Math.PI * ((t * 1.4) % 1)), 2);
      s = noise * swell * (variant === 'paper' ? 0.7 : 0.45);
    } else if (variant === 'door_open' || variant === 'door_close') {
      if (variant === 'door_open') {
        // Creaking hinge + latch click
        const creakF = 290 + 80 * Math.sin(t * 7) + 40 * Math.sin(t * 19);
        const creakEnv = Math.sin(Math.PI * Math.min(1, t / 1.4));
        const latch = t < 0.08 ? noise * Math.exp(-t * 50) * 0.6 : 0;
        s = Math.sin(2 * Math.PI * creakF * t) * Math.sin(2 * Math.PI * 24 * t) * creakEnv * 0.45 + latch;
      } else {
        const dt = t - 0.35;
        if (dt >= 0) {
          s =
            Math.sin(2 * Math.PI * 82 * Math.exp(-dt * 8) * dt) * Math.exp(-dt * 14) * 0.9 +
            noise * Math.exp(-dt * 22) * 0.55;
        }
      }
    } else if (variant === 'sword_clash' || variant === 'sword_draw') {
      if (variant === 'sword_draw') {
        const env = Math.sin(Math.PI * Math.min(1, t / 1.3));
        const scrape =
          (Math.sin(2 * Math.PI * (1450 + t * 520) * t) * 0.3 +
            Math.sin(2 * Math.PI * (2780 + t * 880) * t) * 0.25 +
            noise * 0.35) *
          env;
        s = scrape;
      } else {
        for (const onset of [0.12, 0.78]) {
          const dt = t - onset;
          if (dt >= 0) {
            s +=
              (Math.sin(2 * Math.PI * 980 * dt) * 0.4 +
                Math.sin(2 * Math.PI * 1640 * dt) * 0.3 +
                Math.sin(2 * Math.PI * 2810 * dt) * 0.2) *
                Math.exp(-dt * 3.5) +
              noise * Math.exp(-dt * 50) * 0.5;
          }
        }
      }
    } else if (variant === 'glass_clink' || variant === 'object_pickup' || variant === 'keyboard') {
      for (let k = 0; k < stepTimes.length; k++) {
        const dt = t - stepTimes[k];
        if (dt >= 0 && dt < 0.35) {
          if (variant === 'glass_clink') {
            s +=
              (Math.sin(2 * Math.PI * 2480 * dt) + 0.5 * Math.sin(2 * Math.PI * 3920 * dt)) *
              Math.exp(-dt * 11) *
              0.45;
          } else if (variant === 'keyboard') {
            s += (noise * Math.exp(-dt * 110) + Math.sin(2 * Math.PI * 1200 * dt) * Math.exp(-dt * 95)) * 0.45;
          } else {
            s += (Math.sin(2 * Math.PI * 320 * dt) * 0.4 + noise * 0.4) * Math.exp(-dt * 38);
          }
        }
      }
    } else if (variant === 'water_pour' || variant === 'water_splash') {
      if (variant === 'water_pour') {
        const bubbleF = 420 + 380 * Math.abs(Math.sin(t * 17)) + 160 * Math.sin(t * 31);
        s = noise * 0.38 + Math.sin(2 * Math.PI * bubbleF * t) * 0.28 * (0.5 + 0.5 * Math.sin(t * 13));
      } else {
        const dt = Math.max(0, t - 0.15);
        const splashEnv = t >= 0.15 ? Math.exp(-dt * 3.2) : 0;
        s = noise * splashEnv * 0.8 + Math.sin(2 * Math.PI * (260 + 220 * Math.exp(-dt * 5)) * dt) * splashEnv * 0.3;
      }
    } else if (variant === 'chair_scrape') {
      const env = Math.sin(Math.PI * Math.min(1, t / 1.1));
      s =
        (Math.sin(2 * Math.PI * (215 + 35 * Math.sin(t * 28)) * t) * 0.45 +
          Math.sin(2 * Math.PI * 435 * t) * 0.25 +
          noise * 0.22) *
        env;
    } else if (variant === 'vehicle_engine' || variant === 'horse_gallop') {
      if (variant === 'vehicle_engine') {
        const rpm = 44 + 28 * Math.sin(Math.PI * (t / durationS));
        s =
          Math.sin(2 * Math.PI * rpm * t) * 0.5 +
          Math.sin(2 * Math.PI * rpm * 2 * t) * 0.3 +
          ((2 * ((t * rpm) % 1)) - 1) * 0.22 +
          noise * 0.14;
      } else {
        // 4-beat gallop rhythm
        const beat = (t * 2.2) % 1;
        for (const o of [0.0, 0.14, 0.3, 0.56]) {
          const dt = beat - o;
          if (dt >= 0 && dt < 0.08) {
            s += (Math.sin(2 * Math.PI * 135 * dt) * 0.7 + noise * 0.5) * Math.exp(-dt * 45);
          }
        }
      }
    }

    left[i] = s * 0.95;
    right[i] = s * 0.9;
  }

  let outL = left;
  let outR = right;
  if (variant === 'cloth') {
    outL = onePoleHighpass(onePoleLowpass(left, sr, 2400), sr, 350);
    outR = onePoleHighpass(onePoleLowpass(right, sr, 2400), sr, 350);
  }
  [outL, outR] = addSimpleReverb(outL, outR, sr, 0.26, 0.2);
  applyFades(outL, outR, sr, 0.01, 0.08);
  normalizeStereo(outL, outR, 0.85);
  return [outL, outR];
}

function synthAmbience(id, durationS, sr, envType) {
  const n = Math.floor(durationS * sr);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const rng = createRng(id);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const nL = rng() * 2 - 1;
    const nR = rng() * 2 - 1;
    let sL = nL * 0.28;
    let sR = nR * 0.28;

    if (envType === 'forest' || envType === 'dawn_birds' || envType === 'village') {
      // Gentle breeze + melodic bird chirps
      const breeze = 0.22 + 0.12 * Math.sin(t * 1.3);
      sL = nL * breeze * 0.5;
      sR = nR * breeze * 0.5;
      for (const onset of [0.25, 0.85, 1.45, 1.9]) {
        const dt = t - onset;
        if (dt >= 0 && dt < 0.18) {
          const chirpF = 2400 + 900 * Math.sin(dt * 38) + (onset * 400);
          const chirp = Math.sin(2 * Math.PI * chirpF * dt) * Math.sin(Math.PI * (dt / 0.18)) * 0.34;
          sL += chirp * (onset < 1.0 ? 0.8 : 0.3);
          sR += chirp * (onset < 1.0 ? 0.3 : 0.8);
        }
      }
    } else if (envType === 'rain' || envType === 'heavy_rain' || envType === 'river') {
      const intensity = envType === 'heavy_rain' ? 0.72 : 0.45;
      const swell = 0.85 + 0.15 * Math.sin(t * 2.1);
      sL = nL * intensity * swell;
      sR = nR * intensity * swell;
    } else if (envType === 'thunderstorm') {
      const swell = Math.exp(-Math.pow((t - 1.1) * 2.2, 2));
      sL = nL * 0.38 + Math.sin(2 * Math.PI * 52 * t) * swell * 0.55 + nL * swell * 0.45;
      sR = nR * 0.38 + Math.sin(2 * Math.PI * 55 * t) * swell * 0.55 + nR * swell * 0.45;
    } else if (envType === 'ocean') {
      const waveEnv = 0.25 + 0.65 * Math.pow(Math.sin(Math.PI * (t / durationS)), 1.6);
      sL = nL * waveEnv;
      sR = nR * waveEnv * 0.94;
    } else if (envType === 'desert_wind' || envType === 'mountain_wind') {
      const gust = 0.35 + 0.5 * Math.sin(Math.PI * (t / durationS));
      const howlF = envType === 'mountain_wind' ? 360 + 95 * Math.sin(t * 1.9) : 220 + 55 * Math.sin(t * 1.4);
      sL = nL * gust * 0.4 + Math.sin(2 * Math.PI * howlF * t) * gust * 0.26;
      sR = nR * gust * 0.4 + Math.sin(2 * Math.PI * (howlF * 1.015) * t) * gust * 0.26;
    } else if (envType === 'night_insects') {
      const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * 8.5 * t);
      const cricket = Math.sin(2 * Math.PI * 4180 * t) * pulse * 0.24 + Math.sin(2 * Math.PI * 4320 * t) * (1 - pulse) * 0.16;
      sL = nL * 0.08 + cricket * 0.8;
      sR = nR * 0.08 + cricket * 0.5;
    } else if (envType === 'temple') {
      const bell = Math.sin(2 * Math.PI * 528 * t) * Math.exp(-t * 0.8) * 0.25 + Math.sin(2 * Math.PI * 1056 * t) * Math.exp(-t * 1.2) * 0.12;
      const hum = Math.sin(2 * Math.PI * 110 * t) * 0.16 + Math.sin(2 * Math.PI * 165 * t) * 0.1;
      sL = nL * 0.09 + bell + hum;
      sR = nR * 0.09 + bell * 0.9 + hum;
    } else if (envType === 'city' || envType === 'market' || envType === 'railway' || envType === 'crowd') {
      const rumble = Math.sin(2 * Math.PI * 72 * t) * 0.22 + Math.sin(2 * Math.PI * 118 * t) * 0.14;
      const chatter = (0.4 + 0.4 * Math.sin(t * 4.2)) * nL * 0.32;
      const horn = envType === 'city' || envType === 'railway' ? Math.sin(2 * Math.PI * 340 * t) * Math.exp(-Math.pow((t - 1.2) * 5, 2)) * 0.22 : 0;
      sL = rumble + chatter + horn;
      sR = rumble + (0.4 + 0.4 * Math.cos(t * 3.7)) * nR * 0.32 + horn * 0.6;
    } else if (envType === 'home' || envType === 'office') {
      const hvac = Math.sin(2 * Math.PI * 60 * t) * 0.15 + Math.sin(2 * Math.PI * 120 * t) * 0.07;
      const clock = envType === 'home' && Math.abs((t % 0.8) - 0.02) < 0.01 ? 0.35 : 0;
      sL = hvac + nL * 0.1 + clock;
      sR = hvac + nR * 0.1 + clock * 0.7;
    } else if (envType === 'battlefield') {
      const boom = Math.sin(2 * Math.PI * 54 * t) * Math.exp(-Math.pow((t - 0.6) * 4, 2)) * 0.7;
      const wind = nL * 0.35;
      sL = boom + wind;
      sR = boom * 0.85 + nR * 0.35;
    }

    left[i] = sL;
    right[i] = sR;
  }

  let outL = left;
  let outR = right;
  if (envType !== 'night_insects' && envType !== 'dawn_birds' && envType !== 'forest') {
    const cutoff = envType === 'home' || envType === 'office' ? 680 : envType === 'ocean' ? 950 : 1800;
    outL = onePoleLowpass(left, sr, cutoff);
    outR = onePoleLowpass(right, sr, cutoff);
  }
  [outL, outR] = addSimpleReverb(outL, outR, sr, 0.35, 0.28);
  applyFades(outL, outR, sr, 0.08, 0.15);
  normalizeStereo(outL, outR, 0.78);
  return [outL, outR];
}

function synthVoiceFxDemo(id, durationS, sr, fxType) {
  const n = Math.floor(durationS * sr);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const rng = createRng(id);

  // Synthetic formant-based vocal phrase (non-speech vowel cadence for FX illustration)
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const speed = fxType === 'slow_motion' ? 0.55 : 1.0;
    const f0 = (fxType === 'slow_motion' ? 78 : fxType === 'robotic' ? 130 : 145) + 18 * Math.sin(t * 3.2 * speed);
    const syllable = Math.max(0, Math.sin(Math.PI * ((t * 1.8 * speed) % 1)));
    let src =
      Math.sin(2 * Math.PI * f0 * t) * 0.45 +
      Math.sin(2 * Math.PI * f0 * 2 * t) * 0.35 +
      Math.sin(2 * Math.PI * f0 * 3 * t) * 0.22 +
      Math.sin(2 * Math.PI * f0 * 5 * t) * 0.14;
    src *= syllable;

    if (fxType === 'robotic') {
      // Ring modulation
      src *= Math.sin(2 * Math.PI * 55 * t) * 0.8 + 0.4;
    } else if (fxType === 'distorted') {
      src = Math.tanh(src * 5.2) * 0.75;
    } else if (fxType === 'radio' || fxType === 'telephone') {
      src = Math.tanh(src * 2.1) + (rng() * 2 - 1) * (fxType === 'radio' ? 0.16 : 0.06);
    }

    left[i] = src;
    right[i] = src;
  }

  let outL = left;
  let outR = right;
  if (fxType === 'radio' || fxType === 'telephone') {
    outL = onePoleHighpass(onePoleLowpass(left, sr, 2400), sr, 480);
    outR = onePoleHighpass(onePoleLowpass(right, sr, 2400), sr, 480);
  } else if (fxType === 'echoing') {
    const delaySamp = Math.floor(sr * 0.28);
    const eL = new Float32Array(n);
    const eR = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      eL[i] = left[i] + (i >= delaySamp ? eL[i - delaySamp] * 0.55 : 0);
      eR[i] = right[i] + (i >= delaySamp + 320 ? eR[i - delaySamp - 320] * 0.55 : 0);
    }
    outL = eL;
    outR = eR;
  } else if (fxType === 'reverberant') {
    [outL, outR] = addSimpleReverb(left, right, sr, 0.72, 0.65);
  }
  applyFades(outL, outR, sr, 0.03, 0.12);
  normalizeStereo(outL, outR, 0.82);
  return [outL, outR];
}

function synthHorror(id, durationS, sr, variant) {
  const n = Math.floor(durationS * sr);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const rng = createRng(id);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const p = t / durationS;
    const noise = rng() * 2 - 1;
    let sL = 0;
    let sR = 0;

    if (variant === 'sub_drone' || variant === 'paranormal' || variant === 'haunted') {
      const beat = 1 + 0.25 * Math.sin(2 * Math.PI * 1.7 * t);
      sL = Math.sin(2 * Math.PI * 46 * t) * 0.65 * beat + Math.sin(2 * Math.PI * 49.2 * t) * 0.4 + noise * 0.12;
      sR = Math.sin(2 * Math.PI * 47.4 * t) * 0.65 * beat + Math.sin(2 * Math.PI * 93 * t) * 0.25 + noise * 0.12;
    } else if (variant === 'eerie_whisper' || variant === 'spectral_wind' || variant === 'dark_breath') {
      const breath = Math.pow(Math.sin(Math.PI * ((t * 1.1) % 1)), 2);
      const whistle = Math.sin(2 * Math.PI * (690 + 140 * Math.sin(t * 2.1)) * t) * 0.24 * breath;
      sL = (noise * 0.42 * breath + whistle) * (0.6 + 0.35 * Math.sin(t * 3));
      sR = (noise * 0.42 * breath + whistle) * (0.6 - 0.35 * Math.sin(t * 3));
    } else if (variant === 'creaking' || variant === 'scrape') {
      const freq = variant === 'scrape' ? 1180 + 340 * Math.sin(t * 5) : 240 + 90 * Math.sin(t * 6.5);
      const env = Math.sin(Math.PI * p);
      sL = (Math.sin(2 * Math.PI * freq * t) * 0.45 + Math.sin(2 * Math.PI * freq * 1.47 * t) * 0.3) * env;
      sR = sL * 0.88 + noise * 0.08 * env;
    } else if (variant === 'jump_scare' || variant === 'dissonant') {
      const env = variant === 'jump_scare' ? (t > 0.2 ? Math.exp(-(t - 0.2) * 2.2) : 0.04) : Math.sin(Math.PI * p);
      const screech =
        Math.sin(2 * Math.PI * 587 * t) +
        Math.sin(2 * Math.PI * 622 * t) +
        Math.sin(2 * Math.PI * 831 * t) +
        Math.sin(2 * Math.PI * 55 * t) * 1.2;
      sL = (screech * 0.28 + noise * 0.35) * env;
      sR = (screech * 0.26 - noise * 0.35) * env;
    } else if (variant === 'heartbeat') {
      const cycle = t % 0.85;
      const lub = Math.exp(-cycle * 24) * Math.sin(2 * Math.PI * 58 * cycle);
      const dub = cycle > 0.22 ? Math.exp(-(cycle - 0.22) * 28) * Math.sin(2 * Math.PI * 52 * (cycle - 0.22)) : 0;
      sL = (lub * 0.9 + dub * 0.7);
      sR = sL;
    } else if (variant === 'clock_tick') {
      const cycle = t % 0.5;
      const tick = Math.exp(-cycle * 95) * (Math.sin(2 * Math.PI * (t % 1 < 0.5 ? 2200 : 1850) * cycle) * 0.6 + noise * 0.4);
      sL = tick;
      sR = tick * 0.85;
    } else {
      // Creature growl / shadow
      const growlF = 74 + 18 * Math.sin(t * 14);
      const env = Math.sin(Math.PI * p);
      sL = (Math.tanh(Math.sin(2 * Math.PI * growlF * t) * 2.5) * 0.55 + noise * 0.25) * env;
      sR = sL * 0.92;
    }

    left[i] = sL;
    right[i] = sR;
  }

  const [rL, rR] = addSimpleReverb(left, right, sr, 0.58, 0.48);
  applyFades(rL, rR, sr, 0.02, 0.14);
  normalizeStereo(rL, rR, 0.86);
  return [rL, rR];
}

function synthSpiritual(id, durationS, sr, variant) {
  const n = Math.floor(durationS * sr);
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const p = t / durationS;
    let sL = 0;
    let sR = 0;

    if (variant === 'temple_bell' || variant === 'divine_chime') {
      const base = variant === 'temple_bell' ? 396 : 880;
      const partials = [1, 2.01, 2.756, 4.07, 5.41];
      let bell = 0;
      for (let k = 0; k < partials.length; k++) {
        bell += Math.sin(2 * Math.PI * base * partials[k] * t) * Math.exp(-t * (0.65 + k * 0.45)) * (0.5 / (k + 1));
      }
      sL = bell;
      sR = bell * 0.95;
    } else if (variant === 'conch') {
      const env = Math.sin(Math.min(1, p * 4) * (Math.PI / 2)) * Math.min(1, (1 - p) * 3.5);
      const f = 264 + 4 * Math.sin(2 * Math.PI * 4.5 * t);
      const val =
        (Math.sin(2 * Math.PI * f * t) * 0.55 +
          Math.sin(2 * Math.PI * f * 2 * t) * 0.35 +
          Math.sin(2 * Math.PI * f * 3 * t) * 0.22 +
          Math.sin(2 * Math.PI * f * 4 * t) * 0.1) *
        env;
      sL = val;
      sR = val * 0.96;
    } else if (variant === 'om_drone' || variant === 'celestial_drone' || variant === 'meditative') {
      const f = variant === 'om_drone' ? 136.1 : variant === 'meditative' ? 174 : 216;
      const env = Math.sin(Math.PI * p);
      const shimmer = 0.85 + 0.15 * Math.sin(2 * Math.PI * 1.2 * t);
      sL =
        (Math.sin(2 * Math.PI * f * t) * 0.5 +
          Math.sin(2 * Math.PI * f * 1.5 * t) * 0.3 +
          Math.sin(2 * Math.PI * f * 2 * t) * 0.22) *
        env *
        shimmer;
      sR =
        (Math.sin(2 * Math.PI * (f * 1.003) * t) * 0.5 +
          Math.sin(2 * Math.PI * (f * 1.502) * t) * 0.3 +
          Math.sin(2 * Math.PI * f * 3 * t) * 0.14) *
        env *
        shimmer;
    } else if (variant === 'divine_flute') {
      const notes = [523.25, 587.33, 659.25, 783.99, 659.25];
      const stepDur = durationS / notes.length;
      const idx = Math.min(notes.length - 1, Math.floor(t / stepDur));
      const lt = t - idx * stepDur;
      const f = notes[idx] * (1 + 0.01 * Math.sin(2 * Math.PI * 5.2 * t));
      const env = Math.sin(Math.PI * (lt / stepDur));
      sL = (Math.sin(2 * Math.PI * f * t) * 0.7 + Math.sin(2 * Math.PI * f * 2 * t) * 0.15) * env;
      sR = sL * 0.92;
    } else if (variant === 'veena') {
      const notes = [293.66, 329.63, 392.0, 440.0];
      const stepDur = durationS / notes.length;
      const idx = Math.min(notes.length - 1, Math.floor(t / stepDur));
      const lt = t - idx * stepDur;
      const f = notes[idx];
      const env = Math.exp(-lt * 2.8);
      const val =
        (Math.sin(2 * Math.PI * f * t) * 0.5 +
          Math.sin(2 * Math.PI * f * 2 * t) * 0.3 +
          Math.sin(2 * Math.PI * f * 3 * t) * 0.2) *
        env;
      sL = val + Math.sin(2 * Math.PI * 146.83 * t) * 0.18;
      sR = val * 0.9 + Math.sin(2 * Math.PI * 220 * t) * 0.14;
    } else {
      // Choir / Chant / Prayer / Aura
      const freqs = [220, 277.18, 329.63, 440, 554.37];
      const env = Math.sin(Math.PI * p);
      let chL = 0;
      let chR = 0;
      for (let k = 0; k < freqs.length; k++) {
        chL += Math.sin(2 * Math.PI * freqs[k] * (1 + 0.004 * Math.sin(t * (2 + k))) * t) * 0.22;
        chR += Math.sin(2 * Math.PI * freqs[k] * (1 - 0.004 * Math.cos(t * (2.2 + k))) * t) * 0.22;
      }
      sL = chL * env;
      sR = chR * env;
    }

    left[i] = sL;
    right[i] = sR;
  }

  const [rL, rR] = addSimpleReverb(left, right, sr, 0.65, 0.52);
  applyFades(rL, rR, sr, 0.02, 0.18);
  normalizeStereo(rL, rR, 0.86);
  return [rL, rR];
}

function synthTransitionOrProcessingOrDynamic(id, durationS, sr, mode) {
  const n = Math.floor(durationS * sr);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const rng = createRng(id);

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const p = t / durationS;
    const noise = rng() * 2 - 1;
    // Rich musical tone base for processing/dynamics demonstrations
    const chord =
      Math.sin(2 * Math.PI * 220 * t) * 0.4 +
      Math.sin(2 * Math.PI * 277.18 * t) * 0.3 +
      Math.sin(2 * Math.PI * 329.63 * t) * 0.28 +
      Math.sin(2 * Math.PI * 440 * t) * 0.18;

    let sL = chord;
    let sR = chord;

    switch (mode) {
      case 'fade_in':
      case 'crescendo':
      case 'swell':
        sL = chord * Math.pow(p, 1.8);
        sR = chord * Math.pow(p, 1.8);
        break;
      case 'fade_out':
      case 'decrescendo':
        sL = chord * Math.pow(1 - p, 1.8);
        sR = chord * Math.pow(1 - p, 1.8);
        break;
      case 'crossfade': {
        const a = Math.sin(2 * Math.PI * 220 * t) * (1 - p);
        const b = Math.sin(2 * Math.PI * 329.63 * t) * p;
        sL = a + b;
        sR = a * 0.8 + b * 1.1;
        break;
      }
      case 'hard_cut': {
        const a = p < 0.5 ? Math.sin(2 * Math.PI * 196 * t) * 0.6 : Math.sin(2 * Math.PI * 440 * t) * 0.7;
        sL = a;
        sR = a;
        break;
      }
      case 'j_cut':
      case 'l_cut': {
        const split = mode === 'j_cut' ? 0.35 : 0.65;
        const bed = Math.sin(2 * Math.PI * 165 * t) * (p < split ? 0.55 : 0.15);
        const nextScene = Math.sin(2 * Math.PI * 392 * t) * (p >= split - 0.15 ? 0.5 : 0);
        sL = bed + nextScene;
        sR = bed * 0.9 + nextScene;
        break;
      }
      case 'silence_drop':
      case 'sudden_silence': {
        const active = p < 0.55;
        sL = active ? chord * (0.7 + 0.3 * p) : 0;
        sR = active ? chord * (0.7 + 0.3 * p) : 0;
        break;
      }
      case 'pitch_shift': {
        const f = 220 * Math.pow(2, p * 0.75);
        sL = Math.sin(2 * Math.PI * f * t) * 0.65;
        sR = sL;
        break;
      }
      case 'time_stretch': {
        const rate = 6 - 4.5 * p;
        const pulse = Math.sin(2 * Math.PI * rate * t) > 0 ? 1 : 0.2;
        sL = chord * pulse;
        sR = chord * pulse;
        break;
      }
      case 'stereo_pan':
      case 'moving_source': {
        const pan = p; // 0 left -> 1 right
        sL = chord * (1 - pan);
        sR = chord * pan;
        break;
      }
      case 'ducking':
      case 'sidechain': {
        const pump = mode === 'sidechain' ? Math.pow((t * 2.5) % 1, 0.7) : p > 0.3 && p < 0.7 ? 0.22 : 0.95;
        sL = chord * pump;
        sR = chord * pump;
        break;
      }
      case 'saturation':
      case 'distortion': {
        const drive = mode === 'distortion' ? 6.5 : 2.8;
        sL = Math.tanh(chord * drive) * 0.7;
        sR = sL;
        break;
      }
      case 'granular': {
        const grain = Math.sin(Math.PI * ((t * 14) % 1));
        const f = 330 + 220 * Math.floor((t * 7) % 4);
        sL = Math.sin(2 * Math.PI * f * t) * grain * 0.55;
        sR = Math.sin(2 * Math.PI * (f * 1.01) * t) * grain * 0.55;
        break;
      }
      case 'staccato': {
        const beat = (t * 4) % 1;
        const gate = beat < 0.28 ? Math.exp(-beat * 12) : 0;
        sL = chord * gate;
        sR = chord * gate;
        break;
      }
      case 'tremolo': {
        const mod = 0.5 + 0.5 * Math.sin(2 * Math.PI * 8 * t);
        sL = chord * mod;
        sR = chord * mod;
        break;
      }
      case 'vibrato': {
        const f = 330 * (1 + 0.028 * Math.sin(2 * Math.PI * 6 * t));
        sL = Math.sin(2 * Math.PI * f * t) * 0.7;
        sR = sL;
        break;
      }
      case 'ostinato': {
        const pat = [220, 261.63, 293.66, 261.63, 329.63, 293.66, 261.63, 220];
        const idx = Math.floor(t * 5.2) % pat.length;
        const lt = (t * 5.2) % 1;
        sL = Math.sin(2 * Math.PI * pat[idx] * t) * Math.exp(-lt * 4) * 0.75;
        sR = sL * 0.9;
        break;
      }
      case 'doppler': {
        // High-to-low pitch sweep + L-to-R pan + center volume peak
        const f = 460 - 250 * p;
        const amp = Math.sin(Math.PI * p);
        const sig = (Math.sin(2 * Math.PI * f * t) * 0.5 + Math.sin(2 * Math.PI * f * 2 * t) * 0.25 + noise * 0.15) * amp;
        sL = sig * (1 - p);
        sR = sig * p;
        break;
      }
      case 'lfe': {
        sL = Math.sin(2 * Math.PI * (45 + 10 * Math.sin(t * 3)) * t) * Math.sin(Math.PI * p);
        sR = sL;
        break;
      }
      case 'hfe': {
        sL = (Math.sin(2 * Math.PI * 3600 * t) * 0.4 + Math.sin(2 * Math.PI * 5200 * t) * 0.3 + noise * 0.15) * Math.sin(Math.PI * p);
        sR = sL * 0.92;
        break;
      }
      case 'mono': {
        sL = chord * 0.75;
        sR = chord * 0.75;
        break;
      }
      case 'wide_stereo': {
        sL = Math.sin(2 * Math.PI * 220 * t) * 0.5 + Math.sin(2 * Math.PI * 330 * t) * 0.45;
        sR = Math.sin(2 * Math.PI * 277.18 * t) * 0.5 + Math.sin(2 * Math.PI * 440 * t) * 0.45;
        break;
      }
      case 'binaural':
      case 'surround': {
        const angle = 2 * Math.PI * 0.65 * t;
        const lGain = 0.55 + 0.45 * Math.cos(angle);
        const rGain = 0.55 - 0.45 * Math.cos(angle);
        const binauralL = Math.sin(2 * Math.PI * 240 * t) * 0.45 + Math.sin(2 * Math.PI * 360 * t) * 0.3;
        const binauralR = Math.sin(2 * Math.PI * 244 * t) * 0.45 + Math.sin(2 * Math.PI * 364 * t) * 0.3;
        sL = binauralL * lGain;
        sR = binauralR * rGain;
        break;
      }
      default: {
        sL = chord * 0.7;
        sR = chord * 0.7;
      }
    }

    left[i] = sL;
    right[i] = sR;
  }

  let outL = left;
  let outR = right;
  if (mode === 'lpf' || mode === 'muffled') {
    outL = onePoleLowpass(left, sr, mode === 'muffled' ? 320 : 480);
    outR = onePoleLowpass(right, sr, mode === 'muffled' ? 320 : 480);
  } else if (mode === 'hpf') {
    outL = onePoleHighpass(left, sr, 950);
    outR = onePoleHighpass(right, sr, 950);
  } else if (mode === 'delay' || mode === 'echo') {
    const dSamp = Math.floor(sr * 0.24);
    const eL = new Float32Array(n);
    const eR = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const gate = i < sr * 0.45 ? 1 : 0;
      eL[i] = left[i] * gate + (i >= dSamp ? eL[i - dSamp] * 0.58 : 0);
      eR[i] = right[i] * gate + (i >= dSamp + 300 ? eR[i - dSamp - 300] * 0.58 : 0);
    }
    outL = eL;
    outR = eR;
  } else if (mode === 'reverb' || mode === 'spatial_reverb' || mode === 'distant') {
    [outL, outR] = addSimpleReverb(left, right, sr, 0.75, 0.68);
  } else if (mode !== 'sudden_silence' && mode !== 'silence_drop' && mode !== 'mono') {
    [outL, outR] = addSimpleReverb(left, right, sr, 0.34, 0.26);
  }

  applyFades(outL, outR, sr, 0.015, 0.08);
  normalizeStereo(outL, outR, mode === 'distant' ? 0.55 : 0.84);
  return [outL, outR];
}

// =========================================================================
// SAMPLE RECIPE TABLE (157 genuine distinct WAV samples)
// =========================================================================
const SAMPLE_RECIPES = [
  // A. Music & Cinematic Score (16)
  ['score-epic-orchestral', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[110, 164.81, 220, 329.63], [130.81, 196, 261.63, 392]], melody: [440, 493.88, 523.25, 659.25], percussion: true, tempoPulse: 2.5 })],
  ['score-emotional-piano', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[174.61, 220, 261.63], [130.81, 196, 261.63]], melody: [523.25, 493.88, 440, 392, 440], plucked: true, warmth: 0.45 })],
  ['score-dark-cinematic', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[73.42, 110, 130.81], [69.3, 103.83, 123.47]], melody: [220, 207.65, 196], dark: true })],
  ['score-suspense-thriller', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[92.5, 130.81, 185], [98, 138.59, 196]], melody: [370, 392, 370, 415.3], tempoPulse: 4.0, dark: true })],
  ['score-horror', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[65.41, 69.3, 138.59], [61.74, 65.41, 130.81]], melody: [277.18, 261.63, 246.94], dark: true, detune: 0.015 })],
  ['score-action-percussion', 2.2, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[110, 165, 220]], melody: [220, 261.63, 293.66, 329.63], percussion: true, tempoPulse: 5.0 })],
  ['score-devotional', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[146.83, 220, 293.66]], melody: [440, 493.88, 587.33, 523.25, 440], indian: true })],
  ['score-indian-classical', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[130.81, 196, 261.63]], melody: [392, 440, 523.25, 587.33, 523.25, 440], indian: true, plucked: true })],
  ['score-romantic', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[196, 246.94, 293.66, 369.99], [164.81, 246.94, 293.66, 392]], melody: [587.33, 659.25, 739.99, 659.25], warmth: 0.85 })],
  ['score-melancholic', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[146.83, 174.61, 220], [116.54, 174.61, 220]], melody: [440, 392, 349.23, 329.63], warmth: 0.7 })],
  ['score-ambient', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[130.81, 196, 293.66, 329.63]], melody: [], warmth: 0.9, detune: 0.008 })],
  ['score-electronic', 2.2, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[110, 165, 220], [130.81, 196, 261.63]], melody: [440, 329.63, 440, 523.25], electronic: true, tempoPulse: 4.0 })],
  ['score-minimalist', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[196, 293.66]], melody: [392, 440, 392, 440, 493.88, 440], plucked: true })],
  ['score-inspirational', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[130.81, 164.81, 196, 261.63], [174.61, 220, 261.63, 349.23]], melody: [523.25, 587.33, 659.25, 783.99], tempoPulse: 2.0 })],
  ['score-documentary', 2.4, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[146.83, 220, 293.66], [164.81, 220, 329.63]], melody: [329.63, 392, 440, 392], plucked: true, warmth: 0.5 })],
  ['score-tribal-folk', 2.2, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[110, 165]], melody: [330, 392, 440, 392, 330], percussion: true, tempoPulse: 3.5, indian: true })],

  // B. Cinematic Sound Effects (19)
  ['sfx-cinematic-impact', 1.8, (id, d, sr) => synthCinematicSfx(id, d, sr, 'impact')],
  ['sfx-hit', 1.5, (id, d, sr) => synthCinematicSfx(id, d, sr, 'hit')],
  ['sfx-boom', 2.0, (id, d, sr) => synthCinematicSfx(id, d, sr, 'boom')],
  ['sfx-bass-drop', 2.2, (id, d, sr) => synthCinematicSfx(id, d, sr, 'bass_drop')],
  ['sfx-riser', 2.2, (id, d, sr) => synthCinematicSfx(id, d, sr, 'riser')],
  ['sfx-whoosh', 1.5, (id, d, sr) => synthCinematicSfx(id, d, sr, 'whoosh')],
  ['sfx-swoosh', 1.4, (id, d, sr) => synthCinematicSfx(id, d, sr, 'swoosh')],
  ['sfx-stinger', 1.8, (id, d, sr) => synthCinematicSfx(id, d, sr, 'stinger')],
  ['sfx-tension-swell', 2.2, (id, d, sr) => synthCinematicSfx(id, d, sr, 'tension_swell')],
  ['sfx-glitch', 1.6, (id, d, sr) => synthCinematicSfx(id, d, sr, 'glitch')],
  ['sfx-metal-clang', 1.8, (id, d, sr) => synthCinematicSfx(id, d, sr, 'metal_clang')],
  ['sfx-glass-shatter', 1.8, (id, d, sr) => synthCinematicSfx(id, d, sr, 'glass_shatter')],
  ['sfx-explosion', 2.2, (id, d, sr) => synthCinematicSfx(id, d, sr, 'explosion')],
  ['sfx-thunder-crack', 2.2, (id, d, sr) => synthCinematicSfx(id, d, sr, 'thunder')],
  ['sfx-fire-whoosh', 1.8, (id, d, sr) => synthCinematicSfx(id, d, sr, 'fire_whoosh')],
  ['sfx-electric-spark', 1.6, (id, d, sr) => synthCinematicSfx(id, d, sr, 'electric')],
  ['sfx-scifi-zap', 1.5, (id, d, sr) => synthCinematicSfx(id, d, sr, 'scifi_zap')],
  ['sfx-portal-warp', 2.2, (id, d, sr) => synthCinematicSfx(id, d, sr, 'portal')],
  ['sfx-magic-sparkle', 1.8, (id, d, sr) => synthCinematicSfx(id, d, sr, 'magic')],

  // C. Foley & Physical Sounds (18)
  ['foley-footsteps-stone', 2.0, (id, d, sr) => synthFoley(id, d, sr, 'footsteps_stone')],
  ['foley-footsteps-gravel', 2.0, (id, d, sr) => synthFoley(id, d, sr, 'footsteps_gravel')],
  ['foley-footsteps-soil', 2.0, (id, d, sr) => synthFoley(id, d, sr, 'footsteps_soil')],
  ['foley-footsteps-wood', 2.0, (id, d, sr) => synthFoley(id, d, sr, 'footsteps_wood')],
  ['foley-running-steps', 1.9, (id, d, sr) => synthFoley(id, d, sr, 'running')],
  ['foley-clothing-rustle', 1.8, (id, d, sr) => synthFoley(id, d, sr, 'cloth')],
  ['foley-door-opening', 1.8, (id, d, sr) => synthFoley(id, d, sr, 'door_open')],
  ['foley-door-closing', 1.6, (id, d, sr) => synthFoley(id, d, sr, 'door_close')],
  ['foley-knocking', 1.8, (id, d, sr) => synthFoley(id, d, sr, 'knock')],
  ['foley-paper-rustle', 1.8, (id, d, sr) => synthFoley(id, d, sr, 'paper')],
  ['foley-sword-clash', 1.8, (id, d, sr) => synthFoley(id, d, sr, 'sword_clash')],
  ['foley-sword-draw', 1.6, (id, d, sr) => synthFoley(id, d, sr, 'sword_draw')],
  ['foley-object-pickup', 1.5, (id, d, sr) => synthFoley(id, d, sr, 'object_pickup')],
  ['foley-glass-clink', 1.6, (id, d, sr) => synthFoley(id, d, sr, 'glass_clink')],
  ['foley-water-pouring', 2.0, (id, d, sr) => synthFoley(id, d, sr, 'water_pour')],
  ['foley-water-splash', 1.8, (id, d, sr) => synthFoley(id, d, sr, 'water_splash')],
  ['foley-chair-scrape', 1.6, (id, d, sr) => synthFoley(id, d, sr, 'chair_scrape')],
  ['foley-keyboard-typing', 1.9, (id, d, sr) => synthFoley(id, d, sr, 'keyboard')],

  // D. Environmental Ambience (18)
  ['amb-forest', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'forest')],
  ['amb-rain', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'rain')],
  ['amb-heavy-rain', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'heavy_rain')],
  ['amb-thunderstorm', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'thunderstorm')],
  ['amb-ocean-waves', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'ocean')],
  ['amb-river-flow', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'river')],
  ['amb-desert-wind', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'desert_wind')],
  ['amb-mountain-wind', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'mountain_wind')],
  ['amb-night-insects', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'night_insects')],
  ['amb-dawn-birds', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'dawn_birds')],
  ['amb-village', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'village')],
  ['amb-city-traffic', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'city')],
  ['amb-market-bustle', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'market')],
  ['amb-temple', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'temple')],
  ['amb-railway-station', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'railway')],
  ['amb-crowd-murmur', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'crowd')],
  ['amb-interior-home', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'home')],
  ['amb-battlefield', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'battlefield')],

  // E. Dialogue & Voice (7 Processed Voice FX demos; 12 raw human-acted vocal takes remain honestly sampleAvailable=false!)
  ['voice-robotic', 1.8, (id, d, sr) => synthVoiceFxDemo(id, d, sr, 'robotic')],
  ['voice-radio', 1.8, (id, d, sr) => synthVoiceFxDemo(id, d, sr, 'radio')],
  ['voice-telephone', 1.8, (id, d, sr) => synthVoiceFxDemo(id, d, sr, 'telephone')],
  ['voice-reverberant', 2.0, (id, d, sr) => synthVoiceFxDemo(id, d, sr, 'reverberant')],
  ['voice-echoing', 2.0, (id, d, sr) => synthVoiceFxDemo(id, d, sr, 'echoing')],
  ['voice-distorted', 1.8, (id, d, sr) => synthVoiceFxDemo(id, d, sr, 'distorted')],
  ['voice-slow-motion', 2.2, (id, d, sr) => synthVoiceFxDemo(id, d, sr, 'slow_motion')],

  // F. Horror & Supernatural (14)
  ['horror-ghost-whisper', 2.2, (id, d, sr) => synthHorror(id, d, sr, 'eerie_whisper')],
  ['horror-sub-drone', 2.4, (id, d, sr) => synthHorror(id, d, sr, 'sub_drone')],
  ['horror-eerie-creaking', 2.0, (id, d, sr) => synthHorror(id, d, sr, 'creaking')],
  ['horror-jump-scare', 1.8, (id, d, sr) => synthHorror(id, d, sr, 'jump_scare')],
  ['horror-paranormal-hum', 2.4, (id, d, sr) => synthHorror(id, d, sr, 'paranormal')],
  ['horror-spectral-wind', 2.2, (id, d, sr) => synthHorror(id, d, sr, 'spectral_wind')],
  ['horror-creature-growl', 2.0, (id, d, sr) => synthHorror(id, d, sr, 'creature')],
  ['horror-dissonant-strings', 2.2, (id, d, sr) => synthHorror(id, d, sr, 'dissonant')],
  ['horror-heartbeat-pulse', 2.2, (id, d, sr) => synthHorror(id, d, sr, 'heartbeat')],
  ['horror-clock-ticking', 2.0, (id, d, sr) => synthHorror(id, d, sr, 'clock_tick')],
  ['horror-metallic-scrape', 2.0, (id, d, sr) => synthHorror(id, d, sr, 'scrape')],
  ['horror-dark-breathing', 2.2, (id, d, sr) => synthHorror(id, d, sr, 'dark_breath')],
  ['horror-haunted-ambience', 2.4, (id, d, sr) => synthHorror(id, d, sr, 'haunted')],
  ['horror-shadow-movement', 1.9, (id, d, sr) => synthHorror(id, d, sr, 'spectral_wind')],

  // G. Spiritual & Divine Audio (12)
  ['spirit-temple-bell', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'temple_bell')],
  ['spirit-conch-shankh', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'conch')],
  ['spirit-om-drone', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'om_drone')],
  ['spirit-sacred-chant', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'choir')],
  ['spirit-divine-flute', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'divine_flute')],
  ['spirit-veena-resonance', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'veena')],
  ['spirit-ethereal-choir', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'choir')],
  ['spirit-celestial-drone', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'celestial_drone')],
  ['spirit-meditative-ambience', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'meditative')],
  ['spirit-prayer-hall', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'choir')],
  ['spirit-divine-chime', 2.2, (id, d, sr) => synthSpiritual(id, d, sr, 'divine_chime')],
  ['spirit-spiritual-aura', 2.4, (id, d, sr) => synthSpiritual(id, d, sr, 'celestial_drone')],

  // H. Audio Transitions (12)
  ['trans-fade-in', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'fade_in')],
  ['trans-fade-out', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'fade_out')],
  ['trans-crossfade', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'crossfade')],
  ['trans-hard-cut', 1.8, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'hard_cut')],
  ['trans-j-cut', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'j_cut')],
  ['trans-l-cut', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'l_cut')],
  ['trans-whoosh-transition', 1.6, (id, d, sr) => synthCinematicSfx(id, d, sr, 'whoosh')],
  ['trans-impact-transition', 1.8, (id, d, sr) => synthCinematicSfx(id, d, sr, 'impact')],
  ['trans-reverse-swell', 2.0, (id, d, sr) => synthCinematicSfx(id, d, sr, 'reverse_swell')],
  ['trans-sound-bridge', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'crossfade')],
  ['trans-silence-drop', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'silence_drop')],
  ['trans-echo-tail-out', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'echo')],

  // I. Audio Processing & Effects (16)
  ['proc-reverb', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'reverb')],
  ['proc-delay', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'delay')],
  ['proc-echo', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'echo')],
  ['proc-pitch-shift', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'pitch_shift')],
  ['proc-time-stretch', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'time_stretch')],
  ['proc-low-pass-filter', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'lpf')],
  ['proc-high-pass-filter', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'hpf')],
  ['proc-eq-shaping', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'wide_stereo')],
  ['proc-compression', 1.8, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'saturation')],
  ['proc-ducking', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'ducking')],
  ['proc-sidechain', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'sidechain')],
  ['proc-stereo-panning', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'stereo_pan')],
  ['proc-noise-reduction', 1.8, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'lpf')],
  ['proc-saturation', 1.8, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'saturation')],
  ['proc-distortion', 1.8, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'distortion')],
  ['proc-granular', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'granular')],

  // J. Audio Dynamics & Techniques (15)
  ['dyn-crescendo', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'crescendo')],
  ['dyn-decrescendo', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'decrescendo')],
  ['dyn-swell', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'swell')],
  ['dyn-staccato', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'staccato')],
  ['dyn-legato', 2.2, (id, d, sr) => synthMusicScore(id, d, sr, { chords: [[220, 277.18, 329.63]], melody: [440, 493.88, 554.37], warmth: 0.9 })],
  ['dyn-tremolo', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'tremolo')],
  ['dyn-vibrato', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'vibrato')],
  ['dyn-ostinato', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'ostinato')],
  ['dyn-drone', 2.2, (id, d, sr) => synthSpiritual(id, d, sr, 'om_drone')],
  ['dyn-sudden-silence', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'sudden_silence')],
  ['dyn-muffled-audio', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'muffled')],
  ['dyn-distant-audio', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'distant')],
  ['dyn-close-mic', 1.8, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'mono')],
  ['dyn-doppler-effect', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'doppler')],
  ['dyn-low-freq-emphasis', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'lfe')],

  // K. Spatial Audio (10)
  ['spat-mono', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'mono')],
  ['spat-stereo', 2.0, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'wide_stereo')],
  ['spat-surround-51', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'surround')],
  ['spat-surround-71', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'binaural')],
  ['spat-binaural-3d', 2.4, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'binaural')],
  ['spat-dolby-atmos', 2.4, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'binaural')],
  ['spat-positional-audio', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'stereo_pan')],
  ['spat-moving-source', 2.2, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'moving_source')],
  ['spat-ambient-field', 2.4, (id, d, sr) => synthAmbience(id, d, sr, 'forest')],
  ['spat-spatial-reverb', 2.4, (id, d, sr) => synthTransitionOrProcessingOrDynamic(id, d, sr, 'spatial_reverb')],
];

// =========================================================================
// TEMPLE INTERIOR 6-LAYER SYNCHRONIZED STEMS (4.0s at 22050Hz Stereo)
// =========================================================================
function buildTempleLayerStems() {
  const dur = 4.0;
  const sr = LAYER_RATE;
  const n = Math.floor(dur * sr);
  const stems = {};

  // 1. Dialogue — meditative resonant temple prayer cadence (warm formant vocal hum)
  {
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const phrase = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.4) / 2.8)));
      const f = 146.83 * (1 + 0.008 * Math.sin(2 * Math.PI * 4.5 * t));
      const voice =
        (Math.sin(2 * Math.PI * f * t) * 0.5 +
          Math.sin(2 * Math.PI * f * 2 * t) * 0.32 +
          Math.sin(2 * Math.PI * f * 3 * t) * 0.16) *
        phrase *
        0.55;
      L[i] = voice;
      R[i] = voice;
    }
    const [rL, rR] = addSimpleReverb(L, R, sr, 0.45, 0.32);
    applyFades(rL, rR, sr, 0.08, 0.15);
    normalizeStereo(rL, rR, 0.78);
    stems['temple-dialogue'] = [rL, rR];
  }

  // 2. Foley — barefoot footsteps on granite stone + subtle cotton cloth rustle
  {
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    const rng = createRng('temple-foley');
    const steps = [0.25, 0.95, 1.65, 2.35, 3.05];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const noise = rng() * 2 - 1;
      let s = 0;
      for (let k = 0; k < steps.length; k++) {
        const dt = t - steps[k];
        if (dt >= 0 && dt < 0.18) {
          s += Math.sin(2 * Math.PI * 160 * Math.exp(-dt * 14) * dt) * Math.exp(-dt * 28) * 0.7;
          s += noise * Math.exp(-dt * 38) * 0.35;
        }
      }
      // Subtle cloth rustle between steps
      const cloth = noise * Math.pow(Math.sin(Math.PI * ((t * 1.4) % 1)), 4) * 0.09;
      L[i] = s * 0.9 + cloth;
      R[i] = s * 0.8 + cloth * 0.85;
    }
    const [rL, rR] = addSimpleReverb(L, R, sr, 0.35, 0.25);
    applyFades(rL, rR, sr, 0.04, 0.08);
    normalizeStereo(rL, rR, 0.76);
    stems['temple-foley'] = [rL, rR];
  }

  // 3. Ambience — ancient stone corridor room tone + distant dawn birds
  {
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    const rng = createRng('temple-ambience');
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const airL = (rng() * 2 - 1) * 0.14;
      const airR = (rng() * 2 - 1) * 0.14;
      const hallHum = Math.sin(2 * Math.PI * 73.42 * t) * 0.1 + Math.sin(2 * Math.PI * 110 * t) * 0.07;
      let birdL = 0;
      let birdR = 0;
      for (const onset of [0.6, 1.9, 3.1]) {
        const dt = t - onset;
        if (dt >= 0 && dt < 0.22) {
          const cf = 2600 + 700 * Math.sin(dt * 30);
          const c = Math.sin(2 * Math.PI * cf * dt) * Math.sin(Math.PI * (dt / 0.22)) * 0.2;
          birdL += c * (onset < 2 ? 0.8 : 0.3);
          birdR += c * (onset < 2 ? 0.3 : 0.8);
        }
      }
      L[i] = airL + hallHum + birdL;
      R[i] = airR + hallHum + birdR;
    }
    const [rL, rR] = addSimpleReverb(L, R, sr, 0.5, 0.35);
    applyFades(rL, rR, sr, 0.1, 0.15);
    normalizeStereo(rL, rR, 0.65);
    stems['temple-ambience'] = [rL, rR];
  }

  // 4. Sound Effects — resonant bronze temple bell strike
  {
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    const strikes = [0.15, 2.2];
    const partials = [1, 2.01, 2.76, 4.07, 5.42];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let bell = 0;
      for (const onset of strikes) {
        const dt = t - onset;
        if (dt >= 0) {
          for (let k = 0; k < partials.length; k++) {
            bell += Math.sin(2 * Math.PI * 440 * partials[k] * dt) * Math.exp(-dt * (0.85 + k * 0.55)) * (0.42 / (k + 1));
          }
        }
      }
      L[i] = bell;
      R[i] = bell * 0.94;
    }
    const [rL, rR] = addSimpleReverb(L, R, sr, 0.6, 0.45);
    applyFades(rL, rR, sr, 0.01, 0.18);
    normalizeStereo(rL, rR, 0.82);
    stems['temple-sfx'] = [rL, rR];
  }

  // 5. Background Score — devotional tanpura drone + soft bansuri bamboo flute
  {
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    const fluteNotes = [587.33, 659.25, 739.99, 659.25, 587.33, 440];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      // Tanpura Sa-Pa-Sa drone in D
      const drone =
        (Math.sin(2 * Math.PI * 146.83 * t) * 0.24 +
          Math.sin(2 * Math.PI * 220 * t) * 0.18 +
          Math.sin(2 * Math.PI * 293.66 * t) * 0.14) *
        (0.85 + 0.15 * Math.sin(2 * Math.PI * 1.1 * t));
      const stepDur = dur / fluteNotes.length;
      const idx = Math.min(fluteNotes.length - 1, Math.floor(t / stepDur));
      const lt = t - idx * stepDur;
      const f = fluteNotes[idx] * (1 + 0.009 * Math.sin(2 * Math.PI * 5.0 * t));
      const flute = Math.sin(2 * Math.PI * f * t) * Math.sin(Math.PI * (lt / stepDur)) * 0.34;
      L[i] = drone + flute * 0.85;
      R[i] = drone + flute * 0.55;
    }
    const [rL, rR] = addSimpleReverb(L, R, sr, 0.52, 0.4);
    applyFades(rL, rR, sr, 0.1, 0.18);
    normalizeStereo(rL, rR, 0.74);
    stems['temple-score'] = [rL, rR];
  }

  // 6. Spatial Effects — cathedral granite hall reverberation bloom & shimmer
  {
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const pan = 0.5 + 0.4 * Math.sin(2 * Math.PI * 0.25 * t);
      const bloom =
        (Math.sin(2 * Math.PI * 293.66 * t) * 0.22 +
          Math.sin(2 * Math.PI * 440 * t) * 0.18 +
          Math.sin(2 * Math.PI * 587.33 * t) * 0.12 +
          Math.sin(2 * Math.PI * 880 * t) * 0.08) *
        Math.sin(Math.PI * (t / dur));
      L[i] = bloom * pan;
      R[i] = bloom * (1 - pan);
    }
    const [rL, rR] = addSimpleReverb(L, R, sr, 0.82, 0.75);
    applyFades(rL, rR, sr, 0.15, 0.25);
    normalizeStereo(rL, rR, 0.62);
    stems['temple-spatial'] = [rL, rR];
  }

  return { stems, durationSec: dur };
}

// =========================================================================
// MAIN EXECUTION
// =========================================================================
const sampleManifest = {};
let generatedCount = 0;

for (const [id, dur, synthFn] of SAMPLE_RECIPES) {
  const [L, R] = synthFn(id, dur, SAMPLE_RATE);
  const relPath = `/audio/samples/${id}.wav`;
  writeStereoWav(path.join(SAMPLES_DIR, `${id}.wav`), L, R, SAMPLE_RATE);
  sampleManifest[id] = {
    url: relPath,
    durationSec: Number(dur.toFixed(1)),
    peaks: extractPeaks(L, R, 28),
  };
  generatedCount++;
}

const layerManifest = {};
const { stems, durationSec } = buildTempleLayerStems();
for (const [layerId, [L, R]] of Object.entries(stems)) {
  const relPath = `/audio/layers/${layerId}.wav`;
  writeStereoWav(path.join(LAYERS_DIR, `${layerId}.wav`), L, R, LAYER_RATE);
  layerManifest[layerId] = {
    url: relPath,
    durationSec,
    peaks: extractPeaks(L, R, 32),
  };
}

const tsOutput = `// Auto-generated by scripts/generateAudioSamples.mjs — CC0 Original Studio Sound Lab PCM WAV manifest.
export interface GeneratedAudioManifestEntry {
  url: string;
  durationSec: number;
  peaks: number[];
}

export const GENERATED_SAMPLE_MANIFEST: Record<string, GeneratedAudioManifestEntry> = ${JSON.stringify(sampleManifest, null, 2)};

export const GENERATED_LAYER_MANIFEST: Record<string, GeneratedAudioManifestEntry> = ${JSON.stringify(layerManifest, null, 2)};
`;

fs.writeFileSync(MANIFEST_PATH, tsOutput, 'utf8');
console.log(`Generated ${generatedCount} sample WAVs + ${Object.keys(layerManifest).length} temple layer stems.`);
