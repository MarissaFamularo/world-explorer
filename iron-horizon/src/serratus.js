// Serratus, traced from Patrick's design sheet: saw blade head, glowing chest, spiked tail.
import * as THREE from 'three';
import { hideMaterial } from './surface.js';
import { joint, side, weld } from './mechkit.js';
import { loft, lump, horn, vein } from './beastkit.js';
import { halo } from './models.js';
const a = 0.0218, b = 0.01846, S = (x, y) => [(690 - x) * a, (1222 - y) * a], F = (x, y) => [(x - 464) * b, (1440 - y) * b], SS = (...p) => p.map(q => S(...q));

export function makeSerratus() {
  const root = new THREE.Group(), J = { root }; root.w = [0, 0, 0]; const cy = [0, 0.85, 1];
  const hide = hideMaterial(0x36425a, { glow: cy, crack: 0.25 }), armor = hideMaterial(0x2a3349, { roughness: 0.42, glow: cy, crack: 0.12 }), belly = hideMaterial(0x66717d, { roughness: 0.6, glow: cy, crack: 0.1 });
  const bone = new THREE.MeshStandardMaterial({ color: 0x8d8677, roughness: 0.6 }), gum = new THREE.MeshStandardMaterial({ color: 0x2a1a22, roughness: 0.5 }), steel = new THREE.MeshStandardMaterial({ color: 0x8b98a6, roughness: 0.38, metalness: 0.55, flatShading: true });
  const veins = J.veins = new THREE.MeshStandardMaterial({ color: 0, emissive: 0x19e6ff, emissiveIntensity: 1.6, side: THREE.DoubleSide }), eyes = new THREE.MeshStandardMaterial({ color: 0, emissive: 0x38f0ff, emissiveIntensity: 3 }), edge = J.edge = new THREE.MeshStandardMaterial({ color: 0x9aa5ad, emissive: 0x19e6ff, emissiveIntensity: 0.2, roughness: 0.4 });
  const R = (x, y, w, d, X = 0) => { const [z, h] = S(x, y); return [X, h, z, w, d]; };
  J.H = 11.4; const body = J.body = joint(root, 0, J.H, 0), hipZ = 0;
  loft(body, [R(715, 850, 0.9, 0.8), R(712, 800, 2, 1.7), R(705, 730, 2.9, 2.2), R(688, 650, 2.8, 2.5), R(660, 585, 2.9, 2.6)], hide, 22);
  const torso = J.torso = joint(body, 0, S(0, 660)[1], 0);
  const trunk = loft(torso, [R(688, 660, 2.6, 2.4), R(665, 600, 2.85, 2.75), R(630, 520, 3.45, 3.35), R(608, 440, 3.75, 3.5), R(590, 370, 3.35, 3.1), R(552, 300, 2.5, 2.35), R(495, 250, 2.05, 1.95), R(430, 218, 1.7, 1.5)], hide, 28, 6);
  const front = loft(torso, [R(668, 800, 0.6, 1.05), R(650, 745, 1.35, 1.4), R(638, 660, 2, 1.55), R(600, 590, 2.25, 1.75), R(545, 510, 2.7, 2), R(520, 430, 2.9, 1.95), R(520, 365, 2.3, 1.7), R(490, 310, 1.55, 1.3), R(440, 270, 1.15, 0.8)], belly, 24, 6);
  root.updateMatrixWorld(true); const skins = [trunk, front];
  // glowing chest
  const vf = pts => vein(torso, skins, pts.map(([x, y, w]) => [...F(x, y), w * b]), 'front', veins);
  vf([[464, 478, 3], [464, 520, 13], [464, 560, 24], [464, 600, 15], [464, 640, 6], [464, 720, 5], [464, 800, 4], [464, 850, 1]]);
  for (const s of [1, -1]) { const m = p => vf(p.map(([x, y, w]) => [464 + s * (x - 464), y, w]));
    m([[474, 548, 8], [500, 530, 7], [542, 492, 1]]); m([[474, 575, 8], [505, 566, 6], [545, 542, 1]]); m([[495, 602, 1], [545, 606, 8], [612, 584, 1]]); m([[515, 622, 1], [565, 636, 8], [625, 608, 1]]); m([[545, 652, 1], [585, 654, 7], [618, 634, 1]]); m([[466, 640, 5], [495, 622, 4], [515, 625, 1]]);
    m([[540, 790, 1], [545, 740, 4], [562, 698, 1]]); m([[552, 482, 1], [585, 470, 4], [620, 452, 1]]);
    const vs = pts => vein(torso, skins, pts.map(([x, y, w]) => [...S(x, y), w * a]), s, veins);
    vs([[466, 210, 1], [482, 245, 5], [470, 285, 1]]); vs([[494, 220, 1], [505, 262, 5], [490, 310, 1]]); vs([[526, 235, 1], [540, 268, 5], [512, 318, 1]]); vs([[556, 250, 1], [566, 280, 5], [530, 312, 1]]); vs([[720, 340, 1], [728, 375, 5], [755, 410, 1]]); vs([[700, 505, 1], [722, 485, 5], [742, 470, 1]]); }
  J.chestHalo = halo(torso, 0x22dfff, 5.5, 0, F(0, 560)[1] - torso.w[1], S(445, 0)[0] + 0.9, 0.55);
  // big back plates, one row down the middle and a smaller row on each side
  const plates = [[[625, 215], [690, 148], [678, 185], [705, 232], [650, 260]], [[670, 270], [735, 180], [840, 162], [800, 210], [780, 250], [802, 300], [700, 330]], [[690, 340], [760, 290], [830, 275], [978, 312], [890, 350], [880, 375], [800, 400], [720, 400]], [[720, 420], [840, 415], [937, 478], [860, 480], [830, 500], [740, 490]], [[730, 515], [840, 530], [900, 575], [835, 590], [745, 585]], [[745, 590], [830, 585], [885, 645], [800, 670], [745, 650]]];
  plates.forEach((p, i) => { side(torso, 1, SS(...p), -0.6, 0.6, armor, { f: 0.93, k: 0.93, bev: 0.2 }); for (const s of [1, -1]) if (i) { const q = p.map(([x, y]) => [660 + (x - 660) * 0.68, y + 26]); side(torso, s, SS(...q), 1.15, 1.85, armor, { f: 0.9, k: 0.95, bev: 0.18, warp: (x, y, z) => [x + s * Math.max(0, -z - 1) * 0.32, y, z] }); } });
  for (const s of [1, -1]) horn(torso, [s * 2.2, S(0, 270)[1], S(650, 0)[0]], [s * 3.5, S(0, 175)[1], S(735, 0)[0]], 0.75, armor, [s * 0.35, -0.2, 0]);
  for (let i = 0; i < 7; i++) { const x = 440 + i * 32, y = 168 + i * i * 1.6; side(torso, 1, SS([x - 26, y + 22], [x - 8, y - 14], [x + 36, y - 30], [x + 28, y + 6], [x + 38, y + 40]), -1.05 - i * 0.09, 1.05 + i * 0.09, armor, { f: 0.85, k: 0.85, bev: 0.14 }); }

  // head
  const head = J.head = joint(torso, 0, S(0, 222)[1], S(432, 0)[0]);
  loft(head, [R(468, 222, 1.35, 1.1), R(430, 205, 1.75, 1.15), R(385, 192, 1.65, 0.98), R(345, 200, 1.3, 0.75), R(308, 218, 0.95, 0.45), R(284, 224, 0.45, 0.2)], armor, 20, 5);
  loft(head, [R(420, 240, 1.35, 0.5), R(360, 238, 1.05, 0.35), R(305, 232, 0.7, 0.18)], gum, 14);
  const thin = (x, y, z) => [x * THREE.MathUtils.clamp(1.12 - (z - 6) / 9.4, 0.14, 1), y, z];
  side(head, 1, SS([420, 172], [390, 146], [330, 146], [180, 106], [60, 84], [20, 84], [58, 116], [150, 162], [250, 210], [300, 222], [360, 215]), -0.62, 0.62, steel, { f: 0.95, k: 0.95, bev: 0.14, warp: thin });
  for (let i = 0; i < 12; i++) { const t = i / 11, x = 62 + t * 225, y = 86 + t * 52, q = 9 + t * 5; side(head, 1, SS([x - 9, y + 6], [x + 10, y - q * 1.5], [x + 12, y + 8]), -0.16, 0.16, edge, { bev: 0.03, f: 0.8, k: 0.8 }); const X = 48 + t * 205, Y = 108 + t * 100; side(head, 1, SS([X - 9, Y - 8], [X + 9, Y - 2], [X + 4, Y + q * 2.1]), -0.16, 0.16, edge, { bev: 0.03, f: 0.8, k: 0.8 }); }
  J.tipHalo = halo(head, 0x22dfff, 5, 0, S(0, 110)[1] - head.w[1], S(90, 0)[0] - head.w[2], 0.3);
  for (const s of [1, -1]) { const [ez, ey] = S(349, 197); const e = lump(head, s * 1.27, ey, ez, 0.2, 0.2, 0.34, eyes); e.rotation.x = 0; halo(head, 0x22dfff, 1.7, s * 1.45, ey - head.w[1], ez - head.w[2], 0.55);
    side(head, s, SS([405, 172], [340, 172], [322, 192], [350, 187], [400, 200]), 1.0, 1.55, armor, { f: 0.8, bev: 0.08 }); for (const [x, y, r] of [[430, 165, 0.42], [440, 195, 0.42], [445, 232, 0.4]]) { const [z, h] = S(x, y); horn(head, [s * 1.3, h, z], [s * 2.05, h + 0.35, z - 0.9], r, armor); }
    for (let i = 0; i < 6; i++) { const [z, h] = S(296 + i * 12, 234 + i * 1.5); horn(head, [s * (0.55 + i * 0.13), h, z], [s * (0.55 + i * 0.13), h - 0.55 + i * 0.03, z + 0.08], 0.12, bone); } }
  const jaw = J.jaw = joint(head, 0, S(0, 238)[1], S(405, 0)[0]);
  loft(jaw, [R(432, 240, 1.25, 0.6), R(395, 268, 1.4, 0.62), R(355, 292, 1.05, 0.45), R(325, 302, 0.72, 0.36), R(312, 308, 0.3, 0.2)], belly, 18, 5); loft(jaw, [R(400, 252, 1.0, 0.36), R(350, 276, 0.75, 0.24), R(325, 288, 0.5, 0.14)], gum, 12);
  { const [z, h] = S(325, 308); horn(jaw, [0, h, z], [0, h - 0.75, z + 0.25], 0.4, belly); } for (const s of [1, -1]) { for (let i = 0; i < 6; i++) { const [z, h] = S(316 + i * 11, 296 - i * 6); horn(jaw, [s * (0.35 + i * 0.13), h, z], [s * (0.35 + i * 0.13), h + 0.6, z + 0.05], 0.12, bone); } const [z, h] = S(420, 250); horn(jaw, [s * 1.2, h, z], [s * 1.75, h + 0.1, z - 0.8], 0.35, belly); }

  const nail = (j, s, x, y, z, dx, dy, dz, r) => horn(j, [x, y, z], [x + dx, y + dy, z + dz], r, bone, [s * 0.1, 0, 0.18]);
  const barnacle = (j, x, y, z, r) => { const g = new THREE.TorusGeometry(r * 0.6, r * 0.42, 6, 10), v = new THREE.Vector3(x - j.c[0], y - j.c[1], z - j.c[2]).normalize(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v)); g.translate(x - j.w[0], y - j.w[1], z - j.w[2]); g.deleteAttribute('uv'); j.add(new THREE.Mesh(g, bone)); };
  const arm = s => {
    const A = joint(torso, s * 3.9, 18.3, 1.6); lump(A, s * 4.35, 18.2, 1.6, 1.55, 1.75, 1.8, armor); A.c = [s * 4.2, 18, 1.6];
    for (const [x, y, z, r] of [[5.5, 19, 2.5, 0.42], [5.1, 18.2, 3.05, 0.26], [5.8, 18, 2.2, 0.3], [5.85, 18.6, 1.2, 0.4], [4.6, 19.2, 2.8, 0.3], [5.2, 17.3, 2.7, 0.22], [5.6, 19.3, 0.7, 0.26]]) barnacle(A, s * x, y, z, r); horn(A, [s * 5, 19.4, 1.5], [s * 5.5, 20.5, 1.3], 0.36, bone);
    loft(A, [[s * 4, 18.2, 1.6, 1.2, 1.3], [s * 4.7, 17, 1.3, 1.45, 1.5], [s * 5.4, 15.6, 0.95, 1.3, 1.35], [s * 5.85, 14.3, 0.75, 0.95, 1.05]], hide, 16); loft(A, [[s * 4.35, 17.2, 1.75, 0.7, 0.7], [s * 4.75, 16.2, 1.8, 0.85, 0.85], [s * 5.3, 15, 1.35, 0.6, 0.6]], belly, 14);
    const f = joint(A, s * 5.85, 14.5, 0.75); f.c = [s * 6.3, 13.3, 1.8];
    loft(f, [[s * 5.75, 14.9, 0.5, 0.95, 1], [s * 6.1, 14, 1.1, 1.3, 1.4], [s * 6.6, 12.8, 2.2, 1.15, 1.2], [s * 7.05, 11.6, 3.3, 0.8, 0.8], [s * 7.15, 11.2, 3.6, 0.85, 0.8]], armor, 16);
    for (const [y, z, l] of [[14.3, 0.2, 2.1], [13.3, 1, 1.6], [12.4, 1.9, 1.1]]) horn(f, [s * 6.7, y, z], [s * 7.35, y + l * 0.75, z - l * 0.75], 0.42, bone, [s * 0.25, -0.1, -0.1]);
    for (const [x, y, z, r] of [[7.1, 13.3, 2.5, 0.2], [7.4, 12.6, 2.8, 0.18], [7.3, 12, 3.4, 0.16]]) barnacle(f, s * x, y, z, r);
    loft(f, [[s * 7.15, 11.3, 3.6, 0.7, 0.75], [s * 7.2, 10.5, 4.1, 0.95, 0.85], [s * 7.1, 9.7, 4.5, 0.85, 0.6]], hide, 14);
    for (let i = 0; i < 4; i++) { const x = s * (6.5 + i * 0.45), z = 4.7 + (i % 3 ? 0.15 : -0.1); loft(f, [[x, 9.9, z, 0.3, 0.32], [x, 9, z + 0.35, 0.28, 0.3], [x - s * 0.1, 8.3, z + 0.3, 0.2, 0.2]], hide, 8, 3); nail(f, s, x - s * 0.1, 8.4, z + 0.32, -s * 0.15, -1.05, -0.2, 0.2); }
    loft(f, [[s * 6.5, 10.6, 4.4, 0.32, 0.32], [s * 5.95, 9.9, 4.9, 0.24, 0.24]], hide, 8, 3); nail(f, s, s * 5.98, 9.95, 4.9, 0, -0.95, 0.05, 0.2);
    return { a: A, f };
  };
  J.armL = arm(1); J.armR = arm(-1);
  const leg = s => {
    const hip = joint(body, s * 2.3, 11, 0.1); hip.c = [s * 2.9, 9, 0.6];
    const th = loft(hip, [[s * 1.7, 12.4, -0.3, 1.3, 1.6], [s * 2.6, 10.8, -0.1, 2, 2.35], [s * 3.3, 9, 0.6, 1.95, 2.2], [s * 3.9, 7.4, 1.5, 1.35, 1.5], [s * 4.1, 6.6, 1.8, 1.05, 1.1]], armor, 20, 5);
    for (const [x, y, z, r] of [[5, 10.3, 0, 0.42], [5.1, 9.4, 0.6, 0.28], [5.15, 8.8, 1.1, 0.24], [4.9, 9.6, -1.1, 0.3], [5.1, 7.9, 1.8, 0.2]]) barnacle(hip, s * x, y, z, r);
    root.updateMatrixWorld(true); vein(hip, [th], [[...S(715, 795), 0.02], [...S(690, 830), 0.13], [...S(662, 865), 0.02]], s, veins);
    const knee = joint(hip, s * 4.05, 6.9, 1.7); lump(knee, s * 4.1, 6.9, 2.5, 0.95, 1.15, 0.75, armor);
    loft(knee, [[s * 4.1, 7.3, 1.5, 1.1, 1.1], [s * 4.05, 6, 0.8, 1.4, 1.55], [s * 3.9, 4.7, -0.3, 1.15, 1.2], [s * 3.8, 3.4, -0.9, 0.9, 0.95], [s * 3.9, 2.2, -0.6, 1.1, 1.05], [s * 4, 1.2, 0.2, 1.4, 1], [s * 4.1, 0.55, 1.4, 1.5, 0.55]], hide, 18, 5);
    horn(knee, [s * 3.8, 3.4, -1.6], [s * 3.8, 4.7, -2.55], 0.42, bone, [0, -0.15, -0.2]);
    for (const [x, z] of [[-1.05, 2.1], [0, 2.7], [1.05, 2.2]]) { loft(knee, [[s * 4.1 + x * 0.6, 1.5, 0.4, 0.5, 0.45], [s * 4.1 + x * 0.9, 0.95, z - 0.8, 0.52, 0.45], [s * 4.1 + x * 1.1, 0.5, z, 0.42, 0.4]], hide, 10, 3); horn(knee, [s * 4.1 + x * 1.1, 0.6, z], [s * 4.1 + x * 1.25, 0.05, z + 1.25], 0.4, bone, [0, 0.2, 0.05]); }
    return { hip, knee };
  };
  J.legL = leg(1); J.legR = leg(-1);
  // tail: nine pieces that can swing
  const path = [[735, 745, 2.4], [795, 830, 2.05], [865, 910, 1.75], [945, 972, 1.45], [1030, 1012, 1.18], [1115, 1034, 0.95], [1200, 1040, 0.75], [1285, 1040, 0.55], [1360, 1052, 0.36], [1425, 1082, 0.05]]; J.tail = []; let p = body;
  for (let i = 0; i < 9; i++) { const [x, y, r] = path[i], [x2, y2, r2] = path[i + 1], [z, h] = S(x, y); p = joint(p, 0, h, z); J.tail.push(p); const o = Math.max(0, i - 1), [x0, y0] = path[o];
    loft(p, [...(i ? [R(x - (x2 - x) * 0.3, y - (y2 - y) * 0.3, r * 0.75, r * 0.75)] : []), R(x, y, r * 0.98, r), R((x + x2) / 2, (y + y2) / 2, (r + r2) / 2 * 1.04, (r + r2) / 2 * 1.04), R(x2, y2, r2 * 0.9, r2 * 0.9)], i % 2 ? hide : armor, 16, 4);
    const nx = (y2 - y), ny = -(x2 - x), l = Math.hypot(nx, ny), ux = nx / l, uy = ny / l, q = r / a; // up from the tail
    if (i < 7) for (const f of [0.15, 0.6]) { const cx = x + (x2 - x) * f + ux * q * 0.8, cyy = y + (y2 - y) * f + uy * q * 0.8, k = q * 0.62; side(p, 1, SS([cx - (x2 - x) * 0.16, cyy - (y2 - y) * 0.16], [cx + ux * k + (x2 - x) * 0.32, cyy + uy * k + (y2 - y) * 0.32], [cx + (x2 - x) * 0.3, cyy + (y2 - y) * 0.3]), -r * 0.3, r * 0.3, armor, { f: 0.7, k: 0.7, bev: 0.06 }); }
    if (i > 5) for (const s of [-1, 0, 1, 2]) { const len = [0, 0, 0, 0, 0, 0, 1.6, 2.3, 1.7][i]; const [z1, h1] = S((x + x2) / 2, (y + y2) / 2), dir = s === 2 ? [0, -0.75] : s === 0 ? [0, 1] : [s * 0.9, 0.35]; horn(p, [dir[0] * r * 0.6, h1 + dir[1] * r * 0.5, z1], [dir[0] * len, h1 + dir[1] * len, z1 - len * 0.6], 0.3, bone, [0, 0, 0.12]); } }
  // the game was first posed for Trenched; these make the same moves start from the pose on Serratus's sheet
  J.off = { b: 0.3, h: -0.2, j: 0.15, a: 0.45, z: 0.3, f: 0.75, leg: 0.1 }; J.idleEdge = 0.12;
  weld(root); return J;
}
