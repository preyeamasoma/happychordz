/**
 * Happychordz — original demo audio generator
 * ------------------------------------------------------------------
 * Creates twelve instrumental beds from scratch with additive synthesis,
 * then encodes them to MP3 with lamejs. No samples, no third-party audio.
 *
 *   node scripts/generate-audio.mjs
 *
 * Output: public/audio/*.mp3  (exact durations are mirrored in src/lib/data.ts)
 */

import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import * as lamejs from "@breezystack/lamejs";

const SR = 32000;
const OUT_DIR = path.join(process.cwd(), "public", "audio");

const TWO_PI = Math.PI * 2;
const mtof = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/*  Voices                                                             */
/* ------------------------------------------------------------------ */

function addTone(buffer, startSec, durSec, freq, options = {}) {
  const {
    amp = 0.1,
    attack = 0.6,
    release = 1.2,
    decay = 0,
    detune = 0.0015,
    partials = [
      [1, 1],
      [2, 0.22],
    ],
    vibrato = 0,
    vibratoRate = 4.8,
    phase = 0,
  } = options;

  const start = Math.max(0, Math.floor(startSec * SR));
  const length = Math.min(Math.floor(durSec * SR), buffer.length - start);
  if (length <= 0) return;

  for (let i = 0; i < length; i += 1) {
    const t = i / SR;
    let env = Math.min(1, t / Math.max(attack, 0.001));
    const tail = durSec - t;
    if (tail < release) env *= Math.max(0, tail / release);
    if (decay > 0) env *= Math.exp(-decay * t);
    if (env <= 0.00001) continue;

    const drift = vibrato ? 1 + Math.sin(TWO_PI * vibratoRate * t) * vibrato : 1;
    const f = freq * drift;
    let sample = 0;
    for (const [ratio, gain] of partials) {
      sample += Math.sin(TWO_PI * f * ratio * t + phase) * gain;
      if (detune) {
        sample += Math.sin(TWO_PI * f * ratio * (1 + detune) * t + phase * 0.7) * gain * 0.55;
      }
    }
    buffer[start + i] += sample * env * amp;
  }
}

function addKick(buffer, at, amp = 0.55, punch = 22) {
  const start = Math.max(0, Math.floor(at * SR));
  const len = Math.floor(0.42 * SR);
  for (let i = 0; i < len && start + i < buffer.length; i += 1) {
    const t = i / SR;
    const env = Math.exp(-t * punch);
    const freq = 118 * Math.exp(-t * 18) + 42;
    buffer[start + i] += Math.sin(TWO_PI * freq * t) * env * amp;
  }
}

function addHat(buffer, at, amp = 0.1, open = false) {
  const start = Math.max(0, Math.floor(at * SR));
  const len = Math.floor((open ? 0.18 : 0.055) * SR);
  let previous = 0;
  for (let i = 0; i < len && start + i < buffer.length; i += 1) {
    const t = i / SR;
    const noise = Math.random() * 2 - 1;
    const high = noise - previous * 0.92;
    previous = noise;
    buffer[start + i] += high * Math.exp(-t * (open ? 26 : 78)) * amp;
  }
}

function addShaker(buffer, at, amp = 0.06) {
  const start = Math.max(0, Math.floor(at * SR));
  const len = Math.floor(0.09 * SR);
  let previous = 0;
  for (let i = 0; i < len && start + i < buffer.length; i += 1) {
    const t = i / SR;
    const noise = Math.random() * 2 - 1;
    const high = noise - previous * 0.86;
    previous = noise;
    const env = Math.min(1, t / 0.008) * Math.exp(-t * 38);
    buffer[start + i] += high * env * amp;
  }
}

function addSnare(buffer, at, amp = 0.14) {
  const start = Math.max(0, Math.floor(at * SR));
  const len = Math.floor(0.22 * SR);
  let previous = 0;
  for (let i = 0; i < len && start + i < buffer.length; i += 1) {
    const t = i / SR;
    const noise = Math.random() * 2 - 1;
    const high = noise - previous * 0.6;
    previous = noise;
    const env = Math.exp(-t * 16);
    const body = Math.sin(TWO_PI * 186 * t) * 0.4;
    buffer[start + i] += (high * 0.8 + body) * env * amp;
  }
}

/* ------------------------------------------------------------------ */
/*  Space                                                              */
/* ------------------------------------------------------------------ */

