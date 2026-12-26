// Three more Tripods, built from Patrick's pictures in reference/tripods/pictures: 3 = Sovereign Commander, 4 = Harvester, 5 = Strider.
// Smooth armor only: no ribs and no hanging tendrils (Patrick: "that looks creepy").
import * as THREE from 'three';
import { loft, horn } from './beastkit.js';
import { weld } from './mechkit.js';
const PI = Math.PI, AMBER = 0xffa52e;
// one curved armor plate over a round body. z is its front edge, W and Ht its half width and height, turn how far it wraps around
function plate(j, z, W, Ht, len, y, m, turn = 3.3, flare = 1.4) {
  const n = 22, pos = [], idx = [], rows = [[0, 0.9, 0], [0.3, 1.02, 0], [1, 1.1, 0], [1, 1.02, 1], [0.3, 0.95, 1]], pw = q => Math.sign(q) * Math.pow(Math.abs(q), 0.8);
  rows.forEach(([v, k]) => { for (let x = 0; x <= n; x++) { const a = (x / n - 0.5) * turn, s = Math.sin(a), c = Math.cos(a); pos.push(pw(s) * W * k, y + pw(c) * Ht * k, z - v * len - (v > 0.9 ? Math.abs(s) * flare : 0)); } });
  for (let r = 0; r < rows.length - 1; r++) for (let x = 0; x < n; x++) { const a = r * (n + 1) + x, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); j.add(new THREE.Mesh(g.toNonIndexed(), m));
}

