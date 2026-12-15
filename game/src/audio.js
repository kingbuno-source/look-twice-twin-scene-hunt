// WebAudio bleeps, synthesised on the spot: no sound files, no network.
// The context is created lazily on the first user gesture, as browsers ask.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function setMuted(value) { muted = !!value; }
export function isMuted() { return muted; }

function tone(freq, startOffset, length, type, volume) {
  const ac = ensureContext();
  if (!ac || muted) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + startOffset;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.02);
}

// A find rises with the streak, so a hot run literally sounds hotter.
export function playFind(streak) {
  const step = Math.min(streak, 10);
  const base = 523 * Math.pow(2, step / 12);
  tone(base, 0, 0.14, 'triangle', 0.16);
  tone(base * 1.5, 0.07, 0.18, 'triangle', 0.14);
}

export function playWrong() {
  tone(196, 0, 0.2, 'sawtooth', 0.08);
  tone(147, 0.09, 0.24, 'sawtooth', 0.08);
}

export function playHint() {
  tone(880, 0, 0.12, 'sine', 0.12);
  tone(1175, 0.1, 0.16, 'sine', 0.12);
}

export function playClick() {
  tone(660, 0, 0.06, 'square', 0.05);
}

export function playTick() {
  tone(1047, 0, 0.05, 'square', 0.05);
}

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.15));
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.13));
}
