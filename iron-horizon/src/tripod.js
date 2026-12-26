// The Tripods, built from the two design files in reference/tripods: a lopsided shell of ribs, three backward knees higher than the body,
// tendons, hanging hooks, and nerve sacs that only light up while the Tripod hunts. No eyes and no cockpit: it senses you with a cluster of pearls.
import * as THREE from 'three';
import { loft, lump, horn } from './beastkit.js';
import { weld } from './mechkit.js';
import { addDetail } from './detail.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const own = (color, o, grain) => { const m = new THREE.MeshStandardMaterial({ color, metalness: 0, ...o }); m.userData.own = true; if (grain) addDetail(m, ...grain, true, 190); return m; };
let M = null;
const mats = () => M ||= { chitin: own(0x4b3f35, { roughness: 0.45, metalness: 0.2 }, [0.42, 0.16, 0.5]), bone: own(0x8f7e5f, { roughness: 0.7 }, [0.5, 0.14, 0.45]), flesh: own(0x4d2622, { roughness: 0.35 }, [0.6, 0.12, 0]), tendon: own(0x7d4038, { roughness: 0.3 }), pearl: own(0xdde6e4, { roughness: 0.12, metalness: 0.35 }), tube: own(0x7fa79a, { roughness: 0.1, transparent: true, opacity: 0.6 }) };
// a long bone, one unit tall, knobbly at both ends
const boneG = (() => { const g = new THREE.LatheGeometry([[0, -0.5], [0.75, -0.5], [1.15, -0.485], [1.2, -0.46], [0.8, -0.42], [0.6, -0.3], [0.52, 0], [0.62, 0.25], [0.9, 0.41], [1.35, 0.455], [1.4, 0.48], [0.9, 0.5], [0, 0.5]].map(p => new THREE.Vector2(...p)), 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.16 * Math.sin(a * 3) + 0.06 * Math.sin(a * 7 + p.getY(i) * 20); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; })();
const cordG = new THREE.CylinderGeometry(1, 1, 1, 7), talonG = new THREE.CylinderGeometry(1, 0.04, 1, 7).translate(0, -0.5, 0), sacG = new THREE.SphereGeometry(1, 14, 10), spurG = new THREE.ConeGeometry(0.5, 3.4, 6).translate(0, 1.7, 0);
const put = (m, a, b, r) => { const d = b.clone().sub(a), l = d.length() || 1; m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); };

