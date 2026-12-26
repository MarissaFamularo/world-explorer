// The three Tripods, built from the design files in reference/tripods: 0 = Scout Pod, 1 = Ironclad, 2 = Leviathan.
// All have three legs with backward knees higher than the body. None of them has eyes or a cockpit.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { loft, lump, horn } from './beastkit.js';
import { weld } from './mechkit.js';
import { addDetail } from './detail.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DOWN = V(0, -1, 0), PI = Math.PI;
const own = (color, o, grain) => { const m = new THREE.MeshStandardMaterial({ color, ...o }); m.userData.own = true; if (grain) addDetail(m, ...grain, true, 190); return m; };
let M = null;
const mats = () => M ||= {
  armor: own(0x4a5464, { roughness: 0.34, metalness: 0.6 }, [0.5, 0.05, 0.25]), edge: own(0x6f7a86, { roughness: 0.35, metalness: 0.75 }), dark: own(0x15181d, { roughness: 0.6, metalness: 0.4 }), steel: own(0xa3abb0, { roughness: 0.25, metalness: 0.85 }),
  shell: own(0x2b3542, { roughness: 0.6, metalness: 0.25 }, [0.8, 0.05, 0.2]), pale: own(0xb9bdb6, { roughness: 0.55, metalness: 0.1 }), dome: own(0xe8f1f5, { roughness: 0.1, metalness: 0.4 }),
  iron: own(0x4c5548, { roughness: 0.6, metalness: 0.5 }, [0.6, 0.06, 0.35]), bronze: own(0x9a6a35, { roughness: 0.38, metalness: 0.8 }, [0.7, 0.05, 0.3]), brass: own(0xc79a4b, { roughness: 0.3, metalness: 0.85 }) };
const glowM = (c, k) => new THREE.MeshStandardMaterial({ color: 0x080808, emissive: c, emissiveIntensity: k });
const place = (g, p = [0, 0, 0], r = [0, 0, 0]) => { g.rotateX(r[0]); g.rotateY(r[1]); g.rotateZ(r[2]); g.translate(...p); return g; };
const add = (j, g, m, p, r) => { const q = new THREE.Mesh(place(g, p, r), m); j.add(q); return q; };
const group = p => { const g = new THREE.Group(); g.w = [0, 0, 0]; p.add(g); return g; };
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, t, n = 24) => new THREE.TorusGeometry(r, t, 8, n), ball = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
const join = (...gs) => { const g = mergeGeometries(gs.map(q => { const n = q.index ? q.toNonIndexed() : q; n.deleteAttribute('uv'); return n; })); return g; };
const put = (m, a, b, r) => { const d = b.clone().sub(a), l = d.length() || 1; m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); };

// Leg pieces are one unit tall, so they can stretch between two joints.
const barG = cyl(1, 1, 1, 10), clawToe = a => { const g = join(place(box(1.1, 0.9, 3.4), [0, 0.5, 2.4], [0.12, 0, 0]), place(new THREE.ConeGeometry(0.62, 2.2, 5), [0, 0.45, 4.7], [PI / 2 + 0.35, 0, 0])); g.rotateY(a); return g; };
const LEG = [
  { up: join(cyl(0.62, 0.42, 1, 8), place(cyl(0.95, 0.8, 0.12, 8), [0, 0.4, 0])), low: join(cyl(0.6, 0.26, 1, 8), place(cyl(0.9, 0.7, 0.05, 8), [0, 0.44, 0])), foot: join(place(new THREE.ConeGeometry(0.34, 2.6, 7), [0, 0.9, 0], [PI, 0, 0])), body: 'shell', joint: 'pale', rod: 'pale', r: [0.8, 0.75, 1.05, 1.1], rods: 0.12 },
  { up: join(cyl(0.55, 0.55, 1, 14), place(cyl(1, 1, 0.42, 14), [0, -0.24, 0]), place(cyl(1.15, 1.15, 0.05, 14), [0, -0.03, 0]), place(cyl(1.15, 1.15, 0.05, 14), [0, -0.44, 0])), low: join(cyl(0.6, 0.6, 1, 14), place(cyl(1.05, 1.05, 0.5, 14), [0, 0.2, 0]), place(cyl(1.25, 1.25, 0.03, 14), [0, 0.44, 0]), place(cyl(1.25, 1.25, 0.03, 14), [0, -0.05, 0])), foot: join(place(cyl(1.5, 2.1, 1, 10), [0, 0.8, 0]), clawToe(0), clawToe(2.1), clawToe(-2.1)), body: 'iron', joint: 'bronze', rod: 'steel', r: [1.15, 1.05, 2, 2.3], rods: 0.3 },
  { up: join(cyl(1.25, 0.9, 0.86, 6), place(cyl(1.5, 1.3, 0.2, 6), [0, 0.28, 0]), place(cyl(1.35, 1.1, 0.16, 6), [0, -0.05, 0]), place(cyl(1.2, 1, 0.14, 6), [0, -0.33, 0])), low: join(cyl(1.15, 0.7, 0.98, 6), place(cyl(1.5, 1.15, 0.22, 6), [0, 0.33, 0]), place(cyl(1.25, 1, 0.16, 6), [0, 0.08, 0]), place(cyl(1.05, 0.95, 0.1, 6), [0, -0.38, 0])), foot: join(place(cyl(1.7, 2.5, 1.5, 6), [0, 1, 0]), clawToe(0), clawToe(2.1), clawToe(-2.1)), body: 'armor', joint: 'edge', rod: 'steel', r: [1.85, 1.75, 2.9, 3.3], rods: 0.42 }];

