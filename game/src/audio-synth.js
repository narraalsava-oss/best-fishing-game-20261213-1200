// All sound is synthesised with WebAudio — no audio files. The context is
// created on the first player input so autoplay policies are respected.
let ctx = null;
let muted = false;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur);
}
function noise(dur, gain, filterFreq) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
}

export function sfx(name) {
  if (!ctx || muted) return;
  if (name === 'cast')   { noise(0.35, 0.12, 1400); tone(700, 0.3, 'sine', 0.03, 300); }
  if (name === 'plip')   { tone(520, 0.16, 'sine', 0.12, 180); noise(0.08, 0.05, 900); }
  if (name === 'nibble') { tone(880, 0.07, 'triangle', 0.06, 660); }
  if (name === 'bite')   { tone(1180, 0.14, 'square', 0.07, 1180); setTimeout(() => tone(1180, 0.18, 'square', 0.07), 120); noise(0.2, 0.14, 700); }
  if (name === 'strike') { noise(0.18, 0.16, 1800); tone(300, 0.2, 'sawtooth', 0.04, 520); }
  if (name === 'reel')   { tone(1500 + Math.random() * 400, 0.03, 'square', 0.025); }
  if (name === 'splash') { noise(0.4, 0.2, 600); }
  if (name === 'snap')   { tone(1900, 0.1, 'square', 0.1, 240); noise(0.15, 0.12, 2400); }
  if (name === 'catch')  { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.1), i * 110)); }
  if (name === 'coin')   { tone(1320, 0.1, 'square', 0.05); setTimeout(() => tone(1760, 0.22, 'square', 0.05), 80); }
  if (name === 'buy')    { tone(990, 0.12, 'triangle', 0.09); setTimeout(() => tone(1480, 0.2, 'triangle', 0.09), 90); }
  if (name === 'spook')  { noise(0.25, 0.1, 500); tone(420, 0.25, 'sine', 0.05, 190); }
}