export function commander(body, mt, { add, group, box, cyl, ring, ball, glowM }) { // a tower that walks: three tall crests and a turning ring of lights
  const { black, edge, dark, steel } = mt, lamp = glowM(AMBER, 3), core = glowM(0xff8a2a, 3), hull = group(body), halo = group(body), jaws = [], pylons = [], nodes = [];
  // the middle: wide shoulders, narrow at the bottom
  loft(hull, [[0, -15, 0, 0.3, 0.3], [0, -11, 0, 2, 1.8], [0, -5, 0, 4.2, 3.8], [0, 1, 0, 6.2, 5], [0, 8, -0.5, 6, 4.8], [0, 15, -1.2, 3.8, 3.2], [0, 21, -1.8, 2, 1.8]], dark, 24, 5);
  // the hips the legs grow from
  add(hull, cyl(7.4, 5, 3.4, 6), black, [0, -2, 0], [0, PI / 6, 0]); add(hull, cyl(7.9, 7.4, 0.8, 6), edge, [0, 0.1, 0], [0, PI / 6, 0]); add(hull, cyl(4.8, 2.8, 4, 6), black, [0, -7.4, 0], [0, PI / 6, 0]);
  // three crests: two tall ones and a shorter one between and behind them
  const crest = (x, z, top, w, lean) => { loft(hull, [[x * 0.9, 3, z, w * 1.15, w * 1.7], [x, 12, z - 0.6, w * 1.1, w * 1.7], [x * 1.05, 22, z - 1.4, w * 0.8, w * 1.3], [x * 1.1 + lean * 0.4, top - 8, z - 2, w * 0.5, w * 0.85], [x * 1.1 + lean, top, z - 1.2, 0.08, 0.1]], black, 7, 5); loft(hull, [[x * 0.95, 6, z + w * 1.75, 0.3, 0.3], [x, 14, z + w * 1.35 - 0.6, 0.34, 0.34], [x * 1.05, 23, z + w - 1.3, 0.24, 0.24], [x * 1.1 + lean * 0.7, top - 5, z - 1.4, 0.08, 0.08]], edge, 6, 4); };
  crest(-3.5, 0, 42, 2.1, -0.6); crest(3.5, 0, 42, 2.1, 0.6); crest(0, -3.4, 36, 1.9, 0);
  for (const s of [-1, 1]) { horn(hull, [s * 5, 9, 0], [s * 9.4, 17, -2.4], 1.1, black, [s * 1.4, -1.6, 0]); horn(hull, [s * 5.4, 4, 1], [s * 11, 7.6, 0], 1.3, black, [0.6 * s, -1.4, 0]); add(hull, ball(0.95), lamp, [s * 5.2, 2.6, 4.3]); add(hull, ring(1.1, 0.3, 14), edge, [s * 5.2, 2.6, 4.4]); add(hull, box(3.2, 0.7, 2), black, [s * 5.2, 4, 4.5], [0.3, 0, s * 0.22]); }
  // the weak point: the core, behind two front plates that open sideways
  add(hull, ball(2.5, 20, 14), core, [0, 6.6, 3.2]); add(hull, ring(2.9, 0.42, 20), steel, [0, 6.6, 4]);
  for (const s of [-1, 1]) { const q = group(body); q.position.set(s * 4.6, 7, 3.2); q.s = s; loft(q, [[-s * 4.3, -8.5, 0.2, 0.25, 0.3], [-s * 3.2, -4.4, 1.9, 1.7, 0.7], [-s * 2.5, 0.6, 2.7, 2.3, 0.8], [-s * 2.6, 6, 1.7, 1.8, 0.7], [-s * 3.4, 12.5, -0.6, 0.3, 0.3]], black, 10, 5); loft(q, [[-s * 4.35, -8, 0.4, 0.16, 0.16], [-s * 4.3, 0.6, 3.4, 0.26, 0.26], [-s * 4.3, 11.6, 0, 0.12, 0.12]], edge, 6, 6); weld(q); jaws.push(q); }
  // three fins on the back; the shield beams start at their tips
  for (const x of [-3, 0, 3]) { horn(hull, [x, 9, -4], [x * 1.9, 13.5, -12], 1, black, [0, 1.5, 0]); const p = add(hull, ball(0.55), lamp, [x * 1.9, 13.5, -11.8]); pylons.push(new THREE.Vector3(x * 1.9, 13.5, -11.8)); p.name = 'pylon'; }
  // the heat ray under the body
  add(hull, cyl(1.9, 1.5, 2, 10), steel, [0, -12.6, 0]); for (let i = 0; i < 3; i++) { const a = i * 2.094; horn(hull, [Math.sin(a) * 1.5, -13, Math.cos(a) * 1.5], [Math.sin(a) * 0.9, -17.4, Math.cos(a) * 0.9], 0.5, edge, [Math.sin(a) * 1.1, 0, Math.cos(a) * 1.1]); } add(hull, ball(1.1), lamp, [0, -15.4, 0]);
  // the crown ring: seven big lamps on it, seven small ones between, four arms
  halo.position.set(0, 15, -1); add(halo, ring(20, 0.42, 84), black, [0, 0.45, 0], [PI / 2, 0, 0]); add(halo, ring(20, 0.34, 84), edge, [0, -0.45, 0], [PI / 2, 0, 0]); add(halo, ring(20.35, 0.13, 84), lamp, [0, 0, 0], [PI / 2, 0, 0]); add(halo, ring(5.6, 0.6, 40), edge, [0, -0.2, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < 14; i++) { const a = i * PI / 7, s = Math.sin(a), c = Math.cos(a), big = i % 2 === 0, k = big ? 1 : 0.62; for (const u of [-1, 1]) add(halo, new THREE.ConeGeometry(0.95 * k, 3.6 * k, 5), black, [s * 20, u * 2.1 * k, c * 20], [u < 0 ? PI : 0, 0, 0]); add(halo, box(2.5 * k, 2.2 * k, 2.2 * k), black, [s * 20, 0, c * 20], [0, a, 0]); add(halo, ball(0.92 * k, 14, 10), lamp, [s * (20 + 0.95 * k), 0, c * (20 + 0.95 * k)]); }
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, s = Math.sin(a), c = Math.cos(a); loft(halo, [[s * 5.4, -0.2, c * 5.4, 0.7, 0.7], [s * 12, 1.4, c * 12, 0.36, 0.36], [s * 19.6, 0, c * 19.6, 0.6, 0.6]], black, 7, 5); loft(halo, [[s * 6, 0.7, c * 6, 0.12, 0.12], [s * 12, 1.95, c * 12, 0.12, 0.12], [s * 19, 0.9, c * 19, 0.12, 0.12]], lamp, 5, 5); }
  weld(hull); weld(halo);
  return { H: 48, R: 27, hip: 6, knee: [21, 1], eye: new THREE.Vector3(0, -17.4, 0), core: new THREE.Vector3(0, 6.6, 5.6), color: [1.2, 0.75, 0.28], halo, jaws, pylons, nodes, open: 0, lamp,
    live(T, g) { halo.rotation.y = T * 0.35; halo.position.y = 15 + Math.sin(T * 0.8) * 0.5; lamp.emissiveIntensity = 2.6 + Math.sin(T * 2.4) * 0.5 + g * 3; core.emissiveIntensity = 2.6 + Math.sin(T * 5) * 0.9; jaws.forEach(q => { q.rotation.y = q.s * this.open * 1.45; }); } };
}

