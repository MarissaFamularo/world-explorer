// Tools for building a mech from a design sheet: trace a shape on the front, side or back view, then give it depth.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { metalMaps } from './surface.js';
export const paint = (color, o = {}) => new THREE.MeshStandardMaterial({ color, ...metalMaps(), roughness: 0.6, metalness: 0.3, ...o });
export const steel = color => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.8 });
export const light = (color, k) => new THREE.MeshStandardMaterial({ color: 0, emissive: color, emissiveIntensity: k });
export const mirror = p => [...p, ...p.slice().reverse().map(([x, y]) => [-x, y])]; // right half -> whole shape

// A joint remembers where it is on the sheet (w), so parts can be placed by sheet position and still bend with the joint.
export function joint(parent, x, y, z) { const g = new THREE.Group(), p = parent.w || [0, 0, 0]; g.w = [x, y, z]; g.position.set(x - p[0], y - p[1], z - p[2]); parent.add(g); return g; }
function put(j, g, mat, warp) {
  const p = g.attributes.position; if (warp) for (let i = 0; i < p.count; i++) { const v = warp(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, v[0], v[1], v[2]); }
  g.translate(-j.w[0], -j.w[1], -j.w[2]); if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); j.add(m); return m;
}
// slab: pts are [across, up]. a..b is how deep it goes. f and k shrink the near and far faces, bev cuts the edges.
function slab(pts, a, b, { f = 0.9, k = 0.9, bev = 0.1 } = {}) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.02, b - a - 2 * bev), bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelOffset: -bev, bevelSegments: 1, steps: 1 });
  g.translate(0, 0, a + bev); let cx = 0, cy = 0; for (const p of pts) { cx += p[0] / pts.length; cy += p[1] / pts.length; }
  const p = g.attributes.position, m = (a + b) / 2; for (let i = 0; i < p.count; i++) { const q = p.getZ(i) > m ? f : k; p.setX(i, cx + (p.getX(i) - cx) * q); p.setY(i, cy + (p.getY(i) - cy) * q); }
  return g;
}
export function front(j, s, pts, z0, z1, mat, o = {}) { return put(j, slab(pts.map(([x, y]) => [x * s, y]), z0, z1, o), mat, o.warp); }
export function side(j, s, pts, x0, x1, mat, o = {}) { // pts are [z, up], x0..x1 goes outward
  const g = slab(pts.map(([z, y]) => [-z * s, y]), x0, x1, o); g.rotateY(s * Math.PI / 2); return put(j, g, mat, o.warp);
}
export function drum(j, x0, x1, y, z, r, mat, n = 16) { const g = new THREE.CylinderGeometry(r, r, Math.abs(x1 - x0), n); g.rotateZ(Math.PI / 2); g.translate((x0 + x1) / 2, y, z); return put(j, g, mat); }
export function tube(j, a, b, r0, r1, mat, n = 14) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r1, r0, d.length(), n);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...A.add(B).multiplyScalar(0.5).toArray()); return put(j, g, mat);
}
export function ball(j, x, y, z, r, mat) { const g = new THREE.SphereGeometry(r, 14, 10); g.translate(x, y, z); return put(j, g, mat); }
export function words(j, text, x, y, z, w, rx = 0, ry = 0, rz = 0, color = '#3a4550') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 80; const g = c.getContext('2d'); g.fillStyle = color; g.font = 'bold 72px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 42);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 80 / 256), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(x - j.w[0], y - j.w[1], z - j.w[2]); m.rotation.set(rx, ry, rz); m.userData.keep = true; j.add(m); return m;
}
// Glue parts that share a joint and a paint into one piece, so the iPad has less to draw.
export function weld(root) {
  const groups = []; root.traverse(o => o.isGroup && groups.push(o));
  for (const g of groups) { const by = new Map(); for (const m of g.children) if (m.isMesh && !m.userData.keep) by.has(m.material) ? by.get(m.material).push(m) : by.set(m.material, [m]);
    for (const [mat, ms] of by) if (ms.length > 1) { const one = new THREE.Mesh(mergeGeometries(ms.map(m => { const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry; if (!mat.map) q.deleteAttribute('uv'); return q; })), mat); for (const m of ms) { g.remove(m); m.geometry.dispose(); } g.add(one); } }
}
