// The people's side: a tank and a harpoon truck. About 2 units = 1 meter, the front points to +z.
import * as THREE from 'three';
import { front, side, drum, tube, ball, light, steel, weld, words } from './mechkit.js';
import { addDetail } from './detail.js';
const PI = Math.PI, std = (color, o = {}, grain) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.2, ...o }); if (grain) addDetail(m, ...grain, true, 120); return m; };
let M = null;
const mats = () => M ||= { green: std(0x5f6b42, {}, [0.8, 0.05, 0.3]), dkgreen: std(0x434c30, {}, [0.8, 0.05, 0.3]), track: std(0x24262a, { roughness: 0.9 }), tire: std(0x1b1c1e, { roughness: 1, metalness: 0 }), steel: steel(0x8b9298), dark: std(0x17191b), canvas: std(0x7a7650, { roughness: 1, metalness: 0 }), glass: std(0x2c3f4a, { roughness: 0.15, metalness: 0.5 }), lamp: light(0xffe2a0, 2.2) };
const joint = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.w = [0, 0, 0]; g.position.set(x, y, z); p.add(g); return g; };
const block = (j, x, y, z, w, h, d, m, r = [0, 0, 0]) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateX(r[0]); g.rotateY(r[1]); g.rotateZ(r[2]); g.translate(x, y, z); const q = new THREE.Mesh(g, m); j.add(q); return q; };
const shadows = o => { o.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); return o; };

