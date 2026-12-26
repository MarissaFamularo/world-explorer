let ctx, out, rain;
export function unlock() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
    // steady rain
    const s = ctx.createBufferSource(); s.buffer = noise(2); s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800;
    rain = ctx.createGain(); rain.gain.value = 0.035;
    s.connect(f); f.connect(rain); rain.connect(out); s.start();
  }
  if (ctx.state !== 'running') ctx.resume();
}
export function rainStops() { if (ctx) rain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 5); }
export function rainStarts() { if (ctx) { rain.gain.cancelScheduledValues(ctx.currentTime); rain.gain.value = 0.035; } }
function noise(sec) {
  const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function burst(sec, type, f0, f1, vol) {
  if (!ctx) return;
  const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = noise(sec);
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sec);
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + sec);
  s.connect(f); f.connect(g); g.connect(out); s.start();
}
function tone(type, f0, f1, sec, vol) {
  if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sec);
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + sec * 0.12); g.gain.exponentialRampToValueAtTime(0.001, t + sec);
  o.connect(g); g.connect(out); o.start(); o.stop(t + sec);
}
export const step = () => { tone('sine', 70, 30, 0.35, 0.4); burst(0.4, 'lowpass', 900, 200, 0.12); };
export const launch = () => burst(0.7, 'bandpass', 500, 2400, 0.3);
export const boom = () => { burst(0.8, 'lowpass', 1400, 60, 0.5); tone('sine', 90, 28, 0.6, 0.4); };
export const smash = () => { burst(1.1, 'lowpass', 2200, 50, 0.8); tone('square', 110, 30, 0.5, 0.25); };
export const thunder = () => burst(2.8, 'lowpass', 500, 40, 0.5);
export const roar = () => { tone('sawtooth', 150, 48, 1.9, 0.3); tone('sawtooth', 163, 41, 1.9, 0.25); burst(1.7, 'bandpass', 700, 180, 0.4); };

// ---- Patrick's sound file (warhorn_soundboard.html), same recipe ----
function makeDistortionCurve(amount) {
  const n = 44100, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i * 2) / n - 1; curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x)); }
  return curve;
}
export function warhorn() {
  if (!ctx) return;
  const now = ctx.currentTime, duration = 4.8, base = 46.25;
  const osc1 = ctx.createOscillator(), osc2 = ctx.createOscillator(), sub = ctx.createOscillator();
  osc1.type = osc2.type = 'sawtooth'; sub.type = 'sine';
  osc1.frequency.setValueAtTime(base, now); osc1.frequency.exponentialRampToValueAtTime(base * 0.86, now + duration);
  osc2.frequency.setValueAtTime(base * 1.015, now); osc2.frequency.exponentialRampToValueAtTime(base * 0.87, now + duration);
  sub.frequency.setValueAtTime(base * 0.5, now); sub.frequency.exponentialRampToValueAtTime(24, now + duration);
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.Q.value = 3.5;
  filter.frequency.setValueAtTime(140, now); filter.frequency.exponentialRampToValueAtTime(620, now + 0.9); filter.frequency.exponentialRampToValueAtTime(110, now + duration);
  const shaper = ctx.createWaveShaper(); shaper.curve = makeDistortionCurve(90); shaper.oversample = '4x';
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.001, now); env.gain.linearRampToValueAtTime(0.75, now + 0.55); env.gain.setValueAtTime(0.7, now + 2.2); env.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc1.connect(filter); osc2.connect(filter); filter.connect(shaper); shaper.connect(env); sub.connect(env); env.connect(out);
  for (const o of [osc1, osc2, sub]) { o.start(now); o.stop(now + duration); }
}
export function alarm() {
  if (!ctx) return;
  for (let i = 0; i < 4; i++) {
    const start = ctx.currentTime + i * 0.75, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(520, start); osc.frequency.exponentialRampToValueAtTime(190, start + 0.65);
    gain.gain.setValueAtTime(0.001, start); gain.gain.linearRampToValueAtTime(0.2, start + 0.05); gain.gain.exponentialRampToValueAtTime(0.001, start + 0.68);
    osc.connect(gain); gain.connect(out); osc.start(start); osc.stop(start + 0.7);
  }
}

// ---- mission 4 ----
export const tap = () => burst(0.09, 'lowpass', 900, 250, 0.12);
export const hiss = () => burst(1.8, 'highpass', 5200, 1500, 0.16);
export const pick = () => { tone('triangle', 520, 780, 0.18, 0.16); tone('triangle', 780, 1170, 0.4, 0.12); };
export const beep = i => { tone('square', 420 + (i % 3) * 90, 520, 0.09, 0.05); tone('square', 640, 480 + (i % 2) * 160, 0.22, 0.04); };
export const laser = () => { tone('sawtooth', 1900, 90, 1.5, 0.28); tone('sine', 70, 40, 1.6, 0.4); burst(1.5, 'bandpass', 3800, 300, 0.4); };
export const horn3 = () => { tone('sawtooth', 74, 58, 2.6, 0.3); tone('sawtooth', 111, 86, 2.6, 0.18); tone('sine', 37, 30, 2.8, 0.35); };

export const charge = () => { tone('sawtooth', 90, 900, 1.75, 0.12); tone('sine', 220, 1500, 1.75, 0.1); };

// ---- mission 5 ----
export const rail = () => { tone('sawtooth', 2600, 140, 0.32, 0.16); tone('square', 900, 60, 0.22, 0.1); burst(0.4, 'bandpass', 5200, 500, 0.35); };
export const rumble = () => { tone('sawtooth', 42, 48, 5, 0.12); burst(5, 'lowpass', 240, 110, 0.3); };

// ---- last mission ----
export const slash = () => { burst(0.24, 'bandpass', 900, 4200, 0.3); tone('sawtooth', 300, 1100, 0.14, 0.05); };
export const clang = () => { tone('square', 1250, 420, 0.22, 0.08); tone('triangle', 2100, 900, 0.32, 0.1); burst(0.2, 'highpass', 4200, 1500, 0.3); };
