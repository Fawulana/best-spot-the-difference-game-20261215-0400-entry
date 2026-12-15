// audio.js — every sound is synthesized with WebAudio; no audio files.
// A soft glasshouse chime for a find, a low thud for a wrong click, a
// harp-ish arpeggio for clearing a level, and a gentle tick as the
// clock runs low. Created lazily on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, startIn, length, type, peak) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + startIn;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(Math.min(0.24, peak), t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function playFind(combo) {
  // Rising pentatonic chime: longer streaks ring a step higher.
  const scale = [659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
  const base = scale[Math.min(scale.length - 1, Math.max(0, combo - 1))];
  tone(base, 0, 0.5, 'sine', 0.22);
  tone(base * 2, 0.02, 0.35, 'sine', 0.07);
  tone(base * 1.5, 0.07, 0.4, 'triangle', 0.1);
}

export function playWrong() {
  tone(146.83, 0, 0.28, 'triangle', 0.2);
  tone(110, 0.05, 0.32, 'sine', 0.16);
}

export function playHint() {
  tone(987.77, 0, 0.3, 'sine', 0.12);
  tone(1318.51, 0.12, 0.4, 'sine', 0.1);
}

export function playTick() {
  tone(1567.98, 0, 0.07, 'sine', 0.06);
}

export function playLevelClear() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
    tone(f, i * 0.11, 0.7, 'triangle', 0.16));
}

export function playGameOver() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.22, 0.6, 'sine', 0.15));
}

export function playClick() {
  tone(880, 0, 0.08, 'sine', 0.05);
}
