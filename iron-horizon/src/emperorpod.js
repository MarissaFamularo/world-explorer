// The Emperor Pod, from Patrick's picture (reference/campaign, plate 4): a black and gold tower with two red rings and four legs.
// Smooth armor plates only: no ribs and no hanging tendrils (Patrick: "that looks creepy").
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { loft } from './beastkit.js';
import { weld } from './mechkit.js';
import { addDetail } from './detail.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), PI = Math.PI;
const flat = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
const glow = (c, k) => new THREE.MeshStandardMaterial({ color: 0x0a0202, emissive: c, emissiveIntensity: k });
const metalM = (color, o, grain) => { const m = new THREE.MeshStandardMaterial({ color, ...o }); if (grain) addDetail(m, ...grain, true, 260); return m; };
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return g; };
const join = (...gs) => flat(mergeGeometries(gs.map(g => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; })));
const cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
const stretch = (m, a, b, r) => { const d = b.clone().sub(a), l = d.length() || 1; m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); };

export const CUT = 7; // how high above the ground the glowing neck of each leg is
export const LEGS = [0, 1, 2, 3].map(i => PI / 4 + i * PI / 2), REACH = 58, TALL = 82; // where the legs stand, and how high the middle of the pod is

export function makeEmperorPod() {
  const g = new THREE.Group(), body = new THREE.Group(), hull = new THREE.Group(); hull.w = [0, 0, 0]; g.add(body); body.add(hull);
  const black = metalM(0x4b4d56, { roughness: 0.5, metalness: 0.45, side: THREE.DoubleSide }, [0.16, 0.06, 0.4]), dark = metalM(0x17181d, { roughness: 0.6, metalness: 0.4 }), gold = metalM(0xb18a4a, { roughness: 0.35, metalness: 0.8 }), steel = metalM(0x7e8288, { roughness: 0.35, metalness: 0.8 }), red = glow(0xff1c0c, 2), slit = glow(0xff1c0c, 1.1);
  // the same plate all the way around: build it once facing forward, then turn copies of it
  const around = (n, off, build) => { for (let i = 0; i < n; i++) { const t = new THREE.Group(); t.w = [0, 0, 0]; build(t, i); for (const m of [...t.children]) { m.geometry = flat(m.geometry); m.geometry.rotateY(off + i * 2 * PI / n); hull.add(m); } } };
  const plate = (t, r, m = black) => loft(t, r, m, 6, 3), line = (t, pts, w, m = gold) => loft(t, pts.map((p, i) => [...p, i === pts.length - 1 ? w * 0.3 : w, i === pts.length - 1 ? w * 0.3 : w]), m, 5, 4);
  // the dark middle and the light inside it
  loft(hull, [[0, -26, 0, 0.5, 0.5], [0, -14, 0, 6, 6], [0, -2, 0, 10, 10], [0, 10, 0, 13, 13], [0, 22, 0, 10.5, 10.5], [0, 44, 0, 6.5, 6.5], [0, 58, 0, 2, 2]], dark, 20, 4);
  hull.add(new THREE.Mesh(at(cyl(5.8, 11.6, 34, 12), 0, 36, 0), slit)); hull.add(new THREE.Mesh(new THREE.SphereGeometry(6.4, 20, 14).translate(0, -13, 0), red));
  // belly: long plates that point down
  around(8, 0, t => { plate(t, [[0, 9, 11, 5.4, 1.6], [0, 0, 14, 6, 1.9], [0, -10, 11.4, 4, 1.5], [0, -23, 6, 0.2, 0.2]]); line(t, [[0, 6, 14], [0, -1, 16.4], [0, -10, 13.4], [0, -21, 7]], 0.42); }); around(4, 0, t => plate(t, [[0, -4, 8, 4, 1.4], [0, -16, 8.4, 3.2, 1.3], [0, -33, 3.4, 0.15, 0.15]]));
  // the wide brow with horns
  around(8, PI / 8, t => { plate(t, [[0, 27, 9, 5.2, 1.6], [0, 19, 15.5, 7.6, 2.2], [0, 11.5, 22, 6, 1.7], [0, 9, 28, 0.2, 0.2]]); line(t, [[0, 25.5, 11.6], [0, 19.6, 18], [0, 13, 23.4], [0, 9.4, 27.4]], 0.46); plate(t, [[0, 11, 13, 6.6, 1.4], [0, 6, 18, 5.6, 1.3], [0, 4.4, 22.5, 0.2, 0.2]]); });
  around(8, 0, t => { plate(t, [[0, 18, 14, 2, 1.6], [0, 21, 20.5, 1.2, 1], [0, 27, 25.4, 0.1, 0.1]]); t.add(new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 9).translate(0, 9.4, 17.6), red)); });
  // the tower: eight tall blades with red light between them, then four spikes on top
  around(8, PI / 8, t => { plate(t, [[0, 21, 12.6, 4, 1.7], [0, 32, 11, 3.6, 1.8], [0, 45, 8.4, 2.6, 1.5], [0, 56, 6, 0.3, 0.3]]); for (let i = 0; i < 4; i++) { const y = 26 + i * 6.4, r = 14.4 - i * 1.55, w = 3 - i * 0.4; line(t, [[-w, y + 3, r - 1.2], [0, y, r + 0.4], [w, y + 3, r - 1.2]], 0.3); } });
  around(4, 0, t => { plate(t, [[0, 40, 6.6, 2.7, 2], [0, 56, 6.4, 2.1, 1.6], [0, 68, 5.4, 1.2, 1], [0, 82, 3.4, 0.08, 0.08]]); line(t, [[0, 42, 8.8], [0, 56, 8.1], [0, 68, 6.5], [0, 80, 3.8]], 0.34); }); around(4, PI / 4, t => plate(t, [[0, 42, 5, 2, 1.6], [0, 56, 5, 1.5, 1.2], [0, 70, 4, 0.08, 0.08]]));
  // sockets for the legs
  for (const a of LEGS) { const s = Math.sin(a), c = Math.cos(a); hull.add(new THREE.Mesh(flat(at(cyl(5, 5, 7, 14), s * 14, -5, c * 14, 0, 0, PI / 2).rotateY(0)), dark)); }
  weld(hull);

  // two rings of light that turn opposite ways, with armor pieces riding on them
  const rings = [[45, 58, 1], [28, 34, -1]].map(([r, y, dir]) => { const o = new THREE.Group(); o.w = [0, 0, 0]; o.position.y = y; body.add(o); o.r = r; o.dir = dir; o.y0 = y; o.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.55, 8, 96).rotateX(PI / 2), red)); const n = 8, k = r / 45;
    for (let i = 0; i < n; i++) { const a = i * 2 * PI / n, s = Math.sin(a), c = Math.cos(a); if (i % 2) { o.add(new THREE.Mesh(flat(at(cyl(2 * k, 2 * k, 11 * k, 8), s * r, 0, c * r, PI / 2, a + PI / 2)), black)); for (const u of [-1, 1]) o.add(new THREE.Mesh(at(new THREE.SphereGeometry(1.5 * k, 10, 8), s * r + c * u * 5.7 * k, 0, c * r - s * u * 5.7 * k), red)); } else { const h = new THREE.Shape([[-1.1, 11], [1.5, 7], [2.2, 0], [1.5, -7], [-1.1, -11], [-1.8, 0]].map(p => new THREE.Vector2(p[0] * k * 1.3, p[1] * k))); o.add(new THREE.Mesh(flat(at(new THREE.ExtrudeGeometry(h, { depth: 4.4 * k, bevelSize: 0.4, bevelThickness: 0.4, bevelSegments: 1 }).translate(0, 0, -2.2 * k), s * r, 0, c * r, 0, a - PI / 2)), black)); o.add(new THREE.Mesh(at(new THREE.SphereGeometry(1.9 * k, 12, 9), s * (r - 2.6 * k), 0, c * (r - 2.6 * k)), red)); } }
    weld(o); return o; });

  // ---- legs ---- made of parts one unit long that stretch between the joints: hip, elbow, knee, ankle, neck, foot
  const segA = join(cyl(0.9, 1.05, 1, 8), at(cyl(1.2, 1, 0.3, 8), 0, 0.2, 0), at(cyl(1.1, 1.2, 0.24, 8), 0, -0.26, 0)), segB = join(cyl(0.95, 1, 1, 7), at(cyl(1.25, 1.1, 0.34, 7), 0, 0.24, 0), at(cyl(1.2, 1, 0.3, 7), 0, -0.18, 0)), segC = join(cyl(1.15, 0.72, 0.98, 7), at(cyl(1.5, 1.2, 0.26, 7), 0, 0.33, 0), at(cyl(1.38, 1.06, 0.22, 7), 0, 0.08, 0), at(cyl(1.22, 0.92, 0.2, 7), 0, -0.16, 0)), segD = join(cyl(1, 0.8, 1, 8), at(cyl(1.36, 1, 0.5, 8), 0, 0.2, 0));
  const disc = join(at(cyl(1, 1, 1.9, 18), 0, 0, 0, 0, 0, PI / 2), at(cyl(0.62, 0.62, 2.3, 14), 0, 0, 0, 0, 0, PI / 2)), spikeG = (() => { const t = new THREE.Group(); t.w = [0, 0, 0]; loft(t, [[0, -3, 1.6, 3.2, 1.6], [0, 5, 2.6, 2.8, 1.5], [0, 14, 0.6, 0.15, 0.15]], black, 6, 3); return flat(t.children[0].geometry); })();
  const toe = a => { const q = new THREE.Group(); q.w = [0, 0, 0]; loft(q, [[0, 3.4, 2, 1.7, 1.5], [0, 2.6, 5.4, 1.6, 1.4], [0, 0.2, 9.6, 0.15, 0.15]], black, 6, 3); const e = flat(q.children[0].geometry); e.rotateY(a); return e; }, footG = join(at(cyl(3, 4.6, 3.8, 8), 0, 1.9, 0), toe(0), toe(PI / 2), toe(-PI / 2), toe(PI));
  const hoseG = join(...[0, 1, 2, 3, 4, 5].map(i => at(cyl(0.27, 0.27, 1, 7), Math.sin(i * PI / 3) * 0.62, 0, Math.cos(i * PI / 3) * 0.62)), cyl(0.42, 0.42, 1, 8)), hoop = new THREE.TorusGeometry(1, 0.09, 6, 7).rotateX(PI / 2);
  const wires = [0, 1, 2].map(i => i * 2.094);
  const legs = LEGS.map(a => { const mk = (q, m) => { const o = new THREE.Mesh(q, m); g.add(o); return o; }, neckM = glow(0xff2408, 1.6); return { a, A: mk(segA, black), B: mk(segB, black), C: mk(segC, black), D: mk(segD, black), foot: mk(footG, black), neck: mk(hoseG, neckM), hoops: [0, 1, 2].map(() => mk(hoop, gold)), bands: [0, 1].map(() => mk(new THREE.TorusGeometry(1, 0.13, 8, 22).rotateX(PI / 2), gold)), elbow: mk(disc, steel), knee: mk(disc, steel), ankle: mk(disc, steel), spike: mk(spikeG, black), wires: wires.map(() => mk(cyl(1, 1, 1, 6), slit)), neckM, cut: 0, stump: 0, hp: 1, home: V(Math.sin(a) * REACH, 0, Math.cos(a) * REACH), f: V(), P: { hip: V(), elbow: V(), knee: V(), ankle: V(), neck: V() }, fall: V(), side: V() }; });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); body.updateMatrixWorld();

  return { g, body, rings, legs, red, slit, power: 1,
    // put one leg in place. L.f = where its foot is. After the cut, L.fall is the direction and L.cut (0 to 1) how far the lower part has tipped over
    leg(L, T) {
      const s = Math.sin(L.a), c = Math.cos(L.a), out = V(s, 0, c), P = L.P, f = L.f, d = f.clone().sub(L.home), H = body.position.y, gone = L.cut > 0;
      P.hip.set(s * 14, -5, c * 14).applyMatrix4(body.matrix); const hang = gone ? Math.min(1, L.cut * 1.6) : 0;
      P.elbow.copy(P.hip).addScaledVector(out, 15 - hang * 4).setY(Math.max(4.8, P.hip.y - 7 - hang * 9)); P.elbow.addScaledVector(d, 0.2 * (1 - hang));
      const kn = V(s * 47, H + 12, c * 47).addScaledVector(d, 0.5), an = V(s * 56, 27 + f.y, c * 56).addScaledVector(d.clone().setY(0), 0.92), ne = V(f.x, f.y + CUT + 2.4, f.z);
      if (!gone) { P.knee.copy(kn); P.ankle.copy(an); P.neck.copy(ne); L.k0 = kn.clone(); L.a0 = an.clone(); L.n0 = ne.clone(); }
      else { // the lower part turns around the place where it was cut, all in one piece, and the upper part hangs
        const u = L.cut * L.cut, ax = V(L.fall.z, 0, -L.fall.x), base = V(L.n0.x, 0, L.n0.z), kv = L.k0.clone().sub(base), all = PI / 2 - 0.06 - Math.atan2(kv.dot(L.fall), kv.y), turn = p => { const q = p.clone().sub(base).applyAxisAngle(ax, u * all); q.y = Math.max(q.y, u * 4.6); return q.add(base); }; P.knee.copy(turn(L.k0)); P.ankle.copy(turn(L.a0)); P.neck.copy(turn(L.n0)); }
      const tip = gone ? P.elbow.clone().addScaledVector(out, 6 - hang * 2).setY(P.elbow.y + 20 - hang * 44) : P.knee; if (gone && tip.y < 4.5) { tip.addScaledVector(out, Math.min(20, (4.5 - tip.y) * 0.9)); tip.y = 4.5; } // the loose end of the upper part
      stretch(L.A, P.hip, P.elbow, 4.1); stretch(L.B, P.elbow, tip, 4.3); stretch(L.C, P.ankle, P.knee, 4.4); stretch(L.D, P.neck, P.ankle, 3.6); L.hoops.forEach((h, i) => { const u = [0.2, 0.52, 0.8][i]; h.position.lerpVectors(P.ankle, P.knee, u); h.quaternion.copy(L.C.quaternion); h.scale.setScalar([4.5, 5.6, 6.7][i]); });
      L.elbow.position.copy(P.elbow); L.knee.position.copy(P.knee); L.ankle.position.copy(P.ankle); L.elbow.scale.setScalar(4.7); L.knee.scale.setScalar(5.2); L.ankle.scale.setScalar(4.5); for (const q of [L.elbow, L.knee, L.ankle]) q.rotation.set(0, L.a, 0);
      const dir = P.knee.clone().sub(P.ankle).normalize(); L.spike.position.copy(P.knee); L.spike.quaternion.setFromUnitVectors(UP, dir).multiply(new THREE.Quaternion().setFromAxisAngle(UP, L.a)); L.foot.position.copy(f); L.foot.rotation.set(0, L.a, 0);
      const lo = V(f.x, f.y + 3.6, f.z); L.neck.visible = !gone; L.foot.visible = true; stretch(L.neck, lo, gone ? lo.clone().setY(lo.y + 2) : P.neck, 2.7); L.bands.forEach((b, i) => { b.position.copy(i && !gone ? P.neck : lo); b.scale.setScalar(3.1); b.visible = !i || !gone; });
      // red wires down the front of the leg
      const sd = V(c, 0, -s); L.wires.forEach((w, i) => { const x = (i - 1) * 2.4, A = P.ankle.clone().addScaledVector(sd, x).addScaledVector(out, -3), B = P.ankle.clone().lerp(P.knee, 0.8).addScaledVector(sd, x * 1.5).addScaledVector(out, -5.2); w.visible = !gone; if (!gone) stretch(w, A, B, 0.42); });
      L.neckM.emissiveIntensity = (1.5 + Math.sin(T * 6 + L.a) * 0.5 + (L.hit || 0) * 5) * this.power;
    },
    live(T) { rings.forEach(r => { r.rotation.y = T * 0.28 * r.dir * this.power; }); red.emissiveIntensity = (2 + Math.sin(T * 3) * 0.4) * this.power; slit.emissiveIntensity = (1.1 + Math.sin(T * 2) * 0.3) * this.power; } };
}