export function makeTank() {
  const m = mats(), root = joint({ add() {} }), hull = joint(root), turret = joint(root, 0, 4.1, -0.4), gun = joint(turret, 0, 0.9, 2.6);
  // hull, seen from the side: [z, up]
  for (const s of [-1, 1]) side(hull, s, [[-6.6, 1.7], [-6.3, 3.6], [3.4, 3.9], [6.8, 2.6], [6, 1.3], [-5.8, 1.2]].map(([z, y]) => [z, y]), 0, 2.4, m.green, { bev: 0.08, f: 0.98, k: 0.98 });
  for (const s of [-1, 1]) { // tracks: a band round the wheels, with links on it
    side(hull, s, [[-6.9, 1.7], [-6.2, 2.8], [6.2, 2.8], [7, 1.9], [5.4, 0.12], [-5.4, 0.12]], 2.5, 4.1, m.track, { bev: 0.12, f: 1, k: 1 });
    for (let i = 0; i < 6; i++) { drum(hull, s * 3.9, s * 4.3, 1.05, -4.7 + i * 1.88, 0.86, m.dkgreen, 18); drum(hull, s * 4.2, s * 4.42, 1.05, -4.7 + i * 1.88, 0.34, m.steel, 12); }
    for (let i = 0; i < 17; i++) { block(hull, s * 3.3, 0.1, -5.2 + i * 0.65, 1.7, 0.2, 0.32, m.dark); block(hull, s * 3.3, 2.86, -6 + i * 0.75, 1.7, 0.16, 0.32, m.dark); }
    side(hull, s, [[-7, 2.9], [-7, 3.3], [6.4, 3.3], [7.4, 2.5], [7.2, 2.3], [6.2, 2.95]], 2.3, 4.4, m.green, { bev: 0.05, f: 1, k: 1 }); for (let i = 0; i < 4; i++) block(hull, s * 4.45, 2.4, -5 + i * 3, 0.14, 1.3, 2.8, m.dkgreen);
    ball(hull, s * 2.9, 3.6, 6.3, 0.36, m.lamp); block(hull, s * 3.3, 3.7, -4.5, 1.6, 0.8, 2.6, m.canvas); tube(hull, [s * 1.6, 2.9, -6.6], [s * 1.6, 2.9, -7.4], 0.35, 0.35, m.dark);
  }
  for (let i = 0; i < 5; i++) block(hull, 0, 3.86, -2.8 - i * 0.7, 3.6, 0.12, 0.35, m.dark);
  // turret, seen from the side, with sloped cheeks
  for (const s of [-1, 1]) side(turret, s, [[-4, 0.1], [-4.2, 1.6], [-1, 2.2], [1.8, 2], [3.4, 0.9], [2.8, 0]], 0, 2.7, m.green, { bev: 0.1, f: 0.86, k: 1 }); for (const s of [-1, 1]) { block(turret, s * 2.55, 0.9, -2.6, 0.5, 0.9, 2.6, m.dkgreen); for (let i = 0; i < 3; i++) tube(turret, [s * 2.5, 1, 0.6 + i * 0.5], [s * 3.1, 1.5, 1 + i * 0.5], 0.17, 0.17, m.dark); }
  tube(turret, [1, 2.1, -0.8], [1, 2.6, -0.8], 0.9, 0.8, m.dkgreen, 16); tube(turret, [-1.1, 2.1, -1], [-1.1, 2.35, -1], 0.8, 0.75, m.dkgreen, 16); tube(turret, [1, 2.9, -0.6], [1, 2.9, 1.6], 0.1, 0.08, m.dark); block(turret, 1, 2.85, -0.7, 0.3, 0.4, 0.9, m.dark); tube(turret, [-2, 1.8, -3.4], [-2.3, 6.4, -4], 0.05, 0.02, m.dark, 5); block(turret, 0, 1, -4.5, 3.4, 1, 0.8, m.canvas);
  front(gun, 1, [[-0.9, -0.6], [-0.9, 0.6], [0.9, 0.6], [0.9, -0.6]], -0.2, 0.9, m.dkgreen, { bev: 0.12 }); tube(gun, [0, 0, 0.6], [0, 0, 9], 0.42, 0.3, m.green); tube(gun, [0, 0, 4.4], [0, 0, 5.8], 0.52, 0.52, m.dkgreen); tube(gun, [0, 0, 8.6], [0, 0, 9.8], 0.48, 0.48, m.dark);
  weld(root); words(turret, '07', 2.52, 1.25, -0.6, 1.5, 0, PI / 2, 0, '#e8e2c8'); words(turret, '07', -2.52, 1.25, -0.6, 1.5, 0, -PI / 2, 0, '#e8e2c8'); shadows(root);
  return { root, hull, turret, gun, muzzle: new THREE.Vector3(0, 0, 9.9) };
}
export function makeTruck() { // six wheels and a harpoon gun on the back that shoots a steel cable
  const m = mats(), root = joint({ add() {} }), hull = joint(root), turret = joint(root, 0, 5, -3.6), gun = joint(turret, 0, 1.6, 0), wheels = [];
  for (const s of [-1, 1]) { block(hull, s * 1.1, 2, -0.6, 0.5, 0.7, 15, m.dark);
    for (const z of [5, -3.2, -6.2]) { const w = joint(root, s * 2.7, 1.4, z); drum(w, -0.6, 0.6, 0, 0, 1.4, m.tire, 20); drum(w, s * 0.5, s * 0.72, 0, 0, 0.7, m.dkgreen, 14); for (let i = 0; i < 6; i++) ball(w, s * 0.74, Math.sin(i * 1.047) * 0.45, Math.cos(i * 1.047) * 0.45, 0.1, m.steel); wheels.push(w); }
    side(hull, s, [[3.1, 2.4], [3.1, 3.2], [6.9, 3.2], [6.9, 2.6], [6.6, 2.6], [6.2, 3], [3.8, 3], [3.4, 2.4]], 2, 3.4, m.green, { bev: 0.04, f: 1, k: 1 }); ball(hull, s * 2.2, 3.7, 7.3, 0.42, m.lamp); block(hull, s * 2.55, 6, 2.1, 0.1, 1.4, 1.7, m.glass); block(hull, s * 3.1, 5.9, 3.3, 0.7, 0.9, 0.12, m.dark); }
  side(hull, 1, [[0.6, 2.4], [0.6, 7.2], [3, 7.2], [3.7, 5.3], [7.2, 4.8], [7.4, 2.6]], -2.5, 2.5, m.green, { bev: 0.12, f: 1, k: 1 }); block(hull, 0, 6.2, 3.42, 4.3, 1.5, 0.12, m.glass, [-0.35, 0, 0]); for (let i = 0; i < 6; i++) block(hull, -1.5 + i * 0.6, 3.7, 7.42, 0.22, 1.5, 0.12, m.dark); block(hull, 0, 2.4, 7.8, 5.4, 0.6, 0.5, m.dkgreen);
  block(hull, 0, 2.9, -4, 5.6, 0.4, 8.6, m.dkgreen); for (const s of [-1, 1]) for (const y of [3.6, 4.3]) block(hull, s * 2.8, y, -4, 0.16, 0.5, 8.6, m.green); for (const s of [-1, 1]) tube(hull, [s * 1.9, 3, -8], [s * 1.9, 0.4, -9.4], 0.28, 0.28, m.steel);
  tube(turret, [0, -2, 0], [0, 0, 0], 1.7, 1.4, m.dkgreen, 16); for (const s of [-1, 1]) block(turret, s * 1.1, 0.9, 0, 0.35, 2.4, 1.6, m.green); drum(turret, -0.95, 0.95, -0.2, -2, 1.05, m.steel, 20); drum(turret, -1.1, -0.95, -0.2, -2, 1.4, m.dark, 20); drum(turret, 0.95, 1.1, -0.2, -2, 1.4, m.dark, 20);
  tube(gun, [0, 0, -2.6], [0, 0, 4.4], 0.72, 0.56, m.green); for (const z of [-1.8, 0, 2, 4.2]) tube(gun, [0, 0, z], [0, 0, z + 0.5], 0.86, 0.86, m.dark); const dart = joint(gun, 0, 0, 4.6); tube(dart, [0, 0, -0.4], [0, 0, 2.2], 0.2, 0.2, m.steel); tube(dart, [0, 0, 2.2], [0, 0, 3.6], 0.5, 0.02, m.steel, 6); for (let i = 0; i < 3; i++) { const a = i * 2.094; tube(dart, [Math.sin(a) * 0.3, Math.cos(a) * 0.3, 2.4], [Math.sin(a) * 0.95, Math.cos(a) * 0.95, 1.4], 0.12, 0.03, m.steel, 6); }
  weld(root); shadows(root); return { root, hull, turret, gun, dart, wheels, muzzle: new THREE.Vector3(0, 0, 8.2) };
}