function reverb(input, mix = 0.28) {
  const taps = [0.029, 0.047, 0.071, 0.103, 0.149, 0.199, 0.257].map((s) => Math.round(s * SR));
  const gains = [0.42, 0.34, 0.27, 0.2, 0.15, 0.11, 0.08];
  const out = new Float32Array(input.length);
  const damp = 0.35;
  let smooth = 0;

  for (let i = 0; i < input.length; i += 1) {
    let wet = 0;
    for (let t = 0; t < taps.length; t += 1) {
      const idx = i - taps[t];
      if (idx >= 0) wet += out[idx] * gains[t];
    }
    smooth = smooth * damp + input[i] * (1 - damp);
    out[i] = input[i] * 0.64 + wet * 0.55 + smooth * 0.05;
  }
  for (let i = 0; i < out.length; i += 1) {
    out[i] = input[i] * (1 - mix) + out[i] * mix;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/*  Composition                                                        */
/* ------------------------------------------------------------------ */

const beds = [
  {
    file: "lagos-afterglow.mp3",
    duration: 214,
    bpm: 101,
    seed: 11,
    chords: [
      [57, 60, 64, 67],
      [53, 57, 60, 64],
      [48, 52, 55, 59],
      [55, 59, 62, 65],
    ],
    style: "afro",
    scale: [57, 59, 60, 62, 64, 65, 67, 69, 71, 72],
    lead: true,
    brightness: 1,
  },
  {
    file: "velvet-static.mp3",
    duration: 196,
    bpm: 126,
    seed: 23,
    chords: [
      [52, 55, 59, 62],
      [48, 52, 55, 59],
      [50, 53, 57, 60],
      [45, 48, 52, 55],
    ],
    style: "indie",
    scale: [52, 54, 55, 57, 59, 60, 62, 64],
    lead: true,
    brightness: 1.2,
  },
  {
    file: "slow-bloom.mp3",
    duration: 228,
    bpm: 72,
    seed: 31,
    chords: [
      [49, 53, 56, 60],
      [45, 49, 52, 56],
      [42, 45, 49, 52],
      [44, 47, 51, 54],
    ],
    style: "ambient",
    scale: [49, 51, 53, 56, 58, 60, 63],
    lead: false,
    brightness: 0.7,
  },
  {
    file: "honeywired.mp3",
    duration: 203,
    bpm: 87,
    seed: 41,
    chords: [
      [53, 57, 60, 64],
      [55, 58, 62, 65],
      [50, 53, 57, 60],
      [48, 52, 55, 59],
    ],
    style: "soul",
    scale: [53, 55, 57, 60, 62, 64, 65, 69],
    lead: true,
    brightness: 0.9,
  },
  {
    file: "neon-rain.mp3",
    duration: 241,
    bpm: 94,
    seed: 53,
    chords: [
      [50, 53, 57, 60],
      [46, 50, 53, 57],
      [48, 52, 55, 58],
      [43, 46, 50, 53],
    ],
    style: "bolero",
    scale: [50, 52, 53, 55, 57, 58, 60, 62],
    lead: true,
    brightness: 1,
  },
  {
    file: "concrete-choir.mp3",
    duration: 187,
    bpm: 124,
    seed: 67,
    chords: [
      [43, 46, 50, 53],
      [43, 46, 50, 53],
      [41, 44, 48, 51],
      [39, 43, 46, 50],
    ],
    style: "club",
    scale: [43, 46, 48, 50, 51, 53, 55, 58],
    lead: false,
    brightness: 1.3,
  },
  {
    file: "grapefruit-sky.mp3",
    duration: 219,
    bpm: 138,
    seed: 71,
    chords: [
      [58, 62, 65, 69],
      [53, 57, 60, 64],
      [55, 58, 62, 65],
      [51, 55, 58, 62],
    ],
    style: "pop",
    scale: [58, 60, 62, 65, 67, 69, 70, 72],
    lead: true,
    brightness: 1.4,
  },
  {
    file: "paper-moons.mp3",
    duration: 193,
    bpm: 108,
    seed: 83,
    chords: [
      [56, 60, 63, 68],
      [51, 55, 58, 63],
      [49, 53, 56, 61],
      [54, 58, 61, 66],
    ],
    style: "pop",
    scale: [56, 58, 60, 61, 63, 65, 68, 70],
    lead: true,
    brightness: 1.2,
  },
  {
    file: "coconut-radio.mp3",
    duration: 205,
    bpm: 106,
    seed: 97,
    chords: [
      [50, 54, 57, 60],
      [52, 55, 59, 62],
      [48, 52, 55, 59],
      [45, 48, 52, 55],
    ],
    style: "afro",
    scale: [50, 52, 54, 55, 57, 59, 60, 62],
    lead: true,
    brightness: 1.1,
  },
  {
    file: "night-bus.mp3",
    duration: 176,
    bpm: 76,
    seed: 103,
    chords: [
      [53, 56, 60, 63],
      [48, 51, 55, 58],
      [50, 53, 57, 60],
      [46, 49, 53, 56],
    ],
    style: "jazz",
    scale: [53, 55, 56, 58, 60, 61, 63, 65],
    lead: true,
    brightness: 0.8,
  },
  {
    file: "satellite-lover.mp3",
    duration: 231,
    bpm: 116,
    seed: 113,
    chords: [
      [57, 61, 64, 69],
      [49, 53, 56, 61],
      [54, 57, 61, 64],
      [52, 56, 59, 64],
    ],
    style: "highlife",
    scale: [57, 59, 61, 64, 66, 69, 71, 73],
    lead: true,
    brightness: 1.2,
  },
  {
    file: "blue-hour.mp3",
    duration: 208,
    bpm: 68,
    seed: 127,
    chords: [
      [51, 55, 58, 62],
      [46, 50, 53, 57],
      [48, 51, 55, 58],
      [44, 48, 51, 55],
    ],
    style: "ambient",
    scale: [51, 53, 55, 58, 60, 62, 63, 67],
    lead: false,
    brightness: 0.75,
  },
];

function render(bed) {
  const rand = mulberry(bed.seed);
  const seconds = bed.duration;
  const len = Math.ceil(seconds * SR);
  const padBus = new Float32Array(len);
  const musicBus = new Float32Array(len);
  const drumBus = new Float32Array(len);
  const beat = 60 / bed.bpm;
  const bar = beat * 4;
  const bars = Math.ceil(seconds / bar);

  const style = {
    afro: { hats: "shaker", snare: false, kick: "half", arp: "syncopated", bass: "walk" },
    indie: { hats: "eighth", snare: true, kick: "four", arp: "driving", bass: "eighth" },
    ambient: { hats: "none", snare: false, kick: "none", arp: "sparse", bass: "long" },
    soul: { hats: "shaker", snare: true, kick: "half", arp: "sparse", bass: "walk" },
    bolero: { hats: "shaker", snare: false, kick: "half", arp: "sparse", bass: "walk" },
    club: { hats: "sixteenth", snare: true, kick: "four", arp: "driving", bass: "eighth" },
    pop: { hats: "eighth", snare: true, kick: "four", arp: "driving", bass: "eighth" },
    jazz: { hats: "swing", snare: false, kick: "half", arp: "sparse", bass: "walk" },
    highlife: { hats: "shaker", snare: true, kick: "half", arp: "syncopated", bass: "walk" },
  }[bed.style];

  for (let b = 0; b < bars; b += 1) {
    const start = b * bar;
    if (start > seconds) break;
    const chord = bed.chords[b % bed.chords.length];
    const progress = start / seconds;
    const stage = progress < 0.16 ? 0 : progress < 0.4 ? 1 : progress < 0.68 ? 2 : 3;

    // Pad — always present, slow and wide.
    if (!(stage === 0 && b % 2 === 1)) {
      chord.forEach((note, index) => {
        addTone(padBus, start, bar * 1.9, mtof(note + 12), {
          amp: 0.045 - index * 0.004,
          attack: 1.4,
          release: 2.2,
          detune: 0.0024,
          partials: [
            [1, 1],
            [2, 0.16],
            [3, 0.05],
          ],
          phase: rand() * TWO_PI,
        });
      });
      addTone(padBus, start, bar * 1.6, mtof(chord[0] + 24), {
        amp: 0.012,
        attack: 2,
        release: 2.4,
        partials: [
          [1, 1],
          [2, 0.1],
        ],
      });
    }

    // Bass.
    if (stage >= 1) {
      const root = chord[0] - 12;
      if (style.bass === "long") {
        addTone(musicBus, start, bar * 0.95, mtof(root), {
          amp: 0.13,
          attack: 0.08,
          release: 0.8,
          decay: 0.35,
          partials: [
            [1, 1],
            [2, 0.18],
          ],
        });
      } else {
        const pattern =
          style.bass === "eighth"
            ? [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]
            : [0, 1.5, 2, 3];
        pattern.forEach((offset, index) => {
          const note = index % 3 === 1 ? root + 7 : root;
          addTone(musicBus, start + offset * beat, beat * 0.9, mtof(note), {
            amp: 0.11,
            attack: 0.012,
            release: 0.22,
            decay: 1.4,
            partials: [
              [1, 1],
              [2, 0.24],
            ],
          });
        });
      }
    }

    // Arpeggio / keys.
    if (stage >= 2 && style.arp !== "sparse") {
      const steps = style.arp === "driving" ? 16 : 10;
      for (let s = 0; s < steps; s += 1) {
        const offset = style.arp === "driving" ? (bar / steps) * s : (s / steps) * bar;
        const note = chord[s % chord.length] + (s % 3 === 2 ? 12 : 0);
        const accent = s % 4 === 0 ? 1 : 0.65;
        addTone(musicBus, start + offset, 0.6, mtof(note + 12), {
          amp: 0.032 * accent * bed.brightness,
          attack: 0.006,
          release: 0.5,
          decay: 5.5,
          partials: [
            [1, 1],
            [2.01, 0.28],
            [3.02, 0.1],
          ],
        });
      }
    } else if (stage >= 2 && style.arp === "sparse" && b % 2 === 0) {
      chord.slice(0, 3).forEach((note, index) => {
        addTone(musicBus, start + index * beat * 0.5, 1.8, mtof(note + 12), {
          amp: 0.03,
          attack: 0.02,
          release: 1.4,
          decay: 2,
          partials: [
            [1, 1],
            [2, 0.2],
          ],
        });
      });
    }

    // Lead motif.
    if (stage >= 3 && bed.lead && b % 2 === 0) {
      const motif = [0, 2, 4, 3, 5, 4, 2, 1];
      motif.forEach((degree, index) => {
        if (index % 2 === 1 && rand() > 0.6) return;
        const note = bed.scale[(degree + b) % bed.scale.length] + 12;
        addTone(musicBus, start + index * beat * 0.5, 1.1, mtof(note), {
          amp: 0.038,
          attack: 0.04,
          release: 0.8,
          decay: 2.6,
          vibrato: 0.004,
          partials: [
            [1, 1],
            [2, 0.3],
            [3, 0.08],
          ],
        });
      });
    }

    // Drums.
    if (stage >= 2) {
      if (style.kick === "four") {
        [0, 1, 2, 3].forEach((beatIndex) =>
          addKick(drumBus, start + beatIndex * beat, 0.4),
        );
      } else if (style.kick === "half") {
        [0, 2].forEach((beatIndex) => addKick(drumBus, start + beatIndex * beat, 0.34, 18));
        addKick(drumBus, start + 3.5 * beat, 0.2, 26);
      }

      if (style.hats !== "none") {
        const step = style.hats === "sixteenth" ? beat / 4 : style.hats === "eighth" ? beat / 2 : beat / 3;
        for (let t = 0; t + start < seconds && t < bar; t += step) {
          const accent = rand();
          if (accent < 0.24) continue;
          if (style.hats === "shaker") addShaker(drumBus, start + t, 0.05);
          else addHat(drumBus, start + t, style.hats === "sixteenth" ? 0.035 : 0.05, accent > 0.94);
        }
      }

      if (style.snare && (b % 2 === 1)) {
        addSnare(drumBus, start + beat * 3, 0.09);
        addSnare(drumBus, start + beat * 1, 0.05);
      }
    }
  }

  const spacey = reverb(padBus, 0.42);
  const musicSpace = reverb(musicBus, 0.24);
  const mix = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    mix[i] = spacey[i] * 0.92 + musicSpace[i] * 0.85 + drumBus[i] * 0.85;
  }

  // Tone shaping: gentle low-cut, soft saturation, fades.
  let previous = 0;
  let peak = 0;
  for (let i = 0; i < len; i += 1) {
    previous = previous * 0.985 + mix[i] * 0.015;
    let value = mix[i] - previous * 0.35;
    value = Math.tanh(value * 1.1);
    mix[i] = value;
    peak = Math.max(peak, Math.abs(value));
  }

  const fadeIn = Math.floor(2.2 * SR);
  const fadeOut = Math.floor(7 * SR);
  for (let i = 0; i < len; i += 1) {
    let gain = 0.92 / (peak || 1);
    if (i < fadeIn) gain *= i / fadeIn;
    if (i > len - fadeOut) gain *= Math.max(0, (len - i) / fadeOut);
    mix[i] *= gain * 0.9;
  }

  return mix;
}

function encodeMp3(samples, bitrate = 56) {
  const encoder = new lamejs.Mp3Encoder(1, SR, bitrate);
  const int16 = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) {
    const value = Math.max(-1, Math.min(1, samples[i]));
    int16[i] = value < 0 ? value * 0x8000 : value * 0x7fff;
  }
  const chunks = [];
  const blockSize = 1152;
  for (let i = 0; i < int16.length; i += blockSize) {
    const chunk = encoder.encodeBuffer(int16.subarray(i, i + blockSize));
    if (chunk.length > 0) chunks.push(Buffer.from(chunk));
  }
  const end = encoder.flush();
  if (end.length > 0) chunks.push(Buffer.from(end));
  return Buffer.concat(chunks);
}

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

for (const bed of beds) {
  const started = Date.now();
  const samples = render(bed);
  const mp3 = encodeMp3(samples);
  writeFileSync(path.join(OUT_DIR, bed.file), mp3);
  console.log(
    `${bed.file.padEnd(26)} ${bed.duration}s  ${(mp3.length / 1024 / 1024).toFixed(2)} MB  ${(
      (Date.now() - started) / 1000
    ).toFixed(1)}s`,
  );
}

console.log("Done — original audio written to public/audio.");