function scout(body, mt) { // small and quick: a swept-back pod with a turning sensor head and two whip antennas
  const { shell, pale, dome, dark } = mt, light = glowM(0x7fd0ff, 1.4), sac = glowM(0x59b8ff, 0.3), hull = group(body), turret = group(body), fins = [group(body), group(body)], flaps = [group(body), group(body)];
  loft(hull, [[0, 0, 6.2, 0.8, 0.7], [0, 0.4, 4.6, 2.5, 1.7], [0, 0.8, 1.4, 3.4, 2.3], [0, 0.8, -2.4, 2.7, 1.9], [0, 0.9, -6.4, 1.2, 0.9], [0, 1.4, -9.6, 0.15, 0.12]], shell, 22, 5);
  loft(hull, [[0, 2.2, 5.2, 0.9, 0.3], [0, 2.9, 2.6, 2.5, 0.5], [0, 3, 0.4, 2.4, 0.45]], shell, 16, 4); add(hull, box(3.6, 0.5, 1.2), dark, [0, 0.9, 5.6], [0.2, 0, 0]); add(hull, box(2.6, 0.22, 0.3), light, [0, 0.95, 6.25], [0.2, 0, 0]);
  for (const s of [-1, 1]) { for (const y of [0.2, 1.3]) loft(hull, [[s * 2.3, y, 4.4, 0.1, 0.1], [s * 3.5, y + 0.1, 1.2, 0.12, 0.12], [s * 2.7, y + 0.2, -3, 0.1, 0.1], [s * 1.2, y + 0.3, -6.6, 0.06, 0.06]], light, 6, 6); loft(hull, [[s * 1.4, -1, 3.6, 0.22, 0.22], [s * 1.9, -2, 0.4, 0.26, 0.26], [s * 1, -1, -4, 0.2, 0.2]], pale, 8, 4); }
  add(hull, cyl(0.55, 0.75, 2.6, 10), dark, [0, -1.9, 2.6], [PI / 2, 0, 0]); for (let i = 0; i < 3; i++) add(hull, cyl(0.16, 0.16, 1.6, 8), pale, [Math.cos(i * 2.1) * 0.32, -1.9 + Math.sin(i * 2.1) * 0.32, 4.2], [PI / 2, 0, 0]);
  turret.position.set(0, -0.6, 5.4); add(turret, cyl(1.5, 1.2, 0.7, 14), dark); for (let i = 0; i < 6; i++) add(turret, ball(i % 2 ? 0.5 : 0.68, 14, 10), dome, [Math.cos(i * PI / 3) * 1.05, -0.35, Math.sin(i * PI / 3) * 1.05]); add(turret, ball(0.62), dome, [0, -0.6, 0]);
  add(hull, ball(1.25, 18, 12).scale(1, 0.75, 1.7), sac, [0, 2.5, -2.4]); flaps.forEach((f, i) => { const s = i ? 1 : -1; f.position.set(s * 1.9, 2.1, -2.4); loft(f, [[0, 0, 2.6, 0.2, 0.15], [-s * 0.95, 1.15, 0.6, 1.15, 0.2], [-s * 0.85, 1.05, -1.8, 0.95, 0.18], [-s * 0.4, 0.5, -3.4, 0.1, 0.08]], shell, 10, 4); });
  fins.forEach((f, i) => { const s = i ? 1 : -1; f.position.set(s * 1.1, 2, -4); loft(f, [[0, 0, 0, 0.32, 0.32], [s * 0.8, 3.2, -3, 0.2, 0.2], [s * 1.8, 5, -7.5, 0.12, 0.12], [s * 2.4, 5.4, -12, 0.03, 0.03]], pale, 8, 5); });
  weld(hull); weld(turret); return { H: 17, R: 15, hip: 2.6, knee: [6.5, 9], eye: V(0, -0.4, 6.6), color: [0.5, 0.82, 1.1], live(T, g) { turret.rotation.y = T * (1.4 + g * 4); fins.forEach((f, i) => f.rotation.set(Math.sin(T * 2 + i) * 0.05 + g * Math.sin(T * 26 + i * 2) * 0.07, 0, 0)); flaps.forEach((f, i) => f.rotation.z = (i ? -1 : 1) * g * 0.9); sac.emissiveIntensity = 0.3 + g * 3; light.emissiveIntensity = 1.3 + g * 1.6; } };
}
function ironclad(body, mt) { // an old iron water tower that learned to walk
  const { iron, bronze, brass, steel, dark } = mt, amber = glowM(0xffa62e, 2.4), hot = glowM(0xff4318, 0.5), lens = glowM(0xffc060, 0.8), hull = group(body), arms = [], ray = group(body), e = PI / 8;
  const oct = (a, b, h, y, m) => add(hull, cyl(a, b, h, 8), m, [0, y, 0], [0, e, 0]), rivets = (R, y, n, m = brass) => { for (let i = 0; i < 8; i++) { const a0 = i * PI / 4 + e, a1 = a0 + PI / 4; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; add(hull, ball(0.2, 6, 4), m, [lerp(Math.sin(a0), Math.sin(a1), u) * R, y, lerp(Math.cos(a0), Math.cos(a1), u) * R]); } } }, lerp = (a, b, u) => a + (b - a) * u;
  oct(4.5, 3.4, 1.8, -5.2, iron); oct(8, 5.2, 2.6, -3.2, iron); oct(8.5, 8.5, 0.8, -1.7, bronze); oct(8, 8, 6, 1.6, iron); oct(8.6, 8.6, 0.9, 4.9, bronze); oct(6.6, 7.8, 1.6, 6, iron); oct(5.6, 5.6, 0.5, 7, bronze);
  rivets(8.55, -1.7, 5); rivets(8.65, 4.9, 5); rivets(8.05, 3.7, 6, steel); rivets(8.05, -0.8, 6, steel); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + e; add(hull, box(0.7, 6, 0.7), bronze, [Math.sin(a) * 7.95, 1.6, Math.cos(a) * 7.95], [0, a, 0]); add(hull, box(1.6, 1.5, 0.9), iron, [Math.sin(a) * 6.3, 7.4, Math.cos(a) * 6.3], [0, a, 0]); }
  add(hull, box(6.2, 1.9, 1), dark, [0, 2.1, 7.1]); add(hull, box(7, 0.7, 1.9), bronze, [0, 3.4, 7.7], [0.25, 0, 0]); add(hull, box(6.8, 0.5, 1.2), bronze, [0, 0.9, 7.6]); for (let i = 0; i < 4; i++) { add(hull, cyl(0.62, 0.62, 0.5, 14), amber, [-2.25 + i * 1.5, 2.1, 7.6], [PI / 2, 0, 0]); add(hull, ring(0.68, 0.12, 14), brass, [-2.25 + i * 1.5, 2.1, 7.75]); }
  for (const s of [-1, 1]) { const x = s * 5.8; for (const y of [0.4, 2.8]) add(hull, box(2.4, 1.3, 0.3), bronze, [x * 1.02, y, 5.75], [0, s * PI / 4, 0]); }
  // boiler pipes at the back; this is the weak point
  add(hull, box(5.6, 4.4, 2), dark, [0, 1.6, -7.9]); for (let i = 0; i < 5; i++) add(hull, box(4.8, 0.36, 0.5), hot, [0, 0 + i * 0.82, -8.95]); for (const x of [-3.6, 0, 3.6]) { const h = x ? 6 : 8; add(hull, cyl(0.85, 0.95, h, 14), bronze, [x, 6 + h / 4, -7.4]); add(hull, cyl(1.2, 1, 0.8, 14), brass, [x, 6 + h * 0.75, -7.4]); }
  // four whip arms round the collar, made of short metal links
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, g = group(body); g.position.set(Math.sin(a) * 6, -4, Math.cos(a) * 6); g.a = a; arms.push(g); const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(Math.sin(a) * 3, -2, Math.cos(a) * 3), V(Math.sin(a) * 3.6, -7, Math.cos(a) * 3.6), V(Math.sin(a) * 1.4, -11, Math.cos(a) * 1.4), V(Math.sin(a) * 3, -14, Math.cos(a) * 3)]); for (let k = 0; k < 20; k++) { const u = (k + 0.5) / 20, p = c.getPoint(u), t = c.getTangent(u), q = cyl(0.62 - u * 0.4, 0.5 - u * 0.36, 0.66, 9); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(DOWN, t)); q.translate(p.x, p.y, p.z); g.add(new THREE.Mesh(q, k % 2 ? brass : bronze)); } weld(g); }
  // the empty steel cage
  for (let i = 0; i < 4; i++) add(hull, ring([2.6, 3.3, 3.1, 2][i], 0.18, 22), steel, [0, -6.4 - i * 1.5, 0], [PI / 2, 0, 0]); for (let i = 0; i < 12; i++) { const a = i * PI / 6, s = Math.sin(a), c = Math.cos(a); loft(hull, [[s * 2.6, -6, c * 2.6, 0.12, 0.12], [s * 3.3, -7.9, c * 3.3, 0.12, 0.12], [s * 3.1, -9.4, c * 3.1, 0.12, 0.12], [s * 1.9, -11, c * 1.9, 0.12, 0.12]], steel, 6, 2); } add(hull, cyl(2, 1.7, 0.4, 14), iron, [0, -11.1, 0]);
  // heat ray on the right, smoke mortar on the left
  ray.position.set(9.4, 1.4, 1.5); add(ray, box(3, 3.6, 5), iron); add(ray, box(3.3, 0.5, 5.3), bronze, [0, 1.6, 0]); add(ray, box(3.3, 0.5, 5.3), bronze, [0, -1.6, 0]); add(ray, new THREE.LatheGeometry([[0, 0], [1, 0.12], [1.8, 0.5], [2.35, 1.15], [2.5, 1.15], [1.9, 0.3], [0, -0.3]].map(p => new THREE.Vector2(...p)), 24), brass, [0, 0, 2.6], [PI / 2, 0, 0]); add(ray, ball(0.7), lens, [0, 0, 3.4]);
  add(hull, cyl(1.7, 1.7, 5.4, 16), bronze, [-9.4, 1.8, 1], [0.9, 0, 0]); for (const k of [-2, 0, 2]) add(hull, cyl(1.9, 1.9, 0.5, 16), brass, [-9.4, 1.8 + k * Math.cos(0.9), 1 + k * Math.sin(0.9)], [0.9, 0, 0]); add(hull, cyl(1.2, 1.2, 0.3, 16), dark, [-9.4, 1.8 + 2.7 * Math.cos(0.9), 1 + 2.7 * Math.sin(0.9)], [0.9, 0, 0]);
  weld(hull); weld(ray); return { H: 31, R: 18, hip: 6.4, knee: [8, 13], eye: V(9.4, 1.4, 5.2), color: [1.15, 0.72, 0.25], live(T, g) { arms.forEach((q, i) => q.rotation.set(Math.sin(T * 1.1 + i * 1.7) * 0.13, 0, Math.cos(T * 0.9 + i * 2.1) * 0.13)); hot.emissiveIntensity = 0.5 + g * 3.5; lens.emissiveIntensity = 1 + g * 4; ray.rotation.x = 0.22 + Math.sin(T * 0.8) * 0.06; } };
}
function leviathan(top, mt) { // the giant: thick plates over a glowing inside, one big core, a cannon underneath
  const { armor, edge, dark, steel } = mt, core = glowM(0xff7a1e, 2.2), inner = glowM(0xff5a14, 0.7), vent = glowM(0xffa040, 0.3), body = group(top), hull = group(body), flaps = []; body.scale.setScalar(1.32);
  loft(hull, [[0, -1.6, 10.6, 3.4, 2], [0, -0.4, 7.4, 6.2, 3.4], [0, 0.8, 1.5, 7.6, 4.4], [0, 0.9, -5, 6.6, 4], [0, 0, -10.5, 3.6, 2.4], [0, -0.6, -13, 1, 0.8]], dark, 26, 5);
  // each plate overlaps the next; thin light shows between them
  const plate = (z, W, Ht, len, y) => { const n = 22, pos = [], idx = [], rows = [[0, 0.9, 0], [0.35, 1.02, 0], [1, 1.1, 0], [1, 1.02, 1], [0.3, 0.95, 1]]; rows.forEach(([v, k]) => { for (let x = 0; x <= n; x++) { const a = (x / n - 0.5) * 3.5, s = Math.sin(a), c = Math.cos(a), pw = q => Math.sign(q) * Math.pow(Math.abs(q), 0.75); pos.push(pw(s) * W * k, y + pw(c) * Ht * k, z - v * len - (v > 0.9 ? Math.abs(s) * 1.4 : 0)); } }); for (let r = 0; r < rows.length - 1; r++) for (let x = 0; x < n; x++) { const a = r * (n + 1) + x, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const f = g.toNonIndexed(); hull.add(new THREE.Mesh(f, armor)); };
  armor.side = THREE.DoubleSide; for (const [z, W, h, y] of [[9.6, 6, 3.8, 0], [6, 7.9, 5, 0.4], [2, 8.6, 5.6, 0.7], [-2, 8.2, 5.4, 0.8], [-6, 6.7, 4.6, 0.6], [-9.6, 4.6, 3.4, 0.2]]) { plate(z, W, h, 4.6, y); add(hull, new THREE.TorusGeometry(1, 0.05, 6, 26, PI).scale(W * 0.98, h * 1.0, 3), inner, [0, y, z - 4.4]); }
  // the big brow, sweeping back on both sides, with thin sensor slits under it
  for (const s of [-1, 1]) { loft(hull, [[0, 3.1, 11.6, 0.9, 0.9], [s * 4, 3.9, 9.8, 1.2, 1.5], [s * 8, 5, 5.6, 1.1, 1.4], [s * 10.6, 7.2, -0.5, 0.3, 0.35]], edge, 8, 6); loft(hull, [[0, -3.6, 11.2, 0.9, 0.8], [s * 3.6, -3, 9.6, 1, 1], [s * 6.6, -1.8, 5.6, 0.6, 0.7]], edge, 8, 5); for (let i = 0; i < 4; i++) { const x = s * (2.5 + i * 0.95); add(hull, box(0.55, 3, 0.7), dark, [x, 0.4, 11 - i * 0.75], [0, s * 0.6, 0]); add(hull, box(0.16, 2.2, 0.2), inner, [x + s * 0.18, 0.4, 11.35 - i * 0.75], [0, s * 0.6, 0]); } }
  add(hull, cyl(2.1, 2.4, 1.6, 8), armor, [0, 0.1, 11], [PI / 2, 0, 0]); add(hull, ring(1.75, 0.34, 8), edge, [0, 0.1, 11.9]); add(hull, ball(1.35, 18, 14).scale(1, 1, 0.5), core, [0, 0.1, 11.8]);
  // the cannon
  loft(hull, [[0, -4.6, -4, 1.2, 1.2], [0, -5, 0, 2, 1.9], [0, -5.2, 5, 1.5, 1.5], [0, -5.4, 9.6, 1.2, 1.2]], dark, 16, 4); for (let i = 0; i < 7; i++) add(hull, ring(2.05 - Math.abs(i - 1.5) * 0.12, 0.3, 18), i % 2 ? edge : armor, [0, -4.95 - i * 0.06, -1 + i * 1.6]); add(hull, cyl(1.9, 1.5, 1.6, 12), armor, [0, -5.4, 9.8], [PI / 2, 0, 0]); add(hull, cyl(1.15, 1.15, 0.3, 16), core, [0, -5.4, 10.65], [PI / 2, 0, 0]); for (const s of [-1, 1]) loft(hull, [[s * 2.6, -2.4, -3, 0.3, 0.3], [s * 2.6, -4.2, 2, 0.3, 0.3], [s * 1.3, -5.2, 8, 0.25, 0.25]], steel, 8, 5);
  // back vents: armor gills that open when it hunts, with the glowing weak point inside
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const z = 1.6 - i * 3.6, y = 6.1 - i * 0.5; add(hull, box(2, 0.5, 2.3), vent, [s * 1.9, y, z], [0, 0, -s * 0.22]); const f = group(body); f.position.set(s * 0.6, y + 0.45, z); f.s = s; for (let k = 0; k < 3; k++) add(f, box(2.7, 0.28, 0.72), k % 2 ? edge : armor, [s * 1.4, -0.28, -0.85 + k * 0.85], [0.35, 0, -s * 0.22]); weld(f); flaps.push(f); }
  add(hull, box(0.9, 1.1, 13), edge, [0, 6.1, -2.4], [0.13, 0, 0]);
  weld(hull); return { H: 31, R: 20, hip: 8.6, knee: [9, 15], eye: V(0, -7.1, 14.3), color: [1.2, 0.5, 0.2], live(T, g) { const p = Math.sin(T * 2.2) * 0.3; core.emissiveIntensity = 2 + p + g * 3; inner.emissiveIntensity = 0.7 + p * 0.5 + g * 1.6; vent.emissiveIntensity = 0.3 + g * 3.2; flaps.forEach((f, i) => f.rotation.z = f.s * g * (0.95 + Math.sin(T * 8 + i) * 0.05)); } };
}