export function harvester(body, mt, { add, group, box, cyl, ring, ball, glowM }) { // the scrap collector: a big glass tank that fills up, under a curved shell
  const { black, edge, dark, steel, glass } = mt, lamp = glowM(AMBER, 2.6), hull = group(body), arms = [], tank = group(body);
  const fluid = new THREE.MeshStandardMaterial({ color: 0x3a2600, emissive: 0xd89a1c, emissiveIntensity: 1.5, roughness: 0.3 }), level = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); fluid.userData.level = level;
  // the tank at the back, held by three smooth bands
  tank.position.set(0, 0.6, -6.6); const inside = new THREE.Mesh(ball(1, 26, 18), fluid); inside.scale.set(6.1, 5.4, 7.4); tank.add(inside); const wall = new THREE.Mesh(ball(1, 30, 20).scale(6.6, 6, 8), glass); wall.renderOrder = 3; tank.add(wall);
  const scrap = [0, 1, 2, 3, 4, 5].map(i => { const q = new THREE.Mesh(i % 2 ? box(1.3, 0.5, 1) : cyl(0.5, 0.5, 1.3, 8), steel); q.a = i * 1.05; tank.add(q); return q; });
  for (const z of [-3.6, 0, 3.6]) { const r = Math.sqrt(1 - (z / 8) ** 2); add(hull, new THREE.TorusGeometry(1, 0.05, 8, 40).scale(6.75 * r, 6.15 * r, 6), edge, [0, 0.6, z - 6.6]); }
  // the front half and the head
  loft(hull, [[0, -1, 14, 0.9, 0.7], [0, -0.4, 11, 3.2, 2.2], [0, 0.6, 6, 5, 3.8], [0, 0.8, 1, 5.4, 4.6], [0, 0.6, -1.5, 5, 4.6]], dark, 24, 5);
  for (const [z, w, h, y] of [[13.4, 3.4, 2.4, -0.2], [10, 5, 3.9, 0.4], [6, 6.3, 5.4, 0.9], [2, 7, 6.4, 1.2], [-2.2, 7.3, 6.9, 1.3], [-6.4, 7, 6.6, 1.2], [-10.4, 5.8, 5.4, 0.9]]) plate(hull, z, w, h, 5, y, black, 2.35, 1.6);
  for (let i = 0; i < 5; i++) horn(hull, [0, 6 + Math.sin(i * 0.8) * 1.6, 6 - i * 4], [0, 9.8 + Math.sin(i * 0.8) * 1.5, 2 - i * 4], 0.75, black, [0, 0.4, 0.8]);
  for (const s of [-1, 1]) { [[1.2, -0.9, 13.6, 0.85], [2.8, -0.5, 11.9, 0.6], [2.2, -1.7, 12.4, 0.45]].forEach(([x, y, z, r]) => { add(hull, ball(r), lamp, [s * x, y, z]); add(hull, ring(r * 1.08, 0.16, 14), edge, [s * x, y, z + 0.1]); }); horn(hull, [s * 2.2, 1.4, 12.4], [s * 3.4, 4.6, 6], 0.5, edge, [0, 0.9, 0]); }
  // two strong arms with three-finger claws, made of solid steel
  for (const s of [-1, 1]) { const a = group(body); a.position.set(s * 3.6, -2, 9.5); a.s = s; add(a, ball(1.5), edge); loft(a, [[0, 0, 0, 1, 1], [s * 1, -1.5, 4, 0.8, 0.8], [s * 1.2, -2, 7, 1, 1]], black, 12, 4); add(a, ball(1.25), edge, [s * 1.2, -2, 7]); const f = group(a); f.position.set(s * 1.2, -2, 7); loft(f, [[0, 0, 0, 0.9, 0.9], [0, -7, 1.6, 0.65, 0.65], [0, -13, 1.2, 0.85, 0.85]], steel, 12, 4); add(f, cyl(1.4, 1, 1.6, 10), edge, [0, -13.4, 1.2]); add(f, ring(1.1, 0.18, 14), lamp, [0, -12.4, 1.2], [PI / 2, 0, 0]); for (let i = 0; i < 3; i++) { const q = i * 2.094; horn(f, [Math.sin(q) * 0.9, -13.8, 1.2 + Math.cos(q) * 0.9], [Math.sin(q) * 0.5, -17.6, 1.2 + Math.cos(q) * 0.5], 0.48, black, [Math.sin(q) * 1.2, 0, Math.cos(q) * 1.2]); } weld(f); weld(a); a.fore = f; arms.push(a); }
  weld(hull);
  return { H: 25, R: 17, hip: 5.6, knee: [10, 7], eye: new THREE.Vector3(0, -1.6, 14), tank: new THREE.Vector3(0, 0.6, -6.6), color: [1.2, 0.8, 0.3], arms, fill: 0.6, fluid,
    live(T, g) { // the tank fills from the bottom: the bright fluid is a squashed ball that grows
      const f = Math.max(0.06, this.fill); inside.scale.y = 5.4 * f; inside.position.y = -5.4 * (1 - f); const w = Math.min(1, 0.45 + f * 0.62); inside.scale.x = 6.1 * w; inside.scale.z = 7.4 * w; fluid.emissiveIntensity = 1.3 + Math.sin(T * 2.2) * 0.25 + g * 2;
      scrap.forEach((q, i) => { const r = 3.2 * w; q.position.set(Math.sin(T * 0.3 + q.a) * r, -5 + 10 * f * 0.9 * (0.55 + 0.4 * Math.sin(T * 0.5 + i * 2)), Math.cos(T * 0.3 + q.a) * r * 1.25); q.rotation.set(T * 0.4 + i, T * 0.3, i); });
      arms.forEach((a, i) => { const u = Math.sin(T * 1.5 + i * PI); a.rotation.set(-0.12 + u * 0.16, a.s * 0.12, 0); a.fore.rotation.x = -0.15 - u * 0.3; }); } };
}

