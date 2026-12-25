// Tools for building a kaiju from a design sheet: smooth body tubes, spikes, barnacles, and glowing veins painted on the skin.
import * as THREE from 'three';
const V3 = THREE.Vector3;
function put(j, g, mat) { g.translate(-j.w[0], -j.w[1], -j.w[2]); const m = new THREE.Mesh(g, mat); j.add(m); return m; }
// rings: [x, y, z, half width, half depth]. The skin is stretched smoothly over them.
export function loft(j, rings, mat, seg = 18, sub = 4) {
  const c = new THREE.CatmullRomCurve3(rings.map(r => new V3(r[0], r[1], r[2])), false, 'centripetal'), n = (rings.length - 1) * sub, pos = [], idx = [], X = new V3(1, 0, 0), size = (t, k) => { const f = t * (rings.length - 1), i = Math.min(rings.length - 2, Math.floor(f)), u = f - i, s = u * u * (3 - 2 * u); return rings[i][k] + (rings[i + 1][k] - rings[i][k]) * s; };
  const P = new V3(), T = new V3(), A = new V3(), B = new V3();
  for (let i = 0; i <= n; i++) { const t = i / n; c.getPoint(t, P); c.getTangent(t, T); A.copy(X).addScaledVector(T, -X.dot(T)).normalize(); B.crossVectors(T, A); const w = size(t, 3), d = size(t, 4); for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2, x = Math.cos(a) * w, y = Math.sin(a) * d; pos.push(P.x + A.x * x + B.x * y, P.y + A.y * x + B.y * y, P.z + A.z * x + B.z * y); } }
  for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg); }
  for (const [e, f] of [[0, 1], [n, 0]]) { const o = pos.length / 3; c.getPoint(e / n, P); pos.push(P.x, P.y, P.z); for (let k = 0; k < seg; k++) { const a = e * seg + k, b = e * seg + (k + 1) % seg; f ? idx.push(o, b, a) : idx.push(o, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return put(j, g, mat);
}
export function lump(j, x, y, z, rx, ry, rz, mat) { const g = new THREE.SphereGeometry(1, 18, 12); g.scale(rx, ry, rz); g.translate(x, y, z); g.deleteAttribute('uv'); return put(j, g, mat); }
// a horn or claw from a to b that curves toward bend
export function horn(j, a, b, r, mat, bend = [0, 0, 0]) { const m = a.map((v, i) => (v + b[i]) / 2 + bend[i]); return loft(j, [[...a, r, r], [...m, r * 0.62, r * 0.62], [...b, 0.02, 0.02]], mat, 8, 3); }
// glowing line painted on the skin. pts are [across, up, width]. dir 'front' looks from the front, 1 or -1 looks from that side.
const ray = new THREE.Raycaster();
export function vein(j, skins, pts, dir, mat, sub = 6) {
  const out = [], idx = [], hit = (a, y) => { if (dir === 'front') ray.set(new V3(a, y, 40), new V3(0, 0, -1)); else ray.set(new V3(dir * 30, y, a), new V3(-dir, 0, 0)); const h = ray.intersectObjects(skins, false)[0]; return h && h.point; };
  const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], p[2]))), n = (pts.length - 1) * sub, P = new V3(), T = new V3(); let last = null;
  for (let i = 0; i <= n; i++) { c.getPoint(i / n, P); c.getTangent(i / n, T); const l = Math.hypot(T.x, T.y) || 1, nx = -T.y / l * P.z, ny = T.x / l * P.z, q = [-1, 0, 1].map(s => hit(P.x + nx * s, P.y + ny * s)); if (q.some(v => !v)) { last = null; continue; }
    const o = out.length / 3; q.forEach((v, k) => { const up = k === 1 ? 0.13 : 0.05; dir === 'front' ? out.push(v.x, v.y, v.z + up) : out.push(v.x + dir * up, v.y, v.z); }); if (last !== null) for (const k of [0, 1]) idx.push(last + k, last + k + 1, o + k, last + k + 1, o + k + 1, o + k); last = o; }
  if (!idx.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g.setIndex(idx); g.computeVertexNormals(); return put(j, g, mat);
}