export function makeTripod(o, kind) {
  const mt = mats(), body = new THREE.Group(); o.add(body); const look = [scout, ironclad, leviathan][kind](body, mt), K = LEG[kind], B = mt[K.body], J = mt[K.joint], R = mt[K.rod];
  const mk = (g, m) => { const q = new THREE.Mesh(g, m); o.add(q); return q; }, legs = [0, 1, 2].map(() => ({ up: mk(K.up, B), low: mk(K.low, B), foot: mk(K.foot, kind ? J : R), knee: mk(kind === 0 ? ball(1) : join(place(cyl(1, 1, 1.7, kind === 1 ? 18 : 8), [0, 0, 0], [0, 0, PI / 2]), place(cyl(0.6, 0.6, 2.1, 12), [0, 0, 0], [0, 0, PI / 2])), J), hip: mk(kind === 1 ? join(place(cyl(1, 1, 1.4, 18), [0, 0, 0], [0, 0, PI / 2]), ...Array.from({ length: 12 }, (_, i) => place(box(1, 0.26, 0.26), [0, Math.sin(i * PI / 6) * 1.06, Math.cos(i * PI / 6) * 1.06], [0, 0, 0]))) : ball(1), J), rods: [0, 1, 2, 3].map(() => mk(barG, R)) }));
  o.traverse(q => { if (q.isMesh) q.castShadow = true; });
  return { ...look, body,
    // hip, then a knee higher than the body, then down to the foot
    leg(j, w, L, H) {
      const k = w.k, a = L.a + w.yaw, out = V(Math.sin(a), 0, Math.cos(a)), side = V(out.z, 0, -out.x), hip = V(w.p.x, H - 0.6 * k, w.p.z).addScaledVector(out, look.hip * k), foot = L.foot.clone().setY(L.foot.y + 0.4 * k), g = legs[j];
      const knee = hip.clone().lerp(foot, 0.4).setY(H + look.knee[1] * k + L.foot.y * 0.4).addScaledVector(out, look.knee[0] * 0.6 * k), ankle = foot.clone().addScaledVector(UP, (kind ? 1.4 : 1.8) * k);
      put(g.up, hip, knee, K.r[0] * k); put(g.low, ankle, knee, K.r[1] * k); g.knee.position.copy(knee); g.hip.position.copy(hip); g.foot.position.copy(foot).addScaledVector(UP, -0.4 * k); g.knee.scale.setScalar(K.r[2] * k); g.hip.scale.setScalar(K.r[3] * k); g.foot.scale.setScalar(k * (kind ? 1 : 1.2)); for (const q of [g.knee, g.hip, g.foot]) q.rotation.set(0, a, 0);
      const at = (p, s, i, y = 0) => p.clone().addScaledVector(side, s * k).addScaledVector(out, i * k).addScaledVector(UP, y * k), shin = knee.clone().lerp(foot, 0.13), W = kind ? 1.1 : 0.4, r = K.rods * k;
      put(g.rods[0], at(hip, W, 0.4, 1), at(shin, W * 0.8, -0.8), r); put(g.rods[1], at(hip, -W, 0.4, 1), at(shin, -W * 0.8, -0.8), r); put(g.rods[2], at(knee, W * 0.7, -1.5, -0.4), at(knee.clone().lerp(foot, 0.75), W * 0.5, -0.8), r * 0.8); put(g.rods[3], at(knee, -W * 0.7, -1.5, -0.4), at(knee.clone().lerp(foot, 0.75), -W * 0.5, -0.8), r * 0.8);
    } };
}
