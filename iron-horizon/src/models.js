import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { metalMaps, hideMaterial } from './surface.js';
const { Group, Mesh } = THREE;
let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.35, ...o });
const glow = (color, k = 2) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: k });
function add(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m;
}
const joint = (parent, x, y, z) => { const g = new Group(); g.position.set(x, y, z); parent.add(g); return g; };
// box whose top can be a different size, for armor plates
function plate(w, h, d, tw = 1, td = 1, shift = 0) {
  const b = Math.min(w, h, d) * 0.16, s = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1, steps: 1 }); g.translate(0, 0, b - d / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * tw); p.setZ(i, p.getZ(i) * td + shift); }
  g.computeVertexNormals(); return g;
}
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
// spikes and claws bend a little, like real horns
function cone(r, h, n = 5) { if (n < 5) return new THREE.ConeGeometry(r, h, n); const g = new THREE.ConeGeometry(r, h, 9, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i) / h + 0.5; p.setZ(i, p.getZ(i) - k * k * h * 0.22); } g.computeVertexNormals(); return g; }

let glowTex;
export function halo(parent, color, size, x, y, z, op = 0.8) {
  if (!glowTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowTex = new THREE.CanvasTexture(c);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op }));
  s.scale.setScalar(size); s.position.set(x, y, z); parent.add(s); return s;
}

