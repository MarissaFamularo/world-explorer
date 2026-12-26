// Mission 3: on patrol with Crimson Mantis, Vanguard Titan and Bravo Thunder when the infected mech attacks.
import * as THREE from 'three';
import { makeCrimsonMantis } from './crimson.js';
import { makeVanguardTitan } from './vanguard.js';
import { makeBravoThunder } from './bravo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { clamp, lerp } = THREE.MathUtils, R = s => (Math.random() - 0.5) * 2 * s, ss = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
export const LENGTH = 19.6; // seconds before it turns on the player

export function makeAmbush({ scene, floor, shade, fire, smoke, snd, explode, dust, walkLegs, bump, say }) {
  const mates = [makeCrimsonMantis(), makeVanguardTitan(), makeBravoThunder()].map(J => { shade(J.root); return { J, p: J.root.position, yaw: 0, walk: 0, down: 0, on: 1, neck: J.head.position.clone() }; }), [cm, vt, bt] = mates;
  const lightM = new THREE.MeshBasicMaterial({ color: 0xbfe6ff, fog: false }), arcs = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), lightM); m.visible = false; m.frustumCulled = false; scene.add(m); return m; });
  // jagged lightning from a to b, new shape every frame
  let used = 0; const arc = (a, b, w = 0.22, n = 7) => { let p = a.clone(); for (let i = 1; i <= n && used < arcs.length; i++) { const q = a.clone().lerp(b, i / n); if (i < n) q.add(V(R(1.6), R(1.6), R(1.6))); const m = arcs[used++]; m.visible = true; m.position.copy(p).add(q).multiplyScalar(0.5); m.scale.set(w, w, p.distanceTo(q) + 0.1); m.lookAt(q); p = q; } };
  const ray = parts => { const b = new THREE.Group(), tube = (r, c, o) => { const g = new THREE.CylinderGeometry(r, r, 1, 14, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.5); b.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))); }; for (const p of parts) tube(...p); b.visible = false; scene.add(b); return b; }, beam = ray([[0.55, 0xffffff, 1], [1.3, 0xa040ff, 0.75], [2.3, 0x6010ff, 0.3]]), rails = [0, 1].map(() => ray([[0.4, 0xffffff, 1], [0.9, 0x40d8ff, 0.7], [1.8, 0x1080ff, 0.25]]));
  let bodies = null, piles = null;
  const bolts = []; const boltG = new THREE.SphereGeometry(0.7, 10, 8), boltM = new THREE.MeshBasicMaterial({ color: 0xa8f4ff, fog: false });
  const sparks = (p, n, c = [1, 0.75, 0.35]) => { for (let i = 0; i < n; i++) fire.emit(p, V(R(20), 4 + R(16), R(20)), 0.5 + Math.random() * 0.4, 0.55, 0, c, 1, 34); };
  const at = (t, s, dt) => t >= s && t - dt < s, face = (m, q, k) => { const a = Math.atan2(q.x - m.p.x, q.z - m.p.z); m.yaw += Math.atan2(Math.sin(a - m.yaw), Math.cos(a - m.yaw)) * k; };
  const wreck = m => { explode(V(m.p.x, floor + 12, m.p.z), 1.6); snd.smash(); bump(1); m.on = 0; };
  function show(on) { for (const m of mates) m.J.root.visible = on; }
  function shootBeam(K, target) { K.gun.updateWorldMatrix(true, false); beam.position.copy(K.muzzle); K.gun.localToWorld(beam.position); beam.lookAt(target); beam.scale.set(1 + R(0.15), 1 + R(0.15), beam.position.distanceTo(target)); beam.visible = true; }
  function off() { for (const b of [beam, ...rails]) b.visible = false; for (const m of arcs) m.visible = false; used = 0; }
  function reset() { bodies = null; off(); while (bolts.length) scene.remove(bolts.pop().o); for (const m of mates) { m.J.chest.add(m.J.head); m.J.head.position.copy(m.neck); m.J.head.rotation.set(0, 0, 0); m.J.head.scale.setScalar(1); m.yaw = Math.PI; m.walk = R(3); m.down = 0; m.on = 1; m.J.root.rotation.set(0, Math.PI, 0); } cm.p.set(22, floor, 48); vt.p.set(-23, floor, 42); bt.p.set(38, floor, 34); show(true); }

  function body(m, sp, dt, T) { // standing, walking, or lying where it fell
    const J = m.J, w = Math.floor(m.walk / Math.PI); m.walk += sp * dt * 0.42; if (sp > 1 && Math.floor(m.walk / Math.PI) !== w) { dust(m.p, 6, 6); snd.step(); } const g = clamp(sp / 9, 0, 1); walkLegs(J, m.walk, g, -0.05); J.body.position.y = J.H + Math.abs(Math.cos(m.walk)) * 0.3 * g; J.chest.rotation.set(0.05 + g * 0.1, Math.sin(m.walk) * 0.1 * g, 0); const s = Math.sin(m.walk) * 0.35 * g;
    J.armL.sh.rotation.set(-0.15 + s, 0, 0.05); J.armR.sh.rotation.set(-0.15 - s, 0, -0.05); J.armL.el.rotation.x = J.armR.el.rotation.x = -0.4; if (J.armL.s2) { J.armL.s2.rotation.set(-s, 0, 0); J.armR.s2.rotation.set(s, 0, 0); for (const k of J.saws) k.rotation.z += dt * (m.on ? 14 : 0); }
    J.root.rotation.set(m.down * 1.5, m.yaw, m.down * 0.12); m.p.y = floor + m.down * 1.6; if (m.down) { J.legL.knee.rotation.x = m.down * 0.7; J.legR.hip.rotation.x = -m.down * 0.4; }
    J.teal.emissiveIntensity = 2.1 * m.on; J.hot.emissiveIntensity = 2.1 * m.on; J.core.material.opacity = 0.4 * m.on; J.root.traverse(o => { if (o.isSprite) o.visible = m.on > 0.3; });
    if (!m.on && Math.random() < dt * 9) smoke.emit(V(m.p.x + R(3), floor + 3, m.p.z + R(5)), V(R(1), 6, R(1)), 2.4, 2, 3, [0.1, 0.1, 0.11], 0.5); if (!m.on && Math.random() < dt * 1.5) sparks(V(m.p.x + R(3), floor + 3, m.p.z + R(6)), 6);
  }
  function patrol(t, dt, T) { off(); for (const [m, z] of [[cm, 2], [vt, -6], [bt, -6]]) { const go = m.p.z > z ? 6.2 : 0; m.p.z -= go * dt; body(m, go, dt, T); m.J.head.rotation.y = Math.sin(T * 0.9 + m.walk) * 0.35; } }

  // the fight you can only watch. it = the infected mech, K = its model.
  function duel(t, dt, T, it, K) {
    off(); const P = it.p, pose = { arm: 0, gun: 0, left: 0 }, chest = V(P.x, floor + 15, P.z + 2); let c = 0, v = 0;
    it.p.set(0, floor, lerp(-128, -54, clamp(t / 2.6, 0, 1))); if (t < 2.6) smoke.emit(V(R(14), floor + 2, P.z + R(6)), V(R(4), 6, R(3)), 1.6, 5, 5, [0.2, 0.19, 0.19], 0.5); if (at(t, 1.9, dt)) { snd.roar(); bump(0.8); }
    // Crimson Mantis goes first
    if (t < 7.9) { const to = t > 2.8 ? V(-4.6, floor, -40.5) : null; if (to) { const d = V().subVectors(to, cm.p).setY(0), l = d.length(); if (l > 0.5) { c = Math.min(30, l * 5); cm.p.addScaledVector(d.normalize(), Math.min(l, c * dt)); } face(cm, P, Math.min(1, dt * 7)); } } body(cm, c, dt, T);
    const J = cm.J; if (t > 3.2 && t < 6.4) { const a = Math.sin(t * 9), b = Math.cos(t * 9); J.armL.sh.rotation.x = -1.1 + a * 0.7; J.armR.sh.rotation.x = -1.1 - a * 0.7; J.armL.s2.rotation.x = -1.2 + b * 0.5; J.armR.s2.rotation.x = -1.2 - b * 0.5; if (t > 4.2) { it.flinch = Math.max(it.flinch, 0.35); if (Math.random() < 0.5) sparks(V(P.x + R(4), floor + 11 + R(5), P.z + 5), 5); if (at(t % 0.5, 0.25, dt)) { snd.boom(); bump(0.3); } } }
    pose.arm = ss(5.8, 6.5, t) * (1 - ss(12.8, 13.6, t)); const palm = K.palm.getWorldPosition(V());
    if (t > 6.5 && t < 8) { const h = V(cm.p.x, floor + 18, cm.p.z); if (at(t, 6.52, dt)) { snd.smash(); bump(0.8); } for (let i = 0; i < 3; i++) arc(palm, h.clone().add(V(R(3), -i * 4 + R(2), R(2)))); J.chest.rotation.set(R(0.12), R(0.12), R(0.1)); cm.on = Math.random() < 0.5 ? 1 : 0.4; if (Math.random() < 0.6) sparks(h, 5, [0.6, 0.85, 1]); if (at(t % 0.4, 0.2, dt)) snd.launch(); }
    if (at(t, 8, dt)) { K.palm.attach(J.head); J.head.position.set(0, -1.6, 0); wreck(cm); sparks(palm, 24); } if (t > 8) { cm.on = 0; cm.down = ss(8.1, 9.3, t); cm.p.z = lerp(-40.5, -36, cm.down); if (at(t, 9.2, dt)) { dust(cm.p, 22, 12); snd.boom(); bump(0.8); } if (t < 12.8) arc(palm, V(cm.p.x + R(1), floor + 4, cm.p.z + 12), 0.12, 6); } if (at(t, 13, dt)) { J.head.visible = true; scene.attach(J.head); } if (t > 13) { const q = J.head.position; if (q.y > floor + 1.2) { q.y -= 26 * dt; J.head.rotation.x += 5 * dt; } else if (at(t, 13.7, dt)) dust(q, 6, 5); }
    // Vanguard Titan shoots, then runs in with the sword
    if (t < 11.8) { if (t > 9.3) { const to = V(4.5, floor, -39.5), d = V().subVectors(to, vt.p).setY(0), l = d.length(); if (l > 0.5) { v = Math.min(34, l * 6); vt.p.addScaledVector(d.normalize(), Math.min(l, v * dt)); } } face(vt, P, Math.min(1, dt * 5)); } body(vt, v, dt, T); const W = vt.J;
    if (t > 4.6 && t < 9.3) { W.armR.sh.rotation.x = -1.5; W.armR.el.rotation.x = 0; for (const s of [5, 6, 7, 8.4]) if (at(t, s, dt)) { const o = new THREE.Mesh(boltG, boltM); o.position.set(vt.p.x + 5, floor + 14, vt.p.z - 8); scene.add(o); bolts.push({ o }); snd.launch(); fire.emit(o.position, V(), 0.2, 6, 0, [0.4, 0.9, 1], 0.9); } }
    if (t > 9.6 && t < 11) { W.armL.sh.rotation.x = -2.5 + ss(10.2, 10.6, t) * 2; W.armL.el.rotation.x = -0.2; if (at(t, 10.45, dt)) { sparks(V(P.x + 4, floor + 15, P.z + 5), 26); snd.smash(); it.flinch = 1; bump(0.6); } }
    pose.gun = ss(10.4, 11, t) * (1 - ss(12, 12.6, t)); if (t > 11 && t < 12) { if (at(t, 11, dt)) { snd.smash(); snd.thunder(); bump(1); } shootBeam(K, V(vt.p.x, floor + 14 - vt.down * 8, vt.p.z)); sparks(V(vt.p.x, floor + 14, vt.p.z), 5, [0.8, 0.4, 1]); vt.on = Math.random(); if (t > 11.2) vt.p.z += 13 * dt; }
    if (at(t, 11.8, dt)) wreck(vt); if (t > 11.8) { vt.on = 0; vt.down = ss(11.8, 12.8, t); if (at(t, 12.7, dt)) { dust(vt.p, 22, 12); snd.boom(); bump(0.7); } } if (at(t, 18.2, dt)) { snd.roar(); bump(0.8); }
    // Bravo Thunder charges both rail cannons and fires
    { const B = bt.J; face(bt, P, Math.min(1, dt * 2)); body(bt, 0, dt, T); const up = ss(12.2, 13.9, t) * (1 - ss(14.3, 14.8, t)); if (bt.on === 1) B.hot.emissiveIntensity = 1.6 + up * 5 + (up > 0.1 ? R(0.8) : 0); for (const [i, G] of B.guns.entries()) { G.rotation.x = lerp(0, 0.24, ss(12, 13, t) * bt.on); if (t > 14 && t < 14.4) { G.updateWorldMatrix(true, false); const a = G.localToWorld(G.tip.clone()), r = rails[i]; r.position.copy(a); r.lookAt(chest); r.scale.set(1 + R(0.2), 1 + R(0.2), a.distanceTo(chest)); r.visible = true; fire.emit(a, V(), 0.15, 5, 0, [0.4, 0.85, 1], 0.9); } }
      if (at(t, 12.2, dt)) snd.launch(); if (at(t, 14, dt)) { explode(chest, 2); snd.smash(); snd.thunder(); bump(1.2); it.flinch = 1; dust(P, 16, 12); } if (t > 14 && t < 15) it.p.z -= ss(14, 14.25, t) * 5 * (1 - ss(14.8, 15, t)); }
    { const g = ss(14.9, 15.5, t) * (1 - ss(16.5, 17, t)); pose.gun = Math.max(pose.gun, g); if (t > 15.5 && t < 16.5) { if (at(t, 15.5, dt)) { snd.smash(); snd.thunder(); bump(1); } shootBeam(K, V(bt.p.x, floor + 13 - bt.down * 8, bt.p.z)); sparks(V(bt.p.x, floor + 13, bt.p.z), 5, [0.8, 0.4, 1]); bt.on = Math.random(); if (t > 15.7) { bt.p.z += 9 * dt; bt.p.x += 5 * dt; } } if (at(t, 16.3, dt)) wreck(bt); if (t > 16.3) { bt.on = 0; bt.down = ss(16.3, 17.3, t); if (at(t, 17.2, dt)) { dust(bt.p, 22, 12); snd.boom(); bump(0.7); } } }
    for (let i = bolts.length - 1; i >= 0; i--) { const o = bolts[i].o, d = V().subVectors(chest, o.position), l = d.length(); o.position.addScaledVector(d.normalize(), 85 * dt); if (l < 5) { explode(o.position, 0.7); snd.boom(); it.flinch = 0.6; scene.remove(o); bolts.splice(i, 1); } }
    it.look = t < 8.8 ? cm.p : t < 12.4 ? vt.p : t < 17.2 ? bt.p : null; return pose;
  }
  // skipped: put everything where it would have ended up
  function finish(it) { off(); while (bolts.length) scene.remove(bolts.pop().o); for (const [m, x, z] of [[cm, -4.6, -36], [vt, 4.5, -31], [bt, 42, 3]]) { m.p.set(x, floor, z); m.down = 1; m.on = 0; } scene.attach(cm.J.head); cm.J.head.position.set(-6, floor + 1.2, -44); it.p.set(0, floor, -54); it.look = null; it.yaw = 0; }
  function rest(dt, T) { off(); for (const m of mates) body(m, 0, dt, T); }
  // the fallen mechs are solid. The player walks around each body. The infected mech is wider, so it goes around the whole pile and can't get stuck between two bodies.
  const box = new THREE.Box3();
  function lie() { // measure where the bodies ended up
    bodies = []; const b = mates.map(m => { m.J.root.updateWorldMatrix(true, true); const c = new THREE.Box3(); m.J.root.traverse(o => { if (o.isMesh && o.visible) { box.setFromObject(o); if (box.max.y > floor + 1) c.union(box); } }); const q = m.J.chest.getWorldPosition(V()).sub(m.p).setY(0).normalize(); bodies.push({ x: m.p.x, z: m.p.z, dx: q.x, dz: q.z, l: 17 }); return c; });
    piles = [b[0].union(b[1]), b[2]].map(c => ({ x: (c.min.x + c.max.x) / 2, z: (c.min.z + c.max.z) / 2, r: Math.max(c.max.x - c.min.x, c.max.z - c.min.z) / 2 }));
  }
  function solid(p, big) { if (!bodies) lie();
    const out = (x, z, r) => { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) || 0.01; if (d < r) { p.x = x + (dx || 0.01) / d * r; p.z = z + dz / d * r; } };
    if (big) for (const c of piles) out(c.x, c.z, c.r + 5); else for (const b of bodies) { const k = Math.min(b.l, Math.max(0, (p.x - b.x) * b.dx + (p.z - b.z) * b.dz)); out(b.x + b.dx * k, b.z + b.dz * k, 9); }
  }
  // arms and cannon of the infected mech, on top of the usual fighting pose
  function limbs(K, T, dt, { arm = 0, gun = 0, open = 0, rip = 0 }) {
    K.jaw.rotation.set(0, 0, T * (0.6 + gun)); K.jaw.scale.setScalar(1 + 0.12 * Math.sin(T * 5) + open * 0.25); K.gun.rotation.set(-0.12 * (1 - gun) + Math.sin(T * 1.7) * 0.03, 0, 0); K.gunHalo.scale.setScalar(4 + gun * 9); K.gunHalo.material.opacity = 0.3 + gun * 0.6; K.blue.emissiveIntensity = 1.6 + arm * 2 + Math.sin(T * 13) * 0.4; K.palmHalo.scale.setScalar(4 + arm * 5);
    const A = K.armR, B = K.armL; A.a.rotation.x = lerp(A.a.rotation.x, -1.42, arm); A.a.rotation.z = lerp(A.a.rotation.z, 0, arm); A.f.rotation.x = lerp(A.f.rotation.x, -0.1, arm); if (rip) { A.a.rotation.set(lerp(A.a.rotation.x, -1.5, rip), 0, lerp(A.a.rotation.z, -0.2, rip)); B.a.rotation.set(lerp(B.a.rotation.x, -1.5, rip), 0, lerp(B.a.rotation.z, 0.2, rip)); A.f.rotation.x = B.f.rotation.x = lerp(-0.7, -0.15, rip); }
    K.claws.forEach((k, i) => { const a = i / 5 * 6.28 + 0.3, q = -0.35 + arm * 0.45 + Math.sin(T * 2 + i) * 0.07; k.rotation.set(-Math.sin(a) * q, 0, Math.cos(a) * q); });
  }
  return { solid, get bodies() { return bodies; }, get piles() { return piles; }, reset, finish, show, patrol, duel, rest, limbs, off, shootBeam, mates };
}
