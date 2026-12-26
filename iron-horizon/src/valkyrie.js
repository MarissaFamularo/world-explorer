// Valkyrie, the small fast mech from Patrick's picture (reference/human-mechs): two long guns on one arm, a claw on the other, jets on its back.
import * as THREE from 'three';
import { paint, steel, light, mirror, joint, front, side, drum, tube, ball, words, weld } from './mechkit.js';
import { loft } from './beastkit.js';
import { halo } from './models.js';

export function makeValkyrie() {
  const root = new THREE.Group(), armor = paint(0x5b676c), trim = paint(0x3f4a50), dark = steel(0x2b3136), metal = steel(0x98a2a7), spring = steel(0x8a5f3a), black = paint(0x101417), visor = light(0xffa21e, 2.6), lamp = light(0xfff0d0, 2);
  const hot = new THREE.MeshStandardMaterial({ color: 0x9aa4a8, roughness: 0.3, metalness: 0.8, emissive: 0xff5a14, emissiveIntensity: 0.12 }); // the claw blades glow when they cut
  root.w = [0, 0, 0]; const body = joint(root, 0, 12.6, 0), jets = [];

  const leg = s => {
    const X = 2.4 * s, hip = joint(body, 2.1 * s, 12.4, 0), knee = joint(hip, X, 8.6, 1.1), hock = joint(knee, X, 6.2, -1.5), foot = joint(hock, X, 1.5, 0.3);
    // upper leg
    side(hip, s, [[-1.1, 13.4], [0.9, 13.5], [1.9, 12.4], [2.1, 9.7], [1.1, 8.7], [-0.1, 9.2], [-1.2, 11]], 1.5, 3.4, armor, { bev: 0.16 }); side(hip, s, [[0.6, 13], [1.6, 12.2], [1.8, 10.4], [0.9, 10]], 3.2, 3.6, trim); drum(hip, 3.3 * s, 3.8 * s, 12.3, -0.1, 0.85, metal, 20); drum(hip, 3.7 * s, 3.95 * s, 12.3, -0.1, 0.45, dark, 16);
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 1.7), paint(0xd8dcd8)); m.position.set(2.5 * s - hip.w[0], 11.4 - hip.w[1], 2.12); m.rotation.set(-0.1, 0, -0.5 * s); m.userData.keep = true; hip.add(m); }
    // knee, and the short part that bends back
    drum(knee, 1.45 * s, 3.45 * s, 8.6, 1.1, 0.85, metal, 20); drum(knee, 3.4 * s, 3.65 * s, 8.6, 1.1, 0.5, dark, 16); side(knee, s, [[0.9, 9.8], [2.3, 9.3], [2.6, 7.7], [1.8, 6.9], [0.9, 7.7]], 1.5, 3.3, armor, { bev: 0.16 }); side(knee, s, [[0.7, 9], [1.4, 8.2], [-1, 5.8], [-2, 6.5]], 1.85, 2.95, dark); tube(knee, [X - 0.75, 8, 0.4], [X - 0.75, 6.4, -1.2], 0.17, 0.17, metal, 8); tube(knee, [X + 0.75, 8, 0.4], [X + 0.75, 6.4, -1.2], 0.17, 0.17, metal, 8);
    // lower leg
    drum(hock, 1.55 * s, 3.35 * s, 6.2, -1.5, 0.8, metal, 20); drum(hock, 3.3 * s, 3.5 * s, 6.2, -1.5, 0.45, dark, 16); side(hock, s, [[-2, 6.9], [-0.7, 6.9], [0.7, 4.7], [1.2, 2.5], [0.9, 1.7], [-0.5, 1.7], [-1.2, 3.7]], 1.75, 3.15, armor, { bev: 0.14 }); side(hock, s, [[0.1, 5.6], [1, 4.4], [1.6, 2.4], [1, 2]], 1.95, 2.95, trim); for (const x of [1.9, 2.9]) side(hock, s, [[-1.9, 6.5], [-2.8, 8.3], [-2.3, 8.4], [-1.1, 6.8]], x - 0.16, x + 0.16, spring, { bev: 0.04 });
    tube(hock, [X, 4.4, -0.9], [X, 3.5, -1.6], 0.36, 0.52, metal); jets.push(halo(hock, 0xffb060, 1.6, X - hock.w[0], 3.1 - hock.w[1], -2 - hock.w[2], 0));
    // foot: two toes in front, one behind
    side(foot, s, [[-0.8, 2.1], [0.9, 2], [1.1, 0.8], [-0.7, 0.8]], 1.75, 3.15, dark); for (const x of [1.95, 2.95]) side(foot, s, [[0.3, 1.5], [1.4, 1.35], [3, 0.55], [3.1, 0], [0.3, 0]], x - 0.42, x + 0.42, armor, { bev: 0.08 }); side(foot, s, [[-0.3, 1.2], [-1.9, 0.4], [-2, 0], [-0.1, 0]], 2, 2.9, trim); drum(foot, 1.6 * s, 3.3 * s, 1.5, 0.2, 0.42, metal);
    return { hip, knee, hock, foot };
  };
  const legL = leg(1), legR = leg(-1);
  // hips and waist
  front(body, 1, mirror([[0.9, 13.9], [1.85, 13.3], [1.5, 11.9], [0.8, 10.7]]), -1.1, 1.4, armor, { bev: 0.18 }); front(body, 1, mirror([[0.6, 13.2], [1, 12.6], [0.5, 11.3]]), 1.2, 1.75, trim); drum(body, -2.2, 2.2, 12.4, 0, 0.8, dark, 20); tube(body, [0, 13.4, 0], [0, 15.2, 0], 0.95, 0.8, dark); for (const x of [-0.95, 0.95]) for (const z of [-0.5, 0.6]) tube(body, [x, 13.5, z], [x * 1.25, 15.2, z], 0.17, 0.17, metal, 8);

  const chest = joint(body, 0, 14.8, 0);
  front(chest, 1, mirror([[1.5, 19.3], [3.1, 18.7], [3.3, 17.3], [2.1, 15.6], [1.2, 14.7]]), -1.7, 1.7, armor, { f: 0.82, bev: 0.2 }); front(chest, 1, mirror([[1.1, 18.5], [2, 17.3], [1.3, 15.5], [0.7, 14.9]]), 1.3, 3, armor, { f: 0.62, bev: 0.16 }); front(chest, 1, mirror([[0.55, 16.7], [0.85, 16.3], [0.6, 15.5]]), 2.5, 3.15, trim); front(chest, 1, mirror([[1, 19.6], [1.5, 19], [1.2, 18.3]]), -0.9, 1.3, dark);
  for (const s of [-1, 1]) { front(chest, s, [[1.55, 17.5], [2.85, 17.8], [2.75, 17.1], [1.6, 16.8]], 1.5, 2.05, black); for (let i = 0; i < 3; i++) front(chest, s, [[1.6, 17.42 - i * 0.22], [2.75, 17.68 - i * 0.22], [2.75, 17.6 - i * 0.22], [1.6, 17.34 - i * 0.22]], 1.95, 2.15, metal, { bev: 0.01 }); tube(chest, [s * 2.1, 16.1, 1.2], [s * 2.1, 16.1, 2.3], 0.3, 0.3, dark); ball(chest, s * 2.1, 16.1, 2.3, 0.22, lamp); front(chest, s, [[1.7, 19.7], [2.8, 19.4], [2.8, 18.7], [1.7, 18.9]], -0.6, 1.1, trim); }
  // backpack with two big jets, a mast and the radar
  front(chest, 1, mirror([[1.5, 19.7], [2.1, 18.3], [1.5, 15.8]]), -3.1, -1.5, dark, { bev: 0.2 }); front(chest, 1, mirror([[0.7, 19.2], [0.9, 18], [0.6, 16.4]]), -3.6, -2.9, armor);
  for (const s of [-1, 1]) { tube(chest, [s * 1.7, 17, -2.5], [s * 2.1, 15.2, -3.2], 0.62, 0.62, trim, 18); tube(chest, [s * 2.1, 15.2, -3.2], [s * 2.35, 14.1, -3.6], 0.62, 1, metal, 18); tube(chest, [s * 2.32, 14.24, -3.56], [s * 2.36, 14.06, -3.63], 0.8, 0.86, light(0xffb060, 1.2), 18); jets.push(halo(chest, 0xffa040, 4.2, s * 2.5, 13.3 - 14.8, -3.9, 0)); }
  tube(chest, [1.1, 19.6, -2], [1, 24, -2.2], 0.07, 0.04, metal, 6); tube(chest, [2, 19.4, -2], [2.1, 21, -2], 0.2, 0.16, dark, 8); for (const s of [-1, 1]) front(chest, 1, [[2.1 + s * 0.15, 21.9], [2.1 + s * 1.5, 21.8], [2.1 + s * 1.6, 20.9], [2.1 + s * 0.7, 20.6], [2.1 + s * 0.15, 20.9]], -2.2, -1.9, trim, { bev: 0.05 });

  const head = joint(chest, 0, 19.2, 0.5);
  front(head, 1, mirror([[0.6, 21.3], [1.1, 20.5], [1, 19.6], [0.5, 19]]), -0.9, 1.2, armor, { f: 0.8, bev: 0.14 }); front(head, 1, mirror([[0.25, 21.6], [0.4, 20.9], [0.12, 20.3]]), -0.7, 1.5, trim, { bev: 0.05 }); front(head, 1, mirror([[0.55, 19.6], [0.6, 19.1], [0.25, 18.9]]), 0.9, 1.45, trim);
  for (const s of [-1, 1]) { front(head, s, [[0.08, 20.05], [0.98, 20.5], [0.95, 20.02], [0.45, 19.65], [0.08, 19.6]], 0.95, 1.32, visor, { bev: 0.04 }); tube(head, [s * 0.9, 20.7, -0.2], [s * 1.35, 22.8, -0.8], 0.16, 0.05, metal, 6); drum(head, s * 0.95, s * 1.25, 20.1, 0, 0.4, dark); }

  const shoulder = s => { const sh = joint(chest, 3.9 * s, 18, -0.1); drum(sh, 3 * s, 4 * s, 17.9, -0.1, 0.95, dark, 20); front(sh, s, [[3.6, 19.8], [5.3, 19.4], [6.1, 18.1], [5.8, 16.7], [4.7, 17.1], [3.7, 18.2]], -1.6, 1.6, armor, { bev: 0.2, f: 0.86, k: 0.86 }); front(sh, s, [[5, 19], [5.8, 18.1], [5.6, 17.2], [4.9, 17.5]], 1.35, 1.75, trim); front(sh, s, [[4.1, 17.3], [5.2, 17.1], [5.1, 14.9], [4.2, 14.9]], -0.75, 0.75, armor); const el = joint(sh, 4.7 * s, 14.4, 0); drum(el, 3.95 * s, 5.45 * s, 14.4, 0, 0.72, metal, 20); return { sh, el }; };
  // the gun arm points forward when the elbow is straight
  const gun = shoulder(-1), G = -4.7; side(gun.el, -1, [[-1.7, 15], [2.5, 15.1], [3, 14.4], [2.6, 13], [-1.3, 13.1]], 4, 5.4, armor, { bev: 0.14 }); side(gun.el, -1, [[-0.6, 15.5], [1.8, 15.5], [2.1, 15], [-0.8, 15]], 4.4, 5, trim); tube(gun.el, [G - 0.9, 13.3, -0.5], [G - 0.9, 13.3, 1.9], 0.36, 0.36, dark); const muzzles = [];
  for (const y of [14.55, 13.55]) { tube(gun.el, [G, y, 2.7], [G, y, 7.6], 0.24, 0.22, dark); for (let i = 0; i < 5; i++) tube(gun.el, [G, y, 3 + i * 0.3], [G, y, 3.16 + i * 0.3], 0.38, 0.38, spring); tube(gun.el, [G, y, 7.2], [G, y, 8.3], 0.34, 0.34, metal); tube(gun.el, [G, y, 8.28], [G, y, 8.34], 0.2, 0.2, black); muzzles.push(new THREE.Vector3(0, y - 14.4, 8.4)); }
  // the claw arm hangs down; three curved blades
  const claw = shoulder(1), C = 4.7; front(claw.el, 1, [[4, 14.2], [5.35, 14.2], [5.5, 11.6], [5.1, 10.6], [4.2, 10.6], [3.95, 11.8]], -0.8, 0.8, armor, { bev: 0.14 }); front(claw.el, 1, [[4.3, 13.4], [5.1, 13.4], [5, 11.3], [4.4, 11.3]], 0.6, 1.05, trim); tube(claw.el, [5.75, 13.7, 0], [5.75, 11.4, 0], 0.34, 0.34, dark); tube(claw.el, [5.75, 11.4, 0], [5.6, 10.1, 0], 0.17, 0.17, metal, 8); tube(claw.el, [5.75, 13.7, 0], [5.2, 14.7, -0.3], 0.1, 0.1, black, 6);
  const hand = joint(claw.el, C, 10.4, 0), fingers = []; tube(hand, [C, 10.8, 0], [C, 9.8, 0], 0.62, 0.78, dark);
  for (let i = 0; i < 3; i++) { const a = i * 2.094, f = new THREE.Group(); f.w = [0, 0, 0]; f.position.set(Math.sin(a) * 0.62, -0.5, Math.cos(a) * 0.62); f.rotation.y = a; f.a = a; hand.add(f); drum(f, -0.24, 0.24, 0, 0, 0.3, metal); loft(f, [[0, 0, 0, 0.2, 0.3], [0, -1.1, 0.8, 0.17, 0.4], [0, -2.4, 0.95, 0.13, 0.42], [0, -3.7, 0.35, 0.02, 0.05]], hot, 6, 4); fingers.push(f); }
  words(claw.sh, '07', 5.62, 18.5, 1.85, 0.9, 0, 0.2, 0, '#dfe5e2');
  weld(root); root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return { root, H: 12.6, body, chest, head, legL, legR, gun, claw, hand, fingers, hot, jets, muzzles, visor };
}