export function makeStrikerTitan() {
  const root = new Group(), J = { root };
  const mm = metalMaps(), armor = std(0xd3dbe0, { ...mm, roughness: 0.62, metalness: 0.38 }), dark = std(0x7d8a94, { ...mm, roughness: 0.65, metalness: 0.45 }), joints = std(0x2a3036, { roughness: 0.4, metalness: 0.85 }), trim = std(0xef7d22, { ...mm, roughness: 0.75, metalness: 0.25 });
  const hot = glow(0xff4d08, 1.5), visor = glow(0xff8c10, 1.7), core = glow(0x7fd4ff, 2.6), wound = glow(0xff2f05, 2);
  const body = J.body = joint(root, 0, 10, 0);
  add(body, plate(5, 2.4, 3.4, 1.15, 1), dark); add(body, plate(2, 2.6, 1, 1.4), armor, 0, -0.4, 1.7); add(body, plate(1, 0.6, 0.3), trim, 0, 0.5, 2.2);
  const chest = J.chest = joint(body, 0, 1.2, 0);
  for (let i = 0; i < 4; i++) add(chest, plate(3.7 + i * 0.25, 0.72, 2.7), i % 2 ? joints : dark, 0, 0.45 + i * 0.8, 0);
  add(chest, plate(6.4, 4.2, 4, 1.42, 1.15), armor, 0, 5.4, 0);
  add(chest, plate(5.6, 2.6, 1.2, 1.3, 0.5, -0.2), armor, 0, 5.8, 2.4); add(chest, plate(3, 1.4, 1, 1.5), dark, 0, 3.8, 2.1);
  for (const s of [-1, 1]) {
    add(chest, plate(2.4, 1.1, 0.5), joints, s * 2.35, 5.2, 2.85, 0, 0, s * 0.18);
    for (let i = 0; i < 3; i++) add(chest, plate(0.42, 0.7, 0.3), hot, s * (1.65 + i * 0.68), 5.08 + i * 0.12, 3.05, 0, 0, s * 0.18);
    add(chest, plate(0.55, 3, 0.2), trim, s * 3.3, 6.2, 2.3, -0.2, 0, s * -0.5);
    add(chest, plate(1.5, 6, 0.9, 0.5, 0.6, -0.9), dark, s * 2.6, 9.6, -2.3, -0.18, 0, s * -0.12);  // tall back fins
    add(chest, plate(0.8, 1, 0.65), trim, s * 2.35, 12.5, -3.6, -0.18, 0, s * -0.12);
    add(chest, cyl(0.9, 1.3, 2.4, 8), joints, s * 1.9, 4.2, -2.8, 0.35);
  }
  add(chest, cyl(0.95, 0.95, 0.5, 14), dark, 0, 5.4, 2.95, Math.PI / 2); add(chest, cyl(0.68, 0.68, 0.6, 14), core, 0, 5.4, 3, Math.PI / 2);
  // back: engine pack, spine and panels, since the player sees this side the most
  add(chest, plate(4.2, 3.6, 1.4, 0.8, 0.8), dark, 0, 6, -2.7); add(chest, plate(1, 5.6, 0.7, 1.4), joints, 0, 3.6, -2.4); add(chest, plate(2.2, 0.5, 0.4), hot, 0, 6.9, -3.35); add(chest, plate(2.2, 0.5, 0.4), hot, 0, 5.9, -3.45);
  for (const s of [-1, 1]) { add(chest, plate(1.3, 3.4, 0.5, 0.6), dark, s * 3.1, 6, -2.3, 0, 0, s * -0.25); add(chest, plate(0.4, 2.6, 0.3), trim, s * 3.5, 6.2, -2.55, 0, 0, s * -0.25); add(chest, cyl(0.55, 0.75, 0.3, 8), core, s * 1.9, 3.05, -3.2, 0.35); }
  add(body, plate(2.6, 1.8, 0.7, 1.3), armor, 0, 0, -1.8);
  J.core = halo(chest, 0x66ccff, 5, 0, 5.4, 3.6, 0.7);
  J.jets = [-1, 1].map(s => halo(chest, 0x9fc8ff, 3, s * 1.9, 2.7, -3.4, 0.5));
  // damage from the damaged-mechs picture: glowing claw marks, then more of them
  J.hurt1 = new Group(); J.hurt2 = new Group(); chest.add(J.hurt1, J.hurt2); J.hurt1.visible = J.hurt2.visible = false;
  for (let i = 0; i < 3; i++) { add(J.hurt1, plate(0.28, 3.4 - i * 0.4, 0.3, 0.2), wound, 1.1 + i * 0.75, 6, 3.05, -0.1, 0, -0.55); add(J.hurt2, plate(0.3, 3.2, 0.3, 0.2), wound, -3.1 + i * 0.8, 5.9, 3.05, -0.1, 0, 0.5); }
  add(J.hurt2, plate(1.6, 1.3, 0.4), joints, 0, 3.7, 2.7);
  // pistons, hoses and small lights
  for (const s of [-1, 1]) { add(chest, cyl(0.22, 0.22, 4.4, 8), joints, s * 1.7, 2, 1.5, 0.1, 0, s * -0.3); add(chest, cyl(0.12, 0.12, 5, 8), dark, s * 1.7, 2.2, 1.5, 0.1, 0, s * -0.3); add(chest, plate(0.7, 0.45, 0.4), visor, s * 3.6, 7.4, 2.4);
    const hose = new THREE.CatmullRomCurve3([[2.6, 3.6, -1.8], [3.1, 2, -2.4], [2.2, 0.4, -2], [1.6, -0.6, -1.4]].map(a => new THREE.Vector3(a[0] * s, a[1], a[2]))); add(chest, new THREE.TubeGeometry(hose, 14, 0.2, 7), joints);
    add(chest, plate(2, 0.5, 2.6, 0.9), dark, s * 3, 7.7, 0.2, 0, 0, s * -0.12); }
  const head = J.head = joint(chest, 0, 8.1, 0.3);
  for (const s of [-1, 1]) { add(head, plate(0.35, 1.5, 1.7, 0.6), dark, s * 1.15, 1.1, -0.1); add(head, cyl(0.05, 0.07, 2.2, 5), joints, s * 1.1, 2.7, -0.7, -0.2); }
  add(head, cyl(0.8, 1, 0.9, 8), joints, 0, -0.2, 0); add(head, plate(2.2, 1.9, 2.4, 0.78, 0.8), armor, 0, 1.2, 0); add(head, plate(1.9, 0.8, 0.8, 1.05), dark, 0, 0.4, 1.05);
  add(head, plate(1.85, 0.55, 0.5), visor, 0, 1.2, 1.12); add(head, plate(0.4, 1.5, 2.3, 0.6, 0.7, -0.3), trim, 0, 2.15, -0.1); halo(head, 0xffa030, 3.4, 0, 1.2, 1.6, 0.5);
  const leg = s => {
    const hip = joint(body, s * 1.9, -1, 0);
    add(hip, new THREE.SphereGeometry(1.15, 10, 8), joints); add(hip, plate(2, 4.2, 2.5, 1.2, 1.1), armor, s * 0.25, -2.2, 0); add(hip, plate(0.3, 3, 0.8), trim, s * 1.36, -2, 0.4);
    const knee = joint(hip, s * 0.25, -4.6, 0);
    add(knee, cyl(0.95, 0.95, 2.4, 10), joints, 0, 0, 0, 0, 0, Math.PI / 2); add(knee, plate(1.8, 1.7, 0.9, 0.7), armor, 0, 0.1, 1.2);
    add(knee, plate(2.7, 3.6, 3, 0.8, 0.8), armor, 0, -2.4, 0); add(knee, plate(1.1, 2.6, 0.4, 0.7), dark, 0, -2.3, 1.45); add(knee, plate(2.9, 1.1, 4.4, 0.85, 0.7), dark, 0, -4.4, 0.6);
    add(hip, plate(1.2, 3, 0.4), dark, s * 0.25, -2.2, -1.35); add(knee, plate(1.7, 2.6, 0.6, 1.2), dark, 0, -2, -1.5); add(knee, plate(0.3, 2, 0.3), trim, 0, -2, -1.85);
    return { hip, knee };
  };
  const arm = s => {
    const sh = joint(chest, s * 5.1, 6.6, 0);
    add(sh, new THREE.SphereGeometry(1.3, 10, 8), joints); add(sh, plate(3.6, 2.6, 4, 0.75, 0.8), armor, s * 0.9, 1, 0, 0, 0, s * -0.28);
    add(sh, plate(3.4, 0.9, 1.6, 0.2), armor, s * 3.1, 2.1, -0.2, 0, 0, s * 0.35); add(sh, plate(0.7, 0.3, 3.6), trim, s * 1.4, 2.3, 0, 0, 0, s * -0.28);
    add(sh, plate(1.7, 2.8, 1.8, 1.1), dark, s * 0.4, -2, 0);
    const el = joint(sh, s * 0.4, -3.7, 0);
    add(el, cyl(0.8, 0.8, 2, 10), joints, 0, 0, 0, 0, 0, Math.PI / 2); add(el, plate(2.1, 3.6, 2.4, 0.85, 0.9), armor, 0, -2.2, 0); add(el, plate(1.6, 1.5, 1.7, 1.1), joints, 0, -4.7, 0);
    add(el, plate(0.5, 1.6, 0.3), trim, s * 1.0, -2, 0.8);
    add(el, plate(0.45, 7.4, 1.3, 1, 1), dark, s * 1.4, -5.4, 0.2); const b = add(el, plate(0.3, 8.6, 1.9, 1, 0.9), hot, s * 1.4, -5.6, 0.25); b.scale.set(0.7, 1, 1);
    add(el, cone(0.95, 2.4, 4), hot, s * 1.4, -11, 0.25, Math.PI, 0, 0).scale.x = 0.16;
    return { sh, el };
  };
  J.legL = leg(1); J.legR = leg(-1); J.armL = arm(1); J.armR = arm(-1);
  return J;
}