export function strider(body, mt, { add, group, box, cyl, ring, ball, glowM }) { // tall soldier: a smooth beetle shell with lamps under it
  const { black, edge, dark, steel } = mt, lamp = glowM(AMBER, 3), tankM = glowM(0xff9a22, 1.5), hull = group(body);
  loft(hull, [[0, 0.4, 13.5, 0.8, 0.6], [0, 1, 11, 2.8, 1.9], [0, 1.6, 6, 4.4, 2.8], [0, 1.8, 0, 5.2, 3], [0, 2, -6, 4.2, 2.4], [0, 2.6, -12, 1, 0.7]], dark, 22, 5);
  // the shell: a head plate and a long back plate that ends in a point
  loft(hull, [[0, 1.2, 15, 0.5, 0.4], [0, 2.4, 12.4, 3.4, 1.5], [0, 3.6, 8, 5, 2], [0, 4.4, 3.6, 4.6, 1.6]], black, 24, 6);
  loft(hull, [[0, 4.4, 7, 3.6, 1.2], [0, 5.4, 3, 7, 2.2], [0, 5.4, -2.5, 8, 2.4], [0, 4.8, -8.5, 5.8, 1.8], [0, 3.6, -14.5, 2.2, 0.8], [0, 2.8, -18, 0.1, 0.1]], black, 26, 6);
  for (const s of [-1, 1]) { loft(hull, [[s * 1, 2.4, 14, 0.3, 0.3], [s * 4.6, 2.6, 9.4, 0.42, 0.42], [s * 5.2, 3.4, 4.6, 0.3, 0.3]], edge, 7, 6); loft(hull, [[s * 6, 4, 4, 0.4, 0.4], [s * 8.1, 4.4, -2.5, 0.5, 0.5], [s * 5.8, 3.8, -9, 0.42, 0.42], [s * 1.5, 2.8, -16, 0.2, 0.2]], edge, 7, 6); horn(hull, [s * 3, 6.4, -2], [s * 4.6, 10.6, -8], 0.8, black, [0, 1.6, 0.6]); for (let i = 0; i < 3; i++) add(hull, ball(1.5 - i * 0.2, 16, 12), tankM, [s * 4.2, 1.6, -3.4 - i * 2.6]); }
  horn(hull, [0, 7, 1], [0, 11.6, -4.6], 0.9, black, [0, 1.6, 0.8]);
  for (const [x, y, z, r] of [[-2.2, 0.2, 13, 1.1], [2.2, 0.2, 13, 1.1], [0, -0.9, 12.4, 0.8]]) { add(hull, cyl(r * 1.15, r * 0.9, 1.7, 14), edge, [x, y, z - 0.6], [PI / 2, 0, 0]); add(hull, ball(r * 0.92, 14, 10), lamp, [x, y, z + 0.35]); }
  // neck and hips
  add(hull, cyl(2.8, 3.4, 3.4, 12), dark, [0, -1.6, 1]); add(hull, cyl(4.4, 3.2, 3.2, 10), black, [0, -3.6, 0]); add(hull, ring(4.4, 0.35, 28), edge, [0, -2, 0], [PI / 2, 0, 0]); add(hull, ball(1.7, 16, 12), lamp, [0, -5.4, 0.6]);
  weld(hull);
  return { H: 40, R: 16, hip: 4, knee: [11, -6], eye: new THREE.Vector3(0, -5.8, 1), color: [1.2, 0.8, 0.35], live(T, g) { lamp.emissiveIntensity = 2.6 + Math.sin(T * 2) * 0.3 + g * 3.5; tankM.emissiveIntensity = 1.3 + Math.sin(T * 3) * 0.3 + g; hull.rotation.x = 0.06 + Math.sin(T * 0.7) * 0.03; } };
}
