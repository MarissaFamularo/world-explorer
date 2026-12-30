// All sounds are made with math, no sound files. The horn uses the recipe from Patrick's warhorn sound file, made deeper.
let ctx, out, eng, engF, engG, verb, muted = false;
const noiseBuf = sec => { const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
export function unlock() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createDynamicsCompressor(); const master = ctx.createGain(); master.gain.value = 0.9; out.connect(master); master.connect(ctx.destination);
    verb = ctx.createConvolver(); const ir = ctx.createBuffer(2, ctx.sampleRate * 3.2, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.6); } verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = 0.5; verb.connect(vg); vg.connect(out);
    const s = ctx.createBufferSource(); s.buffer = noiseBuf(3); s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500; const g = ctx.createGain(); g.gain.value = 0.035; s.connect(f); f.connect(g); g.connect(out); s.start();
    eng = [ctx.createOscillator(), ctx.createOscillator()]; engF = ctx.createBiquadFilter(); engF.type = 'lowpass'; engF.frequency.value = 300; engG = ctx.createGain(); engG.gain.value = 0; eng.forEach((o, i) => { o.type = i ? 'square' : 'sawtooth'; o.frequency.value = 45; o.connect(engF); o.start(); }); engF.connect(engG); engG.connect(out);
  }
  if (ctx.state !== 'running') ctx.resume();
}
function burst(sec, type, f0, f1, vol, wet) { if (!ctx) return; const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = noiseBuf(sec); const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sec); const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + sec); s.connect(f); f.connect(g); g.connect(out); if (wet) g.connect(verb); s.start(); }
function tone(type, f0, f1, sec, vol, wet) { if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sec); g.gain.setValueAtTime(0.0008, t); g.gain.linearRampToValueAtTime(vol, t + sec * 0.06); g.gain.exponentialRampToValueAtTime(0.0008, t + sec); o.connect(g); g.connect(out); if (wet) g.connect(verb); o.start(); o.stop(t + sec); }
export const step = near => { tone('sine', 62, 24, 0.75, 0.15 + near * 0.75, true); burst(0.6, 'lowpass', 200 + near * 700, 50, 0.04 + near * 0.4, true); };
export const charge = () => { tone('sawtooth', 90, 900, 1.2, 0.07); tone('sine', 180, 1500, 1.2, 0.08); };
export const laser = () => { tone('sawtooth', 780, 120, 0.9, 0.2, true); tone('square', 1400, 260, 0.7, 0.05, true); burst(0.9, 'bandpass', 2600, 500, 0.3, true); };
export const boom = (v = 1) => { burst(1.5, 'lowpass', 1600, 45, 0.7 * v, true); tone('sine', 85, 24, 1, 0.5 * v); };
export const crash = () => { burst(0.5, 'lowpass', 4200, 200, 0.8); burst(0.35, 'highpass', 5000, 2500, 0.25); tone('square', 120, 40, 0.3, 0.2); };
export const door = () => { burst(0.16, 'lowpass', 900, 120, 0.7); tone('sine', 110, 50, 0.16, 0.4); };
export const whoosh = () => burst(1.4, 'bandpass', 300, 1500, 0.22, true);
export const gun = () => { burst(0.13, 'lowpass', 5200, 400, 0.5, true); tone('square', 210, 60, 0.07, 0.22); };
export const click = () => { burst(0.05, 'highpass', 2500, 1800, 0.3); tone('square', 420, 200, 0.05, 0.12); };
export const screech = (v = 1) => { tone('sawtooth', 340, 900, 0.35, 0.16 * v, true); setTimeout(() => tone('sawtooth', 880, 130, 0.9, 0.2 * v, true), 260); burst(1.1, 'bandpass', 1900, 500, 0.22 * v, true); };
export const lullaby = () => [659, 523, 587, 440, 523, 494, 392, 440, 392, 330].forEach((f, i) => setTimeout(() => { tone('sine', f, f * 0.998, 1.5, 0.1, true); tone('sine', f * 2, f * 2, 0.7, 0.03, true); }, i * 520)); // a slow music box
export const yawn = () => { tone('sine', 300, 520, 0.7, 0.12, true); setTimeout(() => tone('sine', 520, 190, 1.3, 0.12, true), 650); };
export const cry = () => [0, 1100, 2100].forEach((d, i) => setTimeout(() => { tone('triangle', 760 - i * 60, 330, 0.95, 0.13, true); tone('sine', 1140 - i * 80, 500, 0.8, 0.05, true); }, d));
export const giggle = () => [520, 600, 500, 640, 480, 700, 300].forEach((f, i) => setTimeout(() => tone('triangle', f, f * 0.7, 0.16, 0.13, true), i * 170));
export const boop = (k = 0) => { tone('sine', 300 + k * 90, 620 + k * 120, 0.16, 0.25, true); tone('triangle', 900 + k * 90, 500, 0.12, 0.08); };
export const crunch = () => { for (const d of [0, 90, 170]) setTimeout(() => burst(0.07, 'bandpass', 2600, 900, 0.5), d); };
export const jam = () => { const L = [262, 0, 330, 392, 0, 392, 440, 392, 349, 0, 294, 349, 0, 440, 392, 330]; for (let i = 0; i < 48; i++) setTimeout(() => { const f = L[i % 16]; if (f) { tone('triangle', f, f, 0.2, 0.13, true); if (i >= 16) tone('sine', f * 2, f * 2, 0.16, 0.05, true); } if (i % 4 === 0) tone('sine', 120, 42, 0.16, 0.5); if (i % 4 === 2) burst(0.09, 'highpass', 5000, 3000, 0.16); if (i % 8 === 0) tone('sawtooth', [65, 87, 73, 98][(i / 8 | 0) % 4], 64, 0.5, 0.06); }, i * 190); }; // a dance song, about 9 seconds
export const rumble = () => { burst(1.8, 'lowpass', 260, 40, 0.6, true); };
export const thunder = () => burst(3, 'lowpass', 420, 40, 0.4, true);
export function engine(on, v) { if (!ctx) return; const t = ctx.currentTime, f = 34 + v * 3.1 + (v % 11) * 2.4; eng[0].frequency.setTargetAtTime(f, t, 0.08); eng[1].frequency.setTargetAtTime(f * 0.5, t, 0.08); engF.frequency.setTargetAtTime(220 + v * 22, t, 0.1); engG.gain.setTargetAtTime(on ? 0.085 : 0, t, 0.15); }
export function horn(vol = 1, dur = 6) {
  if (!ctx) return; const t = ctx.currentTime, g = ctx.createGain(), f = ctx.createBiquadFilter(), ws = ctx.createWaveShaper(), c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * 3); } ws.curve = c;
  f.type = 'lowpass'; f.Q.value = 3; f.frequency.setValueAtTime(90, t); f.frequency.linearRampToValueAtTime(620, t + dur * 0.3); f.frequency.linearRampToValueAtTime(110, t + dur); g.gain.setValueAtTime(0.0008, t); g.gain.linearRampToValueAtTime(0.5 * vol, t + 0.7); g.gain.setValueAtTime(0.5 * vol, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  for (const [type, k, a] of [['sawtooth', 1, 0.5], ['sawtooth', 1.014, 0.5], ['sawtooth', 1.498, 0.22], ['sine', 0.5, 0.8]]) { const o = ctx.createOscillator(), q = ctx.createGain(); q.gain.value = a; o.type = type; o.frequency.setValueAtTime(41 * k, t); o.frequency.setValueAtTime(41 * k, t + dur * 0.55); o.frequency.exponentialRampToValueAtTime(34 * k, t + dur); o.connect(q); q.connect(ws); o.start(); o.stop(t + dur); }
  ws.connect(f); f.connect(g); g.connect(out); g.connect(verb);
}
export function say(text) { try { if (muted || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 1.08; u.volume = 1; speechSynthesis.speak(u); } catch (e) {} }
export function hush() { try { speechSynthesis.cancel(); } catch (e) {} engine(false, 0); }
export const pause = p => { if (ctx) p ? ctx.suspend() : ctx.resume(); };