const lerp = THREE.MathUtils.lerp;
const wob = (x, y, z) => Math.sin(x * 5.1 + y * 3.3) * Math.cos(z * 4.7 - y * 2.9) + 0.5 * Math.sin(x * 11 + z * 9 + y * 13);
function blob(rx, ry, rz, amp = 0.07, detail = 9) {
  let g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const _g = g, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + wob(x, y, z) * amp; p.setXYZ(i, x * rx * k, y * ry * k, z * rz * k); }
  g.computeVertexNormals(); return g;
}

export function makeTrenched() {
  const root = new Group(), J = { root };
  const hide = hideMaterial(0x6d745f), shell = hideMaterial(0x5b666b, { roughness: 0.45 }), belly = hideMaterial(0x8f8558, { roughness: 0.6 }), bone = std(0xa49b7d, { roughness: 0.6, metalness: 0 }), gum = std(0x54282a, { roughness: 0.6, metalness: 0 });
  const veins = J.veins = glow(0xe0b810, 1.4), eyes = glow(0xffe04a, 3), edge = J.edge = glow(0xffa010, 1.2);
  const spike = (p, r, h, x, y, z, rx, rz, m = bone) => add(p, cone(r, h, 5), m, x, y, z, rx, 0, rz);
  const body = J.body = joint(root, 0, 10, 0);
  add(body, blob(3.7, 3.4, 3.8), hide, 0, 0, -0.5);
  const torso = J.torso = joint(body, 0, 1, 0);
  add(torso, blob(4.7, 6.2, 4.3), hide, 0, 4, 1.2, 0.45); add(torso, blob(3.3, 5.2, 2.6, 0.05), belly, 0, 3.4, 3.3, 0.4); add(torso, blob(6.3, 3.9, 4.6, 0.09), shell, 0, 8, 1.8);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) add(torso, plate(1.9 - i * 0.12, 0.24, 0.35), veins, s * (1.5 + i * 0.08), 1.4 + i * 1.25, 5.4 + i * 0.18, -0.4, s * 0.45, s * 0.45);
  for (let i = 0; i < 7; i++) { const h = 3.6 - Math.abs(i - 3) * 0.5; spike(torso, 1, h, 0, 11.4 - i * 1.7, 0.6 - i * 0.85 - (i > 2 ? 0.6 : 0), -0.5 - i * 0.14, 0, shell); if (i < 5) spike(torso, 0.45, h * 0.8, 0, 11.6 - i * 1.7, 0.9 - i * 0.85 - (i > 2 ? 0.6 : 0), -0.5 - i * 0.14, 0, veins); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) spike(torso, 0.6, 2.2, s * (4.2 + i * 0.55), 10.6 - i * 0.7, 0.4 + (i % 2), -0.3, s * -(0.4 + i * 0.25));
  for (let i = 0; i < 5; i++) add(torso, blob(4.6 - i * 0.45, 1.5, 2.3, 0.1), shell, 0, 11.2 - i * 2, 0.4 - i * 0.95, -0.75 - i * 0.1);
  // head with the long blade
  const head = J.head = joint(torso, 0, 9.6, 5.4);
  add(head, blob(2.8, 2.4, 3.8, 0.08), shell, 0, 0.6, 1.6); add(head, blob(2.2, 1.2, 2.9, 0.05), gum, 0, -0.9, 2.4);
  const sh = new THREE.Shape(); sh.moveTo(-1.5, -0.9); sh.lineTo(7, 0.1); sh.lineTo(15.5, 0.9); sh.lineTo(20.5, 4.4); sh.lineTo(13, 3.4); sh.lineTo(5, 2.8); sh.lineTo(-2.6, 2.4);
  const ex = (s, d) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.5, bevelThickness: d * 0.45, bevelSegments: 1 }); g.translate(0, 0, -d / 2); g.rotateY(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * lerp(2.5, 0.55, Math.min(1, Math.max(0, (p.getZ(i) + 2) / 15)))); g.computeVertexNormals(); return g; };
  add(head, ex(sh, 1.3), shell, 0, 1, 3);
  const tip = new THREE.Shape(); tip.moveTo(12.6, 0.2); tip.lineTo(15.7, 0.3); tip.lineTo(21.4, 4.9); tip.lineTo(16.6, 1.8); add(head, ex(tip, 0.7), edge, 0, 1, 3);
  J.tipHalo = halo(head, 0xffc030, 7, 0, 3.6, 21, 0.45);
  for (let i = 0; i < 9; i++) { add(head, cone(0.42, 1.5, 4), bone, 0, 0.35 + i * 0.13, 6.2 + i * 1.35, Math.PI + 0.15); add(head, cone(0.4, 1.3, 4), shell, 0, 4.3 + i * 0.1, 4.6 + i * 1.45, -0.35); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(head, new THREE.SphereGeometry(0.52 - i * 0.08, 8, 6), eyes, s * (2.7 + i * 0.25), 2 - i * 0.4, 4.4 - i * 1.05);
  halo(head, 0xffd83a, 4, 3.1, 1.9, 4.4, 0.45); halo(head, 0xffd83a, 4, -3.1, 1.9, 4.4, 0.45);
  const jaw = J.jaw = joint(head, 0, -1.3, 0.6);
  add(jaw, blob(2, 0.8, 3.1, 0.07), shell, 0, -0.5, 1.9, 0.12); add(jaw, blob(1.5, 0.4, 2.4, 0.04), gum, 0, 0.05, 2);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = 1.4 + i * 0.62, x = s * (1.75 - i * i * 0.03); add(jaw, cone(0.2, 1, 4), bone, x, 0.4, z); add(head, cone(0.22, 1.1, 4), bone, x, -1.5, z + 0.8, Math.PI); }
  const claw = (p, n, size) => { for (let i = 0; i < n; i++) add(p, cone(size * 0.32, size * 2, 5), bone, (i - (n - 1) / 2) * size * 0.85, -size * 1.2, size * 0.5, Math.PI - 0.35); };
  const arm = (s, big) => {
    const k = big ? 1 : 0.5, a = joint(torso, s * (big ? 6 : 3.9), big ? 8 : 4.6, big ? 2 : 3.6);
    add(a, blob(2.1 * k, 3.7 * k, 2.2 * k, 0.09), hide, s * 0.5 * k, -2.6 * k, 0, 0, 0, s * 0.12); if (big) add(a, blob(2.7, 2.3, 2.8, 0.12), shell, s * 0.4, 0, 0);
    const f = joint(a, s * 0.9 * k, -5.6 * k, 0);
    add(f, blob(2 * k, 3.9 * k, 2.1 * k, 0.12), shell, 0, -2.6 * k, 0); add(f, blob(1.7 * k, 1.4 * k, 1.8 * k), hide, 0, -6.4 * k, 0.2); for (let i = 0; i < 3; i++) spike(f, 0.5 * k, 2.2 * k, s * 1.7 * k, (-0.6 - i * 1.7) * k, -0.6 * k, -0.4, s * -1.1);
    for (let i = 0; i < 2; i++) add(a, plate(0.2, 2 * k, 0.25), veins, s * 2 * k, (-1.6 - i * 1.7) * k, 1.6 * k, 0, 0, 0.4);
    const h = joint(f, 0, -7 * k, 0.4 * k); claw(h, 4, 1.35 * k); return { a, f };
  };
  J.armL = arm(1, true); J.armR = arm(-1, true); J.smL = arm(1, false); J.smR = arm(-1, false);
  const leg = s => {
    const hip = joint(body, s * 3, -0.6, -0.4); add(hip, blob(2.15, 3.7, 2.5, 0.1), hide, s * 0.4, -2, 0.6, -0.3);
    const knee = joint(hip, s * 0.5, -4.4, 1.2); add(knee, blob(1.9, 3.5, 2.1, 0.1), shell, 0, -2.3, -0.5, 0.2); add(knee, blob(2.2, 1, 3, 0.08), hide, 0, -4.6, 0.6); claw(joint(knee, 0, -4.3, 2.4), 3, 1); return { hip, knee };
  };
  J.legL = leg(1); J.legR = leg(-1);
  J.tail = []; let p = joint(body, 0, 0, -3.4);
  for (let i = 0; i < 9; i++) { const r = 2.5 * (1 - i / 10); add(p, blob(r, r, 2.1, 0.08, 5), i % 2 ? shell : hide, 0, 0, -1.2); spike(p, r * 0.4, r * 1.3 + 0.5, 0, r, -1.2, -0.5, 0); J.tail.push(p); p = joint(p, 0, 0, -2.7); }
  return J;
}

