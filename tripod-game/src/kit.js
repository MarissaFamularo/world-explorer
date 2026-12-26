// Small helpers: shapes, painted textures and the road's path.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), PI = Math.PI;
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
let seed = 7; export const reseed = n => seed = n; export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
export const place = (g, p = [0, 0, 0], r = [0, 0, 0]) => { g.rotateX(r[0]); g.rotateY(r[1]); g.rotateZ(r[2]); g.translate(...p); return g; };
export const box = (x, y, z, p, r) => place(new THREE.BoxGeometry(x, y, z), p, r), cyl = (a, b, h, n = 12, p, r) => place(new THREE.CylinderGeometry(a, b, h, n), p, r), ball = (r, a = 14, b = 10, p) => place(new THREE.SphereGeometry(r, a, b), p), torus = (r, t, n = 24, p, q) => place(new THREE.TorusGeometry(r, t, 8, n), p, q);
export const join = gs => mergeGeometries(gs.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; }));
export const mesh = (g, m, shadow = true) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = shadow; return q; };
export const put = (m, a, b, r) => { const d = b.clone().sub(a), l = d.length() || 1; m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); };
// a smooth body through a list of rings: [x, y, z, halfWidth, halfHeight]
export function loft(rings, n = 20, steps = 4, sq = 1) {
  const c = [0, 1, 2, 3, 4].map(k => new THREE.CatmullRomCurve3(rings.map((r, i) => V(r[k], i, 0)), false, 'centripetal')), N = (rings.length - 1) * steps, pos = [], uv = [], idx = [], e = q => Math.sign(q) * Math.pow(Math.abs(q), sq);
  for (let i = 0; i <= N; i++) { const [x, y, z, w, h] = c.map(q => q.getPoint(i / N).x); for (let j = 0; j <= n; j++) { const a = j / n * PI * 2; pos.push(x + e(Math.cos(a)) * w, y + e(Math.sin(a)) * h, z); uv.push(j / n * 4, i / N * 4); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  // make sure the outside faces out: a shape turned inside out has a negative volume
  let vol = 0; for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3]; vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) + pos[a + 1] * (pos[b + 2] * pos[c] - pos[b] * pos[c + 2]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]); } if (vol < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function paint(w, h, draw, { srgb = true, rep } = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.repeat.set(...rep); return t; }
export const blot = (g, x, y, r, rgb, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
// ---- the road's path. s = meters along the road, u = meters to the right of the middle ----
let road = 1; export const setRoad = n => { road = n; }; // 1 = the neighborhood, 2 = the highway, 3 = the city street, 4 = the front line (straight)
const amp = s => smooth(70, 320, s) * (1 - smooth(1150, 1420, s)), cx = s => road > 3 ? 0 : road === 3 ? 46 * smooth(25, 125, s) : road === 2 ? 12 * Math.sin(s / 60) * (1 - smooth(150, 212, s)) - 75 * smooth(205, 420, s) : amp(s) * (26 * Math.sin((s - 70) / 95) + 14 * Math.sin((s - 70) / 51));
export const slope = s => (cx(s + 1) - cx(s - 1)) / 2, hill = s => road > 2 ? 0 : road === 2 ? -6 * smooth(245, 415, s) : 24 * smooth(1230, 1480, s) + Math.sin(s / 70) * 0.8 * smooth(90, 200, s);
export const at = (s, u = 0, y = 0) => { const c = slope(s), n = Math.hypot(1, c); return V(cx(s) + u / n, hill(s) + y, -s + u * c / n); };
export const yawAt = s => Math.atan2(-slope(s), 1);
