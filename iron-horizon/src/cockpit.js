// The view from inside the mech: a metal window frame, plus screens that show what is really happening in the battle.
// Layout follows Patrick's cockpit sheet. Everything here is drawn by code.
const $ = id => document.getElementById(id), { min, max, sin, cos, PI, abs, round, floor } = Math, clamp = (v, a, b) => min(b, max(a, v));
const INK = '#9fe8f2', DIM = 'rgba(159,232,242,.35)', HOT = '#ff9440', PANEL = 'rgba(16,44,56,.72)', FONT = 'px "Avenir Next Condensed","Arial Narrow",-apple-system,"Segoe UI",Roboto,sans-serif';
// sheet position -> 0..1 across the screen
const at = p => p.map(([x, y]) => [(x - 25) / 1293, (y - 68) / 475]);
const MID = at([[290, 119], [503, 119], [522, 131], [820, 131], [840, 119], [1055, 119], [1116, 186], [1066, 490], [1050, 512], [905, 512], [886, 498], [458, 498], [438, 512], [292, 512], [276, 490], [226, 186]]);
const LEFT = at([[15, 126], [160, 163], [184, 190], [210, 448], [196, 474], [15, 520]]), RIGHT = LEFT.map(([x, y]) => [1 - x, y]);
const frame = $('cpF'), hud = $('cpH'), fg = frame.getContext('2d'), g = hud.getContext('2d');
let W = 0, H = 0, u = 1, dpr = 1, cracks = -1, heat = 0, odd = 0;
const trace = (c, pts, grow = 0) => { let cx = 0, cy = 0; for (const p of pts) { cx += p[0] * W / pts.length; cy += p[1] * H / pts.length; } pts.forEach(([x, y], i) => { const px = x * W, py = y * H, X = px + Math.sign(px - cx) * grow, Y = py + Math.sign(py - cy) * grow; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); };

function drawFrame(damage) {
  cracks = damage; const c = fg; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  const shell = grow => { c.beginPath(); c.rect(0, 0, W, H); for (const p of [MID, LEFT, RIGHT]) trace(c, p, grow); };
  const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#39444d'); q.addColorStop(0.5, '#2a343c'); q.addColorStop(1, '#1c242a'); c.fillStyle = q; shell(0); c.fill('evenodd');
  c.lineJoin = 'round'; for (const p of [MID, LEFT, RIGHT]) { for (const [w, col, gr] of [[13 * u, '#11171b', 5 * u], [3 * u, '#6c7c88', 12 * u], [2 * u, '#0c1114', 0]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); trace(c, p, gr); c.stroke(); } }
  // bolts around the big window
  MID.forEach(([x, y], i) => { const [X, Y] = MID[(i + 1) % MID.length], n = floor(Math.hypot((X - x) * W, (Y - y) * H) / (46 * u)); for (let k = 1; k <= n; k++) { const bx = (x + (X - x) * k / (n + 1)) * W, by = (y + (Y - y) * k / (n + 1)) * H; c.fillStyle = '#0d1215'; c.beginPath(); c.arc(bx + Math.sign(bx - W / 2) * 3 * u, by + Math.sign(by - H / 2) * 5 * u, 2.3 * u, 0, 7); c.fill(); } });
  // grab handles
  const bar = (x1, y1, x2, y2) => { for (const [w, col] of [[15 * u, '#0c1114'], [10 * u, '#59666f'], [3 * u, '#8f9da6']]) { c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } };
  if (W > 700) { for (const s of [0, 1]) { const f = x => (s ? 1 - x : x) * W; bar(f(0.25), H * 0.12, f(0.315), H * 0.12); bar(f(0.158), H * 0.4, f(0.17), H * 0.62); } }
  // switches and lights on the dashboard
  const dy = H * 0.972, box = (x, w, col) => { c.fillStyle = '#0c1114'; c.fillRect(x - w / 2 - 2, dy - 8 * u, w + 4, 16 * u); c.fillStyle = col; c.fillRect(x - w / 2, dy - 6 * u, w, 12 * u); };
  for (const [x, col] of [[0.335, '#55626b'], [0.36, '#55626b'], [0.385, '#d9772a'], [0.615, '#e09a3a'], [0.64, '#55626b'], [0.665, '#8c3324']]) box(x * W, 18 * u, col);
  for (const x of [0.41, 0.59]) { c.fillStyle = '#0c1114'; c.beginPath(); c.arc(x * W, dy, 8 * u, 0, 7); c.fill(); c.strokeStyle = '#9aa8b1'; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(x * W, dy); c.lineTo(x * W + 5 * u, dy - 12 * u); c.stroke(); }
  // cracked glass: a few when hurt, more when badly hurt
  let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, spots = [[0.74, 0.24], [0.27, 0.45], [0.62, 0.66], [0.33, 0.2], [0.5, 0.42], [0.2, 0.7], [0.8, 0.62], [0.45, 0.8]].slice(0, [0, 1, 3, 8][damage]);
  c.save(); c.beginPath(); trace(c, MID); c.clip(); c.lineCap = 'butt';
  for (const [sx, sy] of spots) { const X = sx * W, Y = sy * H, rays = []; for (let i = 0; i < 11; i++) { let a = i / 11 * 2 * PI + r() * 0.4, x = X, y = Y; const len = (50 + r() * 130) * u, path = [[x, y]]; for (let k = 0; k < 4; k++) { a += (r() - 0.5) * 0.5; x += cos(a) * len / 4; y += sin(a) * len / 4; path.push([x, y]); } rays.push(path); }
    for (const [w, col] of [[3 * u, 'rgba(10,16,20,.55)'], [1.3 * u, 'rgba(225,242,250,.8)']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); rays.forEach((p, i) => { p.forEach((q, k) => k ? c.lineTo(...q) : c.moveTo(...q)); const n = rays[(i + 1) % rays.length]; for (const k of [1, 2]) if ((i + k) % 3) { c.moveTo(...p[k]); c.lineTo(...n[k]); } }); c.stroke(); } }
  c.restore();
}
export function fit() { W = innerWidth; H = innerHeight; dpr = min(devicePixelRatio || 1, 1.5); u = clamp(min(W / (W < H ? 900 : 1180), H / 820), 0.72, 1.35); for (const k of [frame, hud]) { k.width = W * dpr; k.height = H * dpr; } drawFrame(max(0, cracks)); }
addEventListener('resize', fit); fit();

const text = (s, x, y, size, col = INK, align = 'left', w = 700) => { g.font = w + ' ' + max(11, size * u) + FONT; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const panel = (x, y, w, h, warn) => { g.fillStyle = PANEL; g.strokeStyle = warn ? HOT : INK; g.lineWidth = 1.5 * u; g.beginPath(); g.roundRect(x, y, w, h, 5 * u); g.fill(); g.stroke(); };
const cells = (x, y, w, h, n, k, col) => { for (let i = 0; i < n; i++) { g.fillStyle = i < k * n ? col : 'rgba(159,232,242,.13)'; g.fillRect(x + i * w / n, y, w / n - 2, h); } };
// a small outline of Striker Titan, right half; each part goes orange as he takes damage
const BODY = [['head', [[0, 0], [5, 1], [6, 9], [0, 13]]], ['wing', [[13, 14], [30, 6], [29, 11], [17, 21]]], ['chest', [[0, 14], [12, 14], [13, 27], [7, 33], [0, 34]]], ['arm', [[14, 22], [20, 21], [22, 34], [24, 46], [18, 47], [16, 34]]], ['hip', [[0, 36], [8, 36], [10, 42], [3, 48], [0, 48]]], ['leg', [[5, 46], [13, 43], [15, 60], [18, 80], [20, 86], [11, 86], [10, 64]]]];

// ---- the cockpit gets ripped open ----
const torn = frame.cloneNode(); torn.id = 'cpT'; torn.style.display = 'none'; frame.after(torn); let tornYet = false;
export function mend() { tornYet = false; torn.style.display = 'none'; for (const k of [frame, torn]) k.style.clipPath = k.style.transform = ''; cracks = -1; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, hud.width, hud.height); }
const claw = (s, y, len, w) => { // one kaiju finger: a dark knuckle, a bone tip, purple veins. s = side of the screen
  const X = v => W / 2 + s * v, r = W / 2 + 30 * u, x0 = r - len * 0.35, x1 = r - len; const lg = g.createLinearGradient(X(r), 0, X(x1), 0); lg.addColorStop(0, '#2a1c2e'); lg.addColorStop(0.55, '#5d4650'); lg.addColorStop(1, '#8d7466'); g.lineJoin = 'round'; g.lineWidth = 3 * u; g.strokeStyle = '#0c080e';
  g.fillStyle = lg; g.beginPath(); g.moveTo(X(r + 60 * u), y - w); g.quadraticCurveTo(X(x0 + len * 0.1), y - w * 1.5, X(x0 - len * 0.12), y - w * 0.8); g.lineTo(X(x0 - len * 0.12), y + w * 0.75); g.quadraticCurveTo(X(x0 + len * 0.1), y + w * 1.1, X(r + 60 * u), y + w); g.closePath(); g.fill(); g.stroke();
  const bg = g.createLinearGradient(0, y - w, 0, y + w); bg.addColorStop(0, '#d8bfa6'); bg.addColorStop(0.5, '#9a7a66'); bg.addColorStop(1, '#4a3436'); g.fillStyle = bg; g.beginPath(); g.moveTo(X(x0 - len * 0.05), y - w * 0.9); g.quadraticCurveTo(X(x1 + len * 0.25), y - w * 0.9, X(x1), y + w * 0.7); g.quadraticCurveTo(X(x1 + len * 0.25), y + w * 0.35, X(x0 - len * 0.05), y + w * 0.8); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#3c2c34'; g.beginPath(); g.ellipse(X(x0 - len * 0.05), y, w * 0.55, w * 0.95, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#b455ff'; g.shadowColor = '#a040ff'; g.shadowBlur = 10 * u; g.lineWidth = 2 * u; g.beginPath(); for (let k = 0; k < 7; k++) { const px = X(r + 40 * u - (r + 40 * u - x0) * k / 6), py = y + sin(k * 2.3 + y) * w * 0.45; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); g.shadowBlur = 0;
};
const sign = (s, x, y, w, on) => { if (!on) return; const L = s.split('|'), h = (16 + L.length * 24) * u; g.fillStyle = 'rgba(70,6,8,.82)'; g.strokeStyle = '#ff4a3c'; g.lineWidth = 2 * u; g.beginPath(); g.rect(x - w / 2, y - h / 2, w, h); g.fill(); g.stroke(); L.forEach((q, i) => text(q, x, y + (i - (L.length - 1) / 2) * 23 * u, 18, '#ffb0a4', 'center', 800)); };
export function rip(t, T, open) { // t = seconds since it grabbed on, open = second when the front comes off
  if (cracks !== 3) { drawFrame(3); if (tornYet) mend(); } const small = W < 760, p = clamp((t - open) / 0.9, 0, 1), e = p * p * (3 - 2 * p);
  if (t >= open) { if (!tornYet) { tornYet = true; torn.width = frame.width; torn.height = frame.height; torn.getContext('2d').drawImage(frame, 0, 0); torn.style.display = 'block'; frame.style.clipPath = 'polygon(0 0,52% 0,47% 22%,53% 47%,46% 74%,51% 100%,0 100%)'; torn.style.clipPath = 'polygon(100% 0,52% 0,47% 22%,53% 47%,46% 74%,51% 100%,100% 100%)'; } frame.style.transform = `translate(${-e * 62}%,${e * e * 30}%) rotate(${-e * 24}deg)`; torn.style.transform = `translate(${e * 62}%,${e * e * 30}%) rotate(${e * 24}deg)`; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const q = g.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, max(W, H) * 0.65); q.addColorStop(0, 'rgba(210,20,8,0)'); q.addColorStop(1, `rgba(210,20,8,${(0.35 + 0.2 * sin(T * 9)) * (1 - e * 0.7)})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
  if (p < 0.05) { const on = k => t > k && sin(T * 11 + k * 5) > -0.95, w = (small ? 150 : 210) * u; sign('HULL BREACH', W * (small ? 0.3 : 0.32), H * 0.7, w, on(1.1)); sign('CRITICAL SYSTEM|FAILURE', W * (small ? 0.7 : 0.68), H * 0.7, w, on(1.7)); sign('EJECT FAILURE|MECHANISM CRUSHED', W / 2, H * 0.86, w * 1.15, on(2.2)); }
  const grab = clamp((t - 0.45) / 0.4, 0, 1), pull = sin(T * 34) * 3 * u * grab + clamp((t - 2.2) / (open - 2.2), 0, 1) * 26 * u, away = (1 - grab) * W * 0.45 + pull + e * W * 0.75; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.save(); g.translate(s * away, e * H * 0.25); { const px = W / 2 + s * (W / 2), py = H * (0.27 + i * 0.13); g.translate(px, py); g.rotate(s * (0.24 - i * 0.17)); g.translate(-px, -py); } claw(s, H * (0.27 + i * 0.13) + sin(i * 2 + s) * 9 * u, min(W * 0.3, 300 * u) * (0.85 + 0.2 * sin(i * 1.9 + 1)), 27 * u); g.restore(); }
  if (grab === 1 && p < 1) for (let k = 0; k < 9; k++) { const s = k % 2 ? 1 : -1, x = W / 2 + s * W * (0.36 + Math.random() * 0.06), y = H * (0.25 + Math.random() * 0.5), a = Math.random() * 6.3, l = (12 + Math.random() * 46) * u; g.strokeStyle = Math.random() < 0.5 ? '#ffd88a' : '#ff9a3c'; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); }
}
export function show(on) { document.body.classList.toggle('inside', on); }
export function draw(i, dt) {
  heat = clamp(heat + (i.fired ? 0.2 : 0) + dt * (i.walk * 0.05 - 0.075), 0.18, 1); if (odd ^= 1) return;
  const want = i.hull < 0.34 ? 2 : i.hull < 0.67 ? 1 : 0; if (want !== cracks) drawFrame(want);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const small = W < 760, stack = small || W < H, L = small ? 10 : W * 0.215, R = small ? W - 10 : W * 0.785, bad = i.hull < 0.34;
  if (bad) { const q = g.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, max(W, H) * 0.65); q.addColorStop(0, 'rgba(210,20,8,0)'); q.addColorStop(1, `rgba(210,20,8,${0.3 + 0.15 * sin(i.T * 5)})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  const top = (small ? 62 : H * 0.135) + 46 * u;

  // compass: which way the mech faces
  { const w = 230 * u, h = 36 * u, x = W / 2 - w / 2, y = small ? 62 : H * 0.135, deg = i.heading * 180 / PI; panel(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = INK;
    for (let a = floor((deg - 60) / 10) * 10; a <= deg + 60; a += 10) { const px = W / 2 + (a - deg) * 2.1 * u, n = ((a % 360) + 360) % 360, big = n % 30 === 0; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px, y + h); g.lineTo(px, y + h - (big ? 10 : 6) * u); g.stroke(); if (big) text({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[n] || String(n), px, y + 13 * u, 14, n % 90 ? INK : '#fff', 'center'); }
    g.restore(); g.fillStyle = HOT; g.beginPath(); g.moveTo(W / 2 - 6 * u, y); g.lineTo(W / 2 + 6 * u, y); g.lineTo(W / 2, y + 7 * u); g.fill(); }

  // pilot and mech link: the wave gets rough after a hit
  { const w = 165 * u, h = 68 * u, x = L, y = stack ? top : H * 0.15, sync = max(12, 99 - (1 - i.hull) * 55 - i.hit * 30), rough = 1 + i.hit * 3 + (1 - i.hull); panel(x, y, w, h, i.hit > 0.3); g.strokeStyle = i.hit > 0.3 ? HOT : INK; g.lineWidth = 1.6 * u; g.beginPath();
    for (let k = 0; k <= 60; k++) { const t = k / 60 * 4 - i.T * 1.3, f = ((t % 1) + 1) % 1, beat = f < 0.12 ? sin(f / 0.12 * PI * 2) * 15 : sin(t * 21) * 1.5 * rough; const py = y + 27 * u - clamp(beat * (0.8 + rough * 0.2), -20, 20) * u, px = x + 8 * u + (w - 16 * u) * k / 60; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); text('PILOT LINK ' + round(sync) + '%', x + 9 * u, y + h - 10 * u, 13); }

  // reactor heat: goes up when he fires and walks
  { const w = 180 * u, h = 50 * u, x = R - w, y = stack ? top : H * 0.15; panel(x, y, w, h, heat > 0.8); text('REACTOR HEAT ' + round(heat * 100) + '%', x + 9 * u, y + 13 * u, 13, heat > 0.8 ? HOT : INK); cells(x + 9 * u, y + 26 * u, w - 18 * u, 14 * u, 15, heat, heat > 0.8 ? '#ff5a28' : '#ffa648'); }

  // target rings on Trenched
  if (i.target) { const [x, y] = i.target, r = 40 * u, col = i.danger ? HOT : INK; g.strokeStyle = col; g.lineWidth = 2.2 * u; const spin = i.danger ? i.T * 3 : i.T * 0.4;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x, y, r, spin + k * PI / 2 + 0.2, spin + (k + 1) * PI / 2 - 0.2); g.stroke(); } g.lineWidth = 1.3 * u; g.beginPath(); g.arc(x, y, r * 0.55, 0, 7); g.stroke(); for (let k = 0; k < 4; k++) { const a = k * PI / 2; g.beginPath(); g.moveTo(x + cos(a) * r * 0.25, y + sin(a) * r * 0.25); g.lineTo(x + cos(a) * r * 0.8, y + sin(a) * r * 0.8); g.stroke(); }
    for (const s of [-1, 1]) { g.beginPath(); g.arc(x, y, r * 1.65, (s > 0 ? 0 : PI) - 0.5, (s > 0 ? 0 : PI) + 0.5); g.stroke(); } g.shadowColor = '#000'; g.shadowBlur = 6; text(i.danger ? 'ATTACK COMING' : i.name + ' ' + i.dist + ' m', x, y + r * 1.65, 16, i.danger ? '#ffb070' : '#dff8fc', 'center', 800); g.shadowBlur = 0; }

  // sonar: the dot is where Trenched is, north is up
  { const s = 132 * u, x = small ? 10 : L, y = min(H - (small ? 196 : 60 * u) - s, small ? H : H * 0.66), cx = x + s / 2, cy = y + s / 2 + 4 * u, r = s * 0.39; panel(x, y, s, s); g.lineWidth = 1; g.strokeStyle = DIM; for (const k of [0.33, 0.66, 1]) { g.beginPath(); g.arc(cx, cy, r * k, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke();
    const a = i.T * 2.2; for (let k = 0; k < 12; k++) { g.fillStyle = `rgba(120,235,250,${0.3 * (1 - k / 12)})`; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a - (k + 1) * 0.08, a - k * 0.08); g.fill(); }
    text('N', cx, cy - r - 7 * u, 12, INK, 'center'); g.save(); g.translate(cx, cy); g.rotate(i.heading); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -7 * u); g.lineTo(5 * u, 5 * u); g.lineTo(-5 * u, 5 * u); g.fill(); g.restore();
    const [dx, dz] = i.rel, d = Math.hypot(dx, dz), k = min(1, d / 130) / (d || 1); g.fillStyle = HOT; g.beginPath(); g.arc(cx + dx * k * r, cy + dz * k * r, (5 + 1.5 * sin(i.T * 8)) * u, 0, 7); g.fill(); text('SONAR', x + 5 * u, y + s - 8 * u, 11); }

  // hull: health of the mech
  if (!small) { const w = 150 * u, h = 128 * u, x = W / 2 - w / 2, y = H - h - 8 * u, col = bad ? '#ff5a28' : i.hull < 0.67 ? HOT : INK; panel(x, y, w, h, bad); g.lineWidth = 1.3 * u; BODY.forEach(([n, pts], j) => { const hurt = 1 - i.hull > j / 6 + 0.05; for (const s of [-1, 1]) { g.beginPath(); pts.forEach(([px, py], q) => { const X = x + w / 2 + s * px * 1.15 * u, Y = y + (7 + py * 1.1) * u; q ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.strokeStyle = hurt ? '#ff8a40' : INK; g.fillStyle = hurt ? 'rgba(255,110,40,.4)' : 'rgba(110,225,240,.22)'; g.fill(); g.stroke(); } }); text('HULL ' + round(max(0, i.hull) * 100) + '%', x + w / 2, y + h - 11 * u, 15, col, 'center', 800); }

  // weapons
  { const w = 190 * u, h = 88 * u, x = R - w, y = H - (small ? 220 : 170) - h; panel(x, y, w, h); text('MISSILES', x + 9 * u, y + 13 * u, 13); text(i.reload < 0.02 ? 'READY' : 'LOADING', x + w - 9 * u, y + 13 * u, 13, i.reload < 0.02 ? '#7dea8c' : HOT, 'right', 800); cells(x + 9 * u, y + 24 * u, w - 18 * u, 11 * u, 5, 1 - i.reload + 0.001, i.reload < 0.02 ? '#7dea8c' : INK);
    text('WARHORN', x + 9 * u, y + 53 * u, 13); text(i.won ? 'BLOW IT' : 'NOT YET', x + w - 9 * u, y + 53 * u, 13, i.won ? '#7dea8c' : INK, 'right', 800); cells(x + 9 * u, y + 64 * u, w - 18 * u, 11 * u, 1, i.won ? 1 : 1 - i.enemy, i.won ? '#7dea8c' : INK); if (!i.won) { g.fillStyle = 'rgba(16,44,56,1)'; const f = 1 - i.enemy; g.fillRect(x + 9 * u + (w - 20 * u) * f, y + 64 * u, (w - 20 * u) * (1 - f), 11 * u); } }
}