export function makeCity() {
  const g = new Group(), tex = c => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; return t; };
  const mats = [];
  for (let v = 0; v < 3; v++) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 64, 128);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 30; j++) if (rnd() < 0.3) { x.fillStyle = ['#ffcf8a', '#ffe6bd', '#9cc4dd'][Math.floor(rnd() * 3)]; x.globalAlpha = 0.35 + rnd() * 0.65; x.fillRect(3 + i * 5, 3 + j * 4, 3, 2); }
    mats.push(new THREE.MeshStandardMaterial({ color: 0x2a333b, roughness: 0.85, emissive: 0xffffff, emissiveMap: tex(c), emissiveIntensity: 0.7 }));
  }
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  const inst = mats.map(m => { const i = new THREE.InstancedMesh(box, m, 90); i.frustumCulled = false; g.add(i); return i; }), o = new THREE.Object3D(); g.windows = mats;
  for (let i = 0; i < 270; i++) { const a = -2.35 + rnd() * 4.7, r = 268 + rnd() * 110, w = 11 + rnd() * 13, mid = Math.exp(-a * a * 0.9); o.position.set(Math.sin(a) * r, 1, -Math.cos(a) * r); o.rotation.y = -a; o.scale.set(w, 14 + rnd() * 34 + (rnd() < 0.4 ? mid * 78 * rnd() : 0), w); o.updateMatrix(); inst[i % 3].setMatrixAt(Math.floor(i / 3), o.matrix); }
  const conc = std(0x3b4347, { metalness: 0, roughness: 0.9 }), crane = std(0x2b343a), cols = [0x7d3b28, 0x2f5670, 0x8a6b2c, 0x48584d].map(c => std(c, { metalness: 0.1 }));
  for (let i = -10; i <= 10; i++) {
    const a = i * 0.225, q = joint(g, Math.sin(a) * 236, 0, -Math.cos(a) * 236); q.rotation.y = -a;
    add(q, new THREE.BoxGeometry(58, 7, 46), conc, 0, 0, -12);
    for (let j = 0; j < 7; j++) add(q, new THREE.BoxGeometry(9, 3.4, 3.6), cols[Math.floor(rnd() * 4)], -22 + j * 7 + rnd() * 2, 5.2 + (rnd() < 0.4 ? 3.4 : 0), 2 + rnd() * 5);
    if (i % 2) { const k = joint(q, 6, 3, 3); for (const x of [-6, 6]) for (const z of [-5, 5]) add(k, new THREE.BoxGeometry(1.2, 34, 1.2), crane, x, 17, z); add(k, new THREE.BoxGeometry(14, 1.6, 12), crane, 0, 33, 0); add(k, new THREE.BoxGeometry(2, 2, 58), crane, 0, 35, 14, -0.12 - rnd() * 0.5); add(k, cone(4, 16, 4), crane, 0, 42, 0); }
  }
  return g;
}