export function makeTripod(o, kind) {
  const { chitin, bone, flesh, tendon, pearl, tube } = mats(), sac = new THREE.MeshStandardMaterial({ color: 0x12332c, emissive: 0x35ffc0, emissiveIntensity: 0.15, roughness: 0.3 }), body = new THREE.Group(); body.w = [0, 0, 0]; o.add(body);
  let sd = 7 + kind * 40; const r = k => ((sd = (sd * 16807) % 2147483647) / 2147483647 - 0.5) * 2 * k;
  const shell = new THREE.Group(), hang = new THREE.Group(); shell.w = hang.w = [0, 0, 0]; body.add(shell, hang);
  // the spine arches over the top and leans to one side
  const lean = kind ? 2.2 : -1.3, spine = u => { const a = u * Math.PI; return [Math.sin(a) * lean + Math.sin(u * 7) * 0.4, Math.sin(a) * (kind ? 7.6 : 6) - 0.4 + (1 - u) * 0.8, 9 - u * 19]; };
  lump(shell, lean * 0.3, 0.6, -0.6, 3.9, 3, 7, flesh); lump(shell, lean * 0.6, 2.4, -1.5, 3, 2.6, 4.6, flesh);
  for (let i = 0; i <= 14; i++) { const p = spine(i / 14), k = 0.65 + Math.sin(i / 14 * Math.PI) * 0.5; lump(shell, ...p, k * 1.05, k * 0.8, k * 0.62, bone); horn(shell, p, [p[0] + lean * 0.12, p[1] + k * (kind ? 3 : 2), p[2] - k * 1.3], k * 0.5, bone); if (i) loft(shell, [[...spine((i - 1) / 14), 0.5, 0.5], [...p, 0.5, 0.5]], bone, 8, 2); }
  // ribs: longer on one side than the other, and a few are snapped off
  for (let i = 1; i < 13; i++) for (const s of [-1, 1]) { const u = i / 14, p = spine(u), big = Math.sin(u * Math.PI), long = s === Math.sign(lean) ? 1 : 0.8, cut = (i * 5 + (s > 0 ? 2 : 0) + kind) % 11 === 0, W = (3 + big * 4) * long, L = 0.42 + big * 0.2, pts = [[...p, L, L], [p[0] + s * W * 0.75, p[1] - 0.6 - big, p[2] + 0.2, L, L * 1.4], [p[0] * 0.6 + s * W, p[1] - 3 - big * 2, p[2] + 0.7 + r(0.3), L * 0.95, L * 1.3]]; if (!cut) pts.push([s * W * 0.72, -2.6 - big * 0.8, p[2] + 1.3, L * 0.7, L * 0.8], [s * W * 0.25, -3.6 - big * 0.7 + r(0.4), p[2] + 1.7, 0.08, 0.08]); else pts.push([p[0] * 0.5 + s * W * 1.02, p[1] - 4.2 - big * 2, p[2] + 0.8, 0.12, 0.12]); loft(shell, pts, bone, 9, 4); }
  // overlapping plates, like the back of a crab. The first design is bare on one side; the second is hunched under a full shell.
  const plate = (u, a0, a1, rad, len, tilt) => { const n = 26, m = 9, pos = [], idx = [], c = spine(u); for (let y = 0; y <= m; y++) for (let x = 0; x <= n; x++) { const v = y / m, a = a0 + (a1 - a0) * x / n, q = rad * (0.82 + 0.26 * v) + Math.sin(a * 9 + u * 30) * 0.13 + (v > 0.85 ? Math.sin(a * 13 + u * 9) * 0.3 : 0), edge = v > 0.8 ? Math.abs(Math.sin(a * 7 + u * 20)) * 0.7 : 0; pos.push(c[0] * 0.75 + Math.sin(a) * q, c[1] - rad * 0.78 + Math.cos(a) * q * 0.92 + tilt * v, c[2] + 1.4 - v * len - edge); } const w = n + 1; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const a = y * w + x; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const q = new THREE.Mesh(g, chitin); shell.add(q); };
  chitin.side = THREE.DoubleSide; for (let i = 0; i < 6; i++) { const u = 0.12 + i * 0.135, big = Math.sin(u * Math.PI); if (kind) plate(u, -1.75 + r(0.2), 1.5 + r(0.2), 3.7 + big * 4.9, 5, 0.3); else plate(u, -1.9 + r(0.15), 0.25 + r(0.2), 3.4 + big * 4.3, 4.6, 0.3); }
  for (let i = 0; i < 9; i++) { const u = 0.15 + i * 0.08, p = spine(u), s = kind ? 1 : -1; horn(shell, [p[0] + s * (2.4 + r(0.6)), p[1] - 0.4, p[2]], [p[0] + s * (4.2 + r(1)), p[1] + 1.4 + r(0.6), p[2] - 1.6], 0.4, chitin); }
  // forward arch with the sensing cluster hung under it, off center
  for (const [x, y, z, k] of [[0.6, -3.4, 5.6, 1], [-0.5, -2.8, 6.1, 0.7], [1.7, -2.9, 5.7, 0.62], [0.4, -2.4, 6.6, 0.55], [1.3, -4, 5, 0.6], [-0.6, -3.8, 5, 0.52], [2.2, -3.6, 4.7, 0.45], [-1.4, -3.1, 5.2, 0.42], [0.2, -4.4, 4.7, 0.42], [1.2, -2.2, 6.4, 0.36], [-1.1, -2.3, 6.2, 0.33]]) lump(shell, x, y, z, k, k, k, pearl);
  lump(shell, 0.4, -2.3, 4.6, 2.3, 1.5, 1.8, flesh); for (let i = 0; i < 5; i++) loft(shell, [[-2 + i * 1.1, -0.4, 6.3, 0.42, 0.42], [-2.2 + i * 1.2, -0.7, 7.6, 0.55, 0.55], [-2.2 + i * 1.2, -0.7, 7.62, 0.3, 0.3], [-2 + i * 1.1, -0.5, 6.8, 0.25, 0.25]], chitin, 10, 3);
  // hanging things: thin roots, bone hooks, wet tubes
  for (let i = 0; i < 16; i++) { const x = r(3), z = r(5.5) - 0.6, L = 4 + Math.abs(r(9)); loft(hang, [[x, -2.4, z, 0.2, 0.2], [x + r(0.9), -2.4 - L * 0.4, z + r(0.9), 0.15, 0.15], [x + r(1.4), -2.4 - L * 0.8, z + r(1.2), 0.1, 0.1], [x + r(1.8), -2.4 - L, z + r(1.6), 0.02, 0.02]], i % 3 ? tendon : flesh, 6, 4); }
  for (let i = 0; i < 4 + kind * 2; i++) { const x = r(2.6), z = r(4) - 0.5, y = -7.5 - Math.abs(r(5)); loft(hang, [[x, -2.4, z, 0.16, 0.16], [x + r(0.5), y, z + r(0.4), 0.14, 0.14]], tendon, 6, 3); loft(hang, [[x, y + 0.4, z, 0.36, 0.36], [x, y - 1.2, z + 0.1, 0.3, 0.3], [x, y - 2.3, z + 0.9, 0.24, 0.24], [x, y - 2.1, z + 1.9, 0.14, 0.14], [x, y - 1.2, z + 2.2, 0.02, 0.02]], bone, 8, 4); }
  for (let i = 0; i < 5; i++) { const x = -1.6 + i * 0.8; loft(hang, [[x, -2.2, 4.4, 0.2, 0.2], [x * 1.4, -5 - (i % 3), 4.2, 0.2, 0.2], [x * 1.2, -3, 1.5, 0.2, 0.2]], tube, 8, 6); }
  const sacs = new THREE.Group(); body.add(sacs); for (const [x, y, z, k] of [[-1.9, -2.9, 1.4, 1], [1.7, -3, -0.6, 1.2], [-0.8, -3.1, -3, 0.9], [2.1, -2.4, -3.8, 0.7]]) { const q = new THREE.Mesh(sacG, sac); q.position.set(x, y, z); q.scale.set(k, k * 1.2, k); sacs.add(q); }
  weld(shell); weld(hang); body.traverse(q => { if (q.isMesh) q.castShadow = q.material !== tube; });
  // legs
  const mk = (g, m) => { const q = new THREE.Mesh(g, m); q.castShadow = true; o.add(q); return q; }, legs = [0, 1, 2].map(() => ({ up: mk(boneG, bone), low: mk(boneG, bone), cap: mk(sacG, chitin), hip: mk(sacG, chitin), spur: mk(spurG, bone), talon: mk(talonG, chitin), sac: mk(sacG, sac), cords: [0, 1, 2, 3].map(i => mk(cordG, i === 3 ? tube : tendon)) }));
  return { body,
    live(T, glow) { sac.emissiveIntensity = 0.12 + glow * (2.6 + Math.sin(T * 9) * 0.7); hang.rotation.set(Math.sin(T * 1.3) * 0.07, 0, Math.sin(T * 0.9 + kind) * 0.08); for (const q of sacs.children) q.scale.y = q.scale.x * (1.2 + glow * 0.18 * Math.sin(T * 6 + q.position.x)); },
    // hip, then a knee high above the body, then a long shin down to a spear
    leg(j, w, L, H) {
      const k = w.k, a = L.a + w.yaw, out = V(Math.sin(a), 0, Math.cos(a)), side = V(out.z, 0, -out.x), hip = V(w.p.x, H - 0.2 * k, w.p.z).addScaledVector(out, 4.4 * k), foot = L.foot.clone(), g = legs[j];
      const knee = hip.clone().lerp(foot, 0.42).setY(H + (j === 2 ? 13 : 15) * k + L.foot.y * 0.45).addScaledVector(out, 5 * k), ankle = foot.clone().lerp(knee, 0.12), dir = foot.clone().sub(knee).normalize();
      put(g.up, hip, knee, 1.05 * k); put(g.low, ankle, knee, 0.95 * k); g.cap.position.copy(knee); g.cap.scale.set(1.7 * k, 1.5 * k, 1.7 * k); g.hip.position.copy(hip); g.hip.scale.setScalar(1.9 * k);
      g.spur.position.copy(knee); g.spur.scale.setScalar(k * 1.2); g.spur.quaternion.setFromUnitVectors(UP, V(0, 1, 0).addScaledVector(out, 0.55).normalize());
      const len = foot.distanceTo(ankle) + 1.2 * k; g.talon.position.copy(ankle).addScaledVector(dir, -0.4 * k); g.talon.scale.set(1.15 * k, len, 1.15 * k); g.talon.quaternion.setFromUnitVectors(V(0, -1, 0), dir);
      g.sac.position.copy(knee).addScaledVector(out, -1.5 * k).addScaledVector(UP, -1.7 * k); g.sac.scale.set(1.05 * k, 1.5 * k, 1.05 * k);
      const shin = knee.clone().lerp(foot, 0.16), low = knee.clone().lerp(foot, 0.8), at = (p, s, i) => p.clone().addScaledVector(side, s * k).addScaledVector(out, -i * k);
      put(g.cords[0], at(hip, 1.3, 0), at(shin, 0.6, 0.6), 0.2 * k); put(g.cords[1], at(hip, -1.3, 0), at(shin, -0.6, 0.6), 0.2 * k); put(g.cords[2], at(knee, 0, 1.6), at(low, 0, 0.5), 0.17 * k); put(g.cords[3], at(hip, 0, -1.2), at(knee, 0.9, 1), 0.28 * k);
    } };
}
