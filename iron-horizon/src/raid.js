// PvP: two Tripods walk in during the fight and shoot blue heat rays at whichever mech is closest.
import * as THREE from 'three';
import { makeTripod } from './tripod.js';
import { NUMBERS as N } from './numbers.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), { clamp, lerp } = THREE.MathUtils;
const FLOOR = -4.6, SPLASH = 9; // SPLASH = how close to the burning spot a mech gets hurt

export function makeRaid({ scene, snd, say, bump, splash, smoke, hurt }) {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const tubeG = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true), glow = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const rayM = [[0xffffff, 1, 0.35], [0x52b4ff, 0.75, 0.9], [0x1a5cff, 0.35, 1.9]].map(([c, o, r]) => ({ m: glow(c, o), r }));
  const ringM = new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const walkers = [[1, 1.15], [0, 1.6]].map(([kind, k], i) => { const o = new THREE.Group(); g.add(o); const look = makeTripod(o, kind), w = { o, look, k, i, p: V(), yaw: 0, ph: 0, step: -1, glow: 0, eye: V(), spot: V(), dir: V(), m: 0, t: 0, who: null, body: look.body };
    w.legs = [1.05, -1.05, Math.PI].map(a => ({ a, from: V(), foot: V(), to: V() }));
    w.ray = rayM.map(({ m, r }) => { const q = new THREE.Mesh(tubeG, m); q.r = r; q.visible = false; g.add(q); return q; }); w.hot = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), glow(0x6cc0ff, 0.6)); w.hot.visible = false; g.add(w.hot);
    w.ring = new THREE.Mesh(new THREE.RingGeometry(SPLASH - 1.2, SPLASH, 40).rotateX(-Math.PI / 2), ringM); w.ring.visible = false; g.add(w.ring); return w; });
  const home = (w, L, out) => out.set(w.p.x + Math.sin(L.a + w.yaw) * w.look.R * w.k, FLOOR, w.p.z + Math.cos(L.a + w.yaw) * w.look.R * w.k);

  function walk(w, dt, T, goal, stop) { // one leg steps at a time
    const d = goal.clone().sub(w.p).setY(0), l = d.length() || 1, speed = l > stop ? N.raidSpeed : 0; d.multiplyScalar(1 / l); w.p.addScaledVector(d, speed * dt); w.yaw = Math.atan2(d.x, d.z);
    w.ph += speed ? dt * 1.15 : 0; const cur = Math.floor(w.ph) % 3, f = w.ph % 1; if (cur !== w.step) { w.step = cur; const L = w.legs[cur]; L.from.copy(L.foot); home(w, L, L.to).addScaledVector(d, speed * 1.5); }
    const H = w.look.H * w.k + Math.sin(w.ph * 6.28) * 0.6 + FLOOR; w.body.position.set(w.p.x, H, w.p.z); w.body.rotation.set(0.05, w.yaw, Math.sin(w.ph * 2.1) * 0.05); w.body.scale.setScalar(w.k); w.eye.copy(w.look.eye).applyEuler(w.body.rotation).multiplyScalar(w.k).add(w.body.position); w.look.live(T, w.glow);
    w.legs.forEach((L, j) => { if (j === cur && speed) { const e = f * f * (3 - 2 * f); L.foot.lerpVectors(L.from, L.to, e); L.foot.y = lerp(FLOOR, FLOOR, e) + Math.sin(f * Math.PI) * 7 * w.k; if (f + dt * 1.15 >= 1) { snd.step(); splash(L.foot, 12, 10); bump(0.12); } } w.look.leg(j, w, L, H); });
  }
  const hide = w => { w.m = 0; w.t = 0; w.glow = 0; for (const q of w.ray) q.visible = false; w.hot.visible = w.ring.visible = false; };

  return {
    walkers, get on() { return g.visible; },
    start(river) { // they come from two sides, or up the river when there are hills on both sides
      const a = Math.random() * 6.28; for (const w of walkers) { const b = river ? w.i * 0.7 - 0.35 : a + w.i * 2.4; w.p.set(Math.sin(b) * 150, 0, Math.cos(b) * 150); w.yaw = b + Math.PI; w.ph = w.i * 0.5; w.step = -1; hide(w); w.t = -w.i * 1.6; for (const L of w.legs) { home(w, L, L.foot); L.to.copy(L.foot); L.from.copy(L.foot); } }
      g.visible = true; snd.horn3(); bump(0.5); say('The Tripods are here. Watch for the blue ring and walk out of it.', 4.5);
    },
    stop() { g.visible = false; walkers.forEach(hide); },
    // solid: mechs can't walk through a leg
    solid(p) { if (g.visible) for (const w of walkers) for (const L of w.legs) { const dx = p.x - L.foot.x, dz = p.z - L.foot.z, d = Math.hypot(dx, dz) || 0.01, r = 5 + 2.2 * w.k; if (d < r) { p.x = L.foot.x + dx / d * r; p.z = L.foot.z + dz / d * r; } } },
    tick(dt, T, players, fighting) {
      if (!g.visible) return;
      for (const w of walkers) {
        const near = players.filter(q => q.hp > 0).sort((a, b) => a.p.distanceTo(w.p) - b.p.distanceTo(w.p))[0] || players[0]; if (!w.m) w.who = near; const other = walkers[1 - w.i];
        const goal = w.who.p.clone(); if (w.p.distanceTo(other.p) < 55) goal.copy(w.p).multiplyScalar(2).sub(other.p); walk(w, dt, T, goal, w.p.distanceTo(other.p) < 55 ? 0 : 62); w.t += dt;
        const D = Math.hypot(w.who.p.x - w.p.x, w.who.p.z - w.p.z);
        if (w.m === 0) { if (w.t > N.raidWait && D < 105 && fighting) { w.m = 1; w.t = 0; w.spot.copy(w.who.p).setY(FLOOR + 5.6); snd.charge(); } }
        else if (w.m === 1) { if (w.t < N.raidCharge * 0.55) w.spot.lerp(V(w.who.p.x, FLOOR + 5.6, w.who.p.z), 1 - Math.exp(-6 * dt)); if (w.t > N.raidCharge) { w.m = 2; w.t = 0; w.hits = new Set(); snd.laser(); bump(0.6); } } // the ring stops following you, then the ray burns that place
        else if (w.t > 1) hide(w);
        const on = w.m === 2; if (on) { smoke.emit(w.spot, V((Math.random() - 0.5) * 14, 14, (Math.random() - 0.5) * 14), 1.2, 3, 7, [0.75, 0.82, 0.88], 0.45); if (Math.random() < 0.5) splash(w.spot, 3, 14); if (fighting) for (const q of players) if (!w.hits.has(q) && Math.hypot(q.p.x - w.spot.x, q.p.z - w.spot.z) < SPLASH) { w.hits.add(q); w.dir.copy(q.p).sub(w.p).setY(0).normalize(); hurt(q, w.dir.clone()); } }
        w.glow += ((w.m ? 1 : 0) - w.glow) * (1 - Math.exp(-6 * dt)); w.ring.visible = w.m > 0; w.ring.position.copy(w.spot); w.ring.scale.setScalar(w.m === 1 ? lerp(1.8, 1, clamp(w.t / N.raidCharge, 0, 1)) : 1); w.hot.visible = w.m > 0; w.hot.position.copy(w.eye); w.hot.scale.setScalar(w.m === 1 ? 0.6 + 3 * w.t / N.raidCharge : 3.6);
        const d = w.spot.clone().setY(FLOOR + 4).sub(w.eye), l = d.length(); d.multiplyScalar(1 / l); for (const q of w.ray) { q.visible = on; if (on) { const r = q.r * (1 + 0.18 * Math.sin(T * 60)); q.position.copy(w.eye).addScaledVector(d, l / 2); q.scale.set(r, l, r); q.quaternion.setFromUnitVectors(UP, d); } }
      }
    },
  };
}