export function makeHeli() {
  const g = new Group(), m = std(0x27302f); add(g, blob(1, 1, 2.4, 0.02, 3), m); add(g, plate(0.5, 0.5, 4.4), m, 0, 0.3, -3.6); add(g, plate(0.2, 1.7, 0.9), m, 0, 0.9, -5.6);
  g.rotor = joint(g, 0, 1.3, 0); add(g.rotor, new THREE.BoxGeometry(9, 0.08, 0.35), m); add(g.rotor, new THREE.BoxGeometry(0.35, 0.08, 9), m);
  const b = cyl(0.3, 6, 60, 20); b.translate(0, -30, 0);
  g.beam = joint(g, 0, -0.6, 1.4);
  add(g.beam, b.toNonIndexed(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float d;void main(){d=-position.y/60.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float d;void main(){gl_FragColor=vec4(.75,.88,1.,.11*(1.-d)*(1.-d));}' }));
  halo(g, 0xe8f4ff, 4, 0, -0.6, 1.8, 0.9); return g;
}

export function makeMissile() { const g = new Group(); add(g, cyl(0.22, 0.28, 1.7, 7), std(0x59656e), 0, 0, 0, Math.PI / 2); add(g, cone(0.24, 0.7, 7), std(0xd9772a), 0, 0, 1.15, Math.PI / 2); halo(g, 0xff9a3c, 3, 0, 0, -1.1, 0.9); return g; }
