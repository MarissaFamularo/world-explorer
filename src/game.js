// WORLD EXPLORER — a game by Patrick.
// Jack Cooper explores the plains, mines ore, grabs samples from Grass Titans,
// researches them back at camp, and builds better tech.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { JACK, GRASS_TITAN, ORE, UNLOCKS, POWER_SUIT, BABY_THUNDERCLAW as BABY, SEA_MONSTERS as SEA, SURVIVORS as SURV, SPACE as SPC, TRIPODS as TRI, LAVANAC as LAVA, CRAWLERS as CRAWL, HUNGER, MECH, ARMY, TAMING, SUB, PLASMAZILLA as PZ, DAY_NIGHT as DN, OUTPOSTS as OUTP, ERUPTION as ERUPT, HAVEN_ATTACK as HAVEN, HOLLOW_EARTH as HOLLOW, APE, FALLOUT, NEW_TITANS, MARS, CITADEL, STARZILLA as STAR, TRIPOD_PRISON as TPR, MARTIAN_RESCUE as MRS, PHOBOS as PHO, PANDORA as PAN, SCATTERED as SC7, JAMES_McCULLEN as JMC, ATMOSPHERES as ATMO, ATMO_TITANS as ATT, BLACK_HOLE as BHC, DOOMSDAY as DSC, IRON_TIDE as ITC, BIG_RIP as BRC, RED_RETURNS as RRC, NEXT_RIP as NRC, RING as RGC, NYMUS as NYC, SHOOTING_STAR as SSC, INFINITE as INFC, SANDWORM as SWC, CHRISTMAS as XMC, WINTER_OBBY as OBC, SKI as SKC, TRI_ZONES as TZ, FIRE_MECHS as FM, WEATHER as WX, WALKING_HIVE as WH, COOPER as CP, VENTURE as VS, TITANIUM as TI, BABY_UNKHON as BU, PLANET_4547G as PG, UTRA as UT, EVIL_STARZILLA as ES, WAKING as WK } from './patrick.js';

// ---------------------------------------------------------------- setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#9fd3f5');
scene.fog = new THREE.Fog('#bfe0f2', 140, 520);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 1200);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const hemi = new THREE.HemisphereLight('#dff3ff', '#6b8a3a', 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff4d6', 2.2);
sun.position.set(80, 140, 40);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 10, far: 400 });
scene.add(sun, sun.target);

const rand = (a, b) => a + Math.random() * (b - a);

// ---------------------------------------------------------------- terrain + BIOMES
// The plains are in the middle. Around them: frozen land (north), desert (east),
// volcano land (south), jungle (west). Ocean all around the outside edge.
const HALF = 350;            // the plains area
const PLAINS_R = 300;        // where the plains end and other biomes start
const SHORE_R = 680;         // where the land ends and the ocean starts
const WATER_Y = -3;
const BIOMES = {
  ice:     { angle: -Math.PI / 2, name: 'Frozen Land', emoji: '🧊', fog: '#dfeaf5' },
  desert:  { angle: 0,            name: 'Desert',      emoji: '🏜️', fog: '#f2dfb5' },
  volcano: { angle: Math.PI / 2,  name: 'Volcano Land',emoji: '🌋', fog: '#8a7a74' },
  jungle:  { angle: Math.PI,      name: 'Jungle',      emoji: '🌴', fog: '#a9cf9a' },
};
const VOLCANO = { x: 0, z: 520 };
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// how much of each biome is at this spot (0 to 1)
function biomeWeights(x, z) {
  const r = Math.hypot(x, z), out = smooth(PLAINS_R - 30, PLAINS_R + 50, r);
  const a = Math.atan2(z, x);
  const w = {}; let sum = 0;
  for (const k in BIOMES) { const c = Math.max(0, Math.cos(a - BIOMES[k].angle)); w[k] = c ** 6; sum += w[k]; }
  for (const k in w) w[k] = w[k] / sum * out;
  w.plains = 1 - out;
  return w;
}
const wasteRefs = { mats: [] }; // things that change color when the world becomes a WASTELAND
const ISL = { x: 3200, z: 0, R: 300 }; // the NEW ISLAND (far away across the sea)
function islandHeight(x, z) {
  const dx = x - ISL.x, dz = z - ISL.z, r = Math.hypot(dx, dz);
  let h = 6 + Math.sin(dx * 0.02) * 3 + Math.cos(dz * 0.025) * 2.5 + Math.max(0, 1 - Math.hypot(dx - 120, dz + 90) / 90) * 30;
  if (Math.hypot(dx + 80, dz - 120) < 45) h -= (45 - Math.hypot(dx + 80, dz - 120)) * 0.35; // a little lagoon
  h -= smooth(ISL.R - 60, ISL.R + 20, r) * (h + 14);
  return h;
}
const HOL = { x: 3200, z: 3000, R: 460 }; // HOLLOW EARTH (deep under the island; in the game it is far away so you can't see it)
function hollowHeight(x, z) {
  const dx = x - HOL.x, dz = z - HOL.z, r = Math.hypot(dx, dz);
  let h = 4 + (Math.sin(dx * 0.025) * 7 + Math.cos(dz * 0.02) * 6 + Math.sin((dx - dz) * 0.06) * 2) * smooth(45, 110, r);
  h += smooth(HOL.R - 140, HOL.R, r) * 140; // the walls of the world curve up
  return h;
}
const inHollowAt = (x, z) => x > 2400 && z > 2000;
const INSIDE = { x: -3000, z: -3000, R: 40 }; // the room inside a factory titan
const inFactoryAt = (x, z) => x < -2400 && z < -2400;
const NW = { x: -3200, z: 3200, R: 450 }; // THE NEW WORLD through Hardin's portal (Patrick, Dec 14)
const inNewWorldAt = (x, z) => x < -2400 && z > 2400;
const RW = { x: -3200, z: 0, R: 300, RR: 520 }; // THE RING (pod 0.3, Patrick, Dec 17): you stand on the inside, it curves up into the sky
const inRingAt = (x, z) => x < -2400 && z > -2000 && z < 2000;
function ringHeight(x, z) { const dx = Math.min(Math.abs(x - RW.x), RW.RR - 5), dz = Math.abs(z - RW.z); return RW.RR - Math.sqrt(RW.RR * RW.RR - dx * dx) + 1.2 + Math.sin(x * 0.05) * 0.6 + Math.cos(z * 0.043) * 0.6 + Math.max(0, dz - RW.R + 30) * 0.9; }
function randHollow(minR = 90, maxR = HOL.R - 150) { const a = Math.random() * Math.PI * 2, r = rand(minR, maxR); return [HOL.x + Math.cos(a) * r, HOL.z + Math.sin(a) * r]; }
function biomeAt(x, z) {
  if (inHollowAt(x, z)) return 'hollow';
  if (inFactoryAt(x, z) || inNewWorldAt(x, z) || inRingAt(x, z)) return 'plains';
  if (x > 2400) return Math.hypot(x - ISL.x, z - ISL.z) < ISL.R ? 'island' : 'ocean';
  const w = biomeWeights(x, z);
  if (Math.hypot(x, z) > SHORE_R) return 'ocean';
  let best = 'plains'; for (const k in w) if (w[k] > w[best]) best = k;
  return best;
}
function heightAt(x, z) {
  if (inHollowAt(x, z)) return hollowHeight(x, z);
  if (inNewWorldAt(x, z)) { const r = Math.hypot(x - NW.x, z - NW.z); return 6 + Math.sin(x * 0.02) * 5 + Math.cos(z * 0.017) * 4 + Math.sin((x - z) * 0.045) * 1.5 + Math.max(0, r - NW.R + 60) * 0.8; }
  if (inFactoryAt(x, z)) return 2;
  if (inRingAt(x, z)) return ringHeight(x, z);
  if (x > 2400) return islandHeight(x, z);
  const w = biomeWeights(x, z);
  // Plains: mostly flat, with long gentle rolling hills.
  const plains = 7 + Math.sin(x * 0.012) * 4 + Math.cos(z * 0.015) * 3.5 +
    Math.sin((x + z) * 0.03) * 1.2 + Math.cos(x * 0.05 - z * 0.04) * 0.6;
  // Desert: sand dunes made by the wind
  const desert = Math.sin(x * 0.035 + Math.sin(z * 0.02) * 2) * 6 + 4;
  // Frozen land: icy mountains
  const ice = Math.abs(Math.sin(x * 0.018) * Math.cos(z * 0.021)) * 40 + Math.abs(Math.sin(x * 0.05 + z * 0.04)) * 8;
  // Volcano land: rough rock, plus ONE giant volcano with a crater on top
  const dv = Math.hypot(x - VOLCANO.x, z - VOLCANO.z);
  const cone = Math.max(0, 1 - dv / 170) * 95 - (dv < 22 ? (22 - dv) * 1.6 : 0);
  const volcano = Math.sin(x * 0.06) * Math.cos(z * 0.05) * 3 + cone + 2;
  // Jungle: bumpy hills
  const jungle = Math.sin(x * 0.03) * Math.cos(z * 0.035) * 8 + 4;
  let h = plains * w.plains + desert * w.desert + ice * w.ice + volcano * w.volcano + jungle * w.jungle;
  // the land slopes down into the ocean at the edge
  const r = Math.hypot(x, z);
  h -= smooth(SHORE_R - 40, SHORE_R + 30, r) * (h + 14);
  return h;
}
const BIOME_COLORS = { plains: '#6f9a3a', desert: '#e2c27a', ice: '#e9f1f7', volcano: '#4a3f3b', jungle: '#2f6b2a' };
{
  const geo = new THREE.PlaneGeometry(1500, 1500, 300, 300);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = [];
  const c = new THREE.Color(), tmpC = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const h = heightAt(x, z);
    pos.setY(i, h);
    const w = biomeWeights(x, z);
    c.setRGB(0, 0, 0);
    for (const k in BIOME_COLORS) c.add(tmpC.set(BIOME_COLORS[k]).multiplyScalar(w[k]));
    const n = Math.sin(x * 0.21) * Math.cos(z * 0.17) * 0.06;
    c.offsetHSL(0, 0, n + h * 0.002);
    // lava glows near the volcano top, sand on the beach
    const dv = Math.hypot(x - VOLCANO.x, z - VOLCANO.z);
    if (dv < 26) c.set('#ff5a1f');
    if (h < 1.5 && Math.hypot(x, z) > SHORE_R - 60) c.set('#e8d9a6');
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  ground.receiveShadow = true; wasteRefs.ground = ground;
  scene.add(ground);
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshLambertMaterial({ color: '#2a7fb8', transparent: true, opacity: 0.85 }));
  ocean.rotation.x = -Math.PI / 2; ocean.position.y = WATER_Y; wasteRefs.ocean = ocean;
  scene.add(ocean);
  // lava glow in the crater
  const lava = new THREE.PointLight('#ff6a2a', 4000, 160);
  lava.position.set(VOLCANO.x, heightAt(VOLCANO.x, VOLCANO.z) + 20, VOLCANO.z);
  scene.add(lava);
  const lavaPool = new THREE.Mesh(new THREE.CircleGeometry(20, 24), new THREE.MeshBasicMaterial({ color: '#ff7b1c' }));
  lavaPool.rotation.x = -Math.PI / 2; lavaPool.position.set(VOLCANO.x, heightAt(VOLCANO.x, VOLCANO.z) + 4, VOLCANO.z);
  scene.add(lavaPool);
  // smoke puffs above the volcano
  const smokeM = new THREE.MeshLambertMaterial({ color: '#777', transparent: true, opacity: 0.6 });
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(rand(8, 14), 8, 6), smokeM);
    p.position.set(VOLCANO.x + rand(-10, 10), lavaPool.position.y + 20 + i * 14, VOLCANO.z + rand(-10, 10));
    scene.add(p);
  }
}
// a random spot on the plains (not too close to camp)
function randPlains(minR = SURV.citySize + 12, maxR = PLAINS_R - 20) {
  const a = Math.random() * Math.PI * 2, r = rand(minR, maxR);
  return [Math.cos(a) * r, Math.sin(a) * r];
}
// a random spot anywhere on land
function randLand(minR = SURV.citySize + 12) {
  const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (SHORE_R - 50);
  return r < minR ? randLand(minR) : [Math.cos(a) * r, Math.sin(a) * r];
}

const clampWorld = v => Math.max(-SHORE_R, Math.min(v > 2000 ? ISL.x + ISL.R + 200 : SHORE_R, v));
function keepOnLand(p, maxR = SHORE_R - 25) {
  if (inRingAt(p.x, p.z)) { const m = RW.R - 20; p.x = Math.max(RW.x - m, Math.min(RW.x + m, p.x)); p.z = Math.max(RW.z - m, Math.min(RW.z + m, p.z)); return; }
  if (inNewWorldAt(p.x, p.z)) { const dx = p.x - NW.x, dz = p.z - NW.z, r = Math.hypot(dx, dz), m = NW.R - 30; if (r > m) { p.x = NW.x + dx * m / r; p.z = NW.z + dz * m / r; } return; }
  if (inFactoryAt(p.x, p.z)) { const dx = p.x - INSIDE.x, dz = p.z - INSIDE.z, r = Math.hypot(dx, dz), m = INSIDE.R - 3; if (r > m) { p.x = INSIDE.x + dx * m / r; p.z = INSIDE.z + dz * m / r; } return; }
  if (inHollowAt(p.x, p.z)) { const dx = p.x - HOL.x, dz = p.z - HOL.z, r = Math.hypot(dx, dz), m = HOL.R - 60; if (r > m) { p.x = HOL.x + dx * m / r; p.z = HOL.z + dz * m / r; } return; }
  if (p.x > 2000) { const dx = p.x - ISL.x, dz = p.z - ISL.z, r = Math.hypot(dx, dz), m = ISL.R + 150; if (r > m) { p.x = ISL.x + dx * m / r; p.z = ISL.z + dz * m / r; } return; }
  const r = Math.hypot(p.x, p.z); if (r > maxR) { p.x *= maxR / r; p.z *= maxR / r; } }

// ---------------------------------------------------------------- tall grass (hiding spots)
const grassPatches = [];
{
  const blade = new THREE.ConeGeometry(0.18, 2.4, 3);
  blade.translate(0, 1.2, 0);
  const mat = new THREE.MeshLambertMaterial({ color: '#7fa83a' }); wasteRefs.grass = mat;
  const count = 9000;
  const mesh = new THREE.InstancedMesh(blade, mat, count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const col = new THREE.Color();
  for (let i = 0; i < 34; i++) {
    let x, z;
    [x, z] = randPlains(SURV.citySize + 20, PLAINS_R - 30);
    grassPatches.push({ x, z, r: rand(9, 18) });
  }
  for (let i = 0; i < count; i++) {
    const g = grassPatches[i % grassPatches.length];
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * g.r;
    p.set(g.x + Math.cos(a) * r, 0, g.z + Math.sin(a) * r);
    p.y = heightAt(p.x, p.z) - 0.1;
    q.setFromEuler(new THREE.Euler(rand(-0.25, 0.25), rand(0, 6.3), rand(-0.25, 0.25)));
    const h = rand(0.7, 1.3);
    s.set(1, h, 1);
    m.compose(p, q, s);
    mesh.setMatrixAt(i, m);
    col.setHSL(rand(0.17, 0.24), 0.5, rand(0.35, 0.5));
    mesh.setColorAt(i, col);
  }
  scene.add(mesh);
}
const inTallGrass = (x, z) => grassPatches.some(g => Math.hypot(x - g.x, z - g.z) < g.r);

// ---------------------------------------------------------------- trees + boulders (scenery)
const obstacles = []; // {x,z,r}
{
  const trunkMat = new THREE.MeshLambertMaterial({ color: '#6b4a2b' });
  const leafMat = new THREE.MeshLambertMaterial({ color: '#4f7d2a' }); wasteRefs.leaf = leafMat;
  for (let i = 0; i < 45; i++) {
    const [x, z] = randPlains(SURV.citySize + 15);
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 7, 6), trunkMat);
    trunk.position.y = 3.5;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(6, 4, 2, 8), leafMat); // flat-topped plains tree
    top.position.y = 7.5;
    t.add(trunk, top);
    t.traverse(o => { o.castShadow = true; });
    t.position.set(x, heightAt(x, z), z);
    scene.add(t);
    obstacles.push({ x, z, r: 1.2 });
  }
}

// ---------------------------------------------------------------- biome scenery
// Puts lots of copies of one thing in one biome (fast, even on an iPad).
function part(geo, color, x = 0, y = 0, z = 0, rx = 0, rz = 0) {
  const g = geo.clone(); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z);
  const c = new THREE.Color(color), n = g.attributes.position.count, cols = [];
  for (let i = 0; i < n; i++) cols.push(c.r, c.g, c.b);
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  return g.index ? g.toNonIndexed() : g;
}
function scatter(parts, biome, count, scaleMin, scaleMax, blockR = 0) {
  const geo = mergeGeometries(parts);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), count); wasteRefs.mats.push(mesh.material);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  let placed = 0, tries = 0;
  while (placed < count && tries++ < count * 60) {
    const [x, z] = randLand(PLAINS_R);
    if (biomeAt(x, z) !== biome || biomeWeights(x, z)[biome] < 0.7) continue;
    if (Math.hypot(x - VOLCANO.x, z - VOLCANO.z) < 40) continue;
    const y = heightAt(x, z);
    if (y < WATER_Y + 1) continue;
    const k = rand(scaleMin, scaleMax);
    p.set(x, y - 0.2, z); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand(0, 6.3)); sc.set(k, k, k);
    m.compose(p, q, sc); mesh.setMatrixAt(placed++, m);
    if (blockR) obstacles.push({ x, z, r: blockR * k });
  }
  mesh.count = placed;
  mesh.castShadow = true; mesh.receiveShadow = true;
  scene.add(mesh);
}
{
  const cyl = (rt, rb, h, seg = 7) => new THREE.CylinderGeometry(rt, rb, h, seg);
  // Desert: cactuses (they store water in their thick stems!)
  scatter([
    part(cyl(0.7, 0.8, 7), '#3f8f4a', 0, 3.5, 0),
    part(cyl(0.45, 0.45, 3), '#3f8f4a', 1.4, 4, 0), part(cyl(0.45, 0.45, 1.6), '#3f8f4a', 0.8, 3, 0, 0, Math.PI / 2),
    part(cyl(0.4, 0.4, 2.4), '#3f8f4a', -1.3, 5, 0), part(cyl(0.4, 0.4, 1.4), '#3f8f4a', -0.7, 4.2, 0, 0, Math.PI / 2),
  ], 'desert', 90, 0.8, 1.4, 0.9);
  scatter([part(new THREE.DodecahedronGeometry(2.5, 0), '#c79a5b', 0, 0.8, 0)], 'desert', 40, 0.6, 2.2, 2);
  // Frozen land: snowy pine trees and ice spikes
  scatter([
    part(cyl(0.4, 0.5, 3), '#5a4330', 0, 1.5, 0),
    part(new THREE.ConeGeometry(3, 5, 7), '#2f5d3f', 0, 5, 0), part(new THREE.ConeGeometry(2.2, 4, 7), '#3a6b4a', 0, 7.5, 0),
    part(new THREE.ConeGeometry(1.2, 2, 7), '#ffffff', 0, 9.3, 0),
  ], 'ice', 140, 0.8, 1.6, 0.8);
  scatter([part(new THREE.ConeGeometry(1.4, 9, 5), '#9fe3ff', 0, 4.5, 0)], 'ice', 70, 0.6, 1.8, 1.2);
  // Volcano land: black lava rocks and glowing hot rocks
  scatter([part(new THREE.DodecahedronGeometry(2.4, 0), '#2a2422', 0, 1, 0)], 'volcano', 110, 0.5, 2.5, 2);
  scatter([part(new THREE.IcosahedronGeometry(1.2, 0), '#ff6a1f', 0, 0.5, 0)], 'volcano', 60, 0.5, 1.3);
  // Jungle: giant rainforest trees, ferns and bushes
  scatter([
    part(cyl(0.9, 1.3, 16), '#5b3d22', 0, 8, 0),
    part(new THREE.SphereGeometry(5.5, 8, 6), '#1f5a22', 0, 17, 0), part(new THREE.SphereGeometry(4, 8, 6), '#2b7a2c', 3, 15, 2),
    part(new THREE.SphereGeometry(3.5, 8, 6), '#236b25', -3, 15.5, -1.5),
  ], 'jungle', 220, 0.8, 1.5, 1.4);
  scatter([part(new THREE.SphereGeometry(1.6, 7, 5), '#3d8f2f', 0, 0.8, 0), part(new THREE.SphereGeometry(1.2, 7, 5), '#4fa83a', 1.2, 0.9, 0.6)], 'jungle', 260, 0.7, 1.6);
}

// ---------------------------------------------------------------- camp (home base)
const CAMP = new THREE.Vector3(0, heightAt(0, 0), 0);
{
  const tent = new THREE.Mesh(new THREE.ConeGeometry(4, 5, 4), new THREE.MeshLambertMaterial({ color: '#d98b2b' }));
  tent.position.set(-6, heightAt(-6, 4) + 2.5, 4);
  tent.rotation.y = Math.PI / 4;
  tent.castShadow = true;
  const lab = new THREE.Group();
  const table = new THREE.Mesh(new THREE.BoxGeometry(4, 1.2, 2.2), new THREE.MeshLambertMaterial({ color: '#59606b' }));
  table.position.y = 0.6;
  const screen = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 0.2), new THREE.MeshBasicMaterial({ color: '#3cf2ff' }));
  screen.position.set(0, 2.1, -0.7);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.5), new THREE.MeshLambertMaterial({ color: '#cfd6df', side: THREE.DoubleSide }));
  dish.position.set(1.6, 3.2, 0.2);
  dish.rotation.x = -0.9;
  lab.add(table, screen, dish);
  lab.traverse(o => { o.castShadow = true; });
  lab.position.set(5, heightAt(5, 0), 0);
  const fire = new THREE.PointLight('#ffb347', 30, 25);
  fire.position.set(0, CAMP.y + 1.5, 6);
  const flag = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 14), new THREE.MeshLambertMaterial({ color: '#ddd' }));
  flag.position.set(0, CAMP.y + 7, -5);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshLambertMaterial({ color: '#ff3b3b', side: THREE.DoubleSide }));
  cloth.position.set(1.5, CAMP.y + 13, -5);
  scene.add(tent, lab, fire, flag, cloth);
}

// ---------------------------------------------------------------- ore rocks
const oreRocks = [];
{
  const rockMat = new THREE.MeshLambertMaterial({ color: '#7d7a74', flatShading: true });
  const oreColors = ['#e07b39', '#c9452e', '#e8c547', '#5fb4d9'];
  for (let i = 0; i < ORE.rocks; i++) {
    const g = new THREE.Group();
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(1.3, 2), 0), rockMat);
    rock.scale.y = 0.7;
    g.add(rock);
    const cMat = new THREE.MeshLambertMaterial({ color: oreColors[i % 4], emissive: oreColors[i % 4], emissiveIntensity: 0.35, flatShading: true });
    for (let k = 0; k < 4; k++) {
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(rand(0.3, 0.55)), cMat);
      crystal.position.set(rand(-1, 1), rand(0.4, 1.1), rand(-1, 1));
      g.add(crystal);
    }
    g.traverse(o => { o.castShadow = true; });
    scene.add(g);
    const r = { group: g, alive: true, respawnAt: 0 };
    placeRock(r);
    oreRocks.push(r);
  }
}
function placeRock(r) {
  let x, z;
  [x, z] = randLand(SURV.citySize + 8);
  r.group.position.set(x, heightAt(x, z) + 0.4, z);
  r.group.visible = true;
  r.alive = true;
}

// ---------------------------------------------------------------- Jack Cooper
const jack = {
  group: new THREE.Group(),
  pos: new THREE.Vector3(0, CAMP.y, 10),
  vel: new THREE.Vector3(),
  yaw: Math.PI, onGround: true,
  health: JACK.health, maxHealth: JACK.health,
  fuel: JACK.jumpPackFuel, maxFuel: JACK.jumpPackFuel, thrust: 22,
  ore: 0, samples: 0, food: 0, rescued: 0, inSpace: false, hunger: HUNGER.max, researched: 0, built: new Set(),
  sneaking: false, hurtFlash: 0, dead: false, fireCooldown: 0,
};
const legs = [];
const thrusterFlames = [];
{
  const suit = new THREE.MeshLambertMaterial({ color: '#3d5a80' });
  const armor = new THREE.MeshLambertMaterial({ color: '#c7ccd4' });
  const dark = new THREE.MeshLambertMaterial({ color: '#2b2f36' });
  const visor = new THREE.MeshBasicMaterial({ color: '#ffb02e' });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1.3, 0.6), suit); body.position.y = 1.75;
  const chest = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.6, 0.65), armor); chest.position.y = 2.05;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), armor); head.position.y = 2.8;
  const vis = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.05), visor); vis.position.set(0, 2.85, 0.36);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1, 0.4), dark); pack.position.set(0, 1.9, -0.5);
  jack.group.add(body, chest, head, vis, pack);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, 0.3), suit); arm.position.set(side * 0.68, 1.8, 0);
    const leg = new THREE.Group();
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.1, 0.38), dark); l.position.y = -0.55;
    leg.add(l); leg.position.set(side * 0.26, 1.1, 0);
    legs.push(leg);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1, 6), new THREE.MeshBasicMaterial({ color: '#59c8ff', transparent: true, opacity: 0.85 }));
    flame.rotation.x = Math.PI; flame.position.set(side * 0.25, 1.0, -0.55); flame.visible = false;
    thrusterFlames.push(flame);
    jack.group.add(arm, leg, flame);
  }
  jack.group.traverse(o => { o.castShadow = true; });
  scene.add(jack.group);
  jack.mats = { suit, armor, dark, visor };
}
function suitUp() {
  jack.mats.suit.color.set(POWER_SUIT.suitColor);
  jack.mats.armor.color.set('#e6edf2');
  jack.mats.armor.emissive = new THREE.Color(POWER_SUIT.glowColor); jack.mats.armor.emissiveIntensity = 0.15;
  jack.mats.visor.color.set(POWER_SUIT.glowColor);
  const core = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), new THREE.MeshBasicMaterial({ color: POWER_SUIT.glowColor }));
  core.position.set(0, 2.05, 0.34); jack.group.add(core);
}

// ---------------------------------------------------------------- Grass Titans
const titans = [];
function makeTitan() {
  const S = GRASS_TITAN.size;
  const g = new THREE.Group();
  const skin = new THREE.MeshLambertMaterial({ color: '#5f8f2f', flatShading: true });
  const belly = new THREE.MeshLambertMaterial({ color: '#c8b46a', flatShading: true });
  const spikeMat = new THREE.MeshLambertMaterial({ color: '#9bc34a', flatShading: true });
  const mouthMat = new THREE.MeshBasicMaterial({ color: GRASS_TITAN.laserColor, transparent: true, opacity: 0.2 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
  body.scale.set(5, 4, 11); body.position.y = 8;
  const under = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), belly);
  under.scale.set(4.3, 2.6, 9.5); under.position.y = 6.6;
  g.add(body, under);

  // neck + head (head is a child group so it can aim)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 7, 10), skin);
  neck.rotation.x = Math.PI / 2.6; neck.position.set(0, 10, 11);
  const head = new THREE.Group(); head.position.set(0, 12, 15);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3, 6), skin); skull.position.z = 2;
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1, 5.5), belly); jaw.position.set(0, -1.6, 2.2);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), mouthMat); mouth.position.set(0, -0.9, 5);
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#ffe14a' });
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), eyeMat);
    eye.position.set(sx * 2.05, 0.6, 3.2); head.add(eye);
  }
  head.add(skull, jaw, mouth);
  g.add(neck, head);

  // grassy spikes down the back (camouflage!)
  for (let i = 0; i < 9; i++) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3 - Math.abs(i - 4) * 0.25, 4), spikeMat);
    sp.position.set(0, 11.6 - Math.abs(i - 4) * 0.25, 8 - i * 2.4);
    g.add(sp);
  }
  // tail
  const tail = [];
  let tz = -10;
  for (let i = 0; i < 6; i++) {
    const r = 2.6 - i * 0.4;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), skin);
    seg.scale.z = 1.6;
    seg.position.set(0, 7 - i * 0.7, tz);
    tz -= r * 2.2;
    tail.push(seg); g.add(seg);
  }
  // legs
  const tLegs = [];
  for (const [lx, lz] of [[-5, 6], [5, 6], [-5, -6], [5, -6]]) {
    const leg = new THREE.Group(); leg.position.set(lx, 8, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.1, 8, 8), skin);
    upper.position.y = -4;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1, 3.4), belly);
    foot.position.set(0, -7.8, 0.8);
    leg.add(upper, foot); g.add(leg); tLegs.push(leg);
  }
  g.traverse(o => { if (o.isMesh && o.material !== mouthMat) o.castShadow = true; });
  g.scale.setScalar(S);

  // laser beam (a long thin cylinder pointed along +Z of its own group)
  const beamGeo = new THREE.CylinderGeometry(0.7, 0.7, 1, 10, 1, true);
  beamGeo.rotateX(Math.PI / 2); beamGeo.translate(0, 0, 0.5);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: GRASS_TITAN.laserColor, transparent: true, opacity: 0.85 }));
  const beamCore = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  beamCore.scale.set(0.35, 0.35, 1);
  beam.add(beamCore);
  beam.visible = false;
  scene.add(g, beam);

  const t = {
    group: g, head, mouth, mouthMat, legs: tLegs, tail, beam,
    pos: new THREE.Vector3(), yaw: 0, walkT: 0,
    health: GRASS_TITAN.health, state: 'wander', stateT: 0,
    target: new THREE.Vector3(), aim: new THREE.Vector3(), lostT: 0,
    sampleCooldown: 0, dead: false, deadT: 0, radius: 9 * S,
  };
  spawnTitan(t);
  return t;
}
function spawnTitan(t) {
  let x, z;
  [x, z] = t.hollow ? randHollow(110) : randPlains(110);
  t.pos.set(x, heightAt(x, z), z);
  t.health = GRASS_TITAN.health; t.dead = false; t.state = 'wander'; t.stateT = 0;
  t.group.rotation.set(0, 0, 0); t.group.visible = true;
  pickWander(t);
}
function pickWander(t) {
  const [x, z] = t.hollow ? randHollow(90) : randPlains(60);
  t.target.set(x, 0, z);
}
for (let i = 0; i < GRASS_TITAN.howMany; i++) titans.push(makeTitan());
// Hollow Earth titans: all kinds of colors and sizes (Patrick: "titans are everywhere")
for (let i = 0; i < HOLLOW.howManyTitans; i++) {
  const t = makeTitan(); t.hollow = true;
  const hue = rand(-0.5, 0.5), seen = new Set();
  t.group.traverse(o => { if (o.isMesh && o.material && o.material.color && !seen.has(o.material) && !o.material.transparent) { seen.add(o.material); o.material.color.offsetHSL(hue, 0.1, 0); } });
  t.group.scale.setScalar(rand(0.9, 1.9));
  spawnTitan(t); titans.push(t);
}

// ---------------------------------------------------------------- food (lightning rocks)
const NEST = new THREE.Vector3(-110, heightAt(-110, 90), 90); // Baby Thunderclaw's nest
const foods = [];
{
  const mat = new THREE.MeshLambertMaterial({ color: BABY.spikeColor, emissive: BABY.spikeColor, emissiveIntensity: 0.9, flatShading: true });
  for (let i = 0; i < BABY.foodOnMap; i++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), mat);
    scene.add(m);
    const f = { mesh: m, alive: true, respawnAt: 0 };
    placeFood(f); foods.push(f);
  }
}
function placeFood(f) {
  // they lie around Thunderclaw's nest, more spread out the farther you go
  const a = Math.random() * Math.PI * 2, r = rand(15, 150);
  const x = clampWorld(NEST.x + Math.cos(a) * r), z = clampWorld(NEST.z + Math.sin(a) * r);
  f.mesh.position.set(x, heightAt(x, z) + 0.8, z);
  f.mesh.visible = true; f.alive = true;
}
function nearestFood() {
  let best = null, bd = 3.5;
  for (const f of foods) if (f.alive) {
    const d = Math.hypot(f.mesh.position.x - jack.pos.x, f.mesh.position.z - jack.pos.z);
    if (d < bd) { bd = d; best = f; }
  }
  return best;
}

// ---------------------------------------------------------------- Baby Thunderclaw
const baby = { group: new THREE.Group(), pos: new THREE.Vector3(), yaw: 0, eaten: 0, tamed: false, walkT: 0, target: new THREE.Vector3(), zapCooldown: 0, legs: [], spikes: [] };
{
  // nest: a ring of rocks and sticks
  const nestMat = new THREE.MeshLambertMaterial({ color: '#7a6a55', flatShading: true });
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(0.8, 1.4), 0), nestMat);
    const x = NEST.x + Math.cos(a) * 7, z = NEST.z + Math.sin(a) * 7;
    rk.position.set(x, heightAt(x, z) + 0.3, z); rk.castShadow = true; scene.add(rk);
  }
  const egg = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 10, 0, Math.PI * 2, Math.PI / 2.2, Math.PI), new THREE.MeshLambertMaterial({ color: '#dfe7ef', side: THREE.DoubleSide }));
  egg.position.set(NEST.x + 2, NEST.y + 0.9, NEST.z - 1); egg.rotation.x = Math.PI; scene.add(egg); // the cracked egg it hatched from

  const S = BABY.size;
  const skin = new THREE.MeshLambertMaterial({ color: BABY.skinColor, flatShading: true });
  const bellyM = new THREE.MeshLambertMaterial({ color: '#5d6f86', flatShading: true });
  const glow = new THREE.MeshBasicMaterial({ color: BABY.spikeColor });
  const g = baby.group;
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), skin); body.scale.set(1.3, 1.6, 1.5); body.position.y = 3; body.rotation.x = -0.3;
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), bellyM); belly.scale.set(1, 1.3, 0.8); belly.position.set(0, 2.9, 0.6);
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.9), skin); head.position.set(0, 4.9, 0.9);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 1), bellyM); snout.position.set(0, 4.6, 2.1);
  g.add(body, belly, head, snout);
  const eyeM = new THREE.MeshBasicMaterial({ color: '#ffffff' }), pupilM = new THREE.MeshBasicMaterial({ color: '#111' });
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), eyeM); eye.position.set(sx * 0.62, 5.15, 1.4);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), pupilM); pupil.position.set(sx * 0.75, 5.15, 1.55);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, 0.3), skin); arm.position.set(sx * 1.2, 3.4, 1); arm.rotation.x = -0.8;
    const leg = new THREE.Group(); leg.position.set(sx * 0.8, 2.2, 0);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 0.9), skin); thigh.position.y = -1.1;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 1.3), bellyM); foot.position.set(0, -2.1, 0.3);
    leg.add(thigh, foot); baby.legs.push(leg);
    g.add(eye, pupil, arm, leg);
  }
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9 - i * 0.08, 4), glow);
    sp.position.set(0, 4.5 - i * 0.55, -0.4 - i * 0.55); sp.rotation.x = -0.5;
    g.add(sp); baby.spikes.push(sp);
  }
  let tz = -1.4;
  for (let i = 0; i < 5; i++) {
    const r = 0.8 - i * 0.13;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), skin);
    seg.scale.z = 1.5; seg.position.set(0, 2.2 - i * 0.35, tz); tz -= r * 2; g.add(seg);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.scale.setScalar(S);
  scene.add(g);
  baby.pos.copy(NEST); baby.target.copy(NEST);
  // its lightning zap
  baby.zap = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 12 }, () => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: '#bff4ff' }));
  baby.zap.visible = false; baby.zap.frustumCulled = false; scene.add(baby.zap);
}
function nearBaby() { return Math.hypot(baby.pos.x - jack.pos.x, baby.pos.z - jack.pos.z) < 8 * BABY.size; }
function feedBaby() {
  jack.food--; baby.eaten++;
  baby.hop = 0.6;
  if (baby.eaten >= BABY.foodNeeded) {
    baby.tamed = true;
    FACTS.push({ title: 'Taming', text: 'You tamed Baby Thunderclaw by sharing food! About 15,000 years ago, people tamed wild <b>wolves</b> the same way, and those wolves slowly became <b>dogs</b>.' });
    factsKnown = FACTS.length;
    toast('💙 Baby Thunderclaw is TAMED! It will follow you and zap titans with lightning! 📖 New journal page (J)', 6);
  } else {
    toast(`🍖 Baby Thunderclaw ate a ${BABY.foodName}! ${'💙'.repeat(baby.eaten)}${'🤍'.repeat(BABY.foodNeeded - baby.eaten)}`, 3);
  }
}
function updateBaby(dt, time) {
  const dJack = Math.hypot(jack.pos.x - baby.pos.x, jack.pos.z - baby.pos.z);
  let speed = 0, goal = null;
  if (baby.tamed) {
    // follow Jack, staying a few steps behind
    if (dJack > 7 && !jack.inSpace) { goal = jack.pos; speed = Math.min(20, dJack > 25 ? 19 : 8); }
    if (jack.inSpace || launching) { goal = null; speed = 0; }
    else if (dJack > 120) { baby.pos.set(jack.pos.x - 4, 0, jack.pos.z - 4); }
    // zap titans that come after Jack
    baby.zapCooldown -= dt;
    if (baby.zapCooldown <= 0) {
      for (const t of titans) if (!t.dead && t.state !== 'wander' && Math.hypot(t.pos.x - baby.pos.x, t.pos.z - baby.pos.z) < 55) {
        const from = new THREE.Vector3(baby.pos.x, baby.pos.y + 5 * BABY.size, baby.pos.z);
        const to = new THREE.Vector3(t.pos.x, t.pos.y + 9 * GRASS_TITAN.size, t.pos.z);
        const pts = baby.zap.geometry.attributes.position;
        for (let i = 0; i < 12; i++) {
          const p = from.clone().lerp(to, i / 11);
          if (i > 0 && i < 11) p.add(new THREE.Vector3(rand(-1.5, 1.5), rand(-1.5, 1.5), rand(-1.5, 1.5)));
          pts.setXYZ(i, p.x, p.y, p.z);
        }
        pts.needsUpdate = true;
        baby.zap.visible = true; baby.zapShow = 0.25; baby.zapCooldown = 2.5;
        t.health -= BABY.zapDamage;
        if (t.health <= 0) {
          t.dead = true; t.deadT = 0; t.beam.visible = false; jack.samples += 3;
          toast('⚡ Baby Thunderclaw zapped a Grass Titan! +3 samples', 4);
        }
        break;
      }
      if (baby.zapCooldown <= 0) for (const t of tripods) if (!t.dead && t.state !== 'arrive' && Math.hypot(t.pos.x - baby.pos.x, t.pos.z - baby.pos.z) < 55) {
        const from = new THREE.Vector3(baby.pos.x, baby.pos.y + 5 * BABY.size, baby.pos.z);
        const pts = baby.zap.geometry.attributes.position;
        for (let i = 0; i < 12; i++) {
          const p = from.clone().lerp(t.headPos, i / 11);
          if (i > 0 && i < 11) p.add(new THREE.Vector3(rand(-1.5, 1.5), rand(-1.5, 1.5), rand(-1.5, 1.5)));
          pts.setXYZ(i, p.x, p.y, p.z);
        }
        pts.needsUpdate = true; baby.zap.visible = true; baby.zapShow = 0.25; baby.zapCooldown = 2.5;
        damageTripod(t, BABY.zapDamage);
        break;
      }
    }
  } else {
    // wild: wanders around its nest. Looks at Jack when he's close.
    if (Math.hypot(baby.target.x - baby.pos.x, baby.target.z - baby.pos.z) < 2) {
      baby.target.set(NEST.x + rand(-25, 25), 0, NEST.z + rand(-25, 25));
    }
    if (dJack < 12) goal = null; else { goal = baby.target; speed = 3.5; }
  }
  if (baby.zapShow > 0) { baby.zapShow -= dt; if (baby.zapShow <= 0) baby.zap.visible = false; }
  const look = goal || (dJack < 12 ? jack.pos : null);
  if (look) {
    const want = Math.atan2(look.x - baby.pos.x, look.z - baby.pos.z);
    let diff = want - baby.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    baby.yaw += Math.sign(diff) * Math.min(Math.abs(diff), dt * 4);
  }
  if (speed > 0 && goal) {
    baby.pos.x = clampWorld(baby.pos.x + Math.sin(baby.yaw) * speed * dt);
    baby.pos.z = clampWorld(baby.pos.z + Math.cos(baby.yaw) * speed * dt);
    baby.walkT += dt * speed * 0.9;
  }
  baby.hop = Math.max(0, (baby.hop || 0) - dt);
  baby.pos.y = heightAt(baby.pos.x, baby.pos.z);
  baby.group.position.set(baby.pos.x, baby.pos.y + Math.sin(baby.hop * 5) * baby.hop * 2, baby.pos.z);
  baby.group.rotation.y = baby.yaw;
  const sw = speed > 0 ? Math.sin(baby.walkT) * 0.6 : 0;
  baby.legs[0].rotation.x = sw; baby.legs[1].rotation.x = -sw;
  const pulse = 0.85 + Math.sin(time * 4) * 0.15;
  baby.spikes.forEach(sp => sp.scale.setScalar(pulse));
}

// ---------------------------------------------------------------- visiting biomes (science!)
const BIOME_FACTS = {
  plains: null,
  desert: 'A <b>desert</b> is any place that gets very little rain. Cactuses store water inside their thick stems. Fun fact: the biggest desert on Earth is Antarctica, because it hardly ever rains or snows there!',
  ice: 'In the <b>frozen land</b>, white snow bounces sunlight away, so it stays cold. Polar bear fur looks white, but each hair is actually see-through and hollow, like a tiny straw!',
  volcano: 'A <b>volcano</b> is a crack where melted rock from deep inside Earth comes out. Underground it is called <b>magma</b>; once it comes out it is called <b>lava</b>. Lava can be about 2,000 degrees!',
  jungle: 'A <b>jungle</b> (rainforest) gets rain almost every day. Rainforests cover only a small part of Earth, but about half of all the kinds of plants and animals live in them!',
};
const visited = new Set(['plains']);
let currentBiome = 'plains';
const plainsFog = new THREE.Color('#bfe0f2'), hollowFog = new THREE.Color('#6a4f6e');
function updateBiome(dt) {
  if (jack.inSea) { updateDeepFog(dt); return; }
  if (jack.inSpace || launching) { updateSpaceBiome(dt); return; }
  const b = biomeAt(jack.pos.x, jack.pos.z);
  if (b !== currentBiome) {
    currentBiome = b;
    if (BIOMES[b]) {
      if (!visited.has(b)) {
        visited.add(b);
        FACTS.push({ title: BIOMES[b].emoji + ' ' + BIOMES[b].name, text: BIOME_FACTS[b] });
        factsKnown = FACTS.length;
        toast(`${BIOMES[b].emoji} You discovered the <b>${BIOMES[b].name}</b>! 📖 New journal page (J)`, 5);
      } else toast(`${BIOMES[b].emoji} ${BIOMES[b].name}`, 2);
    } else if (b === 'plains') toast('🌾 The Plains', 2);
    else if (b === 'ocean') toast('🌊 The Ocean... watch out for sea monsters!', 3);
  }
  const want = BIOMES[b] ? new THREE.Color(BIOMES[b].fog) : plainsFog;
  scene.fog.color.lerp(want, Math.min(1, dt * 1.5));
  scene.background.lerp(BIOMES[b] && b !== 'volcano' ? new THREE.Color('#9fd3f5') : b === 'volcano' ? new THREE.Color('#8d8580') : new THREE.Color('#9fd3f5'), Math.min(1, dt * 1.5));
  if (b === 'hollow') { scene.fog.color.lerp(hollowFog, Math.min(1, dt * 3)); scene.background.lerp(hollowFog, Math.min(1, dt * 3)); }
  $('biome').textContent = b === 'hollow' ? '🌀 Hollow Earth' : b === 'island' ? (story.fell ? '🌀 The Portal Island' : '🏝️ New Haven') : b === 'ocean' ? '🌊 Ocean' : (BIOMES[b] ? BIOMES[b].emoji + ' ' + BIOMES[b].name : '🌾 Plains');
}

// ---------------------------------------------------------------- SEA MONSTERS
const seaMonsters = [];
function makeSeaMonster(kind) {
  const g = new THREE.Group();
  const m = { kind, group: g, angle: rand(0, Math.PI * 2), r: rand(720, 900), speed: rand(0.02, 0.05) * (Math.random() < 0.5 ? -1 : 1), cycle: rand(0, 30), parts: [] };
  const mat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  if (kind === 'serpent') {
    m.name = 'Coil Serpent'; m.period = 26; m.up = 10;
    for (let i = 0; i < 14; i++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(2.4 - i * 0.12, 10, 8), mat(i % 2 ? '#2f6f8f' : '#3f8faf'));
      seg.position.z = -i * 3.6; g.add(seg); m.parts.push(seg);
    }
    const fin = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 4), mat('#e05a3a')); fin.position.set(0, 3.2, -1); g.add(fin);
    m.fact = 'A long sea snake that loops in and out of the waves. Real life: the <b>oarfish</b> is the longest bony fish, longer than a car! Sailors who saw one probably told stories about sea serpents.';
  } else if (kind === 'shark') {
    m.name = 'Mega Jaw'; m.period = 18; m.up = 4;
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), mat('#5c6f7d')); body.scale.set(4, 3.5, 14); g.add(body);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 4), mat('#4a5a66')); fin.position.set(0, 5, -1); fin.rotation.x = -0.4; g.add(fin);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(2.4, 6, 4), mat('#4a5a66')); tail.position.set(0, 1, -15); tail.rotation.x = -1.2; g.add(tail);
    m.fact = 'A giant shark that hunts near the shore. Real life: <b>megalodon</b> was a real shark, about three times as long as a great white! It went extinct millions of years ago. We know it from its giant fossil teeth.';
  } else if (kind === 'squid') {
    m.name = 'Deep Kraken'; m.period = 34; m.up = 7;
    const head = new THREE.Mesh(new THREE.ConeGeometry(4, 14, 8), mat('#b0413e')); head.rotation.x = Math.PI; head.position.y = 6; g.add(head);
    const eyeM = new THREE.MeshBasicMaterial({ color: '#fff7c0' });
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1.3, 8, 6), eyeM); e.position.set(sx * 2.6, 1, 1.5); g.add(e); }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.7, 12, 6), mat('#c25450'));
      t.position.set(Math.cos(a) * 2.5, -5, Math.sin(a) * 2.5); t.rotation.set(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5); g.add(t); m.parts.push(t);
    }
    m.fact = 'A huge squid that grabs things with its arms. Real life: <b>giant squid</b> are real! They live super deep and have eyes as big as dinner plates, the biggest eyes of any animal.';
  } else if (kind === 'cthulhu') {
    // ??? Nobody knows what it is.
    const S = 3.2 * SEA.cthulhuSize;
    m.name = '???'; m.period = 80; m.up = 40 * S / 3.2; m.r = rand(780, 860);
    const skin = mat('#2f5a45');
    const head = new THREE.Mesh(new THREE.SphereGeometry(10, 14, 12), skin); head.scale.set(1, 1.3, 1); head.position.y = 22; g.add(head);
    const eyeM = new THREE.MeshBasicMaterial({ color: '#ff2a2a' });
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), eyeM); e.position.set(sx * 4, 26, 8.5); g.add(e); }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10 - 0.5) * 2.2;
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.6, 22, 7), skin);
      t.position.set(Math.sin(a) * 5, 8, 7 + Math.cos(a) * 2); t.rotation.x = 0.25; g.add(t); m.parts.push(t);
    }
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(16, 12, 10), skin); shoulders.scale.set(1.4, 0.8, 0.9); shoulders.position.y = 0; g.add(shoulders);
    const wingM = new THREE.MeshLambertMaterial({ color: '#1f3a2e', side: THREE.DoubleSide, flatShading: true });
    for (const sx of [-1, 1]) {
      const w = new THREE.Mesh(new THREE.ConeGeometry(12, 30, 3), wingM); w.position.set(sx * 22, 14, -6); w.rotation.z = sx * -0.9; g.add(w);
    }
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(2, 3, 24, 7), skin); arm.position.set(sx * 20, 4, 6); arm.rotation.z = sx * 0.6; g.add(arm); m.parts.push(arm);
      for (let k = -1; k <= 1; k++) { const claw = new THREE.Mesh(new THREE.ConeGeometry(0.9, 6, 5), mat('#c9d6a0')); claw.position.set(sx * 28 + k * 1.6, 14, 8); g.add(claw); }
    }
    g.scale.setScalar(S / 3.2 * 1.6);
    m.fact = null; // the journal knows NOTHING
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  scene.add(g);
  seaMonsters.push(m);
}
['serpent', 'serpent', 'shark', 'shark', 'shark', 'squid', 'squid', 'cthulhu'].forEach(makeSeaMonster);
const seenSea = new Set();
function updateSea(dt, time) {
  for (const m of seaMonsters) {
    m.angle += m.speed * dt * (m.kind === 'cthulhu' ? 0.3 : 1);
    m.cycle += dt;
    // sometimes it swims in close to the shore...
    const wantR = (m.cycle % (m.period * 3)) < m.period ? 705 : 840;
    m.r += (wantR - m.r) * dt * 0.05;
    const x = Math.cos(m.angle) * m.r, z = Math.sin(m.angle) * m.r;
    // ...and it rises up out of the water, then dives back down
    const phase = (m.cycle % m.period) / m.period;
    const rise = Math.sin(phase * Math.PI * 2);
    const up = rise > 0 ? rise : rise * 0.6;
    const y = WATER_Y - (m.kind === 'cthulhu' ? 30 : 6) + up * m.up;
    m.group.position.set(x, y, z);
    // face the way it swims
    m.group.rotation.y = Math.atan2(-Math.sin(m.angle) * Math.sign(m.speed), Math.cos(m.angle) * Math.sign(m.speed));
    if (m.kind === 'cthulhu') m.group.lookAt(jack.pos.x, y, jack.pos.z);
    m.parts.forEach((p, i) => {
      if (m.kind === 'serpent') p.position.y = Math.sin(time * 2 + i * 0.6) * 2.2;
      else p.rotation.z += Math.sin(time * 2 + i) * dt * 0.4;
    });
    const above = up > 0.4;
    m.surfaced = up > 0.15;
    const d = Math.hypot(jack.pos.x - x, jack.pos.z - z);
    if (above && d < 220 && !jack.inSpace && !seenSea.has(m.kind)) {
      seenSea.add(m.kind);
      if (m.kind === 'cthulhu') {
        FACTS.push({ title: '❓ ???', text: '<i>The page is blank. Nobody knows anything about this one. Nobody who got close came back to write it down...</i>' });
        toast('😱 WHAT IS THAT?! 📖 Your journal has... nothing about it.', 6);
      } else {
        FACTS.push({ title: '🌊 ' + m.name, text: m.fact });
        toast(`🌊 You spotted a <b>${m.name}</b>! 📖 New journal page (J)`, 4);
      }
      factsKnown = FACTS.length;
    }
    // danger!
    if (jack.inSpace) continue;
    if (m.kind === 'cthulhu') {
      if (up > 0.2 && d < SEA.cthulhuRange * SEA.cthulhuSize) hurtJack(SEA.cthulhuDamage * dt);
    } else if (jack.swimming && d < 14 && up > -0.3) hurtJack(SEA.biteDamage * dt);
  }
}

const SUBBAY = new THREE.Vector3(0.5 * SURV.citySize, 0, -0.45 * SURV.citySize); // where the submarine docks
const AQ = new THREE.Vector3(0, 0, -0.62 * SURV.citySize); // the AQUARIUM (Patrick's idea)
// ---------------------------------------------------------------- THE AQUARIUM (Patrick: "collect all the sea monsters in an aquarium")
const aquarium = { fish: [], caught: new Set() };
const CATCHABLE = ['serpent', 'shark', 'squid'];
function buildAquarium() {
  const W = 26, H = 9, D = 13, y0 = heightAt(AQ.x, AQ.z);
  const g = new THREE.Group(); g.position.set(AQ.x, y0, AQ.z);
  const frame = new THREE.MeshLambertMaterial({ color: '#2d3a48' });
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  box(W + 1, 1, D + 1, frame, 0, 0.5, 0);                    // base
  box(W, 0.6, D, new THREE.MeshLambertMaterial({ color: '#e8d6a0' }), 0, 1.3, 0); // sand
  const water = box(W, H, D, new THREE.MeshLambertMaterial({ color: '#3fa9f5', transparent: true, opacity: 0.32, depthWrite: false }), 0, 1 + H / 2 + 0.6, 0);
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) box(0.5, H + 1, 0.5, frame, x, 1 + H / 2, z);
  box(W + 1, 0.5, D + 1, frame, 0, H + 1.8, 0).material = frame;
  // seaweed + rocks
  const weed = new THREE.MeshLambertMaterial({ color: '#2f9a4a' });
  for (let i = 0; i < 9; i++) { const w = box(0.3, rand(2, 6), 0.3, weed, rand(-W / 2 + 1, W / 2 - 1), 0, rand(-D / 2 + 1, D / 2 - 1)); w.position.y = 1.6 + w.geometry.parameters.height / 2; }
  // a sign
  const sign = box(10, 2, 0.3, new THREE.MeshLambertMaterial({ color: '#f2c94c' }), 0, H + 3.5, D / 2);
  scene.add(g);
  aquarium.group = g; aquarium.W = W; aquarium.H = H; aquarium.D = D;
}
buildAquarium();
function addToAquarium(kind) {
  if (aquarium.caught.has(kind)) return;
  aquarium.caught.add(kind);
  const src = seaMonsters.find(m => m.kind === kind);
  const mini = src.group.clone();
  mini.scale.setScalar(kind === 'serpent' ? 0.22 : kind === 'shark' ? 0.3 : 0.28);
  mini.rotation.set(0, 0, 0);
  aquarium.group.add(mini);
  aquarium.fish.push({ g: mini, kind, a: rand(0, 6), sp: rand(0.4, 0.7), y: kind === 'squid' ? 5 : rand(3.5, 7) });
}
function catchableSea() {
  if (jack.inSpace || piloting || riding || rodeo) return null;
  return seaMonsters.find(m => m.surfaced && Math.hypot(m.group.position.x - jack.pos.x, m.group.position.z - jack.pos.z) < (m.kind === 'cthulhu' ? 120 : 34)) || null;
}
function catchSea(m) {
  if (m.kind === 'cthulhu') { toast('😱 You try to catch ??? ... it is WAY too big for any aquarium! RUN!', 4); return; }
  if (aquarium.caught.has(m.kind)) { toast(`You already have a ${m.name} in your aquarium! 🐟`, 3); return; }
  addToAquarium(m.kind);
  const gift = jack.rescued * 2;
  jack.ore += gift;
  toast(`🐟 You caught a baby <b>${m.name}</b>! It's swimming in the Last City Aquarium! (${aquarium.caught.size}/${CATCHABLE.length})` + (jack.rescued ? `<br>😍 The survivors LOVE it! They give you +${gift} ore as a thank-you!` : ''), 6);
  if (aquarium.caught.size === CATCHABLE.length) setTimeout(() => toast('🏆 You collected EVERY sea monster you can catch! (??? is way too big...)', 6), 5200);
}
function updateAquarium(dt, time) {
  const { W, D } = aquarium;
  for (const f of aquarium.fish) {
    f.a += f.sp * dt;
    const x = Math.cos(f.a) * (W / 2 - 4), z = Math.sin(f.a) * (D / 2 - 3);
    f.g.position.set(x, f.y + Math.sin(time * 1.3 + f.a) * 0.6, z);
    f.g.rotation.y = Math.atan2(-Math.sin(f.a) * (W / 2 - 4), Math.cos(f.a) * (D / 2 - 3));
  }
}

// ---------------------------------------------------------------- SUBMARINE + DEEP SEA WORLD (Patrick: "make a sub... go in a sea world")
// The deep sea world is far, far below the land. You get there through the secret tunnel under the Sub Bay.
const DEEP_Y = -700, DEEP_R = 480, TRENCH = new THREE.Vector3(260, 0, 160), RUINS = new THREE.Vector3(-210, 0, -140);
let seaHurt = false;
function deepFloor(x, z) {
  let y = DEEP_Y + 6 * Math.sin(x * 0.02) * Math.cos(z * 0.025) + 3 * Math.sin(x * 0.07 + z * 0.05);
  const dt = Math.hypot(x - TRENCH.x, z - TRENCH.z);
  if (dt < 110) y -= 70 * (1 - dt / 110) ** 1.5; // the deep, dark trench
  return y;
}
const deep = { things: [], kelp: [], jellies: [], fish: [], torps: [], bubbles: null };
const chests = [];
const angler = {};
const subMesh = new THREE.Group();
function makeSub() {
  const g = new THREE.Group();
  const hull = new THREE.MeshLambertMaterial({ color: SUB.subColor, flatShading: true });
  const dark = new THREE.MeshLambertMaterial({ color: '#2b2f36' });
  const glass = new THREE.MeshBasicMaterial({ color: '#7fe8ff' });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.8, 6, 6, 12), hull); body.rotation.x = Math.PI / 2; g.add(body);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, 2.4), hull); tower.position.set(0, 2, -0.5); g.add(tower);
  const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.4), dark); scope.position.set(0, 3.5, -0.2); g.add(scope);
  for (let i = -1; i <= 1; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.45, 12), glass); w.position.set(1.81, 0.2, i * 1.6); w.rotation.y = Math.PI / 2; g.add(w); const w2 = w.clone(); w2.position.x = -1.81; w2.rotation.y = -Math.PI / 2; g.add(w2); }
  const prop = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 0.3), dark); prop.position.z = -5.2; g.add(prop); g.userData.prop = prop;
  const finM = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.4, 1.4), hull); finM.position.set(0, 0, -4.4); g.add(finM);
  const light = new THREE.Mesh(new THREE.ConeGeometry(4, 22, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fffbd0', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
  light.rotation.x = -Math.PI / 2; light.position.z = 15; g.add(light); g.userData.light = light;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
subMesh.add(makeSub()); scene.add(subMesh); subMesh.visible = false;
// the Sub Bay in the Last City: a pool with a docked sub
const dockSub = makeSub();
{
  const y = heightAt(SUBBAY.x, SUBBAY.z);
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.4, 28), new THREE.MeshLambertMaterial({ color: '#2f86c9' }));
  pool.position.set(SUBBAY.x, y + 0.25, SUBBAY.z); scene.add(pool);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.5, 6, 28), new THREE.MeshLambertMaterial({ color: '#8d8f93' }));
  rim.rotation.x = Math.PI / 2; rim.position.copy(pool.position); scene.add(rim);
  dockSub.position.set(SUBBAY.x, y + 0.8, SUBBAY.z); dockSub.rotation.y = 0.6; dockSub.userData.light.visible = false; scene.add(dockSub);
}
function nearSubBay() { return !jack.inSpace && !jack.inSea && !piloting && !riding && !rodeo && Math.hypot(jack.pos.x - SUBBAY.x, jack.pos.z - SUBBAY.z) < 9; }
{
  // sea floor
  const geo = new THREE.PlaneGeometry(DEEP_R * 2.3, DEEP_R * 2.3, 90, 90); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, cols = [];
  const sand = new THREE.Color('#c9b98a'), deepC = new THREE.Color('#1d2a4a');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = deepFloor(x, z);
    pos.setY(i, y);
    const c = sand.clone().lerp(deepC, Math.min(1, (DEEP_Y - y) / 50)); cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const floor = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  floor.receiveShadow = true; scene.add(floor);
  // the water's surface far above, seen from below
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(DEEP_R * 2.3, DEEP_R * 2.3), new THREE.MeshBasicMaterial({ color: '#4fb3e8', side: THREE.DoubleSide }));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = DEEP_Y + 150; scene.add(ceil);
  // coral
  const coralCols = ['#ff6b6b', '#ff9f43', '#f368e0', '#feca57', '#48dbfb', '#ff7aa8'];
  for (let i = 0; i < 160; i++) {
    const a = rand(0, Math.PI * 2), r = rand(25, DEEP_R - 10), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x - TRENCH.x, z - TRENCH.z) < 100) continue;
    const m = new THREE.MeshLambertMaterial({ color: coralCols[i % coralCols.length], flatShading: true });
    const c = new THREE.Group();
    const k = Math.floor(rand(0, 3));
    if (k === 0) for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.4, rand(2, 5), 5), m); b.position.set(rand(-1, 1), 1.5, rand(-1, 1)); b.rotation.set(rand(-0.5, 0.5), 0, rand(-0.5, 0.5)); c.add(b); }
    else if (k === 1) { const b = new THREE.Mesh(new THREE.SphereGeometry(rand(1, 2.2), 8, 6), m); b.scale.y = 0.6; b.position.y = 0.6; c.add(b); }
    else { const b = new THREE.Mesh(new THREE.ConeGeometry(rand(0.8, 1.6), rand(2, 4), 6), m); b.position.y = 1.2; c.add(b); }
    c.position.set(x, deepFloor(x, z), z); c.scale.setScalar(rand(0.8, 2)); scene.add(c);
  }
  // kelp forest
  const kelpM = new THREE.MeshLambertMaterial({ color: '#3f8f3a', flatShading: true });
  for (let i = 0; i < 110; i++) {
    const a = rand(0, Math.PI * 2), r = rand(40, DEEP_R - 20), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x - TRENCH.x, z - TRENCH.z) < 110) continue;
    const h = rand(14, 40);
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.6, h, 0.25), kelpM);
    k.geometry.translate(0, h / 2, 0);
    k.position.set(x, deepFloor(x, z), z); k.rotation.y = rand(0, 3);
    scene.add(k); deep.kelp.push(k);
  }
  // sunken ruins of an old city (from before the tripods...)
  const stone = new THREE.MeshLambertMaterial({ color: '#7d8a86', flatShading: true });
  for (let i = 0; i < 22; i++) {
    const x = RUINS.x + rand(-55, 55), z = RUINS.z + rand(-55, 55);
    const tall = Math.random() < 0.5;
    const b = new THREE.Mesh(tall ? new THREE.CylinderGeometry(1.4, 1.6, rand(5, 16), 8) : new THREE.BoxGeometry(rand(6, 12), rand(3, 7), 1.5), stone);
    b.position.set(x, deepFloor(x, z) + b.geometry.parameters.height / 2 - 0.5, z);
    b.rotation.set(rand(-0.25, 0.25), rand(0, 3), rand(-0.25, 0.25)); b.castShadow = true; scene.add(b);
  }
  // treasure chests
  const wood = new THREE.MeshLambertMaterial({ color: '#7a4a24' }), gold = new THREE.MeshBasicMaterial({ color: '#ffd23f' });
  for (let i = 0; i < 9; i++) {
    const inRuins = i < 6;
    const a = rand(0, Math.PI * 2), r = inRuins ? rand(5, 50) : rand(80, DEEP_R - 40);
    const x = (inRuins ? RUINS.x : 0) + Math.cos(a) * r, z = (inRuins ? RUINS.z : 0) + Math.sin(a) * r;
    const c = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 1.6), wood); box.position.y = 0.7;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.5, 1.7), gold); lid.position.y = 1.6;
    const glow = new THREE.Mesh(new THREE.SphereGeometry(2.5, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.15, depthWrite: false })); glow.position.y = 1;
    c.add(box, lid, glow); c.position.set(x, deepFloor(x, z), z); c.rotation.y = rand(0, 3);
    scene.add(c); chests.push({ g: c, alive: true, back: 0 });
  }
  // glowing jellyfish
  const jellyCols = ['#ff7af5', '#7af5ff', '#b6ff7a', '#ffd27a'];
  for (let i = 0; i < 26; i++) {
    const j = new THREE.Group();
    const col = jellyCols[i % 4];
    const bell = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7 }));
    j.add(bell);
    for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.5), new THREE.MeshBasicMaterial({ color: col })); t.position.set(Math.cos(k * 1.26) * 0.8, -1.7, Math.sin(k * 1.26) * 0.8); j.add(t); }
    const a = rand(0, Math.PI * 2), r = rand(50, DEEP_R - 30);
    j.position.set(Math.cos(a) * r, DEEP_Y + rand(10, 80), Math.sin(a) * r);
    j.userData = { base: j.position.y, ph: rand(0, 6), drift: rand(-1, 1) };
    scene.add(j); deep.jellies.push(j);
  }
  // schools of little fish
  const fishGeo = new THREE.ConeGeometry(0.35, 1.3, 5); fishGeo.rotateX(Math.PI / 2);
  for (let sIdx = 0; sIdx < 6; sIdx++) {
    const mesh = new THREE.InstancedMesh(fishGeo, new THREE.MeshLambertMaterial({ color: ['#ffb347', '#6ec6ff', '#c0c0ff', '#ffef7a', '#ff8fa3', '#9effa0'][sIdx] }), 30);
    scene.add(mesh);
    const a = rand(0, Math.PI * 2), r = rand(60, 350);
    deep.fish.push({ mesh, cx: Math.cos(a) * r, cz: Math.sin(a) * r, cy: DEEP_Y + rand(12, 50), R: rand(14, 30), sp: rand(0.3, 0.6) * (Math.random() < 0.5 ? 1 : -1), off: [...Array(30)].map(() => [rand(-4, 4), rand(-3, 3), rand(-4, 4)]) });
  }
  // the bubble column = the way home
  const bg = new THREE.BufferGeometry(), bp = [];
  for (let i = 0; i < 400; i++) bp.push(rand(-5, 5), DEEP_Y + rand(0, 150), rand(-5, 5));
  bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
  deep.bubbles = new THREE.Points(bg, new THREE.PointsMaterial({ color: '#e8fbff', size: 0.9 }));
  scene.add(deep.bubbles);
  // THE ANGLER TITAN: lives in the trench, lures you in with its glowing light
  const g = new THREE.Group(), skin = new THREE.MeshLambertMaterial({ color: '#2a2438', flatShading: true });
  const body = new THREE.Mesh(new THREE.SphereGeometry(9, 14, 10), skin); body.scale.set(1, 0.85, 1.2); g.add(body);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(8.5, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#1a1424' })); jaw.position.set(0, -1, 4); g.add(jaw);
  const toothM = new THREE.MeshLambertMaterial({ color: '#f4f1e0' });
  for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3, 4), toothM); const a = (i / 11 - 0.5) * 2.4; t.position.set(Math.sin(a) * 7, -1.5, 5 + Math.cos(a) * 5.5); t.rotation.x = Math.PI; g.add(t); }
  const eyeM = new THREE.MeshBasicMaterial({ color: '#d6ff5a' });
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), eyeM); e.position.set(sx * 5, 3, 8); g.add(e); }
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 12), skin); rod.position.set(0, 12, 6); rod.rotation.x = 0.7; g.add(rod);
  const lure = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), new THREE.MeshBasicMaterial({ color: '#b6ffef' })); lure.position.set(0, 16, 11); g.add(lure);
  const lureGlow = new THREE.Mesh(new THREE.SphereGeometry(5, 10, 8), new THREE.MeshBasicMaterial({ color: '#b6ffef', transparent: true, opacity: 0.2, depthWrite: false })); lureGlow.position.copy(lure.position); g.add(lureGlow);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(5, 8, 4), skin); tail.rotation.x = -Math.PI / 2; tail.position.z = -13; g.add(tail);
  g.position.set(TRENCH.x, DEEP_Y - 40, TRENCH.z); scene.add(g);
  Object.assign(angler, { g, tail, health: SUB.anglerHealth, dead: false, deadT: 0, yaw: 0, seen: false, home: g.position.clone() });
}
const DEEP_FACTS = {
  enter: { title: '🌊 The Deep Sea', text: 'Sunlight only reaches about 200 meters down. Below that the ocean is pitch black and freezing cold, and the water pushes on you super hard. That push is called <b>pressure</b>. Real subs need thick, strong hulls so they don&#39;t get squished!' },
  jelly: { title: '🪼 Glowing Jellyfish', text: 'Lots of deep sea animals make their own light! It&#39;s called <b>bioluminescence</b>. Jellyfish don&#39;t have a brain, a heart, or bones.' },
  angler: { title: '🎣 Angler Titan', text: 'Based on the real <b>anglerfish</b>! It has a glowing lure on its head, like a fishing rod. Little fish swim toward the light... and CHOMP!' },
  ruins: { title: '🏛️ Sunken Ruins', text: 'An old city from before the tripods came. In real life, sunken ships and buildings turn into <b>reefs</b>: coral grows on them and fish move in!' },
  trench: { title: '🕳️ The Trench', text: 'The deepest place in the real ocean is the <b>Mariana Trench</b>. It is deeper than Mount Everest is tall!' },
};
const seenDeep = new Set();
function deepFact(k) { if (seenDeep.has(k)) return; seenDeep.add(k); FACTS.push(DEEP_FACTS[k]); factsKnown = FACTS.length; toast(`📖 New journal page: <b>${DEEP_FACTS[k].title}</b> (J)`, 4); }
let subVel = new THREE.Vector3(), subYaw = 0;
function enterSea() {
  jack.inSea = true; jack.sneaking = false;
  jack.group.visible = false; subMesh.visible = true; dockSub.visible = false;
  jack.pos.set(0, DEEP_Y + 30, 12); subVel.set(0, 0, 0); subYaw = Math.PI;
  scene.fog.near = 10; scene.fog.far = 170;
  toast('🚢 The sub dives through the secret tunnel to the DEEP SEA WORLD! WASD/stick = swim, look up or down to dive, Space = up, C = down, FIRE = torpedo.', 7);
  setTimeout(() => deepFact('enter'), 7200);
}
function leaveSea(died) {
  jack.inSea = false; subMesh.visible = false; dockSub.visible = true; jack.group.visible = true;
  jack.pos.set(SUBBAY.x - 10, heightAt(SUBBAY.x - 10, SUBBAY.z) + 1, SUBBAY.z); jack.vel.set(0, 0, 0);
  scene.fog.near = 140; scene.fog.far = 520; scene.background.set('#9fd3f5'); scene.fog.color.set('#bfe0f2');
  if (!died) toast('🚢 Back in the Last City&#39;s Sub Bay!', 3);
}
function nearChest() { return chests.find(c => c.alive && jack.pos.distanceTo(c.g.position) < 9) || null; }
function nearExit() { return Math.hypot(jack.pos.x, jack.pos.z) < 12; }
function seaAction() {
  if (nearMegaArm()) { takeMegaPart('arm'); return; }
  const c = nearChest();
  if (c) { c.alive = false; c.g.visible = false; c.back = 120; jack.ore += SUB.chestOre; jack.samples += 1; toast(`💰 TREASURE! +${SUB.chestOre} ore and +1 sample!`, 3); return; }
  if (nearExit()) { leaveSea(false); return; }
  toast('Swim to the bubble column ⚪ (white dot on the radar) and press E to go home.', 3);
}
function seaPrompt() {
  if (nearMegaArm()) return 'Press E (✋) to take the MEGA MECH ARM! 🦾';
  if (nearChest()) return 'Press E (✋) to open the TREASURE CHEST! 💰';
  if (nearExit()) return 'Press E (✋) to ride the bubbles back home 🫧';
  return '🚢 Sub: FIRE = torpedo · Space = up · C = down · E at the bubbles = go home';
}
const torpGeo = new THREE.CapsuleGeometry(0.35, 1.6, 4, 8); torpGeo.rotateX(Math.PI / 2);
const torpMat = new THREE.MeshBasicMaterial({ color: '#ff9f43' });
function torpedo() {
  if (jack.fireCooldown > 0) return;
  jack.fireCooldown = 0.45;
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  const m = new THREE.Mesh(torpGeo, torpMat); m.position.copy(jack.pos).addScaledVector(dir, 5); m.lookAt(m.position.clone().add(dir));
  scene.add(m); deep.torps.push({ m, vel: dir.multiplyScalar(70), life: 2.5 });
}
function updateDeepFog(dt) {
  const depth = Math.min(1, (DEEP_Y + 150 - jack.pos.y) / 220);
  scene.background.set('#1c6fa8').lerp(new THREE.Color('#02081a'), depth);
  scene.fog.color.copy(scene.background); scene.fog.near = 10; scene.fog.far = 200 - depth * 70;
  const b = jack.pos.y < DEEP_Y - 15 ? '🕳️ The Trench' : Math.hypot(jack.pos.x - RUINS.x, jack.pos.z - RUINS.z) < 70 ? '🏛️ Sunken Ruins' : '🌊 Deep Sea World';
  $('biome').textContent = b;
  if (b === '🕳️ The Trench') deepFact('trench');
  if (b === '🏛️ Sunken Ruins') deepFact('ruins');
}
function updateDeep(dt, time) {
  // things that move even when you're not there
  deep.kelp.forEach((k, i) => { k.rotation.z = Math.sin(time * 0.8 + i) * 0.12; });
  deep.bubbles.position.y = (time * 18) % 30;
  for (const c of chests) if (!c.alive) { c.back -= dt; if (c.back <= 0) { c.alive = true; c.g.visible = true; } }
  if (!jack.inSea) return;
  jack.fireCooldown -= dt;
  // ---- drive the sub
  let mx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + touch.mx;
  let mz = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0) + touch.my;
  const len = Math.hypot(mx, mz); if (len > 1) { mx /= len; mz /= len; }
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
  const right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
  const want = new THREE.Vector3().addScaledVector(fwd, -mz).addScaledVector(right, mx).multiplyScalar(SUB.speed * ((keys.ShiftLeft || touch.sprint) ? 1.6 : 1));
  if (keys.Space || touch.jump) { want.y += SUB.speed * 0.7; jack.sneaking = false; }
  if (keys.KeyC || jack.sneaking) want.y -= SUB.speed * 0.7;
  subVel.lerp(want, Math.min(1, dt * 2));
  jack.pos.addScaledVector(subVel, dt);
  const r = Math.hypot(jack.pos.x, jack.pos.z); if (r > DEEP_R) { jack.pos.x *= DEEP_R / r; jack.pos.z *= DEEP_R / r; }
  jack.pos.y = Math.min(DEEP_Y + 140, Math.max(deepFloor(jack.pos.x, jack.pos.z) + 2.5, jack.pos.y));
  if (Math.hypot(subVel.x, subVel.z) > 1) subYaw = Math.atan2(subVel.x, subVel.z);
  subMesh.position.copy(jack.pos);
  subMesh.rotation.set(0, 0, 0); subMesh.rotateY(subYaw); subMesh.rotateX(-Math.max(-0.5, Math.min(0.5, subVel.y / SUB.speed)));
  subMesh.children[0].userData.prop.rotation.z += dt * (5 + subVel.length());
  // ---- jellyfish
  seaHurt = true;
  for (const j of deep.jellies) {
    j.position.y = j.userData.base + Math.sin(time * 0.8 + j.userData.ph) * 4;
    j.position.x += j.userData.drift * dt; j.scale.y = 1 + Math.sin(time * 3 + j.userData.ph) * 0.15;
    const d = j.position.distanceTo(jack.pos);
    if (d < 45) deepFact('jelly');
    if (d < 4.5 && j.visible) hurtJack(SUB.jellySting * dt);
  }
  // ---- fish schools swim in circles
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3();
  for (const f of deep.fish) {
    const a = time * f.sp;
    for (let i = 0; i < 30; i++) {
      const o = f.off[i], aa = a + i * 0.02;
      P.set(f.cx + Math.cos(aa) * f.R + o[0], f.cy + o[1] + Math.sin(time + i) * 0.5, f.cz + Math.sin(aa) * f.R + o[2]);
      Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -aa + (f.sp > 0 ? 0 : Math.PI));
      M.compose(P, Q, S1); f.mesh.setMatrixAt(i, M);
    }
    f.mesh.instanceMatrix.needsUpdate = true;
  }
  // ---- the Angler Titan
  const A = angler;
  if (A.dead) { A.deadT += dt; if (A.deadT > 90) { A.dead = false; A.health = SUB.anglerHealth; A.g.visible = true; A.g.position.copy(A.home); } }
  else {
    const d = A.g.position.distanceTo(jack.pos);
    if (d < 140 && !A.seen) { A.seen = true; deepFact('angler'); toast('🎣 A glowing light in the dark... it&#39;s the <b>ANGLER TITAN</b>! Torpedo it!', 5); }
    let goal = d < 130 ? jack.pos : A.home;
    const dir = goal.clone().sub(A.g.position); const dl = dir.length();
    if (dl > 17) A.g.position.addScaledVector(dir.normalize(), Math.min(dl - 17, (d < 130 ? 15 : 8) * dt));
    A.g.lookAt(goal.x, A.g.position.y + (goal.y - A.g.position.y) * 0.3, goal.z);
    A.tail.rotation.y = Math.sin(time * 4) * 0.4;
    if (d < 19) hurtJack(SUB.anglerBite * dt);
  }
  seaHurt = false;
  // ---- torpedoes
  for (let i = deep.torps.length - 1; i >= 0; i--) {
    const t = deep.torps[i];
    t.m.position.addScaledVector(t.vel, dt); t.life -= dt;
    let hit = false;
    if (!A.dead && t.m.position.distanceTo(A.g.position) < 13) {
      hit = true; A.health -= SUB.torpedoDamage;
      if (A.health <= 0) { A.dead = true; A.deadT = 0; A.g.visible = false; jack.samples += 4; toast('🏆 You beat the ANGLER TITAN! +4 samples! It will come back later...', 5); }
    }
    for (const j of deep.jellies) if (j.visible && t.m.position.distanceTo(j.position) < 2.5) { hit = true; j.visible = false; setTimeout(() => { j.visible = true; }, 30000); }
    if (hit || t.life <= 0 || t.m.position.y < deepFloor(t.m.position.x, t.m.position.z)) { scene.remove(t.m); deep.torps.splice(i, 1); }
  }
}

// ---------------------------------------------------------------- THE LAST CITY + SURVIVORS
// Before the game: the tripods destroyed humanity. Jack can only save what's left.
const CITY_R = SURV.citySize;
const GATES = [0, Math.PI / 2, Math.PI, -Math.PI / 2]; // gate directions
const city = { walls: [], houses: [], sign: null };
{
  const wallMat = new THREE.MeshLambertMaterial({ color: '#8d8f93', flatShading: true });
  const N = Math.round(CITY_R * Math.PI * 2 / 4.2);
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2;
    if (GATES.some(gA => Math.abs(Math.atan2(Math.sin(a - gA), Math.cos(a - gA))) < 0.12)) continue;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1, 2), wallMat);
    const x = Math.cos(a) * CITY_R, z = Math.sin(a) * CITY_R;
    seg.position.set(x, heightAt(x, z), z); seg.rotation.y = -a + Math.PI / 2;
    seg.castShadow = true; seg.receiveShadow = true;
    scene.add(seg); city.walls.push(seg);
  }
  const houseSpots = [];
  const nHouses = SURV.howMany * SURV.housesPerSurvivor;
  for (let i = 0; i < nHouses; i++) {
    const ring = i % 3, r = (0.38 + ring * 0.2) * CITY_R;
    const a = i / nHouses * Math.PI * 2 + 0.3 + ring * 0.4;
    if (GATES.some(gA => Math.abs(Math.atan2(Math.sin(a - gA), Math.cos(a - gA))) < 0.15)) { houseSpots.push([Math.cos(a + 0.3) * r, Math.sin(a + 0.3) * r]); continue; }
    houseSpots.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let k = houseSpots.length - 1; k >= 0; k--) if (Math.hypot(houseSpots[k][0] - SUBBAY.x, houseSpots[k][1] - SUBBAY.z) < 11) houseSpots[k] = [houseSpots[k][0] * 0.55, houseSpots[k][1] * 0.55 + 8];
  for (let k = houseSpots.length - 1; k >= 0; k--) if (Math.abs(houseSpots[k][0] - AQ.x) < 16 && Math.abs(houseSpots[k][1] - AQ.z) < 11) houseSpots[k] = [-houseSpots[k][0] * 0.9 + 6, -houseSpots[k][1] * 0.9 - 4];
  const colors = ['#c9774a', '#d8b36a', '#7a9cc6', '#b05d5d', '#8fb07a', '#c7a0d0'];
  houseSpots.forEach(([x, z], i) => {
    const h = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3, 3.6), new THREE.MeshLambertMaterial({ color: colors[i % colors.length] }));
    base.position.y = 1.5;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 2.2, 4), new THREE.MeshLambertMaterial({ color: '#5a3a2a' }));
    roof.position.y = 4.1; roof.rotation.y = Math.PI / 4;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.1), new THREE.MeshLambertMaterial({ color: '#3a2a1a' }));
    door.position.set(0, 0.8, 1.81);
    h.add(base, roof, door); h.traverse(o => { o.castShadow = true; });
    h.position.set(x, heightAt(x, z), z); h.lookAt(0, h.position.y, 0);
    h.visible = false; scene.add(h); city.houses.push(h);
  });
}
function cityWallHeight() { if (cityState.destroyed) return 2; return Math.min(SURV.maxWallHeight, 2 + jack.rescued * SURV.wallGrowth); }
const cityState = { hp: PZ.cityHealth, destroyed: false };
function growCity() {
  const H = cityWallHeight();
  city.houses.forEach((h, i) => { h.rotation.z = cityState.destroyed ? 0.35 * (i % 2 ? 1 : -1) : 0; });
  city.walls.forEach(w => { w.scale.y = H; w.position.y = heightAt(w.position.x, w.position.z) + H / 2; });
  city.houses.forEach((h, i) => { h.visible = i < jack.rescued * SURV.housesPerSurvivor; });
}
growCity();
// walls block Jack (except at the 4 gates, or if he flies over them)
function cityWalls(p, y) {
  const r = Math.hypot(p.x, p.z);
  if (Math.abs(r - CITY_R) > 1.4) return;
  if (y > heightAt(p.x, p.z) + cityWallHeight()) return;
  const a = Math.atan2(p.z, p.x);
  if (GATES.some(gA => Math.abs(Math.atan2(Math.sin(a - gA), Math.cos(a - gA))) < 0.12)) return;
  const want = r < CITY_R ? CITY_R - 1.4 : CITY_R + 1.4;
  p.x *= want / r; p.z *= want / r;
}

const survivors = [];
const heartMat = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.font = '52px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('❤️', 32, 36); return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false }); })();
const SURVIVOR_LINES = ['Are... are the tripods gone?', 'I thought nobody was left!', 'Please, take me somewhere safe!', 'I\'ve been hiding for so long...', 'A real human! Finally!', 'Is it true there\'s a safe city?'];
function makePerson(shirt) {
  const g = new THREE.Group();
  const skinC = ['#f1c7a3', '#c98e64', '#8d5a3b', '#e8b48f'][Math.floor(Math.random() * 4)];
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.5), new THREE.MeshLambertMaterial({ color: shirt })); body.position.y = 1.55;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), new THREE.MeshLambertMaterial({ color: skinC })); head.position.y = 2.4;
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.58), new THREE.MeshLambertMaterial({ color: '#3a2a1a' })); hair.position.y = 2.72;
  const legsM = new THREE.MeshLambertMaterial({ color: '#4a4a5a' });
  const arms = [];
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1, 0.3), legsM); leg.position.set(sx * 0.2, 0.5, 0); g.add(leg);
    const arm = new THREE.Group(); arm.position.set(sx * 0.55, 2.05, 0);
    const am = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.9, 0.22), new THREE.MeshLambertMaterial({ color: skinC })); am.position.y = -0.4;
    arm.add(am); g.add(arm); arms.push(arm);
  }
  g.add(body, head, hair);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, arms };
}
{
  const shirts = ['#d94f4f', '#4f8fd9', '#e0b03a', '#7ac74f', '#b05fd0', '#ff8c3a'];
  const ruinMat = new THREE.MeshLambertMaterial({ color: '#6e6a66', flatShading: true });
  for (let i = 0; i < SURV.howMany; i++) {
    // spread them out: some on the plains, the rest in the other biomes
    const a = i / SURV.howMany * Math.PI * 2 + rand(-0.2, 0.2);
    const r = i % 3 === 0 ? rand(120, 260) : rand(360, 600);
    let x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x - VOLCANO.x, z - VOLCANO.z) < 60) { x *= 0.7; z *= 0.7; }
    const { g, arms } = makePerson(shirts[i % shirts.length]);
    const y = heightAt(x, z);
    g.position.set(x, y, z); scene.add(g);
    // the broken shelter they hid in
    for (let k = 0; k < 3; k++) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(rand(2, 4), rand(1.5, 3.5), 0.5), ruinMat);
      const wa = k * 2.1;
      w.position.set(x + Math.cos(wa) * 3, y + 1, z + Math.sin(wa) * 3); w.rotation.y = -wa + Math.PI / 2; w.rotation.z = rand(-0.2, 0.2);
      w.castShadow = true; scene.add(w);
    }
    const heart = new THREE.Sprite(heartMat); heart.scale.set(1.2, 1.2, 1); heart.visible = false; g.add(heart);
    survivors.push({ g, arms, heart, pos: g.position, state: 'hiding', line: SURVIVOR_LINES[i % SURVIVOR_LINES.length], walkT: 0, home: new THREE.Vector3() });
  }
}
function nearSurvivor() {
  if (jack.inSpace) return null;
  return survivors.find(s => s.state === 'hiding' && Math.hypot(s.pos.x - jack.pos.x, s.pos.z - jack.pos.z) < 5) || null;
}
function updateSurvivors(dt, time) {
  let followIdx = 0;
  for (const s of survivors) {
    let goal = null, speed = 0;
    if (s.state === 'caged') continue;
    if (s.state === 'hiding') {
      // wave for help when Jack is close
      const d = Math.hypot(s.pos.x - jack.pos.x, s.pos.z - jack.pos.z);
      const wave = d < 40 ? Math.sin(time * 8) * 0.6 + 2.6 : 0;
      s.arms[1].rotation.z = wave; s.arms[0].rotation.z = 0;
      if (d < 40) s.g.lookAt(jack.pos.x, s.pos.y, jack.pos.z);
    } else if (s.state === 'follow') {
      followIdx++;
      if (!jack.inSpace && !jack.inSea && !launching) {
        const d = Math.hypot(s.pos.x - jack.pos.x, s.pos.z - jack.pos.z);
        if (d > 3 + followIdx * 2) { goal = jack.pos; speed = d > 40 ? 22 : JACK.sprintSpeed * 0.95; }
        if (d > 150) s.pos.set(jack.pos.x - 3, 0, jack.pos.z - 3);
      }
      if (Math.hypot(s.pos.x - havenCenter().x, s.pos.z - havenCenter().z) < 40) { s.state = 'island'; jack.rescued++; s.home.set(havenCenter().x + rand(-30, 30), 0, havenCenter().z + rand(-30, 30)); growCity(); toast(`🏝️ Survivor saved! (${jack.rescued}/${survivors.length}) They LOVE New Haven!`, 5); continue; }
      if (Math.hypot(s.pos.x, s.pos.z) < CITY_R - 3) {
        s.state = 'home'; jack.rescued++;
        if (story.evacuated) { moveToIsland(s); toast(`🦅 Survivor saved! The Pelican flew them to NEW HAVEN. (${jack.rescued}/${survivors.length})`, 5); growCity(); continue; }
        s.home.set(rand(-CITY_R * 0.6, CITY_R * 0.6), 0, rand(-CITY_R * 0.6, CITY_R * 0.6));
        growCity();
        if (jack.rescued === 1) toast('🏰 Your first survivor! Together you start building <b>THE LAST CITY</b>. Its walls will grow taller with every survivor!', 7);
        else if (jack.rescued === survivors.length) toast('🎉 You saved EVERY survivor! The Last City is complete. Humanity has a new home!', 8);
        else toast(`🏰 Survivor saved! (${jack.rescued}/${survivors.length}) The Last City grows. The walls are ${Math.round(cityWallHeight())} tall now!`, 5);
      }
    } else if (s.state === 'island') {
      if (Math.hypot(s.home.x - s.pos.x, s.home.z - s.pos.z) < 1) { const C = havenCenter(); s.home.set(C.x + rand(-35, 35), 0, C.z + rand(-35, 35)); }
      goal = s.home; speed = 2.5;
    } else if (s.state === 'home') {
      // walk around inside the city
      // the survivors LOVE the aquarium (Patrick's idea), so they often go and look at it
      const atHome = Math.hypot(s.home.x - s.pos.x, s.home.z - s.pos.z) < 1;
      if (atHome) {
        s.lookT = (s.lookT || 0) + dt;
        const watching = aquarium.fish.length && Math.abs(s.pos.z - (AQ.z + aquarium.D / 2 + 2.5)) < 1.5 && Math.abs(s.pos.x - AQ.x) < aquarium.W / 2;
        if (watching) { s.g.rotation.y = Math.PI; s.arms[0].rotation.x = s.arms[1].rotation.x = -2.6 + Math.sin(time * 8 + s.walkT) * 0.4; s.heart.visible = true; s.heart.position.y = 3.6 + Math.sin(time * 3) * 0.3; }
        if (!watching || s.lookT > 8) {
          s.lookT = 0; s.heart.visible = false;
          if (aquarium.fish.length && Math.random() < 0.6) s.home.set(AQ.x + rand(-aquarium.W / 2 + 2, aquarium.W / 2 - 2), 0, AQ.z + aquarium.D / 2 + 2.5);
          else s.home.set(rand(-CITY_R * 0.6, CITY_R * 0.6), 0, rand(-CITY_R * 0.6, CITY_R * 0.6));
        }
      } else s.heart.visible = false;
      goal = atHome ? null : s.home; speed = 2;
    }
    if (goal && speed) {
      const a = Math.atan2(goal.x - s.pos.x, goal.z - s.pos.z);
      s.pos.x += Math.sin(a) * speed * dt; s.pos.z += Math.cos(a) * speed * dt;
      s.g.rotation.y = a; s.walkT += dt * speed;
      if (s.state === 'follow') cityWalls(s.pos, s.pos.y);
      s.arms[0].rotation.x = Math.sin(s.walkT) * 0.6; s.arms[1].rotation.x = -Math.sin(s.walkT) * 0.6; s.arms[1].rotation.z = 0;
    }
    s.pos.y = Math.max(heightAt(s.pos.x, s.pos.z), WATER_Y - 1.2);
  }
}

// ---------------------------------------------------------------- SPACE
const SPACE_Y = 3000;
const spaceBodies = [
  { id: 'station', name: 'Space Station', emoji: '🛰️', x: 0, z: 0, R: 34, k: 0.12, g: 1, color: '#c9d1da',
    fact: 'A real <b>space station</b> zooms around Earth so fast it goes all the way around in about 90 minutes. Astronauts on it see 16 sunrises every day!' },
  { id: 'moon', name: 'The Moon', emoji: '🌙', x: 360, z: 40, R: 120, k: 0.45, g: SPC.moonGravity, color: '#9a9a9a',
    fact: 'The <b>Moon</b> is smaller than Earth, so its <b>gravity</b> is weaker. You weigh about 1/6 as much there, so you can jump super high! There is no wind on the Moon, so the astronauts&#39; footprints are still there.' },
  { id: 'alien', name: 'Alien Planet', emoji: '🪐', x: -230, z: 400, R: 140, k: 0.45, g: SPC.alienGravity, color: '#7a4fa0',
    fact: 'A huge heavy planet has <b>stronger gravity</b>. On Jupiter, the biggest planet, you would weigh more than twice as much as on Earth. Jumping would be really hard!' },
  { id: 'mars', name: 'MARS', emoji: '🔴', x: 40, z: -340, R: 150, k: 0.45, g: MARS.gravity, color: '#b5502c',
    fact: '<b>Mars</b> is red because its dirt is full of <b>rust</b>. It has the biggest volcano in the whole solar system, <b>Olympus Mons</b>, almost 3 times taller than Mount Everest! A day on Mars is 24 hours and 37 minutes, almost like Earth.' },
];
spaceBodies.push({ id: 'aegis', name: 'Station Aegis', emoji: '🛰️', x: -340, z: -150, R: 60, k: 0.08, g: 1, color: '#cfd6de',
  fact: '<b>Station Aegis</b> (from KBS) has a giant spinning <b>ring</b>. Spinning pushes everything inside the ring outward, so it feels like gravity! Scientists call that pretend gravity <b>artificial gravity</b>.' });
// PLANET 4547B (Patrick's planet from KBS): Earth-like, green with a blue sea, and a LOT of lava
spaceBodies.push({ id: 'p4547', name: 'PLANET 4547B', emoji: '🌋', x: 430, z: -400, R: 170, k: 0.3, g: 1, color: '#4a9a3a',
  fact: '<b>Planet 4547B</b> (from KBS) is a lot like Earth, but with a LOT of lava. Real scientists have found lava planets too! <b>55 Cancri e</b> is so close to its star that its whole surface may be an ocean of melted rock, hotter than 2,000 °C.' });
// PLANET 4547G (Patrick): the deadliest planet in the entire universe. Cracked black rock full of lava.
spaceBodies.push({ id: 'p4547g', name: 'PLANET 4547G', emoji: '💀', x: 300, z: 420, R: 160, k: 0.3, g: 1, color: '#2a2224',
  fact: '<b>Planet 4547G</b> is the deadliest planet in the universe. Its ground is CRACKING. On real planets, the hard outside layer (the <b>crust</b>) is broken into giant pieces called <b>tectonic plates</b>. Where they pull apart, hot melted rock called <b>magma</b> comes up through the cracks.' });
// PANDORA (from KBS, Patrick): sky-blue air, two suns, crystal forests, big trees, the Kree-Lin
spaceBodies.push({ id: 'pandora', name: 'PANDORA', emoji: '💙', x: -470, z: -400, R: 130, k: 0.35, g: 1, color: '#3a9a7a',
  fact: '<b>Pandora</b> (from KBS) has sky-blue air and TWO suns. The Kree-Lin live here and tame titans.' });
// THE SCATTERED MOON (Patrick, Dec 16): a grey-blue icy moon under a giant ringed planet
spaceBodies.push({ id: 'scmoon', name: 'THE MOON IN THE OTHER REALITY', emoji: '🪐', x: 650, z: 200, R: 120, k: 0.4, g: SPC.moonGravity, color: '#8a9aa6',
  fact: 'This moon goes around a <b>giant ringed planet</b>. Small moons have weak gravity, so Jack can jump very high here.' });
// PHOBOS (Patrick): a lumpy grey moon of the new world 4548b
spaceBodies.push({ id: 'phobos', name: 'PHOBOS', emoji: '🌑', x: -520, z: 180, R: 110, k: 0.4, g: SPC.moonGravity, color: '#7a6a5a',
  fact: '<b>Phobos</b> is a small, lumpy moon with a giant crater called <b>Stickney</b>. Its gravity is so weak that a strong jump could almost throw you into space.' });
// THE BLACK HOLE PLANET (Patrick, Dec 16): dark purple rock under a black hole
spaceBodies.push({ id: 'bhplanet', name: 'THE PLANET UNDER THE BLACK HOLE', emoji: '🕳️', x: 60, z: 740, R: 130, k: 0.35, g: 1, color: '#3a2a4a',
  fact: 'This planet is being pulled toward a <b>black hole</b>. Close to a black hole, gravity pulls much harder on the side nearer to it, so things get stretched. Scientists call it <b>tidal force</b>.' });
// THE RED INFECTION RETURNS (Patrick, Dec 17): three ICE WORLDS full of water, and the RED PLANET where the infection landed
spaceBodies.push({ id: 'ice1', name: 'ICE WORLD 1', emoji: '🧊', x: 600, z: -150, R: 62, k: 0.4, g: SPC.moonGravity, color: '#cfe8f4', fact: 'An <b>ice world</b>. Lots of real moons are mostly ice! Jupiter&#39;s moon <b>Europa</b> and Saturn&#39;s moon <b>Enceladus</b> have whole oceans of water hiding under their ice.'.replace(/&#39;/g, '’') });
spaceBodies.push({ id: 'ice2', name: 'ICE WORLD 2', emoji: '🧊', x: -600, z: -120, R: 58, k: 0.4, g: SPC.moonGravity, color: '#bfe0f0', fact: 'Another <b>ice world</b>, frozen solid. Ice floats because water gets a little bigger when it freezes, so ice is lighter than the same amount of liquid water.' });
spaceBodies.push({ id: 'ice3', name: 'ICE WORLD 3', emoji: '🧊', x: 650, z: 520, R: 60, k: 0.4, g: SPC.moonGravity, color: '#d8eef8', fact: 'A third <b>ice world</b>. Comets are mostly ice and dust too. When one comes near the Sun, its ice turns to gas and makes a long glowing tail.' });
spaceBodies.push({ id: 'redplanet', name: 'THE RED PLANET', emoji: '🩸', x: -450, z: 560, R: 80, k: 0.35, g: 1, color: '#6a0a18', fact: 'The <b>red infection</b> landed here inside a couple of cryo pods. Red TENTACLES cover the ground. Its weakness is <b>WATER</b>.' });
for (const b of spaceBodies) b.cy = SPACE_Y - b.k * b.R; // sphere center, so the top is at SPACE_Y
function spaceBodyAt(x, z) { return spaceBodies.find(b => Math.hypot(x - b.x, z - b.z) < b.R) || null; }
function spaceGroundY(b, x, z) { const d = Math.hypot(x - b.x, z - b.z); return b.cy + b.k * Math.sqrt(Math.max(0, b.R * b.R - d * d)); }
function keepInSpace(p) { const r = Math.hypot(p.x - 60, p.z - 60); if (r > 820) { p.x = 60 + (p.x - 60) * 820 / r; p.z = 60 + (p.z - 60) * 820 / r; } }
const PAD = new THREE.Vector3(12, 0, -12); PAD.y = heightAt(PAD.x, PAD.z);
let rocket, spaceRocket, manta, launching = null;
{
  // planets: big squashed balls you walk on top of
  for (const b of spaceBodies) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(b.R, 48, 24), new THREE.MeshLambertMaterial({ color: b.color, flatShading: true }));
    m.scale.y = b.k; m.position.set(b.x, b.cy, b.z); m.receiveShadow = true; scene.add(m); b.mesh = m;
  }
  // moon craters
  const craterM = new THREE.MeshLambertMaterial({ color: '#7a7a7a' });
  const moon = spaceBodies[1];
  for (let i = 0; i < 18; i++) {
    const a = rand(0, 6.3), r = rand(0, moon.R - 20), x = moon.x + Math.cos(a) * r, z = moon.z + Math.sin(a) * r;
    const c = new THREE.Mesh(new THREE.TorusGeometry(rand(3, 9), rand(0.6, 1.4), 6, 16), craterM);
    c.rotation.x = Math.PI / 2; c.position.set(x, spaceGroundY(moon, x, z), z); scene.add(c);
  }
  // a flag! (people really put flags on the Moon)
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshLambertMaterial({ color: '#ff3b3b', side: THREE.DoubleSide }));
  flag.position.set(moon.x + 1.5, SPACE_Y + 6, moon.z); scene.add(flag);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 7), new THREE.MeshLambertMaterial({ color: '#ddd' }));
  pole.position.set(moon.x, SPACE_Y + 3.5, moon.z); scene.add(pole);
  // alien plants
  const alien = spaceBodies[2];
  const stemM = new THREE.MeshLambertMaterial({ color: '#3fd6a8' }), bulbM = new THREE.MeshBasicMaterial({ color: '#ff5ce1' });
  for (let i = 0; i < 70; i++) {
    const a = rand(0, 6.3), r = rand(10, alien.R - 15), x = alien.x + Math.cos(a) * r, z = alien.z + Math.sin(a) * r;
    const h = rand(3, 10), y = spaceGroundY(alien, x, z);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.6, h, 6), stemM); st.position.set(x, y + h / 2, z);
    const bu = new THREE.Mesh(new THREE.SphereGeometry(rand(0.8, 1.8), 8, 6), bulbM); bu.position.set(x, y + h, z);
    scene.add(st, bu);
  }
  // space station modules
  const st = spaceBodies[0];
  const modM = new THREE.MeshLambertMaterial({ color: '#e8edf2' }), panelM = new THREE.MeshLambertMaterial({ color: '#2b4a8f' });
  for (const [x, z, rot] of [[-14, -8, 0], [14, -8, 0], [0, -18, Math.PI / 2]]) {
    const mod = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 12, 12), modM);
    mod.rotation.z = Math.PI / 2; mod.rotation.y = rot; mod.position.set(st.x + x, SPACE_Y + 3, st.z + z); scene.add(mod);
  }
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(22, 0.3, 7), panelM); p.position.set(st.x + sx * 46, SPACE_Y + 6, st.z - 8); scene.add(p);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 16), modM); arm.rotation.z = Math.PI / 2; arm.position.set(st.x + sx * 28, SPACE_Y + 6, st.z - 8); scene.add(arm);
  }
  // stars
  const starGeo = new THREE.BufferGeometry(), pts = [];
  for (let i = 0; i < 2500; i++) {
    const v = new THREE.Vector3(rand(-1, 1), rand(-0.3, 1), rand(-1, 1)).normalize().multiplyScalar(rand(900, 1100));
    pts.push(v.x + 60, v.y + SPACE_Y, v.z + 200);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, fog: false })));
  // Earth, far below
  const earth = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), new THREE.MeshLambertMaterial({ color: '#2a6fc0' }));
  earth.position.set(60, SPACE_Y - 900, 200); scene.add(earth);
  for (let i = 0; i < 9; i++) {
    const land = new THREE.Mesh(new THREE.SphereGeometry(rand(60, 140), 12, 8), new THREE.MeshLambertMaterial({ color: '#4f9a3a' }));
    land.position.copy(earth.position).add(new THREE.Vector3(rand(-1, 1), rand(0.2, 1), rand(-1, 1)).normalize().multiplyScalar(470));
    land.scale.y = 0.4; land.lookAt(earth.position); scene.add(land);
  }

  // rockets (one on the launch pad in the city, one parked at the station)
  const makeRocket = () => {
    const r = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 10, 16), new THREE.MeshLambertMaterial({ color: '#f2f2f2' })); body.position.y = 6;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.5, 16), new THREE.MeshLambertMaterial({ color: '#e04040' })); nose.position.y = 12.75;
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), new THREE.MeshBasicMaterial({ color: '#59c8ff' })); win.position.set(0, 8, 1.62);
    r.add(body, nose, win);
    for (let i = 0; i < 3; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3, 2), new THREE.MeshLambertMaterial({ color: '#e04040' }));
      const a = i / 3 * Math.PI * 2; fin.position.set(Math.cos(a) * 1.8, 1.8, Math.sin(a) * 1.8); fin.rotation.y = -a; r.add(fin);
    }
    const flame = new THREE.Mesh(new THREE.ConeGeometry(1.3, 6, 12), new THREE.MeshBasicMaterial({ color: '#ffb02e' }));
    flame.rotation.x = Math.PI; flame.position.y = -2; flame.visible = false; r.add(flame); r.userData.flame = flame;
    r.traverse(o => { o.castShadow = true; });
    return r;
  };
  const padM = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.5, 1, 20), new THREE.MeshLambertMaterial({ color: '#4a4f57' }));
  padM.position.set(PAD.x, PAD.y + 0.5, PAD.z); scene.add(padM);
  rocket = makeRocket(); rocket.position.set(PAD.x, PAD.y + 1, PAD.z); rocket.visible = false; scene.add(rocket);
  spaceRocket = makeRocket(); spaceRocket.position.set(0, SPACE_Y, 8); scene.add(spaceRocket);

  // the space titan: a giant glowing manta ray that glides between the planets
  const mg = new THREE.Group();
  const wing = new THREE.Mesh(new THREE.ConeGeometry(18, 22, 3), new THREE.MeshLambertMaterial({ color: '#3b2a6b', flatShading: true }));
  wing.rotation.x = Math.PI / 2; wing.scale.y = 1.6; wing.scale.z = 0.15; mg.add(wing);
  const glowM = new THREE.MeshBasicMaterial({ color: '#b98cff' });
  for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), glowM); sp.position.set(i % 2 ? 6 : -6, 1.5, -6 + i * 3); mg.add(sp); }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.7, 24), glowM); tail.rotation.x = Math.PI / 2; tail.position.z = -22; mg.add(tail);
  scene.add(mg);
  manta = { group: mg, t: 0, cool: 0, seen: false };
}
function nearRocket() {
  if (jack.inSpace) return Math.hypot(jack.pos.x - spaceRocket.position.x, jack.pos.z - spaceRocket.position.z) < 6;
  return rocket.visible && Math.hypot(jack.pos.x - PAD.x, jack.pos.z - PAD.z) < 6;
}
function nearStation() { return Math.hypot(jack.pos.x, jack.pos.z) < 34; }
function nearManta() { return manta.cool <= 0 && jack.pos.distanceTo(manta.group.position) < 26; }
function launch() {
  if (piloting) exitMech();
  const toSpace = !jack.inSpace;
  launching = { t: 0, toSpace };
  jack.group.visible = false;
  toast(toSpace ? '🚀 3... 2... 1... LIFTOFF!' : '🌍 Heading home to Earth!', 3);
}
const visitedSpace = new Set();
// ATMOSPHERES (Patrick, Dec 16): every world with air gets its own sky and thick air; from space it glows.
const atmoShells = [];
function buildAtmospheres() { for (const b of spaceBodies) { const A = ATMO[b.id]; if (!A || !A.sky || b.atmo) continue; b.atmo = A;
  const sh = new THREE.Mesh(new THREE.SphereGeometry(b.R * 1.1, 40, 20), new THREE.MeshBasicMaterial({ color: A.sky, transparent: true, opacity: 0.22, side: THREE.BackSide, depthWrite: false, fog: false })); sh.scale.y = b.k * 1.6; sh.position.set(b.x, b.cy, b.z); scene.add(sh); atmoShells.push({ b, sh }); } }
let atmoT = 0;
function updateSpaceBiome(dt) {
  if (!atmoShells.length) buildAtmospheres();
  const here = jack.inSpace ? spaceBodyAt(jack.pos.x, jack.pos.z) : null, A = here && here.atmo && spaceBodies.includes(here) ? here.atmo : null, onAir = A && jack.pos.y < SPACE_Y + 160;
  atmoT += ((onAir ? 1 : 0) - atmoT) * Math.min(1, dt * 1.5);
  const want = new THREE.Color(jack.inSpace ? '#03030a' : '#9fd3f5'); if (A) want.lerp(new THREE.Color(A.sky), atmoT);
  scene.background.lerp(want, Math.min(1, dt * 2));
  scene.fog.color.copy(scene.background);
  scene.fog.far = jack.inSpace ? (A ? 3000 + (A.fogFar - 3000) * atmoT : 3000) : 520;
  for (const a of atmoShells) a.sh.visible = jack.inSpace && spaceBodies.includes(a.b) && !(a.b === here && atmoT > 0.3);
  if (!jack.inSpace) return;
  const b = here;
  if (A && !seenDeep.has('atmo')) { seenDeep.add('atmo'); FACTS.push({ title: '🌫️ Atmospheres', text: 'An <b>atmosphere</b> is the blanket of air around a world. It makes the sky look coloured and the faraway things look hazy. Earth&#39;s air makes the sky blue; Mars has thin, dusty air, so its sky is orange-brown. The real Moon has almost no air at all, so its sky is black, even in the daytime.'.replace(/&#39;/g, '’') }); factsKnown = FACTS.length; toast('🌫️ This world has its own SKY and AIR. New journal page: Atmospheres.', 5); }
  $('biome').textContent = b ? b.emoji + ' ' + b.name : '✨ Outer Space';
  if (b && !visitedSpace.has(b.id)) {
    visitedSpace.add(b.id);
    FACTS.push({ title: b.emoji + ' ' + b.name, text: b.fact });
    factsKnown = FACTS.length;
    toast(`${b.emoji} You reached <b>${b.name}</b>! 📖 New journal page (J)`, 5);
  }
}
function updateSpace(dt, time) {
  // the Void Manta glides in a big loop
  manta.t += dt * 0.12; manta.cool -= dt;
  const mx = 60 + Math.cos(manta.t) * 260, mz = 200 + Math.sin(manta.t * 1.3) * 220;
  manta.group.position.set(mx, SPACE_Y + 25 + Math.sin(time) * 6, mz);
  manta.group.rotation.y = Math.atan2(-Math.sin(manta.t) * 260, Math.cos(manta.t * 1.3) * 1.3 * 220);
  manta.group.rotation.z = Math.sin(time * 1.5) * 0.25;
  if (jack.inSpace) {
    const d = jack.pos.distanceTo(manta.group.position);
    if (d < 160 && !manta.seen) {
      manta.seen = true;
      FACTS.push({ title: '👾 Void Manta', text: 'A space titan that glides between planets. In space there is <b>no air</b>, and sound needs air to travel. So in real space, even a giant monster would be totally silent!' });
      factsKnown = FACTS.length;
      toast('👾 A space titan! The <b>Void Manta</b>. 📖 New journal page (J)', 5);
    }
    if (d < 14) hurtJack(SPC.spaceTitanDamage * dt);
  }
  // rocket launch / landing
  if (launching) {
    launching.t += dt;
    const L = launching, r = L.toSpace ? rocket : spaceRocket;
    r.userData.flame.visible = true; r.userData.flame.scale.y = 0.8 + Math.random() * 0.5;
    const base = L.toSpace ? PAD.y + 1 : SPACE_Y;
    r.position.y = base + L.t * L.t * 25;
    jack.pos.set(r.position.x, r.position.y + 6, r.position.z);
    if (L.t > 3.2) {
      r.userData.flame.visible = false; r.position.y = base;
      jack.inSpace = L.toSpace;
      if (L.toSpace) jack.pos.set(4, SPACE_Y + 2, 14);
      else jack.pos.set(PAD.x + 6, PAD.y + 2, PAD.z + 6);
      jack.vel.set(0, 0, 0);
      jack.group.visible = true;
      launching = null;
      toast(jack.inSpace ? '🛰️ Welcome to SPACE! Walk off the station and your jump jet floats you to the Moon 🌙 or the Alien Planet 🪐.' : '🌍 Back on Earth!', 6);
    }
  }
}

// ---------------------------------------------------------------- enemy shots (tripod lasers + Lavanac's fireballs)
const shots = [];
function enemyShot(from, to, speed, color, size, dmg, grav = 0) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(size, 8, 6), new THREE.MeshBasicMaterial({ color }));
  m.position.copy(from);
  const t = from.distanceTo(to) / speed;
  const vel = to.clone().sub(from).divideScalar(t); vel.y += grav * t / 2; // aim so it lands on target
  scene.add(m);
  shots.push({ mesh: m, vel, life: 6, dmg, grav, size });
}
function updateShots(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    s.vel.y -= s.grav * dt;
    s.mesh.position.addScaledVector(s.vel, dt);
    s.life -= dt;
    const p = s.mesh.position;
    let gone = s.life <= 0 || p.y < heightAt(p.x, p.z) - 1;
    if ((!jack.inSpace || s.space) && p.distanceTo(tmp.set(jack.pos.x, jack.pos.y + 1.5, jack.pos.z)) < 1.6 + s.size) { hurtJack(s.dmg, true); gone = true; }
    if (gone) { scene.remove(s.mesh); shots.splice(i, 1); }
  }
}

// ---------------------------------------------------------------- MARS TRIPODS
// They came from Mars. They destroyed humanity. Now they hunt for the survivors.
const tripods = [];
function makeTripod() {
  const g = new THREE.Group();
  const metal = new THREE.MeshLambertMaterial({ color: '#7a3a2a', flatShading: true });
  const dark = new THREE.MeshLambertMaterial({ color: '#3a1d17', flatShading: true });
  const head = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), metal);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(6, 5, 1.6, 14), dark);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), new THREE.MeshBasicMaterial({ color: TRI.laserColor }));
  eye.position.set(0, -0.2, 5.6);
  const lightM = new THREE.MeshBasicMaterial({ color: '#ff5a5a', transparent: true, opacity: 0.12, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(14, 40, 16, 1, true), lightM); // scanner light
  beam.rotation.x = Math.PI / 2 + 0.6; beam.position.set(0, -12, 18);
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 3.6, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#ffb02e', wireframe: true }));
  cage.position.y = -4; cage.visible = false;
  head.add(dome, rim, eye, beam, cage);
  g.add(head);
  const legs = [];
  for (let i = 0; i < 3; i++) {
    const leg = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 14, 6), dark); upper.position.y = -7;
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 14, 6), metal); lower.position.y = -20;
    leg.add(upper, lower); g.add(leg); legs.push(leg);
  }
  g.traverse(o => { if (o.isMesh && o.material !== lightM) o.castShadow = true; });
  scene.add(g);
  const t = { group: g, head, legs, cage, beam, lightM, pos: new THREE.Vector3(), headPos: new THREE.Vector3(), yaw: 0, state: 'arrive', stateT: 0, health: TRI.health, dead: false, deadT: 0, target: new THREE.Vector3(), prey: null, captive: null, shotT: 0, walkT: 0, alt: 0 };
  spawnTripod(t);
  tripods.push(t);
}
function spawnTripod(t) {
  const [x, z] = randLand(120);
  t.pos.set(x, heightAt(x, z), z); t.health = TRI.health; t.dead = false; t.state = 'arrive'; t.stateT = 0; t.alt = 300;
  t.group.visible = true; t.group.rotation.set(0, 0, 0); t.prey = null;
  t.target.set(x, 0, z);
}
function damageTripod(t, n) {
  if (t.dead) return;
  t.health -= n;
  if (t.state === 'wander' || t.state === 'hunt') { t.state = 'attack'; t.stateT = 0; }
  if (t.health <= 0) {
    t.dead = true; t.deadT = 0; jack.samples += 2;
    if (t.captive) {
      t.captive.state = 'hiding'; t.captive.g.visible = true; t.captive.pos.set(t.pos.x + 3, 0, t.pos.z); t.captive = null; t.cage.visible = false;
      toast('💥 Tripod DESTROYED! +2 samples. You freed the survivor it captured! 🧑', 5);
    } else toast('💥 Tripod DESTROYED! +2 samples', 4);
  }
}
let seenTripod = false;
function updateTripod(t, dt, time) {
  const H = 26;
  if (t.dead) {
    t.deadT += dt;
    t.group.rotation.z = Math.min(1.4, t.deadT);
    t.group.position.y = t.pos.y + H - Math.min(H - 3, t.deadT * 12);
    if (t.deadT > 90 && !story.marsDone) spawnTripod(t);
    return;
  }
  t.stateT += dt;
  let speed = 0, goal = null;
  const dJack = Math.hypot(jack.pos.x - t.pos.x, jack.pos.z - t.pos.z);
  const canSee = !jack.dead && !jack.inSpace && !jack.inSea && !launching && dJack < TRI.seeDistance && !(jack.sneaking && inTallGrass(jack.pos.x, jack.pos.z)) && Math.hypot(jack.pos.x, jack.pos.z) > CITY_R + 2 && !atOutpost();
  if (t.state === 'arrive') {
    // falls from the sky like a red meteor from Mars
    t.alt = Math.max(0, t.alt - dt * 120);
    if (t.alt <= 0) { t.state = 'wander'; t.stateT = 0; }
  } else if (t.state === 'wander' || t.state === 'hunt') {
    // look for survivors who are hiding or following Jack
    if (!t.captive && (!t.prey || t.prey.state === 'home' || t.prey.state === 'caged')) {
      t.prey = null;
      let best = 220;
      for (const s of survivors) if (s.state === 'hiding' || s.state === 'follow') {
        const d = Math.hypot(s.pos.x - t.pos.x, s.pos.z - t.pos.z);
        if (d < best) { best = d; t.prey = s; }
      }
    }
    if (t.prey && !t.captive) {
      t.state = 'hunt'; goal = t.prey.pos; speed = TRI.speed;
      if (Math.hypot(t.prey.pos.x - t.pos.x, t.prey.pos.z - t.pos.z) < 6) {
        t.captive = t.prey; t.prey.state = 'caged'; t.prey.g.visible = false; t.cage.visible = true; t.prey = null;
        toast('😱 A tripod CAPTURED a survivor! Destroy it to set them free!', 5);
      }
    } else {
      t.state = 'wander'; goal = t.target; speed = TRI.speed * 0.6;
      if (Math.hypot(t.target.x - t.pos.x, t.target.z - t.pos.z) < 10) { const [x, z] = randLand(60); t.target.set(x, 0, z); }
    }
    if (canSee) { t.state = 'attack'; t.stateT = 0; toast('🔴 A tripod spotted you! Its horn blasts!', 2); }
  } else if (t.state === 'attack') {
    goal = dJack > 35 ? jack.pos : null; speed = TRI.speed;
    t.shotT -= dt;
    if (canSee && t.shotT <= 0) {
      t.shotT = 1.3;
      enemyShot(t.headPos.clone(), new THREE.Vector3(jack.pos.x, jack.pos.y + 1.5, jack.pos.z), 70, TRI.laserColor, 0.5, TRI.laserDamage);
    }
    if (!canSee && t.stateT > 6) { t.state = 'wander'; t.stateT = 0; }
    if (canSee) t.stateT = 0;
  }
  if (t.raid && t.state !== 'arrive' && (t.state !== 'attack' || !canSee)) {
    goal = t.raidGoal; speed = TRI.speed;
    if (Math.hypot(t.pos.x, t.pos.z) < CITY_R + 25) { speed = 0; t.shotT -= dt; if (t.shotT <= 0) { t.shotT = 1.6; enemyShot(t.headPos.clone(), new THREE.Vector3(t.raidGoal.x * 0.6, heightAt(0, 0) + 6, t.raidGoal.z * 0.6), 60, TRI.laserColor, 0.5, TRI.laserDamage); } }
  }
  const look = goal || (t.state === 'attack' ? jack.pos : null);
  if (look) {
    const want = Math.atan2(look.x - t.pos.x, look.z - t.pos.z);
    let diff = want - t.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    t.yaw += Math.sign(diff) * Math.min(Math.abs(diff), dt * 1.5);
  }
  if (goal && speed) {
    t.pos.x += Math.sin(t.yaw) * speed * dt; t.pos.z += Math.cos(t.yaw) * speed * dt;
    keepOnLand(t.pos, SHORE_R - 30);
    // tripods can't get into the Last City: the walls are too high!
    const r = Math.hypot(t.pos.x, t.pos.z); if (r < CITY_R + 12) { t.pos.x *= (CITY_R + 12) / r; t.pos.z *= (CITY_R + 12) / r; }
    t.walkT += dt * speed * 0.15;
  }
  t.pos.y = heightAt(t.pos.x, t.pos.z);
  t.group.position.set(t.pos.x, t.pos.y + H + t.alt, t.pos.z);
  t.head.rotation.y = t.yaw;
  t.legs.forEach((leg, i) => {
    const a = i / 3 * Math.PI * 2 + t.yaw;
    leg.position.set(0, 0, 0);
    leg.rotation.set(Math.cos(a) * 0.45 + Math.sin(t.walkT + i * 2.1) * 0.15 * (speed ? 1 : 0), 0, -Math.sin(a) * 0.45);
  });
  t.lightM.color.set(t.state === 'attack' ? '#ff2020' : '#ffe9a0');
  t.headPos.copy(t.group.position);
  if (!seenTripod && dJack < 150 && t.state !== 'arrive' && !jack.inSpace) {
    seenTripod = true;
    FACTS.push({ title: '🔴 Mars Tripods', text: 'Giant three-legged machines from <b>Mars</b>. They destroyed humanity, and now they hunt the survivors. Mars looks red because its dirt is full of <b>rust</b>, the same orange stuff that grows on old bikes left in the rain!' });
    factsKnown = FACTS.length;
    toast('🔴 A MARS TRIPOD! 📖 New journal page (J)', 4);
  }
}
for (let i = 0; i < TRI.howMany; i++) makeTripod();
// first tripods start already standing, not falling
tripods.forEach(t => { t.alt = 0; t.state = 'wander'; });

// ---------------------------------------------------------------- LAVANAC, King of the Volcano (4 heads!)
const lav = { group: new THREE.Group(), heads: [], wings: [], health: LAVA.health, dead: false, deadT: 0, awake: false, t: 0, fireT: 0, seen: false };
{
  const S = LAVA.size * 1.6;
  const scale = new THREE.MeshLambertMaterial({ color: '#7a1f12', flatShading: true });
  const belly = new THREE.MeshLambertMaterial({ color: '#e0892f', flatShading: true });
  const glowM = new THREE.MeshBasicMaterial({ color: '#ffd23f' });
  const g = lav.group;
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), scale); body.scale.set(6, 5, 10); g.add(body);
  const bel = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), belly); bel.scale.set(5, 3.6, 8.5); bel.position.y = -1.6; g.add(bel);
  // FOUR necks and heads
  for (let i = 0; i < 4; i++) {
    const spread = (i - 1.5) * 0.45;
    const neck = new THREE.Group(); neck.position.set(Math.sin(spread) * 4, 2, 7); neck.rotation.set(-0.7, spread, 0);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.8, 12, 8), scale); n.position.y = 6; neck.add(n);
    const head = new THREE.Group(); head.position.y = 12.5;
    const skull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 4.4), scale); skull.position.z = 1;
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 4), belly); jaw.position.set(0, -1.3, 1.2);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 5), glowM); eye.position.set(sx * 1.2, 0.5, 2.6); head.add(eye);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2.6, 5), belly); horn.position.set(sx * 0.9, 1.8, -0.6); horn.rotation.x = -0.6; head.add(horn);
    }
    head.add(skull, jaw);
    head.rotation.x = 0.7;
    neck.add(head); g.add(neck);
    lav.heads.push({ neck, head });
  }
  for (const sx of [-1, 1]) {
    const wing = new THREE.Group(); wing.position.set(sx * 5, 3, 1);
    const w = new THREE.Mesh(new THREE.ConeGeometry(12, 22, 3), new THREE.MeshLambertMaterial({ color: '#4a120b', side: THREE.DoubleSide, flatShading: true }));
    w.scale.z = 0.1; w.rotation.z = sx * Math.PI / 2; w.position.x = sx * 11; wing.add(w); g.add(wing); lav.wings.push(wing);
  }
  let tz = -9;
  for (let i = 0; i < 8; i++) { const r = 2.6 - i * 0.28; const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), scale); seg.position.set(0, -i * 0.3, tz); tz -= r * 1.7; g.add(seg); }
  for (let i = 0; i < 7; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.8, 3, 4), belly); sp.position.set(0, 5, 6 - i * 2.4); g.add(sp); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.scale.setScalar(S);
  scene.add(g);
  lav.home = new THREE.Vector3(VOLCANO.x, heightAt(VOLCANO.x, VOLCANO.z) + 30, VOLCANO.z);
  g.position.copy(lav.home);
}
function damageLavanac(n) {
  if (lav.dead) return;
  lav.health -= n; lav.awake = true;
  if (lav.health <= 0) {
    lav.dead = true; lav.deadT = 0; jack.samples += LAVA.reward;
    toast(`👑🔥 You defeated <b>LAVANAC</b>, King of the Volcano!!! +${LAVA.reward} samples!`, 8);
  }
}
function updateLavanac(dt, time) {
  const g = lav.group;
  if (lav.dead) {
    lav.deadT += dt;
    g.position.y = Math.max(heightAt(g.position.x, g.position.z) + 6, g.position.y - dt * 25);
    g.rotation.z = Math.min(1.2, lav.deadT * 0.6);
    if (lav.deadT > 180) { lav.dead = false; lav.health = LAVA.health; lav.awake = false; g.rotation.z = 0; g.position.copy(lav.home); }
    return;
  }
  lav.t += dt;
  const dJack = Math.hypot(jack.pos.x - lav.home.x, jack.pos.z - lav.home.z);
  if (!jack.inSpace && !jack.inSea && !launching && dJack < LAVA.wakeDistance) {
    if (!lav.awake) toast('🌋 The volcano RUMBLES... <b>LAVANAC</b> is awake!', 4);
    lav.awake = true;
  }
  if (jack.dead || jack.inSpace || dJack > LAVA.wakeDistance * 1.8) lav.awake = false;
  if (!lav.seen && dJack < 300 && !jack.inSpace) {
    lav.seen = true;
    FACTS.push({ title: '👑 Lavanac, King of the Volcano', text: 'A dragon with <b>four heads</b>, like the hydra in old Greek stories. Dragons are made up, but there is a REAL <b>Komodo dragon</b>: the biggest lizard on Earth, as long as a couch! And there is a real tiny pond animal called a <b>hydra</b> that can regrow its whole body from a little piece.' });
    factsKnown = FACTS.length;
    toast('👑 You spotted <b>LAVANAC</b>, King of the Volcano! 📖 New journal page (J)', 5);
  }
  let want;
  if (lav.awake) {
    // fly in big circles around Jack... and every so often, SWOOP down to EAT him!
    const a = lav.t * 0.35;
    lav.diveT = (lav.diveT ?? 12) - dt;
    if (lav.diveT < 0) {
      want = new THREE.Vector3(jack.pos.x, jack.pos.y + 4, jack.pos.z);
      if (lav.diveT > -0.1) toast('⚠️ LAVANAC IS DIVING AT YOU! RUN!', 2);
      if (lav.diveT < -4) lav.diveT = 14;
      if (g.position.distanceTo(want) < 13 * LAVA.size && !jack.dead) {
        lav.diveT = 14;
        hurtJack(99999);
        toast('🐉 GULP! Lavanac is SO big it ATE you! Back to the Last City...', 4);
      }
    } else
    want = new THREE.Vector3(jack.pos.x + Math.cos(a) * 70, Math.max(jack.pos.y, heightAt(jack.pos.x, jack.pos.z)) + 45, jack.pos.z + Math.sin(a) * 70);
    lav.fireT -= dt;
    if (lav.fireT <= 0) {
      lav.fireT = 1.1;
      const h = lav.heads[Math.floor(Math.random() * 4)].head;
      const from = h.getWorldPosition(new THREE.Vector3());
      const lead = new THREE.Vector3(jack.pos.x + jack.vel.x * 0.8, jack.pos.y + 1, jack.pos.z + jack.vel.z * 0.8);
      enemyShot(from, lead, 55, '#ff7b1c', 1.4, LAVA.fireDamage, 10);
    }
  } else {
    want = lav.home.clone(); want.y += Math.sin(lav.t) * 3;
  }
  g.position.lerp(want, Math.min(1, dt * (lav.awake && lav.diveT < 0 ? 1.1 : 0.6)));
  const dir = want.clone().sub(g.position);
  if (dir.lengthSq() > 4) g.rotation.y = Math.atan2(dir.x, dir.z);
  const flap = Math.sin(time * (lav.awake ? 5 : 1.5)) * (lav.awake ? 0.6 : 0.15);
  lav.wings[0].rotation.z = flap; lav.wings[1].rotation.z = -flap;
  lav.heads.forEach((h, i) => { h.neck.rotation.z = Math.sin(time * 1.3 + i) * 0.15; });
}

// ---------------------------------------------------------------- PLASMAZILLA (Patrick: "a new enemy, Plasmazilla... in all biomes... a nuclear breath")
const tmp2 = new THREE.Vector3();
const pz = { pos: new THREE.Vector3(), yaw: 0, walkT: 0, state: 'roam', stateT: 0, health: PZ.health, dead: false, deadT: 0, target: new THREE.Vector3(), aim: new THREE.Vector3(), seen: false, lostT: 0, warned: false };
{
  const S = PZ.size, g = new THREE.Group();
  const skin = new THREE.MeshLambertMaterial({ color: '#2a2233', flatShading: true });
  const belly = new THREE.MeshLambertMaterial({ color: '#4a3a52', flatShading: true });
  const plasmaCol = new THREE.Color(PZ.plasmaColor);
  // body: a tall titan that stands on two legs
  const torso = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin); torso.scale.set(8, 12, 7); torso.position.y = 26; torso.rotation.x = 0.25; g.add(torso);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), belly); chest.scale.set(6, 9, 4); chest.position.set(0, 25, 3.6); chest.rotation.x = 0.25; g.add(chest);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.5, 8, 10), skin); neck.position.set(0, 38, 3); neck.rotation.x = 0.5; g.add(neck);
  const head = new THREE.Group(); head.position.set(0, 42, 6); g.add(head);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(6, 5, 8), skin); skull.position.z = 2; head.add(skull);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 5), skin); snout.position.set(0, -0.6, 7); head.add(snout);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.4, 7), belly); jaw.position.set(0, -3, 5); head.add(jaw);
  const eyeM = new THREE.MeshBasicMaterial({ color: plasmaCol });
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 6), eyeM); e.position.set(sx * 3, 1.2, 5); head.add(e); }
  const mouthGlow = new THREE.Mesh(new THREE.SphereGeometry(1.8, 10, 8), new THREE.MeshBasicMaterial({ color: plasmaCol, transparent: true, opacity: 0.0 })); mouthGlow.position.set(0, -1.8, 9.5); head.add(mouthGlow);
  // arms with claws
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.6, 10, 8), skin); arm.position.set(sx * 8.5, 27, 4); arm.rotation.set(-0.9, 0, sx * 0.3); g.add(arm);
    for (let k = -1; k <= 1; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.6, 4), belly); c.position.set(sx * 9.8 + k * 0.8, 23, 9); c.rotation.x = 1.6; g.add(c); }
  }
  // legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(sx * 5.5, 18, -1);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3, 11, 10), skin); thigh.position.y = -5; leg.add(thigh);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.4, 9, 10), skin); shin.position.set(0, -13, -0.5); leg.add(shin);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(5, 2, 7), belly); foot.position.set(0, -17.2, 1.5); leg.add(foot);
    g.add(leg); legs.push(leg);
  }
  // long tail
  const tail = []; let tz = -6, ty = 18;
  for (let i = 0; i < 12; i++) { const r = 5.6 - i * 0.4; const t = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), skin); t.scale.z = 1.8; t.position.set(0, ty, tz); g.add(t); tail.push(t); tz -= r * 2.7; ty = Math.max(9, ty - 0.8); }
  // glowing plasma crystal spikes along the back + tail (they light up tail -> head before the breath)
  const spikes = [];
  const addSpike = (x, y, z, h, order) => { const m = new THREE.MeshBasicMaterial({ color: '#3b2b4a' }); const sp = new THREE.Mesh(new THREE.ConeGeometry(h * 0.35, h, 4), m); sp.position.set(x, y, z); sp.rotation.x = -0.35; g.add(sp); spikes.push({ m, order }); };
  const nBack = spikes.length;
  tail.forEach((t, i) => addSpike(0, t.position.y + 5 - i * 0.35, t.position.z, 4 - i * 0.25, 1 - i / 22));
  const tailSpikeMeshes = new Set(g.children.slice(-tail.length));
  for (let i = 0; i < 7; i++) for (const sx of [-1.6, 0, 1.6]) addSpike(sx, 22 + i * 2.6, -5.5 + i * 0.9, (sx === 0 ? 6 : 4.2) - i * 0.25, 0.5 - i / 14);
  // T. rex stance (Patrick): the upper body leans forward over the hips, the big tail balances it
  const body = new THREE.Group(), upper = new THREE.Group(), tailG = new THREE.Group(); upper.position.y = 18; tailG.position.y = 18;
  for (const c of [...g.children]) {
    g.remove(c);
    if (tail.includes(c) || tailSpikeMeshes.has(c)) { c.position.y -= 18; tailG.add(c); }
    else if (legs.includes(c)) body.add(c);
    else { c.position.y -= 18; upper.add(c); }
  }
  body.add(upper, tailG); g.add(body);
  // alien parts (only Form 4): antennae with glowing tips
  const alienParts = new THREE.Group();
  for (const sx of [-1, 1]) { const an = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 7), skin); an.position.set(sx * 2, 5, 0); an.rotation.z = -sx * 0.4; alienParts.add(an); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshBasicMaterial({ color: '#7dff4a' })); tip.position.set(sx * 3.4, 8.2, 0); alienParts.add(tip); }
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), new THREE.MeshBasicMaterial({ color: '#7dff4a' })); e.position.set(sx * 3, 1.4, 4.4); e.scale.set(1, 0.6, 0.6); alienParts.add(e); }
  alienParts.visible = false; head.add(alienParts);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // the breath beam
  const beamGeo = new THREE.CylinderGeometry(1.6, 1.6, 1, 12, 1, true); beamGeo.rotateX(Math.PI / 2); beamGeo.translate(0, 0, 0.5);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: plasmaCol, transparent: true, opacity: 0.8 }));
  const core = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: '#ffffff' })); core.scale.set(0.4, 0.4, 1); beam.add(core);
  beam.visible = false;
  const blast = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: plasmaCol, transparent: true, opacity: 0.5, depthWrite: false })); blast.visible = false;
  scene.add(g, beam, blast);
  Object.assign(pz, { eyeM, group: g, body, upper, tailG, alienParts, skin, head, mouthGlow, legs, tail, spikes, beam, blast, plasmaCol, form: 3, scale: S });
}
// Patrick: Plasmazilla comes from the sea and EVOLVES through 4 forms
const PZ_FORMS = [
  null,
  { name: 'Form 1: Sea Baby', size: 0.3, hp: 300, speed: 6 },
  { name: 'Form 2: Land Crawler', size: 0.55, hp: 600, speed: 8 },
  { name: 'Form 3: PLASMAZILLA', size: 1, hp: PZ.health, speed: PZ.walkSpeed },
  { name: 'Form 4: ALIEN', size: 0.42, hp: 500, speed: 13 },
];
const PZ_FORM_FACTS = {
  1: { title: '🩸 Plasmazilla Form 1', text: 'It starts small and crawls out of the sea... and it can squirt BLOOD! Real life: the <b>horned lizard</b> can squirt blood out of its eyes to scare away coyotes!' },
  2: { title: '🦎 Plasmazilla Form 2', text: 'It made it onto LAND! Real life: millions of years ago, the first fish with leg-like fins, like <b>Tiktaalik</b>, crawled out of the water onto land.' },
  4: { title: '👽 Plasmazilla Form 4', text: 'The last form is small, fast and ALIEN, and it floats! Real life: when an animal changes its whole body as it grows, like a tadpole turning into a frog, it’s called <b>metamorphosis</b>.' },
};
function setForm(n) {
  const F = PZ_FORMS[n];
  pz.form = n; pz.health = F.hp; pz.maxHp = F.hp; pz.scale = PZ.size * F.size;
  pz.body.scale.setScalar(pz.scale);
  pz.body.rotation.x = n === 1 ? 1.35 : n === 2 ? 0.75 : 0;   // swimming flat, crawling, standing
  pz.upper.rotation.x = n === 3 ? 0.55 : n === 4 ? 0.2 : 0;    // T. rex lean
  pz.tailG.rotation.x = -pz.body.rotation.x * 0.9;             // the tail stays low behind it
  pz.alienParts.visible = n === 4;
  pz.body.position.y = n === 1 ? 2 : n === 2 ? 3 * pz.scale : 0;
  pz.skin.color.set(n === 4 ? '#3a1f5a' : '#2a2233'); pz.skin.emissive.set(n === 4 ? '#3d0f5c' : '#000000');
  pz.state = 'march'; pz.stateT = 0; pz.shotT = 1; pz.firing = false; pz.beam.visible = false; pz.blast.visible = false; pz.mouthGlow.material.opacity = 0;
  setSpikes(n === 4 ? 1.3 : 0);
  if (PZ_FORM_FACTS[n] && !seenPzForms.has(n)) { seenPzForms.add(n); FACTS.push(PZ_FORM_FACTS[n]); factsKnown = FACTS.length; }
}
const seenPzForms = new Set();
// ---- the PLASMAZILLA CLONE, frozen in a giant ice cube (Patrick's idea)
const pzStory = { beaten: false, cloneBeaten: false };
const ICE_CUBE = (() => { const a = -Math.PI / 2 + 0.15, r = 540; const x = Math.cos(a) * r, z = Math.sin(a) * r; return new THREE.Vector3(x, heightAt(x, z), z); })();
const iceCube = new THREE.Group();
{
  const iceM = new THREE.MeshLambertMaterial({ color: '#cfeefc', transparent: true, opacity: 0.82, flatShading: true });
  const big = new THREE.Mesh(new THREE.BoxGeometry(34, 52, 34), iceM); big.position.y = 24; iceCube.add(big);
  // jagged icy chunks so it blends into the mountain
  for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(5, 11)), new THREE.MeshLambertMaterial({ color: '#e8f6ff', flatShading: true })); c.position.set(rand(-20, 20), rand(0, 50), rand(-20, 20)); if (Math.abs(c.position.x) < 15 && Math.abs(c.position.z) < 15) c.position.x += 18 * Math.sign(c.position.x || 1); iceCube.add(c); }
  iceCube.position.copy(ICE_CUBE); iceCube.visible = false; scene.add(iceCube);
}
const iceChunks = [];
function setPzColor(hex) {
  pz.plasmaCol.set(hex); pz.beam.material.color.set(hex); pz.blast.material.color.set(hex); pz.mouthGlow.material.color.set(hex); pz.eyeM.color.set(hex);
}
function setupFrozenClone() {
  pz.clone = true; pz.dead = false; pz.group.rotation.z = 0; pz.evolveT = 0;
  setPzColor(PZ.cloneColor); setForm(3);
  pz.state = 'frozen'; pz.stateT = 0;
  pz.pos.set(ICE_CUBE.x, ICE_CUBE.y, ICE_CUBE.z); pz.yaw = Math.atan2(-ICE_CUBE.x, -ICE_CUBE.z);
  pz.group.position.copy(pz.pos); pz.group.rotation.y = pz.yaw; pz.group.visible = true;
  pz.eyeM.color.set('#10202a'); setSpikes(0);
  pz.skin.color.set('#5a7a8a');
  iceCube.visible = true;
}
function updateFrozenClone(dt, time) {
  const d = Math.hypot(jack.pos.x - ICE_CUBE.x, jack.pos.z - ICE_CUBE.z);
  if (pz.state === 'frozen') {
    if (d < PZ.cloneWakeDistance && !jack.inSpace && !jack.inSea && !jack.dead) {
      pz.state = 'waking'; pz.stateT = 0;
      pz.eyeM.color.set(PZ.cloneColor);
      toast('👁️ ...an EYE just opened inside the ice...', 4);
    }
    return;
  }
  // waking up: the cube shakes and cracks
  pz.stateT += dt;
  iceCube.position.set(ICE_CUBE.x + Math.sin(time * 40) * pz.stateT * 0.4, ICE_CUBE.y, ICE_CUBE.z + Math.cos(time * 37) * pz.stateT * 0.4);
  setSpikes(pz.stateT / 3 * 1.3);
  if (pz.stateT > 3) {
    iceCube.visible = false;
    for (let i = 0; i < 26; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(rand(2, 6), rand(2, 6), rand(2, 6)), new THREE.MeshLambertMaterial({ color: '#dff4ff', transparent: true, opacity: 1 }));
      c.position.set(ICE_CUBE.x + rand(-15, 15), ICE_CUBE.y + rand(5, 45), ICE_CUBE.z + rand(-15, 15));
      scene.add(c); iceChunks.push({ m: c, v: new THREE.Vector3(rand(-25, 25), rand(10, 35), rand(-25, 25)), life: 4 });
    }
    pz.skin.color.set('#22323d');
    pz.state = 'march'; pz.stateT = 0; cityState.hp = Math.max(cityState.hp, PZ.cityHealth * 0.5); playRoar(1); roarShake = 2.5;
    toast('💥🧊 THE <b>PLASMAZILLA CLONE</b> BROKE OUT OF THE ICE! It can destroy the Last City in SECONDS! STOP IT before it gets there!', 9);
    if (!seenDeep.has('clone')) { seenDeep.add('clone'); FACTS.push({ title: '🧊 Plasmazilla Clone', text: 'Frozen in a giant ice cube in the Frozen Land... until you got too close. It can destroy the Last City in seconds! Real life: scientists have found <b>woolly mammoths</b> frozen in the ice for thousands of years, so well preserved you can still see their hair!' }); factsKnown = FACTS.length; }
  }
}
function updateIceChunks(dt) {
  for (let i = iceChunks.length - 1; i >= 0; i--) {
    const c = iceChunks[i]; c.v.y -= 30 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += dt * 3; c.life -= dt;
    c.m.material.opacity = Math.min(1, c.life);
    if (c.life <= 0) { scene.remove(c.m); iceChunks.splice(i, 1); }
  }
}
function damagePlasmazilla(n) {
  if (pz.dead || pz.state === 'away' || pz.state === 'frozen' || pz.state === 'waking' || pz.evolveT > 0) return;
  pz.health -= n;
  if (pz.health <= 0) {
    if (pz.form < 4) {
      jack.samples += 2;
      pz.evolveT = 1.5; pz.nextForm = pz.form + 1;
      toast(pz.form === 3 ? '😱 You beat Form 3... but it shrinks and turns into an ALIEN! 👽 FORM 4!' : `☢️ You knocked it out... but it's EVOLVING! (+2 samples)`, 5);
    } else {
      pz.dead = true; pz.deadT = 0; pz.beam.visible = false; pz.blast.visible = false; setSpikes(0);
      jack.samples += 10;
      if (ape.powerhouse && story.fell && !story.future && !linked && !creative) { story.futureT = 12; setTimeout(() => toast(`🦍🦾 ${APE.name} and Jack beat <b>PLASMAZILLA, KING OF THE TITANS</b>! Everyone is safe... for now.`, 8), 2500); }
      if (pz.clone && pz.target === 'haven') { pzStory.cloneBeaten = true; havenState.safe = true; if (!story.fell) story.fallT = HOLLOW.fallAfter; toast('🏆🏝️ YOU SAVED <b>NEW HAVEN</b>! The Plasmazilla Clone is beaten for good! The survivors are cheering! +10 samples', 8); }
      else if (pz.clone) { pzStory.cloneBeaten = true; toast('🏆🧊 YOU BEAT THE <b>PLASMAZILLA CLONE</b>! The Last City is safe for good! +10 samples', 8); }
      else { pzStory.beaten = true; toast('🏆 YOU BEAT ALL 4 FORMS OF <b>PLASMAZILLA</b>! The Last City is SAFE! +10 samples ☢️ ...but scientists say something is hiding in the ice of the Frozen Land... 🧊', 9); }
    }
  }
}
function setSpikes(level) { // 0 = dark, 1 = fully glowing
  for (const s of pz.spikes) { const on = Math.max(0, Math.min(1, (level - s.order) * 4)); s.m.color.set('#3b2b4a').lerp(pz.plasmaCol, on).lerp(new THREE.Color('#ffffff'), on * 0.25); }
}
function pzGoAway(wait) {
  pz.target = 'city';
  if (pzStory.beaten && !pzStory.cloneBeaten) { setupFrozenClone(); return; }
  if (pzStory.cloneBeaten) wait = 1e9; // both are beaten: no more attacks
  pz.state = 'away'; pz.group.visible = false; pz.beam.visible = false; pz.blast.visible = false; pz.nextT = wait; pz.dead = false; pz.group.rotation.z = 0; pz.evolveT = 0;
}
pz.nextT = PZ.firstAttack; pz.evolveT = 0; pzGoAway(PZ.firstAttack);
function pzArrive(form = 1) {
  const a = rand(0, Math.PI * 2);
  pz.pos.set(Math.cos(a) * 740, 0, Math.sin(a) * 740);
  pz.yaw = a + Math.PI; pz.group.visible = true; pz.dead = false; pz.group.rotation.z = 0;
  setForm(form);
}
function destroyCity() {
  cityState.destroyed = true; cityState.hp = 0; growCity();
  toast(`💥 PLASMAZILLA DESTROYED THE LAST CITY'S WALLS! The survivors are OK, but you need to rebuild at the Lab (${PZ.rebuildCost} ore).`, 8);
  pzGoAway(PZ.attackEvery);
}
function rebuildCity() {
  if (jack.ore < PZ.rebuildCost) return;
  jack.ore -= PZ.rebuildCost; cityState.destroyed = false; cityState.hp = PZ.cityHealth; growCity();
  toast('🏗️ The Last City is REBUILT, stronger than ever!', 5);
}
function updatePlasmazilla(dt, time) {
  updateIceChunks(dt);
  if (linked) { updateLink(dt, time); return; }
  if (pz.state === 'frozen' || pz.state === 'waking') { updateFrozenClone(dt, time); return; }
  if (pz.state === 'away') {
    if (jack.rescued >= 1 && !cityState.destroyed && !creative && !story.evacuated) pz.nextT -= dt;
    if (pz.nextT <= 0) {
      pzArrive(1); cityState.hp = Math.max(cityState.hp, PZ.cityHealth * 0.5); playRoar(0.6);
      toast('🚨🌊 Something is crawling out of the SEA... <b>PLASMAZILLA</b> is coming for the Last City! Stop it before it EVOLVES! (purple dot on the radar)', 8);
    }
    return;
  }
  if (pz.dead) {
    pz.deadT += dt; pz.group.rotation.z = Math.min(Math.PI / 2, pz.deadT);
    pz.group.position.set(pz.pos.x, heightAt(pz.pos.x, pz.pos.z), pz.pos.z);
    if (pz.deadT > 10) pzGoAway(PZ.attackEvery);
    return;
  }
  if (pz.state === 'rise') { updateHavenRise(dt, time); return; }
  // evolving! it glows and grows
  if (pz.evolveT > 0) {
    pz.evolveT -= dt;
    setSpikes(1.3); pz.body.scale.setScalar(pz.scale * (1 + Math.sin(time * 30) * 0.08));
    if (pz.evolveT <= 0) {
      setForm(pz.nextForm);
      toast(`☢️ PLASMAZILLA EVOLVED: <b>${PZ_FORMS[pz.form].name}</b>! 📖 (J)`, 4);
    }
    pz.group.position.set(pz.pos.x, pz.pos.y, pz.pos.z);
    return;
  }
  pz.stateT += dt;
  const F = PZ_FORMS[pz.form], S = pz.scale;
  const dx = jack.pos.x - pz.pos.x, dz = jack.pos.z - pz.pos.z, d = Math.hypot(dx, dz);
  const inCity = Math.hypot(jack.pos.x, jack.pos.z) < SURV.citySize + 2 && jack.pos.y < heightAt(jack.pos.x, jack.pos.z) + cityWallHeight();
  const sees = !jack.dead && !jack.inSpace && !jack.inSea && !launching && !inCity && !atOutpost() && d < 80 && !(jack.sneaking && inTallGrass(jack.pos.x, jack.pos.z) && d > 25);
  if (!pz.seen && d < 300 && !jack.inSpace && !jack.inSea && pz.form === 3) {
    pz.seen = true;
    FACTS.push({ title: '☢️ Plasmazilla', text: 'A giant titan that comes from the sea, only goes for the Last City, and is strong enough to destroy it! It stands like a T. rex, with a HUGE tail for balance. Its crystal spikes glow brighter and brighter... then it fires a plasma laser. <b>Plasma</b> is real: it’s the 4th state of matter (solid, liquid, gas, plasma). Lightning and the Sun are made of plasma!' });
    factsKnown = FACTS.length;
  }
  // it evolves on its own as it gets closer to the city
  const r0 = Math.hypot(pz.pos.x, pz.pos.z);
  if (pz.form === 1 && heightAt(pz.pos.x, pz.pos.z) > WATER_Y + 1) { pz.evolveT = 1.5; pz.nextForm = 2; toast('☢️ It crawled onto LAND... it’s EVOLVING!', 3); }
  if (pz.form === 2 && r0 < 330) { pz.evolveT = 1.5; pz.nextForm = 3; toast('☢️ It’s EVOLVING into its biggest form!', 3); }
  const HV = pz.target === 'haven', CX = HV ? ISL.x : 0, CZ = HV ? ISL.z : 0, CR = HV ? HAVEN_R : SURV.citySize;
  const ang = Math.atan2(pz.pos.z - CZ, pz.pos.x - CX), siegeR = CR + (pz.form === 4 ? 18 : 42 * S);
  const siegeSpot = tmp2.set(CX + Math.cos(ang) * siegeR, 0, CZ + Math.sin(ang) * siegeR);
  const wallSpot = new THREE.Vector3(CX + Math.cos(ang) * CR, 0, CZ + Math.sin(ang) * CR);
  wallSpot.y = heightAt(wallSpot.x, wallSpot.z) + (HV ? 3 : cityWallHeight() * 0.6);
  let speed = 0, goal = null;
  pz.shotT -= dt;
  if (pz.state === 'march') {
    goal = siegeSpot; speed = F.speed;
    if (pz.form >= 3 && Math.hypot(siegeSpot.x - pz.pos.x, siegeSpot.z - pz.pos.z) < 6) { pz.state = 'siege'; pz.stateT = 0; }
    if (pz.form === 1 && sees && d < 45 && pz.shotT <= 0) { // squirts blood!
      pz.shotT = 2; goal = jack.pos;
      const from = pz.mouthGlow.getWorldPosition(new THREE.Vector3());
      enemyShot(from, new THREE.Vector3(jack.pos.x, jack.pos.y + 1, jack.pos.z), 40, '#c8102e', 0.6, 8, 20);
    }
    if (pz.form === 2 && sees && d < 60) { goal = jack.pos; speed = F.speed * 1.4; if (d < 9) hurtJack(10 * dt); }
    if (pz.form === 3) { setSpikes(0); if (sees && pz.stateT > 3) { pz.state = 'charge'; pz.stateT = 0; toast('⚠️ Plasmazilla is after YOU! Its spikes are glowing!', 2); } }
    if (pz.form === 4 && sees && d < 80) { goal = jack.pos; speed = d > 25 ? F.speed : 0; if (pz.shotT <= 0) { pz.shotT = 1.2; enemyShot(pz.mouthGlow.getWorldPosition(new THREE.Vector3()), new THREE.Vector3(jack.pos.x, jack.pos.y + 1, jack.pos.z), 55, PZ.plasmaColor, 0.7, 10); } }
  } else if (pz.state === 'siege') {
    goal = wallSpot; speed = 0;
    if (pz.form === 4) {
      // the alien shoots plasma balls at the walls
      if (pz.shotT <= 0) { pz.shotT = 1.4; enemyShot(pz.mouthGlow.getWorldPosition(new THREE.Vector3()), wallSpot, 55, PZ.plasmaColor, 0.7, 10); if (hitCity(2)) return; }
      if (sees && d < 60) { pz.state = 'march'; pz.stateT = 0; }
    } else {
      // blast the walls of the Last City!
      const T = pz.stateT % 7;
      if (T < 2.2) { setSpikes(T / 2.2 * 1.3); pz.mouthGlow.material.opacity = T / 2.2; pz.beam.visible = false; pz.blast.visible = false; pz.firing = false; if (sees && d < 60) { pz.state = 'charge'; pz.stateT = 0; } }
      else if (T < 5.4) { setSpikes(1.3); pz.aim.copy(wallSpot); pz.firing = true; if (hitCity(PZ.wallDamage * (pz.clone ? PZ.cloneCityPower : 1) * dt)) return; }
      else { setSpikes(0); pz.mouthGlow.material.opacity = 0; pz.firing = false; pz.beam.visible = false; pz.blast.visible = false; }
    }
  } else if (pz.state === 'charge') {
    goal = jack.pos; speed = 0;
    setSpikes(pz.stateT / 2.2 * 1.3);
    pz.mouthGlow.material.opacity = pz.stateT / 2.2;
    if (pz.stateT > 2.2) { pz.state = 'breath'; pz.stateT = 0; pz.aim.set(jack.pos.x, jack.pos.y + 1, jack.pos.z); }
  } else if (pz.state === 'breath') {
    pz.aim.lerp(tmp.set(jack.pos.x, jack.pos.y + 1, jack.pos.z), dt * 1.1);
    setSpikes(1.3); pz.firing = true;
    if (pz.stateT > 3.2) { pz.state = 'march'; pz.stateT = 0; pz.firing = false; pz.beam.visible = false; pz.blast.visible = false; pz.mouthGlow.material.opacity = 0; }
  }
  if (goal) {
    const want = Math.atan2(goal.x - pz.pos.x, goal.z - pz.pos.z);
    let diff = want - pz.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    pz.yaw += Math.sign(diff) * Math.min(Math.abs(diff), dt * 1.1);
  }
  if (speed > 0) {
    pz.pos.x = clampWorld(pz.pos.x + Math.sin(pz.yaw) * speed * dt); pz.pos.z = clampWorld(pz.pos.z + Math.cos(pz.yaw) * speed * dt);
    if (pz.form > 1) keepOnLand(pz.pos);
    // it stays out of the Last City: the walls are too strong!
    const r = Math.hypot(pz.pos.x - CX, pz.pos.z - CZ), keep = CR + (pz.form === 4 ? 12 : 30 * pz.scale);
    if (r < keep) { pz.pos.x = CX + (pz.pos.x - CX) * keep / r; pz.pos.z = CZ + (pz.pos.z - CZ) * keep / r; }
    pz.walkT += dt * speed * 0.18;
    if (pz.form === 3 && d < 120 && Math.abs(Math.sin(pz.walkT)) < 0.05) camera.position.y += 0.5; // STOMP
  }
  pz.pos.y = Math.max(heightAt(pz.pos.x, pz.pos.z), WATER_Y - 1.5) + (pz.form === 4 ? 6 + Math.sin(time * 2) * 1.5 : 0);
  pz.group.position.copy(pz.pos); pz.group.rotation.y = pz.yaw;
  const sw = speed > 0 ? Math.sin(pz.walkT) * 0.35 : 0;
  pz.legs[0].rotation.x = sw; pz.legs[1].rotation.x = -sw;
  pz.tail.forEach((t, i) => { t.position.x = Math.sin(time * 1.2 + i * 0.5) * i * 0.6; });
  if (pz.firing) {
    const from = pz.mouthGlow.getWorldPosition(new THREE.Vector3());
    const dir = tmp.copy(pz.aim).sub(from).normalize();
    // the beam stops where it hits the ground
    let L = 10; while (L < 220) { const px = from.x + dir.x * L, pzz = from.z + dir.z * L, py = from.y + dir.y * L; if (py < heightAt(px, pzz)) break; L += 3; }
    pz.beam.visible = true; pz.beam.position.copy(from); pz.beam.lookAt(from.clone().add(dir));
    pz.beam.scale.set(1 + Math.random() * 0.4, 1 + Math.random() * 0.4, L);
    pz.blast.visible = true; pz.blast.position.copy(from).addScaledVector(dir, L); pz.blast.scale.setScalar(6 + Math.random() * 3);
    const toJack = new THREE.Vector3(jack.pos.x, jack.pos.y + 1.4, jack.pos.z).sub(from);
    const along = toJack.dot(dir);
    const nearBlast = pz.blast.position.distanceTo(jack.pos) < 8;
    if ((along > 0 && along < L && toJack.addScaledVector(dir, -along).length() < 3.5) || nearBlast) hurtJack(PZ.breathDamage * dt);
  }
}

// ---------------------------------------------------------------- TITAN LINK (Patrick: "you become Plasmazilla in creative")
let linked = false, linkPrev = new THREE.Vector3();
const linkBoltGeo = new THREE.SphereGeometry(2.8, 10, 8);
function startLink() {
  if (linked || jack.inSpace || jack.inSea) return;
  if (piloting) exitMech();
  iceCube.visible = false;
  pz.clone = false; setPzColor(PZ.plasmaColor); setForm(3); pz.skin.color.set('#2a2233');
  pz.dead = false; pz.evolveT = 0; pz.group.rotation.z = 0; pz.firing = false; pz.beam.visible = false; pz.blast.visible = false;
  pz.state = 'linked'; pz.group.visible = true; linked = true; jack.group.visible = false; linkPrev.copy(jack.pos);
  setSpikes(0.4); playRoar(1); roarShake = 2;
  toast('🧬☢️ TITAN LINK! Your mind is linked to <b>PLASMAZILLA</b>. YOU are the King of the Titans now! Click/FIRE = plasma breath. E = unlink.', 7);
}
function endLink() {
  linked = false; jack.group.visible = true;
  pz.state = 'away'; pz.group.visible = false; pz.beam.visible = false; pz.blast.visible = false; pz.firing = false; pz.nextT = PZ.attackEvery;
  toast('🧬 Titan Link OFF. You’re Jack again!', 3);
}
function linkFire() {
  if (jack.fireCooldown > 0) return;
  jack.fireCooldown = 0.1;
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir); dir.y += 0.3; dir.normalize(); // aim a bit up: the camera looks down at Plasmazilla
  const from = pz.mouthGlow.getWorldPosition(new THREE.Vector3());
  const b = new THREE.Mesh(linkBoltGeo, new THREE.MeshBasicMaterial({ color: PZ.plasmaColor }));
  b.position.copy(from); scene.add(b);
  bolts.push({ mesh: b, vel: dir.multiplyScalar(140), life: 2, dmg: 40, fromLink: true });
  setSpikes(1.3); pz.mouthGlow.material.opacity = 1; pz.linkGlowT = 0.3;
}
function updateLink(dt, time) {
  const moved = Math.hypot(jack.pos.x - linkPrev.x, jack.pos.z - linkPrev.z); linkPrev.copy(jack.pos);
  pz.walkT += moved * 0.18;
  pz.pos.set(jack.pos.x, heightAt(jack.pos.x, jack.pos.z), jack.pos.z);
  pz.yaw = camYaw + Math.PI; // face where the camera looks
  pz.group.position.copy(pz.pos); pz.group.rotation.y = pz.yaw;
  const sw = moved > 0.01 ? Math.sin(pz.walkT) * 0.35 : 0;
  pz.legs[0].rotation.x = sw; pz.legs[1].rotation.x = -sw;
  pz.tail.forEach((t, i) => { t.position.x = Math.sin(time * 1.2 + i * 0.5) * i * 0.6; });
  if (moved > 0.3 && Math.abs(Math.sin(pz.walkT)) < 0.08) roarShake = Math.max(roarShake, 0.15); // STOMP
  pz.linkGlowT = (pz.linkGlowT || 0) - dt;
  if (pz.linkGlowT <= 0) { setSpikes(0.4); pz.mouthGlow.material.opacity = 0; }
}

// ---------------------------------------------------------------- DAY AND NIGHT (Patrick's idea)
const dayNight = { t: 0.08, night: 0, day: 1, saved: false, bg: new THREE.Color(), fog: new THREE.Color(), count: 1, wasNight: false };
const nightSky = new THREE.Color('#070b22'), nightFog = new THREE.Color('#0b1230'), duskSky = new THREE.Color('#ff8a5c');
const earthStars = (() => {
  const g = new THREE.BufferGeometry(), p = [];
  for (let i = 0; i < 1400; i++) { const v = new THREE.Vector3(rand(-1, 1), rand(0.05, 1), rand(-1, 1)).normalize().multiplyScalar(1000); p.push(v.x, v.y, v.z); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 }));
  m.renderOrder = -1; scene.add(m); return m;
})();
const moon = new THREE.Mesh(new THREE.SphereGeometry(30, 20, 14), new THREE.MeshBasicMaterial({ color: '#f4f1de', fog: false, transparent: true, opacity: 0 }));
scene.add(moon);
const headlamp = new THREE.PointLight('#fff2c4', 0, 50, 1.2);
scene.add(headlamp);
function updateDayNight(dt, time) {
  const D = dayNight;
  D.t = (D.t + dt / DN.dayLength) % 1;
  if (D.t < dt / DN.dayLength) { D.count++; }
  // sun height: up in the first part of the day, down at night
  const sunH = Math.sin(D.t * Math.PI * 2);
  D.day = Math.max(0, Math.min(1, 0.5 + sunH * 2));
  D.night = 1 - D.day;
  D.bg.copy(scene.background); D.fog.copy(scene.fog.color); D.saved = true;
  const inHollow = inHollowAt(jack.pos.x, jack.pos.z);
  const onEarth = !jack.inSpace && !jack.inSea && !inHollow;
  if (onEarth) {
    const dusk = Math.max(0, 1 - Math.abs(sunH) * 4) * 0.35;
    scene.background.lerp(duskSky, dusk).lerp(nightSky, D.night * 0.92);
    if (story.erupting && jack.pos.x < 2000) { scene.background.lerp(ashSky, 0.6); scene.fog.color.lerp(ashSky, 0.55); }
    scene.fog.color.lerp(duskSky, dusk * 0.6).lerp(nightFog, D.night * 0.9);
  }
  sun.intensity = onEarth ? 0.15 + 2.05 * D.day : 2.2;
  hemi.intensity = onEarth ? 0.3 + 0.8 * D.day : 1.1;
  earthStars.position.copy(camera.position); earthStars.material.opacity = onEarth ? D.night : 0;
  moon.position.set(camera.position.x - 500, camera.position.y + 450, camera.position.z - 600); moon.material.opacity = onEarth ? D.night : 0;
  headlamp.position.set(jack.pos.x, jack.pos.y + 4, jack.pos.z); headlamp.intensity = onEarth ? D.night * 6 : 0;
  const isNight = D.night > 0.5;
  if (isNight !== D.wasNight && started) {
    D.wasNight = isNight;
    if (isNight) {
      toast('🌙 Night is falling... monsters can see you from farther away! Stay near an outpost 🏕️ or the Last City.', 6);
      if (!seenDeep.has('night')) { seenDeep.add('night'); FACTS.push({ title: '🌍 Day and Night', text: 'Earth <b>spins</b> like a top, one whole turn every 24 hours. When your side of Earth faces the Sun it’s day, and when it turns away it’s night. The Sun doesn’t really move across the sky, WE do!' }); factsKnown = FACTS.length; }
    } else toast(`☀️ Good morning! Day ${D.count}`, 3);
  }
  $('clock').textContent = jack.inSpace || jack.inSea ? '' : (isNight ? '🌙 Night' : '☀️ Day') + ' ' + D.count;
}

// ---------------------------------------------------------------- OUTPOSTS (Patrick's idea)
const outposts = [
  { name: 'Plains', a: Math.PI / 4, r: 210 },
  { name: 'Frozen Land', a: -Math.PI / 2 + 0.25, r: 470 },
  { name: 'Desert', a: 0.2, r: 470 },
  { name: 'Volcano Land', a: Math.PI / 2 + 0.5, r: 400 },
  { name: 'Jungle', a: Math.PI - 0.2, r: 470 },
  { name: 'Far Plains', a: -Math.PI * 0.75, r: 220 },
].map(o => {
  o.x = Math.cos(o.a) * o.r; o.z = Math.sin(o.a) * o.r; o.y = heightAt(o.x, o.z);
  // the empty site: a little flag on a post
  const site = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 5), new THREE.MeshLambertMaterial({ color: '#7a5a3a' })); post.position.y = 2.5; site.add(post);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(2, 1.2, 0.1), new THREE.MeshLambertMaterial({ color: '#3cf2ff' })); flag.position.set(1, 4.4, 0); site.add(flag);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5, 0.2, 6, 32), new THREE.MeshBasicMaterial({ color: '#3cf2ff' })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.3; site.add(ring);
  site.position.set(o.x, o.y, o.z); scene.add(site);
  o.site = site; o.built = false;
  return o;
});
function buildOutpost(o, quiet) {
  if (o.built) return;
  o.built = true; o.site.visible = false;
  const g = new THREE.Group();
  const stone = new THREE.MeshLambertMaterial({ color: '#8d8f93', flatShading: true }), wood = new THREE.MeshLambertMaterial({ color: '#7a5a3a', flatShading: true });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(4, 10, 4), stone); tower.position.y = 5; g.add(tower);
  const top = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1, 5.5), wood); top.position.y = 10.5; g.add(top);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4, 3, 4), new THREE.MeshLambertMaterial({ color: '#3a5a8a' })); roof.position.y = 12.5; roof.rotation.y = Math.PI / 4; g.add(roof);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), new THREE.MeshBasicMaterial({ color: '#3cf2ff' })); beacon.position.y = 14.6; g.add(beacon);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(3, 10, 8), new THREE.MeshBasicMaterial({ color: '#3cf2ff', transparent: true, opacity: 0.2, depthWrite: false })); glow.position.y = 14.6; g.add(glow);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.3) continue; // a gap to walk in
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 4, 6), wood); p.position.set(Math.cos(a) * 10, 2, Math.sin(a) * 10); g.add(p);
  }
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.8, 6), new THREE.MeshBasicMaterial({ color: '#ff9a3c' })); fire.position.set(4, 0.9, 4); g.add(fire);
  const light = new THREE.PointLight('#ffb36b', 0, 35, 1.2); light.position.set(4, 3, 4); g.add(light);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.position.set(o.x, o.y, o.z); scene.add(g);
  o.group = g; o.light = light; o.beacon = glow; o.fire = fire;
  if (!quiet) {
    toast(`🏕️ You built the <b>${o.name} Outpost</b>! It heals you, monsters can't see you there, you wake up here if you get knocked out, and you can FAST TRAVEL! 🗺️`, 7);
    if (!seenDeep.has('outpost')) { seenDeep.add('outpost'); FACTS.push({ title: '🏕️ Outposts', text: 'Real scientists build outposts in wild places! In <b>Antarctica</b>, the coldest place on Earth, research stations let scientists live there to study ice, weather and penguins.' }); factsKnown = FACTS.length; }
  }
}
function nearOutpost() {
  if (jack.inSpace || jack.inSea) return null;
  return outposts.find(o => Math.hypot(jack.pos.x - o.x, jack.pos.z - o.z) < (o.built ? 12 : 7)) || null;
}
function atOutpost() { return !jack.inSpace && !jack.inSea && outposts.some(o => o.built && Math.hypot(jack.pos.x - o.x, jack.pos.z - o.z) < OUTP.safeRadius); }
function nearestBuiltOutpost(p) {
  let best = null, bd = 1e9;
  for (const o of outposts) if (o.built) { const d = Math.hypot(p.x - o.x, p.z - o.z); if (d < bd) { bd = d; best = o; } }
  return best;
}
function outpostAction(o) {
  if (!o.built) {
    if (jack.ore < OUTP.buildCost) { toast(`You need ${OUTP.buildCost} ore to build an outpost (you have ${jack.ore}). ⛏️`, 3); return; }
    jack.ore -= OUTP.buildCost; buildOutpost(o); return;
  }
  // fast travel menu
  paused = true; document.exitPointerLock?.();
  const panel = $('lab');
  const dests = [{ name: 'The Last City', x: 0, z: 10 }, ...outposts.filter(p => p.built && p !== o)];
  panel.innerHTML = `<h2>🗺️ Fast Travel from ${o.name}</h2>` + dests.map((d, i) => `<button data-go="${i}">${i === 0 ? '🏰' : '🏕️'} ${d.name}</button>`).join(' ') + (dests.length < 2 ? '<p class="dim">Build more outposts to travel to them!</p>' : '') + '<p class="dim">Your tamed titans and soldiers will catch up.</p><button id="closeLab">Close</button>';
  panel.style.display = 'block';
  $('closeLab').addEventListener('click', closePanels);
  panel.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    const d = dests[+b.dataset.go];
    const x = d.x + (d === dests[0] ? 0 : 6), z = d.z;
    jack.pos.set(x, heightAt(x, z) + 1, z); jack.vel.set(0, 0, 0);
    closePanels(); toast(`🗺️ Zoom! You traveled to ${d.name}.`, 3);
  }));
}
function updateOutposts(dt, time) {
  for (const o of outposts) {
    if (!o.built) { o.site.children[2].scale.setScalar(1 + Math.sin(time * 3) * 0.08); continue; }
    o.light.intensity = 2 + dayNight.night * 10 + Math.sin(time * 12) * 0.5;
    o.fire.scale.y = 1 + Math.sin(time * 14) * 0.15;
    o.beacon.material.opacity = 0.15 + Math.sin(time * 3) * 0.08 + dayNight.night * 0.3;
  }
  if (atOutpost() && !jack.dead) { jack.health = Math.min(jack.maxHealth, jack.health + OUTP.healSpeed * dt); jack.fuel = Math.min(jack.maxFuel, jack.fuel + 30 * dt); }
}

// ---------------------------------------------------------------- VOLCANO ERUPTION + THE PELICAN + THE NEW ISLAND (Patrick's idea)
const story = { eruptT: -1, erupting: false, evacuated: false, islandBuilt: false, bombT: 0, fell: false, fallT: -1, future: false, futureT: -1, fallout: false, falloutT: -1, falloutLeft: 0 };
const ashSky = new THREE.Color('#5a2c1c');
const PELPAD_MAIN = new THREE.Vector3(SURV.citySize + 40, 0, 0), PELPAD_ISL = new THREE.Vector3(ISL.x - 70, 0, ISL.z);
const ISL_LAB = new THREE.Vector3(ISL.x + 12, 0, ISL.z - 14);
let pelFlight = null;
// the new island's sea (the first ocean only goes so far)
{
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2 * (ISL.x - 2000), 4000), new THREE.MeshLambertMaterial({ color: '#2a8fc8', transparent: true, opacity: 0.85 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(ISL.x, WATER_Y, 0); scene.add(sea);
  const geo = new THREE.PlaneGeometry(ISL.R * 2 + 200, ISL.R * 2 + 200, 110, 110); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, cols = [], c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + ISL.x, z = pos.getZ(i) + ISL.z, h = islandHeight(x, z);
    pos.setY(i, h);
    c.set(h < 2.5 ? '#f0e0a8' : h > 22 ? '#7a9a5a' : '#5fb84a'); c.offsetHSL(0, 0, Math.sin(x * 0.2) * Math.cos(z * 0.17) * 0.04);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const land = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); wasteRefs.island = land; land.position.set(ISL.x, 0, ISL.z); land.receiveShadow = true; scene.add(land);
  // palm trees + flowers
  const trunk = new THREE.MeshLambertMaterial({ color: '#8a6a44' }), leaf = new THREE.MeshLambertMaterial({ color: '#3faa3a', side: THREE.DoubleSide });
  const flowerCols = ['#ff6b9d', '#ffd23f', '#ff8a3c', '#c58bff', '#ffffff'];
  for (let i = 0; i < 70; i++) {
    const a = rand(0, Math.PI * 2), r = rand(40, ISL.R - 50), x = ISL.x + Math.cos(a) * r, z = ISL.z + Math.sin(a) * r, y = islandHeight(x, z);
    if (y < 1) continue;
    const t = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 9, 6), trunk); tr.position.y = 4.5; tr.rotation.z = rand(-0.2, 0.2); t.add(tr);
    for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 6), leaf); l.position.set(Math.cos(k) * 2.2, 9, Math.sin(k) * 2.2); l.rotation.set(Math.PI / 2 - 0.5, 0, 0); l.rotation.y = -k + Math.PI / 2; t.add(l); }
    t.position.set(x, y, z); t.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(t);
  }
  for (let i = 0; i < 160; i++) {
    const a = rand(0, Math.PI * 2), r = rand(20, ISL.R - 60), x = ISL.x + Math.cos(a) * r, z = ISL.z + Math.sin(a) * r, y = islandHeight(x, z);
    if (y < 1.5) continue;
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 4), new THREE.MeshBasicMaterial({ color: flowerCols[i % 5] })); f.position.set(x, y + 0.4, z); scene.add(f);
  }
}
// friendly sea turtles on the beach (the island is SAFE: no monsters here)
const turtles = [];
{
  const shellM = new THREE.MeshLambertMaterial({ color: '#4a7a3a', flatShading: true }), skinM = new THREE.MeshLambertMaterial({ color: '#9ab87a' });
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), shellM); shell.scale.set(1, 0.7, 1.3); g.add(shell);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), skinM); head.position.set(0, 0.3, 2.2); g.add(head);
    for (const [fx, fz] of [[-1.3, 1], [1.3, 1], [-1.1, -1.2], [1.1, -1.2]]) { const fl = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 0.6), skinM); fl.position.set(fx, 0.1, fz); g.add(fl); }
    const a = rand(0, Math.PI * 2);
    g.position.set(ISL.x + Math.cos(a) * (ISL.R - 70), 0, ISL.z + Math.sin(a) * (ISL.R - 70));
    scene.add(g); turtles.push({ g, a, sp: rand(0.004, 0.01) * (Math.random() < 0.5 ? 1 : -1) });
  }
}
// THE PELICAN: a giant rescue plane from the FUTURE (Patrick: not a bird!)
const pelican = { g: new THREE.Group(), at: null, props: [] };
{
  const g = pelican.g, hull = new THREE.MeshStandardMaterial({ color: '#e8eef5', metalness: 0.25, roughness: 0.35, flatShading: true }), trim = new THREE.MeshStandardMaterial({ color: '#2b3440', metalness: 0.7, roughness: 0.4, flatShading: true });
  const glow = new THREE.MeshBasicMaterial({ color: '#39e6ff' }), glass = new THREE.MeshBasicMaterial({ color: '#7ff3ff', transparent: true, opacity: 0.85 }), fire = new THREE.MeshBasicMaterial({ color: '#4fc3ff', transparent: true, opacity: 0.8 });
  // long sleek body with a pointy nose
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(4.5, 24, 8, 12), hull); body.rotation.x = Math.PI / 2; body.scale.set(1.2, 1, 0.8); body.position.y = 8; g.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(4.2, 14, 12), hull); nose.rotation.x = Math.PI / 2; nose.scale.set(1.2, 1, 0.75); nose.position.set(0, 8, 23); g.add(nose);
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), glass); cockpit.scale.set(1, 0.7, 2.4); cockpit.position.set(0, 11, 13); g.add(cockpit);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.5, 30), glow); stripe.position.set(0, 8, 0); g.add(stripe);
  // swept-back delta wings
  for (const sx of [-1, 1]) {
    const shape = new THREE.Shape(); shape.moveTo(0, 10); shape.lineTo(34, -10); shape.lineTo(34, -15); shape.lineTo(0, -14); shape.closePath();
    const wg = new THREE.ExtrudeGeometry(shape, { depth: 1.2, bevelEnabled: false }); wg.rotateX(-Math.PI / 2);
    const wing = new THREE.Mesh(wg, hull); wing.scale.x = sx; wing.position.set(sx * 4, 7, 0); wing.rotation.z = -sx * 0.08; g.add(wing);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 6), glow); edge.position.set(sx * 38, 8.8, 12.5); g.add(edge);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9, 7), trim); fin.position.set(sx * 38, 12, 12.5); fin.rotation.z = sx * 0.25; g.add(fin);
    // jet engines with glowing turbines
    for (const k of [11, 22]) {
      const eng = new THREE.Mesh(new THREE.CylinderGeometry(2, 1.6, 9, 12), trim); eng.rotation.x = Math.PI / 2; eng.position.set(sx * k, 6, 1 - k * 0.3); g.add(eng);
      const tur = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.35, 6, 12), glow); tur.position.set(sx * k, 6, -3.6 - k * 0.3); g.add(tur); pelican.props.push(tur);
      const jet = new THREE.Mesh(new THREE.ConeGeometry(1.4, 6, 10), fire); jet.rotation.x = -Math.PI / 2; jet.position.set(sx * k, 6, -7.5 - k * 0.3); g.add(jet);
    }
  }
  // twin tail fins + rocket boosters
  for (const sx of [-1, 1]) { const tf = new THREE.Mesh(new THREE.BoxGeometry(0.8, 10, 7), hull); tf.position.set(sx * 3.5, 14, -15); tf.rotation.z = sx * 0.35; g.add(tf); }
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 4, 12), trim); b.rotation.x = Math.PI / 2; b.position.set(sx * 2.5, 8, -20); g.add(b); const f = new THREE.Mesh(new THREE.ConeGeometry(1.5, 7, 10), fire); f.rotation.x = -Math.PI / 2; f.position.set(sx * 2.5, 8, -25); g.add(f); }
  // landing skids
  for (const sx of [-1, 1]) { const sk = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 22), trim); sk.position.set(sx * 4, 0.6, 2); g.add(sk); for (const z of [-6, 10]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.5, 0.5), trim); st.position.set(sx * 4, 2.5, z); g.add(st); } }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.visible = false; scene.add(g);
}
function parkPelican(where) {
  const p = where === 'main' ? PELPAD_MAIN : PELPAD_ISL;
  pelican.at = where; pelican.g.visible = true;
  pelican.g.position.set(p.x, heightAt(p.x, p.z), p.z); pelican.g.rotation.set(0, where === 'main' ? 0 : Math.PI, 0);
}
function nearPelican() { return pelican.at && !pelFlight && !jack.inSpace && !jack.inSea && !piloting && !riding && !rodeo && jack.pos.distanceTo(pelican.g.position) < 30; }
function moveToIsland(sv) { const C = havenCenter(); sv.state = 'island'; sv.g.visible = true; sv.home.set(C.x + rand(-30, 30), 0, C.z + rand(-30, 30)); sv.pos.set(sv.home.x, 0, sv.home.z); }
function buildIslandCity() {
  if (story.islandBuilt) return; story.islandBuilt = true;
  { // big welcome sign: NEW HAVEN (Patrick named it)
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const c = cv.getContext('2d');
    c.fillStyle = '#2a7fa8'; c.fillRect(0, 0, 512, 128); c.strokeStyle = '#ffe08a'; c.lineWidth = 10; c.strokeRect(5, 5, 502, 118);
    c.fillStyle = '#fff'; c.font = 'bold 72px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NEW HAVEN', 256, 68);
    const sign = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: '#8a6a44' });
    const board = new THREE.Mesh(new THREE.BoxGeometry(14, 3.5, 0.4), [wood, wood, wood, wood, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })]); board.position.y = 8; sign.add(board);
    for (const sx of [-6.5, 6.5]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 10, 6), wood); post.position.set(sx, 5, 0); sign.add(post); }
    const sx_ = ISL.x - 48, sz_ = ISL.z + 12; sign.position.set(sx_, islandHeight(sx_, sz_), sz_); sign.rotation.y = -Math.PI / 2; scene.add(sign); havenStuff.push(sign);
  }
  const colors = ['#ffb4a2', '#a2d2ff', '#ffe5a2', '#b9fbc0', '#f1c0e8', '#fde4cf'];
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, r = i % 2 ? 26 : 38, x = ISL.x + Math.cos(a) * r, z = ISL.z + Math.sin(a) * r;
    const h = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 4), new THREE.MeshLambertMaterial({ color: colors[i % 6] })); base.position.y = 1.5;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.6, 4), new THREE.MeshLambertMaterial({ color: '#d9b26a' })); roof.position.y = 4.3; roof.rotation.y = Math.PI / 4;
    h.add(base, roof); h.position.set(x, heightAt(x, z), z); h.lookAt(ISL.x, h.position.y, ISL.z); h.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(h); havenHouses.push(h); havenStuff.push(h);
  }
  // a beach lab tent + a sign
  const tent = new THREE.Mesh(new THREE.ConeGeometry(5, 6, 4), new THREE.MeshLambertMaterial({ color: '#3cf2ff' })); tent.position.set(ISL_LAB.x, heightAt(ISL_LAB.x, ISL_LAB.z) + 3, ISL_LAB.z); scene.add(tent);
  const fire = new THREE.Mesh(new THREE.ConeGeometry(1, 2, 6), new THREE.MeshBasicMaterial({ color: '#ff9a3c' })); fire.position.set(ISL.x, heightAt(ISL.x, ISL.z) + 1, ISL.z); scene.add(fire); havenStuff.push(tent, fire);
}
function startEruption() {
  if (story.erupting || story.evacuated) return;
  story.erupting = true; story.eruptT = -1;
  toast('🌋🌋 THE VOLCANO IS ERUPTING! Lava bombs are flying everywhere! The PELICAN is coming to rescue the survivors: meet it by the Last City’s EAST gate! 🦅', 9);
  setTimeout(() => { parkPelican('main'); toast('🦅 The PELICAN has landed by the east gate of the Last City! Get there and press E to ESCAPE with everyone!', 7); }, 6000);
  if (!seenDeep.has('erupt')) { seenDeep.add('erupt'); FACTS.push({ title: '🌋 Volcanic Eruption', text: 'Deep underground, rock gets so hot it melts. It’s called <b>magma</b>. When magma pushes up and bursts out of a volcano, it’s called <b>lava</b>! Volcanoes can also throw out "lava bombs": blobs of lava that cool into rock in the air.' }); factsKnown = FACTS.length; }
}
function boardPelican() {
  const toIsland = pelican.at === 'main';
  if (toIsland && story.erupting) {
    // EVERYONE gets on board!
    for (const sv of survivors) if (sv.state === 'home' || sv.state === 'follow') moveToIsland(sv);
    story.erupting = false; story.evacuated = true; buildIslandCity();
  }
  const from = pelican.g.position.clone(), toP = toIsland ? PELPAD_ISL : PELPAD_MAIN;
  pelFlight = { t: 0, dur: 8, from, to: new THREE.Vector3(toP.x, heightAt(toP.x, toP.z), toP.z), toIsland };
  pelican.at = null; jack.group.visible = false; if (piloting) exitMech();
  toast(toIsland ? '🦅 The PELICAN takes off with everyone on board! Goodbye, old island...' : '🦅 Flying back to the old island!', 5);
}
const lavaBombsCol = '#ff5a1f';
// ---------------------------------------------------------------- SOUND: ROARS + GEIGER COUNTER (made with math, no sound files!)
let audioCtx = null;
function getAudio() {
  try { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) { audioCtx = null; }
  return audioCtx;
}
document.addEventListener('pointerdown', getAudio); document.addEventListener('keydown', getAudio); document.addEventListener('touchstart', getAudio);
let roarShake = 0;
function playRoar(vol = 1) {
  const ac = getAudio(); if (!ac) return;
  const t = ac.currentTime, dur = 2.8;
  const out = ac.createGain(); out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(0.8 * vol, t + 0.3); out.gain.setValueAtTime(0.8 * vol, t + 1.8); out.gain.exponentialRampToValueAtTime(0.001, t + dur);
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(1300, t + 0.6); lp.frequency.linearRampToValueAtTime(350, t + dur); lp.Q.value = 5;
  lp.connect(out); out.connect(ac.destination);
  for (const [f, type, v] of [[70, 'sawtooth', 0.35], [74, 'sawtooth', 0.35], [110, 'square', 0.12]]) {
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f * 0.7, t); o.frequency.linearRampToValueAtTime(f * 1.3, t + 0.6); o.frequency.linearRampToValueAtTime(f * 0.55, t + dur);
    const g = ac.createGain(); g.gain.value = v; o.connect(g); g.connect(lp); o.start(t); o.stop(t + dur);
  }
  const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate), dd = buf.getChannelData(0);
  for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
  const n = ac.createBufferSource(); n.buffer = buf; const ng = ac.createGain(); ng.gain.value = 0.6; n.connect(ng); ng.connect(lp); n.start(t);
  const lfo = ac.createOscillator(); lfo.frequency.value = 24; const lg = ac.createGain(); lg.gain.value = 0.25 * vol; lfo.connect(lg); lg.connect(out.gain); lfo.start(t); lfo.stop(t + dur);
}
function geigerClick() {
  const ac = getAudio(); if (!ac) return;
  const t = ac.currentTime, buf = ac.createBuffer(1, 300, ac.sampleRate), dd = buf.getChannelData(0);
  for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / dd.length);
  const n = ac.createBufferSource(); n.buffer = buf; const g = ac.createGain(); g.gain.value = 0.25; n.connect(g); g.connect(ac.destination); n.start(t);
}

// ---------------------------------------------------------------- THE CLONE ATTACKS NEW HAVEN (Patrick: radiation signs, a cut scene, and it ROARS)
const HAVEN_R = 44;
const havenHouses = [];
const havenState = { hp: HAVEN.havenHealth, destroyed: false, safe: false, t: 0, warn: -1 };
const RISE = new THREE.Vector3(ISL.x + ISL.R + 20, 0, ISL.z + 40); // where the clone comes out of the sea
const radSigns = [];
{
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#ffd400'; c.strokeStyle = '#111'; c.lineWidth = 8; c.beginPath(); c.moveTo(64, 8); c.lineTo(122, 118); c.lineTo(6, 118); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#111'; c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('☢', 64, 82);
  const tex = new THREE.CanvasTexture(cv), post = new THREE.MeshLambertMaterial({ color: '#666' });
  for (let i = 0; i < 10; i++) {
    const a = -0.9 + i / 9 * 1.8 + rand(-0.05, 0.05), r = i % 2 ? 60 : ISL.R - 60;
    const x = ISL.x + Math.cos(a) * r, z = ISL.z + Math.sin(a) * r;
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 5, 6), post); pole.position.y = 2.5; g.add(pole);
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex })); sign.scale.set(4, 4, 1); sign.position.y = 6; g.add(sign);
    g.position.set(x, islandHeight(x, z), z); g.visible = false; scene.add(g); radSigns.push({ g, sign });
  }
}
const radGlow = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({ color: '#39ff6a', transparent: true, opacity: 0, depthWrite: false }));
radGlow.rotation.x = -Math.PI / 2; radGlow.position.set(RISE.x, WATER_Y + 0.3, RISE.z); radGlow.visible = false; scene.add(radGlow);
function startHavenAttack() {
  if (havenState.warn > 0 || (pz.target === 'haven' && pz.state !== 'away')) return;
  havenState.warn = HAVEN.warningTime; havenState.t = 0;
  radSigns.forEach(r => { r.g.visible = true; }); radGlow.visible = true;
  toast('☢️☢️ RADIATION WARNING! Warning signs popped up all over New Haven. The Geiger counter is clicking like crazy... the sea is GLOWING GREEN to the east!', 9);
  if (!seenDeep.has('geiger')) { seenDeep.add('geiger'); FACTS.push({ title: '☢️ Radiation Warning', text: 'Scientists use a <b>Geiger counter</b> to find radiation. It goes <i>click... click... click</i>. The more radiation there is, the FASTER it clicks! The yellow and black ☢ sign means DANGER: radiation here.' }); factsKnown = FACTS.length; }
}
// the cut scene: black bars, the camera looks at the glowing sea, the clone rises... and ROARS
let cine = null;
const cineBars = (() => {
  const mk = top => { const d = document.createElement('div'); Object.assign(d.style, { position: 'fixed', left: 0, right: 0, height: '0px', background: '#000', zIndex: 50, transition: 'height 0.6s', [top ? 'top' : 'bottom']: 0 }); d.dataset.cine = 1; document.body.appendChild(d); return d; };
  const cap = document.createElement('div'); Object.assign(cap.style, { position: 'fixed', left: 0, right: 0, bottom: '3vh', textAlign: 'center', color: '#fff', font: 'bold 3.4vh sans-serif', zIndex: 51, textShadow: '0 2px 6px #000', opacity: 0, transition: 'opacity 0.5s' }); cap.dataset.cine = 1; document.body.appendChild(cap);
  return { top: mk(true), bot: mk(false), cap };
})();
function setCine(on, text = '') {
  for (const el of document.body.children) if (el.tagName !== 'CANVAS' && !el.dataset.cine) el.style.visibility = on ? 'hidden' : '';
  cineBars.top.style.height = cineBars.bot.style.height = on ? '13vh' : '0px';
  cineBars.cap.textContent = text; cineBars.cap.style.opacity = on && text ? 1 : 0;
}
function havenRise() {
  havenState.warn = -1;
  if (pz.state === 'frozen' || pz.state === 'waking') iceCube.visible = false;
  pz.clone = true; pz.dead = false; pz.group.rotation.z = 0; pz.evolveT = 0;
  setPzColor(PZ.cloneColor); setForm(3); pz.skin.color.set('#22323d');
  pz.target = 'haven'; pz.pos.set(RISE.x, WATER_Y, RISE.z); pz.yaw = Math.atan2(ISL.x - RISE.x, ISL.z - RISE.z); pz.group.visible = true;
  pz.state = 'rise'; pz.stateT = 0; pz.roared = false;
  havenState.hp = Math.max(havenState.hp, HAVEN.havenHealth * 0.6);
  cine = { t: 0 }; setCine(true, '...the sea is glowing...');
}
function updateHavenRise(dt, time) {
  pz.stateT += dt;
  const T = pz.stateT, k = Math.min(1, T / 4.5);
  pz.pos.y = WATER_Y - 55 * (1 - k * k * (3 - 2 * k)) - 1.5;
  pz.group.position.set(pz.pos.x, pz.pos.y, pz.pos.z); pz.group.rotation.y = pz.yaw;
  setSpikes(Math.min(1.3, T / 4.5 * 1.3));
  radGlow.material.opacity = 0.35 + Math.sin(time * 8) * 0.15;
  if (T > 1.8 && cine && cineBars.cap.textContent.startsWith('...')) setCine(true, '☢️ THE PLASMAZILLA CLONE ☢️');
  if (T > 4.6 && !pz.roared) { pz.roared = true; playRoar(1); roarShake = 3; pz.mouthGlow.material.opacity = 1; setCine(true, 'ROOOOOAAAAAARRRR!!!'); }
  if (T > 8) {
    cine = null; setCine(false); pz.mouthGlow.material.opacity = 0;
    pz.state = 'march'; pz.stateT = 0; radGlow.visible = false;
    toast('🌊☢️ The <b>PLASMAZILLA CLONE</b> came out of the sea and it’s going for <b>NEW HAVEN</b>! STOP IT! (cyan dot on the radar)', 8);
  }
}
function cineCamera() {
  const T = pz.stateT, back = 105 - Math.min(T, 8) * 5;
  const dx = Math.sin(pz.yaw), dz = Math.cos(pz.yaw);
  const sway = Math.sin(T * 0.4) * 20;
  camera.position.set(pz.pos.x + dx * back - dz * sway, WATER_Y + 8 + T * 1.2 + (roarShake > 0 ? rand(-1.2, 1.2) : 0), pz.pos.z + dz * back + dx * sway);
  roarShake -= 1 / 60;
  camera.lookAt(pz.pos.x, Math.max(WATER_Y + 5, pz.pos.y + 40 * pz.scale * 0.6), pz.pos.z);
}
function hitCity(n) {
  if (pz.target === 'haven') { havenState.hp -= n; if (havenState.hp <= 0) { destroyHaven(); return true; } return false; }
  cityState.hp -= n; if (cityState.hp <= 0) { destroyCity(); return true; } return false;
}
function destroyHaven() {
  havenState.destroyed = true; havenState.hp = 0; havenState.t = 0;
  havenHouses.forEach((h, i) => { h.rotation.z = 0.4 * (i % 2 ? 1 : -1); h.position.y -= 1; });
  toast(`💥 THE PLASMAZILLA CLONE WRECKED <b>NEW HAVEN</b>! The survivors hid in time. Rebuild it at the island Lab (${HAVEN.rebuildCost} ore).`, 8);
  pz.state = 'away'; pz.group.visible = false; pz.beam.visible = false; pz.blast.visible = false; pz.firing = false; pz.nextT = 1e9;
}
function rebuildHaven() {
  if (jack.ore < HAVEN.rebuildCost) return;
  jack.ore -= HAVEN.rebuildCost; havenState.destroyed = false; havenState.hp = HAVEN.havenHealth;
  havenHouses.forEach(h => { h.rotation.z = 0; h.position.y = heightAt(h.position.x, h.position.z); });
  toast('🏗️ NEW HAVEN is rebuilt! 🏝️', 5);
}
function updateHaven(dt, time) {
  updateHollow(dt, time);
  updateMoth(dt, time);
  updateVault(dt, time);
  updateApe(dt, time);
  updateFuture(dt, time);
  updateFallout(dt, time); updateKiriEggs(time); updateMars(dt, time); updateCitadel(dt, time); updateStarzilla(dt, time); starzillaTimer(dt); updateBuild(dt); updateTriZones(dt, time); updateFireMechs(dt, time);
  if (!story.evacuated || havenState.safe) return;
  if (havenState.warn < 0 && !havenState.destroyed && pz.target !== 'haven' && !creative && (pz.state === 'away' || pz.state === 'frozen') && jack.pos.x > 2400 && !pelFlight) {
    havenState.t += dt;
    if (havenState.t > HAVEN.startAfter) startHavenAttack();
  }
  if (havenState.warn > 0) {
    havenState.warn -= dt;
    const urgency = 1 - havenState.warn / HAVEN.warningTime;
    if (jack.pos.x > 2400 && Math.random() < dt * (3 + urgency * 25)) geigerClick();
    radGlow.material.opacity = (0.15 + urgency * 0.35) * (0.7 + Math.sin(time * 6) * 0.3);
    radSigns.forEach(r => r.sign.material.color.setScalar(Math.sin(time * 6) > 0 ? 1 : 0.6));
    if (havenState.warn <= 0) havenRise();
  }
}

// ---------------------------------------------------------------- HOLLOW EARTH (Patrick: after you beat the clone, New Haven falls through a portal into Hollow Earth, where titans are everywhere)
const havenStuff = [];
const HOL_SHIFT = new THREE.Vector3(HOL.x - ISL.x, 0, HOL.z - ISL.z);
function havenCenter() { return story.fell ? HOL : ISL; }
const hollowGroup = new THREE.Group(); scene.add(hollowGroup);
{
  // the ground
  const geo = new THREE.PlaneGeometry(HOL.R * 2 + 40, HOL.R * 2 + 40, 120, 120); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, cols = [], c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + HOL.x, z = pos.getZ(i) + HOL.z, h = hollowHeight(x, z);
    pos.setY(i, h);
    c.set(h > 60 ? '#5a4a4a' : h > 10 ? '#3f7a4a' : '#4f9a4a'); c.offsetHSL(Math.sin(x * 0.05) * 0.03, 0, Math.cos(z * 0.07) * 0.05);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const land = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); land.position.set(HOL.x, 0, HOL.z); land.receiveShadow = true; hollowGroup.add(land);
  // the sky is ROCK: Earth curves over your head
  const dome = new THREE.Mesh(new THREE.SphereGeometry(HOL.R + 20, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#6b5560', side: THREE.BackSide, flatShading: true }));
  dome.scale.y = 0.6; dome.position.set(HOL.x, 0, HOL.z); hollowGroup.add(dome);
  // upside-down mountains hanging from the ceiling, with land on them
  const rockM = new THREE.MeshLambertMaterial({ color: '#5d4a52', flatShading: true }), grassM = new THREE.MeshLambertMaterial({ color: '#3f7a4a', flatShading: true });
  for (let i = 0; i < 45; i++) {
    const a = rand(0, Math.PI * 2), r = rand(60, HOL.R - 120), x = HOL.x + Math.cos(a) * r, z = HOL.z + Math.sin(a) * r;
    const top = Math.sqrt(Math.max(0, 1 - (r / (HOL.R + 20)) ** 2)) * (HOL.R + 20) * 0.6;
    const hgt = rand(30, 90), cone = new THREE.Mesh(new THREE.ConeGeometry(rand(12, 28), hgt, 7), i % 3 ? rockM : grassM);
    cone.rotation.x = Math.PI; cone.position.set(x, top - hgt / 2 + 4, z); hollowGroup.add(cone);
  }
  // the INNER SUN in the middle of the world
  const core = new THREE.Mesh(new THREE.SphereGeometry(16, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffcf6b', fog: false })); core.position.set(HOL.x + 60, 210, HOL.z - 40); hollowGroup.add(core);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(30, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.25, fog: false })); halo.position.copy(core.position); hollowGroup.add(halo);
  // glowing crystals
  const crystalCols = ['#39e6ff', '#c06bff', '#ff6bd5', '#7dff9a'];
  for (let i = 0; i < 80; i++) {
    const [x, z] = randHollow(50, HOL.R - 120), y = hollowHeight(x, z);
    const cr = new THREE.Mesh(new THREE.OctahedronGeometry(rand(1.5, 5)), new THREE.MeshBasicMaterial({ color: crystalCols[i % 4] }));
    cr.scale.y = 2.4; cr.position.set(x, y + 3, z); cr.rotation.set(rand(-0.3, 0.3), rand(0, 3), rand(-0.3, 0.3)); hollowGroup.add(cr);
  }
  // giant mushrooms
  const stemM = new THREE.MeshLambertMaterial({ color: '#efe2c8' }), capCols = ['#d94f6a', '#8a5fd0', '#3fb8a8'];
  for (let i = 0; i < 30; i++) {
    const [x, z] = randHollow(70, HOL.R - 130), y = hollowHeight(x, z), H = rand(10, 26);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.08, H * 0.12, H, 8), stemM); st.position.set(x, y + H / 2, z); hollowGroup.add(st);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(H * 0.45, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: capCols[i % 3] })); cap.scale.y = 0.6; cap.position.set(x, y + H - 0.5, z); hollowGroup.add(cap);
  }
}
// portals: one where New Haven used to be, one in Hollow Earth to go back up
function makePortal() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 1.2, 10, 40), new THREE.MeshBasicMaterial({ color: '#c06bff' })); ring.rotation.x = Math.PI / 2; g.add(ring);
  const swirl = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: '#4a0f7a', transparent: true, opacity: 0.85, side: THREE.DoubleSide })); swirl.rotation.x = -Math.PI / 2; swirl.position.y = 0.2; g.add(swirl);
  for (let k = 0; k < 3; k++) { const arm = new THREE.Mesh(new THREE.TorusGeometry(3 + k * 2, 0.35, 6, 24, Math.PI), new THREE.MeshBasicMaterial({ color: '#e0a8ff' })); arm.rotation.x = Math.PI / 2; arm.position.y = 0.4; g.add(arm); }
  g.visible = false; scene.add(g); return g;
}
const portalUp = makePortal(), portalDown = makePortal();
const PORTAL_ISL = new THREE.Vector3(ISL.x, 0, ISL.z), PORTAL_HOL = new THREE.Vector3(HOL.x - 75, 0, HOL.z + 10);
portalDown.position.set(PORTAL_ISL.x, islandHeight(PORTAL_ISL.x, PORTAL_ISL.z) + 0.3, PORTAL_ISL.z);
portalUp.position.set(PORTAL_HOL.x, hollowHeight(PORTAL_HOL.x, PORTAL_HOL.z) + 0.3, PORTAL_HOL.z);
const fader = (() => { const d = document.createElement('div'); d.dataset.cine = 1; Object.assign(d.style, { position: 'fixed', inset: 0, background: '#e8c8ff', opacity: 0, pointerEvents: 'none', zIndex: 49, transition: 'opacity 0.8s' }); document.body.appendChild(d); return d; })();
function flash(ms = 900) { fader.style.opacity = 1; setTimeout(() => { fader.style.opacity = 0; }, ms); }
// move New Haven (houses, lab, sign and survivors) down into Hollow Earth
function dropHaven() {
  story.fell = true; story.fallT = -1;
  for (const o of havenStuff) { o.position.add(HOL_SHIFT); o.position.y = hollowHeight(o.position.x, o.position.z) + (o.geometry && o.geometry.type === 'ConeGeometry' ? (o.material.color.getHexString() === '3cf2ff' ? 3 : 1) : 0); }
  ISL_LAB.add(HOL_SHIFT);
  for (const sv of survivors) if (sv.state === 'island') { sv.home.add(HOL_SHIFT); sv.pos.add(HOL_SHIFT); sv.g.visible = true; }
  portalDown.visible = true; portalUp.visible = true;
}
let portalCool = 0;
function updateHollow(dt, time) {
  // spin the portals
  if (portalUp.visible) { portalUp.rotation.y += dt * 1.5; portalDown.rotation.y -= dt * 1.5; }
  portalCool -= dt;
  // walk into a portal to go up or down
  if (story.fell && !cine && portalCool <= 0 && !pelFlight && !jack.dead) {
    if (Math.hypot(jack.pos.x - PORTAL_ISL.x, jack.pos.z - PORTAL_ISL.z) < 7) { flash(); portalCool = 3; jack.pos.set(PORTAL_HOL.x + 14, hollowHeight(PORTAL_HOL.x + 14, PORTAL_HOL.z) + 1, PORTAL_HOL.z); toast('🌀 Down through the portal into HOLLOW EARTH!', 3); }
    else if (Math.hypot(jack.pos.x - PORTAL_HOL.x, jack.pos.z - PORTAL_HOL.z) < 7) { flash(); portalCool = 3; jack.pos.set(PORTAL_ISL.x + 14, islandHeight(PORTAL_ISL.x + 14, PORTAL_ISL.z) + 1, PORTAL_ISL.z); toast('🌀 Up through the portal to the island! (The Pelican is still here.)', 4); }
  }
  // the big fall (a cut scene)
  if (story.fallT > 0 && !story.fell) {
    story.fallT -= dt;
    if (story.fallT <= 0) {
      cine = { kind: 'fall', t: 0 }; setCine(true, 'The ground is shaking...');
      portalDown.visible = true; portalDown.scale.setScalar(0.05);
      playRoar(0.3);
    }
  }
  if (cine && cine.kind === 'fall') {
    const T = (cine.t += dt);
    roarShake = 1;
    portalDown.scale.setScalar(Math.min(6, 0.05 + T * 1.6));
    if (T > 2 && cineBars.cap.textContent.startsWith('The ground')) setCine(true, '🌀 A GIANT PORTAL opened under NEW HAVEN!!!');
    if (T > 3.5) { for (const o of havenStuff) o.position.y -= dt * (8 + (T - 3.5) * 10); for (const sv of survivors) if (sv.state === 'island') sv.pos.y -= dt * 10; }
    if (T > 4.5 && cineBars.cap.textContent.startsWith('🌀 A GIANT')) setCine(true, 'New Haven is FALLING...');
    if (T > 6.5 && !cine.moved) {
      cine.moved = true; fader.style.opacity = 1;
      setTimeout(() => {
        dropHaven(); portalDown.scale.setScalar(1);
        jack.pos.set(HOL.x + 10, hollowHeight(HOL.x + 10, HOL.z + 6) + 1, HOL.z + 6); jack.vel.set(0, 0, 0);
        cine = { kind: 'hollow', t: 0 }; setCine(true, '...into HOLLOW EARTH!');
        fader.style.opacity = 0;
      }, 900);
    }
  }
  if (cine && cine.kind === 'hollow') {
    const T = (cine.t += dt);
    if (T > 3 && !cineBars.cap.textContent.startsWith('TITANS')) { setCine(true, 'TITANS... EVERYWHERE!!!'); playRoar(0.7); roarShake = 2; }
    if (T > 7) {
      cine = null; setCine(false);
      setTimeout(() => toast('🔧 Scientists in New Haven picked up a signal: there is a VAULT with old <b>MECH TECH</b> and <b>TRIPOD TECH</b> somewhere in Hollow Earth! (yellow dot on the radar)', 7), 11000);
    toast('🌀 New Haven fell into <b>HOLLOW EARTH</b>! There is a sun in the middle, the sky is made of rock... and TITANS are everywhere! New Haven is still safe: titans can’t see you near it. (The purple portal goes back up.)', 10);
      if (!seenDeep.has('hollow')) { seenDeep.add('hollow'); FACTS.push({ title: '🌀 Hollow Earth', text: 'Long ago, some people believed the Earth was HOLLOW, with a little sun inside! Scientists found out the real Earth is solid: a rocky <b>crust</b>, a hot <b>mantle</b>, and an iron <b>core</b> in the middle that is about as hot as the surface of the Sun! They learned it by listening to earthquake waves travel through the planet.' }); factsKnown = FACTS.length; }
    }
  }
}
// THE GLOWING MOTH (Patrick's idea): a giant moth that glows and flies around Hollow Earth. It's friendly: its glowing dust heals you.
const moth = { g: new THREE.Group(), wings: [], t: 0, seen: false, dust: [] };
{
  const g = moth.g;
  const bodyM = new THREE.MeshLambertMaterial({ color: '#6b4a2f', flatShading: true }), fuzzM = new THREE.MeshLambertMaterial({ color: '#f2e6c8', flatShading: true });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(2.2, 9, 6, 10), bodyM); body.rotation.x = Math.PI / 2; g.add(body);
  const fuzz = new THREE.Mesh(new THREE.SphereGeometry(3, 10, 8), fuzzM); fuzz.position.z = 4; g.add(fuzz);
  const head = new THREE.Mesh(new THREE.SphereGeometry(2, 10, 8), bodyM); head.position.z = 7.5; g.add(head);
  const eyeM = new THREE.MeshBasicMaterial({ color: '#39e6ff' });
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), eyeM); e.position.set(sx * 1.4, 0.6, 8.6); g.add(e);
    const ant = new THREE.Mesh(new THREE.ConeGeometry(0.25, 6, 5), bodyM); ant.position.set(sx * 1.6, 3, 10); ant.rotation.set(0.9, 0, -sx * 0.5); g.add(ant);
    // big glowing wings with patterns
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
    const grad = c.createRadialGradient(128, 128, 20, 128, 128, 128); grad.addColorStop(0, '#fff6b0'); grad.addColorStop(0.5, '#ffb347'); grad.addColorStop(1, '#c06bff');
    c.fillStyle = grad; c.beginPath(); c.ellipse(128, 128, 124, 100, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#39e6ff'; for (const [x, y, r] of [[90, 100, 22], [170, 150, 16], [120, 175, 12]]) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = '#5a2f7a'; c.lineWidth = 5; c.beginPath(); c.ellipse(128, 128, 118, 94, 0, 0, Math.PI * 2); c.stroke();
    const wingMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, side: THREE.DoubleSide, depthWrite: false });
    for (const [wz, size] of [[3, 22], [-4, 15]]) {
      const pivot = new THREE.Group(); pivot.position.set(sx * 1.5, 0.5, wz);
      const w = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 0.8), wingMat); w.rotation.x = -Math.PI / 2; w.position.x = sx * size / 2; pivot.add(w);
      g.add(pivot); moth.wings.push({ pivot, sx });
    }
  }
  const light = new THREE.PointLight('#ffcf6b', 40, 90, 1.2); g.add(light);
  g.scale.setScalar(1.6); hollowGroup.add(g);
  const dustM = new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.9 });
  for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.35, 5, 4), dustM); d.visible = false; scene.add(d); moth.dust.push({ m: d, life: 0, v: new THREE.Vector3() }); }
}
let mothDustI = 0;
function updateMoth(dt, time) {
  moth.t += dt;
  const T = moth.t * 0.12, R = 170 + Math.sin(moth.t * 0.07) * 70;
  const x = HOL.x + Math.cos(T) * R, z = HOL.z + Math.sin(T * 1.3) * R * 0.8;
  const y = Math.max(hollowHeight(x, z) + 30, 70 + Math.sin(moth.t * 0.5) * 20);
  const prev = moth.g.position.clone();
  moth.g.position.set(x, y, z);
  const dir = moth.g.position.clone().sub(prev);
  if (dir.lengthSq() > 1e-6) moth.g.rotation.y = Math.atan2(dir.x, dir.z);
  moth.g.rotation.z = Math.sin(moth.t * 0.9) * 0.2;
  const flap = Math.sin(time * 7) * 0.6;
  for (const w of moth.wings) w.pivot.rotation.z = w.sx * flap;
  // glowing dust falls from its wings
  if (inHollowAt(jack.pos.x, jack.pos.z) && Math.random() < dt * 25) {
    const d = moth.dust[mothDustI++ % moth.dust.length]; d.life = 4; d.m.visible = true;
    d.m.position.set(x + rand(-14, 14), y - 2, z + rand(-14, 14)); d.v.set(rand(-1, 1), -rand(5, 9), rand(-1, 1));
  }
  for (const d of moth.dust) if (d.life > 0) { d.life -= dt; d.m.position.addScaledVector(d.v, dt); if (d.life <= 0) d.m.visible = false; }
  if (!inHollowAt(jack.pos.x, jack.pos.z) || jack.dead) return;
  const dist = Math.hypot(jack.pos.x - x, jack.pos.z - z);
  if (!moth.seen && dist < 150 && story.fell && !cine) {
    moth.seen = true;
    toast('✨🦋 A GIANT <b>GLOWING MOTH</b> is flying over Hollow Earth! It’s friendly. Stand under its glowing dust to HEAL! 📖 (J)', 7);
    FACTS.push({ title: '🦋 The Glowing Moth', text: 'A giant moth that glows and flies around Hollow Earth. Its glowing dust heals you! Real life: moths fly at night and use the <b>Moon</b> to find their way, which is why they get confused by lamps and fly around them. Some moths are HUGE: the <b>Atlas moth</b> has wings as wide as a dinner plate!' });
    factsKnown = FACTS.length;
  }
  if (dist < 35) jack.health = Math.min(jack.maxHealth, jack.health + 12 * dt);
}
// THE TECH VAULT (Patrick: "they find a mech tech and tripod tech")
const techs = { mech: false, tripod: false };
const VAULT = new THREE.Vector3(HOL.x + 170, 0, HOL.z - 110);
const techItems = [], vaultSmoke = [];
{
  const vy = hollowHeight(VAULT.x, VAULT.z);
  const stone = new THREE.MeshLambertMaterial({ color: '#4a4f5a', flatShading: true }), metal = new THREE.MeshLambertMaterial({ color: '#7a8290', flatShading: true });
  const vault = new THREE.Group(); vault.position.set(VAULT.x, vy, VAULT.z); hollowGroup.add(vault);
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(26, 28, 2, 8), stone); floor.position.y = 0.5; vault.add(floor);
  for (let i = 0; i < 8; i++) { // broken pillars around it
    const a = i / 8 * Math.PI * 2, h = i % 3 === 0 ? 6 : 16;
    const pl = new THREE.Mesh(new THREE.BoxGeometry(3, h, 3), stone); pl.position.set(Math.cos(a) * 22, h / 2 + 1, Math.sin(a) * 22); pl.rotation.z = i % 3 === 0 ? 0.3 : 0; vault.add(pl);
  }
  const lines = new THREE.Mesh(new THREE.RingGeometry(10, 11, 8), new THREE.MeshBasicMaterial({ color: '#ffd23f', side: THREE.DoubleSide })); lines.rotation.x = -Math.PI / 2; lines.position.y = 1.6; vault.add(lines);
  // a wrecked old tripod leg and a broken mech arm lying around
  { // THE TRIPOD WRECK (Patrick): a giant crashed tripod, cracked open, still smoking
    const rust = new THREE.MeshLambertMaterial({ color: '#7a3a2a', flatShading: true }), burnt = new THREE.MeshLambertMaterial({ color: '#2a1512', flatShading: true });
    const wreck = new THREE.Group(); wreck.position.set(16, 0, -8); wreck.rotation.set(0.15, -0.6, 0.55); vault.add(wreck);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 14, 10, 0, Math.PI * 1.55, 0, Math.PI / 2), rust); dome.position.y = 2; wreck.add(dome);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(12, 10, 3, 14, 1, false, 0, Math.PI * 1.6), burnt); rim.position.y = 1; wreck.add(rim);
    const deadEye = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), new THREE.MeshLambertMaterial({ color: '#3a0a0a' })); deadEye.position.set(0, 1, 11); wreck.add(deadEye);
    for (const [x, z, ry, rz] of [[-22, 14, 0.3, 1.45], [8, 26, -0.9, 1.4], [-30, -10, 1.2, 1.5]]) { // broken legs lying on the ground
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 26, 7), burnt); leg.position.set(x, 1.2, z); leg.rotation.set(0, ry, rz); vault.add(leg);
      const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 20, 7), rust); leg2.position.set(x + Math.cos(ry) * 18, 1, z - Math.sin(ry) * 18); leg2.rotation.set(0.3, ry + 0.8, rz); vault.add(leg2);
    }
    // smoke
    const smokeM = new THREE.MeshLambertMaterial({ color: '#555', transparent: true, opacity: 0.5 });
    for (let k = 0; k < 6; k++) { const sm = new THREE.Mesh(new THREE.SphereGeometry(2 + k * 0.7, 8, 6), smokeM); sm.position.set(16 + Math.sin(k) * 2, 10 + k * 4.5, -8 + Math.cos(k) * 2); vault.add(sm); vaultSmoke.push(sm); }
  }
  const arm = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 16), metal); arm.position.set(14, 3, 10); arm.rotation.y = 0.6; vault.add(arm);
  for (const [id, dx, col, label] of [['mech', -6, '#ff8a1c', 'MECH TECH'], ['tripod', 9, '#ff2e3a', 'TRIPOD TECH']]) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2, 3, 8), metal); ped.position.set(dx, 3, 0); vault.add(ped);
    const item = new THREE.Group(); item.position.set(dx, 7, 0); vault.add(item);
    const glowM = new THREE.MeshBasicMaterial({ color: col });
    if (id === 'mech') { const gear = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.5, 6, 8), glowM); item.add(gear); for (let k = 0; k < 8; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.8), glowM); t.position.set(Math.cos(k * 0.785) * 2, Math.sin(k * 0.785) * 2, 0); item.add(t); } }
    else { const eye = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 10), glowM); item.add(eye); for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.2, 5), glowM); const a = k * 2.094; l.position.set(Math.cos(a) * 0.9, -1.6, Math.sin(a) * 0.9); l.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4); item.add(l); } }
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 40, 12, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })); beam.position.set(dx, 22, 0); vault.add(beam);
    techItems.push({ id, item, beam, label, pos: new THREE.Vector3(VAULT.x + dx, vy, VAULT.z) });
  }
}
let vaultSeen = false;
function nearTech() {
  if (!story.fell || piloting || riding || jack.dead) return null;
  return techItems.find(t => !techs[t.id] && Math.hypot(jack.pos.x - t.pos.x, jack.pos.z - t.pos.z) < 5) || null;
}
function grabTech(t, quiet = false) {
  techs[t.id] = true; t.item.visible = false; t.beam.visible = false;
  if (t.id === 'mech') {
    if (!jack.built.has('mech')) build_('mech');
    if (mech.glow) mech.glow.color.set('#39e6ff'); mechBoltMat.color.set('#39e6ff');
    if (!quiet) toast('🤖⚡ You got the <b>MECH TECH</b>! The Striker Titan is upgraded to <b>MARK 2</b>: DOUBLE cannon power, faster shots and stronger armor! (Its lights are blue now.)', 8);
  } else {
    if (!jack.built.has('suit')) build_('suit');
    boltMat.color.set('#ff2e3a'); boltGeo.scale(1.6, 1.6, 1.6);
    if (!quiet) toast('🔴⚡ You got the <b>TRIPOD TECH</b>! Your blasters now shoot RED TRIPOD LASERS: faster and 2.5 times stronger!', 8);
  }
  if (!quiet && !seenDeep.has('tech')) { seenDeep.add('tech'); FACTS.push({ title: '🔧 The Tech Vault', text: 'Deep in Hollow Earth, an old vault held MECH TECH, and a crashed tripod wreck held TRIPOD TECH. Real engineers do this too: it’s called <b>reverse engineering</b>. You take something apart to learn how it works, then use the idea to build something new!' }); factsKnown = FACTS.length; }
}
function updateVault(dt, time) {
  vaultSmoke.forEach((m, k) => { m.position.y += dt * 2; if (m.position.y > 40) m.position.y = 10; m.position.x += Math.sin(time + k) * dt; });
  for (const t of techItems) if (t.item.visible) { t.item.rotation.y += dt * 1.5; t.item.position.y = 7 + Math.sin(time * 2) * 0.6; }
  if (!vaultSeen && story.fell && !cine && Math.hypot(jack.pos.x - VAULT.x, jack.pos.z - VAULT.z) < 90) { vaultSeen = true; toast('🔧 A strange old VAULT... with a giant crashed <b>TRIPOD WRECK</b> next to it! Something is glowing inside... (yellow dot on the radar)', 6); }
}
// ---------------------------------------------------------------- THE GIANT APE + OPERATION POWERHOUSE (Patrick's idea)
const ape = { g: new THREE.Group(), pos: new THREE.Vector3(HOL.x - 60, 0, HOL.z - 90), yaw: 0, walkT: 0, arms: [], legs: [], friend: false, powerhouse: false, punchT: 0, met: false, hand: null, state: 'idle', stateT: 0 };
{
  const g = ape.g, fur = new THREE.MeshLambertMaterial({ color: '#4a3b33', flatShading: true }), skin = new THREE.MeshLambertMaterial({ color: '#7a6455', flatShading: true });
  const torso = new THREE.Mesh(new THREE.SphereGeometry(7, 12, 10), fur); torso.scale.set(1.3, 1.2, 1); torso.position.set(0, 19, 0); torso.rotation.x = 0.35; g.add(torso);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(5, 10, 8), skin); chest.scale.set(1.2, 1, 0.5); chest.position.set(0, 19, 5); g.add(chest);
  const head = new THREE.Group(); head.position.set(0, 28, 4); g.add(head);
  head.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(4, 10, 8), fur)));
  const face = new THREE.Mesh(new THREE.SphereGeometry(2.8, 10, 8), skin); face.scale.set(1.2, 1, 0.8); face.position.set(0, -0.6, 2.6); head.add(face);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(6, 1.2, 1.5), fur); brow.position.set(0, 1.2, 3); head.add(brow);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd23f' })); e.position.set(sx * 1.4, 0.5, 3.9); head.add(e); }
  ape.head = head;
  for (const sx of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(sx * 9, 24, 1); g.add(arm);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2, 12, 8), fur); up.position.y = -6; arm.add(up);
    const low = new THREE.Mesh(new THREE.CylinderGeometry(2, 1.8, 11, 8), fur); low.position.y = -17; arm.add(low);
    const fist = new THREE.Mesh(new THREE.SphereGeometry(2.6, 8, 6), skin); fist.position.y = -23; arm.add(fist);
    ape.arms.push(arm);
    const leg = new THREE.Group(); leg.position.set(sx * 4.5, 11, -1); g.add(leg);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.2, 11, 8), fur); l.position.y = -5.5; leg.add(l);
    ape.legs.push(leg);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.position.copy(ape.pos); hollowGroup.add(g);
}
// the POWERHOUSE hand: a giant metal gauntlet with glowing power cores
function makePowerhouse() {
  const h = new THREE.Group(), metal = new THREE.MeshLambertMaterial({ color: '#f5c518', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#2b2f36', flatShading: true }), core = new THREE.MeshBasicMaterial({ color: '#39e6ff' });
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.8, 9, 10), metal); cuff.position.y = -17; h.add(cuff);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const c = cv.getContext('2d');
  c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#f5c518'; c.font = 'bold 74px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POWERHOUSE', 256, 52);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.05), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); label.position.set(0, -18.5, 3.15); h.add(label);
  const label2 = label.clone(); label2.position.z = -3.15; label2.rotation.y = Math.PI; h.add(label2);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.5, 8, 16), core); ring.rotation.x = Math.PI / 2; ring.position.y = -14; h.add(ring);
  const fist = new THREE.Mesh(new THREE.BoxGeometry(7, 6, 6), metal); fist.position.y = -24.5; h.add(fist);
  for (let k = 0; k < 4; k++) { const kn = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.6, 1.6), dark); kn.position.set(-2.4 + k * 1.6, -27.8, 1.5); h.add(kn); const sp = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.8, 6), core); sp.rotation.x = Math.PI; sp.position.set(-2.4 + k * 1.6, -29.3, 1.5); h.add(sp); }
  const coreBall = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), core); coreBall.position.set(0, -24.5, 3.2); h.add(coreBall);
  for (const sx of [-1, 1]) { const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 10, 6), core); pipe.position.set(sx * 3.3, -19, 0); h.add(pipe); }
  return h;
}
let powerFly = null;
function attachPowerhouse(quiet = false) {
  ape.powerhouse = true; ape.friend = true;
  if (ape.hand) ape.arms[1].remove(ape.hand);
  ape.hand = makePowerhouse(); ape.arms[1].add(ape.hand); ape.arms[1].children[2].visible = false;
  if (!quiet) {
    playRoar(1); roarShake = 2.5;
    toast(`🦾🦍 OPERATION POWERHOUSE COMPLETE! The giant power hand GRABBED ONTO ${APE.name}'s arm! Now he can fight <b>PLASMAZILLA, KING OF THE TITANS</b>! He follows you everywhere.`, 9);
    if (!seenDeep.has('powerhouse')) { seenDeep.add('powerhouse'); FACTS.push({ title: '🦾 Operation Powerhouse', text: 'A giant metal power hand made from MECH TECH, built to help ' + APE.name + ' beat Plasmazilla. Real life: scientists build <b>exoskeletons</b>, robot suits that help people lift heavy things or walk again after an injury!' }); factsKnown = FACTS.length; }
  }
}
function startPowerhouse() {
  // the hand flies out from the lab and grabs onto his arm (a cut scene!)
  const h = makePowerhouse(); h.scale.setScalar(1.3);
  h.position.set(ISL_LAB.x, heightAt(ISL_LAB.x, ISL_LAB.z) + 40, ISL_LAB.z); scene.add(h);
  ape.pos.set(HOL.x - 20, 0, HOL.z - 70); ape.friend = true;
  powerFly = { h, t: 0 };
  cine = { kind: 'powerhouse', t: 0 }; setCine(true, '🦾 OPERATION POWERHOUSE...');
}
function updateApe(dt, time) {
  const g = ape.g;
  // the Powerhouse hand flying to him
  if (powerFly) {
    const F = powerFly; F.t += dt; if (cine && cine.kind === 'powerhouse') cine.t = F.t;
    const hand = ape.arms[1].localToWorld(new THREE.Vector3(0, 0, 0));
    const k = Math.min(1, F.t / 3.5);
    F.h.position.lerp(new THREE.Vector3(hand.x, hand.y + 25 * (1 - k), hand.z), Math.min(1, dt * (1 + k * 4)));
    F.h.rotation.y += dt * 4 * (1 - k);
    ape.arms[1].rotation.x = -Math.min(1.4, F.t * 0.6); // he reaches up for it
    if (F.t > 3.5 && !F.done) { F.done = true; scene.remove(F.h); attachPowerhouse(); setCine(true, '💥 IT GRABBED ON! ROOOAAARRR!!!'); }
    if (F.t > 7) { powerFly = null; cine = null; setCine(false); }
  }
  if (!story.fell && !ape.friend) return;
  ape.stateT += dt; ape.punchT -= dt;
  const djack = Math.hypot(jack.pos.x - ape.pos.x, jack.pos.z - ape.pos.z);
  if (!ape.met && story.fell && djack < 110 && !cine) {
    ape.met = true;
    toast(`🦍 A GIANT APE: ${APE.name}! He's not the king of Hollow Earth... but he's NICE. He doesn't attack you. Build <b>OPERATION POWERHOUSE</b> at the New Haven Lab to give him a giant power hand!`, 9);
  }
  // follow Jack anywhere on Earth (he jumps through portals too)
  let goal = null, speed = 0;
  const pzOn = !linked && !pz.dead && pz.state !== 'away' && pz.state !== 'frozen' && pz.state !== 'waking' && pz.state !== 'rise' && pz.group.visible;
  const dpz = pzOn ? Math.hypot(pz.pos.x - ape.pos.x, pz.pos.z - ape.pos.z) : 1e9;
  if (ape.friend && !jack.inSpace && !jack.inSea) {
    if (djack > 400 && !cine) { ape.pos.set(jack.pos.x - 30, 0, jack.pos.z - 30); toast(`🦍 ${APE.name} came with you!`, 2); }
    if (pzOn && dpz < 220) {
      goal = pz.pos; speed = dpz > 14 * pz.scale + 22 ? 26 : 0;
      if (speed === 0 && ape.punchT <= 0) { // PUNCH!
        ape.punchT = 1.4; ape.state = 'punch'; ape.stateT = 0;
        damagePlasmazilla(ape.powerhouse ? APE.punchDamage : APE.punchNoHand);
        roarShake = 0.4;
        if (!ape.saidFight) { ape.saidFight = true; toast(`🦍🦾 ${APE.name} is FIGHTING PLASMAZILLA! POWERHOUSE PUNCH!`, 4); }
      }
    } else if (djack > 40) { goal = jack.pos; speed = djack > 90 ? 22 : 12; }
  } else if (!ape.friend) {
    // he wanders slowly near his favorite spot
    if (!ape.wander || Math.hypot(ape.wander.x - ape.pos.x, ape.wander.z - ape.pos.z) < 6) { const [x, z] = randHollow(80, 220); ape.wander = new THREE.Vector3(x, 0, z); }
    goal = ape.wander; speed = 5;
    if (djack < 60) { goal = jack.pos; speed = 0; }
  }
  if (goal) {
    const want = Math.atan2(goal.x - ape.pos.x, goal.z - ape.pos.z);
    let diff = want - ape.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    ape.yaw += Math.sign(diff) * Math.min(Math.abs(diff), dt * 2);
  }
  if (speed > 0) { ape.pos.x += Math.sin(ape.yaw) * speed * dt; ape.pos.z += Math.cos(ape.yaw) * speed * dt; ape.walkT += dt * speed * 0.12; keepOnLand(ape.pos); }
  ape.pos.y = Math.max(heightAt(ape.pos.x, ape.pos.z), WATER_Y - 2);
  g.position.copy(ape.pos); g.rotation.y = ape.yaw;
  const sw = Math.sin(ape.walkT) * (speed > 0 ? 0.5 : 0.05);
  ape.legs[0].rotation.x = sw; ape.legs[1].rotation.x = -sw;
  ape.arms[0].rotation.x = -sw * 0.8 - 0.25;
  if (!powerFly) {
    if (ape.state === 'punch' && ape.stateT < 0.6) ape.arms[1].rotation.x = -Math.sin(ape.stateT / 0.6 * Math.PI) * 1.6 - 0.2;
    else { ape.state = 'idle'; ape.arms[1].rotation.x = sw * 0.8 - 0.25; }
  }
  if (ape.hand) ape.hand.children.forEach(c => { if (c.material && c.material.color && c.material.isMeshBasicMaterial) c.material.color.setHSL(0.52, 1, 0.5 + Math.sin(time * 6) * 0.15); });
  // he is part of Hollow Earth's scenery, but when he follows you he leaves it
  if (g.parent === hollowGroup && !inHollowAt(ape.pos.x, ape.pos.z)) { hollowGroup.remove(g); scene.add(g); }
  else if (g.parent !== hollowGroup && inHollowAt(ape.pos.x, ape.pos.z)) { scene.remove(g); hollowGroup.add(g); }
}
// ---------------------------------------------------------------- THE FUTURE + THE SUPERNOVA (Patrick: "Jack is now 22 in the future and a supernova is happening")
const nova = new THREE.Group();
{
  const glow = (r, c, o) => new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, fog: false, depthWrite: false }));
  nova.add(glow(14, '#ffffff', 1), glow(30, '#fff3b0', 0.55), glow(55, '#ff9a3c', 0.28), glow(95, '#c06bff', 0.14));
  // light rays
  const rayM = new THREE.MeshBasicMaterial({ color: '#fff6d0', transparent: true, opacity: 0.35, fog: false, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(6, 260), rayM); r.rotation.z = i * Math.PI / 8; nova.add(r); }
  nova.visible = false; scene.add(nova);
}
const novaSky = new THREE.Color('#ffb38a');
function goFuture(quiet = false) {
  story.future = true; story.futureT = -1;
  jack.group.scale.set(1.15, 1.15, 1.15); jack.age = 22;
  nova.visible = true;
  if (!quiet && !seenDeep.has('nova')) { seenDeep.add('nova'); FACTS.push({ title: '💥 Supernova', text: 'A <b>supernova</b> is when a GIANT star runs out of fuel and EXPLODES! For a few weeks it can shine brighter than a whole galaxy of stars. Supernovas make lots of the stuff we are made of: the iron in your blood and the calcium in your bones came from stars that exploded long, long ago. Real life: a red star called <b>Betelgeuse</b> will go supernova someday!' }); factsKnown = FACTS.length; }
}
function updateFuture(dt, time) {
  if (story.futureT > 0) {
    story.futureT -= dt;
    if (story.futureT <= 0) {
      cine = { kind: 'future', t: 0 }; fader.style.background = '#000'; fader.style.opacity = 1; setCine(true, '');
    }
  }
  if (cine && cine.kind === 'future') {
    const T = (cine.t += dt);
    if (T > 0.8 && !cine.a) { cine.a = true; setCine(true, '⏩ 14 YEARS LATER...'); }
    if (T > 3.5 && !cine.b) { cine.b = true; goFuture(); fader.style.opacity = 0; setCine(true, 'Jack Cooper is 22 years old now.'); }
    if (T > 6.5 && !cine.c) { cine.c = true; setCine(true, '...and something is happening in the sky...'); }
    if (T > 9 && !cine.d) { cine.d = true; setCine(true, '💥 A SUPERNOVA!!! 💥'); roarShake = 1.5; flashNova = 1; }
    if (T > 13) {
      cine = null; setCine(false); fader.style.background = '#e8c8ff';
      story.falloutT = FALLOUT.startsAfter;
      toast('💥⭐ A <b>SUPERNOVA</b>! A giant star far away EXPLODED, and now it lights up the sky, even in the daytime! Jack is 22 now... what will happen next? 📖 (J)', 10);
    }
  }
  if (story.future) {
    // it sits far up in the sky (like the moon), and slowly pulses
    const inHollow = inHollowAt(jack.pos.x, jack.pos.z);
    nova.position.set(camera.position.x + 420, camera.position.y + 520, camera.position.z - 640);
    nova.lookAt(camera.position);
    const pulse = 2.2 * (1 + Math.sin(time * 1.3) * 0.06) + (flashNova > 0 ? flashNova * 3 : 0);
    nova.scale.setScalar(pulse); nova.children.forEach((c, i) => { if (i >= 4) c.rotation.z += dt * 0.05 * (i % 2 ? 1 : -1); });
    nova.visible = !jack.inSea && !inHollow;
    if (!jack.inSpace && !jack.inSea && !inHollow) { scene.background.lerp(novaSky, 0.35 + flashNova * 0.4); scene.fog.color.lerp(novaSky, 0.2); }
    flashNova = Math.max(0, flashNova - dt * 0.5);
  }
}
let flashNova = 0;

// ---------------------------------------------------------------- SUPERNOVA FALLOUT + BUNKERS (Patrick: "it goes into fallout where everyone goes in bunkers")
const bunkers = [];
function makeBunker(x, z, name) {
  const g = new THREE.Group(), y = heightAt(x, z);
  const concrete = new THREE.MeshLambertMaterial({ color: '#8a8f86', flatShading: true }), metal = new THREE.MeshLambertMaterial({ color: '#4a5048', flatShading: true });
  const mound = new THREE.Mesh(new THREE.SphereGeometry(9, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), concrete); mound.scale.y = 0.55; g.add(mound);
  const door = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4, 1.2), metal); door.position.set(0, 2, 8.2); g.add(door);
  // yellow and black stripes over the door
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
  for (let i = -2; i < 12; i++) { c.fillStyle = i % 2 ? '#111' : '#ffd400'; c.beginPath(); c.moveTo(i * 24, 0); c.lineTo(i * 24 + 24, 0); c.lineTo(i * 24 - 8, 64); c.lineTo(i * 24 - 32, 64); c.fill(); }
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); stripe.position.set(0, 4.7, 8.6); g.add(stripe);
  const sv = document.createElement('canvas'); sv.width = 256; sv.height = 128; const sc = sv.getContext('2d');
  sc.fillStyle = '#ffd400'; sc.fillRect(0, 0, 256, 128); sc.fillStyle = '#111'; sc.font = 'bold 64px sans-serif'; sc.textAlign = 'center'; sc.textBaseline = 'middle'; sc.fillText('☢ BUNKER', 128, 66);
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(sv) })); sign.scale.set(7, 3.5, 1); sign.position.set(0, 8.5, 4); g.add(sign);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: '#7dff9a' })); lamp.position.set(0, 5.6, 8.6); g.add(lamp);
  const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 3, 8), metal); vent.position.set(-3, 5.5, -1); g.add(vent);
  g.position.set(x, y, z); g.rotation.y = Math.atan2(-x, -z) + Math.PI; // the door faces the middle of the world
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.visible = false; scene.add(g);
  bunkers.push({ g, x, z, name, lamp });
}
makeBunker(26, -26, 'Last City');
for (const [a, r, n] of [[0.4, 260, 'Plains'], [2.0, 420, 'Jungle'], [3.3, 400, 'Desert'], [4.6, 380, 'Frozen Land']]) makeBunker(Math.cos(a) * r, Math.sin(a) * r, n);
let islandBunker = null;
const radBar = (() => {
  const d = document.createElement('div');
  Object.assign(d.style, { position: 'fixed', left: '16px', top: '128px', color: '#fff', font: 'bold 14px sans-serif', textShadow: '0 1px 3px #000', display: 'none', zIndex: 5 });
  document.body.appendChild(d); return d;
})();
const falloutDust = (() => {
  const g = new THREE.BufferGeometry(), N = 900, p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { p[i * 3] = rand(-80, 80); p[i * 3 + 1] = rand(0, 60); p[i * 3 + 2] = rand(-80, 80); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#b6ff5a', size: 0.9, transparent: true, opacity: 0.9 }));
  pts.visible = false; scene.add(pts); return pts;
})();
const falloutSky = new THREE.Color('#7f9a5a');
jack.rad = 0;
function startFallout(quiet = false, left = FALLOUT.lasts) {
  story.fallout = true; story.falloutT = -1; story.falloutLeft = left;
  bunkers.forEach(b => { b.g.visible = true; });
  if (!islandBunker && story.evacuated) { const C = havenCenter(); makeBunker(C.x + 30, C.z - 30, 'New Haven'); islandBunker = bunkers[bunkers.length - 1]; islandBunker.g.visible = true; }
  // the survivors hide in the bunkers
  survivors.forEach(sv => { if (sv.state === 'home' || sv.state === 'island') sv.g.visible = false; });
  if (!quiet) {
    toast('☢️🚨 FALLOUT! Radiation from the supernova is falling on Earth! Everyone is hiding in the <b>BUNKERS</b>! Get inside one (yellow ☢ dots on the radar) before your radiation meter fills up!', 10);
    if (!seenDeep.has('fallout')) { seenDeep.add('fallout'); FACTS.push({ title: '☢️ Fallout + Bunkers', text: 'When radiation falls from the sky it’s called <b>fallout</b>. Thick walls of concrete, dirt and metal block radiation, so people hide in underground <b>bunkers</b>. Real life: a supernova would have to be REALLY close (closer than about 50 light-years) to hurt Earth, and there are no stars that close that are ready to explode. Phew!' }); factsKnown = FACTS.length; }
  }
}
function endFallout() {
  story.fallout = false; falloutDust.visible = false; radBar.style.display = 'none';
  survivors.forEach(sv => { if (sv.state === 'home' || sv.state === 'island') sv.g.visible = true; });
  makeWasteland();
  // cut scene: the bunker doors open... and they see the WASTELAND
  let b = bunkers[0], bd = 1e9;
  for (const k of bunkers) if (k.g.visible) { const d = Math.hypot(jack.pos.x - k.x, jack.pos.z - k.z); if (d < bd) { bd = d; b = k; } }
  if (inHollowAt(jack.pos.x, jack.pos.z) || jack.inSpace || jack.inSea) { toast('🏜️ The FALLOUT is over... but up on the surface, the world is a <b>WASTELAND</b> now.', 8); return; }
  cine = { kind: 'waste', t: 0, b }; setCine(true, '🚪 The FALLOUT is over. The bunker doors open...');
}
function makeWasteland() {
  if (story.wasteland) return; story.wasteland = true;
  fossilizeTitans();
  const brown = new THREE.Color('#8a7355'), gray = new THREE.Color('#6e6a62'), c = new THREE.Color();
  for (const mesh of [wasteRefs.ground, wasteRefs.island]) {
    if (!mesh) continue;
    const col = mesh.geometry.attributes.color, pos = mesh.geometry.attributes.position;
    if (!mesh.userData.orig) mesh.userData.orig = col.array.slice();
    for (let i = 0; i < col.count; i++) {
      c.setRGB(col.getX(i), col.getY(i), col.getZ(i));
      if (c.r > 0.9 && c.g < 0.5) continue; // keep the lava
      const n = Math.sin(pos.getX(i) * 0.09) * Math.cos(pos.getZ(i) * 0.07);
      c.lerp(n > 0.3 ? gray : brown, 0.75); c.offsetHSL(0, -0.1, n * 0.05);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  }
  wasteRefs.orig = { grass: wasteRefs.grass && wasteRefs.grass.color.clone(), leaf: wasteRefs.leaf && wasteRefs.leaf.color.clone(), mats: wasteRefs.mats.map(m => m.color.clone()) };
  if (wasteRefs.grass) wasteRefs.grass.color.set('#a08a5a');
  if (wasteRefs.leaf) wasteRefs.leaf.color.set('#4a3a2e');
  wasteRefs.mats.forEach(m => m.color.set('#b49a7a'));
  // rubble, burnt craters and broken walls everywhere
  const rubbleM = new THREE.MeshLambertMaterial({ color: '#5e5a54', flatShading: true }), burnt = new THREE.MeshBasicMaterial({ color: '#2a2420', transparent: true, opacity: 0.6, depthWrite: false });
  for (let i = 0; i < 70; i++) {
    const [x, z] = randLand(SURV.citySize + 20), y = heightAt(x, z);
    if (y < WATER_Y + 1) continue;
    if (i % 3 === 0) { const cr = new THREE.Mesh(new THREE.CircleGeometry(rand(4, 9), 14), burnt); cr.rotation.x = -Math.PI / 2; cr.position.set(x, y + 0.15, z); scene.add(cr); }
    else if (i % 3 === 1) { for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(0.6, 1.8)), rubbleM); r.position.set(x + rand(-3, 3), y + 0.4, z + rand(-3, 3)); scene.add(r); } }
    else { const w = new THREE.Mesh(new THREE.BoxGeometry(rand(4, 8), rand(2, 5), 0.6), rubbleM); w.position.set(x, y + 1.2, z); w.rotation.set(rand(-0.2, 0.2), rand(0, 3), rand(-0.3, 0.3)); scene.add(w); }
  }
  if (!seenDeep.has('waste')) { seenDeep.add('waste'); FACTS.push({ title: '🏜️ The Wasteland', text: 'After the fallout, the plants died and the land turned brown and dusty. But nature is tough! Real life: after a volcano blew up Mount St. Helens in 1980, everything was gray ash... and just a few years later, flowers, frogs and elk came back. Plants that grow first in a wrecked place are called <b>pioneer plants</b>.' }); factsKnown = FACTS.length; }
}
const wasteSky = new THREE.Color('#c9a77a');
// the old titans died in the fallout: only their bones are left
function fossilizeTitans() {
  const bone = new THREE.MeshLambertMaterial({ color: '#e6dcc4', flatShading: true });
  for (const t of titans) {
    if (t.hollow || t.tamed || t.isNew || t === riding) continue; // tamed titans survived in the bunkers with you
    t.fossil = true; t.dead = true; t.beam.visible = false;
    t.group.traverse(o => { if (o.isMesh && o !== t.mouth) o.material = bone; });
    t.mouth.visible = false;
    t.group.position.set(t.pos.x, heightAt(t.pos.x, t.pos.z) - 0.8, t.pos.z); t.group.rotation.set(0, t.yaw, Math.PI / 2);
  }
}
// NEW titans rise up out of the wasteland: bigger, dark, with glowing green radiation spots
function raiseNewTitans(quiet = false) {
  if (story.newTitans) return; story.newTitans = true;
  for (let i = 0; i <= NEW_TITANS.howMany; i++) {
    const friend = i === NEW_TITANS.howMany; // the last one is a FRIEND
    const t = makeTitan(); t.isNew = true;
    const seen = new Set();
    t.group.traverse(o => { if (o.isMesh && o.material && o.material.color && !seen.has(o.material) && o !== t.mouth && o.material !== t.beam.material) { seen.add(o.material); o.material.color.set(friend ? '#d8e4f0' : '#3a3440'); } });
    const glowC = friend ? '#39e6ff' : '#7dff4a', spotM = new THREE.MeshBasicMaterial({ color: glowC });
    for (let k = 0; k < 9; k++) { const sp = new THREE.Mesh(new THREE.SphereGeometry(rand(0.8, 1.4), 8, 6), spotM); const z = rand(-8, 8); sp.position.set(rand(-1.5, 1.5), 8 + 4 * Math.sqrt(Math.max(0, 1 - (z / 11) ** 2)) - 0.3, z); t.group.add(sp); }
    t.mouthMat.color.set(glowC); if (t.beam.material.color) t.beam.material.color.set(glowC);
    t.group.scale.setScalar(NEW_TITANS.size);
    spawnTitan(t); t.health = NEW_TITANS.health;
    if (i === 0) { const a = camYaw + Math.PI + 0.5; const x = jack.pos.x + Math.sin(a) * 70, z = jack.pos.z + Math.cos(a) * 70; t.pos.set(x, heightAt(x, z), z); t.yaw = Math.atan2(jack.pos.x - x, jack.pos.z - z); }
    t.riseT = quiet ? 0 : 5 + i * 0.4;
    if (friend) {
      t.isFriend = true; t.tamed = true; t.state = 'tamed'; t.tamedAt = clock.elapsedTime; t.health = NEW_TITANS.health * 2;
      const a = camYaw + Math.PI - 0.6, x = jack.pos.x + Math.sin(a) * 40, z = jack.pos.z + Math.cos(a) * 40; t.pos.set(x, heightAt(x, z), z);
      if (!quiet) setTimeout(() => hatchBabyKiris(), NEW_TITANS.babyKiriHatchAfter * 1000);
      if (!quiet) setTimeout(() => toast(`💙🦖 One of the new titans is DIFFERENT. It glows BLUE... and it's your FRIEND! <b>${NEW_TITANS.friendName}</b> will follow you and fight the other titans. You can ride it too!`, 9), 8000);
    }
    titans.push(t);
  }
  if (!quiet) {
    playRoar(1); roarShake = 4;
    toast('💀➡️🦖 The old titans died in the fallout... but the ground is SHAKING! <b>NEW TITANS</b> are rising out of the wasteland! They are bigger, tougher, and they glow with radiation! ☢️', 10);
    if (!seenDeep.has('newtitans')) { seenDeep.add('newtitans'); FACTS.push({ title: '🦖 The New Titans', text: 'After the fallout, the old titans died. Then NEW titans rose up: bigger, tougher, and glowing green with radiation. Real life: about 66 million years ago an asteroid hit Earth and the dinosaurs died out. After that, new animals took over the world: <b>mammals</b>! That’s how there came to be elephants, whales... and people.' }); factsKnown = FACTS.length; }
  }
}
function makeBabyKiri(x, z) {
  const t = makeTitan(); t.isNew = true; t.isBabyKiri = true;
  const seen = new Set();
  t.group.traverse(o => { if (o.isMesh && o.material && o.material.color && !seen.has(o.material) && o !== t.mouth && o.material !== t.beam.material) { seen.add(o.material); o.material.color.set('#e8f2fa'); } });
  const spotM = new THREE.MeshBasicMaterial({ color: '#39e6ff' });
  for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.SphereGeometry(rand(0.9, 1.5), 8, 6), spotM); const zz = rand(-7, 7); sp.position.set(rand(-1.5, 1.5), 8 + 4 * Math.sqrt(Math.max(0, 1 - (zz / 11) ** 2)) - 0.3, zz); t.group.add(sp); }
  t.mouthMat.color.set('#39e6ff'); if (t.beam.material.color) t.beam.material.color.set('#39e6ff');
  t.group.scale.setScalar(NEW_TITANS.babyKiriSize); t.radius *= NEW_TITANS.babyKiriSize;
  spawnTitan(t); t.health = Math.round(NEW_TITANS.health * 0.6);
  t.pos.set(x, heightAt(x, z), z); t.yaw = rand(0, Math.PI * 2);
  t.tamed = true; t.state = 'tamed'; t.tamedAt = clock.elapsedTime;
  titans.push(t); return t;
}
const kiriEggs = [];
function hatchBabyKiris(quiet = false) {
  if (story.babyKiris) return; story.babyKiris = true;
  const kiri = titans.find(t => t.isFriend && !t.dead);
  const cx = kiri ? kiri.pos.x : jack.pos.x + 30, cz = kiri ? kiri.pos.z : jack.pos.z + 30;
  const spots = [];
  for (let i = 0; i < NEW_TITANS.babyKiris; i++) { const a = (i / NEW_TITANS.babyKiris) * Math.PI * 2; spots.push([cx + Math.sin(a) * 22, cz + Math.cos(a) * 22]); }
  if (quiet) { spots.forEach(([x, z]) => makeBabyKiri(x, z)); return; }
  const eggM = new THREE.MeshLambertMaterial({ color: '#eaf6ff', emissive: '#1a6f88' });
  spots.forEach(([x, z]) => { const e = new THREE.Mesh(new THREE.SphereGeometry(2.2, 14, 10), eggM); e.scale.set(1, 1.35, 1); e.position.set(x, heightAt(x, z) + 2.8, z); scene.add(e); kiriEggs.push(e); });
  toast(`🥚💙 <b>${NEW_TITANS.friendName}</b> laid ${NEW_TITANS.babyKiris} glowing EGGS! Watch... they're wiggling!`, 6);
  setTimeout(() => {
    kiriEggs.forEach(e => { scene.remove(e); makeBabyKiri(e.position.x, e.position.z); }); kiriEggs.length = 0;
    playRoar(0.4);
    toast(`🐣🦖 CRACK! ${NEW_TITANS.babyKiris} <b>BABY ${NEW_TITANS.friendName}s</b> hatched! They follow you and zap bad titans with tiny blue lasers!`, 8);
    if (!seenDeep.has('babykiri')) { seenDeep.add('babykiri'); FACTS.push({ title: '🐣 Baby ' + NEW_TITANS.friendName + 's', text: 'Real dinosaurs laid eggs too! The biggest dinosaur eggs were about the size of a <b>football</b>. That sounds big, but the babies inside were tiny compared to their parents: a baby long-neck dinosaur could grow <b>10,000 times heavier</b> as it grew up!' }); factsKnown = FACTS.length; }
  }, 6000);
}
function updateKiriEggs(time) { kiriEggs.forEach((e, i) => { e.rotation.z = Math.sin(time * 12 + i) * 0.25; }); }
// ---------------------------------------------------------------- MARS REVENGE (the ending!)
const marsBody = spaceBodies.find(b => b.id === 'mars');
const marsState = { towers: [], coreHp: MARS.coreHealth, seen: false, chunks: [], boomT: -1 };
const marsGroup = new THREE.Group(); scene.add(marsGroup);
const marsY = (x, z) => spaceGroundY(marsBody, x, z);
let marsCore, marsShield, marsDome;
{
  const M = marsBody;
  // red rocks + craters
  const rockM = new THREE.MeshLambertMaterial({ color: '#7a2f1a', flatShading: true });
  for (let i = 0; i < 40; i++) { const a = rand(0, 6.3), r = rand(40, M.R - 12), x = M.x + Math.cos(a) * r, z = M.z + Math.sin(a) * r; const k = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(1.5, 5)), rockM); k.position.set(x, marsY(x, z), z); marsGroup.add(k); }
  const craterM = new THREE.MeshLambertMaterial({ color: '#8f3a20' });
  for (let i = 0; i < 12; i++) { const a = rand(0, 6.3), r = rand(50, M.R - 25), x = M.x + Math.cos(a) * r, z = M.z + Math.sin(a) * r; const c = new THREE.Mesh(new THREE.TorusGeometry(rand(4, 10), 1.2, 6, 16), craterM); c.rotation.x = Math.PI / 2; c.position.set(x, marsY(x, z), z); marsGroup.add(c); }
  // the TRIPOD HIVE: a dark dome with glowing red windows
  const top = marsY(M.x, M.z);
  marsDome = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#2a1416', flatShading: true }));
  marsDome.position.set(M.x, top - 1, M.z); marsGroup.add(marsDome);
  const winM = new THREE.MeshBasicMaterial({ color: '#ff3020' });
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const w = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 0.5), winM); w.position.set(M.x + Math.sin(a) * 22.5, top + 8, M.z + Math.cos(a) * 22.5); w.rotation.y = a; marsGroup.add(w); }
  // the MARS CORE: a giant red crystal that powers all the tripods
  marsCore = new THREE.Mesh(new THREE.OctahedronGeometry(9), new THREE.MeshBasicMaterial({ color: '#ff2a1a' }));
  marsCore.position.set(M.x, top + 42, M.z); marsGroup.add(marsCore);
  marsShield = new THREE.Mesh(new THREE.SphereGeometry(16, 20, 14), new THREE.MeshBasicMaterial({ color: '#ff6a5a', transparent: true, opacity: 0.25, depthWrite: false }));
  marsShield.position.copy(marsCore.position); marsGroup.add(marsShield);
  // shield towers: dark three-legged towers with a red eye, beaming power to the core
  const legM = new THREE.MeshLambertMaterial({ color: '#3a3a44', flatShading: true }), eyeM = new THREE.MeshBasicMaterial({ color: '#ff2a2a' });
  for (let i = 0; i < MARS.towers; i++) {
    const a = i / MARS.towers * Math.PI * 2 + 0.4, x = M.x + Math.sin(a) * 75, z = M.z + Math.cos(a) * 75, y = marsY(x, z);
    const g = new THREE.Group(); g.position.set(x, y, z);
    for (let l = 0; l < 3; l++) { const la = l / 3 * Math.PI * 2; const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 24, 6), legM); leg.position.set(Math.sin(la) * 4, 11, Math.cos(la) * 4); leg.rotation.set(Math.cos(la) * 0.18, 0, -Math.sin(la) * 0.18); g.add(leg); }
    const head = new THREE.Mesh(new THREE.SphereGeometry(5, 12, 8), legM); head.scale.y = 0.6; head.position.y = 24; g.add(head);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), eyeM); eye.position.set(0, 24, 4.4); g.add(eye);
    marsGroup.add(g);
    const from = new THREE.Vector3(x, y + 24, z), to = marsCore.position.clone(), len = from.distanceTo(to);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, len, 6), new THREE.MeshBasicMaterial({ color: '#ff4030', transparent: true, opacity: 0.7 }));
    beam.position.copy(from).add(to).multiplyScalar(0.5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); marsGroup.add(beam);
    marsState.towers.push({ g, head, eye, beam, hp: MARS.towerHealth, dead: false, cool: rand(1, 3), x, z, y, deadT: 0 });
  }
}
function killTower(t, quiet = false) {
  if (t.dead) return; t.dead = true; t.beam.visible = false; t.eye.material = new THREE.MeshBasicMaterial({ color: '#222' });
  const left = marsState.towers.filter(x => !x.dead).length;
  if (quiet) { t.g.rotation.z = 1.3; return; }
  jack.samples += 2; playRoar(0.3);
  toast(left ? `💥 Shield tower DOWN! ${left} left.` : '💥 ALL shield towers are down! The Mars Core shield is OFF. Blast the <b>MARS CORE</b>! 🔴', 6);
  if (!left) marsShield.visible = false;
}
function damageCore(n) {
  if (story.marsDone || marsState.boomT >= 0) return;
  marsState.coreHp -= n; marsCore.scale.setScalar(1.25);
  if (marsState.coreHp <= 0) startMarsBoom();
}
function hitMars(b) {
  if (story.marsDone) return false;
  const p = b.mesh.position;
  if (Math.hypot(p.x - marsBody.x, p.z - marsBody.z) > marsBody.R + 40) return false;
  for (const t of marsState.towers) if (!t.dead && Math.hypot(p.x - t.x, p.z - t.z) < 6 && p.y < t.y + 29 && p.y > t.y) { t.hp -= b.dmg; t.head.scale.setScalar(1.15); if (t.hp <= 0) killTower(t); return true; }
  if (p.distanceTo(marsCore.position) < 16) { if (marsShield.visible) { toast('🛡️ The core has a SHIELD! Destroy the 4 shield towers first.', 2.5); return true; } damageCore(b.dmg); return true; }
  return false;
}
function startMarsBoom() {
  marsState.boomT = 0;
  cine = { kind: 'mars', t: 0 }; setCine(true, '⚠️ MARS CORE OVERLOAD! ⚠️');
  jack.pos.set(4, SPACE_Y + 2, 14); jack.vel.set(0, 0, 0); // Jack jets back to the space station
  playRoar(1); roarShake = 3;
}
const marsFlash = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0, fog: false, depthWrite: false }));
marsFlash.visible = false; scene.add(marsFlash);
function makeMarsChunks(fly) {
  const M = marsBody, mats = ['#b5502c', '#8f3a20', '#d0683a', '#5a2414'].map(c => new THREE.MeshLambertMaterial({ color: c, flatShading: true }));
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(4, 18)), mats[i % 4]);
    const dir = new THREE.Vector3(rand(-1, 1), rand(-0.5, 0.6), rand(-1, 1)).normalize();
    m.position.set(M.x, M.cy + M.R * M.k * 0.3, M.z).addScaledVector(dir, fly ? rand(10, 60) : rand(170, 330));
    m.position.y = Math.min(m.position.y, SPACE_Y + 120); if (!fly) m.position.y = SPACE_Y + rand(-90, 60);
    scene.add(m); marsState.chunks.push({ m, vel: dir.multiplyScalar(fly ? rand(60, 140) : 0), spin: new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)) });
  }
}
function destroyMars(quiet = false) {
  story.marsDone = true;
  marsBody.mesh.visible = false; marsGroup.visible = false;
  const i = spaceBodies.indexOf(marsBody); if (i >= 0) spaceBodies.splice(i, 1);
  for (const t of tripods) if (!t.dead) { t.dead = true; t.deadT = 0; if (t.captive) { t.captive.state = 'hiding'; t.captive.g.visible = true; t.captive.pos.set(t.pos.x + 3, 0, t.pos.z); t.captive = null; t.cage.visible = false; } }
  makeMarsChunks(!quiet);
}
function updateMars(dt, time) {
  // chunks of old Mars drift and tumble
  for (const c of marsState.chunks) { c.m.position.addScaledVector(c.vel, dt); c.vel.multiplyScalar(1 - dt * 0.35); c.m.rotation.x += c.spin.x * dt * 0.4; c.m.rotation.y += c.spin.y * dt * 0.4; }
  if (marsState.boomT >= 0) {
    const T = (marsState.boomT += dt); if (cine && cine.kind === 'mars') cine.t = T;
    const M = marsBody;
    if (T < 4) { M.mesh.scale.set(1 + Math.sin(T * 30) * 0.02 * T, M.k * (1 + Math.sin(T * 27) * 0.02 * T), 1 + Math.sin(T * 33) * 0.02 * T); marsCore.scale.setScalar(1 + T * 0.6); if (Math.random() < dt * 6) roarShake = 0.4; }
    if (T >= 4 && !story.marsDone) { destroyMars(); playRoar(1); roarShake = 3; marsFlash.visible = true; marsFlash.position.set(M.x, SPACE_Y, M.z); setCine(true, '💥 BOOOOM! 💥'); }
    if (marsFlash.visible) { const k = T - 4; marsFlash.scale.setScalar(20 + k * 140); marsFlash.material.opacity = Math.max(0, 1 - k / 2.5); if (k > 2.5) marsFlash.visible = false; }
    if (T > 7.5 && !marsState.c1) { marsState.c1 = true; setCine(true, 'Down on Earth, every tripod falls over... their power is GONE. 🔴➡️⚫'); }
    if (T > 12 && !marsState.c2) { marsState.c2 = true; setCine(true, '🌍 HUMANITY GOT ITS REVENGE! The tripods will never come back. 🎉'); }
    if (T > 17) {
      marsState.boomT = -1; cine = null; setCine(false);
      toast('🏆 <b>YOU WON!</b> Mars is gone, and the tripods are gone forever. The survivors are FREE! You can keep exploring as long as you want. 🎉', 12);
      if (!seenDeep.has('marsboom')) { seenDeep.add('marsboom'); FACTS.push({ title: '🔴 The End of Mars', text: 'In our game, Jack blew up Mars! In real life, nothing could blow up a whole planet: Mars is about <b>4,200 miles</b> across, a little over half as wide as Earth. Real space rocks do crash into planets though. That is how Mars got thousands of <b>craters</b>.' }); factsKnown = FACTS.length; }
    }
    return;
  }
  if (story.marsDone) return;
  marsCore.rotation.y += dt; marsCore.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 5));
  marsShield.scale.setScalar(1 + Math.sin(time * 3) * 0.04);
  for (const t of marsState.towers) { t.head.scale.lerp(new THREE.Vector3(1, 0.6, 1), Math.min(1, dt * 5)); if (t.dead) t.g.rotation.z = Math.min(1.3, t.g.rotation.z + dt); }
  if (!jack.inSpace || jack.dead) return;
  const d = Math.hypot(jack.pos.x - marsBody.x, jack.pos.z - marsBody.z);
  if (!marsState.seen && d < marsBody.R + 60) { marsState.seen = true; toast('🔴 <b>MARS!</b> This is where the tripods came from. Blast the 4 <b>shield towers</b>, then blow up the <b>MARS CORE</b> to get REVENGE! 💥', 9); }
  for (const t of marsState.towers) {
    if (t.dead) continue;
    t.cool -= dt;
    const dj = Math.hypot(jack.pos.x - t.x, jack.pos.z - t.z);
    if (dj < 110 && t.cool <= 0) { t.cool = 1.8; const from = new THREE.Vector3(t.x, t.y + 24, t.z); enemyShot(from, tmp.set(jack.pos.x, jack.pos.y + 1.5, jack.pos.z).clone(), 60, '#ff2a2a', 0.7, MARS.laserDamage); shots[shots.length - 1].space = true; }
  }
}
// ---------------------------------------------------------------- THE CITADEL + FACTORY TITANS (Patrick, Dec 13)
// After the fallout, the Last City is gone. Survivors + what's left of the US military build THE CITADEL.
// Hollow Earth is collapsing. EVIL factory titans march in, making more titans. Jack climbs INSIDE and blows up the monster in there.
const citadel = { g: new THREE.Group(), towers: [], helis: [], built: false };
scene.add(citadel.g); citadel.g.visible = false;
const factories = [];
let insideFactory = null;
const CIT_R = CITY_R + 14;
{
  const G = citadel.g, wallM = new THREE.MeshLambertMaterial({ color: '#6b6f73', flatShading: true }), darkM = new THREE.MeshLambertMaterial({ color: '#3d4145', flatShading: true });
  const camo = new THREE.MeshLambertMaterial({ color: '#4b5320', flatShading: true }), camo2 = new THREE.MeshLambertMaterial({ color: '#3b4218', flatShading: true });
  // thick armored walls in an octagon
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, len = 2 * CIT_R * Math.tan(Math.PI / 8) + 2;
    const w = new THREE.Mesh(new THREE.BoxGeometry(len, 22, 4), wallM); const x = Math.sin(a) * CIT_R, z = Math.cos(a) * CIT_R;
    w.position.set(x, heightAt(x, z) + 9, z); w.rotation.y = a; G.add(w);
    const top = new THREE.Mesh(new THREE.BoxGeometry(len, 1.5, 5.5), darkM); top.position.set(x, heightAt(x, z) + 20.5, z); top.rotation.y = a; G.add(top);
    // guard tower at each corner, with a gun on top
    const ca = a + Math.PI / 8, cr = CIT_R / Math.cos(Math.PI / 8), tx = Math.sin(ca) * cr, tz = Math.cos(ca) * cr, ty = heightAt(tx, tz);
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 30, 8), darkM); tw.position.set(tx, ty + 14, tz); G.add(tw);
    const gun = new THREE.Group(); const gb = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 3), camo); const gbar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 5, 6), darkM); gbar.rotation.x = Math.PI / 2; gbar.position.z = 3; gun.add(gb, gbar);
    gun.position.set(tx, ty + 30.5, tz); G.add(gun);
    const alarmL = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff1a1a' })); alarmL.position.set(tx, ty + 33.5, tz); alarmL.visible = false; G.add(alarmL);
    citadel.towers.push({ gun, alarmL, pos: new THREE.Vector3(tx, ty + 30.5, tz), cool: rand(0, 1) });
  }
  // sign
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#4b5320'; c.fillRect(0, 0, 512, 128); c.strokeStyle = '#e8e2c0'; c.lineWidth = 10; c.strokeRect(5, 5, 502, 118);
  c.fillStyle = '#fff'; c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('THE CITADEL', 256, 68);
  const sm = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(20, 5, 0.5), [darkM, darkM, darkM, darkM, sm, sm]); sign.position.set(0, heightAt(0, CIT_R) + 27, CIT_R + 2.4); G.add(sign);
  // tanks
  for (let i = 0; i < CITADEL.tanks; i++) {
    const a = 2.2 + i * 0.9, r = CIT_R - 12, x = Math.sin(a) * r, z = Math.cos(a) * r, tk = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(5, 1.8, 8), camo); hull.position.y = 1.4;
    const tr1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 8.4), darkM); tr1.position.set(-2.8, 0.8, 0); const tr2 = tr1.clone(); tr2.position.x = 2.8;
    const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.1, 1.4, 10), camo2); tur.position.y = 3;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 6, 6), darkM); bar.rotation.x = Math.PI / 2; bar.position.set(0, 3, 3.5);
    tk.add(hull, tr1, tr2, tur, bar); tk.position.set(x, heightAt(x, z), z); tk.rotation.y = a; G.add(tk);
  }
  // helicopters
  for (let i = 0; i < CITADEL.helicopters; i++) {
    const h = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(2, 10, 8), camo); body.scale.set(1, 0.9, 1.6);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 6, 6), camo); tail.rotation.x = Math.PI / 2; tail.position.z = -5;
    const rotor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.15, 0.6), darkM); rotor.position.y = 2;
    const rotor2 = rotor.clone(); rotor2.rotation.y = Math.PI / 2; const rg = new THREE.Group(); rg.add(rotor, rotor2);
    h.add(body, tail, rg); G.add(h); citadel.helis.push({ g: h, rotor: rg, a: i * Math.PI });
  }
}
// fighter jets (they wait on the runway until the alarm)
citadel.jets = [];
{
  const jetM = new THREE.MeshLambertMaterial({ color: '#8a9098', flatShading: true }), glassM = new THREE.MeshBasicMaterial({ color: '#223344' }), fireM = new THREE.MeshBasicMaterial({ color: '#ffb040' });
  for (let i = 0; i < CITADEL.jets; i++) {
    const j = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(1.1, 11, 8), jetM); body.rotation.x = Math.PI / 2; j.add(body);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(9, 0.25, 3.5), jetM); wing.position.z = -1; j.add(wing);
    const tailW = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.4, 2), jetM); tailW.position.set(0, 1.2, -4.5); j.add(tailW);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), glassM); glass.scale.z = 2; glass.position.set(0, 0.6, 2); j.add(glass);
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.5, 8), fireM); fire.rotation.x = -Math.PI / 2; fire.position.z = -6.5; j.add(fire);
    const px = -14 + i * 28, pz = -CIT_R + 20; j.position.set(px, heightAt(px, pz) + 1.2, pz); citadel.g.add(j);
    citadel.jets.push({ g: j, fire, park: j.position.clone(), t: i * 3, dropped: false });
  }
}
const booms = [], tracers = [];
function boom(pos, size = 6) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffa030', transparent: true, opacity: 0.9, depthWrite: false })); m.position.copy(pos); scene.add(m); booms.push({ m, t: 0, size }); }
function tracer(from, to, color, onHit) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 5), new THREE.MeshBasicMaterial({ color })); m.position.copy(from); scene.add(m); tracers.push({ m, to: to.clone(), speed: 110, onHit }); }
function updateBooms(dt) {
  for (let i = booms.length - 1; i >= 0; i--) { const b = booms[i]; b.t += dt; b.m.scale.setScalar(1 + b.t * b.size * 3); b.m.material.opacity = Math.max(0, 0.9 - b.t * 1.8); if (b.t > 0.5) { scene.remove(b.m); booms.splice(i, 1); } }
  for (let i = tracers.length - 1; i >= 0; i--) { const t = tracers[i], d = t.to.clone().sub(t.m.position), L = d.length(), step = t.speed * dt;
    if (L <= step) { scene.remove(t.m); tracers.splice(i, 1); if (t.onHit) t.onHit(t.to); } else t.m.position.addScaledVector(d.divideScalar(L), step); }
}
function playSiren() {
  const ac = getAudio(); if (!ac) return; const t = ac.currentTime;
  const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square';
  o.frequency.setValueAtTime(550, t); o.frequency.linearRampToValueAtTime(950, t + 0.6); o.frequency.linearRampToValueAtTime(550, t + 1.2);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + 0.05); g.gain.setValueAtTime(0.07, t + 1.1); g.gain.linearRampToValueAtTime(0.0001, t + 1.2);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 1.25);
}
// the room INSIDE a factory titan: gears, conveyor belts... and the three-legged monster it swallowed
let monster = null;
{
  const g = new THREE.Group(); g.position.set(INSIDE.x, 0, INSIDE.z); scene.add(g);
  const wallM = new THREE.MeshLambertMaterial({ color: '#4a2a26', side: THREE.BackSide, flatShading: true });
  const room = new THREE.Mesh(new THREE.CylinderGeometry(INSIDE.R, INSIDE.R, 34, 24, 1, false), wallM); room.position.y = 2 + 17; g.add(room);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(INSIDE.R, 24), new THREE.MeshLambertMaterial({ color: '#2e2b2a' })); floor.rotation.x = -Math.PI / 2; floor.position.y = 2.02; g.add(floor);
  const ribM = new THREE.MeshLambertMaterial({ color: '#7a4a3e', flatShading: true });
  for (let i = 0; i < 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(INSIDE.R - 1, 1.2, 6, 30), ribM); rib.position.y = 5 + i * 5.5; rib.rotation.x = Math.PI / 2; g.add(rib); }
  const beltM = new THREE.MeshLambertMaterial({ color: '#222' }), boxM = new THREE.MeshLambertMaterial({ color: '#8a8f96' });
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5, belt = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 26), beltM); belt.position.set(Math.sin(a) * 28, 3, Math.cos(a) * 28); belt.rotation.y = a + Math.PI / 2; g.add(belt);
    for (let k = 0; k < 3; k++) { const egg = new THREE.Mesh(new THREE.SphereGeometry(1.3, 8, 6), new THREE.MeshBasicMaterial({ color: '#7dff4a' })); egg.position.set(Math.sin(a) * 28 + Math.cos(a) * (k - 1) * 7, 4.6, Math.cos(a) * 28 - Math.sin(a) * (k - 1) * 7); g.add(egg); } }
  for (let i = 0; i < 4; i++) { const gear = new THREE.Mesh(new THREE.TorusGeometry(3, 0.8, 6, 10), boxM); gear.position.set(Math.sin(i * 1.57 + 0.8) * 36, 14 + i * 3, Math.cos(i * 1.57 + 0.8) * 36); gear.lookAt(INSIDE.x, gear.position.y, INSIDE.z); g.add(gear); }
  const lamp = new THREE.PointLight('#ffb07a', 2.2, 120, 0); lamp.position.set(0, 28, 0); g.add(lamp);
  // the swallowed monster: three legs, tangled in cables
  const mg = new THREE.Group(), mm = new THREE.MeshLambertMaterial({ color: '#5a2f28', flatShading: true }), md = new THREE.MeshLambertMaterial({ color: '#2a1512', flatShading: true });
  const head = new THREE.Mesh(new THREE.SphereGeometry(5, 14, 10), mm); head.scale.y = 0.65; head.position.y = 20; mg.add(head);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); eye.position.set(0, 19.6, 4.7); mg.add(eye);
  for (let l = 0; l < 3; l++) { const la = l / 3 * Math.PI * 2, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 21, 6), md); leg.position.set(Math.sin(la) * 4.5, 10, Math.cos(la) * 4.5); leg.rotation.set(Math.cos(la) * 0.22, 0, -Math.sin(la) * 0.22); mg.add(leg); }
  const cableM = new THREE.MeshLambertMaterial({ color: '#7dff4a', emissive: '#1d5a0f' });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, from = new THREE.Vector3(0, 20, 0), to = new THREE.Vector3(Math.sin(a) * (INSIDE.R - 2), 30, Math.cos(a) * (INSIDE.R - 2)), len = from.distanceTo(to);
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, len, 6), cableM); cb.position.copy(from).add(to).multiplyScalar(0.5); cb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); mg.add(cb); }
  mg.position.y = 2; g.add(mg);
  // ELITE soldiers: black armor, red visors. They come inside with Jack.
  const elites = [], eArm = new THREE.MeshLambertMaterial({ color: '#1c1c22', flatShading: true }), eVis = new THREE.MeshBasicMaterial({ color: '#ff3030' }), eGun = new THREE.MeshLambertMaterial({ color: '#555' });
  for (let i = 0; i < CITADEL.elites; i++) {
    const e = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.7), eArm); torso.position.y = 1.9;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), eArm); head.position.y = 3;
    const vis = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 0.1), eVis); vis.position.set(0, 3.05, 0.4);
    const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.2, 0.45), eArm); l1.position.set(-0.28, 0.6, 0); const l2 = l1.clone(); l2.position.x = 0.28;
    const gun = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 1.3), eGun); gun.position.set(0.45, 2, 0.7);
    e.add(torso, head, vis, l1, l2, gun); e.scale.setScalar(1.3); g.add(e);
    elites.push({ g: e, a: Math.PI * 0.5 + (i - 1) * 0.5, cool: rand(0.3, 1) });
  }
  monster = { room: g, g: mg, head, eye, hp: CITADEL.monsterHealth, cool: 2, elites };
  g.visible = false;
}
function makeFactoryTitan(x, z) {
  const t = makeTitan(); // reuse the titan body, then turn it into a walking factory
  const idx = titans.indexOf(t); if (idx >= 0) titans.splice(idx, 1);
  const metalM = new THREE.MeshLambertMaterial({ color: '#4a4f57', flatShading: true }), rustM = new THREE.MeshLambertMaterial({ color: '#6a3a2a', flatShading: true });
  const seen = new Set(); t.group.traverse(o => { if (o.isMesh && o.material && o.material.color && !seen.has(o.material) && o !== t.mouth && o.material !== t.beam.material) { seen.add(o.material); o.material.color.set('#3c3a40'); } });
  const stacks = [];
  for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 7, 8), i === 1 ? rustM : metalM); st.position.set((i - 1) * 2.2, 14.5, -2 + i * 2.5); t.group.add(st); stacks.push(st); }
  for (let i = 0; i < 4; i++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.6, 3.5), metalM); pl.position.set(0, 12.2, -6 + i * 4); pl.rotation.x = 0.1; t.group.add(pl); }
  const door = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3, 0.4), new THREE.MeshBasicMaterial({ color: '#ff8a2a' })); door.position.set(0, 4.3, 0); door.rotation.x = Math.PI / 2; t.group.add(door);
  t.mouthMat.color.set('#ff8a2a');
  t.group.scale.setScalar(CITADEL.factorySize / GRASS_TITAN.size);
  t.pos.set(x, heightAt(x, z), z);
  const smoke = [];
  for (let i = 0; i < 12; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(1.6, 6, 5), new THREE.MeshBasicMaterial({ color: '#555', transparent: true, opacity: 0.5, depthWrite: false })); scene.add(p); smoke.push({ m: p, t: i / 12 * 3 }); }
  return { t, stacks, smoke, door, dead: false, deadT: 0, makeT: CITADEL.makeTitanEvery * 0.6, hp: 1 };
}
function startCitadel(quiet = false, left = -1) {
  if (story.citadel) return; story.citadel = true;
  // the Last City is gone. The Citadel stands in its place.
  cityState.destroyed = true; cityState.hp = 0; if (typeof growCity === 'function') growCity();
  citadel.g.visible = true;
  // Hollow Earth is collapsing: its titans die
  for (const t of titans) if (t.hollow && !t.dead) { t.dead = true; t.deadT = 0; t.gone = true; t.beam.visible = false; }
  const n = left >= 0 ? left : CITADEL.factoryTitans;
  for (let i = 0; i < CITADEL.factoryTitans; i++) {
    const a = 0.6 + i * 2.6, f = makeFactoryTitan(Math.sin(a) * 520, Math.cos(a) * 520); f.t.yaw = Math.atan2(-f.t.pos.x, -f.t.pos.z); factories.push(f);
    if (i >= n) { f.dead = true; f.t.group.visible = false; f.smoke.forEach(s => s.m.visible = false); }
  }
  if (quiet) return;
  roarShake = 3; playRoar(0.8);
  toast('📢 <b>CALLING TITANS</b> update! 🏚️ After the fallout, the Last City is gone. The survivors and what is left of the US MILITARY built <b>THE CITADEL</b>: thick walls, guard towers, tanks and helicopters. 🪖', 10);
  setTimeout(() => { roarShake = 3; toast('🌀 The ground is shaking... <b>HOLLOW EARTH IS COLLAPSING!</b> The titans down there are dying.', 8); }, 9000);
  setTimeout(() => { playRoar(1); roarShake = 4; toast(`🏭 ${CITADEL.factoryTitans} EVIL <b>FACTORY TITANS</b> are coming! They make MORE titans. Their guns are too strong to fight from outside... get under one and press E to climb INSIDE.`, 12); }, 18000);
  if (!seenDeep.has('citadel')) { seenDeep.add('citadel'); FACTS.push({ title: '🏰 Citadels', text: 'A <b>citadel</b> is the strongest part of a city, built on high ground with thick walls, so people can hide there when everything else falls. Real ones were built in stone thousands of years ago. The word comes from an old word for <b>city</b>.' }); factsKnown = FACTS.length; }
}
function nearFactoryDoor() {
  if (!story.citadel || insideFactory || jack.inSpace || jack.inSea || piloting) return null;
  return factories.find(f => !f.dead && Math.hypot(jack.pos.x - f.t.pos.x, jack.pos.z - f.t.pos.z) < 12) || null;
}
function enterFactory(f) {
  if (riding) dismount();
  insideFactory = f; f.back = new THREE.Vector3(f.t.pos.x + 18, 0, f.t.pos.z + 18);
  monster.room.visible = true; monster.hp = CITADEL.monsterHealth; monster.cool = 2.5; monster.g.visible = true;
  jack.pos.set(INSIDE.x, 3, INSIDE.z + INSIDE.R - 18); jack.vel.set(0, 0, 0); camYaw = 0;
  monster.elites.forEach((e, i) => { e.a = Math.PI * 0.5 + (i - 1) * 0.5; });
  toast('🏭 You climbed INSIDE the factory titan! The ELITE soldiers came in with you! Conveyor belts of glowing titan eggs... and in the middle, a <b>THREE-LEGGED MONSTER</b> it ate. It powers the whole factory. BLOW IT UP! 💥', 9);
  if (!seenDeep.has('insidefactory')) { seenDeep.add('insidefactory'); FACTS.push({ title: '🏭 Inside the Factory Titan', text: 'A factory turns <b>raw materials</b> into finished things on an <b>assembly line</b>, where each step happens in order. Henry Ford used a moving assembly line in 1913 and cut the time to build a car from 12 hours to about 1.5 hours.' }); factsKnown = FACTS.length; }
}
function hitMonster(b) {
  if (!insideFactory) return false;
  const hp = new THREE.Vector3(INSIDE.x, 2 + 20, INSIDE.z);
  if (b.mesh.position.distanceTo(hp) < 7 || (Math.hypot(b.mesh.position.x - INSIDE.x, b.mesh.position.z - INSIDE.z) < 5 && b.mesh.position.y < 24)) {
    monster.hp -= b.dmg; monster.head.scale.set(1.15, 0.75, 1.15);
    if (monster.hp <= 0) blowUpFactory();
    return true;
  }
  return false;
}
function blowUpFactory() {
  const f = insideFactory; insideFactory = null;
  monster.room.visible = false;
  jack.pos.set(f.back.x, heightAt(f.back.x, f.back.z) + 2, f.back.z); jack.vel.set(0, 0, 0);
  f.dead = true; f.deadT = 0; jack.samples += 5; roarShake = 3; playRoar(1);
  const left = factories.filter(x => !x.dead).length;
  toast(left ? `💥 KABOOM! You blew up the monster and the factory titan EXPLODED! +5 samples. ${left} factory titan left.` : '💥 KABOOM! The LAST factory titan is destroyed! <b>THE CITADEL IS SAFE!</b> 🏰🎉 +5 samples', 9);
}
function updateCitadel(dt, time) {
  if (!story.citadel) { if (story.newTitans && !story.citadelT) story.citadelT = CITADEL.startsAfter; if (story.citadelT > 0) { story.citadelT -= dt; if (story.citadelT <= 0) startCitadel(); } return; }
  // helicopters circle the Citadel
  for (const h of citadel.helis) { h.a += dt * 0.25; h.rotor.rotation.y += dt * 25; if (citadel.alarm) continue; h.g.position.set(Math.cos(h.a) * (CIT_R + 30), 55 + Math.sin(time + h.a) * 3, Math.sin(h.a) * (CIT_R + 30)); h.g.rotation.y = -h.a; h.rotor.rotation.y += dt * 25; }
  updateBooms(dt);
  // ALARM: a factory titan is close
  const near = factories.find(f => !f.dead && Math.hypot(f.t.pos.x, f.t.pos.z) < CITADEL.alarmDistance);
  if (near && !citadel.alarm && !cine) { citadel.alarm = true; citadel.sirenT = 0; toast('🚨 ALARM! 🚨 A factory titan is close to the Citadel! Jets and helicopters are taking off. The ELITES are ready to go in with you!', 8); }
  if (!near && citadel.alarm) { citadel.alarm = false; citadel.towers.forEach(tw => tw.alarmL.visible = false); }
  if (citadel.alarm) {
    citadel.sirenT -= dt; if (citadel.sirenT <= 0 && !insideFactory) { citadel.sirenT = 1.4; playSiren(); }
    const on = Math.sin(time * 10) > 0; citadel.towers.forEach(tw => tw.alarmL.visible = on);
  }
  for (const j of citadel.jets) {
    if (!citadel.alarm) { j.g.position.copy(j.park); j.g.rotation.set(0, 0, 0); j.fire.visible = false; continue; }
    const T = near.t.pos; j.t += dt; j.fire.visible = true;
    const run = 6, k = (j.t % run) / run, dir = Math.floor(j.t / run) % 2 ? 1 : -1, side = (citadel.jets.indexOf(j) - 0.5) * 30;
    const x = T.x + dir * (k - 0.5) * 500 + side, z = T.z + side * 0.5, y = T.y + 70 + Math.sin(k * Math.PI) * 10;
    j.g.position.set(x, y, z); j.g.rotation.set(0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, Math.sin(k * 6.28) * 0.3);
    if (k > 0.45 && k < 0.55 && !j.dropped) { j.dropped = true; const tgt = new THREE.Vector3(T.x + rand(-8, 8), T.y + 15, T.z + rand(-8, 8)); tracer(j.g.position.clone(), tgt, '#ffdd55', p => { boom(p, 8); roarShake = Math.max(roarShake, 0.3); }); }
    if (k < 0.1) j.dropped = false;
  }
  for (const h of citadel.helis) {
    if (!citadel.alarm) continue;
    const T = near.t.pos; h.g.position.set(T.x + Math.cos(h.a) * 60, T.y + 40, T.z + Math.sin(h.a) * 60); h.g.lookAt(T.x, T.y + 20, T.z);
    h.cool = (h.cool || 0) - dt; if (h.cool <= 0) { h.cool = 0.5; tracer(h.g.position.clone(), new THREE.Vector3(T.x + rand(-6, 6), T.y + rand(8, 20), T.z + rand(-6, 6)), '#ffef9a', p => boom(p, 3)); }
  }
  // guard towers shoot at wild titans
  for (const tw of citadel.towers) {
    tw.cool -= dt; if (tw.cool > 0) continue;
    let best = null, bd = CITADEL.towerRange;
    for (const t of titans) if (!t.dead && !t.tamed && !t.fossil && !(t.riseT > 0)) { const d = Math.hypot(t.pos.x - tw.pos.x, t.pos.z - tw.pos.z); if (d < bd) { bd = d; best = t; } }
    if (!best) continue;
    tw.cool = 0.8; const aim = new THREE.Vector3(best.pos.x, best.pos.y + 8, best.pos.z);
    tw.gun.lookAt(aim);
    const b = new THREE.Mesh(boltGeo, boltMat); b.position.copy(tw.pos); scene.add(b);
    bolts.push({ mesh: b, vel: aim.sub(tw.pos).normalize().multiplyScalar(120), life: 1.6, dmg: CITADEL.towerDamage });
  }
  // factory titans march toward the Citadel, puffing smoke and making new titans
  for (const f of factories) {
    const T = f.t;
    for (const s of f.smoke) { if (f.dead && f.deadT > 2) { s.m.visible = false; continue; } s.t += dt; if (s.t > 3) s.t -= 3; const st = f.stacks[Math.floor(s.t * 7) % 3]; st.getWorldPosition(s.m.position); s.m.position.y += 4 + s.t * 8; s.m.position.x += s.t * 3; s.m.scale.setScalar(1 + s.t); s.m.material.opacity = 0.5 * (1 - s.t / 3); }
    if (f.dead) {
      f.deadT += dt;
      T.group.rotation.set(0, T.yaw, Math.min(Math.PI / 2, f.deadT));
      T.group.position.y = T.pos.y - Math.max(0, f.deadT - 2) * 4;
      if (f.deadT > 12) T.group.visible = false;
      continue;
    }
    const d = Math.hypot(T.pos.x, T.pos.z), stopAt = CIT_R + 90;
    if (d > stopAt) { T.yaw = Math.atan2(-T.pos.x, -T.pos.z); const sp = citadel.alarm ? 1.5 : 4; T.pos.x += Math.sin(T.yaw) * sp * dt; T.pos.z += Math.cos(T.yaw) * sp * dt; T.walkT += dt * 2; }
    T.pos.y = heightAt(T.pos.x, T.pos.z);
    T.group.position.set(T.pos.x, T.pos.y + Math.abs(Math.sin(T.walkT)) * 0.8, T.pos.z); T.group.rotation.set(0, T.yaw, 0);
    T.legs.forEach((l, i) => { l.rotation.x = Math.sin(T.walkT + i * Math.PI) * 0.35; });
    f.door.material.color.setHSL(0.07, 1, 0.45 + Math.sin(time * 4) * 0.15);
    // make a new titan
    f.makeT -= dt;
    if (citadel.alarm && f === near) f.makeT -= dt * 1.5; // under attack, it CALLS for help: titans come faster
    if (f.makeT <= 0 && !cine) {
      f.makeT = CITADEL.makeTitanEvery;
      if (citadel.alarm && f === near) { playRoar(0.6); toast('📢🦖 The factory titan ROARS and CALLS more titans to protect it and attack the Citadel!', 4); }
      if (titans.filter(t => t.fromFactory && !t.dead).length < 10) {
        const nt = makeTitan(); nt.fromFactory = true; nt.isNew = true;
        const sn = new Set(); nt.group.traverse(o => { if (o.isMesh && o.material && o.material.color && !sn.has(o.material) && o !== nt.mouth && o.material !== nt.beam.material) { sn.add(o.material); o.material.color.set('#3a3440'); } });
        const bx = T.pos.x - Math.sin(T.yaw) * 30, bz = T.pos.z - Math.cos(T.yaw) * 30; nt.pos.set(bx, heightAt(bx, bz), bz); nt.yaw = T.yaw; nt.riseT = 0; nt.gone = true; nt.state = 'wander'; titans.push(nt); nt.target.set(rand(-20, 20), 0, rand(-20, 20)); nt.stateT = 0;
        if (Math.hypot(jack.pos.x - T.pos.x, jack.pos.z - T.pos.z) < 300) toast('🏭➡️🦖 A factory titan just made a NEW titan!', 3);
      }
    }
  }
  // inside the factory titan: the monster fights back
  if (insideFactory) {
    monster.head.scale.lerp(new THREE.Vector3(1, 0.65, 1), Math.min(1, dt * 5));
    monster.g.rotation.y = Math.atan2(jack.pos.x - INSIDE.x, jack.pos.z - INSIDE.z);
    monster.cool -= dt;
    if (monster.cool <= 0 && !jack.dead) { monster.cool = 1.3; const eyeP = new THREE.Vector3(INSIDE.x, 21.6, INSIDE.z); enemyShot(eyeP, new THREE.Vector3(jack.pos.x, jack.pos.y + 1.5, jack.pos.z), 55, '#ff2a2a', 0.6, CITADEL.monsterLaser); }
    for (const e of monster.elites) {
      e.a += dt * 0.25; const r = 22; e.g.position.set(Math.cos(e.a) * r, 2, Math.sin(e.a) * r); e.g.rotation.y = Math.atan2(-e.g.position.x, -e.g.position.z);
      e.cool -= dt; if (e.cool <= 0 && insideFactory) { e.cool = 0.7; const from = new THREE.Vector3(INSIDE.x + e.g.position.x, 4.5, INSIDE.z + e.g.position.z); tracer(from, new THREE.Vector3(INSIDE.x + rand(-2, 2), 21, INSIDE.z + rand(-2, 2)), '#ff5050', p => { if (!insideFactory) return; boom(p, 1.5); monster.hp -= CITADEL.eliteDamage; monster.head.scale.set(1.1, 0.72, 1.1); if (monster.hp <= 0) blowUpFactory(); }); }
    }
    if (jack.dead) { insideFactory = null; monster.room.visible = false; }
  }
}
// ---------------------------------------------------------------- STARZILLA (crossover from Patrick's KBS game, Dec 13)
const star = { g: new THREE.Group(), pos: new THREE.Vector3(), yaw: 0, k: STAR.size, friend: false, walkT: 0, breathT: 0, cool: 3, target: null, plates: [], legs: [] };
{
  const g = new THREE.Group(); star.body = g; star.g.add(g);
  const skin = new THREE.MeshLambertMaterial({ color: '#1a2550', flatShading: true }), belly = new THREE.MeshLambertMaterial({ color: '#2c3a70', flatShading: true });
  const plateM = new THREE.MeshLambertMaterial({ color: STAR.plateColor, emissive: STAR.plateColor, emissiveIntensity: 0.25, flatShading: true }); star.plateM = plateM;
  const speckM = new THREE.MeshBasicMaterial({ color: '#ffffff' }), eyeM = new THREE.MeshBasicMaterial({ color: STAR.starColor });
  const torso = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin); torso.scale.set(5, 7.5, 5); torso.position.set(0, 15, 0); torso.rotation.x = 0.25; g.add(torso);
  const bel = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), belly); bel.scale.set(3.6, 6, 2); bel.position.set(0, 14, 2.6); bel.rotation.x = 0.25; g.add(bel);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.2, 6, 10), skin); neck.position.set(0, 23, 2.2); neck.rotation.x = 0.4; g.add(neck);
  const head = new THREE.Group(); head.position.set(0, 26.5, 4);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 5), skin); head.add(skull);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 4), skin); snout.position.set(0, -0.6, 4); head.add(snout);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 3.6), new THREE.MeshBasicMaterial({ color: STAR.starColor })); mouth.position.set(0, -1.6, 4.2); head.add(mouth); star.mouth = mouth;
  for (const sx of [-1.4, 1.4]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), eyeM); e.position.set(sx, 0.7, 2.4); head.add(e); }
  g.add(head); star.head = head;
  for (const sx of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(sx * 3.2, 10, -0.5);
    const th = new THREE.Mesh(new THREE.CylinderGeometry(2, 1.6, 8, 8), skin); th.position.y = -3.5; leg.add(th);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(3, 1.4, 4.4), skin); ft.position.set(0, -8.6, 1); leg.add(ft);
    g.add(leg); star.legs.push(leg);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.6, 5, 6), skin); arm.position.set(sx * 4.2, 17, 3); arm.rotation.x = -0.8; g.add(arm);
  }
  // tail
  for (let i = 0; i < 7; i++) { const r = 3 - i * 0.38, seg = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), skin); seg.scale.z = 1.6; seg.position.set(0, 8 - i * 0.9, -5 - i * 3.4); g.add(seg);
    const pl = new THREE.Mesh(new THREE.ConeGeometry(0.9 * r / 2.2 + 0.4, 2.4 * r / 2.2 + 0.8, 4), plateM); pl.position.set(0, 8 - i * 0.9 + r + 0.6, -5 - i * 3.4); pl.rotation.y = 0.8; g.add(pl); star.plates.push(pl); }
  // jagged crystal plates down his back (3 rows, "custom, not normal")
  for (let i = 0; i < 7; i++) for (const sx of [-1.1, 0, 1.1]) { const h = (sx === 0 ? 4.4 : 2.8) * (1 - Math.abs(i - 2.5) * 0.12);
    const pl = new THREE.Mesh(new THREE.ConeGeometry(sx === 0 ? 1.2 : 0.8, h, 4), plateM); pl.position.set(sx, 21 - i * 2, -3.2 - i * 0.55 + (sx === 0 ? 0 : 0.6)); pl.rotation.set(-0.35, 0.8, sx * 0.25); g.add(pl); star.plates.push(pl); }
  // little white stars on his skin
  for (let i = 0; i < 60; i++) { const sp = new THREE.Mesh(new THREE.SphereGeometry(rand(0.12, 0.25), 5, 4), speckM); const a = rand(0, Math.PI * 2), y = rand(8, 22); sp.position.set(Math.sin(a) * 4.9 * Math.sqrt(Math.max(0.1, 1 - ((y - 15) / 7.5) ** 2)), y, Math.cos(a) * 4.9 * Math.sqrt(Math.max(0.1, 1 - ((y - 15) / 7.5) ** 2))); g.add(sp); }
  // cosmic breath beam
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.2, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: STAR.starColor, transparent: true, opacity: 0.85, depthWrite: false })); beam.visible = false; scene.add(beam); star.beam = beam;
  star.g.scale.setScalar(STAR.size * 0.9); star.g.visible = false; scene.add(star.g);
}
// the memory: Cooper and the pilots, in another reality
const memoryG = new THREE.Group(); memoryG.visible = false; scene.add(memoryG);
{
  const mm = new THREE.MeshLambertMaterial({ color: '#5a6470', flatShading: true }), mf = new THREE.MeshBasicMaterial({ color: '#ff6a2a' });
  for (let i = 0; i < 3; i++) { const w = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(6, 8, 4), mm); b.position.y = 3; b.rotation.z = 1.2; w.add(b); const h = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), mm); h.position.set(6, 2, 0); w.add(h); const f = new THREE.Mesh(new THREE.SphereGeometry(1.8, 8, 6), mf); f.position.set(1, 6, 0); w.add(f); w.position.set(-25 + i * 25, 0, 30 + (i % 2) * 12); w.rotation.y = i; memoryG.add(w); }
}
// STARZILLA'S THEME (Patrick: "heroic"). An original tune, written note by note.
function playStarTheme() {
  const ac = getAudio(); if (!ac) return;
  const N = { G3: 196, A3: 220, B3: 247, C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, G5: 784, R: 0 };
  // melody: [note, beats]. Bold jumps up = heroic.
  const mel = [['G3', 0.5], ['D4', 0.5], ['G4', 1.5], ['A4', 0.5], ['B4', 1], ['A4', 0.5], ['G4', 0.5], ['D5', 2],
               ['C5', 0.5], ['B4', 0.5], ['A4', 1], ['G4', 0.5], ['A4', 0.5], ['B4', 1], ['E4', 1], ['G4', 2],
               ['G4', 0.5], ['B4', 0.5], ['D5', 1.5], ['E5', 0.5], ['D5', 1], ['B4', 1], ['C5', 0.5], ['D5', 0.5], ['G5', 3]];
  const bass = [['G3', 4], ['E4', 2], ['D4', 2], ['C4', 4], ['D4', 4], ['G3', 4], ['G3', 4]];
  const beat = 0.28, t0 = ac.currentTime + 0.05;
  if (ac.state === 'suspended') ac.resume(); const out = ac.createGain(); out.gain.value = 0.4; out.connect(ac.destination);
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.connect(out);
  const voice = (list, type, vol, oct) => { let t = t0; for (const [n, b] of list) { const f = N[n] * oct, d = b * beat; if (f) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol * 0.8, t + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + d * 0.98);
    o.connect(g); g.connect(lp); o.start(t); o.stop(t + d); } t += d; } };
  voice(mel, 'sawtooth', 0.5, 1); voice(mel, 'square', 0.18, 2); voice(bass, 'triangle', 0.7, 0.5);
  // drums: a big hit on every 2 beats
  const total = mel.reduce((a, [, b]) => a + b, 0);
  for (let b = 0; b < total; b += 2) { const t = t0 + b * beat, buf = ac.createBuffer(1, ac.sampleRate * 0.25, ac.sampleRate), dd = buf.getChannelData(0);
    for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / dd.length, 3);
    const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = buf; g.gain.value = 0.9; n.connect(g); g.connect(lp); n.start(t); }
}
function startStarzilla() {
  if (story.starzilla) return; story.starzilla = true;
  if (piloting) exitMech(); if (riding) dismount();
  const a = camYaw + Math.PI, x = jack.pos.x + Math.sin(a) * 90, z = jack.pos.z + Math.cos(a) * 90;
  star.pos.set(x, heightAt(x, z), z); star.yaw = Math.atan2(jack.pos.x - x, jack.pos.z - z); star.g.visible = true;
  memoryG.position.set(x, star.pos.y, z); memoryG.rotation.y = star.yaw;
  cine = { kind: 'starzilla', t: 0, stage: 'memory' }; star.lying = 1;
  fader.style.background = '#0a0f30'; fader.style.opacity = 0.55; memoryG.visible = true;
  setCine(true, 'In another reality... STARZILLA watched COOPER and the other pilots get destroyed.');
}
function starBreath(target, dt) {
  const from = star.mouth.getWorldPosition(new THREE.Vector3()), to = target.clone(), len = from.distanceTo(to);
  star.beam.visible = true; star.beam.scale.set(1, len, 1); star.beam.position.copy(from).add(to).multiplyScalar(0.5);
  star.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
}
function updateStarzilla(dt, time) {
  if (!star.g.visible) return;
  star.beam.visible = false;
  const S = star;
  // the cut scene
  if (cine && cine.kind === 'starzilla') {
    const T = (cine.t += dt);
    if (T < 5) { star.body.rotation.z = 1.4; star.body.position.y = -5; }
    if (T > 5 && cine.stage === 'memory') { cine.stage = 'wake'; memoryG.visible = false; fader.style.opacity = 0; setCine(true, 'The thing that did it is long gone. Starzilla WAKES UP in a new world... and he is NOT happy.'); }
    if (cine.stage === 'wake') { const k = Math.min(1, (T - 5) / 3); star.body.rotation.z = 1.4 * (1 - k); star.body.position.y = -5 * (1 - k); }
    if (T > 8.5 && !cine.r1) { cine.r1 = true; playRoar(1); roarShake = 3; star.plateM.emissiveIntensity = 1.2; }
    if (T > 11.5 && cine.stage === 'wake') { cine.stage = 'jack'; S.yaw = Math.atan2(jack.pos.x - S.pos.x, jack.pos.z - S.pos.z); setCine(true, 'Then he sees JACK... Jack used to be a PILOT! Starzilla remembers him.'); }
    if (T > 15.5 && !cine.r2) { cine.r2 = true; playRoar(0.8); setTimeout(playStarTheme, 1200); setCine(true, 'Starzilla ROARS IN HAPPINESS! From a DESTROYER... into a PROTECTOR. ⭐'); }
    if (cine.r2 && T < 19) { star.head.rotation.x = -0.6; starBreath(new THREE.Vector3(S.pos.x + Math.sin(S.yaw) * 10, S.pos.y + 200, S.pos.z + Math.cos(S.yaw) * 10), dt); }
    if (T > 20) {
      cine = null; setCine(false); fader.style.background = '#e8c8ff'; star.head.rotation.x = 0; star.friend = true; star.plateM.emissiveIntensity = 0.25;
      toast(`⭐🦎 <b>${STAR.name}</b> from KBS is on YOUR side now! He follows you and blasts wild titans with his <b>COSMIC BREATH</b>.`, 9);
      if (!seenDeep.has('starzilla')) { seenDeep.add('starzilla'); FACTS.push({ title: '⭐ Starzilla (from KBS)', text: 'Starzilla came from Patrick&#39;s other game, Kaiju Battle Simulator. When a character from one game shows up in another, it is called a <b>crossover</b>. His breath is made of starlight. Real starlight can be very old: light from some stars left them thousands of years ago, so you see the star as it was back then.' }); factsKnown = FACTS.length; }
    }
    S.g.position.copy(S.pos); S.g.rotation.y = S.yaw;
    return;
  }
  if (!S.friend) return;
  // follow Jack
  const dj = Math.hypot(jack.pos.x - S.pos.x, jack.pos.z - S.pos.z);
  const away = jack.inSpace || jack.inSea || inFactoryAt(jack.pos.x, jack.pos.z);
  if (!away && dj > 400) { S.pos.set(jack.pos.x - 45, 0, jack.pos.z - 45); toast(`⭐ ${STAR.name} came with you!`, 2); }
  let goal = null, speed = 0;
  if (!away && dj > 50) { goal = jack.pos; speed = dj > 120 ? 30 : 16; }
  // protect: find a wild titan nearby
  S.cool -= dt;
  if (!S.target || S.target.dead || S.target.tamed || Math.hypot(S.target.pos.x - S.pos.x, S.target.pos.z - S.pos.z) > STAR.breathRange * 1.3) {
    S.target = null; let bd = STAR.breathRange;
    for (const t of titans) if (!t.dead && !t.tamed && !t.fossil && !(t.riseT > 0)) { const d = Math.hypot(t.pos.x - S.pos.x, t.pos.z - S.pos.z); if (d < bd) { bd = d; S.target = t; } }
  }
  if (S.target) {
    const t = S.target, d = Math.hypot(t.pos.x - S.pos.x, t.pos.z - S.pos.z);
    goal = t.pos; speed = d > 70 ? 20 : 0;
    if (S.cool <= 0 && d < STAR.breathRange) { S.breathT += dt; star.plateM.emissiveIntensity = Math.min(1.5, 0.25 + S.breathT * 1.2);
      if (S.breathT > 1) { starBreath(new THREE.Vector3(t.pos.x, t.pos.y + 8, t.pos.z), dt); t.health -= STAR.breathDamage * dt; if (t.state === 'wander') { t.state = 'chase'; t.stateT = 0; }
        if (t.health <= 0 && !t.dead) { t.dead = true; t.deadT = 0; t.beam.visible = false; toast(`⭐ ${STAR.name} beat a titan with his COSMIC BREATH!`, 3); }
        if (S.breathT > 3.5) { S.breathT = 0; S.cool = 3; star.plateM.emissiveIntensity = 0.25; } }
    }
  } else { S.breathT = 0; star.plateM.emissiveIntensity = Math.max(0.25, star.plateM.emissiveIntensity - dt); }
  if (goal) { const want = Math.atan2(goal.x - S.pos.x, goal.z - S.pos.z); let df = want - S.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); S.yaw += Math.sign(df) * Math.min(Math.abs(df), dt * 1.5); }
  if (speed > 0) { S.pos.x += Math.sin(S.yaw) * speed * dt; S.pos.z += Math.cos(S.yaw) * speed * dt; S.walkT += dt * speed * 0.12; keepOnLand(S.pos, 1000); }
  S.pos.y = heightAt(S.pos.x, S.pos.z);
  S.legs.forEach((l, i) => { l.rotation.x = speed > 0 ? Math.sin(S.walkT + i * Math.PI) * 0.4 : 0; });
  S.g.position.set(S.pos.x, S.pos.y + (speed > 0 ? Math.abs(Math.sin(S.walkT)) * 0.6 : 0), S.pos.z); S.g.rotation.y = S.yaw;
}
// he arrives during the Calling Titans update
function starzillaTimer(dt) { if (story.citadel && !story.starzilla) { story.starT = (story.starT ?? STAR.arrivesAfter) - dt; if (story.starT <= 0 && !cine && !insideFactory && !jack.inSpace && !jack.inSea) startStarzilla(); } }
// ---------------------------------------------------------------- CITY EDITOR (Patrick, Dec 13): build your own city anywhere, free. Button on iPad, B on PC.
const PIECES = [
  ['wall', '🧱 Wall'], ['tower', '🗼 Tower'], ['house', '🏠 House'], ['road', '🛣️ Road'], ['farm', '🌾 Farm'], ['gate', '⛩️ Gate'], ['shatterdome', '🏭 Shatterdome'],
];
const placed = [];
const bmode = { on: false, type: 'wall', rot: 0, ghost: null };
function makePiece(type, ghost = false) {
  const g = new THREE.Group();
  const M = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true, transparent: ghost, opacity: ghost ? 0.5 : 1, depthWrite: !ghost });
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = !ghost; g.add(m); return m; };
  if (type === 'wall') { add(new THREE.BoxGeometry(8, 10, 1.6), M('#8a8f96'), 0, 5, 0); for (let i = -3; i <= 3; i += 2) add(new THREE.BoxGeometry(1, 1.2, 1.8), M('#6b6f73'), i, 10.6, 0); }
  if (type === 'tower') { add(new THREE.CylinderGeometry(2.6, 3, 16, 10), M('#8a8f96'), 0, 8, 0); add(new THREE.ConeGeometry(3.6, 5, 10), M('#b03a2e'), 0, 18.5, 0); add(new THREE.BoxGeometry(1.2, 1.6, 0.3), M('#ffd86a'), 0, 12, 2.7); }
  if (type === 'house') { const c = ['#ffb4a2', '#a2d2ff', '#ffe5a2', '#b9fbc0', '#f1c0e8'][Math.floor(Math.random() * 5)]; add(new THREE.BoxGeometry(6, 5, 6), M(c), 0, 2.5, 0); add(new THREE.ConeGeometry(5, 3.5, 4), M('#8a4a2e'), 0, 6.75, 0, Math.PI / 4); add(new THREE.BoxGeometry(1.4, 2.6, 0.2), M('#5a3a22'), 0, 1.3, 3.05); }
  if (type === 'road') { add(new THREE.BoxGeometry(8, 0.3, 8), M('#3c3c40'), 0, 0.15, 0); add(new THREE.BoxGeometry(0.4, 0.32, 2.5), M('#f2d14a'), 0, 0.17, -2); add(new THREE.BoxGeometry(0.4, 0.32, 2.5), M('#f2d14a'), 0, 0.17, 2); }
  if (type === 'farm') { add(new THREE.BoxGeometry(8, 0.4, 8), M('#6b4a2a'), 0, 0.2, 0); for (let i = -3; i <= 3; i += 1.5) add(new THREE.BoxGeometry(0.6, 1.2, 7), M('#5cb85c'), i, 0.9, 0); }
  if (type === 'gate') { add(new THREE.BoxGeometry(1.6, 11, 1.6), M('#8a8f96'), -3.5, 5.5, 0); add(new THREE.BoxGeometry(1.6, 11, 1.6), M('#8a8f96'), 3.5, 5.5, 0); add(new THREE.BoxGeometry(8.8, 1.6, 1.8), M('#6b6f73'), 0, 11.6, 0); }
  if (type === 'shatterdome') {
    const hall = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 30, 20, 1, false, -Math.PI / 2, Math.PI), M('#7a828c')); hall.rotation.x = -Math.PI / 2; hall.position.y = 0; g.add(hall);
    const back = new THREE.Mesh(new THREE.CircleGeometry(14, 20, 0, Math.PI), M('#6b737c')); back.position.set(0, 0, -15); back.rotation.y = Math.PI; g.add(back);
    // big striped door on the front
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d');
    for (let i = -4; i < 12; i++) { c.fillStyle = i % 2 ? '#222' : '#f2c21a'; c.beginPath(); c.moveTo(i * 24, 128); c.lineTo(i * 24 + 24, 128); c.lineTo(i * 24 + 88, 0); c.lineTo(i * 24 + 64, 0); c.fill(); }
    c.fillStyle = '#222'; c.fillRect(20, 30, 216, 56); c.fillStyle = '#fff'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHATTERDOME', 128, 58);
    const doorM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: ghost, opacity: ghost ? 0.5 : 1, side: THREE.DoubleSide });
    const door = new THREE.Mesh(new THREE.CircleGeometry(13.6, 20, 0, Math.PI), doorM); door.position.set(0, 0, 15.05); g.add(door);
    add(new THREE.BoxGeometry(31, 0.4, 34), M('#4a4f57'), 0, 0.2, 0);
  }
  return g;
}
function placePiece(type, x, z, rot) {
  const g = makePiece(type); g.position.set(x, heightAt(x, z), z); g.rotation.y = rot * Math.PI / 2; scene.add(g);
  placed.push({ type, x, z, rot, g });
}
function buildSpot() {
  const a = camYaw + Math.PI, d = bmode.type === 'shatterdome' ? 34 : 14, snap = bmode.type === 'shatterdome' ? 8 : 4;
  return [Math.round((jack.pos.x + Math.sin(a) * d) / snap) * snap, Math.round((jack.pos.z + Math.cos(a) * d) / snap) * snap];
}
function setBuildType(type) { bmode.type = type; if (bmode.ghost) scene.remove(bmode.ghost); bmode.ghost = makePiece(type, true); scene.add(bmode.ghost); renderBuildBar(); }
function renderBuildBar() {
  const b = $('buildBar'), st = 'margin:3px;padding:8px 10px;border-radius:10px;border:2px solid #fff6;font-size:15px;color:#fff;';
  b.innerHTML = PIECES.map(([t, n]) => `<button data-piece="${t}" style="${st}background:${bmode.type === t ? '#c97a1e' : '#333'}">${n}</button>`).join('') +
    `<button id="bPlace" style="${st}background:#2e8b3e"><b>PLACE</b></button><button id="bRot" style="${st}background:#335">↻ Turn</button><button id="bDel" style="${st}background:#833">🗑️ Remove</button><button id="bDone" style="${st}background:#555">✖ Done</button>`;
  const on = (id, f) => { const el = $(id); if (el) { el.addEventListener('click', e => { e.stopPropagation(); f(); }); } };
  b.querySelectorAll('[data-piece]').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); setBuildType(el.dataset.piece); }));
  on('bPlace', placeHere); on('bRot', () => { bmode.rot = (bmode.rot + 1) % 4; }); on('bDel', removeHere); on('bDone', toggleBuild);
}
function placeHere() { const [x, z] = buildSpot(); placePiece(bmode.type, x, z, bmode.rot); toast(`${PIECES.find(p => p[0] === bmode.type)[1]} placed!`, 1.2); }
function removeHere() {
  const [x, z] = buildSpot(); let best = null, bd = 12;
  for (const p of placed) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = p; } }
  if (!best) { toast('Nothing to remove there.', 1.5); return; }
  scene.remove(best.g); placed.splice(placed.indexOf(best), 1); toast('🗑️ Removed.', 1.2);
}
function toggleBuild() {
  if (!started || cine || jack.inSpace || jack.inSea || inFactoryAt(jack.pos.x, jack.pos.z)) return;
  bmode.on = !bmode.on;
  $('buildBar').style.display = bmode.on ? 'block' : 'none';
  if (bmode.on) { setBuildType(bmode.type); toast('🏗️ BUILD MODE! Pick a piece, walk to where you want it, and press PLACE. It is FREE. Build anywhere!', 6);
    if (!seenDeep.has('cityeditor')) { seenDeep.add('cityeditor'); FACTS.push({ title: '🏗️ Planning a City', text: 'Real cities are planned by <b>urban planners</b>. They decide where roads, houses, farms and walls go so people can get around easily. Many old cities were built in a <b>grid</b>, like a checkerboard, which is how the build pieces snap together too.' }); factsKnown = FACTS.length; } }
  else { if (bmode.ghost) { scene.remove(bmode.ghost); bmode.ghost = null; } }
}
function updateBuild(dt) {
  if (!bmode.on || !bmode.ghost) return;
  const [x, z] = buildSpot(); bmode.ghost.position.set(x, heightAt(x, z), z); bmode.ghost.rotation.y = bmode.rot * Math.PI / 2;
}
function nearShatterdome() {
  if (piloting || jack.inSpace || jack.inSea) return null;
  return placed.find(p => p.type === 'shatterdome' && Math.hypot(jack.pos.x - p.x, jack.pos.z - p.z) < 22) || null;
}
function useShatterdome() {
  const s = nearShatterdome(); if (!s) return;
  const built = jack.built.has('mech');
  if (!built) { jack.built.add('mech'); }
  mech.group.visible = true;
  jack.health = jack.maxHealth;
  const a = s.rot * Math.PI / 2, x = s.x + Math.sin(a) * 26, z = s.z + Math.cos(a) * 26;
  mech.group.position.set(x, heightAt(x, z), z);
  if (riding) dismount();
  enterMech(); jack.yaw = a; playRoar(0.4);
  toast(built ? `🏭 The SHATTERDOME fixed your ${MECH.name}... and LAUNCHED it! 🤖💨` : `🏭 The SHATTERDOME BUILT you a ${MECH.name}... and LAUNCHED it! 🤖💨`, 6);
}
// ---------------------------------------------------------------- TRI ZONES (Patrick, Dec 13, idea from KBS)
const triZones = [];
let tzCaged = null;
function makeTriPod() {
  const g = new THREE.Group();
  const metal = new THREE.MeshLambertMaterial({ color: '#4a4a52', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#25252b', flatShading: true }), spikeM = new THREE.MeshLambertMaterial({ color: '#8a8f99', flatShading: true });
  const head = new THREE.Group(); head.position.y = 26; g.add(head);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5.5, 14, 10), metal); dome.scale.y = 0.55; head.add(dome);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 5.2, 1.4, 14), dark); rim.position.y = -0.8; head.add(rim);
  // the SHARP BACK: a row of blade spikes
  for (let i = 0; i < 7; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.6 + (3 - Math.abs(i - 3)) * 0.15, 3 + (3 - Math.abs(i - 3)) * 0.8, 4), spikeM); sp.position.set(0, 2.4 + (3 - Math.abs(i - 3)) * 0.3, -4 + i * 1.3); sp.rotation.x = -0.35; head.add(sp); }
  for (const sx of [-2.6, 2.6]) for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2, 4), spikeM); sp.position.set(sx, 1.8, -3 + i * 2); sp.rotation.z = sx > 0 ? -0.5 : 0.5; head.add(sp); }
  // THREE searchlights
  const lights = [], beams = [];
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2, lamp = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff3a0' }));
    lamp.position.set(Math.sin(a) * 4.6, -1.2, Math.cos(a) * 4.6); head.add(lamp); lights.push(lamp);
    const bm = new THREE.Mesh(new THREE.ConeGeometry(6, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); scene.add(bm); beams.push(bm);
  }
  const legs = [];
  for (let i = 0; i < 3; i++) { const leg = new THREE.Group(); const up = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 14, 6), dark); up.position.y = -7; const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 14, 6), metal); lo.position.y = -20; leg.add(up, lo); leg.position.y = 26; g.add(leg); legs.push(leg); }
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 4, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#ff5a3a', wireframe: true })); cage.position.y = 20; cage.visible = false; g.add(cage);
  g.visible = false; scene.add(g);
  return { g, head, lights, beams, legs, cage, state: 'buried', hp: TZ.health, t: 0, yaw: 0, sweep: 0, pos: new THREE.Vector3(), target: new THREE.Vector3(), cool: 0, spotted: 0 };
}
for (let i = 0; i < TZ.zones; i++) {
  const cands = []; for (let a = 0; a < 48; a++) for (const r of [260, 380, 520]) { const x = Math.round(Math.cos(a * 0.13 + r) * r), z = Math.round(Math.sin(a * 0.13 + r) * r); const bm = biomeAt(x, z); if ((bm === 'plains' || bm === 'desert') && !cands.some(c => Math.hypot(c[0] - x, c[1] - z) < 300)) cands.push([x, z]); }
  const [x, z] = cands[i % Math.max(1, cands.length)] || [300, 300];
  const ring = new THREE.Mesh(new THREE.RingGeometry(10, 12, 32), new THREE.MeshBasicMaterial({ color: '#ffcc33', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(x, heightAt(x, z) + 0.3, z); scene.add(ring);
  const zone = { x, z, ring, pod: makeTriPod(), backT: 0, seen: false };
  zone.pod.pos.set(x, heightAt(x, z), z);
  triZones.push(zone);
}
const tzBolts = [];
function thunder() {
  const ac = getAudio(); if (!ac) return; const t = ac.currentTime, dur = 1.2;
  const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate), dd = buf.getChannelData(0);
  for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / dd.length, 2);
  const n = ac.createBufferSource(), g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.value = 0.5; n.buffer = buf; n.connect(lp); lp.connect(g); g.connect(ac.destination); n.start(t);
}
function lightningAt(x, z) {
  const y = heightAt(x, z), m = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: '#dff4ff' });
  let px = x, pz = z;
  for (let i = 0; i < 8; i++) { const nx = x + rand(-5, 5), nz = z + rand(-5, 5), y0 = y + 160 - i * 20, y1 = y0 - 20; const a = new THREE.Vector3(px, y0, pz), b = new THREE.Vector3(i === 7 ? x : nx, y1, i === 7 ? z : nz), len = a.distanceTo(b);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, len, 5), mat); seg.position.copy(a).add(b).multiplyScalar(0.5); seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); m.add(seg); px = nx; pz = nz; }
  scene.add(m); tzBolts.push({ m, t: 0 }); boom(new THREE.Vector3(x, y + 1, z), 2); thunder(); flash(120);
}
function startTriRise(zone) {
  const p = zone.pod; p.state = 'rising'; p.t = 0; p.hp = TZ.health; p.g.visible = true; p.yaw = Math.atan2(jack.pos.x - zone.x, jack.pos.z - zone.z);
  p.pos.set(zone.x, heightAt(zone.x, zone.z), zone.z);
  if (!zone.seen) { zone.seen = true; cine = { kind: 'tririse', t: 0, zone, a: Math.atan2(jack.pos.x - zone.x, jack.pos.z - zone.z) }; setCine(true, '⚡ A TRI ZONE! Lightning strikes the same spot again and again...'); }
  else toast('⚡ Lightning in the TRI ZONE... a tripod is rising again!', 4);
}
function tzBreakOut() {
  const p = tzCaged.pod; tzCaged = null; p.cage.visible = false; p.cool = 3;
  jack.pos.set(p.pos.x + 12, heightAt(p.pos.x + 12, p.pos.z) + 1, p.pos.z); jack.vel.set(0, 0, 0);
  toast('💥 You BROKE OUT of the cage! Now blast its head!', 4);
}
function hitTriPod(b) {
  for (const z of triZones) { const p = z.pod; if (p.state !== 'search') continue;
    const hp = p.head.getWorldPosition(new THREE.Vector3());
    if (b.mesh.position.distanceTo(hp) < 7) { p.hp -= b.dmg; p.head.scale.setScalar(1.08); if (p.state === 'search' && !p.spotted) p.spotted = 3;
      if (p.hp <= 0) { p.state = 'dead'; p.t = 0; jack.samples += 3; z.backT = TZ.comesBackAfter; p.beams.forEach(bm => bm.visible = false); if (tzCaged && tzCaged.pod === p) tzBreakOut(); toast('💥 TRI ZONE tripod DESTROYED! +3 samples. The zone is quiet... for now.', 5); }
      return true; } }
  return false;
}
// TRI TOOL (Patrick): control a tri zone tripod. STOMP, CAGE and LASERS.
let tzCtrl = null;
function nearTriPod() { if (tzCaged || piloting || riding) return null; const z = triZones.find(z => (z.pod.state === 'search' || z.pod.state === 'idle') && Math.hypot(jack.pos.x - z.pod.pos.x, jack.pos.z - z.pod.pos.z) < 18); return z ? z.pod : null; }
function startTriControl(p) {
  tzCtrl = p; p.state = 'ctrl'; p.spotted = 0; jack.group.visible = false; jack.pos.set(p.pos.x, p.pos.y + 1, p.pos.z);
  p.lights.forEach(l => l.material.color.set('#3ad0ff'));
  const b = $('buildBar'); b.style.display = 'block'; bmode.on = false; if (bmode.ghost) { scene.remove(bmode.ghost); bmode.ghost = null; }
  const st = 'margin:3px;padding:10px 14px;border-radius:10px;border:2px solid #fff6;font-size:17px;color:#fff;';
  b.innerHTML = `<button id="tStomp" style="${st}background:#8a5a1e">🦶 STOMP</button><button id="tCage" style="${st}background:#c0392b">🔒 CAGE</button><button id="tLaser" style="${st}background:#2e6b8b">🔴 LASERS</button><button id="tOut" style="${st}background:#555">✖ Get out</button>`;
  const on = (id, f) => $(id).addEventListener('click', e => { e.stopPropagation(); f(); });
  on('tStomp', triStomp); on('tCage', triCage); on('tLaser', triLaser); on('tOut', endTriControl);
  toast('🔺 TRI TOOL connected! You control the TRIPOD. Its lights turn BLUE: it is on your side now.', 6);
}
function endTriControl() {
  const p = tzCtrl; if (!p) return; tzCtrl = null; p.state = 'idle'; jack.group.visible = true;
  jack.pos.set(p.pos.x + 10, heightAt(p.pos.x + 10, p.pos.z) + 1, p.pos.z); $('buildBar').style.display = 'none';
  toast('You climbed out. The tripod waits for you (press E near it to control it again).', 4);
}
function triStomp() {
  const p = tzCtrl; if (!p || (p.stompCool || 0) > clock.elapsedTime) return; p.stompCool = clock.elapsedTime + 1.5;
  roarShake = 1.5; boom(new THREE.Vector3(p.pos.x, p.pos.y + 1, p.pos.z), 10); thunder(); let n = 0;
  for (const t of titans) if (!t.dead && !t.tamed && Math.hypot(t.pos.x - p.pos.x, t.pos.z - p.pos.z) < TZ.stompSize + t.radius) { t.health -= TZ.stompDamage; n++; if (t.health <= 0) { t.dead = true; t.deadT = 0; t.beam.visible = false; } }
  for (const c of crawlers) if (!c.dead && Math.hypot(c.pos.x - p.pos.x, c.pos.z - p.pos.z) < TZ.stompSize) damageCrawler(c, TZ.stompDamage);
  toast(n ? `🦶 STOMP! Hit ${n} titan${n > 1 ? 's' : ''}!` : '🦶 STOMP!', 1.5);
}
function triCage() {
  const p = tzCtrl; if (!p) return; let best = null, bd = 60;
  for (const t of titans) if (!t.dead && !t.tamed && !(t.cagedT > 0)) { const d = Math.hypot(t.pos.x - p.pos.x, t.pos.z - p.pos.z); if (d < bd) { bd = d; best = t; } }
  if (!best) { toast('🔒 No titan close enough to cage.', 2); return; }
  if (!best.cageM) { best.cageM = new THREE.Mesh(new THREE.CylinderGeometry(best.radius * 0.9, best.radius * 0.9, 20, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#3ad0ff', wireframe: true })); scene.add(best.cageM); }
  best.cagedT = TZ.cageSeconds; best.cageM.visible = true; tracer(p.head.getWorldPosition(new THREE.Vector3()), new THREE.Vector3(best.pos.x, best.pos.y + 8, best.pos.z), '#3ad0ff');
  toast(`🔒 CAGED a titan for ${TZ.cageSeconds} seconds!`, 2.5);
}
function triLaser() {
  const p = tzCtrl; if (!p || (p.lasCool || 0) > clock.elapsedTime) return; p.lasCool = clock.elapsedTime + 0.35;
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir); dir.y += 0.05;
  const from = p.head.getWorldPosition(new THREE.Vector3()).addScaledVector(dir, 7);
  const b = new THREE.Mesh(boltGeo, new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); b.scale.setScalar(2.2); b.position.copy(from); scene.add(b);
  bolts.push({ mesh: b, vel: dir.normalize().multiplyScalar(140), life: 1.8, dmg: TZ.laserDamage2 });
}
// KBS-style WALKING (Patrick: "walking anamatain" from KBS): feet stay planted, one foot lifts and steps in an arc, knees bend.
const _ta = new THREE.Vector3(), _tb = new THREE.Vector3(), _tc = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
function placeSeg(m, a, b) { const d = _tc.copy(b).sub(a), len = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(_up, d.divideScalar(len || 1)); m.scale.set(1, len, 1); }
function tzWalk(p, dt) {
  if (!p.ik) {
    const dark = new THREE.MeshLambertMaterial({ color: '#25252b', flatShading: true }), metal = new THREE.MeshLambertMaterial({ color: '#4a4a52', flatShading: true });
    p.ik = []; for (let i = 0; i < 3; i++) { const th = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 1, 6), dark), sh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 1, 6), metal), kn = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), dark), ft = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 0.6, 8), dark); scene.add(th, sh, kn, ft); p.ik.push({ th, sh, kn, ft }); }
    p.feet = []; p.last = p.pos.clone();
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + p.yaw, x = p.pos.x + Math.sin(a) * 12, z = p.pos.z + Math.cos(a) * 12; p.feet.push({ pos: new THREE.Vector3(x, heightAt(x, z), z), from: new THREE.Vector3(), to: new THREE.Vector3(), t: -1 }); }
  }
  p.legs.forEach(l => l.visible = false); p.ik.forEach(L => { L.th.visible = L.sh.visible = L.kn.visible = L.ft.visible = true; });
  const vel = _ta.copy(p.pos).sub(p.last).divideScalar(Math.max(dt, 1e-3)); vel.y = 0; p.last.copy(p.pos);
  const rest = (i, out) => { const a = i / 3 * Math.PI * 2 + p.yaw, x = p.pos.x + Math.sin(a) * 12, z = p.pos.z + Math.cos(a) * 12; return out.set(x, heightAt(x, z), z); };
  const stepping = p.feet.some(f => f.t >= 0);
  let worst = -1, wd = 7;
  for (let i = 0; i < 3; i++) { const f = p.feet[i];
    if (f.t >= 0) { f.t += dt / 0.4; const k = Math.min(1, f.t), e = k * k * (3 - 2 * k); f.pos.lerpVectors(f.from, f.to, e); f.pos.y += Math.sin(k * Math.PI) * 6;
      if (k >= 1) { f.t = -1; f.pos.copy(f.to); if (Math.hypot(jack.pos.x - f.pos.x, jack.pos.z - f.pos.z) < 140) { boom(f.pos.clone().setY(f.pos.y + 0.5), 0.8); roarShake = Math.max(roarShake, 0.15); } } continue; }
    const r = rest(i, _tb).addScaledVector(vel, 0.4), d = Math.hypot(r.x - f.pos.x, r.z - f.pos.z); if (d > wd) { wd = d; worst = i; } }
  if (worst >= 0 && (!stepping || wd > 22)) { const f = p.feet[worst]; f.from.copy(f.pos); rest(worst, f.to).addScaledVector(vel, 0.55); f.to.y = heightAt(f.to.x, f.to.z); f.t = 0; }
  // body bob, like KBS
  p.head.position.y = 26 + Math.sin(clock.elapsedTime * 2.2 + p.pos.z) * 0.6 - (stepping ? 0.8 : 0);
  p.g.updateMatrixWorld(true);
  const L1 = 16, L2 = 17;
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2 + p.yaw, hip = new THREE.Vector3(p.pos.x + Math.sin(a) * 3.5, p.pos.y + p.head.position.y - 1.5, p.pos.z + Math.cos(a) * 3.5), f = p.feet[i].pos;
    const to = f.clone().sub(hip), full = to.length(), d = Math.min(Math.max(full, 6), L1 + L2 - 0.5); to.divideScalar(full || 1);
    const along = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - along * along));
    const out = new THREE.Vector3(Math.sin(a) * 0.7, 1, Math.cos(a) * 0.7); out.addScaledVector(to, -out.dot(to)).normalize();
    const knee = hip.clone().addScaledVector(to, along).addScaledVector(out, h), end = f.clone().sub(knee).normalize().multiplyScalar(L2).add(knee);
    const Lg = p.ik[i]; placeSeg(Lg.th, hip, knee); placeSeg(Lg.sh, knee, end); Lg.kn.position.copy(knee); Lg.ft.position.copy(end);
  }
}
function tzHideIK(p) { if (p.ik) { p.ik.forEach(L => { L.th.visible = L.sh.visible = L.kn.visible = L.ft.visible = false; }); p.feet = null; p.ik.forEach(L => scene.remove(L.th, L.sh, L.kn, L.ft)); p.ik = null; } p.legs.forEach(l => l.visible = true); }
function updateTriZones(dt, time) {
  for (let i = tzBolts.length - 1; i >= 0; i--) { const b = tzBolts[i]; b.t += dt; b.m.visible = Math.random() > 0.3; if (b.t > 0.25) { scene.remove(b.m); tzBolts.splice(i, 1); } }
  for (const z of triZones) {
    if (z.gone) continue;
    const p = z.pod, d = Math.hypot(jack.pos.x - z.x, jack.pos.z - z.z);
    z.ring.material.opacity = 0.3 + Math.sin(time * 3) * 0.2;
    if (p.state === 'buried') { if (z.backT > 0) z.backT -= dt; else if (d < TZ.zoneSize && !jack.dead && !cine && !jack.inSpace && !jack.inSea && started) startTriRise(z); continue; }
    p.t += dt;
    if (p.state === 'rising') {
      // KBS style: lightning hits the same spot again and again, then legs first, then it pushes itself up
      const T = p.t; if (cine && cine.kind === 'tririse' && cine.zone === z) cine.t = T;
      if (T < 4.5 && Math.floor(T * 2.2) !== Math.floor((T - dt) * 2.2)) lightningAt(z.x + rand(-2, 2), z.z + rand(-2, 2));
      if (T > 4.5 && cine && cine.zone === z && !cine.l) { cine.l = true; setCine(true, 'The ground cracks... the LEGS come out first!'); roarShake = 2; }
      const legK = Math.min(1, Math.max(0, (T - 4.5) / 2)), bodyK = Math.min(1, Math.max(0, (T - 6.5) / 2.5));
      p.legs.forEach((l, i) => { const a = i / 3 * Math.PI * 2; l.position.set(Math.sin(a) * 2, 26 - 26 * (1 - legK), Math.cos(a) * 2); l.rotation.set(Math.cos(a) * (0.9 - bodyK * 0.6), 0, -Math.sin(a) * (0.9 - bodyK * 0.6)); });
      p.head.position.y = -8 + 34 * bodyK; p.g.position.set(p.pos.x, p.pos.y - (1 - legK) * 6, p.pos.z); p.g.rotation.y = p.yaw;
      if (T > 6.5 && cine && cine.zone === z && !cine.b) { cine.b = true; setCine(true, '...then it PUSHES ITSELF UP! A tripod with a SHARP BACK and THREE SEARCHLIGHTS.'); playRoar(0.5); }
      if (T > 10) { p.state = 'search'; p.t = 0; p.target.set(z.x + rand(-60, 60), 0, z.z + rand(-60, 60)); if (cine && cine.zone === z) { cine = null; setCine(false); toast('🔦 It is SEARCHING. Stay out of its 3 lights! If one finds you, it shoots you... or traps you in a cage.', 8); }
        if (!seenDeep.has('trizone')) { seenDeep.add('trizone'); FACTS.push({ title: '⚡ Tri Zones', text: 'Tripods buried long ago rise out of the ground when lightning strikes. Real lightning is about <b>5 times hotter than the surface of the Sun</b>. It heats the air so fast that the air explodes outward, and that boom is <b>thunder</b>. Light is faster than sound, so you see the flash before you hear the boom.' }); factsKnown = FACTS.length; } }
      continue;
    }
    if (p.state === 'ctrl' || p.state === 'idle') { p.beams.forEach(bm => bm.visible = false); if (p.state === 'ctrl') { p.pos.set(jack.pos.x, heightAt(jack.pos.x, jack.pos.z), jack.pos.z); p.yaw = camYaw + Math.PI; }
      p.g.position.set(p.pos.x, p.pos.y, p.pos.z); p.g.rotation.set(0, p.yaw, 0); tzWalk(p, dt); continue; }
    if (p.state === 'dead') { if (p.ik) tzHideIK(p); p.g.rotation.z = Math.min(1.4, p.t); p.g.position.y = p.pos.y - Math.min(20, p.t * 6); if (p.t > 6) { p.state = 'buried'; p.g.visible = false; p.g.rotation.z = 0; if (z.summoned) { z.gone = true; scene.remove(z.ring, p.g); p.beams.forEach(bm => scene.remove(bm)); } } continue; }
    // SEARCH: walk around the zone, sweeping three searchlights
    p.head.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 5));
    const caged = tzCaged && tzCaged.pod === p;
    let goal = p.target, speed = 5;
    if (p.spotted > 0 && !caged) { goal = jack.pos; speed = Math.hypot(jack.pos.x - p.pos.x, jack.pos.z - p.pos.z) > 25 ? 7 : 0; p.spotted -= dt; }
    if (caged) speed = 3;
    if (Math.hypot(goal.x - p.pos.x, goal.z - p.pos.z) < 6 && !p.spotted) p.target.set(z.x + rand(-80, 80), 0, z.z + rand(-80, 80));
    const want = Math.atan2(goal.x - p.pos.x, goal.z - p.pos.z); let df = want - p.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); p.yaw += Math.sign(df) * Math.min(Math.abs(df), dt);
    if (speed) { p.pos.x += Math.sin(p.yaw) * speed * dt; p.pos.z += Math.cos(p.yaw) * speed * dt; p.walk = (p.walk || 0) + dt * speed * 0.3; }
    p.pos.y = heightAt(p.pos.x, p.pos.z);
    p.g.position.set(p.pos.x, p.pos.y, p.pos.z); p.g.rotation.set(0, p.yaw, 0); tzWalk(p, dt);
    // three searchlights sweep around on the ground
    p.sweep += dt * 0.7; let found = false;
    const red = p.spotted > 0 || caged;
    for (let i = 0; i < 3; i++) {
      const a = p.sweep + i / 3 * Math.PI * 2, r = 18 + Math.sin(p.sweep * 1.7 + i) * 8;
      const gx = p.pos.x + Math.sin(a) * r, gz = p.pos.z + Math.cos(a) * r, gy = heightAt(gx, gz);
      const from = p.lights[i].getWorldPosition(new THREE.Vector3()), to = new THREE.Vector3(gx, gy, gz), len = from.distanceTo(to);
      const bm = p.beams[i]; bm.visible = true; bm.scale.set(1, len, 1); bm.position.copy(from).add(to).multiplyScalar(0.5); bm.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), to.clone().sub(from).normalize());
      bm.material.color.set(red ? '#ff3a2a' : '#fff3a0'); p.lights[i].material.color.set(red ? '#ff3a2a' : '#fff3a0');
      if (!jack.dead && !caged && Math.hypot(jack.pos.x - gx, jack.pos.z - gz) < 6.5 && !(jack.sneaking && inTallGrass(jack.pos.x, jack.pos.z))) found = true;
    }
    if (found && p.spotted <= 0 && !tzCaged) {
      p.spotted = 8; p.cool = 0.6; playRoar(0.35);
      if (Math.random() < 0.5 && !piloting && !riding) { tzCaged = { pod: p, taps: 0 }; p.cage.visible = true; toast(`🔴 FOUND YOU! The tripod TRAPPED Jack in a CAGE! It hurts! Tap E (✋) ${TZ.tapsToEscape} times to BREAK OUT!`, 6); }
      else toast('🔴 FOUND YOU! The lights turned RED! It is shooting! Run or fight back!', 5);
    }
    if (caged) {
      jack.pos.set(p.pos.x, p.pos.y + 18, p.pos.z); jack.vel.set(0, 0, 0); hurtJack(TZ.cageDamage * dt);
      if (jack.dead) { tzCaged = null; p.cage.visible = false; }
    } else if (p.spotted > 0) {
      p.cool -= dt;
      if (p.cool <= 0 && !jack.dead) { p.cool = 1.2; const from = p.head.getWorldPosition(new THREE.Vector3()); from.y -= 2; enemyShot(from, new THREE.Vector3(jack.pos.x, jack.pos.y + 1.5, jack.pos.z), 70, '#ff2a2a', 0.6, TZ.laserDamage); }
    }
  }
}
function inBunker() { return bunkers.find(b => b.g.visible && Math.hypot(jack.pos.x - b.x, jack.pos.z - b.z) < FALLOUT.bunkerRadius) || null; }
function updateFallout(dt, time) {
  if (story.falloutT > 0) { story.falloutT -= dt; if (story.falloutT <= 0) startFallout(); }
  if (cine && cine.kind === 'waste') {
    const T = (cine.t += dt);
    if (T > 3 && !cine.a) { cine.a = true; setCine(true, '...and they see the WASTELAND. 🏜️'); }
    if (T > 8) { cine = null; setCine(false); setTimeout(raiseNewTitans, 9000); toast('🏜️ The world is a <b>WASTELAND</b> now. The plants are dead and everything is dusty and brown... The survivors need YOU to help bring the world back! 📖 (J)', 10); }
  }
  if (story.wasteland && !story.healed && !jack.inSpace && !jack.inSea && !inHollowAt(jack.pos.x, jack.pos.z)) { scene.background.lerp(wasteSky, 0.4); scene.fog.color.lerp(wasteSky, 0.45); }
  if (!story.fallout) { jack.rad = Math.max(0, jack.rad - dt * 5); return; }
  story.falloutLeft -= dt;
  if (story.falloutLeft <= 0) { endFallout(); return; }
  const outside = !jack.inSpace && !jack.inSea && !inHollowAt(jack.pos.x, jack.pos.z) && !cine && !jack.dead;
  const bunker = inBunker();
  if (bunker) jack.rad = Math.max(0, jack.rad - FALLOUT.bunkerHeal * dt);
  else if (outside) jack.rad = Math.min(100, jack.rad + FALLOUT.radPerSecond * (piloting ? 0.5 : 1) * dt);
  if (jack.rad >= 100) hurtJack(FALLOUT.sickDamage * dt);
  if (outside && !bunker && Math.random() < dt * (2 + jack.rad * 0.25)) geigerClick();
  // green dust falling around the camera
  falloutDust.visible = outside;
  if (outside) {
    falloutDust.position.set(camera.position.x, camera.position.y - 30, camera.position.z);
    const p = falloutDust.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 6; if (y < 0) y += 60; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(time + i) * dt * 0.5); }
    p.needsUpdate = true;
    scene.background.lerp(falloutSky, 0.6); scene.fog.color.lerp(falloutSky, 0.55);
  }
  bunkers.forEach(b => b.lamp.material.color.set(Math.sin(time * 4) > 0 ? '#7dff9a' : '#1f5a2a'));
  radBar.style.display = 'block';
  const col = jack.rad > 80 ? '#ff4040' : jack.rad > 50 ? '#ffb000' : '#9dff6a';
  radBar.innerHTML = `☢️ RADIATION <span style="display:inline-block;width:150px;height:12px;background:#0008;border-radius:6px;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${jack.rad}%;background:${col}"></span></span> ${bunker ? '🛡️ SAFE in the ' + bunker.name + ' bunker' : jack.rad >= 100 ? '🤢 GET TO A BUNKER!' : ''} <span style="opacity:.7">(fallout ends in ${Math.ceil(story.falloutLeft)}s)</span>`;
}

// ---------------------------------------------------------------- FIRE MECHS (Patrick, Dec 13)
// A pilot died in the fallout inside a FIRE MECH. The pilot is a skeleton now, and the RED INFECTION corrupts animals.
const fm = { stage: 0, camp: null, animals: [], mechs: [], war: [], infectT: 0, left: 0 };
{
  let cx = 120, cz = -90;
  for (let a = 0; a < 40; a++) { const x = Math.round(Math.cos(a * 0.6) * 130), z = Math.round(Math.sin(a * 0.6) * 130); if (biomeAt(x, z) === 'plains') { cx = x; cz = z; break; } }
  const g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const tent = new THREE.Mesh(new THREE.ConeGeometry(4, 4, 4), L('#7a6a4a')); tent.position.set(-4, 2, -3); tent.rotation.y = Math.PI / 4; g.add(tent);
  const logs = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.5, 8), L('#4a3020')); logs.position.y = 0.25; g.add(logs);
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2, 6), new THREE.MeshBasicMaterial({ color: '#ff8a20' })); fire.position.y = 1.3; g.add(fire);
  const people = [];
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5, pp = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 1.8, 8), L(['#3a6ea5', '#8a4a3a', '#5a7a3a'][i])); b.position.y = 0.9; const h = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), L('#e0b48a')); h.position.y = 2.2; pp.add(b, h); pp.position.set(Math.sin(a) * 3.5, 0, Math.cos(a) * 3.5); pp.rotation.y = a + Math.PI; g.add(pp); people.push(pp); }
  const mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.8), new THREE.MeshBasicMaterial({ color: '#ffdd33' })); mark.position.y = 6; g.add(mark);
  g.position.set(cx, heightAt(cx, cz), cz); scene.add(g);
  fm.camp = { g, x: cx, z: cz, fire, mark, people };
}
function nearFirstCamp() { return !jack.inSpace && !jack.inSea && Math.hypot(jack.pos.x - fm.camp.x, jack.pos.z - fm.camp.z) < 10; }
const FM_TALK = ['FIRST SURVIVORS: We were the first people to survive the fallout.', 'During the fallout, a pilot was killed inside a FIRE MECH.', 'Now its pilot is a SKELETON... and the RED INFECTION is still on Earth.', 'It corrupts the animals and turns them red. And there is more than ONE fire mech.', 'Please, Jack. Stop the infected animals first, then find the fire mechs.'];
function talkFirstSurvivors() {
  if (fm.stage === 0) { cine = { kind: 'fmtalk', t: 0, line: -1 }; setCine(true, FM_TALK[0]); return; }
  if (fm.stage === 1) toast(`🧑 "The red animals are still out there. ${fm.animals.filter(a => !a.dead).length} left!" (red dots on the radar)`, 4);
  else if (fm.stage === 2) toast(`🧑 "The FIRE MECHS are coming! ${fm.mechs.filter(m => !m.dead).length} left!"`, 4);
  else if (fm.stage === 3) startRedWar();
  else toast('🧑 "400 years... and the land is green again. The fire mechs were the problem all along."', 4);
}
function makeInfected(x, z) {
  const g = new THREE.Group(), L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', flatShading: true });
  const red = L('#7a1a1a', '#5a0000'), glow = new THREE.MeshBasicMaterial({ color: '#ff2a2a' });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2, 4.5), red); body.position.y = 2.6; g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 2), red); head.position.set(0, 3.4, 2.9); g.add(head);
  for (const sx of [-0.45, 0.45]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.2), glow); e.position.set(sx, 3.7, 3.95); g.add(e); }
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.2, 4), glow); sp.position.set(0, 3.8, -1.6 + i * 0.8); g.add(sp); }
  const legs = []; for (const [lx, lz] of [[-0.8, 1.6], [0.8, 1.6], [-0.8, -1.6], [0.8, -1.6]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2, 0.6), red); l.geometry.translate(0, -1, 0); l.position.set(lx, 1.8, lz); g.add(l); legs.push(l); }
  scene.add(g);
  const a = { g, legs, pos: new THREE.Vector3(x, heightAt(x, z), z), hp: FM.animalHealth, dead: false, deadT: 0, cool: 0, yaw: 0, walk: 0 };
  fm.animals.push(a); return a;
}
function makeFireMech(x, z) {
  const g = new THREE.Group(), L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', flatShading: true });
  const char = L('#2a2522'), burnt = L('#4a2a1a'), crack = new THREE.MeshBasicMaterial({ color: '#ff3a1a' }), bone = L('#e8e2d0');
  const hips = new THREE.Mesh(new THREE.BoxGeometry(6, 2.5, 4), char); hips.position.y = 11; g.add(hips);
  const legs = []; for (const sx of [-2.2, 2.2]) { const leg = new THREE.Group(); const th = new THREE.Mesh(new THREE.BoxGeometry(2.2, 6, 2.4), burnt); th.position.y = -3; const sh = new THREE.Mesh(new THREE.BoxGeometry(1.8, 6, 2), char); sh.position.y = -8; const ft = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1, 3.6), char); ft.position.set(0, -10.8, 0.5); leg.add(th, sh, ft); leg.position.set(sx, 11, 0); g.add(leg); legs.push(leg); }
  const torso = new THREE.Mesh(new THREE.BoxGeometry(8, 7, 5.5), burnt); torso.position.y = 16; g.add(torso);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.25, rand(1.5, 3.5), 0.1), crack); c.position.set(rand(-3.5, 3.5), rand(13.5, 18.5), 2.8); c.rotation.z = rand(-0.6, 0.6); g.add(c); }
  // open cockpit with the SKELETON PILOT
  const pit = new THREE.Mesh(new THREE.BoxGeometry(4, 3.4, 3), new THREE.MeshLambertMaterial({ color: '#120c0a', side: THREE.DoubleSide })); pit.position.set(0, 21, 0.8); g.add(pit);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), bone); skull.position.set(0, 21.6, 2.1); g.add(skull);
  for (const sx of [-0.32, 0.32]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 5), crack); eye.position.set(sx, 21.7, 2.9); g.add(eye); }
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.6), bone); jaw.position.set(0, 20.8, 2.5); g.add(jaw);
  for (let i = 0; i < 3; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(0.75 - i * 0.1, 0.08, 4, 10, Math.PI), bone); rib.position.set(0, 20.1 - i * 0.45, 2.2); rib.rotation.x = Math.PI / 2; g.add(rib); }
  const arms = []; for (const sx of [-5, 5]) { const arm = new THREE.Group(); const up = new THREE.Mesh(new THREE.BoxGeometry(2, 5, 2), char); up.position.y = -2.5; const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1, 4, 8), burnt); gun.rotation.x = Math.PI / 2; gun.position.set(0, -5.5, 1.5); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.5, 6), new THREE.MeshBasicMaterial({ color: '#ff7a1a', transparent: true, opacity: 0.85 })); fl.rotation.x = Math.PI / 2; fl.position.set(0, -5.5, 4.4); arm.add(up, gun, fl); arm.position.set(sx, 18.5, 0); g.add(arm); arms.push({ arm, fl }); }
  const flames = []; for (const sx of [-3.2, 3.2]) { const f = new THREE.Mesh(new THREE.ConeGeometry(1, 3, 6), new THREE.MeshBasicMaterial({ color: '#ff5a1a', transparent: true, opacity: 0.8 })); f.position.set(sx, 21, -1.5); g.add(f); flames.push(f); }
  scene.add(g);
  return { g, legs, arms, flames, pos: new THREE.Vector3(x, heightAt(x, z), z), hp: FM.mechHealth, dead: false, deadT: 0, cool: rand(1, 3), yaw: 0, walk: 0, march: false };
}
function fmStartAnimals() {
  fm.stage = 1; const base = Math.atan2(fm.camp.x, fm.camp.z);
  for (let i = 0; i < FM.infectedAnimals; i++) { const a = base + rand(-0.8, 0.8), r = Math.hypot(fm.camp.x, fm.camp.z) + rand(70, 140); makeInfected(Math.sin(a) * r, Math.cos(a) * r); }
  toast(`🔴 Find and beat the ${FM.infectedAnimals} RED INFECTED ANIMALS (red dots on the radar).`, 7);
  if (!seenDeep.has('infection')) { seenDeep.add('infection'); FACTS.push({ title: '🔴 The Red Infection', text: 'In real life, many sicknesses spread from animal to animal, carried by tiny <b>germs</b> too small to see. Scientists who study how sicknesses spread are called <b>epidemiologists</b>. Washing your hands is one of the best ways to stop germs from spreading.' }); factsKnown = FACTS.length; }
}
function fmStartMechs() {
  fm.stage = 2; const a0 = Math.atan2(jack.pos.x, jack.pos.z) + Math.PI * 0.5;
  for (let i = 0; i < FM.mechs; i++) { const a = a0 + (i - 1) * 0.35, x = jack.pos.x + Math.sin(a) * 160, z = jack.pos.z + Math.cos(a) * 160; fm.mechs.push(makeFireMech(x, z)); }
  roarShake = 1.5; playRoar(0.5);
  toast(`🔥 The FIRE MECHS are coming! ${FM.mechs} of them, with SKELETON pilots. Blast them!`, 7);
  if (!seenDeep.has('firemech')) { seenDeep.add('firemech'); FACTS.push({ title: '🔥 Fire Mechs', text: 'Fire needs three things: <b>heat</b>, <b>fuel</b>, and <b>oxygen</b>. Scientists call it the <b>fire triangle</b>. Take away any one and the fire goes out. Firefighters use water to take away the heat. And a skeleton fact: an adult human has <b>206 bones</b>, but a baby is born with about 300. Some of them grow together as you get older.' }); factsKnown = FACTS.length; }
}
function fmStartWar() {
  fm.stage = 3; fm.war = [];
  const a0 = Math.atan2(jack.pos.x, jack.pos.z) + Math.PI;
  for (let i = 0; i < FM.warMechs; i++) { const a = a0 + (i - FM.warMechs / 2) * 0.09, r = 230 + (i % 3) * 25, x = jack.pos.x + Math.sin(a) * r, z = jack.pos.z + Math.cos(a) * r; const m = makeFireMech(x, z); m.march = true; m.yaw = a + Math.PI; fm.war.push(m); }
  cine = { kind: 'firewar', t: 0, a: a0, step: 0 }; setCine(true, 'But the fire mechs were never alone...');
}
function hitFire(b) {
  const p = b.mesh.position;
  for (const a of fm.animals) if (!a.dead && Math.hypot(p.x - a.pos.x, p.z - a.pos.z) < 3 && p.y < a.pos.y + 5) { a.hp -= b.dmg; if (a.hp <= 0) { a.dead = true; jack.samples += 1; const left = fm.animals.filter(x => !x.dead).length; toast(left ? `🔴 Infected animal beaten! ${left} left.` : '🔴 All the infected animals are beaten...', 3); } return true; }
  for (const m of [...fm.mechs, ...wx.mechs]) if (!m.dead && Math.hypot(p.x - m.pos.x, p.z - m.pos.z) < 6 && p.y < m.pos.y + 24) { m.hp -= b.dmg; if (m.hp <= 0) { m.dead = true; jack.samples += 5; boom(m.pos.clone().setY(m.pos.y + 14), 10); roarShake = 1; const left = fm.mechs.filter(x => !x.dead).length; toast(left ? `💥 FIRE MECH destroyed! ${left} left.` : '💥 All the fire mechs are destroyed...?', 4); } return true; }
  return false;
}
function fmAnimal(a, dt, time) {
  if (a.dead) { a.deadT += dt; a.g.rotation.z = Math.min(Math.PI / 2, a.deadT * 2); a.g.position.y = a.pos.y - Math.max(0, a.deadT - 3); if (a.deadT > 6) a.g.visible = false; return; }
  const dx = jack.pos.x - a.pos.x, dz = jack.pos.z - a.pos.z, d = Math.hypot(dx, dz);
  let sp = 0;
  if (d < 70 && !jack.dead && !jack.inSpace && !jack.inSea && !cine) { a.yaw = Math.atan2(dx, dz); if (d > 3) sp = 14; else if ((a.cool -= dt) <= 0) { a.cool = 1; hurtJack(FM.animalDamage); } }
  else { a.yaw += Math.sin(time * 0.5 + a.pos.x) * dt; sp = 3; }
  a.pos.x += Math.sin(a.yaw) * sp * dt; a.pos.z += Math.cos(a.yaw) * sp * dt; a.pos.y = heightAt(a.pos.x, a.pos.z);
  a.walk += sp * dt * 0.8; a.legs.forEach((l, i) => l.rotation.x = Math.sin(a.walk + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.6);
  a.g.position.copy(a.pos); a.g.rotation.y = a.yaw;
}
function fmMech(m, dt, time) {
  m.flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(time * 14 + i) * 0.3; });
  m.arms.forEach((A, i) => { A.fl.scale.setScalar(0.8 + Math.sin(time * 18 + i) * 0.25); });
  if (m.dead) { m.deadT += dt; m.g.rotation.x = Math.min(1.4, m.deadT * 0.8); m.g.position.y = m.pos.y - Math.max(0, m.deadT - 2) * 3; if (m.deadT > 8) m.g.visible = false; return; }
  let sp = 0;
  if (m.march) sp = 7;
  else {
    const dx = jack.pos.x - m.pos.x, dz = jack.pos.z - m.pos.z, d = Math.hypot(dx, dz); m.yaw = Math.atan2(dx, dz);
    if (d > 45) sp = 8;
    if (d < 170 && !jack.dead && !cine && !jack.inSpace && !jack.inSea && (m.cool -= dt) <= 0) { m.cool = 2.4; const from = m.pos.clone().add(new THREE.Vector3(Math.sin(m.yaw) * 5, 13, Math.cos(m.yaw) * 5)); enemyShot(from, new THREE.Vector3(jack.pos.x, jack.pos.y + 1, jack.pos.z), 55, '#ff5a1a', 1.2, FM.fireDamage, 10); }
  }
  m.pos.x += Math.sin(m.yaw) * sp * dt; m.pos.z += Math.cos(m.yaw) * sp * dt; m.pos.y = heightAt(m.pos.x, m.pos.z);
  m.walk += sp * dt * 0.35; m.legs.forEach((l, i) => l.rotation.x = Math.sin(m.walk + i * Math.PI) * 0.45);
  m.g.position.set(m.pos.x, m.pos.y + Math.abs(Math.sin(m.walk)) * 0.6, m.pos.z); m.g.rotation.y = m.yaw;
}
function updateFireMechs(dt, time) {
  const c = fm.camp; c.fire.scale.y = 1 + Math.sin(time * 12) * 0.25; c.mark.visible = fm.stage === 0; c.mark.rotation.y += dt * 2; c.mark.position.y = 6 + Math.sin(time * 3) * 0.4;
  if (cine && cine.kind === 'fmtalk') {
    const T = (cine.t += dt), line = Math.floor(T / 3.6);
    if (line !== cine.line) { cine.line = line; if (line < FM_TALK.length) setCine(true, FM_TALK[line]); else { cine = null; setCine(false); fmStartAnimals(); } }
  }
  if (fm.stage === 1 && fm.animals.length && fm.animals.every(a => a.dead && a.deadT > 2)) fmStartMechs();
  if (fm.stage === 2) {
    if ((fm.infectT += dt) > FM.infectEvery) { fm.infectT = 0; const m = fm.mechs.find(m => !m.dead); if (m) { makeInfected(m.pos.x + rand(-15, 15), m.pos.z + rand(-15, 15)); toast('🔴 A fire mech turned another animal RED!', 3); } }
    if (fm.mechs.every(m => m.dead && m.deadT > 3) && !cine) fmStartWar();
  }
  fm.animals.forEach(a => fmAnimal(a, dt, time));
  fm.mechs.forEach(m => fmMech(m, dt, time));
  fm.war.forEach(m => fmMech(m, dt, time));
  wx.mechs.forEach(m => fmMech(m, dt, time));
  updateNukeWar(dt, time);
  if (cine && cine.kind === 'firewar') {
    const T = (cine.t += dt);
    if (Math.floor(T * 1.5) !== Math.floor((T - dt) * 1.5)) { const m = fm.war[Math.floor(rand(0, fm.war.length))]; if (m) boom(m.pos.clone().setY(m.pos.y + rand(2, 20)).add(new THREE.Vector3(rand(-10, 10), 0, rand(-10, 10))), 6); roarShake = 0.4; }
    const caps = [[0, 'But the fire mechs were never alone...'], [4, 'More FIRE MECHS march out of the red infection.'], [8, 'They are starting a WAR.'], [12, '🔥 ' + FM.warTitle + ' 🔥'], [16, 'TO BE CONTINUED...']];
    for (const [at, txt] of caps) if (T >= at && cine.step <= at) { cine.step = at + 0.01; setCine(true, txt); if (at === 12) { playRoar(0.7); flash(300); } }
    if (T > 21) { cine = null; setCine(false); fm.war.forEach(m => { scene.remove(m.g); }); fm.war = []; toast('🔥 TO BE CONTINUED... The fire mech war is coming.', 6); }
  }
}
function fmLoad(stage) { if (stage === 1) fmStartAnimals(); else if (stage === 2) fmStartMechs(); else if (stage === 3) fm.stage = 3; else if (stage === 4) healWasteland(true); }
// THE RED WAR, PART 2 (Patrick): the fire mechs get a NUKE and blow everything up. Jack wakes up 400 YEARS LATER
// and sees plants growing over the fire mechs. They were the reason the wasteland wasn't growing.
const blackout = (() => { const d = document.createElement('div'); d.dataset.cine = 1; Object.assign(d.style, { position: 'fixed', inset: 0, background: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', font: 'bold 7vh system-ui, sans-serif', letterSpacing: '0.1em', opacity: 0, pointerEvents: 'none', zIndex: 48, transition: 'opacity 1.5s' }); document.body.appendChild(d); return d; })();
const nk = { missiles: [], cloud: null };
function startRedWar() {
  fm.stage = 3.5; fm.war.forEach(m => scene.remove(m.g)); fm.war = [];
  const a0 = Math.atan2(jack.pos.x, jack.pos.z) + Math.PI;
  for (let i = 0; i < FM.warMechs; i++) { const a = a0 + (i - FM.warMechs / 2) * 0.09, r = 180 + (i % 3) * 20, m = makeFireMech(jack.pos.x + Math.sin(a) * r, jack.pos.z + Math.cos(a) * r); m.yaw = a + Math.PI; fm.war.push(m); }
  cine = { kind: 'nuke', t: 0, a: a0, step: -1 }; setCine(true, 'PART 2: THE RED WAR');
}
function makeMushroom(x, z) {
  const g = new THREE.Group(), y = heightAt(x, z);
  const fireM = new THREE.MeshBasicMaterial({ color: '#ffb040', transparent: true, opacity: 0.95, fog: false }), smokeM = new THREE.MeshBasicMaterial({ color: '#6a4a3a', transparent: true, opacity: 0.95, fog: false });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(14, 26, 1, 16), smokeM); g.add(stem);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), fireM); cap.scale.y = 0.55; g.add(cap);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.25, 8, 24), smokeM); ring.rotation.x = Math.PI / 2; g.add(ring);
  const base = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), smokeM); g.add(base);
  g.position.set(x, y, z); scene.add(g); return { g, stem, cap, ring, base, fireM, t: 0 };
}
function healWasteland(quiet) {
  fm.stage = 4; story.healed = true;
  for (const mesh of [wasteRefs.ground, wasteRefs.island]) if (mesh && mesh.userData.orig) { mesh.geometry.attributes.color.array.set(mesh.userData.orig); mesh.geometry.attributes.color.needsUpdate = true; }
  if (wasteRefs.orig) { if (wasteRefs.orig.grass) wasteRefs.grass.color.copy(wasteRefs.orig.grass); if (wasteRefs.orig.leaf) wasteRefs.leaf.color.copy(wasteRefs.orig.leaf); wasteRefs.mats.forEach((m, i) => wasteRefs.orig.mats[i] && m.color.copy(wasteRefs.orig.mats[i])); }
  fm.animals.forEach(a => scene.remove(a.g)); fm.animals = []; fm.mechs.forEach(m => scene.remove(m.g)); fm.mechs = []; fm.war.forEach(m => scene.remove(m.g)); fm.war = [];
  // old fire mechs, rusted and kneeling, with plants growing over them
  const vine = new THREE.MeshLambertMaterial({ color: '#3f8a2a', flatShading: true }), leaf = new THREE.MeshLambertMaterial({ color: '#5fb03a', flatShading: true }), rust = new THREE.MeshLambertMaterial({ color: '#7a4a2a', flatShading: true });
  const flowerC = ['#ffd23f', '#ff7ab0', '#ffffff', '#b07dff'];
  fm.wrecks = [];
  for (let i = 0; i < 9; i++) {
    let x, z; if (i === 0) { x = jack.pos.x + 16; z = jack.pos.z + 10; } else { const a = i / 8 * Math.PI * 2, r = 90 + (i % 3) * 70; x = Math.sin(a) * r; z = Math.cos(a) * r; }
    const m = makeFireMech(x, z); m.g.traverse(o => { if (o.isMesh) { if (o.material.isMeshBasicMaterial) o.visible = false; else if (o.material.color && o.material.color.getHex() !== 0xe8e2d0 && o.material.color.getHex() !== 0x120c0a) o.material = rust; } });
    m.g.position.set(x, heightAt(x, z) - 4, z); m.g.rotation.set(rand(0.15, 0.4), rand(0, 6.3), rand(-0.2, 0.2));
    for (let k = 0; k < 14; k++) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.5, rand(3, 9), 0.5), vine); v.position.set(rand(-4, 4), rand(4, 20), rand(-2.8, 2.8)); v.rotation.z = rand(-0.5, 0.5); m.g.add(v); }
    for (let k = 0; k < 10; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(1, 2.4), 0), leaf); l.position.set(rand(-4.5, 4.5), rand(8, 23), rand(-3, 3)); m.g.add(l); }
    const tree = new THREE.Group(), trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 6, 6), new THREE.MeshLambertMaterial({ color: '#6a4a2a' })), top = new THREE.Mesh(new THREE.IcosahedronGeometry(3, 0), leaf); trunk.position.y = 3; top.position.y = 7; tree.add(trunk, top); tree.position.set(0, 23, 0); m.g.add(tree);
    for (let k = 0; k < 16; k++) { const fx = x + rand(-12, 12), fz = z + rand(-12, 12), f = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 4), new THREE.MeshBasicMaterial({ color: flowerC[k % 4] })); f.position.set(fx, heightAt(fx, fz) + 0.4, fz); scene.add(f); }
    fm.wrecks.push(m);
  }
  if (!seenDeep.has('regrow')) { seenDeep.add('regrow'); FACTS.push({ title: '🌱 400 Years Later', text: 'When land is destroyed, nature grows back in steps. Scientists call it <b>succession</b>. First come tough little plants like <b>moss and grasses</b>, then bushes, and finally big trees. Near <b>Chernobyl</b>, where people had to leave after a nuclear accident in 1986, forests grew back and wolves, deer and wild horses moved in.' }); factsKnown = FACTS.length; }
  if (!quiet) toast('🌱 The land is GREEN again. The red infection is gone, and plants are growing over the old fire mechs.', 8);
}
function updateNukeWar(dt, time) {
  if (!(cine && cine.kind === 'nuke')) return;
  const T = (cine.t += dt), a = cine.a, at = s => T >= s && cine.step < s, mark = s => { cine.step = s; };
  if (at(4)) { mark(4); setCine(true, 'The fire mechs got the NUKE CODES...'); playSiren(); }
  if (T > 4 && T < 12 && Math.floor(T / 1.4) !== Math.floor((T - dt) / 1.4)) playSiren();
  if (at(8)) { mark(8); setCine(true, 'They launch nukes at EVERY place they know.');
    fm.war.forEach((m, i) => { if (i % 2) return; const ms = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 7, 8), new THREE.MeshLambertMaterial({ color: '#d8d8d8' })), tip = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.5, 8), new THREE.MeshLambertMaterial({ color: '#c02020' })), fl = new THREE.Mesh(new THREE.ConeGeometry(1, 5, 8), new THREE.MeshBasicMaterial({ color: '#ffb040' })); tip.position.y = 4.7; fl.position.y = -6; fl.rotation.x = Math.PI; ms.add(body, tip, fl); ms.position.set(m.pos.x, m.pos.y + 24, m.pos.z); scene.add(ms); nk.missiles.push({ g: ms, v: new THREE.Vector3(rand(-6, 6), 70, rand(-6, 6)) }); }); }
  nk.missiles.forEach(ms => { ms.g.position.addScaledVector(ms.v, dt); ms.v.y += 10 * dt; });
  if (at(13.5)) { mark(13.5); nk.missiles.forEach(ms => scene.remove(ms.g)); nk.missiles = [];
    fader.style.transition = 'opacity 0.15s'; fader.style.background = '#ffffff'; fader.style.opacity = 1; setTimeout(() => { fader.style.transition = 'opacity 2.5s'; fader.style.opacity = 0; setTimeout(() => { fader.style.background = '#e8c8ff'; fader.style.transition = 'opacity 0.8s'; }, 2600); }, 700);
    nk.cloud = makeMushroom(jack.pos.x + Math.sin(a) * 430, jack.pos.z + Math.cos(a) * 430); roarShake = 3; playRoar(1); thunder(); setCine(true, 'BOOM.'); }
  if (nk.cloud) { const C = nk.cloud; C.t += dt; const k = Math.min(1, C.t / 5), H = 40 + 220 * k;
    C.stem.scale.set(1 + k, H, 1 + k); C.stem.position.y = H / 2; C.cap.scale.set(30 + 70 * k, (30 + 70 * k) * 0.55, 30 + 70 * k); C.cap.position.y = H + 10; C.ring.scale.setScalar(25 + 50 * k); C.ring.position.y = H * 0.55; C.base.scale.set(60 + 80 * k, 20 + 15 * k, 60 + 80 * k);
    C.fireM.color.setHSL(0.08, 1, 0.65 - 0.3 * k); }
  if (at(18)) { mark(18); setCine(true, 'Everything was destroyed.'); }
  if (at(21)) { mark(21); blackout.textContent = ''; blackout.style.opacity = 1; }
  if (at(23.5)) { mark(23.5); blackout.textContent = '400 YEARS LATER...'; setCine(true, ''); }
  if (at(28)) { mark(28); if (nk.cloud) { scene.remove(nk.cloud.g); nk.cloud = null; } if (!story.wasteland) makeWasteland(); healWasteland(true); dayNight.t = 0.1; endWeather(true); jack.health = jack.maxHealth; blackout.style.opacity = 0; setCine(true, 'Jack wakes up... and plants are growing over the old fire mechs.'); }
  if (at(34)) { mark(34); setCine(true, 'Jack sees it now: the FIRE MECHS and their red infection were the reason the wasteland was not growing.'); }
  if (at(41)) { mark(41); cine = null; setCine(false); toast('🌱 PART 2 COMPLETE! The land is green again. Go explore the new world (and the journal, J).', 8); }
}

// ---------------------------------------------------------------- WEATHER (Patrick, Dec 13): acid rain, tornadoes, sandstorms, BLOOD MOON + blood rain
const wx = { kind: null, t: 0, calm: WX.calmSeconds, hurtT: 0, inSand: false, mechs: [], torn: null, nightsSeen: 0, lastNight: false, flashT: 0 };
const RAIN_N = 1400, rainPos = new Float32Array(RAIN_N * 6);
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.LineBasicMaterial({ color: '#7dff4a', transparent: true, opacity: 0.6 });
const rain = new THREE.LineSegments(rainGeo, rainMat); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
for (let i = 0; i < RAIN_N; i++) { rainPos[i * 6] = rand(-60, 60); rainPos[i * 6 + 1] = rand(0, 60); rainPos[i * 6 + 2] = rand(-60, 60); }
const acidSky = new THREE.Color('#7f9a5a'), sandSky = new THREE.Color('#c9a46a'), stormSky = new THREE.Color('#4a5058'), bloodSky = new THREE.Color('#5a0a0a'), bloodFog = new THREE.Color('#3a0505');
const moonWhite = new THREE.Color('#f4f1de'), moonRed = new THREE.Color('#d0201a');
function makeTornado() {
  const g = new THREE.Group(), rings = [], S = WX.tornadoSize;
  for (let i = 0; i < 14; i++) { const r = (2 + i * i * 0.16) * S, m = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r, 6 * S, 16, 1, true), new THREE.MeshBasicMaterial({ color: i % 2 ? '#3d3f44' : '#5a5d63', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); m.position.y = i * 5.5 * S + 3; g.add(m); rings.push(m); }
  const cloud = new THREE.Mesh(new THREE.CylinderGeometry(90 * S, 60 * S, 12, 20), new THREE.MeshBasicMaterial({ color: '#2a2c30', transparent: true, opacity: 0.85 })); cloud.position.y = 80 * S; g.add(cloud);
  const debris = []; for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(rand(0.5, 2), rand(0.5, 2), rand(0.5, 2)), new THREE.MeshLambertMaterial({ color: ['#6a4a2a', '#5a5a5a', '#3a6a2a', '#8a7a5a'][i % 4] })); d.userData = { a: rand(0, 6.3), h: rand(1, 70), r: rand(3, 16), s: rand(2, 5) }; g.add(d); debris.push(d); }
  const dust = new THREE.Mesh(new THREE.CylinderGeometry(16 * S, 20 * S, 5, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#8a7a5a', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })); dust.position.y = 2; g.add(dust);
  scene.add(g); return { g, rings, debris, dust, pos: new THREE.Vector3(), dir: 0, tossT: 0 };
}
function sheltered() {
  if (piloting || riding || insideFactory || tzCtrl || linked) return true;
  if (Math.hypot(jack.pos.x, jack.pos.z) < CITY_R || atOutpost()) return true;
  if (Math.hypot(jack.pos.x - fm.camp.x, jack.pos.z - fm.camp.z) < 8) return true;
  return placed.some(p => (p.type === 'house' || p.type === 'shatterdome' || p.type === 'tower') && Math.hypot(jack.pos.x - p.x, jack.pos.z - p.z) < (p.type === 'shatterdome' ? 14 : 6));
}
function wxFact(k, title, text) { if (seenDeep.has(k)) return; seenDeep.add(k); FACTS.push({ title, text }); factsKnown = FACTS.length; }
function startWeather(kind) {
  endWeather(true); wx.kind = kind; wx.t = 0;
  if (kind === 'acid') { toast('☣️ ACID RAIN! Green rain that burns. Get under a ROOF (a house, a tower, the city, an outpost) or into a mech!', 7);
    wxFact('acid', '☣️ Acid Rain', 'Real acid rain happens when smoke from burning coal and car exhaust mixes with water in the clouds. It is not strong enough to burn people, but over many years it can <b>melt stone statues</b>, hurt forests, and make lakes too sour for fish.'); }
  if (kind === 'tornado') { const a = rand(0, 6.3); wx.torn = makeTornado(); wx.torn.pos.set(jack.pos.x + Math.sin(a) * 180, 0, jack.pos.z + Math.cos(a) * 180); wx.torn.dir = a + Math.PI + rand(-0.3, 0.3); toast('🌪️ TORNADO! Look at the sky! Stay away from the spinning funnel!', 7); roarShake = 0.6;
    wxFact('tornado', '🌪️ Tornadoes', 'A tornado is a spinning column of air that reaches from a thunderstorm cloud down to the ground. The strongest ones spin at over <b>300 miles per hour</b>. The United States gets more tornadoes than any other country, most of them in an area called <b>Tornado Alley</b>.'); }
  if (kind === 'sand') { toast('🏜️ A SANDSTORM is blowing in the DESERT! You can barely see, and the radar goes fuzzy.', 7);
    wxFact('sand', '🏜️ Sandstorms', 'Sandstorms happen when strong winds lift dust and sand off dry ground. Dust from the <b>Sahara Desert</b> in Africa blows all the way across the Atlantic Ocean, and it brings food for the plants of the <b>Amazon rainforest</b>!'); }
  if (kind === 'blood') { toast('🔴 BLOOD MOON! The sky and the Moon turn RED... red rain is falling... and the FIRE MECHS come out!', 8); playRoar(0.5); roarShake = 1;
    for (let i = 0; i < (story.healed ? 0 : WX.bloodMoonMechs); i++) { const a = rand(0, 6.3), m = makeFireMech(jack.pos.x + Math.sin(a) * 150, jack.pos.z + Math.cos(a) * 150); wx.mechs.push(m); }
    wxFact('blood', '🔴 Blood Moon and Red Rain', 'A real <b>blood moon</b> is a total lunar eclipse: Earth blocks the Sun, and the only light that reaches the Moon has passed through Earth&#39;s air, which bends red light onto it. Real <b>red rain</b> (people call it blood rain) is rain mixed with red desert dust. In 2001, red rain in India was colored by tiny <b>algae spores</b>.'); }
}
function endWeather(quiet) {
  if (wx.torn) { scene.remove(wx.torn.g); wx.torn = null; }
  wx.mechs.forEach(m => { if (!m.dead) { m.dead = true; m.deadT = 0; } });
  if (!quiet && wx.kind) toast(wx.kind === 'blood' ? '🌙 The blood moon is over. The fire mechs fall back into the dark...' : '☀️ The weather is clearing up.', 4);
  wx.kind = null; wx.calm = WX.calmSeconds; rain.visible = false; moon.material.color.copy(moonWhite); moon.scale.setScalar(1);
}
function updateWeather(dt, time) {
  const onEarth = !jack.inSpace && !jack.inSea && !inHollowAt(jack.pos.x, jack.pos.z) && !insideFactory && !cine;
  const isNight = dayNight.night > 0.5;
  if (isNight && !wx.lastNight) { wx.nightsSeen++; if (wx.nightsSeen % WX.bloodMoonEvery === 0 && onEarth && !wx.kind) startWeather('blood'); }
  if (!isNight && wx.lastNight && wx.kind === 'blood') endWeather();
  wx.lastNight = isNight;
  if (!wx.kind) { if (started && onEarth && (wx.calm -= dt) <= 0) { const opts = ['acid', 'tornado', 'sand']; startWeather(opts[Math.floor(rand(0, 3))]); } }
  else if (wx.kind !== 'blood' && (wx.t += dt) > WX.stormSeconds) endWeather();
  for (let i = wx.mechs.length - 1; i >= 0; i--) { const m = wx.mechs[i]; if (m.dead && m.deadT > 8) { scene.remove(m.g); wx.mechs.splice(i, 1); } }
  const k = wx.kind;
  if (scene.fog.near === 4 && !(k === 'sand' && biomeAt(jack.pos.x, jack.pos.z) === 'desert' && onEarth)) { scene.fog.near = 140; scene.fog.far = 520; }
  wx.inSand = k === 'sand' && biomeAt(jack.pos.x, jack.pos.z) === 'desert';
  // rain: green acid rain or red blood rain
  const raining = onEarth && (k === 'acid' || k === 'blood');
  rain.visible = raining;
  if (raining) {
    rainMat.color.set(k === 'acid' ? '#7dff4a' : '#c01818'); rain.position.set(camera.position.x, camera.position.y - 25, camera.position.z);
    const fall = (k === 'acid' ? 55 : 45) * dt;
    for (let i = 0; i < RAIN_N; i++) { const j = i * 6; let y = rainPos[j + 1] - fall; if (y < 0) { y += 60; rainPos[j] = rand(-60, 60); rainPos[j + 2] = rand(-60, 60); } rainPos[j + 1] = y; rainPos[j + 3] = rainPos[j] + 0.2; rainPos[j + 4] = y + 1.6; rainPos[j + 5] = rainPos[j + 2]; }
    rainGeo.attributes.position.needsUpdate = true;
  }
  if (!onEarth) return;
  if (k === 'acid') {
    scene.background.lerp(acidSky, 0.55); scene.fog.color.lerp(acidSky, 0.6);
    if (!sheltered()) { if ((wx.hurtT -= dt) <= 0) { wx.hurtT = 1; hurtJack(WX.acidDamage); if (Math.random() < 0.3) toast('☣️ The acid rain burns! Get under a roof!', 1.5); } } else wx.hurtT = 1;
  }
  if (k === 'sand' && wx.inSand) { scene.background.lerp(sandSky, 0.85); scene.fog.color.copy(sandSky); scene.fog.near = 4; scene.fog.far = 55; }
  if (k === 'blood') {
    scene.background.lerp(bloodSky, 0.75 * Math.max(0.4, dayNight.night)); scene.fog.color.lerp(bloodFog, 0.7);
    moon.material.color.copy(moonRed); moon.material.opacity = Math.max(moon.material.opacity, 0.9); moon.scale.setScalar(1.4);
  }
  if (k === 'tornado' && wx.torn) {
    const T = wx.torn, S = WX.tornadoSize;
    scene.background.lerp(stormSky, 0.6); scene.fog.color.lerp(stormSky, 0.5);
    // it wanders across the land, turning toward Jack a little
    const toJ = Math.atan2(jack.pos.x - T.pos.x, jack.pos.z - T.pos.z); T.dir += Math.sin(time * 0.4) * 0.3 * dt + (((toJ - T.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 0.08 * dt;
    T.pos.x += Math.sin(T.dir) * WX.tornadoSpeed * dt; T.pos.z += Math.cos(T.dir) * WX.tornadoSpeed * dt; T.pos.y = heightAt(T.pos.x, T.pos.z);
    T.g.position.copy(T.pos);
    T.rings.forEach((r, i) => { r.rotation.y += dt * (6 - i * 0.25); r.position.x = Math.sin(time * 1.3 + i * 0.4) * i * 0.35 * S; r.position.z = Math.cos(time * 1.1 + i * 0.4) * i * 0.35 * S; });
    T.debris.forEach(d => { const u = d.userData; u.a += dt * u.s; d.position.set(Math.cos(u.a) * (u.r + u.h * 0.25), u.h + Math.sin(time * 2 + u.a) * 2, Math.sin(u.a) * (u.r + u.h * 0.25)); d.rotation.x += dt * 3; d.rotation.y += dt * 2; });
    T.dust.rotation.y -= dt * 3;
    if ((wx.flashT -= dt) <= 0) { wx.flashT = rand(2, 5); flash(90); thunder(); }
    const d = Math.hypot(jack.pos.x - T.pos.x, jack.pos.z - T.pos.z);
    if (d < 60) roarShake = Math.max(roarShake, (60 - d) / 120);
    if (d < 14 * S && !piloting && (T.tossT -= dt) <= 0) { T.tossT = 2.5; jack.vel.y = 32; jack.vel.x += Math.cos(time) * 25; jack.vel.z += Math.sin(time) * 25; hurtJack(5); toast('🌪️ The TORNADO threw you into the air!', 2.5); }
    for (const c of crawlers) if (!c.dead && Math.hypot(c.pos.x - T.pos.x, c.pos.z - T.pos.z) < 14 * S) { const a = rand(0, 6.3); c.pos.x = T.pos.x + Math.sin(a) * 40; c.pos.z = T.pos.z + Math.cos(a) * 40; }
    for (const a of fm.animals) if (!a.dead && Math.hypot(a.pos.x - T.pos.x, a.pos.z - T.pos.z) < 14 * S) { const b = rand(0, 6.3); a.pos.x = T.pos.x + Math.sin(b) * 40; a.pos.z = T.pos.z + Math.cos(b) * 40; }
  }
  const lab = { acid: '☣️ Acid rain', tornado: '🌪️ Tornado', sand: '🏜️ Sandstorm', blood: '🔴 Blood moon' }[k];
  if (lab) $('clock').textContent += ' · ' + lab;
}

// ---------------------------------------------------------------- MEGA MECH MISSION (Patrick, Dec 13, from KBS)
// "The Megamech is found in an underwater city. And they found the parts to rebuild it. They bring it back to Station Aegis and repair it."
const mm = { stage: 0, have: new Set(), mega: false, starT: 0 };
// the NEW STAR (Patrick: it is really a huge fleet of ships... next mission)
const newStar = new THREE.Mesh(new THREE.SphereGeometry(5, 10, 8), new THREE.MeshBasicMaterial({ color: '#bfe8ff', fog: false, transparent: true, opacity: 0 })); scene.add(newStar);
const newStarGlow = new THREE.Mesh(new THREE.SphereGeometry(14, 10, 8), new THREE.MeshBasicMaterial({ color: '#6ab8ff', fog: false, transparent: true, opacity: 0, depthWrite: false })); scene.add(newStarGlow);
// UNDERWATER CITY in the Deep Sea World
const UWC = new THREE.Vector3(110, 0, -290);
const megaArm = (() => {
  const L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', flatShading: true });
  const glass = new THREE.MeshLambertMaterial({ color: '#7fe6ff', transparent: true, opacity: 0.35, emissive: '#0a3a4a' }), wall = L('#4a6070'), win = new THREE.MeshBasicMaterial({ color: '#ffd37a' });
  const city = new THREE.Group();
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, x = UWC.x + Math.cos(a) * 45, z = UWC.z + Math.sin(a) * 45, y = deepFloor(x, z), r = rand(10, 16);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), glass); dome.position.set(x, y, z); city.add(dome);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 1, 2, 18), wall); base.position.set(x, y + 1, z); city.add(base);
    for (let k = 0; k < 3; k++) { const h = rand(5, 12), b = new THREE.Mesh(new THREE.BoxGeometry(3, h, 3), wall); b.position.set(x + rand(-r / 2, r / 2), y + h / 2, z + rand(-r / 2, r / 2)); city.add(b); const w = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.6, 3.1), win); w.position.set(b.position.x, y + h * 0.7, b.position.z); city.add(w); } }
  for (let i = 0; i < 4; i++) { const h = rand(25, 45), x = UWC.x + rand(-25, 25), z = UWC.z + rand(-25, 25), y = deepFloor(x, z), t = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 4, h, 8), wall); t.position.set(x, y + h / 2, z); t.rotation.z = rand(-0.25, 0.25); city.add(t); for (let k = 0; k < 4; k++) { const w = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.5, 5.5), win); w.position.set(0, -h / 2 + 6 + k * h / 5, 0); t.add(w); } }
  scene.add(city);
  // the MEGA MECH ARM lying in the middle of the city
  const arm = new THREE.Group(), steel = L('#3a4a6a'), gold = L('#e0b030'), dark = L('#22262c'), glow = new THREE.MeshBasicMaterial({ color: '#40e0ff' });
  const sh = new THREE.Mesh(new THREE.BoxGeometry(14, 14, 14), steel); arm.add(sh);
  const up = new THREE.Mesh(new THREE.BoxGeometry(9, 9, 26), dark); up.position.z = 19; arm.add(up);
  const band = new THREE.Mesh(new THREE.BoxGeometry(11, 11, 4), gold); band.position.z = 32; arm.add(band);
  const fore = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 22), steel); fore.position.z = 45; arm.add(fore);
  const fist = new THREE.Mesh(new THREE.BoxGeometry(14, 13, 13), steel); fist.position.z = 62; arm.add(fist);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 1, 14), glow); core.rotation.z = Math.PI / 2; core.position.set(7.2, 0, 0); arm.add(core);
  arm.position.set(UWC.x - 30, deepFloor(UWC.x, UWC.z) + 6, UWC.z); arm.rotation.set(0.05, 0.6, 0.3); scene.add(arm);
  return arm;
})();
function nearMegaArm() { return jack.inSea && megaArm.visible && mm.stage >= 1 && jack.pos.distanceTo(megaArm.position) < 40; }
// the other parts on the ISLAND
const megaParts = [['head', '🤖 MEGA MECH HEAD', 60, 40], ['chest', '🛡️ MEGA MECH CHEST', -50, 90], ['legs', '🦿 MEGA MECH LEGS', 20, -110]].map(([id, label, dx, dz]) => {
  const x = ISL.x + dx, z = ISL.z + dz, g = new THREE.Group(), steel = new THREE.MeshLambertMaterial({ color: '#3a4a6a', flatShading: true }), gold = new THREE.MeshLambertMaterial({ color: '#e0b030', flatShading: true });
  if (id === 'head') { g.add(new THREE.Mesh(new THREE.BoxGeometry(12, 10, 12), steel)); const v = new THREE.Mesh(new THREE.BoxGeometry(10, 2.4, 0.5), new THREE.MeshBasicMaterial({ color: '#40e0ff' })); v.position.set(0, 1, 6.2); g.add(v); g.rotation.z = 0.4; }
  if (id === 'chest') { g.add(new THREE.Mesh(new THREE.BoxGeometry(28, 22, 16), steel)); const c = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1, 18), new THREE.MeshBasicMaterial({ color: '#40e0ff' })); c.rotation.x = Math.PI / 2; c.position.z = 8.2; g.add(c); g.rotation.x = -1.2; }
  if (id === 'legs') { for (const sx of [-6, 6]) { const l = new THREE.Mesh(new THREE.BoxGeometry(9, 40, 10), steel); l.position.x = sx; g.add(l); const k = new THREE.Mesh(new THREE.BoxGeometry(10, 4, 11), gold); k.position.set(sx, 2, 0); g.add(k); } g.rotation.z = Math.PI / 2; }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 200, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#40e0ff', transparent: true, opacity: 0.25, depthWrite: false })); beam.position.y = 100; beam.rotation.set(-g.rotation.x, 0, -g.rotation.z); g.add(beam);
  g.position.set(x, heightAt(x, z) + 4, z); g.visible = false; scene.add(g);
  return { id, label, x, z, g };
});
function nearMegaPart() { if (mm.stage < 1 || jack.inSpace || jack.inSea) return null; return megaParts.find(p => p.g.visible && Math.hypot(jack.pos.x - p.x, jack.pos.z - p.z) < 26) || null; }
// STATION AEGIS (same look as KBS: white hub, spinning ring, solar arms, red AEGIS letters, deployment bay)
const aegis = (() => {
  const b = spaceBodies.find(b => b.id === 'aegis'), st = new THREE.Group();
  const white = new THREE.MeshLambertMaterial({ color: '#cfd6de' }), dark = new THREE.MeshLambertMaterial({ color: '#2a2f36' }), panel = new THREE.MeshLambertMaterial({ color: '#1b3a7a', emissive: '#081a40' }), lights = new THREE.MeshBasicMaterial({ color: '#ffd890' });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 46, 24), white); hub.position.y = 23; st.add(hub);
  const ringG = new THREE.Group(); ringG.position.y = 30; const ring = new THREE.Mesh(new THREE.TorusGeometry(80, 6, 12, 64), white); ring.rotation.x = Math.PI / 2; ringG.add(ring);
  for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(80, 2.5, 2.5), dark); sp.position.x = 40; const g = new THREE.Group(); g.rotation.y = i / 4 * Math.PI * 2; g.add(sp); ringG.add(g); }
  for (let i = 0; i < 40; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(2, 1.5, 0.5), lights), a = i / 40 * Math.PI * 2; w.position.set(Math.cos(a) * 86.2, 0, Math.sin(a) * 86.2); w.lookAt(0, 0, 0); ringG.add(w); }
  st.add(ringG);
  for (const sgn of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(120, 2, 2), dark); arm.position.set(sgn * 150, 40, 0); st.add(arm); for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(24, 0.5, 34), panel); p.position.set(sgn * (100 + k * 28), 40, 0); st.add(p); } }
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g2 = cv.getContext('2d'); g2.fillStyle = '#cfd6de'; g2.fillRect(0, 0, 512, 128); g2.font = '900 80px system-ui, sans-serif'; g2.fillStyle = '#b8202a'; g2.textAlign = 'center'; g2.fillText('AEGIS', 256, 98);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const label = new THREE.Mesh(new THREE.PlaneGeometry(22, 5.5), new THREE.MeshBasicMaterial({ map: tex })); label.position.set(0, 36, 12.1); st.add(label);
  // the repair bay pad
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.6, 24), dark); pad.position.set(0, 0.4, 32); st.add(pad);
  const padGlow = new THREE.Mesh(new THREE.TorusGeometry(15, 0.5, 6, 32), new THREE.MeshBasicMaterial({ color: '#ffb030' })); padGlow.rotation.x = Math.PI / 2; padGlow.position.set(0, 0.8, 32); st.add(padGlow);
  const blinkers = []; for (const [x, y, z] of [[0, 47, 0], [210, 40, 0], [-210, 40, 0], [14, 10, 12], [-14, 10, 12]]) { const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3030' })); bl.position.set(x, y, z); st.add(bl); blinkers.push(bl); }
  st.position.set(b.x, SPACE_Y, b.z); scene.add(st);
  return { st, ringG, blinkers, pad: new THREE.Vector3(b.x, SPACE_Y, b.z + 32) };
})();
function nearAegisBay() { return jack.inSpace && mm.stage >= 1 && Math.hypot(jack.pos.x - aegis.pad.x, jack.pos.z - aegis.pad.z) < 20; }
function startMegaMission() {
  if (mm.stage) return; mm.stage = 1; megaArm.visible = !mm.have.has('arm'); megaParts.forEach(p => p.g.visible = !mm.have.has(p.id));
  toast('🦾 THE MEGA MECH from the old war (KBS) is in pieces! Its ARM is in an UNDERWATER CITY (take the sub to the Deep Sea World). More parts are on the NEW ISLAND (blue beams).', 10);
}
function takeMegaPart(id) {
  mm.have.add(id); if (id === 'arm') megaArm.visible = false; else { const p = megaParts.find(p => p.id === id); if (p) p.g.visible = false; }
  const n = mm.have.size;
  if (n >= 4) { mm.stage = 2; toast('🦾 You have ALL 4 Mega Mech parts! It is too big to build here. Take the rocket to <b>STATION AEGIS</b> in space and press E on the repair pad.', 9); }
  else toast(`🦾 Got the MEGA MECH ${id.toUpperCase()}! ${n}/4 parts.${id === 'arm' ? ' The other parts are on the NEW ISLAND.' : ''}`, 5);
  if (id === 'arm' && !seenDeep.has('uwcity')) { seenDeep.add('uwcity'); FACTS.push({ title: '🏙️ The Underwater City', text: 'Deep in the ocean there is no sunlight, the water is near freezing, and the water pushes on everything very hard. That push is called <b>water pressure</b>. At the bottom of the deepest trench it is like having about <b>8 tons</b> pressing on every square inch, so deep-sea subs need super thick walls.' }); factsKnown = FACTS.length; }
}
function repairMegaMech() {
  if (mm.stage === 3) { toast('🤖 The MEGA MECH is waiting for you on Earth, next to the rocket pad.', 4); return; }
  if (mm.stage !== 2) { toast(`🛰️ Station Aegis repair bay: bring all 4 Mega Mech parts. You have ${mm.have.size}/4.`, 4); return; }
  mm.stage = 2.5; mech.group.visible = true; setMega(true); mech.group.position.set(aegis.pad.x, SPACE_Y + 0.7, aegis.pad.z); mech.group.rotation.y = 0; mech.group.scale.setScalar(0.01);
  cine = { kind: 'megarepair', t: 0, step: -1 }; setCine(true, 'STATION AEGIS. REPAIR BAY 3.');
}
const megaColors = { plate: '#3a4a6a', accent: '#e0b030', glow: '#40e0ff' }; let megaMats = null;
function setMega(on) {
  if (!megaMats) { megaMats = []; const seen = new Set(); mech.group.traverse(o => { if (o.isMesh && !seen.has(o.material)) { seen.add(o.material); megaMats.push({ m: o.material, orig: o.material.color.clone() }); } }); }
  mm.mega = on;
  MECH.size = on ? 5 : 1; MECH.walkSpeed = on ? 30 : 13; MECH.runSpeed = on ? 48 : 22; MECH.cannonDamage = on ? 225 : 45; MECH.armor = on ? 0.05 : 0.25; MECH.name = on ? 'MEGA MECH' : 'Striker Titan';
  mech.group.scale.setScalar(MECH.size);
  megaMats.forEach(({ m, orig }) => { const h = orig.getHexString(); if (!on) m.color.copy(orig); else if (h === 'd9dde3') m.color.set(megaColors.plate); else if (h === 'c23b2b') m.color.set(megaColors.accent); else if (m.isMeshBasicMaterial) m.color.set(megaColors.glow); });
}
function megaLoad(d) {
  const [st, have] = d; (have || []).forEach(id => mm.have.add(id)); if (!st) return;
  mm.stage = 0; startMegaMission(); mm.stage = st >= 3 ? 3 : st === 2.5 ? 2 : st;
  if (mm.stage === 3) { mech.group.visible = true; setMega(true); parkMega(); }
}
function parkMega() { const x = PAD.x + 60, z = PAD.z + 40; mech.group.position.set(x, heightAt(x, z), z); mech.group.rotation.y = -0.6; }
function updateMegaMission(dt, time) {
  // the new star shows up after the Red War Part 2
  const onEarth = !jack.inSpace && !jack.inSea && !inHollowAt(jack.pos.x, jack.pos.z);
  const showStar = story.healed && onEarth && vs.stage < 2;
  newStar.material.opacity = newStarGlow.material.opacity = 0;
  if (showStar) { newStar.position.set(camera.position.x + 420, camera.position.y + 520, camera.position.z - 380); newStarGlow.position.copy(newStar.position); newStar.material.opacity = 0.95; newStarGlow.material.opacity = 0.25 + Math.sin(time * 3) * 0.15; }
  if (story.healed && !mm.stage && started && !cine) { mm.starT += dt; if (mm.starT > 12) { startMegaMission(); setTimeout(() => toast('⭐ A NEW STAR is in the sky... and it is getting brighter. Something is coming. Find the MEGA MECH!', 8), 10500); } }
  aegis.ringG.rotation.y += dt * 0.15; aegis.blinkers.forEach((b, i) => b.visible = Math.sin(time * 4 + i) > 0);
  megaParts.forEach(p => { if (p.g.visible) p.g.children[p.g.children.length - 1].material.opacity = 0.18 + Math.sin(time * 3) * 0.1; });
  if (cine && cine.kind === 'megarepair') {
    const T = (cine.t += dt), at = s => T >= s && cine.step < s;
    const k = Math.min(1, Math.max(0, (T - 3) / 8)); mech.group.scale.setScalar(0.01 + k * 5); mech.group.position.y = SPACE_Y + 0.7;
    if (T > 3 && T < 11 && Math.floor(T * 3) !== Math.floor((T - dt) * 3)) { const a = rand(0, 6.3); boom(new THREE.Vector3(aegis.pad.x + Math.sin(a) * 12, SPACE_Y + rand(5, 70), aegis.pad.z + Math.cos(a) * 12), 1.2); }
    if (at(3)) { cine.step = 3; setCine(true, 'The robot arms weld the ARM, the HEAD, the CHEST and the LEGS together...'); }
    if (at(11)) { cine.step = 11; setCine(true, 'The MEGA MECH is REPAIRED. Five times bigger than the Striker Titan.'); playRoar(0.6); roarShake = 1; flash(200); }
    if (at(16)) { cine.step = 16; setCine(true, 'A drop drone carries it down to Earth...'); }
    if (at(20)) { cine.step = 20; cine = null; setCine(false); mm.stage = 3; parkMega(); toast('🤖 The MEGA MECH is on Earth next to the rocket pad! Fly home and press E to pilot it. (Its camera is HIGH up!)', 9);
      if (!seenDeep.has('megamech')) { seenDeep.add('megamech'); FACTS.push({ title: '🤖 The Mega Mech', text: 'The Mega Mech is 5 times taller than the Striker Titan. But if you make something 5 times taller, it gets 5 x 5 x 5 = <b>125 times heavier</b>! That is called the <b>square-cube law</b>, and it is why real giant animals need super thick legs, like elephants.' }); factsKnown = FACTS.length; } }
  }
}

// ---------------------------------------------------------------- THE WALKING HIVE (Patrick, Dec 13)
const hive = { state: 'none', t: 0, pos: new THREE.Vector3(), yaw: 0, walk: 0, spitT: 3, eyeT: 5, infectT: 0, hurtMsgT: 0, waitT: 0, pool: null, g: null };
function makeHive() {
  const S = WH.size, g = new THREE.Group(), L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', flatShading: true });
  const skin = L('#3a2a3a'), skin2 = L('#5a3a4a'), redGlow = new THREE.MeshBasicMaterial({ color: '#ff2a3a' }), hole = new THREE.MeshBasicMaterial({ color: '#1a0508' });
  const body = new THREE.Mesh(new THREE.SphereGeometry(9, 18, 12), skin); body.scale.set(1.2, 0.8, 1.4); body.position.y = 13; g.add(body);
  const hump = new THREE.Mesh(new THREE.SphereGeometry(6, 14, 10), skin2); hump.position.set(0, 19, -2); g.add(hump);
  const holes = [];
  for (let i = 0; i < 9; i++) { const a = rand(-1.3, 1.3), b = rand(0.25, 1.1), r = 9.6, x = Math.sin(a) * Math.cos(b) * r * 1.1, y = 13 + Math.sin(b) * r * 0.8, z = Math.cos(a) * Math.cos(b) * r * 1.2 - 3;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.35, 6, 12), redGlow), h = new THREE.Mesh(new THREE.CircleGeometry(1, 12), hole); rim.position.set(x, y, z); h.position.set(x, y, z); rim.lookAt(x * 2, y * 2 - 13, z * 2); h.lookAt(x * 2, y * 2 - 13, z * 2); g.add(rim, h); holes.push(rim); }
  // the giant EYE
  const eye = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 12), L('#f0e8d8')); eye.position.set(0, 14, 11.5); g.add(eye);
  const iris = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 8), redGlow); iris.position.set(0, 14, 14.2); g.add(iris);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 6), hole); pupil.position.set(0, 14, 15.6); g.add(pupil);
  for (const sx of [-1, 1]) { const lid = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 3), skin2); lid.position.set(sx * 0.3, 17.4, 12); lid.rotation.z = sx * 0.2; g.add(lid); }
  // dripping tendrils
  for (let i = 0; i < 10; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.5, rand(3, 6), 5), skin2); t.rotation.x = Math.PI; t.position.set(rand(-8, 8), 7, rand(-9, 9)); g.add(t); }
  // 4 legs
  const legs = [];
  for (const [lx, lz] of [[-8, 8], [8, 8], [-8, -8], [8, -8]]) { const leg = new THREE.Group(); const up = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.4, 9, 8), skin); up.position.y = -4.5; const lo = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, 6, 8), skin2); lo.position.y = -10; const foot = new THREE.Mesh(new THREE.SphereGeometry(2.4, 8, 6), skin); foot.scale.y = 0.5; foot.position.y = -13; leg.add(up, lo, foot); leg.position.set(lx, 13, lz); g.add(leg); legs.push(leg); }
  g.scale.setScalar(S * 0.8); g.visible = false; scene.add(g);
  return { g, legs, holes, iris, eye };
}
function summonHive() {
  if (!hive.g) Object.assign(hive, makeHive());
  // pick a spot in the sea, close to Jack
  let best = null;
  for (let a = 0; a < 72; a++) for (const r of [500, 600, 700, 850]) { const x = Math.sin(a / 72 * Math.PI * 2) * r, z = Math.cos(a / 72 * Math.PI * 2) * r; if (heightAt(x, z) < WATER_Y - 6 && Math.hypot(x - VOLCANO.x, z - VOLCANO.z) > 450) { const d = Math.hypot(x - jack.pos.x, z - jack.pos.z); if (!best || d < best.d) best = { x, z, d }; } }
  if (!best) best = { x: jack.pos.x + 300, z: jack.pos.z };
  hive.pos.set(best.x, WATER_Y - 70, best.z); hive.yaw = Math.atan2(jack.pos.x - best.x, jack.pos.z - best.z); hive.state = 'red'; hive.t = 0;
  if (!hive.pool) { hive.pool = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#a0101a', transparent: true, opacity: 0.8, depthWrite: false })); hive.pool.rotation.x = -Math.PI / 2; scene.add(hive.pool); }
  hive.pool.position.set(best.x, WATER_Y + 0.3, best.z); hive.pool.scale.setScalar(1); hive.pool.visible = true;
  cine = { kind: 'hive', t: 0, x: best.x, z: best.z }; setCine(true, 'Something is wrong with the sea...');
}
function hitHive(b) {
  if (hive.state !== 'walk') return false;
  const p = b.mesh.position; if (Math.hypot(p.x - hive.pos.x, p.z - hive.pos.z) > 11 * WH.size * 0.8 || p.y > hive.pos.y + 22 * WH.size * 0.8) return false;
  if (hive.hurtMsgT <= 0) { hive.hurtMsgT = 6; toast('🐙 Your blasts barely hurt THE WALKING HIVE! LURE it to the VOLCANO 🌋 (orange dot on the radar)!', 4); }
  return true;
}
function updateHive(dt, time) {
  if (hive.state === 'none') { if (mm.stage === 3 && started && !cine) { hive.waitT += dt; if (hive.waitT > WH.arrivesAfter) summonHive(); } return; }
  if (hive.state === 'done' || !hive.g) return;
  const S = WH.size * 0.8, ocean = wasteRefs.ocean;
  hive.hurtMsgT -= dt; hive.t += dt;
  if (hive.state === 'red' || hive.state === 'rise') {
    const T = hive.t; if (cine && cine.kind === 'hive') cine.t = T;
    hive.pool.scale.setScalar(Math.min(260, 10 + T * 40)); if (ocean) ocean.material.color.set('#2a7fb8').lerp(new THREE.Color('#7a1a2a'), Math.min(0.7, T / 6));
    if (T > 3 && cine && !cine.s1) { cine.s1 = true; setCine(true, 'The WATER is turning RED...'); }
    if (T > 6 && hive.state === 'red') { hive.state = 'rise'; hive.g.visible = true; setCine(true, '...and THE WALKING HIVE comes out of the sea!'); playRoar(0.8); roarShake = 2; }
    if (hive.state === 'rise') { const k = Math.min(1, (T - 6) / 5); hive.pos.y = WATER_Y - 70 + k * 70; hive.g.position.copy(hive.pos); hive.g.rotation.y = hive.yaw; hive.legs.forEach((l, i) => l.rotation.x = Math.sin(T * 3 + i) * 0.3);
      if (T > 12) { hive.state = 'walk'; cine = null; setCine(false); toast('🐙 THE WALKING HIVE! It spits INFECTION from its holes and its EYE. Shooting barely hurts it... LURE it to the VOLCANO 🌋!', 9);
        if (!seenDeep.has('hive')) { seenDeep.add('hive'); FACTS.push({ title: '🐙 The Walking Hive', text: 'Real <b>red tides</b> happen when tiny ocean plants called <b>algae</b> grow so fast that the water turns red or brown. Some of them make poisons that can hurt fish. And volcano fact: lava can be over <b>1,100 degrees Celsius</b>, about 5 times hotter than a pizza oven.' }); factsKnown = FACTS.length; } } }
    return;
  }
  if (ocean) ocean.material.color.set('#7a1a2a').lerp(new THREE.Color('#2a7fb8'), 0);
  if (hive.state === 'burn') {
    const T = (cine.t += dt); hive.pos.y -= dt * 4; hive.g.position.copy(hive.pos); hive.g.rotation.z = Math.sin(T * 6) * 0.08;
    if (Math.floor(T * 4) !== Math.floor((T - dt) * 4)) boom(hive.pos.clone().add(new THREE.Vector3(rand(-15, 15), rand(5, 25), rand(-15, 15))), 8);
    if (T > 2 && !cine.s1) { cine.s1 = true; setCine(true, 'THE WALKING HIVE falls into the LAVA!'); playRoar(1); roarShake = 2.5; }
    if (T > 7 && !cine.s2) { cine.s2 = true; setCine(true, 'The heat burns away the infection. The sea turns blue again.'); }
    if (T > 11) { hive.state = 'done'; hive.g.visible = false; hive.pool.visible = false; if (ocean) ocean.material.color.set('#2a7fb8'); cine = null; setCine(false); jack.samples += 20; toast('🌋 You beat THE WALKING HIVE! +20 samples.', 7); }
    return;
  }
  // WALK toward Jack, spit infection, infect things around it
  hive.pool.scale.setScalar(Math.max(1, hive.pool.scale.x - dt * 30)); if (hive.pool.scale.x <= 1.5) hive.pool.visible = false;
  if (ocean) ocean.material.color.set('#5a1a2a');
  const dx = jack.pos.x - hive.pos.x, dz = jack.pos.z - hive.pos.z, d = Math.hypot(dx, dz), want = Math.atan2(dx, dz);
  const canHunt = !jack.inSpace && !jack.inSea && !jack.dead;
  if (canHunt) hive.yaw += (((want - hive.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 1.5);
  const sp = canHunt && d > 25 ? WH.speed : 0;
  hive.pos.x += Math.sin(hive.yaw) * sp * dt; hive.pos.z += Math.cos(hive.yaw) * sp * dt; hive.pos.y = Math.max(heightAt(hive.pos.x, hive.pos.z), WATER_Y - 12);
  hive.walk += sp * dt * 0.25; hive.legs.forEach((l, i) => l.rotation.x = Math.sin(hive.walk + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.4);
  hive.g.position.set(hive.pos.x, hive.pos.y + Math.abs(Math.sin(hive.walk)) * 1.2, hive.pos.z); hive.g.rotation.y = hive.yaw;
  hive.holes.forEach((h, i) => h.scale.setScalar(1 + Math.sin(time * 5 + i) * 0.25)); hive.iris.scale.setScalar(1 + Math.sin(time * 3) * 0.1);
  if (canHunt && d < 200) {
    if ((hive.spitT -= dt) <= 0) { hive.spitT = 2.2; const h = hive.holes[Math.floor(rand(0, hive.holes.length))]; enemyShot(h.getWorldPosition(new THREE.Vector3()), new THREE.Vector3(jack.pos.x + rand(-4, 4), jack.pos.y, jack.pos.z + rand(-4, 4)), 40, '#c02060', 1.3, WH.spitDamage, 25); }
    if ((hive.eyeT -= dt) <= 0) { hive.eyeT = 4; enemyShot(hive.iris.getWorldPosition(new THREE.Vector3()), new THREE.Vector3(jack.pos.x, jack.pos.y + 1, jack.pos.z), 70, '#ff2a3a', 1.8, WH.eyeDamage); }
  }
  if ((hive.infectT += dt) > WH.infectEvery) { hive.infectT = 0; const a = rand(0, 6.3); makeInfected(hive.pos.x + Math.sin(a) * 35, hive.pos.z + Math.cos(a) * 35); toast('🔴 The Walking Hive INFECTED an animal!', 2.5); }
  if (d > 220 && canHunt && Math.random() < dt * 0.1) toast('🐙 The Walking Hive is following you... lead it to the VOLCANO 🌋!', 3);
  // the VOLCANO
  if (Math.hypot(hive.pos.x - VOLCANO.x, hive.pos.z - VOLCANO.z) < WH.volcanoReach) { hive.state = 'burn'; cine = { kind: 'hiveburn', t: 0 }; setCine(true, 'The Walking Hive steps onto the VOLCANO...'); }
}

// ---------------------------------------------------------------- COOPER'S MESSAGE (Patrick, Dec 13)
// "Jack decodes a message to find that Cooper is still alive. In a city where a planet ship has crashed. Nobody knows what lies inside it."
const cp = { stage: 0, waitT: 0, x: 0, z: 0, boss: null, shotT: 2, stompT: 0, hurtMsg: 0 };
{
  let spot = null;
  for (let a = 0; a < 90 && !spot; a++) for (const r of [430, 380, 480, 330]) { const ang = a * 0.7, x = Math.round(Math.cos(ang) * r), z = Math.round(Math.sin(ang) * r), bm = biomeAt(x, z);
    if ((bm === 'plains' || bm === 'desert') && Math.hypot(x - VOLCANO.x, z - VOLCANO.z) > 260 && Math.hypot(x - fm.camp.x, z - fm.camp.z) > 150 && !triZones.some(t => Math.hypot(t.x - x, t.z - z) < 160) && heightAt(x, z) > WATER_Y + 2) { spot = [x, z]; break; } }
  [cp.x, cp.z] = spot || [-420, 200];
  const city = new THREE.Group(), y0 = heightAt(cp.x, cp.z);
  const conc = new THREE.MeshLambertMaterial({ color: '#5a5a60', flatShading: true }), burnt = new THREE.MeshLambertMaterial({ color: '#2e2a28', flatShading: true }), win = new THREE.MeshBasicMaterial({ color: '#1a1a1a' });
  for (let i = 0; i < 26; i++) { const a = rand(0, 6.3), r = rand(70, 150), x = cp.x + Math.sin(a) * r, z = cp.z + Math.cos(a) * r, h = rand(10, 45), w = rand(8, 16);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), i % 3 ? conc : burnt); b.position.set(x, heightAt(x, z) + h / 2 - 2, z); b.rotation.set(rand(-0.12, 0.12), rand(0, 3), rand(-0.12, 0.12)); city.add(b);
    for (let k = 0; k < 3; k++) { const wn = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 1.2, w * 0.6), win); wn.position.set(0, -h / 2 + 4 + k * h / 4, 0); b.add(wn); }
    if (i % 2) for (let k = 0; k < 5; k++) { const r2 = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(1, 3)), conc); r2.position.set(x + rand(-10, 10), heightAt(x, z) + 0.6, z + rand(-10, 10)); city.add(r2); } }
  scene.add(city);
  // the CRASHED PLANET SHIP (KBS look: hull, deck, belly, command tower, armor plates, guns, blue engines, rows of blue windows) broken in two
  const hull = new THREE.MeshLambertMaterial({ color: '#4a5260', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#2c3038', flatShading: true }), blue = new THREE.MeshBasicMaterial({ color: '#3a7a9a' }), lightM = new THREE.MeshBasicMaterial({ color: '#7a6a4a' });
  const half = (len, tilt, dx, front) => { const g = new THREE.Group(), box = (w, h, d, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); g.add(o); return o; };
    box(135, 30, len, hull, 0, 0, 0); box(129, 1, len - 6, dark, 0, 15.5, 0); box(75, 24, len * 0.45, hull, 0, -25, 0);
    if (front) { const tw = box(36, 39, 60, hull, 33, 34, len * 0.2); tw.rotation.z = 0.25; for (let i = 0; i < 4; i++) { const gun = box(4.5, 4.5, 40, dark, (i % 2 ? 1 : -1) * 45, 19, -len / 2 + 25 + i * 30); gun.rotation.set(0.3, 0.2, 0.4); } }
    for (let i = 0; i < 4; i++) box(105, 9, 18, dark, 0, -6, -len / 2 + 15 + i * (len / 4));
    for (let i = 0; i < Math.floor(len / 12); i++) for (const sx of [-1, 1]) box(0.4, 1.2, 7.5, blue, sx * 67.8, 6 - (i % 3) * 6, -len / 2 + 6 + i * 11);
    for (let i = 0; i < Math.floor(len / 22); i++) for (const sx of [-1, 1]) box(2.4, 1, 2.4, lightM, sx * 63, 16, -len / 2 + 8 + i * 22);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(10, 13, 6, 14), blue); e.position.set(sx * 50, -18, front ? -len * 0.3 : len * 0.3); g.add(e); }
    // jagged broken edge
    for (let i = 0; i < 12; i++) { const j = box(rand(6, 18), rand(6, 26), rand(4, 12), dark, rand(-60, 60), rand(-14, 14), (front ? 1 : -1) * len / 2); j.rotation.set(rand(-0.5, 0.5), rand(-0.5, 0.5), rand(-0.5, 0.5)); }
    g.rotation.set(tilt, 0, front ? 0.12 : -0.18); g.position.set(cp.x + dx, y0 + (front ? 14 : 8), cp.z + (front ? -70 : 80)); scene.add(g); return g; };
  cp.front = half(150, -0.16, 0, true); cp.back = half(110, 0.2, 10, false);
  // smoke columns
  cp.smoke = []; for (let i = 0; i < 5; i++) { const sm = new THREE.Mesh(new THREE.SphereGeometry(6, 8, 6), new THREE.MeshLambertMaterial({ color: '#3a3a3a', transparent: true, opacity: 0.55 })); sm.userData = { bx: cp.x + rand(-50, 50), bz: cp.z + rand(-110, 110), k: rand(0, 1) }; scene.add(sm); cp.smoke.push(sm); }
  // the dark opening between the two halves (where the mech and Cooper are)
  const floor = new THREE.Mesh(new THREE.CircleGeometry(28, 24), new THREE.MeshBasicMaterial({ color: '#2a1a1a', transparent: true, opacity: 0.7, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.set(cp.x, y0 + 0.3, cp.z + 5); scene.add(floor);
  cp.inside = new THREE.Vector3(cp.x, y0, cp.z + 5);
  cp.glow = new THREE.PointLight('#ff3030', 0, 60, 2); cp.glow.position.set(cp.x, y0 + 8, cp.z + 5); scene.add(cp.glow);
}
function makeCooperMech() {
  const g = new THREE.Group(), L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', flatShading: true });
  const plate = L('#6a7a8a'), dark = L('#2a2e36'), inf = L('#a01020', '#600008'), red = new THREE.MeshBasicMaterial({ color: '#ff2a2a' });
  const box = (w, h, d, m, x, y, z, p = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); p.add(b); return b; };
  box(6, 2.5, 4, dark, 0, 11, 0); box(9, 8, 6, plate, 0, 16.5, 0); box(4, 3, 3.5, plate, 0, 22, 0); box(3.4, 0.7, 0.3, red, 0, 22.3, 1.8);
  const legs = [], arms = [];
  for (const sx of [-1, 1]) { const leg = new THREE.Group(); leg.position.set(sx * 2.4, 11, 0); box(2.6, 5.5, 2.8, plate, 0, -2.7, 0, leg); box(2.2, 5.5, 2.4, dark, 0, -7.5, 0, leg); box(3.4, 1.2, 4.6, plate, 0, -10.4, 0.6, leg); g.add(leg); legs.push(leg);
    const arm = new THREE.Group(); arm.position.set(sx * 6, 19.5, 0); box(2.4, 7, 2.4, dark, 0, -3.5, 0, arm); box(3, 3, 3, plate, 0, -7.6, 0.3, arm); g.add(arm); arms.push(arm); }
  // the red INFECTION growing on it
  for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(rand(0.8, 1.8), 7, 5), inf); b.position.set(rand(-4.5, 4.5), rand(4, 21), rand(-3, 3.2)); g.add(b); }
  for (let i = 0; i < 8; i++) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.3, rand(3, 7), 0.3), red); v.position.set(rand(-4.4, 4.4), rand(12, 20), 3.05); v.rotation.z = rand(-0.6, 0.6); g.add(v); }
  g.scale.setScalar(1.4); scene.add(g);
  return { g, legs, arms, hp: CP.mechHealth, yaw: 0, walk: 0, dead: false, deadT: 0, pos: new THREE.Vector3() };
}
function cooperMessage() {
  cp.stage = 1; cine = { kind: 'coopermsg', t: 0, step: -1 }; setCine(true, '📡 Jack picks up a strange signal... DECODING...');
}
function cooperLoad(st) { cp.stage = st >= 2 ? (st >= 3 ? 3 : 1) : st; if (cp.stage === 3) { cp.boss = makeCooperMech(); cp.boss.dead = true; cp.boss.deadT = 99; cp.boss.pos.copy(cp.inside); cp.boss.g.position.copy(cp.inside); cp.boss.g.rotation.x = 0.5; } }
function hitCooper(b) {
  const B = cp.boss; if (!B || B.dead || cp.stage !== 2) return false; const p = b.mesh.position;
  if (Math.hypot(p.x - B.pos.x, p.z - B.pos.z) < 8 && p.y < B.pos.y + 33) { B.hp -= b.dmg; if (B.hp <= 0) { B.dead = true; B.deadT = 0; cine = { kind: 'cooperend', t: 0, step: -1 }; setCine(true, 'The infected mech falls to its knees...'); roarShake = 1.5; } return true; }
  return false;
}
function updateCooper(dt, time) {
  if (!cp.stage) { if (hive.state === 'done' && started && !cine) { cp.waitT += dt; if (cp.waitT > CP.messageAfter) cooperMessage(); } }
  cp.smoke.forEach(sm => { const u = sm.userData; u.k = (u.k + dt * 0.12) % 1; sm.position.set(u.bx + u.k * 10, heightAt(u.bx, u.bz) + 20 + u.k * 90, u.bz); sm.scale.setScalar(1 + u.k * 3); sm.material.opacity = 0.55 * (1 - u.k); });
  if (cine && cine.kind === 'coopermsg') {
    const T = (cine.t += dt), lines = [[3, '📡 "If anyone is seeing this... I am pilot COOPER."'], [7, '📡 "I am still alive... just hurt."'], [11, '📡 COORDINATES RECEIVED. A hidden city... where a PLANET SHIP crashed.'], [15, 'Nobody knows what lies inside it...']];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); }
    if (T > 19) { cine = null; setCine(false); toast('📡 Find Cooper! Go to the crashed PLANET SHIP (red dot on the radar).', 8);
      if (!seenDeep.has('signal')) { seenDeep.add('signal'); FACTS.push({ title: '📡 Secret Codes', text: 'People have sent secret messages in code for thousands of years. In <b>Morse code</b>, every letter is a pattern of short and long beeps: <b>S O S</b> is · · · — — — · · ·, the most famous call for help in the world.' }); factsKnown = FACTS.length; } }
    return;
  }
  if (cp.stage === 1 && !jack.inSpace && !jack.inSea && Math.hypot(jack.pos.x - cp.inside.x, jack.pos.z - cp.inside.z) < 45 && !cine) {
    cp.stage = 2; cp.boss = makeCooperMech(); cp.boss.pos.copy(cp.inside); cp.boss.yaw = Math.atan2(jack.pos.x - cp.inside.x, jack.pos.z - cp.inside.z); cp.boss.g.position.copy(cp.inside); cp.boss.g.rotation.y = cp.boss.yaw;
    cine = { kind: 'cooperfind', t: 0, step: -1 }; setCine(true, 'Inside the crashed Planet Ship... there is a MECH.');
  }
  cp.glow.intensity = cp.stage === 2 ? 2 + Math.sin(time * 4) : 0;
  const B = cp.boss; if (!B) return;
  if (cine && cine.kind === 'cooperfind') {
    const T = (cine.t += dt);
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'It is COOPER! He is alive...'); }
    if (T >= 8 && cine.step < 8) { cine.step = 8; setCine(true, '...but he is INFECTED. The red infection controls his mech!'); playRoar(0.6); roarShake = 1; }
    if (T > 12) { cine = null; setCine(false); toast('🔴 Cooper&#39;s mech is INFECTED and attacking! Blast the mech (not Cooper) to stop it!', 7); }
    return;
  }
  if (cine && cine.kind === 'cooperend') {
    const T = (cine.t += dt); B.g.rotation.x = Math.min(0.5, T * 0.3); B.g.position.y = B.pos.y - Math.min(4, T * 2);
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'The mech goes quiet. Cooper is safe inside... but he is still INFECTED.'); }
    if (T >= 9 && cine.step < 9) { cine.step = 9; setCine(true, 'TO BE CONTINUED...'); }
    if (T > 13) { cine = null; setCine(false); cp.stage = 3; jack.samples += 10; toast('📡 You found Cooper and stopped his infected mech! +10 samples. Cooper is still infected... TO BE CONTINUED. Something is left inside the Planet Ship: look around.', 9); }
    return;
  }
  if (cp.stage !== 2 || B.dead) return;
  const dx = jack.pos.x - B.pos.x, dz = jack.pos.z - B.pos.z, d = Math.hypot(dx, dz); B.yaw = Math.atan2(dx, dz);
  const sp = d > 22 && d < 220 ? 8 : 0; B.pos.x += Math.sin(B.yaw) * sp * dt; B.pos.z += Math.cos(B.yaw) * sp * dt; B.pos.y = heightAt(B.pos.x, B.pos.z);
  B.walk += sp * dt * 0.35; B.legs.forEach((l, i) => l.rotation.x = Math.sin(B.walk + i * Math.PI) * 0.45); B.arms.forEach((a, i) => a.rotation.x = -0.9 + Math.sin(time * 2 + i) * 0.1);
  B.g.position.copy(B.pos); B.g.rotation.y = B.yaw;
  if (d < 200 && !jack.dead && (cp.shotT -= dt) <= 0) { cp.shotT = 1.5; const from = new THREE.Vector3(Math.sin(B.yaw) * 6, 26, Math.cos(B.yaw) * 6).add(B.pos); enemyShot(from, new THREE.Vector3(jack.pos.x, jack.pos.y + 1, jack.pos.z), 80, '#ff2a2a', 0.7, CP.laserDamage); }
  if (d < 14 && (cp.stompT -= dt) <= 0) { cp.stompT = 2; hurtJack(CP.stompDamage); roarShake = 0.6; boom(B.pos.clone().setY(B.pos.y + 1), 3); toast('💥 STOMP!', 1.2); }
}

// ---------------------------------------------------------------- THE NEW WORLD + TRIPOBES (Patrick, Dec 14)
// "We got through the portal and now there's a big world filled with grass... we're detecting TRIPOBES. Tripobes carry tripods." Jack gets captured and almost destroyed.
const nw = { stage: 0, built: false, probes: [], tris: [], t: 0, retPortal: null };
function buildNewWorld() {
  if (nw.built) return; nw.built = true;
  const N = 90, size = NW.R * 2 + 100, geo = new THREE.PlaneGeometry(size, size, N, N); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, cols = [], c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + NW.x, z = pos.getZ(i) + NW.z, h = heightAt(x, z); pos.setY(i, h); c.setHSL(0.27 + Math.sin(x * 0.05) * 0.02, 0.55, 0.3 + (h - 6) * 0.008 + Math.random() * 0.03); cols.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.position.set(NW.x, 0, NW.z); ground.receiveShadow = true; scene.add(ground);
  // LOTS of grass
  const blade = new THREE.ConeGeometry(0.25, 1.8, 3), gm = new THREE.MeshLambertMaterial({ color: '#4caa3a' }), inst = new THREE.InstancedMesh(blade, gm, 4000), m4 = new THREE.Matrix4();
  for (let i = 0; i < 4000; i++) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * (NW.R - 40), x = NW.x + Math.cos(a) * r, z = NW.z + Math.sin(a) * r; m4.makeRotationY(Math.random() * 3); m4.setPosition(x, heightAt(x, z) + 0.8, z); inst.setMatrixAt(i, m4); }
  scene.add(inst);
  for (let i = 0; i < 40; i++) { const a = Math.random() * 6.3, r = rand(60, NW.R - 50), x = NW.x + Math.cos(a) * r, z = NW.z + Math.sin(a) * r, t = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 8, 6), new THREE.MeshLambertMaterial({ color: '#6a4a2a' })); t.position.set(x, heightAt(x, z) + 4, z); const top = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), new THREE.MeshLambertMaterial({ color: '#3a8a2a', flatShading: true })); top.position.y = 5; t.add(top); scene.add(t); }
  // the way home
  const ring = new THREE.Mesh(new THREE.TorusGeometry(10, 1.6, 8, 28), new THREE.MeshLambertMaterial({ color: '#3a3a44' })), fill = new THREE.Mesh(new THREE.CircleGeometry(9, 28), new THREE.MeshBasicMaterial({ color: '#4affd0', side: THREE.DoubleSide, transparent: true, opacity: 0.7 }));
  const y = heightAt(NW.x, NW.z - 20); ring.position.set(NW.x, y + 12, NW.z - 20); fill.position.copy(ring.position); scene.add(ring, fill); nw.retPortal = ring.position;
}
function goNewWorld() { buildNewWorld(); jack.inSpace = false; jack.pos.set(NW.x, heightAt(NW.x, NW.z + 5) + 1, NW.z + 5); jack.vel.set(0, 0, 0); flash(500);
  if (nw.stage === 0) { nw.stage = 1; nw.t = 0; cine = { kind: 'nw', t: 0, step: -1 }; setCine(true, 'Alright crew, we got through the portal...'); } }
function nearNWPortalHome() { return nw.built && nw.retPortal && !cine && Math.hypot(jack.pos.x - nw.retPortal.x, jack.pos.z - nw.retPortal.z) < 12 && nw.stage !== 2; }
function nearWKPortalGo() { return wk.stage === 3 && !jack.inSpace && !cine && Math.hypot(jack.pos.x - wk.px, jack.pos.z - wk.pz) < 14; }
function dropTripobes() {
  nw.stage = 2; nw.probes = []; nw.tris.forEach(t => { tzHideIK(t); scene.remove(t.g); }); nw.tris = [];
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 1, r = 110, x = NW.x + Math.cos(a) * r, z = NW.z + Math.sin(a) * r, g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(6, 12, 4, 10), new THREE.MeshLambertMaterial({ color: '#3a3d46', flatShading: true })); g.add(body);
    const glow = new THREE.Mesh(new THREE.ConeGeometry(5, 16, 10), new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0.8 })); glow.position.y = 16; g.add(glow);
    for (let k = 0; k < 3; k++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.6, 8, 4), new THREE.MeshLambertMaterial({ color: '#22252c' })); fin.rotation.y = k * 2.1; fin.position.set(Math.cos(k * 2.1) * 6, -6, Math.sin(k * 2.1) * 6); g.add(fin); }
    g.position.set(x, 400 + i * 120, z); scene.add(g); nw.probes.push({ g, glow, x, z, landed: false, openT: 0 }); }
}
function hitNW(b) {
  if (nw.stage !== 2) return false; const p = b.mesh.position;
  for (const t of nw.tris) { if (t.dead) continue; const hp = t.head.getWorldPosition(new THREE.Vector3());
    if (p.distanceTo(hp) < 14) { if (t.shieldHits > 0) { t.shieldHits--; boom(p.clone(), 3); if (t.shieldHits <= 0) { t.shield.visible = false; toast('🛡️ SHIELD DOWN! Hit it again for the NUKE!', 3); } }
      else { t.dead = true; t.deadT = 0; tzHideIK(t); flash(400); roarShake = 2; for (let i = 0; i < 5; i++) boom(hp.clone().add(new THREE.Vector3(rand(-10, 10), rand(-6, 10), rand(-10, 10))), 14); jack.samples += 8; toast('☢️ NUKE! One tripod down.', 4); }
      return true; } }
  return false;
}
function updateNewWorld(dt, time) {
  if (cine && cine.kind === 'nw') { const T = (cine.t += dt), lines = [[3, '...and now there is a BIG WORLD, filled with GRASS. Hopefully the tripods did not find it.'], [8, 'Wait... we are detecting TRIPOBES inside the system.'], [11.5, 'Tripobes? Oh no. That can&#39;t be bad. Bad, right?'.replace(/&#39;/g, '’')], [15, 'Oh, that&#39;s BAD. Tripobes CARRY TRIPODS. Well... that&#39;s great.'.replace(/&#39;/g, '’')]];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); if (at === 8) playSiren && playSiren(); }
    if (T > 19) { cine = null; setCine(false); dropTripobes(); toast('☄️ TRIPOBES are falling! Each one carries a TRIPOD. Shield cannon, then NUKE!', 7); } return; }
  if (cine && cine.kind === 'nwcap') { const T = (cine.t += dt), t = nw.capBy;
    if (t && T < 6) { const hp = t.head.getWorldPosition(new THREE.Vector3()); jack.pos.lerp(new THREE.Vector3(hp.x, hp.y - 6, hp.z), dt * 1.5); jack.vel.set(0, 0, 0); if (nw.cage) nw.cage.position.set(jack.pos.x, jack.pos.y + 1.5, jack.pos.z); }
    if (T > 4 && cine.step < 4) { cine.step = 4; setCine(true, 'The tripod squeezes the cage... Jack is almost DESTROYED!'); roarShake = 1.5; jack.hurtFlash = 1; }
    if (T > 8 && cine.step < 8) { cine.step = 8; setCine(true, 'TO BE CONTINUED...'); }
    if (T > 12) { cine = null; setCine(false); nw.stage = 3; if (nw.cage) scene.remove(nw.cage); nw.tris.forEach(t => { tzHideIK(t); t.g.visible = false; t.dead = true; }); jack.pos.set(NW.x, heightAt(NW.x, NW.z + 5) + 1, NW.z + 5); jack.health = Math.max(5, jack.maxHealth * 0.1); jack.samples += 30; if (tp.stage === 0) tp.pendT = 6; toast('🕸️ Jack was CAPTURED and almost destroyed... but he is still alive (10% health). +30 samples. The portal home is here.', 9); } return; }
  if (nw.stage !== 2) return;
  for (const pr of nw.probes) { if (pr.landed) { if (pr.openT >= 0) { pr.openT += dt; if (pr.openT > 1.2) { pr.openT = -1; const t = makeSharpTri(); t.pos.set(pr.x + 6, heightAt(pr.x + 6, pr.z), pr.z); nw.tris.push(t); boom(new THREE.Vector3(pr.x, heightAt(pr.x, pr.z) + 8, pr.z), 8); toast('🔺 A TRIPOD climbs out of the TRIPOBE!', 3); } } continue; }
    const gy = heightAt(pr.x, pr.z) + 10; pr.g.position.y -= dt * 90; pr.g.rotation.y += dt; pr.glow.material.opacity = 0.6 + Math.random() * 0.4;
    if (pr.g.position.y <= gy) { pr.g.position.y = gy; pr.landed = true; pr.glow.visible = false; boom(pr.g.position.clone(), 12); roarShake = 1.2; flash(120); } }
  const alive = nw.tris.filter(t => !t.dead);
  for (const t of nw.tris) { if (t.dead) { t.deadT += dt; t.g.position.y -= dt * 6; t.g.rotation.z = Math.min(1.3, t.deadT); if (t.deadT > 6) t.g.visible = false; continue; }
    const dx = jack.pos.x - t.pos.x, dz = jack.pos.z - t.pos.z, d = Math.hypot(dx, dz) || 1; if (d > 25) { t.pos.x += dx / d * 7 * dt; t.pos.z += dz / d * 7 * dt; } t.pos.y = heightAt(t.pos.x, t.pos.z); t.yaw = Math.atan2(dx, dz); t.g.rotation.y = t.yaw; tzWalk(t, dt);
    if (!jack.dead && d < 120 && (t.cool -= dt) <= 0) { t.cool = WK.shotEvery; enemyShot(t.head.getWorldPosition(new THREE.Vector3()), jack.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 90, '#ff3030', 0.7, WK.laserDamage); } }
  // Jack gets CAPTURED: when only one tripod is left, it grabs him with a cage
  const allOut = nw.probes.length && nw.probes.every(p => p.openT === -1);
  if (allOut && alive.length === 1 && !cine && !jack.dead) { nw.capBy = alive[0]; const cg = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 4, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#ffb02e', wireframe: true })); scene.add(cg); nw.cage = cg;
    cine = { kind: 'nwcap', t: 0, step: -1 }; setCine(true, 'The last tripod drops a CAGE... Jack is CAPTURED!'); playSiren && playSiren(); }
}

// ---------------------------------------------------------------- THE TRIPOD PRISON (Patrick, Dec 14)
// "Jack gets imprisoned in a cave. Then sent to a prison. And gets his mech destroyed" - torn apart by LASERS. Guard: an Ultra Pod Prime from KBS, about to laser Jack, with a lot of lava.
const tp = { stage: 0, pendT: -1, built: false, t: 0, prime: null, pieces: [], beams: [], lava: null, pours: [], charge: null, mechCopy: null, shooter: null, patrolA: 0, fact: false };
const TPC = { x: NW.x - 250, z: NW.z + 150 }, TPP = { x: NW.x + 250, z: NW.z - 150 };
function tpCell() { return { x: TPP.x, z: TPP.z + 30 }; }
function tpBeam(a, b, color, w = 0.35) { const d = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, d, 6), new THREE.MeshBasicMaterial({ color })); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); scene.add(m); return m; }
function makePrime() {
  const p = makeSharpTri(), body = new THREE.MeshLambertMaterial({ color: TPR.primeColor, flatShading: true }), gold = new THREE.MeshLambertMaterial({ color: TPR.crownColor, flatShading: true });
  p.head.children.forEach(c => c.visible = false); p.shield.visible = false; p.legs.forEach(l => l.material = body);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(7, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), body), rim = new THREE.Mesh(new THREE.CylinderGeometry(8, 6.5, 2, 14), new THREE.MeshLambertMaterial({ color: '#1a1222', flatShading: true }));
  const crown = new THREE.Mesh(new THREE.TorusGeometry(7.5, 0.8, 6, 18), gold); crown.rotation.x = Math.PI / 2; crown.position.y = 3.5;
  const eye = new THREE.Mesh(new THREE.SphereGeometry(1.8, 10, 8), new THREE.MeshBasicMaterial({ color: TPR.eyeColor })); eye.position.set(0, -0.3, 7.6);
  p.head.add(dome, rim, crown, eye); p.eye = eye; return p;
}
function buildTripodPrison() {
  if (tp.built) return; tp.built = true; buildNewWorld();
  const rock = new THREE.MeshLambertMaterial({ color: '#4a4440', flatShading: true }), wallM = new THREE.MeshLambertMaterial({ color: '#2a2c33', flatShading: true }), barM = new THREE.MeshLambertMaterial({ color: '#8a8f99' }), lavaM = new THREE.MeshBasicMaterial({ color: '#ff5a1a' });
  // the CAVE: a rock hill, dark inside, bars across the opening
  const cy = heightAt(TPC.x, TPC.z), hill = new THREE.Mesh(new THREE.DodecahedronGeometry(22, 1), rock); hill.scale.set(1.3, 0.8, 1.3); hill.position.set(TPC.x, cy + 4, TPC.z); scene.add(hill);
  const inside = new THREE.Mesh(new THREE.SphereGeometry(16, 12, 8), new THREE.MeshLambertMaterial({ color: '#2a2220', side: THREE.BackSide, flatShading: true })); inside.position.set(TPC.x, cy + 2, TPC.z); scene.add(inside); const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 20), new THREE.MeshLambertMaterial({ color: '#3a322c' })); floor.rotation.x = -Math.PI / 2; floor.position.set(TPC.x, cy + 1.2, TPC.z); scene.add(floor);
  for (let i = -3; i <= 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 8, 5), barM); b.position.set(TPC.x + i * 1.4, cy + 4, TPC.z + 13); scene.add(b); }
  // the PRISON: high wall ring, 4 towers with red lights, a lava moat, 6 barred cells
  const py = heightAt(TPP.x, TPP.z);
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, x = TPP.x + Math.cos(a) * 55, z = TPP.z + Math.sin(a) * 55, w = new THREE.Mesh(new THREE.BoxGeometry(18, 22, 3), wallM); w.position.set(x, heightAt(x, z) + 9, z); w.rotation.y = -a + Math.PI / 2; scene.add(w); }
  tp.towers = [];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, x = TPP.x + Math.cos(a) * 55, z = TPP.z + Math.sin(a) * 55, y = heightAt(x, z), t = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 32, 8), wallM); t.position.set(x, y + 14, z); scene.add(t);
    const l = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); l.position.set(x, y + 31, z); scene.add(l); tp.towers.push(new THREE.Vector3(x, y + 30, z)); }
  const moat = new THREE.Mesh(new THREE.RingGeometry(60, 68, 40), lavaM); moat.rotation.x = -Math.PI / 2; moat.position.set(TPP.x, py + 0.6, TPP.z); scene.add(moat);
  for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + i / 6 * Math.PI * 2, cx = TPP.x + Math.cos(a) * 30, cz = TPP.z + Math.sin(a) * 30, y = heightAt(cx, cz);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(12, 1, 12), wallM); roof.position.set(cx, y + 9, cz); scene.add(roof);
    for (let k = 0; k < 12; k++) { const s = Math.floor(k / 3), off = (k % 3) * 4 - 4, b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 9, 5), barM);
      const ox = s === 0 ? off : s === 1 ? off : s === 2 ? -6 : 6, oz = s === 0 ? -6 : s === 1 ? 6 : off; b.position.set(cx + ox, y + 4.5, cz + oz); scene.add(b); } }
  const lava = new THREE.Mesh(new THREE.CircleGeometry(52, 40), lavaM.clone()); lava.rotation.x = -Math.PI / 2; lava.position.set(TPP.x, py - 3, TPP.z); lava.visible = false; scene.add(lava); tp.lava = lava;
  tp.prime = makePrime(); tp.prime.pos.set(TPP.x, py, TPP.z - 12); if (mr.stage >= 2) { tp.primeDead = true; tp.prime.g.visible = false; }
}
function startTripodPrison() {
  if (tp.stage === 1 || tp.stage === 2) return; buildTripodPrison(); tp.stage = 1; tp.pendT = -1; jack.inSpace = false;
  const x = NW.x + 40, z = NW.z + 40; jack.pos.set(x, heightAt(x, z) + 1, z); jack.vel.set(0, 0, 0);
  const m = mech.group.clone(); m.visible = true; m.scale.setScalar(1); m.position.set(x + 14, heightAt(x + 14, z), z); m.rotation.set(0, -Math.PI / 2, 0); scene.add(m); tp.mechCopy = m; tp.pieces = [];
  const s = makeSharpTri(); s.shield.visible = false; s.pos.set(x + 60, heightAt(x + 60, z + 30), z + 30); s.yaw = Math.atan2(-46, -30); s.g.rotation.y = s.yaw; tp.shooter = s;
  cine = { kind: 'tpmech', t: 0, step: -1 }; setCine(true, 'Jack&#39;s MECH is still here in the new world... but a tripod found it.'.replace(/&#39;/g, '’'));
}
function tpClearBeams() { tp.beams.forEach(b => scene.remove(b)); tp.beams = []; }
function updateTripodPrison(dt, time) {
  if (tp.stage === 3 && !tp.built && inNewWorldAt(jack.pos.x, jack.pos.z)) buildTripodPrison();
  if (tp.pendT >= 0 && !cine) { tp.pendT -= dt; if (tp.pendT < 0) startTripodPrison(); }
  const P = tp.prime, py = heightAt(TPP.x, TPP.z);
  if (cine && cine.kind === 'tpmech') { const T = (cine.t += dt), M = tp.mechCopy, S = tp.shooter; tzWalk(S, dt); tpClearBeams();
    if (T >= 3 && cine.step < 3) { cine.step = 3; setCine(true, 'LASERS! The tripod tears Jack&#39;s MECH APART!'.replace(/&#39;/g, '’')); playSiren && playSiren(); }
    if (T >= 3 && T < 6.5) { const from = S.head.getWorldPosition(new THREE.Vector3()); for (let i = 0; i < 2; i++) tp.beams.push(tpBeam(from, M.position.clone().add(new THREE.Vector3(rand(-3, 3), rand(6, 16), rand(-3, 3))), '#ff3030', 0.4)); roarShake = 0.4; if (Math.random() < 0.3) boom(M.position.clone().add(new THREE.Vector3(rand(-3, 3), rand(5, 16), rand(-3, 3))), 4); }
    if (T >= 6.5 && cine.step < 6.5) { cine.step = 6.5; setCine(true, 'The mech is torn to pieces!'); flash(150); roarShake = 2; boom(M.position.clone().setY(M.position.y + 12), 16);
      tp.pieces = M.children.map(c => ({ c, v: new THREE.Vector3(rand(-8, 8), rand(6, 16), rand(-8, 8)), r: new THREE.Vector3(rand(-4, 4), rand(-4, 4), rand(-4, 4)) })); }
    for (const pc of tp.pieces) { pc.v.y -= 20 * dt; pc.c.position.addScaledVector(pc.v, dt); if (pc.c.position.y < 0.5) { pc.c.position.y = 0.5; pc.v.set(pc.v.x * 0.5, 0, pc.v.z * 0.5); pc.r.multiplyScalar(0.9); } pc.c.rotation.x += pc.r.x * dt; pc.c.rotation.z += pc.r.z * dt; }
    if (T >= 10 && cine.step < 10) { cine.step = 10; setCine(true, 'Jack&#39;s mech is DESTROYED. The tripods take Jack away...'.replace(/&#39;/g, '’')); }
    if (T > 14) { tpClearBeams(); tzHideIK(S); scene.remove(S.g); tp.shooter = null; flash(500); const cy = heightAt(TPC.x, TPC.z); jack.pos.set(TPC.x, cy + 1, TPC.z); jack.vel.set(0, 0, 0);
      cine = { kind: 'tpcave', t: 0, step: -1 }; setCine(true, 'Jack is locked inside a dark CAVE.'); }
    return; }
  if (cine && cine.kind === 'tpcave') { const T = (cine.t += dt); jack.vel.set(0, 0, 0);
    if (T >= 4.5 && cine.step < 4.5) { cine.step = 4.5; setCine(true, 'Footsteps outside... the tripods are coming back for him.'); roarShake = 0.6; }
    if (T >= 8.5 && cine.step < 8.5) { cine.step = 8.5; setCine(true, 'They send Jack to the TRIPOD PRISON.'); }
    if (T > 12) { if (tp.mechCopy) { scene.remove(tp.mechCopy); tp.mechCopy = null; } tp.pieces = []; flash(500); const c = tpCell(); jack.pos.set(c.x, heightAt(c.x, c.z) + 1, c.z); jack.vel.set(0, 0, 0);
      cine = null; setCine(false); tp.stage = 2; tp.t = 0; toast('⛓️ Jack is a PRISONER. THE ULTRA POD PRIME from KBS guards the TRIPOD PRISON.', 8); }
    return; }
  if (cine && cine.kind === 'tpend') { const T = (cine.t += dt), c = tpCell(); jack.vel.set(0, 0, 0);
    const gx = c.x, gz = c.z - 18; P.pos.x += (gx - P.pos.x) * Math.min(1, dt * 0.8); P.pos.z += (gz - P.pos.z) * Math.min(1, dt * 0.8); P.pos.y = heightAt(P.pos.x, P.pos.z); P.yaw = Math.atan2(c.x - P.pos.x, c.z - P.pos.z); P.g.rotation.y = P.yaw; tzWalk(P, dt);
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'Its eye glows PURPLE. It aims its LASER at Jack...'); const ch = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: TPR.eyeColor, transparent: true, opacity: 0.8 })); P.eye.add(ch); tp.charge = ch; playRoar && playRoar(0.5); }
    if (tp.charge) { const s = 1 + Math.min(T - 4, 10) * 0.35 + Math.sin(T * 20) * 0.15; tp.charge.scale.setScalar(s); }
    if (T >= 8 && cine.step < 8) { cine.step = 8; setCine(true, 'And LAVA pours into the prison!'); tp.lava.visible = true; tp.pours = tp.towers.map(v => tpBeam(v, new THREE.Vector3(v.x, py - 1, v.z), '#ff7a1a', 1.6)); roarShake = 1; }
    if (tp.lava.visible) tp.lava.position.y = Math.min(py + TPR.lavaHeight, tp.lava.position.y + dt * 1.6);
    if (T >= 12 && cine.step < 12) { cine.step = 12; setCine(true, 'The Ultra Pod Prime is about to destroy Jack...'); jack.hurtFlash = 1; }
    if (T >= 15.5 && cine.step < 15.5) { cine.step = 15.5; setCine(true, 'TO BE CONTINUED...'); }
    if (T > 19.5) { cine = null; setCine(false); tp.stage = 3; if (tp.charge) { P.eye.remove(tp.charge); tp.charge = null; } tp.pours.forEach(b => scene.remove(b)); tp.pours = []; tp.lava.visible = false; tp.lava.position.y = py - 3;
      jack.pos.set(NW.x, heightAt(NW.x, NW.z + 5) + 1, NW.z + 5); jack.samples += 20;
      if (!tp.fact) { tp.fact = true; FACTS.push({ title: 'Lava', text: 'Real lava is melted rock, from about 700 to 1,200 °C (1,300 to 2,200 °F). Steel melts near 1,400 °C, so most lava is a little too cool to melt steel prison bars.' }); factsKnown = FACTS.length; }
      toast('⛓️ THE TRIPOD PRISON... TO BE CONTINUED. +20 samples. New journal page: Lava.', 9); if (mr.stage === 0) mr.pendT = 5; }
    return; }
  if (mr.pendT > 0 && !cine) { mr.pendT -= dt; if (mr.pendT <= 0) startMartianRescue(); }
  if (!P || tp.stage < 2 || tp.primeDead) return;
  // the Prime guards: walks a slow circle in the yard, eye on the cells
  tp.patrolA += dt * 0.12; const tx = TPP.x + Math.cos(tp.patrolA) * 14, tz = TPP.z + Math.sin(tp.patrolA) * 14;
  P.pos.x += (tx - P.pos.x) * Math.min(1, dt); P.pos.z += (tz - P.pos.z) * Math.min(1, dt); P.pos.y = heightAt(P.pos.x, P.pos.z); P.yaw = tp.patrolA + Math.PI; P.g.rotation.y = P.yaw; tzWalk(P, dt);
  if (tp.stage !== 2) return;
  const c = tpCell(), dx = jack.pos.x - c.x, dz = jack.pos.z - c.z, r = Math.hypot(dx, dz); if (r > 5) { jack.pos.x = c.x + dx * 5 / r; jack.pos.z = c.z + dz * 5 / r; } // locked in the cell
  tp.t += dt; if (tp.t > TPR.guardTime && !cine) { cine = { kind: 'tpend', t: 0, step: -1 }; setCine(true, 'THE ULTRA POD PRIME turns toward Jack&#39;s cell.'.replace(/&#39;/g, '’')); playSiren && playSiren(); }
}

// ---------------------------------------------------------------- THE MARTIAN RESCUE + GOOD TRIPOD BASE (Patrick, Dec 14)
// "A Martian tripod aims its laser at the Ultra Pod Prime, fires it, destroys it, then grabs Jack and escapes. It's piloted by a Martian who feels bad for what the tripods did to the humans."
// It takes Jack "to a good tripod base where the Martians hang out with the humans and teach them how to make and pilot their own."
const mr = { pendT: 0, stage: 0, built: false, own: false, tri: null, npcs: [], parked: [], zone: null, shop: null };
const GB = { x: NW.x, z: NW.z + 260 };
function makeMartian() {
  const g = new THREE.Group(), skin = new THREE.MeshLambertMaterial({ color: MRS.martianColor, flatShading: true }), eyeM = new THREE.MeshBasicMaterial({ color: '#111111' });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 1.3, 6), skin); body.position.y = 1.2; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), skin); head.scale.set(1, 1.15, 1); head.position.y = 2.35; g.add(head);
  for (const sx of [-0.25, 0.25]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), eyeM); e.scale.set(1, 1.4, 0.6); e.position.set(sx, 2.4, 0.55); g.add(e); }
  const arms = []; for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 5), skin); leg.position.set(sx * 0.18, 0.35, 0); g.add(leg); const arm = new THREE.Group(); arm.position.set(sx * 0.4, 1.7, 0); const am = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 5), skin); am.position.y = -0.45; arm.add(am); g.add(arm); arms.push(arm); }
  return { g, arms };
}
function makeMartianTri() {
  const g = new THREE.Group(), metal = new THREE.MeshLambertMaterial({ color: '#7a3a2a', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#3a1d17', flatShading: true });
  const head = new THREE.Group(); head.position.y = 30; g.add(head);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5.5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), metal), rim = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 5.5, 1.6, 14), dark);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 8), new THREE.MeshBasicMaterial({ color: MRS.goodEyeColor })); eye.position.set(0, -0.2, 6.2);
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 8), new THREE.MeshLambertMaterial({ color: '#bfefff', transparent: true, opacity: 0.35 })); bubble.position.y = 6;
  const pilot = makeMartian(); pilot.g.scale.setScalar(1.3); pilot.g.position.y = 3.9; head.add(dome, rim, eye, bubble, pilot.g);
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 4, 10, 1, true), new THREE.MeshBasicMaterial({ color: MRS.goodEyeColor, wireframe: true })); cage.position.y = -6; cage.visible = false; head.add(cage);
  const legs = []; for (let i = 0; i < 3; i++) { const a = i * 2.1, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 32, 6), i % 2 ? metal : dark); leg.position.set(Math.cos(a) * 6, 15, Math.sin(a) * 6); leg.rotation.set(Math.sin(a) * 0.38, 0, -Math.cos(a) * 0.38); g.add(leg); legs.push(leg); }
  scene.add(g); return { g, head, eye, cage, legs, pos: g.position, yaw: 0 };
}
function buildGoodBase() {
  if (mr.built) return; mr.built = true; buildNewWorld();
  const y0 = heightAt(GB.x, GB.z), padM = new THREE.MeshLambertMaterial({ color: '#8a8478', flatShading: true }), wallM = new THREE.MeshLambertMaterial({ color: '#5a6a7a', flatShading: true });
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(48, 50, 2, 32), padM); pad.position.set(GB.x, y0 + 0.2, GB.z); scene.add(pad);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(49, 0.6, 6, 48), new THREE.MeshBasicMaterial({ color: MRS.goodEyeColor })); ring.rotation.x = Math.PI / 2; ring.position.set(GB.x, y0 + 1.4, GB.z); scene.add(ring);
  // the TRIPOD WORKSHOP: a big hangar with a green gear sign
  const sx = GB.x, sz = GB.z - 30, shop = new THREE.Mesh(new THREE.BoxGeometry(26, 16, 14), wallM); shop.position.set(sx, y0 + 9, sz); scene.add(shop);
  const door = new THREE.Mesh(new THREE.BoxGeometry(10, 11, 0.4), new THREE.MeshLambertMaterial({ color: '#2a2f38' })); door.position.set(sx, y0 + 6.5, sz + 7.1); scene.add(door);
  const gear = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.9, 6, 10), new THREE.MeshBasicMaterial({ color: MRS.goodEyeColor })); gear.position.set(sx, y0 + 14, sz + 7.3); scene.add(gear); mr.shop = { x: sx, z: sz + 10, gear };
  // parked friendly tripods
  mr.parked = []; for (let i = 0; i < MRS.parkedTripods; i++) { const a = 0.9 + i * (Math.PI * 1.4 / Math.max(1, MRS.parkedTripods - 1)), t = makeMartianTri(), x = GB.x + Math.cos(a) * 34, z = GB.z + Math.sin(a) * 34; t.pos.set(x, heightAt(x, z) + 0.6, z); t.yaw = Math.atan2(GB.x - x, GB.z - z); t.g.rotation.y = t.yaw; mr.parked.push(t); }
  // Martians and humans hanging out
  mr.npcs = []; const shirts = ['#d94f4f', '#4f8fd9', '#e0b03a', '#7ac74f', '#b05fd0', '#ff8c3a'];
  for (let i = 0; i < MRS.martians + MRS.humans; i++) { const isM = i < MRS.martians, n = isM ? makeMartian() : makePerson(shirts[i % shirts.length]); const a = rand(0, 6.3), r = rand(5, 26), x = GB.x + Math.cos(a) * r, z = GB.z + Math.sin(a) * r;
    n.g.position.set(x, heightAt(x, z) + 1.2, z); scene.add(n.g); mr.npcs.push({ ...n, target: new THREE.Vector3(x, 0, z), wait: rand(0, 4), walk: 0, isM }); }
}
function spawnOwnTripod() {
  if (mr.zone) return; const x = GB.x + 18, z = GB.z - 10, pod = makeTriPod(); pod.g.visible = true; pod.state = 'idle'; pod.pos.set(x, heightAt(x, z) + 0.6, z); pod.yaw = Math.PI; pod.lights.forEach(l => l.material.color.set(MRS.goodEyeColor));
  const ring = new THREE.Mesh(new THREE.RingGeometry(10, 12, 32), new THREE.MeshBasicMaterial({ color: MRS.goodEyeColor, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, heightAt(x, z) + 1.4, z); scene.add(ring);
  mr.zone = { x, z, ring, pod, backT: 0, seen: true, mine: true }; triZones.push(mr.zone);
}
function startMartianRescue() {
  buildTripodPrison(); mr.stage = 1; tp.stage = 3; jack.inSpace = false; const c = tpCell(), py = heightAt(TPP.x, TPP.z), P = tp.prime; tp.primeDead = false; P.g.visible = true; P.g.rotation.set(0, 0, 0);
  jack.pos.set(c.x, heightAt(c.x, c.z) + 1, c.z); jack.vel.set(0, 0, 0); P.pos.set(c.x, heightAt(c.x, c.z - 18), c.z - 18); P.yaw = 0; P.g.rotation.y = 0;
  if (!tp.charge) { tp.charge = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: TPR.eyeColor, transparent: true, opacity: 0.8 })); P.eye.add(tp.charge); }
  tp.lava.visible = true; tp.lava.position.y = py + 1;
  if (!mr.tri) mr.tri = makeMartianTri(); const t = mr.tri; t.g.visible = true; t.pos.set(TPP.x + 95, heightAt(TPP.x + 95, TPP.z + 10), TPP.z + 10); t.yaw = -Math.PI / 2; t.g.rotation.y = t.yaw;
  cine = { kind: 'mrescue', t: 0, step: -1 }; setCine(true, 'WAIT... another tripod is stepping over the prison wall!'); playSiren && playSiren();
}
function mrWalk(t, gx, gz, speed, dt) { const dx = gx - t.pos.x, dz = gz - t.pos.z, d = Math.hypot(dx, dz); if (d > 1) { t.pos.x += dx / d * Math.min(d, speed * dt); t.pos.z += dz / d * Math.min(d, speed * dt); t.yaw = Math.atan2(dx, dz); } t.pos.y = heightAt(t.pos.x, t.pos.z); t.g.rotation.y = t.yaw; tzWalk(t, dt); }
function nearMRShop() { return mr.stage >= 2 && mr.built && !mr.own && !cine && Math.hypot(jack.pos.x - mr.shop.x, jack.pos.z - mr.shop.z) < 10; }
function nearOwnTri() { return mr.zone && !tzCtrl && !cine && mr.zone.pod.state === 'idle' && Math.hypot(jack.pos.x - mr.zone.pod.pos.x, jack.pos.z - mr.zone.pod.pos.z) < 16; }
function startMRBuild() { cine = { kind: 'mrbuild', t: 0, step: -1 }; setCine(true, 'The Martians show Jack how to BUILD a tripod...'); }
function updateMartianRescue(dt, time) {
  if (mr.stage >= 2 && !mr.built && inNewWorldAt(jack.pos.x, jack.pos.z)) { buildTripodPrison(); buildGoodBase(); if (mr.own) spawnOwnTripod(); }
  if (mr.built && mr.shop) mr.shop.gear.rotation.z += dt;
  if (cine && cine.kind === 'mrescue') { const T = (cine.t += dt), t = mr.tri, P = tp.prime, c = tpCell(), py = heightAt(TPP.x, TPP.z); jack.vel.set(0, 0, 0);
    if (tp.charge) tp.charge.scale.setScalar(2 + Math.sin(T * 20) * 0.2);
    if (T < 4) mrWalk(t, TPP.x + 30, TPP.z + 5, 18, dt);
    else if (T < 14) { t.yaw = Math.atan2((tp.primeDead ? c.x : P.pos.x) - t.pos.x, (tp.primeDead ? c.z : P.pos.z) - t.pos.z); if (T > 8) mrWalk(t, c.x + 2, c.z - 2, 10, dt); else { t.g.rotation.y = t.yaw; tzWalk(t, dt); } }
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'It aims its LASER at the ULTRA POD PRIME... and FIRES!'); }
    tpClearBeams(); if (T >= 4.5 && T < 6.5) { const a = t.head.getWorldPosition(new THREE.Vector3()), b = P.head.getWorldPosition(new THREE.Vector3()); tp.beams.push(tpBeam(a, b, MRS.goodEyeColor, 0.7)); roarShake = 0.5; if (Math.random() < 0.3) boom(b.clone().add(new THREE.Vector3(rand(-3, 3), rand(-2, 3), rand(-3, 3))), 5); }
    if (T >= 6.5 && !tp.primeDead) { tp.primeDead = true; P.deadT = 0; tzHideIK(P); if (tp.charge) { P.eye.remove(tp.charge); tp.charge = null; } const hp = P.head.getWorldPosition(new THREE.Vector3()); flash(250); roarShake = 2.5; for (let i = 0; i < 7; i++) boom(hp.clone().add(new THREE.Vector3(rand(-10, 10), rand(-8, 8), rand(-10, 10))), 14); setCine(true, 'The ULTRA POD PRIME is DESTROYED!'); playRoar && playRoar(0.7); }
    if (tp.primeDead && P.g.visible) { P.deadT += dt; P.g.rotation.z = Math.min(1.4, P.deadT); P.g.position.y = P.pos.y - Math.min(18, P.deadT * 5); if (P.deadT > 5) P.g.visible = false; }
    if (T >= 9.5 && cine.step < 9.5) { cine.step = 9.5; setCine(true, 'Then it GRABS JACK!'); t.cage.visible = true; }
    if (T >= 9.5) { const hp = t.head.getWorldPosition(new THREE.Vector3()); jack.pos.lerp(new THREE.Vector3(hp.x, hp.y - 7, hp.z), Math.min(1, dt * 2)); }
    if (T >= 13 && cine.step < 13) { cine.step = 13; setCine(true, 'The pilot is a MARTIAN. He feels bad for what the tripods did to the humans.'); }
    if (T >= 14) { mrWalk(t, TPP.x - 150, TPP.z + 120, 26, dt); tp.lava.position.y = Math.max(py - 3, tp.lava.position.y - dt); }
    if (T >= 17 && cine.step < 17) { cine.step = 17; setCine(true, 'It ESCAPES over the wall with Jack!'); }
    if (T > 21) { tpClearBeams(); tp.lava.visible = false; buildGoodBase(); flash(600); t.cage.visible = false; const lx = GB.x + 12, lz = GB.z + 14; t.pos.set(GB.x - 14, heightAt(GB.x - 14, GB.z + 20) + 0.6, GB.z + 20); t.yaw = 0; tzHideIK(t);
      jack.pos.set(lx, heightAt(lx, lz) + 1.5, lz); jack.vel.set(0, 0, 0); cine = { kind: 'mrbase', t: 0, step: -1 }; setCine(true, 'The Martian takes Jack to a GOOD TRIPOD BASE.'); }
    return; }
  if (cine && cine.kind === 'mrbase') { const T = (cine.t += dt);
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'Here, the MARTIANS and the HUMANS hang out together.'); }
    if (T >= 8 && cine.step < 8) { cine.step = 8; setCine(true, 'The Martians teach the humans how to BUILD and PILOT their own tripods.'); }
    if (T > 12.5) { cine = null; setCine(false); mr.stage = 2; jack.health = Math.max(jack.health, jack.maxHealth * 0.6); jack.samples += 20;
      if (!seenDeep.has('mars')) { seenDeep.add('mars'); FACTS.push({ title: '🔴 Mars', text: 'Mars is red because its dust has a lot of <b>iron oxide</b>, which is rust. A day on Mars is 24 hours and 37 minutes, almost the same as Earth. Mars has the tallest volcano in the solar system, <b>Olympus Mons</b>, about 2.5 times as tall as Mount Everest.' }); factsKnown = FACTS.length; }
      toast('🛸 The GOOD TRIPOD BASE. +20 samples. Go to the TRIPOD WORKSHOP (green gear) and press E to build your OWN tripod!', 9); }
    return; }
  if (cine && cine.kind === 'mrbuild') { const T = (cine.t += dt);
    if (T >= 3.5 && cine.step < 3.5) { cine.step = 3.5; setCine(true, 'Legs... a head... lights... and a seat for the pilot.'); spawnOwnTripod(); boom(new THREE.Vector3(mr.zone.x, heightAt(mr.zone.x, mr.zone.z) + 20, mr.zone.z), 8); }
    if (T >= 7 && cine.step < 7) { cine.step = 7; setCine(true, 'Jack has his OWN TRIPOD!'); }
    if (T > 10) { cine = null; setCine(false); mr.own = true; mr.stage = 3; toast('🔺 Your OWN TRIPOD! Walk up to it and press E to PILOT it. FIRE = lasers, plus STOMP and CAGE.', 9); }
    return; }
  if (!mr.built) return;
  for (const n of mr.npcs) { const p = n.g.position, dx = n.target.x - p.x, dz = n.target.z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.6) { n.wait -= dt; n.arms.forEach((a, i) => a.rotation.x = Math.sin(time * 3 + i * 2) * 0.25); if (n.wait <= 0) { const a = rand(0, 6.3), r = rand(5, 28); n.target.set(GB.x + Math.cos(a) * r, 0, GB.z + Math.sin(a) * r); n.wait = rand(2, 6); }
      const o = mr.npcs.find(m => m !== n && m.isM !== n.isM && m.g.position.distanceTo(p) < 6); if (o) n.g.rotation.y = Math.atan2(o.g.position.x - p.x, o.g.position.z - p.z); continue; }
    p.x += dx / d * 2.2 * dt; p.z += dz / d * 2.2 * dt; p.y = heightAt(p.x, p.z) + 1.2; n.g.rotation.y = Math.atan2(dx, dz); n.walk += dt * 8; n.arms.forEach((a, i) => a.rotation.x = Math.sin(n.walk + i * Math.PI) * 0.6); }
}

// ---------------------------------------------------------------- PHOBOS (Patrick, Dec 14)
// "The good tripods go to Phobos to destroy all the evil tripods and destroy the moon entirely. It orbits the new world 4548b, near 4547 and 4546b." They get there in SHIPS.
const ph = { stage: 0, evil: [], good: [], ships: [], beams: [], chunks: [], sky: null, dock: null };
function makeMShip() {
  const g = new THREE.Group(), hull = new THREE.MeshLambertMaterial({ color: '#6a3a2a', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#2a1a14', flatShading: true }), glow = new THREE.MeshBasicMaterial({ color: MRS.goodEyeColor });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(5, 26, 4, 10), hull); body.rotation.x = Math.PI / 2; g.add(body);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(14, 0.8, 10), dark); w.position.set(sx * 10, -1, -4); w.rotation.z = sx * -0.15; g.add(w); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.9, 6, 4), glow); tip.position.set(sx * 17, -2, -4); g.add(tip); }
  for (let i = 0; i < 4; i++) { const win = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, 2.4), glow); win.position.set(5.1, 1, 8 - i * 4); g.add(win); const win2 = win.clone(); win2.position.x = -5.1; g.add(win2); }
  const eng = new THREE.Mesh(new THREE.ConeGeometry(4, 8, 10), new THREE.MeshBasicMaterial({ color: '#9affb0', transparent: true, opacity: 0.7 })); eng.rotation.x = -Math.PI / 2; eng.position.z = -22; g.add(eng);
  scene.add(g); return g;
}
function lumpyRock(r, color) { const geo = new THREE.IcosahedronGeometry(r, 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + Math.sin(v.x * 0.07 + 1) * 0.12 + Math.cos(v.z * 0.09) * 0.1 + Math.sin(v.y * 0.11) * 0.08; p.setXYZ(i, v.x * k * 1.25, v.y * k * 0.9, v.z * k); } geo.computeVertexNormals(); return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, flatShading: true })); }
function buildPhobosParts() {
  if (ph.dock || !mr.built) return; const y0 = heightAt(GB.x, GB.z), dx = GB.x - 30, dz = GB.z + 20;
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 1, 20), new THREE.MeshBasicMaterial({ color: MRS.goodEyeColor, transparent: true, opacity: 0.5 })); pad.position.set(dx, y0 + 1.6, dz); scene.add(pad); ph.dock = { x: dx, z: dz, pad };
  ph.ships = []; for (let i = 0; i < PHO.ships; i++) { const s = makeMShip(); s.position.set(dx - 10 + i * 22, y0 + 40, dz + 30); s.rotation.y = -0.5; ph.ships.push(s); }
  if (ph.stage !== 3) { const sky = lumpyRock(40, '#7a6a5a'); sky.position.set(NW.x + 350, 520, NW.z - 650); scene.add(sky); ph.sky = sky; }
}
function phDestroyBody() { const i = spaceBodies.indexOf(PHB); if (i >= 0) spaceBodies.splice(i, 1); PHB.mesh.visible = false; if (PHB.extra) PHB.extra.forEach(m => m.visible = false); if (ph.sky) { scene.remove(ph.sky); ph.sky = null; } }
function nearPhDock() { return mr.stage >= 2 && ph.dock && ph.stage === 0 && !cine && !jack.inSpace && Math.hypot(jack.pos.x - ph.dock.x, jack.pos.z - ph.dock.z) < 12; }
function startPhobos() {
  if (ph.stage === 3) { toast('🌑 Phobos is already destroyed.', 3); return; }
  if (!mr.built) { buildTripodPrison(); buildGoodBase(); } if (mr.stage < 2) mr.stage = 2; buildPhobosParts();
  jack.inSpace = false; jack.pos.set(ph.dock.x, heightAt(ph.dock.x, ph.dock.z) + 1.5, ph.dock.z); jack.vel.set(0, 0, 0); ph.stage = 0.5;
  ph.ships.forEach((s, i) => { const t = makeMartianTri(); s.add(t.g); t.g.position.set(0, -36, 0); t.g.rotation.y = 0; s.userData.cargo = t; });
  cine = { kind: 'phgo', t: 0, step: -1 }; setCine(true, 'The good tripods board the SHIPS.');
}
function phPlaceShips() { ph.ships.forEach((s, i) => { if (s.userData.cargo) { s.remove(s.userData.cargo.g); s.userData.cargo = null; } s.position.set(PHB.x - 40 + i * 40, SPACE_Y + 70, PHB.z + 60); s.rotation.set(0, 0, 0); }); }
function startPhobosFight() {
  ph.stage = 1; phPlaceShips(); jack.inSpace = true; const jx = PHB.x, jz = PHB.z + 50; jack.pos.set(jx, spaceGroundY(PHB, jx, jz) + 2, jz); jack.vel.set(0, 0, 0);
  ph.good.forEach(t => scene.remove(t.g)); ph.evil.forEach(t => scene.remove(t.g)); ph.good = []; ph.evil = [];
  for (let i = 0; i < PHO.goodTripods; i++) { const t = makeMartianTri(), x = jx + (i - 1) * 32 + (i === 1 ? 0 : 0), z = jz - (i === 1 ? 30 : 8); t.pos.set(x, spaceGroundY(PHB, x, z), z); t.yaw = Math.PI; t.g.rotation.y = t.yaw; ph.good.push({ ...t, cool: rand(0.5, 2) }); }
  for (let i = 0; i < PHO.evilTripods; i++) { const t = makeSharpTri(), a = Math.PI + (i - (PHO.evilTripods - 1) / 2) * 0.45, r = 55 + (i % 2) * 15, x = PHB.x + Math.sin(a) * r, z = PHB.z + Math.cos(a) * r; t.shield.visible = false; t.pos.set(x, spaceGroundY(PHB, x, z), z); t.hp = PHO.evilHealth; t.cool = rand(1, 3); ph.evil.push(t); }
}
function phEvilHit(t, dmg, at) { if (t.dead) return; t.hp -= dmg; t.head.scale.setScalar(1.1); if (t.hp <= 0) { t.dead = true; t.deadT = 0; jack.samples += 4; for (let i = 0; i < 4; i++) boom(at.clone().add(new THREE.Vector3(rand(-6, 6), rand(-4, 6), rand(-6, 6))), 10); roarShake = 1; const left = ph.evil.filter(e => !e.dead).length; toast(left ? `💥 Evil tripod DESTROYED! ${left} left.` : '💥 The LAST evil tripod is DESTROYED!', 3); } }
function hitPH(b) {
  if (ph.stage !== 1) return false; const p = b.mesh.position;
  for (const t of ph.evil) { if (t.dead) continue; const hp = t.head.getWorldPosition(new THREE.Vector3()); if (p.distanceTo(hp) < 11) { phEvilHit(t, b.dmg, hp); return true; } }
  return false;
}
function updatePhobos(dt, time) {
  if (mr.built && !ph.dock) buildPhobosParts();
  if (ph.sky) ph.sky.rotation.y += dt * 0.05;
  ph.beams = ph.beams.filter(bm => { bm.life -= dt; if (bm.life <= 0) { scene.remove(bm.m); return false; } return true; });
  for (const c of ph.chunks) { c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.r * dt; c.m.rotation.y += c.r * dt; c.life -= dt; if (c.life <= 0) c.m.visible = false; }
  if (cine && cine.kind === 'phgo') { const T = (cine.t += dt), y0 = heightAt(GB.x, GB.z);
    if (T >= 1.5) jack.pos.y = Math.min(y0 + 36, jack.pos.y + dt * 12);
    if (T >= 4) ph.ships.forEach(s => { s.position.y += dt * (20 + (T - 4) * 25); s.rotation.x = -0.4; });
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'The ships lift off, carrying the good tripods...'); roarShake = 0.8; }
    if (T >= 8 && cine.step < 8) { cine.step = 8; setCine(true, '...up to PHOBOS, the moon of the new world 4548b.'); }
    if (T > 12) { flash(600); cine = { kind: 'phland', t: 0, step: -1 }; ph.ships.forEach(s => { if (s.userData.cargo) { s.remove(s.userData.cargo.g); s.userData.cargo = null; } }); startPhobosFight(); setCine(true, 'PHOBOS. Grey rock, giant craters... and EVIL TRIPODS.'); }
    return; }
  if (cine && cine.kind === 'phland') { const T = (cine.t += dt); jack.vel.set(0, 0, 0); if (T > 4) { cine = null; setCine(false); toast('🌑 PHOBOS! Destroy ALL the evil tripods. The good tripods fight with you.', 7); } return; }
  if (cine && cine.kind === 'phend') { const T = (cine.t += dt);
    if (T >= 3.5 && cine.step < 3.5) { cine.step = 3.5; setCine(true, 'Now... DESTROY THE MOON ENTIRELY!'); jack.pos.set(PHB.x + 200, SPACE_Y + 90, PHB.z + 200); jack.vel.set(0, 0, 0); ph.good.forEach(t => t.g.visible = false); ph.evil.forEach(t => t.g.visible = false); }
    if (T >= 3.5) jack.vel.set(0, 0, 0);
    if (T >= 5 && T < 11 && Math.floor(T * 6) !== Math.floor((T - dt) * 6)) ph.ships.forEach(s => { const m = tpBeam(s.position.clone(), new THREE.Vector3(PHB.x + rand(-30, 30), PHB.cy + rand(0, 30), PHB.z + rand(-30, 30)), MRS.goodEyeColor, 1.2); ph.beams.push({ m, life: 0.15 }); });
    if (T >= 5 && T < 11) { const k = (T - 5) / 6; PHB.mesh.material.emissive = PHB.mesh.material.emissive || new THREE.Color(); PHB.mesh.material.emissive.setRGB(k * 0.9, k * 0.25, 0); roarShake = 0.3 + k; if (Math.random() < 0.25) boom(new THREE.Vector3(PHB.x + rand(-80, 80), spaceGroundY(PHB, PHB.x, PHB.z) + rand(-10, 10), PHB.z + rand(-80, 80)), 14); }
    if (T >= 8 && cine.step < 8) { cine.step = 8; setCine(true, 'Phobos is CRACKING...'); }
    if (T >= 11 && cine.step < 11) { cine.step = 11; setCine(true, 'PHOBOS IS DESTROYED!'); flash(400); roarShake = 3; playRoar && playRoar(0.8);
      for (let i = 0; i < 40; i++) { const m = lumpyRock(rand(4, 14), '#7a6a5a'); m.position.set(PHB.x + rand(-40, 40), PHB.cy + rand(0, 40), PHB.z + rand(-40, 40)); scene.add(m); const v = m.position.clone().sub(new THREE.Vector3(PHB.x, PHB.cy, PHB.z)).normalize().multiplyScalar(rand(20, 60)); ph.chunks.push({ m, v, r: rand(-1, 1), life: 12 }); }
      for (let i = 0; i < 10; i++) boom(new THREE.Vector3(PHB.x + rand(-60, 60), PHB.cy + rand(0, 40), PHB.z + rand(-60, 60)), 30); phDestroyBody(); }
    if (T > 16) { cine = null; setCine(false); ph.stage = 3; ph.good.forEach(t => scene.remove(t.g)); ph.evil.forEach(t => scene.remove(t.g)); ph.good = []; ph.evil = []; ph.chunks.forEach(c => scene.remove(c.m)); ph.chunks = [];
      jack.inSpace = false; const lx = GB.x + 12, lz = GB.z + 14; jack.pos.set(lx, heightAt(lx, lz) + 1.5, lz); jack.vel.set(0, 0, 0); jack.samples += 40; const y0 = heightAt(GB.x, GB.z); ph.ships.forEach((s, i) => { s.position.set(ph.dock.x - 10 + i * 22, y0 + 40, ph.dock.z + 30); s.rotation.set(0, -0.5, 0); });
      FACTS.push({ title: '🌑 Phobos', text: 'The real <b>Phobos</b> is a small, lumpy moon of Mars, only about 22 km across. It has a giant crater called <b>Stickney</b>. Phobos is slowly falling toward Mars, a little under 2 meters every 100 years. In about 50 million years it will crash into Mars or break apart into a <b>ring</b>.' }); factsKnown = FACTS.length;
      toast('🌑 PHOBOS IS DESTROYED! The good tripods won. +40 samples. New journal page: Phobos.', 9); }
    return; }
  if (ph.stage !== 1) return;
  const evil = ph.evil.filter(t => !t.dead);
  for (const t of ph.evil) { if (t.dead) { t.deadT += dt; t.g.rotation.z = Math.min(1.4, t.deadT); t.g.position.y = t.pos.y - Math.min(25, t.deadT * 5); if (t.deadT > 6) t.g.visible = false; continue; }
    t.head.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 5));
    let tg = jack.pos, best = Math.hypot(jack.pos.x - t.pos.x, jack.pos.z - t.pos.z); for (const gd of ph.good) { const d = Math.hypot(gd.pos.x - t.pos.x, gd.pos.z - t.pos.z); if (d < best) { best = d; tg = gd.pos; } }
    const dx = tg.x - t.pos.x, dz = tg.z - t.pos.z, d = Math.hypot(dx, dz) || 1; if (d > 35) { t.pos.x += dx / d * 5 * dt; t.pos.z += dz / d * 5 * dt; } t.pos.y = spaceGroundY(PHB, t.pos.x, t.pos.z); t.yaw = Math.atan2(dx, dz); t.g.rotation.y = t.yaw; t.legs.forEach((l, i) => l.rotation.y = Math.sin(time * 3 + i * 2) * 0.08);
    const dj = Math.hypot(jack.pos.x - t.pos.x, jack.pos.z - t.pos.z); if ((t.cool -= dt) <= 0 && !jack.dead) { t.cool = PHO.shotEvery; const from = t.head.getWorldPosition(new THREE.Vector3());
      if (dj < 110 && tg === jack.pos) { enemyShot(from, jack.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 90, '#ff3030', 0.7, PHO.laserDamage); shots[shots.length - 1].space = true; }
      else { const m = tpBeam(from, new THREE.Vector3(tg.x, tg.y + 20, tg.z), '#ff3030', 0.4); ph.beams.push({ m, life: 0.15 }); } } }
  for (const g of ph.good) { let tg = null, best = 1e9; for (const e of evil) { const d = Math.hypot(e.pos.x - g.pos.x, e.pos.z - g.pos.z); if (d < best) { best = d; tg = e; } } if (!tg) continue;
    const dx = tg.pos.x - g.pos.x, dz = tg.pos.z - g.pos.z, d = Math.hypot(dx, dz) || 1; if (d > 40) { g.pos.x += dx / d * 6 * dt; g.pos.z += dz / d * 6 * dt; } g.pos.y = spaceGroundY(PHB, g.pos.x, g.pos.z); g.yaw = Math.atan2(dx, dz); g.g.rotation.y = g.yaw;
    if ((g.cool -= dt) <= 0) { g.cool = PHO.goodShotEvery; const a = g.head.getWorldPosition(new THREE.Vector3()), b = tg.head.getWorldPosition(new THREE.Vector3()); ph.beams.push({ m: tpBeam(a, b, MRS.goodEyeColor, 0.5), life: 0.2 }); phEvilHit(tg, PHO.goodDamage, b); } }
  if (!evil.length && !cine) { cine = { kind: 'phend', t: 0, step: -1 }; setCine(true, 'ALL the evil tripods on Phobos are DESTROYED.'); }
}

// ---------------------------------------------------------------- PANDORA (Patrick, Dec 14; the planet is from KBS)
// "Everybody went to Pandora. They found the Kree-Lin tripods hurting the Kree-Lin. So we decided to shoot the tripods down before they can hit the ground.
//  Some of them hit the ground. That's bad. Some of our tripods aren't strong enough. So once we get back, we're making an Ultra Pod Prime, even stronger than the enemy one."
const pa = { stage: 0, built: false, foes: [], good: [], folk: [], spawned: 0, dropT: 0, landed: 0, beams: [] };
function makeKreeLin() {
  const g = new THREE.Group(), skin = new THREE.MeshLambertMaterial({ color: PAN.kreeLinColor, flatShading: true }), cloth = new THREE.MeshLambertMaterial({ color: '#e8d6a0', flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.5, 0.4), cloth); body.position.y = 1.8; g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.5), skin); head.position.y = 2.95; g.add(head);
  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.7, 4), new THREE.MeshLambertMaterial({ color: '#ffd23a' })); crest.position.y = 3.55; g.add(crest);
  const arms = []; for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 0.22), skin); leg.position.set(sx * 0.17, 0.55, 0); g.add(leg); const arm = new THREE.Group(); arm.position.set(sx * 0.42, 2.45, 0); const am = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 0.18), skin); am.position.y = -0.5; arm.add(am); g.add(arm); arms.push(arm); }
  scene.add(g); return { g, arms };
}
function buildPandora() {
  if (pa.built) return; pa.built = true; const B = PAB, gy = (x, z) => spaceGroundY(B, x, z);
  const lake = new THREE.Mesh(new THREE.CircleGeometry(30 * PAN.lakeSize, 28), new THREE.MeshBasicMaterial({ color: PAN.lakeColor })); lake.rotation.x = -Math.PI / 2; lake.position.set(B.x + 40, gy(B.x + 40, B.z - 30) + 0.4, B.z - 30); scene.add(lake);
  const trunkM = new THREE.MeshLambertMaterial({ color: '#4a3a5a', flatShading: true }), leafM = new THREE.MeshLambertMaterial({ color: PAN.bigTreeColor, flatShading: true }), crysM = new THREE.MeshLambertMaterial({ color: '#8affff', emissive: '#1a6a7a', flatShading: true });
  for (let i = 0; i < PAN.bigTrees; i++) { const a = rand(0, 6.3), r = rand(45, B.R - 15), x = B.x + Math.cos(a) * r, z = B.z + Math.sin(a) * r, h = rand(14, 30), t = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.6, h, 6), trunkM); t.position.set(x, gy(x, z) + h / 2, z); scene.add(t);
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(3.5, 6), 0), leafM); l.position.set(rand(-3, 3), h / 2 + rand(-2, 3), rand(-3, 3)); t.add(l); } }
  for (let i = 0; i < 26; i++) { const a = rand(0, 6.3), r = rand(30, B.R - 10), x = B.x + Math.cos(a) * r, z = B.z + Math.sin(a) * r, c = new THREE.Mesh(new THREE.OctahedronGeometry(rand(1.5, 4), 0), crysM); c.scale.y = 2.2; c.position.set(x, gy(x, z) + 3, z); scene.add(c); } // crystal forests
  const hutM = new THREE.MeshLambertMaterial({ color: '#c8a86a', flatShading: true }), roofM = new THREE.MeshLambertMaterial({ color: '#2a7aff', flatShading: true });
  pa.huts = []; for (let i = 0; i < PAN.villageHuts; i++) { const a = i / PAN.villageHuts * Math.PI * 2, x = B.x + Math.cos(a) * 22, z = B.z + 20 + Math.sin(a) * 22, h = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.4, 4, 8), hutM), rf = new THREE.Mesh(new THREE.ConeGeometry(4.4, 4, 8), roofM); h.position.set(x, gy(x, z) + 2, z); rf.position.y = 4; h.add(rf); scene.add(h); pa.huts.push(h); }
  pa.folk = []; for (let i = 0; i < PAN.kreeLin; i++) { const k = makeKreeLin(), a = rand(0, 6.3), r = rand(4, 16), x = B.x + Math.cos(a) * r, z = B.z + 20 + Math.sin(a) * r; k.g.position.set(x, gy(x, z), z); pa.folk.push({ ...k, home: new THREE.Vector3(x, 0, z), walk: rand(0, 6) }); }
  // TWO SUNS in Pandora's sky
  [['#ffe36a', 70, 260, -320], ['#fff4d0', 40, 380, -180]].forEach(([c, r, ox, oz]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshBasicMaterial({ color: c, fog: false })); s.position.set(B.x + ox, SPACE_Y + 260, B.z + oz); scene.add(s); });
}
function nearPaDock() { return ph.stage === 3 && pa.stage === 0 && ph.dock && !cine && !jack.inSpace && Math.hypot(jack.pos.x - ph.dock.x, jack.pos.z - ph.dock.z) < 12; }
function startPandora() {
  if (!mr.built) { buildTripodPrison(); buildGoodBase(); } if (mr.stage < 2) mr.stage = 2; buildPhobosParts(); buildPandora();
  if (pa.stage === 3) pa.stage = 0; jack.inSpace = false; jack.pos.set(ph.dock.x, heightAt(ph.dock.x, ph.dock.z) + 1.5, ph.dock.z); jack.vel.set(0, 0, 0);
  ph.ships.forEach(s => { if (!s.userData.cargo) { const t = makeMartianTri(); s.add(t.g); t.g.position.set(0, -36, 0); s.userData.cargo = t; } });
  pa.stage = 0.5; cine = { kind: 'pago', t: 0, step: -1 }; setCine(true, 'EVERYBODY goes to PANDORA.');
}
function paPlace() {
  ph.ships.forEach((s, i) => { if (s.userData.cargo) { s.remove(s.userData.cargo.g); s.userData.cargo = null; } s.position.set(PAB.x - 50 + i * 50, SPACE_Y + 80, PAB.z + 90); s.rotation.set(0, 0, 0); });
  const jx = PAB.x, jz = PAB.z + 55; jack.inSpace = true; jack.pos.set(jx, spaceGroundY(PAB, jx, jz) + 2, jz); jack.vel.set(0, 0, 0);
  pa.good.forEach(t => scene.remove(t.g)); pa.foes.forEach(f => scene.remove(f.g)); pa.good = []; pa.foes = []; pa.spawned = 0; pa.landed = 0; pa.dropT = 2;
  for (let i = 0; i < PAN.goodTripods; i++) { const t = makeMartianTri(), x = jx + (i - 1) * 34, z = jz - (i === 1 ? 26 : 6); t.pos.set(x, spaceGroundY(PAB, x, z), z); t.yaw = Math.PI; t.g.rotation.y = t.yaw; pa.good.push({ ...t, cool: rand(0.5, 2) }); }
}
function makeKLTri() { const t = makeSharpTri(), m = new THREE.MeshLambertMaterial({ color: PAN.foeColor, flatShading: true }); t.shield.visible = false; t.g.traverse(o => { if (o.isMesh && o.material.type === 'MeshLambertMaterial') o.material = m; }); t.head.children.forEach(c => { if (c.material && c.material.type === 'MeshBasicMaterial' && c !== t.shield) c.material = new THREE.MeshBasicMaterial({ color: '#4ad0ff' }); });
  const heat = new THREE.Mesh(new THREE.ConeGeometry(6, 18, 10), new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0.7 })); heat.position.y = -2; t.g.add(heat); t.heat = heat; return t; }
function paHit(f, dmg, at) { if (f.dead) return; f.hp -= dmg; f.head.scale.setScalar(1.1); if (f.hp <= 0) { f.dead = true; f.deadT = 0; jack.samples += f.landedNow ? 5 : 3; for (let i = 0; i < 3; i++) boom(at.clone().add(new THREE.Vector3(rand(-5, 5), rand(-4, 5), rand(-5, 5))), 10); roarShake = 0.8;
    toast(f.landedNow ? '💥 A landed tripod is DESTROYED!' : '💥 Shot down BEFORE it hit the ground!', 2.5); } }
function hitPA(b) { if (pa.stage !== 1) return false; const p = b.mesh.position; for (const f of pa.foes) { if (f.dead) continue; const hp = f.head.getWorldPosition(new THREE.Vector3()); if (p.distanceTo(hp) < 12) { paHit(f, b.dmg, hp); return true; } } return false; }
function updatePandora(dt, time) {
  pa.beams = pa.beams.filter(bm => { bm.life -= dt; if (bm.life <= 0) { scene.remove(bm.m); return false; } return true; });
  if (pa.stage === 3 && !pa.built && jack.inSpace && Math.hypot(jack.pos.x - PAB.x, jack.pos.z - PAB.z) < PAB.R + 200) buildPandora();
  if (cine && cine.kind === 'pago') { const T = (cine.t += dt), y0 = heightAt(GB.x, GB.z);
    if (T >= 1.5) jack.pos.y = Math.min(y0 + 36, jack.pos.y + dt * 12);
    if (T >= 3) ph.ships.forEach(s => { s.position.y += dt * (20 + (T - 3) * 25); s.rotation.x = -0.4; });
    if (T >= 3 && cine.step < 3) { cine.step = 3; setCine(true, 'The ships carry the good tripods to PANDORA, from KBS.'); roarShake = 0.8; }
    if (T > 7) { flash(600); paPlace(); pa.stage = 1; cine = { kind: 'paland', t: 0, step: -1 }; setCine(true, 'PANDORA. Sky-blue air, two suns, crystal forests... and the Kree-Lin village.'); }
    return; }
  if (cine && cine.kind === 'paland') { const T = (cine.t += dt); jack.vel.set(0, 0, 0);
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'KREE-LIN TRIPODS are falling from the sky... they are hurting the Kree-Lin!'); playSiren && playSiren(); }
    if (T >= 8 && cine.step < 8) { cine.step = 8; setCine(true, 'Shoot them down BEFORE they hit the ground!'); }
    if (T > 11) { cine = null; setCine(false); toast('☄️ Shoot the falling tripods before they LAND! Landed ones are much stronger.', 7); } return; }
  if (cine && cine.kind === 'paend') { const T = (cine.t += dt); jack.vel.set(0, 0, 0);
    const lines = [[4, 'But some of them hit the ground. That&#39;s bad. Some of our tripods aren&#39;t strong enough.'], [9, 'So once we get back, we&#39;re making an ULTRA POD PRIME...'], [13, '...even STRONGER than the enemy Ultra Pod Prime.'], [17, 'So what are we waiting for? GET TO IT.']];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt.replace(/&#39;/g, '’')); }
    if (T > 21) { cine = null; setCine(false); pa.stage = 3; pa.good.forEach(t => scene.remove(t.g)); pa.foes.forEach(f => { tzHideIK(f); scene.remove(f.g); }); pa.good = []; pa.foes = [];
      jack.inSpace = false; const lx = GB.x + 12, lz = GB.z + 14; jack.pos.set(lx, heightAt(lx, lz) + 1.5, lz); jack.vel.set(0, 0, 0); jack.samples += 40; const y0 = heightAt(GB.x, GB.z); ph.ships.forEach((s, i) => { s.position.set(ph.dock.x - 10 + i * 22, y0 + 40, ph.dock.z + 30); s.rotation.set(0, -0.5, 0); });
      if (!seenDeep.has('suns2')) { seenDeep.add('suns2'); FACTS.push({ title: '☀️☀️ Two suns', text: 'Pandora has TWO suns. Real planets like that exist! About half of the stars in our galaxy have a partner star. Scientists found a planet called <b>Kepler-16b</b> that goes around two suns at once, so its sky has two sunsets.' }); factsKnown = FACTS.length; }
      toast('🛡️ The Kree-Lin are SAFE. +40 samples. Next: build our own ULTRA POD PRIME... TO BE CONTINUED.', 9); }
    return; }
  if (pa.built) for (const k of pa.folk) { // the Kree-Lin run from landed tripods, then go home
    const p = k.g.position; let fx = 0, fz = 0; for (const f of pa.foes) if (!f.dead && f.landedNow) { const d = Math.hypot(p.x - f.pos.x, p.z - f.pos.z); if (d < 45) { fx += (p.x - f.pos.x) / d; fz += (p.z - f.pos.z) / d; } }
    let gx = k.home.x, gz = k.home.z; if (fx || fz) { gx = p.x + fx * 10; gz = p.z + fz * 10; } const dx = gx - p.x, dz = gz - p.z, d = Math.hypot(dx, dz);
    if (d > 0.5) { const sp = fx || fz ? 7 : 2; p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; k.g.rotation.y = Math.atan2(dx, dz); k.walk += dt * sp * 2; k.arms.forEach((a, i) => a.rotation.x = Math.sin(k.walk + i * Math.PI) * 0.7); }
    const r = Math.hypot(p.x - PAB.x, p.z - PAB.z); if (r > PAB.R - 8) { p.x = PAB.x + (p.x - PAB.x) * (PAB.R - 8) / r; p.z = PAB.z + (p.z - PAB.z) * (PAB.R - 8) / r; } p.y = spaceGroundY(PAB, p.x, p.z); }
  if (pa.stage !== 1 || cine) return;
  if (pa.spawned < PAN.fallingTripods && (pa.dropT -= dt) <= 0) { pa.dropT = PAN.dropEvery; pa.spawned++; const f = makeKLTri(), a = rand(0, 6.3), r = rand(10, 60), x = PAB.x + Math.cos(a) * r, z = PAB.z + 10 + Math.sin(a) * r;
    f.pos.set(x, spaceGroundY(PAB, x, z) + PAN.dropHeight, z); f.hp = PAN.fallHealth; f.falling = true; f.cool = 2; pa.foes.push(f); toast('☄️ A Kree-Lin tripod is FALLING! Shoot it down!', 2); }
  for (const f of pa.foes) { if (f.dead) { f.deadT += dt; if (f.falling) f.pos.y -= dt * 40; else { f.g.rotation.z = Math.min(1.4, f.deadT); f.pos.y -= dt * 4; } f.g.position.copy(f.pos); if (f.deadT > 5) f.g.visible = false; continue; }
    f.head.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 5));
    if (f.falling) { const gy = spaceGroundY(PAB, f.pos.x, f.pos.z); f.pos.y -= dt * PAN.fallSpeed; f.g.rotation.y += dt * 0.8; f.heat.material.opacity = 0.5 + Math.random() * 0.4;
      if (f.pos.y <= gy) { f.pos.y = gy; f.falling = false; f.landedNow = true; f.heat.visible = false; f.hp = PAN.landedHealth; pa.landed++; boom(f.pos.clone().setY(gy + 3), 12); roarShake = 1.2; toast('⚠️ One HIT THE GROUND. That&#39;s bad! Landed tripods are much stronger.'.replace(/&#39;/g, '’'), 3); }
      f.g.position.copy(f.pos); continue; }
    // landed: walks toward the village, shoots at Jack, the good tripods and the huts
    const vx = PAB.x, vz = PAB.z + 20, dx = vx - f.pos.x, dz = vz - f.pos.z, d = Math.hypot(dx, dz) || 1; if (d > 20) { f.pos.x += dx / d * 4 * dt; f.pos.z += dz / d * 4 * dt; } f.pos.y = spaceGroundY(PAB, f.pos.x, f.pos.z); f.yaw = Math.atan2(dx, dz); f.g.position.copy(f.pos); f.g.rotation.y = f.yaw;
    if ((f.cool -= dt) <= 0 && !jack.dead) { f.cool = PAN.shotEvery; const from = f.head.getWorldPosition(new THREE.Vector3()), dj = from.distanceTo(jack.pos);
      if (dj < 120 && Math.random() < 0.6) { enemyShot(from, jack.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 90, '#4ad0ff', 0.7, PAN.laserDamage); shots[shots.length - 1].space = true; }
      else if (pa.huts.length) { const h = pa.huts[Math.floor(rand(0, pa.huts.length))]; pa.beams.push({ m: tpBeam(from, h.position.clone(), '#4ad0ff', 0.4), life: 0.15 }); boom(h.position.clone().setY(h.position.y + 3), 4); } } }
  for (const g of pa.good) { let tg = null, best = 1e9; for (const f of pa.foes) { if (f.dead) continue; const d = Math.hypot(f.pos.x - g.pos.x, f.pos.z - g.pos.z) + (f.falling ? 0 : 40); if (d < best) { best = d; tg = f; } }
    if (!tg) continue; g.yaw = Math.atan2(tg.pos.x - g.pos.x, tg.pos.z - g.pos.z); g.g.rotation.y = g.yaw;
    if ((g.cool -= dt) <= 0 && best < 220) { g.cool = PAN.goodShotEvery; const a = g.head.getWorldPosition(new THREE.Vector3()), b = tg.head.getWorldPosition(new THREE.Vector3()); pa.beams.push({ m: tpBeam(a, b, MRS.goodEyeColor, 0.5), life: 0.2 }); paHit(tg, tg.falling ? PAN.goodDamage : PAN.goodDamage * PAN.weakVsLanded, b); } }
  if (pa.spawned >= PAN.fallingTripods && pa.foes.every(f => f.dead)) { cine = { kind: 'paend', t: 0, step: -1 }; setCine(true, 'The last Kree-Lin tripod is DOWN. The Kree-Lin are SAFE.'); }
}

// ---------------------------------------------------------------- SCATTERED + MECH 7278 (Patrick, Dec 16)
// "The other people are building their own Ultra Pod Prime. Everyone gets scattered into different realities. Jack gets scattered onto a moon,
//  and the planet fills the sky, like Jupiter with a ring. Jack's scared. Trying to find something out there. But this planet's safe for now."
// He finds a POD with a rare mech inside, named 7278 (Patrick).
const sc = { ringT: 0, ring: null, stage: 0, pendT: 0, built: false, pod: null, lid: null, mech: null, giant: null };
function make7278() {
  const g = new THREE.Group(), S = 1.6, plate = new THREE.MeshLambertMaterial({ color: SC7.color, flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#23262c', flatShading: true }), stripe = new THREE.MeshLambertMaterial({ color: SC7.stripeColor, flatShading: true }), glow = new THREE.MeshBasicMaterial({ color: SC7.visorColor });
  const box = (w, h, d, m, x, y, z, p = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); p.add(b); return b; };
  box(5, 2, 3, dark, 0, 9, 0); box(8, 6.5, 5, plate, 0, 13, 0); box(8.2, 1, 5.2, stripe, 0, 11.4, 0); box(2.2, 3.4, 0.3, stripe, 0, 13.5, 2.6); // chest with an orange stripe and a big 7278 plate
  box(3, 2.4, 3, plate, 0, 17.5, 0); box(2.6, 0.35, 0.2, glow, 0, 17.9, 1.55); box(2.6, 0.35, 0.2, glow, 0, 17.1, 1.55); // TWO visor slits
  box(9.6, 1.6, 2.8, dark, 0, 15.8, 0); for (const sx of [-1, 1]) box(1.4, 2.4, 1.4, plate, sx * 4.4, 17.4, -1.2); // shoulder bar + two vents
  const legs = [], arms = [];
  for (const sx of [-1, 1]) { const leg = new THREE.Group(); leg.position.set(sx * 1.8, 9, 0); g.add(leg); box(1.8, 4.5, 2, plate, 0, -2.3, 0, leg); box(1.6, 4.5, 1.8, dark, 0, -6.6, 0, leg); box(2.4, 0.8, 3.2, plate, 0, -8.6, 0.4, leg); legs.push(leg);
    const arm = new THREE.Group(); arm.position.set(sx * 5.4, 15, 0); g.add(arm); box(2, 2, 2, plate, 0, 0, 0, arm); box(1.5, 4, 1.5, dark, 0, -2.8, 0, arm); box(2, 3, 2, plate, 0, -5.8, 0, arm); arms.push(arm); }
  const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 5, 8), dark); cannon.rotation.x = Math.PI / 2; cannon.position.set(0, -7, 2); arms[1].add(cannon);
  g.scale.setScalar(S); scene.add(g); return { g, legs, arms, pos: g.position, walk: 0 };
}
function buildScatterMoon() {
  if (sc.built) return; sc.built = true; const B = SCB, gy = (x, z) => spaceGroundY(B, x, z);
  // the giant ringed planet that fills the sky
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 128; const cx = cv.getContext('2d'); const bands = ['#d8b88a', '#b8875a', '#e8d2aa', '#a8704a', '#d6b080', '#8a5a3a', '#e0c49a', '#c49a6a'];
  for (let i = 0; i < 128; i += 8) { cx.fillStyle = bands[(i / 8) % bands.length]; cx.fillRect(0, i, 16, 8 + (i % 3)); } cx.fillStyle = '#b04a2a'; cx.fillRect(0, 76, 16, 5);
  const tex = new THREE.CanvasTexture(cv), giant = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(SC7.giantSize, 40, 24), new THREE.MeshBasicMaterial({ map: tex, fog: false })); giant.add(ball);
  const ring = new THREE.Mesh(new THREE.RingGeometry(SC7.giantSize * 1.35, SC7.giantSize * 2.1, 64), new THREE.MeshBasicMaterial({ color: '#d8c8a8', side: THREE.DoubleSide, transparent: true, opacity: 0.55, fog: false })); ring.rotation.x = Math.PI / 2 - 0.35; giant.add(ring);
  giant.position.set(B.x + 900, SPACE_Y + 420, B.z - 900); giant.rotation.z = 0.25; scene.add(giant); sc.giant = giant;
  // rocks and ice on the moon
  const rockM = new THREE.MeshLambertMaterial({ color: '#8a8478', flatShading: true }), iceM = new THREE.MeshLambertMaterial({ color: '#cfe8f0', flatShading: true });
  for (let i = 0; i < 40; i++) { const a = rand(0, 6.3), r = rand(15, B.R - 10), x = B.x + Math.cos(a) * r, z = B.z + Math.sin(a) * r, m = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(1, 4), 0), i % 4 ? rockM : iceM); m.position.set(x, gy(x, z) + 0.6, z); m.rotation.set(rand(0, 3), rand(0, 3), 0); scene.add(m); }
  // the POD (far from where Jack lands) with a blinking beacon
  const px = B.x - 60, pz = B.z - 50, py = gy(px, pz), pod = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(7, 8, 16, 12), new THREE.MeshLambertMaterial({ color: '#5a5f68', flatShading: true })); shell.position.y = 8; pod.add(shell);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#3a3e46', flatShading: true })); lid.position.y = 16; pod.add(lid);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), new THREE.MeshBasicMaterial({ color: SC7.stripeColor })); beacon.position.y = 23.5; pod.add(beacon);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 200, 6), new THREE.MeshBasicMaterial({ color: SC7.stripeColor, transparent: true, opacity: 0.35 })); beam.position.y = 120; pod.add(beam);
  pod.position.set(px, py, pz); pod.rotation.z = 0.18; scene.add(pod); sc.pod = { g: pod, lid, beacon, beam, x: px, z: pz };
  buildRingWorld();
  if (sc.stage >= 3) { lid.visible = false; beam.visible = false; sc.mech = make7278(); sc.mech.pos.set(px + 12, py, pz + 10); }
}
function buildRingWorld() {
  // A SMALL RING WORLD near the moon (Patrick): Earth things on it, forests, oceans, cities... but no people.
  const R = SC7.ringRadius, W = SC7.ringWidth, cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const c = cv.getContext('2d');
  const zones = ['#3a8a2a', '#2a6ad8', '#3a8a2a', '#8a8a92', '#c8b070', '#2a6ad8', '#4a9a3a', '#8a8a92', '#2a6ad8', '#3a7a2a'];
  zones.forEach((col, i) => { c.fillStyle = col; c.fillRect(i * 512 / zones.length, 0, 512 / zones.length + 1, 64); });
  for (let i = 0; i < 300; i++) { c.fillStyle = Math.random() < 0.5 ? '#2a6a1a' : '#5aaa4a'; c.fillRect(Math.random() * 512, Math.random() * 64, 2, 2); }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = THREE.RepeatWrapping;
  const g = new THREE.Group(), floor = new THREE.Mesh(new THREE.CylinderGeometry(R, R, W, 72, 1, true), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })); g.add(floor);
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R + 2, R + 2, W, 72, 1, true), new THREE.MeshLambertMaterial({ color: '#7a808a', flatShading: true })); g.add(outer);
  for (const sy of [-1, 1]) { const wall = new THREE.Mesh(new THREE.RingGeometry(R - 6, R + 2, 72), new THREE.MeshLambertMaterial({ color: '#9aa0aa', side: THREE.DoubleSide, flatShading: true })); wall.rotation.x = Math.PI / 2; wall.position.y = sy * W / 2; g.add(wall); }
  // things standing on the inside: trees, buildings (empty cities)
  const treeM = new THREE.MeshLambertMaterial({ color: '#2f7a2a', flatShading: true }), bldM = new THREE.MeshLambertMaterial({ color: '#b8bcc4', flatShading: true }), winM = new THREE.MeshBasicMaterial({ color: '#2a2f38' });
  for (let i = 0; i < 90; i++) { const a = rand(0, Math.PI * 2), zone = zones[Math.floor(((a / (Math.PI * 2)) % 1) * zones.length)], y = rand(-W / 2 + 3, W / 2 - 3), holder = new THREE.Group(); holder.rotation.y = -a; g.add(holder);
    let m; if (zone === '#8a8a92') { const h = rand(4, 12); m = new THREE.Mesh(new THREE.BoxGeometry(2.5, h, 2.5), bldM); m.position.set(0, y, 0); m.rotation.z = Math.PI / 2; m.position.x = R - h / 2; const w = new THREE.Mesh(new THREE.BoxGeometry(h * 0.8, 0.6, 2.6), winM); m.add(w); }
    else if (zone === '#2a6ad8' || zone === '#c8b070') continue;
    else { m = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 6), treeM); m.rotation.z = Math.PI / 2; m.position.set(R - 2, y, 0); }
    holder.add(m); }
  g.position.set(SCB.x + SC7.ringAt[0], SPACE_Y + SC7.ringAt[1], SCB.z + SC7.ringAt[2]); g.rotation.set(Math.PI / 2 - 0.5, 0.6, 0); scene.add(g); sc.ring = g;
}
function startScattered() {
  buildScatterMoon(); sc.stage = 1; if (sc.mech) { scene.remove(sc.mech.g); sc.mech = null; } sc.pod.lid.visible = true; sc.pod.beam.visible = true; sc.pod.lid.position.set(0, 16, 0); sc.pod.lid.rotation.set(0, 0, 0);
  jack.inSpace = false; jack.vel.set(0, 0, 0); cine = { kind: 'scat', t: 0, step: -1 }; setCine(true, 'Back at the base, everyone is building our own ULTRA POD PRIME...');
}
function nearSCPod() { return sc.stage === 2 && sc.pod && !cine && jack.inSpace && Math.hypot(jack.pos.x - sc.pod.x, jack.pos.z - sc.pod.z) < 14; }
function openSCPod() { cine = { kind: 'scpod', t: 0, step: -1 }; setCine(true, 'Jack opens the POD...'); }
function updateScattered(dt, time) {
  if (pa.stage === 3 && sc.stage === 0 && sc.pendT === 0) sc.pendT = SC7.arrivesAfter;
  if (sc.pendT > 0 && sc.stage === 0 && !cine) { sc.pendT -= dt; if (sc.pendT <= 0) startScattered(); }
  if (sc.stage >= 2 && !sc.built && jack.inSpace && Math.hypot(jack.pos.x - SCB.x, jack.pos.z - SCB.z) < SCB.R + 300) buildScatterMoon();
  if (sc.giant) sc.giant.rotation.y += dt * 0.01;
  if (sc.ring) sc.ring.rotateY(dt * 0.08); // it SPINS: that makes gravity on the inside
  if (sc.stage === 3 && !cine && sc.ringT > 0) { sc.ringT -= dt; if (sc.ringT <= 0) { cine = { kind: 'scring', t: 0, step: -1 }; setCine(true, 'Jack looks up. Something is floating near the moon...'); } }
  if (cine && cine.kind === 'scring') { const T = (cine.t += dt);
    const lines = [[3.5, 'A small RING WORLD, not much bigger than a moon.'], [7.5, 'It has Earth things on it: forests, oceans, and cities...'], [11.5, '...but NO PEOPLE. Where did everyone go?'], [15.5, 'TO BE CONTINUED...']];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); }
    if (T > 19.5) { cine = null; setCine(false); sc.stage = 4; if (!seenDeep.has('ringworld')) { seenDeep.add('ringworld'); FACTS.push({ title: '💍 Ring worlds', text: 'Scientists have imagined giant ring-shaped homes in space. The ring <b>spins</b>, and the spin pushes everything against the inside of the ring, so it feels like gravity. That is called <b>artificial gravity</b>. Look up from the inside, and the ground curves up over your head!' }); factsKnown = FACTS.length; } toast('💍 A RING WORLD with forests, oceans and cities, but no people. TO BE CONTINUED. New journal page: Ring worlds.', 9); }
    return; }
  if (sc.pod && sc.pod.beam.visible) sc.pod.beacon.visible = Math.sin(time * 5) > 0;
  if (cine && cine.kind === 'scat') { const T = (cine.t += dt);
    if (T >= 3.5 && cine.step < 3.5) { cine.step = 3.5; setCine(true, 'Then SOMETHING HAPPENS. Reality CRACKS!'); flash(200); roarShake = 2; playRoar && playRoar(0.6); }
    if (T >= 3.5 && T < 7) { roarShake = 1; if (Math.random() < 0.2) flash(60); }
    if (T >= 7 && cine.step < 7) { cine.step = 7; setCine(true, 'Everyone is SCATTERED into different realities...'); flash(900); }
    if (T >= 8 && cine.step < 8) { cine.step = 8; jack.inSpace = true; const x = SCB.x + 40, z = SCB.z + 40; jack.pos.set(x, spaceGroundY(SCB, x, z) + 1.5, z); jack.vel.set(0, 0, 0); }
    if (T >= 11 && cine.step < 11) { cine.step = 11; setCine(true, 'Jack lands on a MOON. A giant planet with a RING fills the sky, like Jupiter.'); }
    if (T >= 16 && cine.step < 16) { cine.step = 16; setCine(true, 'Jack is scared. He is alone. He has to find something out there...'); }
    if (T >= 20 && cine.step < 20) { cine.step = 20; setCine(true, 'But this moon is SAFE... for now.'); }
    if (T > 24) { cine = null; setCine(false); sc.stage = 2;
      if (!seenDeep.has('jupiter')) { seenDeep.add('jupiter'); FACTS.push({ title: '🪐 Giant planets and their moons', text: 'The real <b>Jupiter</b> is so big that more than 1,300 Earths could fit inside it, and it has about 95 known moons. Jupiter has faint rings made of dust. <b>Saturn</b> has the big bright rings, made of chunks of ice. One of Jupiter’s moons, <b>Europa</b>, has an ocean under its ice.' }); factsKnown = FACTS.length; }
      toast('🪐 Jack is on a strange MOON. Look for the blinking ORANGE BEAM and press E at the POD. New journal page: Giant planets.', 9); }
    return; }
  if (cine && cine.kind === 'scpod') { const T = (cine.t += dt), P = sc.pod, py = spaceGroundY(SCB, P.x, P.z); jack.vel.set(0, 0, 0);
    if (T < 3) { P.lid.position.y = 16 + T * 3; P.lid.rotation.x = T * 0.6; if (Math.random() < 0.3) boom(new THREE.Vector3(P.x, py + 17, P.z), 2); }
    if (T >= 3 && cine.step < 3) { cine.step = 3; P.lid.visible = false; P.beam.visible = false; flash(200); sc.mech = make7278(); sc.mech.pos.set(P.x, py - 8, P.z); sc.mech.g.rotation.y = Math.atan2(jack.pos.x - P.x, jack.pos.z - P.z); setCine(true, 'Inside is a MECH. A RARE one.'); }
    if (sc.mech && T < 9) { sc.mech.pos.y = Math.min(py, sc.mech.pos.y + dt * 4); sc.mech.arms.forEach((a, i) => a.rotation.x = -Math.min(1, Math.max(0, T - 6)) * (i ? 1.2 : 0.2)); }
    if (T >= 6 && cine.step < 6) { cine.step = 6; setCine(true, 'Its name is painted on the chest: 7278.'); roarShake = 0.6; }
    if (T >= 9.5 && cine.step < 9.5) { cine.step = 9.5; setCine(true, '7278 wakes up. Its visor glows. It will protect Jack.'); }
    if (T > 13.5) { cine = null; setCine(false); sc.stage = 3; sc.ringT = SC7.ringAfter; sc.mech.arms.forEach(a => a.rotation.x = 0); jack.samples += 25; toast('🤖 Jack found the rare mech 7278! It follows Jack. +25 samples. TO BE CONTINUED...', 9); }
    return; }
  if (sc.stage >= 3 && sc.mech && jack.inSpace && Math.hypot(jack.pos.x - followB().x, jack.pos.z - followB().z) < followB().R + 40) { const M = sc.mech, dx = jack.pos.x - M.pos.x, dz = jack.pos.z - M.pos.z, d = Math.hypot(dx, dz) || 1;
    if (d > 16) { const sp = Math.min(9, d - 15); M.pos.x += dx / d * sp * dt; M.pos.z += dz / d * sp * dt; M.walk += dt * sp * 0.35; } M.g.rotation.y = Math.atan2(dx, dz);
    M.pos.y = spaceGroundY(followB(), M.pos.x, M.pos.z); M.legs.forEach((l, i) => l.rotation.x = Math.sin(M.walk + i * Math.PI) * 0.4); M.arms.forEach((a, i) => a.rotation.x = -Math.sin(M.walk + i * Math.PI) * 0.25); }
}

// ---------------------------------------------------------------- THE JAMES McCULLEN (Patrick, Dec 16)
// "The world's not safe anymore. The portal opened in the sky for 0.3 seconds. Now came the ship, sending a signal: This is the James McCullen. We are going down...
//  All escape pods have launched. Only a couple will survive... This is escape pod 0.1. Landing boosters online. Preparing for landing." Inside pod 0.1: YOUNG COOPER, only 23.
const jm = { stage: 0, waitT: -1, ship: null, portal: null, pods: [], p01: null, cooper: null };
function jmMakeShip() {
  const g = new THREE.Group(), hull = new THREE.MeshLambertMaterial({ color: '#5a626e', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#2a2e36', flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(14, 10, 70), hull); g.add(body); const nose = new THREE.Mesh(new THREE.ConeGeometry(7, 18, 4), hull); nose.rotation.x = Math.PI / 2; nose.rotation.z = Math.PI / 4; nose.position.z = 44; g.add(nose);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(26, 1.5, 22), dark); w.position.set(sx * 18, -2, -8); g.add(w); }
  const fire = new THREE.Mesh(new THREE.SphereGeometry(6, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff7a1a', transparent: true, opacity: 0.85 })); fire.position.set(4, 4, 10); g.add(fire); g.userData.fire = fire;
  scene.add(g); return g;
}
function jmMakePod(label) { const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: '#c8ccd4', flatShading: true }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(1.8, 3.5, 4, 8), m); g.add(b);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 8), new THREE.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: 0.8 })); flame.rotation.x = Math.PI; flame.position.y = -4.5; g.add(flame); g.userData.flame = flame; g.userData.label = label; scene.add(g); return g; }
function startJM() {
  buildScatterMoon(); jm.stage = 1; jm.pods.forEach(p => scene.remove(p)); jm.pods = []; if (jm.ship) scene.remove(jm.ship); if (jm.p01) scene.remove(jm.p01); if (jm.cooper) scene.remove(jm.cooper.g); jm.cooper = null;
  if (!jack.inSpace || Math.hypot(jack.pos.x - SCB.x, jack.pos.z - SCB.z) > SCB.R) { jack.inSpace = true; const x = SCB.x + 40, z = SCB.z + 40; jack.pos.set(x, spaceGroundY(SCB, x, z) + 1.5, z); jack.vel.set(0, 0, 0); }
  const P = new THREE.Vector3(SCB.x - 150, SPACE_Y + 160, SCB.z - 200); jm.portal = new THREE.Mesh(new THREE.TorusGeometry(30, 4, 8, 32), new THREE.MeshBasicMaterial({ color: '#c06aff' })); jm.portal.position.copy(P); jm.portal.lookAt(jack.pos); jm.portal.visible = false; scene.add(jm.portal);
  jm.ship = jmMakeShip(); jm.ship.position.copy(P); jm.ship.visible = false; jm.from = P.clone();
  cine = { kind: 'jm', t: 0, step: -1 }; setCine(true, 'But the moon is NOT safe anymore...'); }
function nearJMPod() { return jm.stage === 2 && jm.p01 && !cine && Math.hypot(jack.pos.x - jm.p01.position.x, jack.pos.z - jm.p01.position.z) < 10; }
function openJMPod() { cine = { kind: 'jmpod', t: 0, step: -1 }; setCine(true, 'Jack opens ESCAPE POD 0.1...'); }
function updateJM(dt, time) {
  if (sc.stage === 4 && jm.stage === 0 && jm.waitT < 0) jm.waitT = JMC.arrivesAfter;
  if (jm.waitT > 0 && jm.stage === 0 && !cine) { jm.waitT -= dt; if (jm.waitT <= 0) startJM(); }
  if (cine && cine.kind === 'jm') { const T = (cine.t += dt), S = jm.ship;
    // the portal opens for 0.3 seconds
    if (T >= 2.5 && cine.step < 2.5) { cine.step = 2.5; jm.portal.visible = true; flash(120); roarShake = 1; setCine(true, 'A PORTAL opens in the sky... for 0.3 seconds.'); }
    if (T >= 2.8 && jm.portal.visible) { jm.portal.visible = false; S.visible = true; }
    if (S.visible) { const k = Math.min(1, (T - 2.8) / 22); S.position.set(jm.from.x + k * 520, jm.from.y - k * 200, jm.from.z + k * 160); S.rotation.set(0.25 + k * 0.3, 1.1, 0.4 * Math.sin(T)); S.userData.fire.scale.setScalar(1 + Math.random() * 0.6); if (Math.random() < 0.15) boom(S.position.clone().add(new THREE.Vector3(rand(-8, 8), rand(-4, 6), rand(-20, 20))), 4); }
    const lines = [[5, '📻 "This is the JAMES McCULLEN. We are going down. I repeat, we are going down."'], [10, '📻 "All escape pods have launched. Only a couple will survive."'], [14, '📻 "This is escape pod 12. Boosters cut off."'], [16.5, '📻 "This is escape pod 13. Boosters off."'], [19, '📻 "This is escape pod 122..." "This is escape pod..."'], [22.5, '📻 "This is escape pod 0.1. Landing boosters ONLINE. Preparing for landing."']];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt);
      if (at >= 10 && at < 22.5) for (let i = 0; i < 2; i++) { const p = jmMakePod('x'); p.position.copy(S.position).add(new THREE.Vector3(rand(-10, 10), -6, rand(-20, 20))); p.userData.v = new THREE.Vector3(rand(-20, 20), rand(-30, -10), rand(-20, 20)); p.userData.off = at >= 14; jm.pods.push(p); }
      if (at === 22.5) { const p = jmMakePod('0.1'); p.position.set(jack.pos.x - 30, jack.pos.y + 160, jack.pos.z - 25); p.userData.v = new THREE.Vector3(0, -40, 0); p.userData.p01 = true; jm.p01 = p; } }
    for (const p of jm.pods) { const v = p.userData.v; if (p.userData.off) { p.userData.flame.visible = false; v.y -= dt * 8; } p.position.addScaledVector(v, dt); p.rotation.z += dt * (p.userData.off ? 2 : 0.3); }
    if (jm.p01) { const P = jm.p01, gy = spaceGroundY(SCB, P.position.x, P.position.z) + 3.8, v = P.userData.v; if (P.position.y > gy) { v.y = Math.min(-4, v.y + dt * (P.position.y - gy < 60 ? 30 : 0)); P.position.y = Math.max(gy, P.position.y + v.y * dt); P.userData.flame.scale.y = 1 + Math.random(); } else if (!P.userData.down) { P.userData.down = true; P.userData.flame.visible = false; boom(P.position.clone().setY(gy - 3), 5); roarShake = 0.8; } }
    if (T >= 25 && cine.step < 25) { cine.step = 25; flash(300); roarShake = 2.5; boom(S.position.clone(), 40); S.visible = false; setCine(true, 'Far away, the James McCullen CRASHES.'); }
    if (T > 29) { cine = null; setCine(false); jm.pods.forEach(p => scene.remove(p)); jm.pods = []; jm.stage = 2; if (jm.p01) { const P = jm.p01; P.position.y = spaceGroundY(SCB, P.position.x, P.position.z) + 3.8; P.userData.flame.visible = false; }
      toast('📦 ESCAPE POD 0.1 landed nearby! Go to it and press E.', 8); }
    return; }
  if (cine && cine.kind === 'jmpod') { const T = (cine.t += dt), P = jm.p01; jack.vel.set(0, 0, 0);
    if (T >= 2 && cine.step < 2) { cine.step = 2; flash(150); P.rotation.x = 0.4; const c = makePerson(JMC.cooperShirt); c.g.scale.setScalar(1.15); c.g.position.set(P.position.x + 4, spaceGroundY(SCB, P.position.x + 4, P.position.z + 3), P.position.z + 3); c.g.rotation.y = Math.atan2(jack.pos.x - c.g.position.x, jack.pos.z - c.g.position.z); scene.add(c.g); jm.cooper = { ...c, walk: 0 }; setCine(true, 'Someone climbs out...'); }
    if (T >= 5.5 && cine.step < 5.5) { cine.step = 5.5; setCine(true, 'It is COOPER... but YOUNG. He is only 23.'); }
    if (T >= 10 && cine.step < 10) { cine.step = 10; setCine(true, 'This Cooper is from ANOTHER REALITY.'); }
    if (T >= 13.5 && cine.step < 13.5) { cine.step = 13.5; setCine(true, 'TO BE CONTINUED...'); }
    if (T > 17) { cine = null; setCine(false); jm.stage = 3; jack.samples += 25; toast('🧑‍🚀 YOUNG COOPER (23) is with Jack and 7278 now. +25 samples. TO BE CONTINUED...', 9); }
    return; }
  if (jm.stage === 3 && jm.cooper && jack.inSpace && Math.hypot(jack.pos.x - followB().x, jack.pos.z - followB().z) < followB().R + 40) { const c = jm.cooper, p = c.g.position, dx = jack.pos.x - p.x, dz = jack.pos.z - p.z, d = Math.hypot(dx, dz) || 1;
    if (d > 5) { const sp = Math.min(7, d - 4); p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; c.walk += dt * sp * 2; c.arms.forEach((a, i) => a.rotation.x = Math.sin(c.walk + i * Math.PI) * 0.6); } c.g.rotation.y = Math.atan2(dx, dz); p.y = spaceGroundY(followB(), p.x, p.z); }
}

// ---------------------------------------------------------------- ATMOSPHERE ENTRY + ATMOSPHERE TITANS (Patrick, Dec 16)
// "When you head down to a planet you need a rocket because you have to enter its atmosphere... it shows the orange and the plasma burning off as you enter."
// "There's atmosphere titans that are pretty annoying. They're small, but they come in like thousands. There's only one herd on the entire planet. They could jump scare you."
const ent = { lastBody: undefined, rocket: null, glow: null, overlay: null, herds: {} };
function entryOverlay() { if (ent.overlay) return ent.overlay; const d = document.createElement('div'); d.dataset.cine = 1; Object.assign(d.style, { position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at center, rgba(255,240,180,0) 30%, rgba(255,140,40,0.55) 70%, rgba(255,60,20,0.85) 100%)', opacity: 0, pointerEvents: 'none', zIndex: 48 }); document.body.appendChild(d); ent.overlay = d; return d; }
function startEntry(b) {
  const x = jack.pos.x, z = jack.pos.z; ent.land = new THREE.Vector3(x, spaceGroundY(b, x, z), z); ent.body = b;
  if (!ent.rocket) { ent.rocket = rocket.clone(); ent.rocket.visible = true; scene.add(ent.rocket);
    const glow = new THREE.Group(); const shield = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0.85, fog: false })); glow.add(shield);
    for (let i = 0; i < 10; i++) { const st = new THREE.Mesh(new THREE.ConeGeometry(0.5, rand(8, 18), 5), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffd23a' : '#ff5a1a', transparent: true, opacity: 0.7, fog: false })); const a = i / 10 * Math.PI * 2; st.position.set(Math.cos(a) * 4, 6, Math.sin(a) * 4); glow.add(st); }
    ent.glow = glow; scene.add(glow); }
  ent.rocket.visible = true; ent.glow.visible = true; jack.group.visible = false; jack.vel.set(0, 0, 0);
  cine = { kind: 'entry', t: 0, step: -1 }; setCine(true, '🚀 Entering the ATMOSPHERE of ' + b.name + '...'); playRoar && playRoar(0.3);
}
function makeAtmoTitans(b) {
  const geo = mergeGeometries([new THREE.BoxGeometry(0.9, 0.7, 1.3).translate(0, 0.6, 0), new THREE.BoxGeometry(0.6, 0.5, 0.6).translate(0, 1.0, 0.8), new THREE.ConeGeometry(0.15, 0.5, 4).translate(0, 1.4, 0.8)]);
  const col = new THREE.Color(b.atmo.sky).lerp(new THREE.Color('#222222'), 0.55), mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: col, flatShading: true }), ATT.count);
  const a0 = rand(0, 6.3), r0 = b.R * 0.5, h = { b, mesh, cx: b.x + Math.cos(a0) * r0, cz: b.z + Math.sin(a0) * r0, dir: rand(0, 6.3), offs: [], mode: 'graze', t: 0, cool: 0 };
  for (let i = 0; i < ATT.count; i++) { const a = rand(0, 6.3), r = Math.sqrt(Math.random()) * ATT.herdSize; h.offs.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, ph: rand(0, 6.3), sp: rand(2.5, 5) }); }
  scene.add(mesh); ent.herds[b.id] = h; return h;
}
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _s4 = new THREE.Vector3(0.6, 0.6, 0.6), _p4 = new THREE.Vector3(), _e4 = new THREE.Euler();
function updateAtmosphere(dt, time) {
  // the fiery entry
  if (cine && cine.kind === 'entry') { const T = (cine.t += dt), R = ent.rocket, L = ent.land, k = Math.min(1, T / 5), y = L.y + 260 * (1 - k) * (1 - k) + 2;
    R.position.set(L.x, y, L.z); R.rotation.set(0, T, 0); ent.glow.position.set(L.x, y - 1, L.z); const burn = T < 3.6 ? 1 : Math.max(0, 1 - (T - 3.6) * 1.5);
    ent.glow.visible = burn > 0.05; ent.glow.children.forEach((c, i) => { if (i) { c.scale.y = 0.6 + Math.random() * 0.8; c.material.opacity = 0.7 * burn; } else c.material.opacity = 0.85 * burn; }); ent.glow.scale.setScalar(1 + Math.sin(T * 30) * 0.06);
    entryOverlay().style.opacity = (burn * (0.7 + Math.random() * 0.3)).toFixed(2); roarShake = Math.max(roarShake, burn * 0.9); jack.pos.set(L.x, y, L.z);
    if (T >= 2 && cine.step < 2) { cine.step = 2; setCine(true, 'The air is so squeezed in front of the rocket that it turns into glowing PLASMA!'); }
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'Landing boosters on...'); }
    if (T > 6) { cine = null; setCine(false); ent.overlay.style.opacity = 0; ent.rocket.visible = false; ent.glow.visible = false; jack.group.visible = true; jack.pos.set(L.x, L.y + 1.5, L.z); jack.vel.set(0, 0, 0);
      if (!seenDeep.has('entry')) { seenDeep.add('entry'); FACTS.push({ title: '🔥 Entering an atmosphere', text: 'A spacecraft coming down from space moves so fast that it squeezes the air in front of it. Squeezed air gets HOT, hotter than lava, and glows orange: that is <b>plasma</b>. A <b>heat shield</b> on the bottom keeps the astronauts safe.' }); factsKnown = FACTS.length; }
      toast('🌫️ You landed on ' + ent.body.name + '. Watch out for the ATMOSPHERE TITANS herd!', 5); }
    return; }
  const here = jack.inSpace ? spaceBodyAt(jack.pos.x, jack.pos.z) : null, airy = here && here.atmo && spaceBodies.includes(here) ? here : null;
  if (airy && airy !== ent.lastBody && ent.lastBody !== undefined && !cine && !jack.dead && started) { const prev = ent.lastBody; ent.lastBody = airy; if (prev === null) { startEntry(airy); return; } }
  if (airy && airy !== ent.seenOn) { ent.seenOn = airy; ent.herdHere = Math.random() < ATT.chance; } if (!airy) ent.seenOn = null; // the herd is NOT always there (Patrick)
  if (!cine) ent.lastBody = here || null;
  // the herds (only the one on the world Jack is on is moved; others are hidden)
  for (const id in ent.herds) ent.herds[id].mesh.visible = !!(airy && airy.id === id && ent.herdHere);
  if (!airy || !ent.herdHere) return; const h = ent.herds[airy.id] || makeAtmoTitans(airy), B = airy, dj = Math.hypot(jack.pos.x - h.cx, jack.pos.z - h.cz);
  h.cool -= dt;
  if (h.mode === 'graze') { h.dir += rand(-0.4, 0.4) * dt; h.cx += Math.cos(h.dir) * 3 * dt; h.cz += Math.sin(h.dir) * 3 * dt; const rr = Math.hypot(h.cx - B.x, h.cz - B.z); if (rr > B.R * 0.75) h.dir = Math.atan2(B.z - h.cz, B.x - h.cx);
    if (dj < ATT.scareDistance && h.cool <= 0 && !cine && !jack.dead) { h.mode = 'swarm'; h.t = 0; playRoar && playRoar(0.45); roarShake = 1.6; flash(80); toast('😱 ATMOSPHERE TITANS! THOUSANDS of them! Shoot or RUN!', 4); } }
  else if (h.mode === 'swarm') { h.t += dt; const dx = jack.pos.x - h.cx, dz = jack.pos.z - h.cz, d = Math.hypot(dx, dz) || 1; h.cx += dx / d * Math.min(d, 14 * dt); h.cz += dz / d * Math.min(d, 14 * dt);
    if (d < ATT.herdSize * 0.6 && (h.bite = (h.bite || 0) - dt) <= 0) { h.bite = 1; hurtJack(ATT.bite); }
    if (h.t > ATT.swarmTime) { h.mode = 'flee'; h.t = 0; h.dir = Math.atan2(h.cz - jack.pos.z, h.cx - jack.pos.x); } }
  else { h.t += dt; h.cx += Math.cos(h.dir) * 12 * dt; h.cz += Math.sin(h.dir) * 12 * dt; const rr = Math.hypot(h.cx - B.x, h.cz - B.z); if (rr > B.R * 0.8) { h.cx = B.x + (h.cx - B.x) * B.R * 0.8 / rr; h.cz = B.z + (h.cz - B.z) * B.R * 0.8 / rr; } if (h.t > 6) { h.mode = 'graze'; h.cool = 20; } }
  const hop = h.mode === 'graze' ? 0.4 : 2.2, face = h.mode === 'swarm' ? Math.atan2(jack.pos.x - h.cx, jack.pos.z - h.cz) : h.mode === 'flee' ? Math.atan2(Math.cos(h.dir), Math.sin(h.dir)) : Math.atan2(Math.cos(h.dir), Math.sin(h.dir));
  for (let i = 0; i < h.offs.length; i++) { const o = h.offs[i], x = h.cx + o.x, z = h.cz + o.z, gy = spaceGroundY(B, x, z), j = Math.abs(Math.sin(time * o.sp + o.ph)) * hop;
    _p4.set(x, gy + j, z); _e4.set(0, face + Math.sin(o.ph) * 0.4, 0); _q4.setFromEuler(_e4); _m4.compose(_p4, _q4, _s4); h.mesh.setMatrixAt(i, _m4); }
  h.mesh.instanceMatrix.needsUpdate = true;
}
function hitAtmo(b) { const here = jack.inSpace ? spaceBodyAt(jack.pos.x, jack.pos.z) : null, h = here && ent.herds[here.id]; if (!h || !h.mesh.visible) return false; const p = b.mesh.position;
  if (Math.hypot(p.x - h.cx, p.z - h.cz) < ATT.herdSize && Math.abs(p.y - spaceGroundY(here, p.x, p.z)) < 4) { boom(p.clone(), 3); if (h.mode !== 'flee') { h.hits = (h.hits || 0) + 1; if (h.hits >= ATT.shotsToScare) { h.hits = 0; h.mode = 'flee'; h.t = 0; h.dir = Math.atan2(h.cz - jack.pos.z, h.cx - jack.pos.x); toast('💨 The herd RUNS AWAY!', 2.5); jack.samples += 2; } } return true; }
  return false; }

// ---------------------------------------------------------------- THE BLACK HOLE (Patrick, Dec 16)
// "Every reality has a portal open under every living thing. Teleports them all to the same reality, a planet under a black hole. Black hole's pulling the planet in.
//  There's some machines around the other realities that can make portals... we might just be able to destroy the black hole, but there's a 0.0.0.1% chance."
// "They don't. Everyone goes blind on the radar and they are in a wormhole going so fast it's bending time."
const BHP = spaceBodies.find(b => b.id === 'bhplanet');
const bh = { stage: 0, waitT: -1, built: false, hole: null, disk: null, halo: null, rocks: [], machines: [], people: [], portals: [], pull: 0, blind: false, tunnel: null, meter: null, on: 0 };
function followB() { return bh.stage >= 2 ? BHP : SCB; }
function bhGY(x, z) { return spaceGroundY(BHP, x, z); }
function buildBlackHole() {
  if (bh.built) return; bh.built = true; const B = BHP, C = new THREE.Vector3(B.x, SPACE_Y + 480, B.z - 520), g = new THREE.Group(); g.position.copy(C); scene.add(g); bh.hole = g; bh.C = C;
  g.add(new THREE.Mesh(new THREE.SphereGeometry(BHC.holeSize, 32, 20), new THREE.MeshBasicMaterial({ color: '#000000', fog: false })));
  // the disk of hot gas (white-hot inside, orange, then dark red outside)
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'), gr = x.createRadialGradient(128, 128, 40, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.38, '#fff6d8'); gr.addColorStop(0.5, '#ffd27a'); gr.addColorStop(0.7, BHC.diskColor); gr.addColorStop(0.9, '#8a2a10'); gr.addColorStop(1, 'rgba(60,10,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.25})`; const a = Math.random() * 6.3, r = 50 + Math.random() * 75; x.fillRect(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 6, 1.5); }
  const tex = new THREE.CanvasTexture(cv), diskM = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false });
  const disk = new THREE.Mesh(new THREE.CircleGeometry(BHC.holeSize * 3.2, 64), diskM); disk.rotation.x = Math.PI / 2 - 0.22; g.add(disk); bh.disk = disk;
  // the bent light: the far side of the disk shows up as a glowing ring around the ball
  const halo = new THREE.Mesh(new THREE.RingGeometry(BHC.holeSize * 1.02, BHC.holeSize * 1.5, 64), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide })); g.add(halo); bh.halo = halo;
  const ph = new THREE.Mesh(new THREE.TorusGeometry(BHC.holeSize * 1.01, 1.6, 6, 64), new THREE.MeshBasicMaterial({ color: '#fff2c8', fog: false })); halo.add(ph);
  // rocks on the ground, and rocks being pulled up into the sky
  const rockM = new THREE.MeshLambertMaterial({ color: '#4a3a58', flatShading: true });
  for (let i = 0; i < 35; i++) { const a = rand(0, 6.3), r = rand(15, B.R - 10), px = B.x + Math.cos(a) * r, pz = B.z + Math.sin(a) * r, m = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(1, 4), 0), rockM); m.position.set(px, bhGY(px, pz) + 0.6, pz); scene.add(m); }
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(0.6, 2.2), 0), rockM); scene.add(m); bh.rocks.push({ m, t: rand(0, 1), a: rand(0, 6.3), r: rand(10, B.R - 10) }); }
  // the PORTAL MACHINES from the other realities
  const frameM = new THREE.MeshLambertMaterial({ color: '#6a7078', flatShading: true }), conM = new THREE.MeshLambertMaterial({ color: '#2a2e36', flatShading: true });
  for (let i = 0; i < BHC.machines; i++) { const a = i / BHC.machines * Math.PI * 2 + 0.5, px = B.x + Math.cos(a) * 75, pz = B.z + Math.sin(a) * 75, py = bhGY(px, pz), m = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(7, 8, 2, 8), frameM); base.position.y = 1; m.add(base);
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.5, 14, 1.5), frameM); p.position.set(sx * 6.5, 8, 0); m.add(p); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.8, 8, 24), new THREE.MeshBasicMaterial({ color: '#5a5a66' })); ring.position.y = 9; m.add(ring);
    const core = new THREE.Mesh(new THREE.CircleGeometry(5, 24), new THREE.MeshBasicMaterial({ color: '#c06aff', transparent: true, opacity: 0, side: THREE.DoubleSide })); ring.add(core);
    const con = new THREE.Mesh(new THREE.BoxGeometry(3, 2.5, 2), conM); con.position.set(0, 3.2, 7); m.add(con);
    m.position.set(px, py, pz); m.lookAt(C.x, py, C.z); scene.add(m); bh.machines.push({ g: m, ring, core, on: false, x: px, z: pz, beam: null }); }
  // the PULL meter
  const d = document.createElement('div'); Object.assign(d.style, { position: 'fixed', top: '64px', left: '50%', transform: 'translateX(-50%)', padding: '4px 12px', background: 'rgba(0,0,0,0.6)', color: '#ffb36a', font: 'bold 15px sans-serif', borderRadius: '8px', display: 'none', zIndex: 20 }); document.body.appendChild(d); bh.meter = d;
}
function startBlackHole() {
  buildBlackHole(); bh.stage = 1; bh.pull = 0; jack.vel.set(0, 0, 0);
  const ringM = new THREE.MeshBasicMaterial({ color: '#c06aff', side: THREE.DoubleSide, transparent: true, opacity: 0.9 }), spots = [jack.pos.clone()];
  if (jm.cooper) spots.push(jm.cooper.g.position.clone()); if (sc.mech) spots.push(sc.mech.pos.clone());
  for (let i = 0; i < 14; i++) { const a = rand(0, 6.3), r = rand(10, 60); spots.push(new THREE.Vector3(jack.pos.x + Math.cos(a) * r, 0, jack.pos.z + Math.sin(a) * r)); }
  for (const p of spots) { const b = jack.inSpace ? spaceBodyAt(p.x, p.z) : null, y = b ? spaceGroundY(b, p.x, p.z) : (jack.inSpace ? p.y : heightAt(p.x, p.z)); const m = new THREE.Mesh(new THREE.RingGeometry(1.5, 3, 24), ringM); m.rotation.x = -Math.PI / 2; m.position.set(p.x, y + 0.15, p.z); m.scale.setScalar(0.01); scene.add(m); bh.portals.push(m); }
  cine = { kind: 'bhport', t: 0, step: -1 }; setCine(true, 'Then, in EVERY reality, a PORTAL opens under every living thing...');
}
function bhLand() { // everyone falls through into the same reality
  const B = BHP, lx = B.x + 20, lz = B.z + 60; jack.inSpace = true; jack.pos.set(lx, bhGY(lx, lz) + 1.5, lz); jack.vel.set(0, 0, 0);
  if (jm.cooper) { const p = jm.cooper.g.position; p.set(lx + 4, bhGY(lx + 4, lz + 3), lz + 3); }
  if (sc.mech) { sc.mech.pos.set(lx - 14, bhGY(lx - 14, lz + 6), lz + 6); }
  const shirts = ['#c84a3a', '#3a8a4a', '#d8a83a', '#6a4ab8', '#3a7ac8', '#8a8a8a'];
  for (let i = 0; i < BHC.people; i++) { const mart = i % 4 === 3, c = mart ? makeMartian() : makePerson(shirts[i % shirts.length]), a = rand(0, 6.3), r = rand(8, 30), px = lx + Math.cos(a) * r, pz = lz + Math.sin(a) * r;
    c.g.position.set(px, bhGY(px, pz), pz); c.g.rotation.y = rand(0, 6.3); scene.add(c.g); bh.people.push({ ...c, home: new THREE.Vector3(px, 0, pz), walk: rand(0, 6), tx: px, tz: pz }); }
  bh.portals.forEach(m => scene.remove(m)); bh.portals = [];
}
function nearBHMachine() { if (bh.stage !== 2 || cine || !jack.inSpace) return null; return bh.machines.find(m => !m.on && Math.hypot(jack.pos.x - m.x, jack.pos.z - m.z) < 13) || null; }
function useBHMachine(m) { cine = { kind: 'bhmach', t: 0, step: -1, m }; setCine(true, 'Jack switches on a PORTAL MACHINE from another reality...'); }
function bhTunnel() {
  if (bh.tunnel) return bh.tunnel; const g = new THREE.Group(), cols = ['#6a3aff', '#3ac8ff', '#c06aff', '#ffffff'];
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(16 + Math.sin(i * 0.4) * 3, 0.5 + (i % 3) * 0.3, 6, 28), new THREE.MeshBasicMaterial({ color: cols[i % 4], fog: false, transparent: true, opacity: 0.8 })); m.position.set(Math.sin(i * 0.25) * 6, Math.cos(i * 0.18) * 5, -i * 12); g.add(m); }
  for (let i = 0; i < 160; i++) { const a = rand(0, 6.3), r = rand(10, 15), m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, rand(6, 20)), new THREE.MeshBasicMaterial({ color: '#e8f4ff', fog: false })); m.position.set(Math.cos(a) * r, Math.sin(a) * r, -rand(0, 840)); g.add(m); }
  g.position.set(BHP.x, SPACE_Y + 3000, BHP.z); g.visible = false; scene.add(g); bh.tunnel = g; return g;
}
function bhFacts(which) {
  if (which === 'hole' && !seenDeep.has('blackhole')) { seenDeep.add('blackhole'); FACTS.push({ title: '🕳️ Black holes', text: 'A <b>black hole</b> is a place where so much stuff is squeezed so tight that its gravity pulls in EVERYTHING, even light. That is why it looks black. The edge you cannot come back from is called the <b>event horizon</b>. The glowing ring around it is hot gas spinning around very fast. As far as scientists know, nothing can destroy a black hole. It only shrinks very, very slowly over trillions of trillions of years.' }); factsKnown = FACTS.length; }
  if (which === 'time' && !seenDeep.has('timebend')) { seenDeep.add('timebend'); FACTS.push({ title: '⏳ Bending time', text: 'Albert Einstein figured out that time is not the same for everyone. When you go VERY fast, or are close to something with strong gravity, your clock runs <b>slower</b> than everyone else&#39;s. Astronauts on the Space Station age a tiny bit slower than people on Earth. A <b>wormhole</b> is an idea from science: a tunnel through space and time. Nobody has ever found a real one.'.replace(/&#39;/g, '’') }); factsKnown = FACTS.length; }
}
function updateBlackHole(dt, time) {
  if (jm.stage >= 3 && bh.stage === 0 && bh.waitT < 0) bh.waitT = BHC.arrivesAfter;
  if (bh.waitT > 0 && bh.stage === 0 && !cine) { bh.waitT -= dt; if (bh.waitT <= 0) startBlackHole(); }
  if (bh.stage >= 2 && !bh.built) buildBlackHole();
  if (!bh.built) return;
  const nearP = jack.inSpace && Math.hypot(jack.pos.x - BHP.x, jack.pos.z - BHP.z) < BHP.R + 200;
  bh.disk.rotation.z += dt * 0.25; bh.halo.lookAt(camera.position); bh.halo.rotation.z += dt * 0.3;
  for (const r of bh.rocks) { r.t += dt * 0.06; if (r.t > 1) { r.t = 0; r.a = rand(0, 6.3); r.r = rand(10, BHP.R - 10); }
    const px = BHP.x + Math.cos(r.a) * r.r, pz = BHP.z + Math.sin(r.a) * r.r, k = r.t * r.t; r.m.position.set(px + (bh.C.x - px) * k, bhGY(px, pz) + (bh.C.y - bhGY(px, pz)) * k, pz + (bh.C.z - pz) * k); r.m.rotation.x += dt * 2; r.m.scale.setScalar(1 - k * 0.6); }
  for (const m of bh.machines) { m.ring.rotation.z += dt * (m.on ? 3 : 0.3); m.core.material.opacity = m.on ? 0.55 + Math.sin(time * 6) * 0.2 : 0; if (m.on) m.ring.material.color.set('#c06aff'); }
  for (const p of bh.people) { if (Math.hypot(p.g.position.x - p.tx, p.g.position.z - p.tz) < 1) { const a = rand(0, 6.3), r = rand(0, 10); p.tx = p.home.x + Math.cos(a) * r; p.tz = p.home.z + Math.sin(a) * r; }
    const P = p.g.position, dx = p.tx - P.x, dz = p.tz - P.z, d = Math.hypot(dx, dz) || 1; P.x += dx / d * 1.5 * dt; P.z += dz / d * 1.5 * dt; P.y = bhGY(P.x, P.z); p.g.rotation.y = Math.atan2(dx, dz); p.walk += dt * 4; p.arms.forEach((a, i) => a.rotation.x = Math.sin(p.walk + i * Math.PI) * 0.5); }
  // the PULL meter
  const showMeter = bh.stage === 2 && nearP && !cine; bh.meter.style.display = showMeter ? 'block' : 'none';
  if (bh.stage === 2 && !cine) { bh.pull += dt * 100 / BHC.pullTime; if (Math.random() < dt * 0.08) roarShake = Math.max(roarShake, 0.5);
    if (bh.pull >= 100) { bh.pull = 60; flash(250); roarShake = 2; if (nearP) hurtJack(15); toast('🕳️ The black hole YANKS the planet closer! The ground shakes. The pull drops back to 60%. Hurry!', 6); }
    bh.meter.textContent = `🕳️ BLACK HOLE PULL: ${Math.floor(bh.pull)}%   ⚙️ MACHINES ON: ${bh.on}/${BHC.machines}`; }
  if (cine && cine.kind === 'bhport') { const T = (cine.t += dt);
    for (const m of bh.portals) { m.scale.setScalar(Math.min(1.6, T * 0.5)); m.rotation.z += dt * 3; }
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'Everyone FALLS through!'); flash(700); roarShake = 1.5; }
    if (T >= 4.6 && cine.step < 4.6) { cine.step = 4.6; bhLand(); }
    if (T >= 7 && cine.step < 7) { cine.step = 7; setCine(true, 'They all land in the SAME reality: a planet under a BLACK HOLE.'); }
    if (T >= 11.5 && cine.step < 11.5) { cine.step = 11.5; setCine(true, 'The black hole is PULLING the planet in.'); roarShake = 1.5; }
    if (T >= 15.5 && cine.step < 15.5) { cine.step = 15.5; setCine(true, 'But there are PORTAL MACHINES here, from the other realities. If we use them, we MIGHT destroy the black hole...'); }
    if (T >= 20 && cine.step < 20) { cine.step = 20; setCine(true, '...but there is only a 0.0.0.1% chance. If it doesn&#39;t work, we&#39;re all COOKED.'.replace(/&#39;/g, '’')); }
    if (T > 24) { cine = null; setCine(false); bh.stage = 2; bhFacts('hole'); toast('⚙️ Find the 3 PORTAL MACHINES (purple dots on the radar) and press E at each one. Watch the PULL meter! New journal page: Black holes.', 10); }
    return; }
  if (cine && cine.kind === 'bhmach') { const T = (cine.t += dt), m = cine.m; jack.vel.set(0, 0, 0);
    if (T >= 1.5 && cine.step < 1.5) { cine.step = 1.5; m.on = true; bh.on++; flash(120); const a = m.ring.getWorldPosition(new THREE.Vector3()); m.beam = tpBeam(a, bh.C.clone(), '#c06aff', 1.2); m.beam.material.fog = false; setCine(true, `Machine ${bh.on} of ${BHC.machines} is ON. Its beam reaches up to the black hole.`); roarShake = 1; }
    if (T > 5) { cine = null; setCine(false); if (bh.on >= BHC.machines) { bh.stage = 3; cine = { kind: 'bhworm', t: 0, step: -1 }; setCine(true, 'All 3 PORTAL MACHINES fire at the black hole...'); }
      else toast(`⚙️ ${bh.on} of ${BHC.machines} portal machines ON. Find the next one.`, 5); }
    return; }
  if (cine && cine.kind === 'bhworm') { const T = (cine.t += dt), tun = bhTunnel();
    if (T < 11) { roarShake = Math.max(roarShake, 0.6); for (const m of bh.machines) if (m.beam) m.beam.scale.x = m.beam.scale.z = 1 + Math.random() * 0.8; }
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'Only a 0.0.0.1% chance...'); }
    if (T >= 7.5 && cine.step < 7.5) { cine.step = 7.5; flash(600); roarShake = 2.5; setCine(true, 'It does NOT destroy the black hole.'); }
    if (T >= 11 && cine.step < 11) { cine.step = 11; flash(900); bh.blind = true; tun.visible = true; for (const m of bh.machines) if (m.beam) { scene.remove(m.beam); m.beam = null; } setCine(true, 'Instead, the beams rip open a WORMHOLE, and everyone is pulled in!'); }
    if (T >= 15.5 && cine.step < 15.5) { cine.step = 15.5; setCine(true, 'Everyone goes BLIND on the radar. NO SIGNAL.'); }
    if (T >= 19.5) { const yr = 2026 + Math.floor(Math.pow(Math.max(0, T - 19.5), 3) * 9); if (cine.step < 19.5 || Math.random() < 0.3) { cine.step = 19.5; setCine(true, `They are going so fast that it is BENDING TIME. Outside, the year is ${yr}...`); } }
    if (T >= 26.5 && cine.step < 26.5) { cine.step = 26.5; setCine(true, 'TO BE CONTINUED...'); }
    if (T > 30) { cine = null; setCine(false); tun.visible = false; bh.blind = false; bh.stage = 4; bhFacts('time'); jack.samples += 30; toast('🌀 The black hole is still there, but the wormhole spat everyone back out... TO BE CONTINUED. +30 samples. New journal page: Bending time.', 10); }
    return; }
}

// ---------------------------------------------------------------- DOOMSDAY HAS BEGUN (Patrick, Dec 16)
// "The sky turns green, the sun turns green. Then a laser from the other side of the galaxy is shooting faster than light at Earth and all the other planets.
//  If that thing were to hit anything, it would destroy the universe... The tripods put their differences aside to save the universe."
// "Get destroyed by the Doomsday King. Frozen in ice and thrown into a volcano. The Doomsday King has Patrick's helmet, but it's green. Will this be the end?
//  Will we find a way to stop it? There's got to be one way to beat the Doomsday King."
const ds = { stage: 0, waitT: -1, green: 0, tris: [], beams: [], laser: null, timer: 0, meter: null, king: null, ice: null, sunBall: null, ready: 0 };
const DSP = { x: 0, z: 200 };
function makeDoomKing() {
  const g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true }), armor = L(DSC.kingArmor), hood = L(DSC.kingHoodie), helmM = L(DSC.kingHelmet);
  const legs = []; for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.3, 0.5), armor); l.geometry.translate(0, -0.65, 0); l.position.set(sx * 0.28, 1.3, 0); g.add(l); legs.push(l); }
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.65), hood); body.position.y = 1.95; g.add(body);
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.1), armor); chest.position.set(0, 2.15, 0.36); g.add(chest);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 0.7), armor); belt.position.y = 1.35; g.add(belt);
  const arms = []; for (const sx of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.25, 0.4), hood); a.geometry.translate(0, -0.55, 0); a.position.set(sx * 0.75, 2.5, 0); g.add(a); const pad = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.55), armor); pad.position.set(sx * 0.75, 2.62, 0); g.add(pad); arms.push(a); }
  // Patrick's helmet from KBS (round, with a visor bar), but GREEN
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 12), helmM); helm.position.y = 3.0; g.add(helm);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.2), new THREE.MeshBasicMaterial({ color: '#7aff5a' })); visor.position.set(0, 3.05, 0.42); g.add(visor);
  const hoodBack = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), hood); hoodBack.position.set(0, 3.0, -0.12); hoodBack.rotation.x = -0.5; g.add(hoodBack);
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.4, 1, 6), new THREE.MeshLambertMaterial({ color: DSC.kingCape, side: THREE.DoubleSide })); cape.geometry.translate(0, -1.2, 0); cape.position.set(0, 2.6, -0.4); cape.rotation.x = 0.12; g.add(cape);
  g.scale.setScalar(DSC.kingSize); scene.add(g); return { g, arms, legs, cape, visor, pos: g.position };
}
function dsGreenSun() { if (ds.sunBall) return; ds.sunBall = new THREE.Mesh(new THREE.SphereGeometry(40, 20, 14), new THREE.MeshBasicMaterial({ color: DSC.sunColor, fog: false })); scene.add(ds.sunBall); }
function dsTint(dt) {
  ds.green += (((ds.stage >= 1 && ds.stage <= 3) || (it.stage >= 1 && it.stage <= 3) ? (jack.inSpace ? 0 : 1) : 0) - ds.green) * Math.min(1, dt * 0.6);
  if (ds.green > 0.01) { const G = new THREE.Color(DSC.skyColor); scene.background.lerp(G, ds.green * 0.85); scene.fog.color.lerp(G, ds.green * 0.85); sun.color.set('#fff4d6').lerp(new THREE.Color(DSC.sunColor), ds.green); }
  else sun.color.set('#fff4d6');
  if (cine && cine.kind === 'nmsea') { scene.background.set('#0a2a44'); scene.fog.color.set('#0a2a44'); }
  if (cine && cine.kind === 'nbr') { scene.background.set('#020208'); scene.fog.color.set('#020208'); }
  if (cine && cine.kind === 'brip') { const T = cine.t; if (T >= 10 && T < 67) { scene.background.set('#020208'); scene.fog.color.set('#020208'); } else if (T < 10) { const R = new THREE.Color('#5a0a1a'); scene.background.lerp(R, Math.min(1, T / 4)); scene.fog.color.lerp(R, Math.min(1, T / 4)); } }
  if (ds.sunBall) { ds.sunBall.visible = ds.green > 0.05; ds.sunBall.position.copy(camera.position).add(new THREE.Vector3(80, 140, 40).normalize().multiplyScalar(900)); }
}
function dsLaserTip() { const k = Math.min(1, Math.max(0, 1 - ds.timer / DSC.laserTime)); return ds.L0.clone().lerp(ds.L1, 0.55 + k * 0.35); }
function dsSetLaser(tip) { const L = ds.laser, a = ds.L0, d = a.distanceTo(tip); L.position.copy(a).add(tip).multiplyScalar(0.5); L.scale.set(1, d, 1); L.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(a).normalize()); ds.tip.position.copy(tip); }
function startDoomsday() {
  ds.stage = 1; ds.ready = 0; ds.tris.forEach(t => scene.remove(t.g)); ds.tris = []; ds.beams.forEach(b => scene.remove(b)); ds.beams = []; if (ds.king) { scene.remove(ds.king.g); ds.king = null; }
  dsGreenSun(); jack.inSpace = false; jack.vel.set(0, 0, 0); jack.pos.set(DSP.x, heightAt(DSP.x, DSP.z - 30) + 1, DSP.z - 30);
  const gy = heightAt(DSP.x, DSP.z); ds.L0 = new THREE.Vector3(DSP.x - 320, gy + 560, DSP.z + 380); ds.L1 = new THREE.Vector3(DSP.x, gy, DSP.z);
  if (!ds.laser) { ds.laser = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 1, 10), new THREE.MeshBasicMaterial({ color: DSC.laserColor, fog: false })); scene.add(ds.laser); ds.tip = new THREE.Mesh(new THREE.SphereGeometry(9, 14, 10), new THREE.MeshBasicMaterial({ color: '#eaffea', fog: false })); scene.add(ds.tip); }
  ds.laser.visible = ds.tip.visible = false; ds.timer = DSC.laserTime;
  for (let i = 0; i < DSC.tripods; i++) { const t = makeSharpTri(), a = (i - (DSC.tripods - 1) / 2) * 0.9, x = DSP.x + Math.sin(a) * 60, z = DSP.z + Math.cos(a) * 60 - 20; t.shield.visible = false; t.home = new THREE.Vector3(x, heightAt(x, z), z); t.pos.set(x, t.home.y - 40, z); t.yaw = Math.atan2(ds.L0.x - x, ds.L0.z - z); t.g.rotation.y = t.yaw; t.fired = false; t.g.visible = false; ds.tris.push(t); }
  if (!ds.meter) { const d = document.createElement('div'); Object.assign(d.style, { position: 'fixed', top: '64px', left: '50%', transform: 'translateX(-50%)', padding: '4px 12px', background: 'rgba(0,0,0,0.6)', color: '#7aff5a', font: 'bold 15px sans-serif', borderRadius: '8px', display: 'none', zIndex: 20 }); document.body.appendChild(d); ds.meter = d; }
  cine = { kind: 'dsgreen', t: 0, step: -1 }; setCine(true, 'The wormhole spits everyone back out... on EARTH.');
}
function nearDSTri() { if (ds.stage !== 2 || cine || jack.inSpace) return null; return ds.tris.find(t => !t.fired && Math.hypot(jack.pos.x - t.pos.x, jack.pos.z - t.pos.z) < 24) || null; }
function dsHead(t) { return t.head.getWorldPosition(new THREE.Vector3()); }
function fireDSTri(t) { t.fired = true; ds.ready++; const b = tpBeam(dsHead(t), dsLaserTip(), DSC.laserColor, 0.9); b.material = new THREE.MeshBasicMaterial({ color: '#c8ffb0', fog: false }); b.userData.t = t; ds.beams.push(b); flash(100); roarShake = 0.8;
  toast(ds.ready < DSC.tripods ? `🔺 Tripod ${ds.ready} of ${DSC.tripods} is firing at the doomsday laser! Signal the next one.` : '🔺 ALL the tripods are firing together!', 5);
  if (ds.ready >= DSC.tripods) { ds.stage = 3; cine = { kind: 'dsstop', t: 0, step: -1 }; setCine(true, 'Humans and tripods, together, for the first time...'); } }
function dsBeamTo(b, tip) { const a = dsHead(b.userData.t), d = a.distanceTo(tip); b.position.copy(a).add(tip).multiplyScalar(0.5); b.scale.set(1, d / b.geometry.parameters.height, 1); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(a).normalize()); }
function dsKingOnVolcano() { if (!ds.king) ds.king = makeDoomKing(); const x = VOLCANO.x + 40, z = VOLCANO.z - 60; ds.king.pos.set(x, heightAt(x, z), z); ds.king.g.rotation.y = Math.PI; }
function updateDoomsday(dt, time) {
  if (bh.stage === 4 && ds.stage === 0 && ds.waitT < 0) ds.waitT = DSC.arrivesAfter;
  if (ds.waitT > 0 && ds.stage === 0 && !cine) { ds.waitT -= dt; if (ds.waitT <= 0) startDoomsday(); }
  if (ds.stage === 4 && !ds.king) dsKingOnVolcano();
  if (ds.king) { ds.king.cape.rotation.x = 0.12 + Math.sin(time * 2) * 0.08; ds.king.visor.material.color.setHSL(0.3, 1, 0.5 + Math.sin(time * 4) * 0.15); }
  for (const t of ds.tris) { if (t.g.visible && t.pos.y < t.home.y) t.pos.y = Math.min(t.home.y, t.pos.y + dt * 14); t.g.position.copy(t.pos); }
  if (ds.stage === 2 || (cine && cine.kind === 'dsgreen' && cine.t > 7)) { if (!cine) ds.timer -= dt; ds.laser.visible = ds.tip.visible = true; dsSetLaser(dsLaserTip()); ds.tip.scale.setScalar(1 + Math.sin(time * 12) * 0.15); }
  if (ds.stage === 2) { for (const b of ds.beams) dsBeamTo(b, dsLaserTip());
    ds.meter.style.display = cine ? 'none' : 'block'; ds.meter.textContent = `☄️ DOOMSDAY LASER ARRIVES IN: ${Math.ceil(ds.timer)}s   🔺 TRIPODS FIRING: ${ds.ready}/${DSC.tripods}`;
    if (ds.timer <= 0) { ds.timer = 60; flash(300); roarShake = 2.5; hurtJack(20); toast('☄️ The doomsday laser almost hits! The tripods pushed it back a little. 60 seconds left. HURRY!', 6); } }
  else if (ds.meter) ds.meter.style.display = 'none';
  if (cine && cine.kind === 'dsgreen') { const T = (cine.t += dt);
    if (T >= 3.5 && cine.step < 3.5) { cine.step = 3.5; setCine(true, 'DOOMSDAY HAS BEGUN. The sky turns GREEN. The sun turns GREEN.'); roarShake = 1; }
    if (T >= 7 && cine.step < 7) { cine.step = 7; flash(200); setCine(true, 'A LASER from the other side of the galaxy is shooting at Earth and all the other planets, FASTER THAN LIGHT.'); }
    if (T >= 12 && cine.step < 12) { cine.step = 12; setCine(true, 'If it hits anything, it will destroy the UNIVERSE. There is only a 0.1% chance we can stop it.'); }
    if (T >= 16 && cine.step < 16) { cine.step = 16; for (const t of ds.tris) t.g.visible = true; roarShake = 2; boom(new THREE.Vector3(DSP.x, heightAt(DSP.x, DSP.z) + 6, DSP.z + 40), 12); setCine(true, 'Then the TRIPODS come up out of the ground... but they are not here to fight.'); }
    if (T >= 21 && cine.step < 21) { cine.step = 21; setCine(true, 'The tripods put their differences aside to SAVE THE UNIVERSE.'); }
    if (T > 25) { cine = null; setCine(false); ds.stage = 2; for (const t of ds.tris) t.pos.y = t.home.y;
      if (!seenDeep.has('light')) { seenDeep.add('light'); FACTS.push({ title: '💡 The speed of light', text: 'Light is the fastest thing there is: about <b>300,000 km every second</b>. It could go around the Earth more than 7 times in one second. Even so, light takes about <b>100,000 years</b> to cross our galaxy, the Milky Way. As far as scientists know, NOTHING can go faster than light.' }); factsKnown = FACTS.length; }
      toast(`🔺 Go to each of the ${DSC.tripods} TRIPODS (green dots on the radar) and press E to give the signal. They will fire at the doomsday laser! New journal page: The speed of light.`, 10); }
    return; }
  if (cine && cine.kind === 'dsstop') { const T = (cine.t += dt), tip = dsLaserTip();
    const push = Math.min(1, Math.max(0, (T - 3) / 6)), t2 = tip.clone().lerp(ds.L0, push * 0.9); dsSetLaser(t2); for (const b of ds.beams) dsBeamTo(b, t2); roarShake = Math.max(roarShake, 0.5);
    if (T >= 3 && cine.step < 3) { cine.step = 3; setCine(true, 'The tripod lasers PUSH the doomsday laser back...'); }
    if (T >= 9 && cine.step < 9) { cine.step = 9; flash(900); boom(t2, 30); roarShake = 3; ds.laser.visible = ds.tip.visible = false; ds.beams.forEach(b => scene.remove(b)); ds.beams = []; setCine(true, 'It BREAKS apart! The universe is safe... for now.'); }
    if (T > 13) { ds.king = makeDoomKing(); const k = ds.king, x = jack.pos.x + 10, z = jack.pos.z + 14; k.pos.set(x, heightAt(x, z) + 80, z); k.g.rotation.y = Math.atan2(jack.pos.x - x, jack.pos.z - z);
      ds.iceFrom = null; cine = { kind: 'dsking', t: 0, step: -1 }; setCine(true, 'Then someone comes down from the green sky...'); }
    return; }
  if (cine && cine.kind === 'dsking') { const T = (cine.t += dt), k = ds.king, gy = heightAt(k.pos.x, k.pos.z); jack.vel.set(0, 0, 0);
    if (k.pos.y > gy) k.pos.y = Math.max(gy, k.pos.y - dt * 30); else if (!cine.landed) { cine.landed = true; roarShake = 1.5; boom(k.pos.clone(), 6); }
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'Nobody knows who he is. He wears a helmet like PATRICK&#39;S... but GREEN.'.replace(/&#39;/g, '’')); }
    if (T >= 8.5 && cine.step < 8.5) { cine.step = 8.5; setCine(true, 'He is the DOOMSDAY KING.'); roarShake = 2; playRoar && playRoar(0.4); }
    if (T >= 11 && T < 13) k.arms[1].rotation.x = -Math.min(1.5, (T - 11) * 3);
    if (T >= 12 && cine.step < 12) { cine.step = 12; const ice = new THREE.Mesh(new THREE.BoxGeometry(3, 4.4, 3), new THREE.MeshLambertMaterial({ color: '#bfefff', transparent: true, opacity: 0.75 })); ice.position.set(jack.pos.x, jack.pos.y + 1.2, jack.pos.z); scene.add(ice); ds.ice = ice; flash(150);
      const b = tpBeam(k.visor.getWorldPosition(new THREE.Vector3()), ice.position.clone(), '#bfefff', 0.4); setTimeout(() => scene.remove(b), 900); setCine(true, 'He FREEZES Jack in a block of ICE!'); }
    if (T >= 16 && cine.step < 16) { cine.step = 16; ds.iceFrom = ds.ice.position.clone(); ds.iceTo = new THREE.Vector3(VOLCANO.x, heightAt(VOLCANO.x, VOLCANO.z) + 2, VOLCANO.z); setCine(true, 'Then he THROWS Jack...'); k.arms.forEach(a => a.rotation.x = -2.6); }
    if (ds.iceFrom && T < 21) { const u = Math.min(1, (T - 16) / 5), P = ds.iceFrom.clone().lerp(ds.iceTo, u); P.y += Math.sin(u * Math.PI) * 220; ds.ice.position.copy(P); ds.ice.rotation.set(T * 3, T * 2, 0); jack.pos.set(P.x, P.y - 1.2, P.z); }
    if (T >= 21 && cine.step < 21) { cine.step = 21; flash(1200); roarShake = 3; for (let i = 0; i < 6; i++) boom(ds.iceTo.clone().add(new THREE.Vector3(rand(-8, 8), rand(0, 12), rand(-8, 8))), 10); scene.remove(ds.ice); ds.ice = null; setCine(true, '...into the VOLCANO. The ice hisses into steam.'); }
    if (T >= 25 && cine.step < 25) { cine.step = 25; setCine(true, 'Will this be the END?'); }
    if (T >= 28.5 && cine.step < 28.5) { cine.step = 28.5; setCine(true, 'Will we find a way to stop him?'); }
    if (T >= 32 && cine.step < 32) { cine.step = 32; setCine(true, 'There has got to be ONE way to beat the DOOMSDAY KING...'); }
    if (T >= 36 && cine.step < 36) { cine.step = 36; setCine(true, 'TO BE CONTINUED...'); }
    if (T > 40) { cine = null; setCine(false); ds.stage = 4; ds.tris.forEach(t => scene.remove(t.g)); ds.tris = []; dsKingOnVolcano(); jack.pos.set(0, CAMP.y + 1, 10); jack.vel.set(0, 0, 0); jack.health = jack.maxHealth; jack.samples += 40;
      toast('👑 The DOOMSDAY KING stands on the volcano. Somehow Jack woke up back at camp... TO BE CONTINUED. +40 samples.', 10); }
    return; }
}

// ---------------------------------------------------------------- THE IRON TIDE + OPERATION METAL STAR (Patrick, Dec 16-17)
// "The Doomsday King goes away. While he's in space, headed back to his home planet, he summons in the Iron Tide to the planet. A spire is now sticking out the planet. That is its core.
//  The Iron Tide Sentinels, 3-legged walkers with an alien spotlight for a head, walk towards the spire. If it gets there, the world ends."
// "Everyone is fighting the Sentinels, but one makes it to the spire. Jack's life ends. They start Operation Metal Star. They fire at the laser. The laser heads back to where it came from and destroys it."
// The Metal Star: "It was there the whole time... it opens in the sky. A star as big as a planet that's made out of metal. It shoots a green laser to hit the other green laser."
const it = { stage: 0, waitT: -1, spire: null, core: null, sents: [], allyT: 2, star: null, gate: null, laser: null, back: null, meter: null, last: null };
const SPI = { x: 160, z: 160 };
function makeSentinel() {
  const t = makeSharpTri(), iron = new THREE.MeshLambertMaterial({ color: ITC.ironColor, flatShading: true }); t.shield.visible = false;
  t.g.traverse(o => { if (o.isMesh && o.material.type === 'MeshLambertMaterial') o.material = iron; });
  t.head.children.forEach(c => { if (c !== t.shield && c.material && c.material.type === 'MeshBasicMaterial') c.visible = false; });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 2, 16), new THREE.MeshBasicMaterial({ color: ITC.spotColor })); lens.rotation.x = Math.PI / 2; lens.position.set(0, -0.5, 7.6); t.head.add(lens);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.6, 6, 16), new THREE.MeshLambertMaterial({ color: '#2a2e36' })); ring.position.copy(lens.position); t.head.add(ring);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(14, 46, 16, 1, true), new THREE.MeshBasicMaterial({ color: ITC.spotColor, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); beam.geometry.translate(0, -23, 0); beam.rotation.x = -2.25; beam.position.copy(lens.position); t.head.add(beam);
  t.spot = beam; t.hp = ITC.sentinelHealth; return t;
}
function buildSpire() {
  if (it.spire) return; const g = new THREE.Group(), y = heightAt(SPI.x, SPI.z), metal = new THREE.MeshLambertMaterial({ color: '#3a3a44', flatShading: true });
  const shaft = new THREE.Mesh(new THREE.ConeGeometry(9, 120, 6), metal); shaft.position.y = 60; g.add(shaft);
  for (let i = 0; i < 4; i++) { const fin = new THREE.Mesh(new THREE.ConeGeometry(4, 40, 4), metal); const a = i / 4 * Math.PI * 2; fin.position.set(Math.cos(a) * 11, 15, Math.sin(a) * 11); fin.rotation.z = Math.cos(a) * 0.4; fin.rotation.x = -Math.sin(a) * 0.4; g.add(fin); }
  const core = new THREE.Mesh(new THREE.TorusGeometry(10, 2.2, 8, 24), new THREE.MeshBasicMaterial({ color: ITC.spireColor })); core.rotation.x = Math.PI / 2; core.position.y = 30; g.add(core); it.core = core;
  const crack = new THREE.Mesh(new THREE.CircleGeometry(26, 20), new THREE.MeshBasicMaterial({ color: '#ff5a1a', transparent: true, opacity: 0.55 })); crack.rotation.x = -Math.PI / 2; crack.position.y = 0.3; g.add(crack);
  g.position.set(SPI.x, y - 120, SPI.z); g.userData.y = y; scene.add(g); it.spire = g;
}
function startIronTide() {
  it.stage = 1; it.sents.forEach(t => { tzHideIK(t); scene.remove(t.g); }); it.sents = []; it.last = null; buildSpire(); it.spire.position.y = it.spire.userData.y - 120;
  if (!ds.king) dsKingOnVolcano(); dsGreenSun(); jack.inSpace = false; jack.vel.set(0, 0, 0);
  const jx = SPI.x - 50, jz = SPI.z - 60; jack.pos.set(jx, heightAt(jx, jz) + 1, jz);
  cine = { kind: 'itking', t: 0, step: -1 }; setCine(true, 'The DOOMSDAY KING goes away...');
}
function itSpawnSentinels() {
  for (let i = 0; i < ITC.sentinels; i++) { const t = makeSentinel(), a = i / ITC.sentinels * Math.PI * 2 + 0.3, r = ITC.startDistance + rand(-30, 30), x = SPI.x + Math.cos(a) * r, z = SPI.z + Math.sin(a) * r;
    t.pos.set(x, heightAt(x, z), z); t.yaw = Math.atan2(SPI.x - x, SPI.z - z); t.g.rotation.y = t.yaw; t.speed = ITC.walkSpeed * rand(0.85, 1.15); it.sents.push(t); }
}
function hitIT(b) {
  if (it.stage !== 2) return false; const p = b.mesh.position;
  for (const t of it.sents) { if (t.dead) continue; const hp = t.head.getWorldPosition(new THREE.Vector3());
    if (p.distanceTo(hp) < 12) { boom(p.clone(), 3);
      if (t === it.last) { toast('🛡️ The LAST SENTINEL has an IRON SHIELD. Nothing can stop it!', 3); return true; }
      t.hp -= b.dmg ? Math.max(1, b.dmg / 10) : 1; if (t.hp <= 0) itKill(t); return true; } }
  return false;
}
function itKill(t) { t.dead = true; t.deadT = 0; tzHideIK(t); flash(200); roarShake = 1.5; const hp = t.head.getWorldPosition(new THREE.Vector3()); for (let i = 0; i < 4; i++) boom(hp.clone().add(new THREE.Vector3(rand(-8, 8), rand(-5, 8), rand(-8, 8))), 10); jack.samples += 6;
  const left = it.sents.filter(s => !s.dead); toast(left.length > 1 ? `⚙️ A SENTINEL is down! ${left.length} left.` : '⚙️ Only ONE Sentinel left... and its IRON SHIELD is up!', 4);
  if (left.length === 1 && !it.last) { it.last = left[0]; it.last.speed = ITC.walkSpeed * 2.2; const sh = new THREE.Mesh(new THREE.SphereGeometry(16, 16, 12), new THREE.MeshBasicMaterial({ color: '#9ad8ff', transparent: true, opacity: 0.25, depthWrite: false })); sh.position.y = 30; it.last.g.add(sh); it.last.ishield = sh; } }
function itStar() {
  if (it.star) return; const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: ITC.starColor, flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#4a505a', flatShading: true });
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(150, 2), m));
  for (let i = 0; i < 26; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(rand(20, 50), rand(20, 50), 12), dark), v = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(); p.position.copy(v).multiplyScalar(148); p.lookAt(0, 0, 0); g.add(p); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(152, 6, 6, 48), dark); band.rotation.x = Math.PI / 2; g.add(band);
  const eye = new THREE.Mesh(new THREE.CircleGeometry(26, 20), new THREE.MeshBasicMaterial({ color: '#7aff5a' })); eye.position.z = 151; g.add(eye); it.eye = eye;
  g.traverse(o => { if (o.material) o.material.fog = false; });
  const gate = new THREE.Mesh(new THREE.RingGeometry(170, 200, 48), new THREE.MeshBasicMaterial({ color: '#c06aff', side: THREE.DoubleSide, transparent: true, opacity: 0.9, fog: false }));
  const C = new THREE.Vector3(SPI.x + 500, heightAt(SPI.x, SPI.z) + 520, SPI.z - 500); g.position.copy(C).add(new THREE.Vector3(250, 120, -250)); gate.position.copy(C); gate.lookAt(jack.pos); gate.scale.setScalar(0.01); g.visible = false;
  scene.add(g, gate); it.star = g; it.gate = gate; it.C = C;
}
function updateIronTide(dt, time) {
  if (ds.stage === 4 && it.stage === 0 && it.waitT < 0) it.waitT = ITC.arrivesAfter;
  if (it.waitT > 0 && it.stage === 0 && !cine) { it.waitT -= dt; if (it.waitT <= 0) startIronTide(); }
  if (it.stage === 4 && !it.spire) { buildSpire(); it.spire.position.y = it.spire.userData.y; it.core.material.color.set('#5a5a66'); }
  if (it.core && it.stage >= 1 && it.stage < 4) { it.core.rotation.z += dt * 2; it.core.scale.setScalar(1 + Math.sin(time * 4) * 0.06); }
  for (const t of it.sents) { if (t.dead) { t.deadT += dt; t.pos.y -= dt * 6; t.g.rotation.z = Math.min(1.2, t.deadT * 0.6); t.g.position.copy(t.pos); if (t.deadT > 4 && t.g.parent) scene.remove(t.g); continue; }
    if (it.stage !== 2 || cine) { t.g.position.copy(t.pos); continue; }
    const dx = SPI.x - t.pos.x, dz = SPI.z - t.pos.z, d = Math.hypot(dx, dz) || 1; t.yaw = Math.atan2(dx, dz); t.g.rotation.y = t.yaw;
    t.spot.rotation.z = Math.sin(time * 0.8 + t.speed * 10) * 0.35; // the spotlight sweeps around, searching
    if (d > 26) { t.pos.x += dx / d * t.speed * dt; t.pos.z += dz / d * t.speed * dt; t.pos.y = heightAt(t.pos.x, t.pos.z); t.g.position.copy(t.pos); tzWalk(t, dt); }
    else { it.reacher = t; it.stage = 3; cine = { kind: 'itspire', t: 0, step: -1 }; setCine(true, 'One SENTINEL makes it to the SPIRE...'); }
    if (it.last === t && t.ishield) t.ishield.material.opacity = 0.2 + Math.sin(time * 6) * 0.08; }
  if (it.stage === 2 && !cine) { // everyone fights: allies fire from the hills
    it.allyT -= dt; if (it.allyT <= 0) { it.allyT = rand(2.5, 4.5); const live = it.sents.filter(s => !s.dead && s !== it.last); if (live.length) { const t = live[Math.floor(Math.random() * live.length)], hp = t.head.getWorldPosition(new THREE.Vector3()), a = rand(0, 6.3), from = new THREE.Vector3(SPI.x + Math.cos(a) * 90, heightAt(SPI.x + Math.cos(a) * 90, SPI.z + Math.sin(a) * 90) + 25, SPI.z + Math.sin(a) * 90), b = tpBeam(from, hp, '#ff4a3a', 0.5); setTimeout(() => scene.remove(b), 350); boom(hp, 4); t.hp -= 1; if (t.hp <= 0 && it.sents.filter(s => !s.dead).length > 1) itKill(t); } }
    const near = it.sents.filter(s => !s.dead).reduce((m, s) => Math.min(m, Math.hypot(SPI.x - s.pos.x, SPI.z - s.pos.z)), 9999);
    it.meter.style.display = 'block'; it.meter.textContent = `⚙️ SENTINELS LEFT: ${it.sents.filter(s => !s.dead).length}   🗼 CLOSEST TO THE SPIRE: ${Math.max(0, Math.round(near - 26))} m`; }
  else if (it.meter) it.meter.style.display = 'none';
  if (cine && cine.kind === 'itking') { const T = (cine.t += dt), K = ds.king;
    if (T > 1.5 && T < 9) { K.pos.y += dt * (8 + (T - 1.5) * 25); K.arms.forEach(a => a.rotation.x = -2.8); if (Math.random() < 0.3) boom(K.pos.clone(), 2); }
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'He flies into space, back to his home planet...'); }
    if (T >= 9 && cine.step < 9) { cine.step = 9; flash(300); K.g.visible = false; setCine(true, '...but first, he SUMMONS THE IRON TIDE.'); roarShake = 2; playRoar && playRoar(0.3); }
    if (T >= 12 && T < 20) { it.spire.position.y = Math.min(it.spire.userData.y, it.spire.position.y + dt * 20); roarShake = Math.max(roarShake, 1.2); if (Math.random() < 0.2) boom(new THREE.Vector3(SPI.x + rand(-20, 20), heightAt(SPI.x, SPI.z) + 2, SPI.z + rand(-20, 20)), 6); }
    if (T >= 12 && cine.step < 12) { cine.step = 12; setCine(true, 'A SPIRE pushes up out of the ground. That is the planet&#39;s CORE.'.replace(/&#39;/g, '’')); }
    if (T >= 20 && cine.step < 20) { cine.step = 20; it.spire.position.y = it.spire.userData.y; itSpawnSentinels(); flash(200); setCine(true, 'Then the IRON TIDE SENTINELS come: three-legged walkers with an alien SPOTLIGHT for a head.'); }
    if (T >= 25 && cine.step < 25) { cine.step = 25; setCine(true, 'They walk toward the spire. If one gets there, the WORLD ENDS.'); }
    if (T > 29) { cine = null; setCine(false); scene.remove(K.g); ds.king = null; it.stage = 2;
      if (!it.meter) { const d = document.createElement('div'); Object.assign(d.style, { position: 'fixed', top: '64px', left: '50%', transform: 'translateX(-50%)', padding: '4px 12px', background: 'rgba(0,0,0,0.6)', color: '#bff4ff', font: 'bold 15px sans-serif', borderRadius: '8px', display: 'none', zIndex: 20 }); document.body.appendChild(d); it.meter = d; }
      if (!seenDeep.has('core')) { seenDeep.add('core'); FACTS.push({ title: '🌍 The Earth&#39;s core'.replace(/&#39;/g, '’'), text: 'Deep in the middle of the Earth is the <b>core</b>, a ball of iron and nickel. The inner core is solid and about as hot as the surface of the Sun, around <b>5,400 °C</b>. It is so far down (about 5,100 km) that nobody has ever dug anywhere near it. The deepest hole ever drilled is only about 12 km deep.' }); factsKnown = FACTS.length; }
      toast('⚙️ Shoot the IRON TIDE SENTINELS (aim for the spotlight head) before they reach the SPIRE! Everyone is fighting with you. New journal page: The Earth’s core.', 10); }
    return; }
  if (cine && cine.kind === 'itspire') { const T = (cine.t += dt), R = it.reacher;
    if (T < 6) { R.spot.rotation.z = 0; R.spot.material.opacity = 0.3 + Math.sin(T * 10) * 0.1; it.core.material.color.setHSL(0.02, 1, 0.5 + Math.sin(T * 8) * 0.2); roarShake = Math.max(roarShake, T * 0.4); }
    if (T >= 3 && cine.step < 3) { cine.step = 3; setCine(true, 'Its spotlight shines into the CORE. The spire glows RED...'); }
    if (T >= 6 && cine.step < 6) { cine.step = 6; flash(1400); roarShake = 3; for (let i = 0; i < 8; i++) boom(new THREE.Vector3(SPI.x + rand(-40, 40), heightAt(SPI.x, SPI.z) + rand(2, 30), SPI.z + rand(-40, 40)), 16); setCine(true, 'A huge BLAST knocks everyone down.'); }
    if (T >= 9.5 && cine.step < 9.5) { cine.step = 9.5; fader.style.background = '#000'; fader.style.opacity = 1; setCine(true, 'Jack&#39;s life ends...'.replace(/&#39;/g, '’')); }
    if (T >= 13.5 && cine.step < 13.5) { cine.step = 13.5; fader.style.opacity = 0; setTimeout(() => { fader.style.background = '#e8c8ff'; }, 900); it.sents.forEach(t => { tzHideIK(t); scene.remove(t.g); }); it.sents = []; ds.laser.visible = ds.tip.visible = true; ds.timer = DSC.laserTime * 0.3; dsSetLaser(dsLaserTip()); setCine(true, 'DOOMSDAY BEGINS. A new laser is coming. It is only 10 MINUTES away.'); }
    if (T >= 18 && cine.step < 18) { cine.step = 18; setCine(true, 'The crew keeps going. They start OPERATION METAL STAR.'); }
    if (T > 22) { itStar(); cine = { kind: 'itstar', t: 0, step: -1 }; setCine(true, 'Something opens in the sky...'); }
    return; }
  if (cine && cine.kind === 'itstar') { const T = (cine.t += dt), S = it.star, G = it.gate;
    G.scale.setScalar(Math.min(1, T * 0.4)); G.rotation.z += dt;
    if (T >= 3 && cine.step < 3) { cine.step = 3; S.visible = true; setCine(true, 'THE METAL STAR comes through. It was there the WHOLE TIME.'); roarShake = 2; }
    if (S.visible && T < 10) { S.position.lerp(it.C, Math.min(1, dt * 0.6)); S.rotation.y += dt * 0.1; S.lookAt(ds.tip.position); }
    if (T >= 7 && cine.step < 7) { cine.step = 7; setCine(true, 'A star as big as a PLANET, made out of METAL.'); }
    if (T >= 11 && cine.step < 11) { cine.step = 11; it.eye.material.color.set('#eaff5a'); it.back = tpBeam(S.position.clone(), ds.tip.position.clone(), '#7aff5a', 7); it.back.material.fog = false; flash(300); roarShake = 2.5; setCine(true, 'It FIRES its green laser at the doomsday laser!'); }
    if (T >= 11 && T < 19) { const k = Math.min(1, (T - 11) / 7), tip = ds.L0.clone().lerp(ds.L1, 0.6).lerp(ds.L0, k); dsSetLaser(tip); const a = S.position, d = a.distanceTo(tip), B = it.back; B.position.copy(a).add(tip).multiplyScalar(0.5); B.scale.set(1, d / B.geometry.parameters.height, 1); B.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(a).normalize()); }
    if (T >= 14 && cine.step < 14) { cine.step = 14; setCine(true, 'The doomsday laser is pushed BACK to where it came from...'); }
    if (T >= 19 && cine.step < 19) { cine.step = 19; flash(1500); roarShake = 3; ds.laser.visible = ds.tip.visible = false; scene.remove(it.back); it.back = null; setCine(true, '...and it DESTROYS whatever started it.'); }
    if (T >= 23 && cine.step < 23) { cine.step = 23; setCine(true, 'TO BE CONTINUED...'); }
    if (T > 27) { cine = null; setCine(false); it.stage = 4; scene.remove(G); it.gate = null; it.core.material.color.set('#5a5a66'); jack.pos.set(0, CAMP.y + 1, 10); jack.vel.set(0, 0, 0); jack.health = jack.maxHealth; jack.samples += 40;
      toast('⭐ OPERATION METAL STAR worked. The METAL STAR stays in the sky. Somehow Jack is back at camp... TO BE CONTINUED. +40 samples.', 10); }
    return; }
  if (it.star && it.stage === 4) { it.star.visible = !jack.inSpace; it.star.rotation.y += dt * 0.02; }
}

// ---------------------------------------------------------------- THE BIG RIP (Patrick, Dec 17)
// "The Big Rip story. Jack gets in the cryopod, flies into space. And then he sees the universe get destroyed. The player gets to see the universe get reformed, but Jack doesn't."
// "He sees the universe back with new planets. He didn't see that the Big Bang happened again."
const br = { stage: 0, waitT: -1, pod: null, V: null, world: null, gal: null, stars: null, planets: [], chunks: [], bang: null, newGal: null, newPlanets: [], frame: null, frost: null, cam: new THREE.Vector3(), look: new THREE.Vector3() };
function brSpiral(n, R, cols) { const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const arm = i % cols.length, r = Math.pow(Math.random(), 0.7) * R, a = arm * (Math.PI * 2 / cols.length) + r * 0.012 * (420 / R) + (Math.random() - 0.5) * 0.5;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = (Math.random() - 0.5) * 16 * (1 - r / R); pos[i * 3 + 2] = Math.sin(a) * r; c.set(cols[arm]).lerp(new THREE.Color('#ffffff'), Math.random() * 0.5); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  return { pos, col }; }
function brPoints(pos, col, size) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size, vertexColors: true, transparent: true, fog: false, depthWrite: false })); }
function brOverlay() { if (br.frame) return;
  const f = document.createElement('div'); f.dataset.cine = 1; Object.assign(f.style, { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 47, opacity: 0, transition: 'opacity 1s', background: 'radial-gradient(ellipse 46% 40% at 50% 48%, rgba(0,0,0,0) 88%, rgba(40,60,80,0.95) 92%, #1a2028 100%)', boxShadow: 'inset 0 0 0 12px #2a3038' }); document.body.appendChild(f); br.frame = f;
  const fr = document.createElement('div'); fr.dataset.cine = 1; Object.assign(fr.style, { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 47, opacity: 0, background: 'radial-gradient(ellipse at center, rgba(220,245,255,0.15) 20%, rgba(220,245,255,0.85) 70%)' }); document.body.appendChild(fr); br.frost = fr; }
function brBuild() {
  if (br.world) { scene.remove(br.world); br.planets = []; br.chunks = []; }
  const V = br.V = new THREE.Vector3(0, SPACE_Y + 6000, 0), W = new THREE.Group(); W.position.copy(V); scene.add(W); br.world = W;
  // the old universe: a galaxy, a sky full of stars, and planets
  const S = brSpiral(5000, 420, ['#c07dff', '#7dd8ff', '#ffb0e0']); br.gal = brPoints(S.pos, S.col, 3); br.gal.position.set(60, -80, -650); br.gal.rotation.x = 0.5; W.add(br.gal);
  const sp = new Float32Array(1500 * 3), sc2 = new Float32Array(1500 * 3); for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(700, 1000)); sp.set([v.x, v.y, v.z], i * 3); sc2.set([1, 1, 1], i * 3); }
  br.stars = brPoints(sp, sc2, 2.5); W.add(br.stars);
  const pc = ['#3a7ad8', '#d9a070', '#8a9aa6', '#4a9a3a']; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(18 + i * 6, 20, 14), new THREE.MeshBasicMaterial({ color: pc[i], fog: false })); m.position.set(-150 + i * 100, rand(-40, 50), -260 - i * 40); W.add(m); br.planets.push(m); }
  // the cryo pod (for the player's view)
  const pod = new THREE.Group(); const shell = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 3.4, 6, 12), new THREE.MeshBasicMaterial({ color: BRC.podColor, fog: false })); pod.add(shell);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(1.1, 16), new THREE.MeshBasicMaterial({ color: BRC.glassColor, fog: false })); glass.position.set(0, 0.8, 1.62); pod.add(glass); br.glass = glass;
  pod.rotation.x = Math.PI / 2; pod.position.set(0, 0, 0); pod.visible = false; W.add(pod); br.pod = pod;
}
function brShatter(m) { const k = new THREE.MeshBasicMaterial({ color: m.material.color, fog: false }); for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(2, 6), 0), k); c.position.copy(m.position); c.userData.v = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(20, 60)); br.world.add(c); br.chunks.push(c); } m.visible = false; }
function startBigRip() {
  br.stage = 1; brBuild(); brOverlay(); jack.inSpace = false; jack.vel.set(0, 0, 0); jack.pos.set(0, CAMP.y + 1, 10);
  if (br.earthPod) scene.remove(br.earthPod); const ep = br.pod.clone(); ep.visible = true; ep.rotation.set(0, 0, 0); ep.scale.setScalar(1.3); ep.position.set(jack.pos.x + 5, jack.pos.y + 1.5, jack.pos.z); scene.add(ep); br.earthPod = ep;
  cine = { kind: 'brip', t: 0, step: -1 }; setCine(true, 'THE BIG RIP is happening. The whole universe is being pulled apart.');
}
function updateBigRip(dt, time) {
  if (it.stage === 4 && br.stage === 0 && br.waitT < 0) br.waitT = BRC.arrivesAfter;
  if (br.waitT > 0 && br.stage === 0 && !cine) { br.waitT -= dt; if (br.waitT <= 0) startBigRip(); }
  if (!(cine && cine.kind === 'brip')) return;
  const T = (cine.t += dt), V = br.V, say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; };
  jack.vel.set(0, 0, 0);
  // 1. on Earth: the sky goes dark red, Jack climbs into the cryo pod, and it launches
  if (T < 10) { const E = br.earthPod.position; scene.background.lerp(new THREE.Color('#3a0a1a'), Math.min(1, dt)); roarShake = Math.max(roarShake, 0.6);
    if (T > 6.5) { E.y += dt * (10 + (T - 6.5) * 40); if (Math.random() < 0.5) boom(E.clone().setY(E.y - 3), 2); }
    br.cam.set(jack.pos.x - 10, jack.pos.y + 5 + Math.max(0, T - 6.5) * 6, jack.pos.z + 14); br.look.copy(T > 6.5 ? E : jack.pos); }
  say(3.5, 'Jack climbs into a CRYO POD.');
  say(6.5, 'The pod blasts off into space...');
  // 2. first person, through the pod window: the universe gets ripped apart
  if (say(10, 'Jack looks out of the window. First the GALAXIES are pulled apart...')) { br.frame.style.opacity = 1; br.earthPod.visible = false; }
  if (T >= 10 && T < 30) { br.cam.copy(V).add(new THREE.Vector3(Math.sin(T * 20) * 0.15 * (T > 14 ? 1 : 0), 0, 0)); br.look.copy(V).add(new THREE.Vector3(0, 0, -100));
    const k = Math.max(0, T - 11); br.gal.scale.setScalar(1 + k * k * 0.03); br.gal.material.opacity = Math.max(0, 1 - k / 9); br.gal.rotation.y += dt * 0.1;
    if (T > 15) br.stars.scale.setScalar(1 + (T - 15) * (T - 15) * 0.02), br.stars.material.size = 2.5 + (T - 15) * 0.6, br.stars.material.opacity = Math.max(0, 1 - (T - 15) / 10);
    if (T > 19) br.planets.forEach((m, i) => { if (m.visible && T > 19 + i * 0.8) brShatter(m); });
    for (const c of br.chunks) { c.position.addScaledVector(c.userData.v, dt); c.rotation.x += dt * 2; }
    br.frost.style.opacity = Math.max(0, Math.min(1, (T - 24) / 5)); roarShake = Math.max(roarShake, 0.4); }
  say(15, '...then the STARS...');
  say(19, '...then the PLANETS break into pieces.');
  say(24, 'The pod window frosts over. Jack falls asleep...');
  // 3. the player's view: billions of years, then a new Big Bang (Jack is asleep and never sees it)
  if (say(30, 'Jack sleeps for BILLIONS of years.')) { br.frame.style.opacity = 0; br.frost.style.opacity = 0; br.gal.visible = br.stars.visible = false; br.chunks.forEach(c => br.world.remove(c)); br.chunks = []; br.pod.visible = true; br.pod.position.set(0, 0, 0); }
  if (T >= 30 && T < 62) { const a = T * 0.05; br.cam.copy(V).add(new THREE.Vector3(Math.sin(a) * 14, 4, Math.cos(a) * 14)); br.look.copy(V); br.pod.rotation.z += dt * 0.05; br.glass.material.color.set('#cfeeff'); }
  if (T >= 33 && T < 39) { if (cine.step < 39 && Math.random() < 0.3) setCine(true, `Jack sleeps for BILLIONS of years... ${Math.floor(Math.pow((T - 33) / 6, 3) * 100)} BILLION years...`); }
  if (say(39, 'Then, far away, a tiny point of light...')) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); b.position.set(0, 0, -400); br.world.add(b); br.bang = b; }
  if (T >= 39 && T < 43) { br.look.copy(V).add(new THREE.Vector3(0, 0, -400)); br.cam.copy(V).add(new THREE.Vector3(0, 6, 20)); br.bang.scale.setScalar(1 + (T - 39) * 0.6); }
  if (say(43, 'A NEW BIG BANG! The universe starts over.')) { flash(1500); roarShake = 3; br.bang.visible = false;
    const N = BRC.newGalaxyColors, S = brSpiral(6000, 360, N); br.target = S.pos; const start = new Float32Array(S.pos.length); for (let i = 0; i < 6000; i++) { const v = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(0, 4)); start.set([v.x, v.y, v.z], i * 3); }
    br.newGal = brPoints(start, S.col, 3.5); br.newGal.position.set(0, 0, -400); br.newGal.rotation.x = 0.6; br.world.add(br.newGal); }
  if (T >= 43 && T < 62 && br.newGal) { br.look.copy(V).add(new THREE.Vector3(0, 0, -400)); br.cam.copy(V).add(new THREE.Vector3(0, 30, 60)); const u = Math.min(1, (T - 43) / 10), e = 1 - Math.pow(1 - u, 3), P = br.newGal.geometry.attributes.position, A = P.array, Tg = br.target;
    for (let i = 0; i < A.length; i += 3) { const burst = (1 - u) * 1.6; A[i] = Tg[i] * e + Tg[i] * burst * (1 - e); A[i + 1] = Tg[i + 1] * e + (Tg[i] * 0.3) * burst * (1 - e); A[i + 2] = Tg[i + 2] * e; } P.needsUpdate = true; br.newGal.rotation.y += dt * 0.15; }
  say(47, 'The player can see it... but Jack CAN&#39;T. He is still asleep.'.replace(/&#39;/g, '’'));
  if (say(53, 'New stars. New planets. A whole new universe.')) { const pc = ['#ff8ad8', '#5affc8', '#ffd23a']; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(14 + i * 5, 20, 14), new THREE.MeshBasicMaterial({ color: pc[i], fog: false })); m.position.set(-90 + i * 90, rand(-20, 30), -200 - i * 30); br.world.add(m); br.newPlanets.push(m); } }
  // 4. Jack wakes up
  if (say(58, 'Jack wakes up. The frost melts off the window...')) { br.frame.style.opacity = 1; br.frost.style.opacity = 0.8; br.pod.visible = false; }
  if (T >= 58) { br.cam.copy(V); br.look.copy(V).add(new THREE.Vector3(0, 0, -100)); br.frost.style.opacity = Math.max(0, 0.8 - (T - 58) / 3); if (br.newGal) br.newGal.rotation.y += dt * 0.1; }
  say(62, 'The universe is BACK, with planets he has never seen. He does not know the Big Bang happened again.');
  // 5. Jack is not the last one: pods and ONE capital ship come down, and they rebuild (Patrick)
  const H = br.home || (br.home = new THREE.Vector3(220, 0, -260)); H.y = heightAt(H.x, H.z);
  if (say(67, 'Jack&#39;s pod heads down to a new world...'.replace(/&#39;/g, '’'))) { br.frame.style.opacity = 0; flash(800); jack.pos.set(H.x - 20, H.y + 1, H.z + 30); br.pods = [];
    for (let i = 0; i < 10; i++) { const p = jmMakePod('x'); p.scale.setScalar(1.5); p.position.set(H.x + rand(-120, 120), H.y + rand(150, 320), H.z + rand(-120, 120)); p.userData.gy = heightAt(p.position.x, p.position.z) + 4; br.pods.push(p); } }
  if (T >= 67 && T < 84 && br.pods) { for (const p of br.pods) { if (p.position.y > p.userData.gy) { p.position.y -= dt * 30; p.userData.flame.scale.y = 1 + Math.random(); } else if (!p.userData.down) { p.userData.down = true; p.userData.flame.visible = false; boom(p.position.clone(), 4); } }
    br.cam.set(jack.pos.x - 12, jack.pos.y + 6, jack.pos.z + 18); br.look.set(H.x, H.y + (T < 75 ? 120 : 30), H.z); }
  say(71, 'Other PODS are coming down from orbit. Jack is NOT the last one!');
  if (say(76, 'And a CAPITAL SHIP survived too. Just one.')) { const S = jmMakeShip(); S.userData.fire.visible = false; S.scale.setScalar(2.2); S.position.set(H.x + 60, H.y + 260, H.z - 60); S.rotation.y = 0.6; br.ship = S; }
  if (br.ship && T < 92) { const gy = heightAt(br.ship.position.x, br.ship.position.z) + 12; if (br.ship.position.y > gy) br.ship.position.y = Math.max(gy, br.ship.position.y - dt * 32); else if (!br.ship.userData.down) { br.ship.userData.down = true; roarShake = 2; boom(br.ship.position.clone().setY(gy - 10), 16); } if (T >= 76) br.look.copy(br.ship.position); }
  say(80, 'The capital ship LANDS.');
  if (say(84, 'A COUPLE OF YEARS LATER...')) { flash(1500); br.town = []; const wall = new THREE.MeshLambertMaterial({ color: '#e8dcc8', flatShading: true }), roof = new THREE.MeshLambertMaterial({ color: '#b8503a', flatShading: true }), sh = ['#3a7ac8', '#c84a3a', '#3a8a4a', '#d8a83a'];
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = rand(40, 75), x = H.x + Math.cos(a) * r, z = H.z + Math.sin(a) * r, y = heightAt(x, z), h = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 8), wall); b.position.y = 3; h.add(b); const rf = new THREE.Mesh(new THREE.ConeGeometry(6.6, 4, 4), roof); rf.position.y = 8; rf.rotation.y = Math.PI / 4; h.add(rf); h.position.set(x, y, z); h.lookAt(H.x, y, H.z); scene.add(h); br.town.push(h); }
    for (let i = 0; i < 10; i++) { const c = makePerson(sh[i % 4]), x = H.x + rand(-35, 35), z = H.z + rand(-35, 35); c.g.position.set(x, heightAt(x, z), z); c.g.rotation.y = rand(0, 6.3); scene.add(c.g); br.town.push(c.g); }
    if (br.pods) br.pods.forEach(p => scene.remove(p)); br.pods = null; }
  if (T >= 84) { const a = (T - 84) * 0.12; br.cam.set(H.x + Math.sin(a) * 110, H.y + 45, H.z + Math.cos(a) * 110); br.look.set(H.x, H.y + 5, H.z); }
  say(85.5, 'They rebuilt the whole world in only a couple of years.');
  say(89.5, 'And Jack has a HOME again.');
  say(93.5, 'He is even happier than before: in the new universe, the TRIPODS are EXTINCT.');
  say(98, 'TO BE CONTINUED...');
  if (T > 102) { jack.pos.set(H.x - 20, H.y + 1, H.z + 30); cine = null; setCine(false); br.frame.style.opacity = 0; br.frost.style.opacity = 0; br.stage = 4; scene.remove(br.world); br.world = null; if (br.earthPod) { scene.remove(br.earthPod); br.earthPod = null; } jack.samples += 40;
    if (!seenDeep.has('bigrip')) { seenDeep.add('bigrip'); FACTS.push({ title: '🌌 The Big Bang and the Big Rip', text: 'About <b>13.8 billion years</b> ago the universe began very small and very hot, and it has been getting bigger ever since. That is the <b>Big Bang</b>. Today it is growing faster and faster, pushed by something scientists call <b>dark energy</b>. If that push kept getting stronger forever, it could one day pull galaxies, stars, planets and even atoms apart: the <b>Big Rip</b>. Most scientists think that probably will not happen. Some have wondered if a universe could end and start over with a new Big Bang, but nobody knows.' }); factsKnown = FACTS.length; }
    toast('🏡 A NEW UNIVERSE, and Jack has a HOME again. TO BE CONTINUED. +40 samples. New journal page: The Big Bang and the Big Rip.', 10); }
}

// ---------------------------------------------------------------- THE RED INFECTION RETURNS (Patrick, Dec 17)
// "The red infection survived. It took over a couple of cryopods. And now it's on a new planet... The last pod they sent there never returned:
//  'I repeat, I'm going down. Red tentacles are grabbing my pod.' ... So now we have to begin Fallout again."
// "Water, the red infection's weakness. If we shoot a water bucket all over the planet, it would kill all the red infection, but we don't have water that big.
//  We would have to destroy multiple planets and save their water in order to do that."
const rr = { stage: 0, waitT: -1, built: false, pumps: [], drained: new Set(), tents: [], water: 0, meter: null, bucket: null, flood: null };
const RPB = spaceBodies.find(b => b.id === 'redplanet'), ICEB = ['ice1', 'ice2', 'ice3'].slice(0, Math.max(1, Math.min(3, RRC.iceWorlds))).map(id => spaceBodies.find(b => b.id === id));
function rrBuild() {
  if (rr.built) return; rr.built = true; const tm = new THREE.MeshLambertMaterial({ color: '#d0203a', flatShading: true });
  for (let i = 0; i < RRC.tentacles; i++) { const a = rand(0, 6.3), r = rand(8, RPB.R - 8), x = RPB.x + Math.cos(a) * r, z = RPB.z + Math.sin(a) * r, g = new THREE.Group(), segs = [];
    let parent = g; for (let k = 0; k < 5; k++) { const sgm = new THREE.Mesh(new THREE.CylinderGeometry(0.5 + (5 - k) * 0.25, 0.6 + (5 - k) * 0.3, 4, 6), tm); sgm.geometry.translate(0, 2, 0); if (k) sgm.position.y = 4; parent.add(sgm); segs.push(sgm); parent = sgm; }
    g.position.set(x, spaceGroundY(RPB, x, z), z); g.rotation.y = rand(0, 6.3); scene.add(g); rr.tents.push({ g, segs, ph: rand(0, 6), x, z }); }
  const glow = new THREE.Mesh(new THREE.SphereGeometry(RPB.R * 1.08, 32, 16), new THREE.MeshBasicMaterial({ color: '#ff2a3a', transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false })); glow.scale.y = RPB.k * 1.5; glow.position.set(RPB.x, RPB.cy, RPB.z); scene.add(glow); rr.glow = glow;
  const pm = new THREE.MeshLambertMaterial({ color: '#6a7078', flatShading: true });
  for (const b of ICEB) { if (!spaceBodies.includes(b)) continue; const g = new THREE.Group(), y = spaceGroundY(b, b.x, b.z); const t = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.5, 14, 8), pm); t.position.y = 7; g.add(t);
    const tank = new THREE.Mesh(new THREE.SphereGeometry(4, 12, 10), new THREE.MeshLambertMaterial({ color: RRC.waterColor })); tank.position.y = 16; g.add(tank); const drill = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 6), pm); drill.rotation.x = Math.PI; drill.position.y = -1; g.add(drill);
    g.position.set(b.x, y, b.z); scene.add(g); rr.pumps.push({ g, b, tank, done: false }); }
  if (!rr.meter) { const d = document.createElement('div'); Object.assign(d.style, { position: 'fixed', top: '64px', left: '50%', transform: 'translateX(-50%)', padding: '4px 12px', background: 'rgba(0,0,0,0.6)', color: '#7ac8ff', font: 'bold 15px sans-serif', borderRadius: '8px', display: 'none', zIndex: 20 }); document.body.appendChild(d); rr.meter = d; }
}
function rrDestroy(b) { const i = spaceBodies.indexOf(b); if (i >= 0) spaceBodies.splice(i, 1); if (b.mesh) b.mesh.visible = false; rr.drained.add(b.id); }
function startRedReturns() {
  rr.stage = 1; rrBuild(); jack.inSpace = true; jack.vel.set(0, 0, 0); jack.pos.set(14, SPACE_Y + 2, 14);
  cine = { kind: 'rrmsg', t: 0, step: -1 }; setCine(true, 'New threats bring new enemies...');
}
function nearRRPump() { if (rr.stage !== 2 || cine || !jack.inSpace) return null; return rr.pumps.find(p => !p.done && Math.hypot(jack.pos.x - p.b.x, jack.pos.z - p.b.z) < 14) || null; }
function nearRRDrop() { return rr.stage === 3 && !cine && jack.inSpace && Math.hypot(jack.pos.x - RPB.x, jack.pos.z - RPB.z) < RPB.R + 30; }
function updateRedReturns(dt, time) {
  if (br.stage === 4 && rr.stage === 0 && rr.waitT < 0) rr.waitT = RRC.arrivesAfter;
  if (rr.waitT > 0 && rr.stage === 0 && !cine) { rr.waitT -= dt; if (rr.waitT <= 0) startRedReturns(); }
  if (rr.stage === 4 && !rr.cleaned) { rr.cleaned = true; for (const id of rr.drained) { const b = spaceBodies.find(x => x.id === id); if (b) rrDestroy(b); } RPB.mesh.material = RPB.mesh.material.clone(); RPB.mesh.material.color.set('#2a7aa8'); }
  if (!rr.built) return;
  for (const t of rr.tents) { if (!t.g.visible) continue; t.segs.forEach((sg, k) => { sg.rotation.z = Math.sin(time * 1.5 + t.ph + k * 0.7) * 0.35; sg.rotation.x = Math.cos(time * 1.2 + t.ph + k) * 0.25; }); }
  // the tentacles grab Jack if he lands on the red planet
  if (rr.stage >= 1 && rr.stage < 4 && jack.inSpace && !cine && Math.hypot(jack.pos.x - RPB.x, jack.pos.z - RPB.z) < RPB.R) { if (rr.tents.some(t => t.g.visible && Math.hypot(jack.pos.x - t.x, jack.pos.z - t.z) < 9)) { hurtJack(RRC.tentacleBite * dt); if (Math.random() < dt) toast('🩸 RED TENTACLES are grabbing Jack! Don&#39;t land near them!'.replace(/&#39;/g, '’'), 2); } }
  for (const p of rr.pumps) if (!p.done) p.tank.material.emissive && (p.tank.scale.setScalar(1 + Math.sin(time * 3) * 0.05));
  if (rr.stage === 2 || rr.stage === 3) { rr.meter.style.display = cine ? 'none' : 'block'; rr.meter.textContent = rr.stage === 2 ? `💧 WATER SAVED: ${rr.water}/${ICEB.length} ICE WORLDS   ☢️ FALLOUT: everyone is hiding in the bunkers` : '💧 WATER TANK FULL! Fly to THE RED PLANET 🩸 and press E'; } else if (rr.meter) rr.meter.style.display = 'none';
  if (cine && cine.kind === 'rrmsg') { const T = (cine.t += dt);
    const lines = [[3.5, 'The last pod sent to one of the new planets... never came back.'], [7.5, '📻 "I repeat, I&#39;m going down. RED TENTACLES are grabbing my pod!"'.replace(/&#39;/g, '’')], [12, 'What the...? Is that the RED INFECTION? It can&#39;t be. Nothing could survive a Big Rip... or a Big Bang.'.replace(/&#39;/g, '’')], [17, 'It hid inside a couple of CRYO PODS. So pods landed on LOTS of planets, to recolonize the universe.'], [22, 'FALLOUT begins again. Everyone hides in the bunkers.'], [26, 'But the red infection has a weakness: WATER. To make a water bucket big enough, we need the water of whole planets.']];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); if (at === 7.5) { roarShake = 1; flash(150); } }
    if (T > 31) { cine = null; setCine(false); rr.stage = 2;
      if (!seenDeep.has('water')) { seenDeep.add('water'); FACTS.push({ title: '💧 Water', text: 'About <b>71%</b> of Earth is covered in water, but most of it is salty sea water. Out in space, there is water frozen in comets, in the ice caps of Mars, and in oceans hidden under the ice of moons like <b>Europa</b> and <b>Enceladus</b>. Every living thing we know of needs water.' }); factsKnown = FACTS.length; }
      toast(`🧊 Fly to the ${ICEB.length} ICE WORLDS (blue dots on the radar). Press E at each WATER PUMP to save its water. Watch out for THE RED PLANET 🩸. New journal page: Water.`, 10); }
    return; }
  if (cine && cine.kind === 'rrpump') { const T = (cine.t += dt), p = cine.p, b = p.b;
    if (T < 5) { p.g.rotation.y += dt * (2 + T * 3); p.tank.scale.setScalar(1 + T * 0.25); roarShake = Math.max(roarShake, T * 0.3); if (Math.random() < 0.2) boom(new THREE.Vector3(b.x + rand(-b.R, b.R) * 0.7, SPACE_Y + 1, b.z + rand(-b.R, b.R) * 0.7), 4); }
    if (T >= 1 && cine.step < 1) { cine.step = 1; setCine(true, `The pump drills down and SUCKS the water out of ${b.name}...`); }
    if (T >= 5 && cine.step < 5) { cine.step = 5; flash(900); roarShake = 3; for (let i = 0; i < 10; i++) boom(new THREE.Vector3(b.x + rand(-b.R, b.R), b.cy + rand(0, b.R * b.k), b.z + rand(-b.R, b.R)), 16); scene.remove(p.g); p.done = true; rrDestroy(b); jack.pos.set(b.x + b.R + 40, SPACE_Y + 8, b.z); jack.vel.set(0, 0, 0); rr.water++; setCine(true, `The water is SAVED, and ${b.name} breaks apart. (${rr.water}/${ICEB.length})`); }
    if (T > 9) { cine = null; setCine(false); if (rr.water >= ICEB.length) { rr.stage = 3; toast('💧 The water tank is FULL! Fly to THE RED PLANET 🩸 (red dot on the radar) and press E to drop the WATER BUCKET!', 9); } else toast(`💧 ${rr.water} of ${ICEB.length} ice worlds done. Find the next one.`, 5); }
    return; }
  if (cine && cine.kind === 'rrwash') { const T = (cine.t += dt), top = SPACE_Y + 160;
    if (!rr.bucket) { const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: '#8a929c', flatShading: true }); const pail = new THREE.Mesh(new THREE.CylinderGeometry(70, 52, 70, 20, 1, true), m); pail.material.side = THREE.DoubleSide; g.add(pail); const bottom = new THREE.Mesh(new THREE.CircleGeometry(52, 20), m); bottom.rotation.x = Math.PI / 2; bottom.position.y = -35; g.add(bottom);
      const wtop = new THREE.Mesh(new THREE.CircleGeometry(66, 20), new THREE.MeshBasicMaterial({ color: RRC.waterColor })); wtop.rotation.x = -Math.PI / 2; wtop.position.y = 28; g.add(wtop); g.position.set(RPB.x - 60, top + 120, RPB.z); scene.add(g); rr.bucket = g; }
    const B = rr.bucket; if (T < 4) B.position.y = top + 120 - T * 15; if (T >= 4 && T < 7) B.rotation.z = -Math.min(2.2, (T - 4) * 0.9);
    if (T >= 1 && cine.step < 1) { cine.step = 1; setCine(true, 'Here comes the giant WATER BUCKET, full of the water of three worlds...'); }
    if (T >= 6 && cine.step < 6) { cine.step = 6; setCine(true, 'SPLASH!'); flash(300); roarShake = 2.5;
      const f = new THREE.Mesh(new THREE.SphereGeometry(RPB.R * 1.02, 32, 16), new THREE.MeshBasicMaterial({ color: RRC.waterColor, transparent: true, opacity: 0.7, depthWrite: false })); f.material.opacity = 0; f.position.set(RPB.x, RPB.cy, RPB.z); scene.add(f); rr.flood = f;
      const pour = new THREE.Mesh(new THREE.CylinderGeometry(14, 30, 120, 12), new THREE.MeshBasicMaterial({ color: RRC.waterColor, transparent: true, opacity: 0.8 })); pour.position.set(RPB.x - 20, top + 40, RPB.z); scene.add(pour); rr.pour = pour; }
    if (rr.flood && T < 14) { const k = Math.min(1, (T - 6) / 6); rr.flood.scale.set(1.04, RPB.k * 1.12, 1.04); rr.flood.material.opacity = 0.75 * k; rr.tents.forEach(t => { if (Math.hypot(t.x - RPB.x, t.z - RPB.z) < RPB.R * k) { t.g.scale.multiplyScalar(1 - dt * 1.5); if (t.g.scale.x < 0.1) t.g.visible = false; } }); }
    if (T >= 9 && cine.step < 9) { cine.step = 9; setCine(true, 'The water washes over the whole planet. The red tentacles SHRIVEL UP...'); if (rr.pour) { scene.remove(rr.pour); rr.pour = null; } }
    if (T >= 13 && cine.step < 13) { cine.step = 13; rr.tents.forEach(t => t.g.visible = false); scene.remove(rr.glow); RPB.mesh.material = RPB.mesh.material.clone(); RPB.mesh.material.color.set('#2a7aa8'); RPB.name = 'THE WASHED PLANET'; RPB.emoji = '💧'; setCine(true, 'The red infection on this planet is GONE.'); }
    if (T >= 17 && cine.step < 17) { cine.step = 17; setCine(true, 'But pods landed on LOTS of planets... and the next Big Rip will come one day. TO BE CONTINUED...'); }
    if (T > 22) { cine = null; setCine(false); rr.stage = 4; rr.cleaned = true; if (rr.flood) { rr.flood.material.opacity = 0.35; } scene.remove(B); rr.bucket = null; jack.samples += 40; toast('💧 The water bucket washed the red infection off the planet! FALLOUT is over for now. TO BE CONTINUED. +40 samples.', 10); }
    return; }
}

// ---------------------------------------------------------------- THE NEXT BIG RIP (Patrick, Dec 17)
// "Reality freezes. After the next big rip, the ark saves Jack, and he remembers the crash of the James McCullen he was on. He was one of the only survivors.
//  He doesn't know that's gonna happen again. He goes over the ring. It survived the 2 big bangs and rips. The ark is flying over it. Something fired missiles at its boosters.
//  It's going down. All escape pods launched... No, this is escape pod 0.3. Boosters are online, preparing for landing."
const nr = { stage: 0, waitT: -1, world: null, V: null, ark: null, memShip: null, ring: null, missiles: [], pods: [], sepia: null, cam: new THREE.Vector3(), look: new THREE.Vector3() };
function nrBuild() {
  if (nr.world) scene.remove(nr.world); nr.missiles = []; nr.pods = [];
  const V = nr.V = new THREE.Vector3(3000, SPACE_Y + 6000, 0), W = new THREE.Group(); W.position.copy(V); scene.add(W); nr.world = W;
  const S = brSpiral(5000, 400, BRC.newGalaxyColors); nr.gal = brPoints(S.pos, S.col, 3); nr.gal.position.set(0, -60, -600); nr.gal.rotation.x = 0.6; W.add(nr.gal); nr.galCol = S.col.slice();
  const sp = new Float32Array(1200 * 3), sc2 = new Float32Array(1200 * 3).fill(1); for (let i = 0; i < 1200; i++) { const v = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(700, 1000)); sp.set([v.x, v.y, v.z], i * 3); } W.add(brPoints(sp, sc2, 2.5));
  // the ARK
  const ark = jmMakeShip(); scene.remove(ark); ark.traverse(o => { if (o.isMesh && o !== ark.userData.fire) o.material = new THREE.MeshBasicMaterial({ color: o.geometry.type === 'BoxGeometry' && o.geometry.parameters.width > 20 ? '#9aa6b4' : NRC.arkColor, fog: false }); });
  ark.userData.fire.visible = false; for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(3, 4, 10, 10), new THREE.MeshBasicMaterial({ color: '#6a7480', fog: false })); b.rotation.x = Math.PI / 2; b.position.set(sx * 6, 0, -38); ark.add(b); const fl = new THREE.Mesh(new THREE.ConeGeometry(3, 10, 10), new THREE.MeshBasicMaterial({ color: '#7ad8ff', fog: false })); fl.rotation.x = -Math.PI / 2; fl.position.set(sx * 6, 0, -46); ark.add(fl); b.userData.fl = fl; (ark.userData.boosters = ark.userData.boosters || []).push(b); }
  ark.scale.setScalar(1.6); ark.visible = false; W.add(ark); nr.ark = ark;
  // the memory: the James McCullen going down
  const mem = jmMakeShip(); scene.remove(mem); mem.traverse(o => { if (o.material) o.material.fog = false; }); mem.visible = false; W.add(mem); nr.memShip = mem;
  // the RING: it survived two Big Bangs and two Big Rips
  if (!sc.ring) buildRingWorld(); const R = sc.ring.clone(); R.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.fog = false; } }); R.scale.setScalar(2.2); R.position.set(0, -160, -260); R.rotation.set(0.25, 0, 0.1); R.visible = false; W.add(R); nr.ring = R;
  if (!nr.sepia) { const d = document.createElement('div'); d.dataset.cine = 1; Object.assign(d.style, { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 46, opacity: 0, transition: 'opacity 1.2s', background: 'radial-gradient(ellipse at center, rgba(160,110,50,0.25) 40%, rgba(60,30,10,0.85) 100%)' }); document.body.appendChild(d); nr.sepia = d; }
  brOverlay();
}
function startNextRip() { nr.stage = 1; nrBuild(); cine = { kind: 'nbr', t: 0, step: -1 }; setCine(true, 'Billions of years later... THE NEXT BIG RIP.'); }
function nrPod(label, from) { const p = jmMakePod(label); scene.remove(p); p.traverse(o => { if (o.material) o.material.fog = false; }); p.scale.setScalar(2); p.position.copy(from); nr.world.add(p); p.userData.v = new THREE.Vector3(rand(-20, 20), rand(-35, -15), rand(-10, 25)); nr.pods.push(p); return p; }
function updateNextRip(dt, time) {
  if (rr.stage === 4 && nr.stage === 0 && nr.waitT < 0) nr.waitT = NRC.arrivesAfter;
  if (nr.waitT > 0 && nr.stage === 0 && !cine) { nr.waitT -= dt; if (nr.waitT <= 0) startNextRip(); }
  if (!(cine && cine.kind === 'nbr')) return;
  const T = (cine.t += dt), V = nr.V, A = nr.ark, say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; };
  jack.vel.set(0, 0, 0);
  // 1. reality freezes, and goes on forever
  if (T < 11) { nr.cam.copy(V).add(new THREE.Vector3(0, 10, 40 + T * 6)); nr.look.copy(V).add(new THREE.Vector3(0, -40, -600));
    const k = Math.min(1, Math.max(0, (T - 3.5) / 4)), C = nr.gal.geometry.attributes.color, ice = new THREE.Color(NRC.iceColor); for (let i = 0; i < C.array.length; i += 3) { C.array[i] = nr.galCol[i] + (ice.r - nr.galCol[i]) * k; C.array[i + 1] = nr.galCol[i + 1] + (ice.g - nr.galCol[i + 1]) * k; C.array[i + 2] = nr.galCol[i + 2] + (ice.b - nr.galCol[i + 2]) * k; } C.needsUpdate = true;
    if (T < 3.5) nr.gal.rotation.y += dt * 0.3; br.frost.style.opacity = 0.55 * k; }
  say(3.5, 'This time, REALITY FREEZES. Everything stops.');
  say(7, 'And it goes on like that... forever. To INFINITY.');
  // 2. the ark saves Jack
  if (say(11, 'Then THE ARK comes... and it SAVES Jack.')) { A.visible = true; A.position.set(-260, 10, -120); A.rotation.set(0, Math.PI / 2, 0); br.frost.style.opacity = 0; }
  if (T >= 11 && T < 18) { A.position.x = -260 + (T - 11) * 40; nr.cam.copy(V).add(new THREE.Vector3(0, 25, 60)); nr.look.copy(A.position).add(V); }
  // 3. the memory of the James McCullen
  if (say(18, 'On the ark, Jack REMEMBERS... the crash of the JAMES McCULLEN. He was on it.')) { nr.sepia.style.opacity = 1; A.visible = false; const M = nr.memShip; M.visible = true; M.position.set(-120, 120, -200); }
  if (T >= 18 && T < 27) { const M = nr.memShip; M.position.x += dt * 30; M.position.y -= dt * 22; M.rotation.set(0.3 + (T - 18) * 0.05, 1.1, 0.4 * Math.sin(T)); M.userData.fire.scale.setScalar(1 + Math.random() * 0.6); if (Math.random() < 0.2) boom(M.position.clone().add(V).add(new THREE.Vector3(rand(-8, 8), rand(-4, 6), rand(-20, 20))), 4); nr.cam.copy(V).add(new THREE.Vector3(0, 0, 40)); nr.look.copy(M.position).add(V); }
  say(22.5, 'He was one of the ONLY survivors.');
  if (say(27, 'He doesn&#39;t know it is going to happen AGAIN.'.replace(/&#39;/g, '’'))) { nr.sepia.style.opacity = 0; nr.memShip.visible = false; }
  // 4. over the RING
  if (say(31, 'The ark flies over THE RING. It survived TWO Big Bangs and TWO Big Rips.')) { nr.ring.visible = true; A.visible = true; A.position.set(-180, 0, -200); A.rotation.set(0, Math.PI / 2, 0); }
  if (T >= 31) { nr.ring.rotateY(dt * 0.08); }
  if (T >= 31 && T < 44) { A.position.x = -180 + (T - 31) * 18; nr.cam.copy(A.position).add(V).add(new THREE.Vector3(-70, 35, 90)); nr.look.copy(A.position).add(V); for (const b of A.userData.boosters) b.userData.fl.scale.y = 1 + Math.random() * 0.4; }
  // 5. missiles!
  if (say(36, 'Something on the ring FIRES MISSILES at the ark&#39;s boosters!'.replace(/&#39;/g, '’'))) { for (let i = 0; i < NRC.missiles; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6, 6), new THREE.MeshBasicMaterial({ color: '#ff5a3a', fog: false })); m.position.set(A.position.x + rand(-60, 60), -150, A.position.z + rand(-60, 60)); nr.world.add(m); nr.missiles.push({ m, t: i * 0.35 }); } }
  for (const ms of nr.missiles) { if (!ms.m.visible) continue; ms.t -= dt; if (ms.t > 0) continue; const tgt = A.userData.boosters[nr.missiles.indexOf(ms) % 2].getWorldPosition(new THREE.Vector3()).sub(V), d = tgt.clone().sub(ms.m.position);
    if (d.length() < 6) { ms.m.visible = false; boom(tgt.clone().add(V), 8); flash(120); roarShake = 2; A.userData.fire.visible = true; A.userData.fire.position.set(0, 2, -30); A.userData.boosters.forEach(b => b.userData.fl.visible = false); }
    else { ms.m.position.addScaledVector(d.normalize(), dt * 110); ms.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); if (Math.random() < 0.4) boom(ms.m.position.clone().add(V), 1.2); } }
  if (T >= 40) { A.position.y -= dt * (T - 40) * 2.5; A.rotation.z = Math.sin(T) * 0.15; A.rotation.x = Math.min(0.4, (T - 40) * 0.05); A.userData.fire.scale.setScalar(1 + Math.random() * 0.8); if (Math.random() < 0.15) boom(A.position.clone().add(V).add(new THREE.Vector3(rand(-15, 15), rand(-5, 8), rand(-40, 30))), 6); }
  say(40, 'The ark is GOING DOWN! ALL ESCAPE PODS LAUNCHED.');
  // 6. the escape pods (Patrick's radio calls)
  const calls = [[43.5, '📻 "This is escape pod 3, 2, 1. We are going down."'], [46, '📻 "Pete, we are going down!"'], [48.5, '📻 "This is escape pod 0.1. We are going down."'], [51, '📻 "This is escape pod 0.2. We are going down."'], [53.5, '📻 "This is escape pod 8. We are going down."'], [56, '📻 "This is ALL escape pods. We are going down."'], [59, '📻 "No... this is escape pod 0.3. Boosters are ONLINE. Preparing for landing."']];
  for (const [at, txt] of calls) if (say(at, txt)) { if (at < 59) { for (let i = 0; i < 2; i++) { const p = nrPod('x', A.position.clone().add(new THREE.Vector3(rand(-15, 15), -6, rand(-30, 30)))); p.userData.off = at >= 46; } } else { const p = nrPod('0.3', A.position.clone().add(new THREE.Vector3(0, -8, 0))); p.userData.v.set(4, -14, 10); p.userData.good = true; nr.p03 = p; } }
  for (const p of nr.pods) { const v = p.userData.v; if (p.userData.off) { p.userData.flame.visible = false; v.y -= dt * 10; p.rotation.z += dt * 2; } else if (p.userData.good) { p.userData.flame.scale.y = 1.4 + Math.random(); v.y = Math.min(v.y + dt * 6, -5); } p.position.addScaledVector(v, dt); }
  if (T >= 43 && T < 59) { nr.cam.copy(A.position).add(V).add(new THREE.Vector3(-60, 20, 80)); nr.look.copy(A.position).add(V).add(new THREE.Vector3(0, -20, 0)); }
  if (T >= 59 && nr.p03) { nr.cam.copy(nr.p03.position).add(V).add(new THREE.Vector3(-18, 8, 24)); nr.look.copy(nr.p03.position).add(V); }
  say(64, 'TO BE CONTINUED...');
  if (T > 68) { cine = null; setCine(false); nr.stage = 4; br.frost.style.opacity = 0; nr.sepia.style.opacity = 0; scene.remove(nr.world); nr.world = null; jack.samples += 40;
    if (!seenDeep.has('bigfreeze')) { seenDeep.add('bigfreeze'); FACTS.push({ title: '❄️ The Big Freeze', text: 'Scientists have a few ideas for how the universe could end. In the <b>Big Freeze</b> (also called the <b>heat death</b>), the universe keeps spreading out forever. Stars use up their fuel and go dark one by one, and everything slowly gets colder, darker and further apart, for an endless time. Many scientists think this is the most likely ending, but it would be trillions and trillions of years away.' }); factsKnown = FACTS.length; }
    toast('❄️ Reality froze, the ark went down over the ring, and escape pod 0.3 is landing... TO BE CONTINUED. +40 samples. New journal page: The Big Freeze.', 10); }
}

// ---------------------------------------------------------------- POD 0.3: THE RING, THE STALKERS, NASTZILLA (Patrick, Dec 17)
// "Pod 0.3 lands. He finds everything on the ring. The overgrown city. An alien species took it over, and they're all predators."
// "The Stalkers: they don't see, they hear, so be quick, be quiet. It hears you, then opens its mouth."
// "Nastzilla is still on this world... trying to destroy the ring. Fire the freeze ray into its mouth. 0.1% chance this will work.
//  Keep Nastzilla away from the freeze ray while it charges up for 5 seconds."
const rg = { stage: 0, waitT: -1, built: false, stalkers: [], pod: null, nast: null, ray: null, cc: null, noise: 0, charge: 0, hits: 0, meter: null, fireT: 4, breath: null, frost: null, lastBolts: 0, cam: new THREE.Vector3(), look: new THREE.Vector3() };
const RGP = { x: RW.x + 30, z: RW.z + 110 }, RGF = { x: RW.x, z: RW.z - 40 }, RGCC = { x: RW.x, z: RW.z - 200 }, RGN = { x: RW.x + 20, z: RW.z + 250 };
function rgBuild() {
  if (rg.built) return; rg.built = true; const L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', flatShading: true }), add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
  // the ground of the ring
  const N = 110, size = RW.R * 2 + 60, geo = new THREE.PlaneGeometry(size, size, N, N); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, cols = [], c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + RW.x, z = pos.getZ(i) + RW.z; pos.setY(i, ringHeight(x, z)); c.setHSL(0.26 + Math.sin(x * 0.04 + z * 0.03) * 0.03, 0.5, 0.26 + Math.random() * 0.05); cols.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals(); const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.position.set(RW.x, 0, RW.z); ground.receiveShadow = true; scene.add(ground);
  // THE VIEW: the rest of the ring curves up into the sky, with forests, oceans, deserts and cities on it
  const bg = new THREE.CylinderGeometry(RW.RR + 0.6, RW.RR + 0.6, 1000, 160, 8, true); bg.rotateX(Math.PI / 2); const bp = bg.attributes.position, bc = [];
  for (let i = 0; i < bp.count; i++) { const a = Math.atan2(bp.getY(i), bp.getX(i)), zz = bp.getZ(i), n = Math.sin(a * 7) + Math.sin(a * 13 + zz * 0.01) * 0.6 + Math.cos(zz * 0.006 + a * 3) * 0.5;
    if (n > 0.9) c.set('#c8b27a'); else if (n > -0.2) c.setHSL(0.3, 0.45, 0.28 + Math.random() * 0.05); else c.setHSL(0.58, 0.55, 0.38 + Math.random() * 0.04); if (Math.random() < 0.05) c.set('#9a9aa4'); bc.push(c.r, c.g, c.b); }
  bg.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3)); const band = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); band.position.set(RW.x, RW.RR, RW.z); scene.add(band); rg.band = band;
  for (const sz of [-1, 1]) { const wall = new THREE.Mesh(new THREE.RingGeometry(RW.RR - 70, RW.RR + 2, 128), new THREE.MeshBasicMaterial({ color: '#7a8290', side: THREE.DoubleSide, fog: false })); add(wall, RW.x, RW.RR, RW.z + sz * 500);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(RW.RR - 70, 5, 6, 128), new THREE.MeshBasicMaterial({ color: '#5ad8ff', fog: false })); add(rim, RW.x, RW.RR, RW.z + sz * 500); }
  // the DESTROYED CITY, overgrown
  const conc = [L('#8a8a86'), L('#7a7672'), L('#9a948a')], vine = L('#3f8a2e'), moss = L('#5aa03a'), burnt = L('#3a3430');
  for (let i = 0; i < 46; i++) { let x, z; do { x = RW.x + rand(-200, 200); z = RW.z + rand(-170, 230); } while (Math.hypot(x - RGF.x, z - RGF.z) < 40 || Math.hypot(x - RGP.x, z - RGP.z) < 22 || Math.hypot(x - RGCC.x, z - RGCC.z) < 30 || Math.abs(x - RW.x) < 12);
    const w = rand(10, 20), d = rand(10, 20), h = rand(12, 48), y = ringHeight(x, z), b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = rand(-0.2, 0.2); scene.add(b);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), i % 5 === 0 ? burnt : conc[i % 3]); body.position.y = h / 2 - 1; b.add(body);
    const chunk = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, h * 0.25, d * 0.7), i % 5 === 0 ? burnt : conc[(i + 1) % 3]); chunk.position.set(w * 0.2, h + h * 0.1, 0); chunk.rotation.z = rand(-0.5, 0.5); b.add(chunk); // broken top
    for (let k = 0; k < 4; k++) { const vh = rand(h * 0.3, h * 0.9), v = new THREE.Mesh(new THREE.BoxGeometry(rand(1.5, 3.5), vh, 0.6), vine); v.position.set(rand(-w / 2 + 2, w / 2 - 2), vh / 2, (k % 2 ? 1 : -1) * (d / 2 + 0.3)); b.add(v); }
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 1.2, d * 0.9), moss); cap.position.y = h - 0.4; b.add(cap);
    for (let k = 0; k < 3; k++) { const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 1.4, 0.2), new THREE.MeshBasicMaterial({ color: '#1a1a1e' })); win.position.set(0, h * (0.3 + k * 0.22), d / 2 + 0.12); b.add(win); } }
  for (let i = 0; i < 90; i++) { const x = RW.x + rand(-240, 240), z = RW.z + rand(-240, 260), r = new THREE.Mesh(new THREE.BoxGeometry(rand(1.5, 5), rand(1, 3), rand(1.5, 5)), i % 3 ? conc[i % 3] : moss); r.rotation.set(rand(0, 1), rand(0, 3), rand(0, 1)); add(r, x, ringHeight(x, z) + 0.6, z); }
  for (let i = 0; i < 70; i++) { const x = RW.x + rand(-260, 260), z = RW.z + rand(-260, 260); if (Math.hypot(x - RGF.x, z - RGF.z) < 30) continue; const t = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 9, 6), L('#5a3e24')); add(t, x, ringHeight(x, z) + 4.5, z); const top = new THREE.Mesh(new THREE.SphereGeometry(rand(4, 6), 8, 6), L(i % 2 ? '#2e7a28' : '#3e8f2e')); top.position.y = 6; t.add(top); }
  const blade = new THREE.ConeGeometry(0.3, 2.2, 3), inst = new THREE.InstancedMesh(blade, L('#4f9a36'), 5000), m4 = new THREE.Matrix4();
  for (let i = 0; i < 5000; i++) { const x = RW.x + rand(-RW.R, RW.R), z = RW.z + rand(-RW.R, RW.R); m4.makeRotationY(Math.random() * 3); m4.setPosition(x, ringHeight(x, z) + 0.9, z); inst.setMatrixAt(i, m4); } scene.add(inst);
  // the CONTROL CENTER (Nastzilla wants to blast it and destroy the ring)
  { const g = new THREE.Group(), y = ringHeight(RGCC.x, RGCC.z); g.position.set(RGCC.x, y, RGCC.z); scene.add(g); const met = L('#b8c0cc'), dk = L('#3a4250');
    const t = new THREE.Mesh(new THREE.CylinderGeometry(7, 11, 56, 10), met); t.position.y = 28; g.add(t); const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#7ad8ff', emissive: '#1a5a7a' })); dome.position.y = 56; g.add(dome);
    const dish = new THREE.Mesh(new THREE.SphereGeometry(7, 12, 8, 0, Math.PI * 2, 0, 0.9), dk); dish.material.side = THREE.DoubleSide; dish.position.set(0, 70, 0); dish.rotation.x = 0.8; g.add(dish);
    for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), new THREE.MeshBasicMaterial({ color: '#5aff8a' })); l.position.set(Math.cos(k * 1.57) * 9.5, 20 + k * 8, Math.sin(k * 1.57) * 9.5); g.add(l); }
    for (let k = 0; k < 4; k++) { const v = new THREE.Mesh(new THREE.BoxGeometry(2, rand(15, 30), 0.6), vine); v.position.set(Math.cos(k * 1.57 + 0.4) * 9, 10, Math.sin(k * 1.57 + 0.4) * 9); v.rotation.y = -(k * 1.57 + 0.4); g.add(v); } rg.cc = g; }
  // the FREEZE RAY
  { const g = new THREE.Group(), y = ringHeight(RGF.x, RGF.z); g.position.set(RGF.x, y, RGF.z); scene.add(g); const met = L('#c8d0da'), dk = L('#3a4250');
    const base = new THREE.Mesh(new THREE.CylinderGeometry(6, 7, 3, 12), dk); base.position.y = 1.5; g.add(base); const gun = new THREE.Group(); gun.position.y = 7; g.add(gun);
    const body = new THREE.Mesh(new THREE.BoxGeometry(5, 5, 9), met); gun.add(body); const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2, 14, 12), met); barrel.rotation.x = Math.PI / 2; barrel.position.z = 10; gun.add(barrel);
    const coils = []; for (let k = 0; k < 3; k++) { const co = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.5, 6, 16), new THREE.MeshBasicMaterial({ color: '#3a6a80' })); co.position.z = 6 + k * 4; gun.add(co); coils.push(co); }
    const tip = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), new THREE.MeshBasicMaterial({ color: '#3a6a80' })); tip.position.z = 17.5; gun.add(tip);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(6, 1.6, 0.3), new THREE.MeshBasicMaterial({ color: '#7ae8ff' })); sign.position.set(0, 3.4, 0); gun.add(sign); rg.ray = { g, gun, coils, tip }; }
  // POD 0.3
  const pod = jmMakePod('0.3'); pod.scale.setScalar(2); pod.position.set(RGP.x, ringHeight(RGP.x, RGP.z) + 7, RGP.z); pod.userData.flame.visible = false; rg.pod = pod;
  // the noise meter
  if (!rg.meter) { const d = document.createElement('div'); Object.assign(d.style, { position: 'fixed', top: '64px', left: '50%', transform: 'translateX(-50%)', padding: '4px 12px', background: 'rgba(0,0,0,0.6)', color: '#fff', font: 'bold 15px sans-serif', borderRadius: '8px', display: 'none', zIndex: 20, textAlign: 'center' }); document.body.appendChild(d); rg.meter = d; }
}
// THE STALKERS: ash gray, no eyes, big ear fans, a mouth that opens wide when it hears you
function makeStalker() {
  const g = new THREE.Group(), skin = new THREE.MeshLambertMaterial({ color: RGC_STALK(), flatShading: true }), dk = new THREE.MeshLambertMaterial({ color: '#4a4640', flatShading: true }), ear = new THREE.MeshLambertMaterial({ color: '#c09a90', side: THREE.DoubleSide, flatShading: true });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), skin); body.scale.set(1.1, 1, 2.2); body.position.y = 3.2; g.add(body);
  for (let k = 0; k < 4; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.15, 0.5), dk); st.position.set(0, 4.15, -1.2 + k * 0.8); g.add(st); } // dark stripes
  const head = new THREE.Group(); head.position.set(0, 3.8, 2.4); g.add(head);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 2.2), skin); top.position.set(0, 0.35, 0.9); head.add(top); // no eyes at all
  const jaw = new THREE.Group(); jaw.position.set(0, -0.05, 0); head.add(jaw); const low = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 2.1), skin); low.position.set(0, -0.25, 0.9); jaw.add(low);
  const inside = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 1.8), new THREE.MeshBasicMaterial({ color: '#ff7a3a' })); inside.position.set(0, 0, 0.9); jaw.add(inside);
  for (let k = 0; k < 5; k++) { const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 4), new THREE.MeshBasicMaterial({ color: '#f4efe0' })); tooth.position.set(-0.5 + k * 0.25, -0.1, 1.85); tooth.rotation.x = Math.PI; head.add(tooth); }
  const ears = []; for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(1.3, 10, 0, Math.PI), ear); e.position.set(sx * 0.8, 0.6, 0.4); e.rotation.set(0, sx * 1.2, sx * -0.3); head.add(e); ears.push(e); } // THE EARS: what they hunt with
  const legs = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Group(); l.position.set(sx * 0.9, 3, sz * 1.3); const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 3.4, 5), dk); bone.position.set(sx * 0.4, -1.5, 0); bone.rotation.z = sx * 0.25; l.add(bone); g.add(l); legs.push(l); }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.4, 3, 5), skin); tail.rotation.x = -Math.PI / 2 - 0.2; tail.position.set(0, 3.4, -3.4); g.add(tail);
  scene.add(g); return { g, head, jaw, ears, legs, pos: g.position, yaw: rand(0, 6.3), state: 'wander', goal: null, heard: null, lostT: 0, open: 0, walkT: rand(0, 6), cool: 0, hp: RGC.stalkerHits, dead: false, deadT: 0, skin };
}
function RGC_STALK() { return RGC.stalkerColor; }
// NASTZILLA: charcoal skin, glowing orange plates, a mouth that opens to breathe fire
function makeNast() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const skin = new THREE.MeshLambertMaterial({ color: RGC.nastColor, flatShading: true }), glow = new THREE.MeshLambertMaterial({ color: RGC.nastGlow, emissive: RGC.nastGlow, emissiveIntensity: 0.6, flatShading: true }), hot = new THREE.MeshBasicMaterial({ color: RGC.nastGlow });
  const S = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); body.add(o); return o; };
  S(new THREE.SphereGeometry(1, 14, 10), skin, 0, 15, 0, 5.2, 7.6, 5.4).rotation.x = 0.2; S(new THREE.SphereGeometry(1, 12, 8), skin, 0, 23, 2.6, 2.8, 3.2, 2.8);
  const head = new THREE.Group(); head.position.set(0, 26.5, 5); body.add(head);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3, 6.2), skin); skull.position.set(0, 0.6, 1.6); head.add(skull);
  for (const sx of [-1.5, 1.5]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), hot); e.position.set(sx, 1.2, 4.4); head.add(e); const horn = new THREE.Mesh(new THREE.ConeGeometry(0.6, 3, 5), glow); horn.position.set(sx, 2.6, -0.6); horn.rotation.x = -0.7; head.add(horn); }
  const jaw = new THREE.Group(); jaw.position.set(0, -0.8, -0.6); head.add(jaw); const lj = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.3, 6), skin); lj.position.set(0, -0.6, 2.4); jaw.add(lj);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 5.4), hot); inner.position.set(0, 0.1, 2.4); jaw.add(inner);
  for (let k = 0; k < 6; k++) for (const sy of [0, 1]) { const tth = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.8, 4), new THREE.MeshBasicMaterial({ color: '#e8e0cc' })); tth.position.set(-1.6 + k * 0.64, sy ? -0.9 : 0.3, 4.4); if (sy) tth.rotation.x = Math.PI; (sy ? head : jaw).add(tth); }
  const mouthPt = new THREE.Object3D(); mouthPt.position.set(0, -0.6, 5); head.add(mouthPt);
  const legs = []; for (const sx of [-1, 1]) { const leg = new THREE.Group(); leg.position.set(sx * 3.4, 10, -0.4); const th = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 1.8, 9, 8), skin); th.position.y = -4; leg.add(th); const ft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 5), skin); ft.position.set(0, -9.3, 1.2); leg.add(ft); for (let k = -1; k <= 1; k++) { const cl = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.2, 4), glow); cl.rotation.x = Math.PI / 2; cl.position.set(k * 1.1, -9.5, 4); leg.add(cl); } body.add(leg); legs.push(leg); }
  for (const sx of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.6, 6, 6), skin); arm.position.set(sx * 4.6, 18, 3.4); arm.rotation.x = -0.9; body.add(arm); }
  for (let i = 0; i < 9; i++) { const r = 3.2 - i * 0.32, seg = S(new THREE.SphereGeometry(r, 10, 8), skin, 0, 8 - i * 0.7, -5 - i * 3.4, 1, 1, 1.6); const sp = new THREE.Mesh(new THREE.ConeGeometry(0.5 + r * 0.25, 1.6 + r * 0.7, 4), glow); sp.position.set(0, r + 0.5, 0); seg.add(sp); sp.scale.set(1, 1, 1 / 1.6); }
  for (let i = 0; i < 8; i++) for (const sx of [-1, 1]) { const h = 3.8 * (1 - Math.abs(i - 3) * 0.12), pl = S(new THREE.ConeGeometry(0.9, h, 4), glow, sx * 1.4, 22 - i * 2.1, -3.6 - i * 0.5); pl.rotation.set(-0.4, 0.8, sx * 0.35); } // jagged glowing back spikes, in two rows
  for (let i = 0; i < 40; i++) { const sc = S(new THREE.BoxGeometry(0.9, 0.12, 0.9), hot, rand(-4.6, 4.6), rand(9, 21), 0); const a = rand(-1.2, 1.2); sc.position.x = Math.sin(a) * 5; sc.position.z = Math.cos(a) * 5.1; sc.rotation.y = a; } // glowing cracks in the skin
  g.scale.setScalar(2.2); scene.add(g);
  return { g, body, head, jaw, legs, mouthPt, pos: g.position, yaw: Math.PI, walkT: 0, open: 0, mats: [skin, glow], frozen: false };
}
function rgBay() { // MECH BAY 6, on Earth
  const x = 90, z = -60, y = heightAt(x, z); if (rg.bay) { jack.pos.set(x + 6, y + 1, z + 8); return; } rg.bay = { x, y, z }; const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const met = new THREE.MeshLambertMaterial({ color: '#7a828e', flatShading: true }), dk = new THREE.MeshLambertMaterial({ color: '#3a4048', flatShading: true }), yel = new THREE.MeshBasicMaterial({ color: '#ffc21a' });
  const box = (w, h, d, m, bx, by, bz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(bx, by, bz); g.add(b); return b; };
  box(44, 1, 44, dk, 0, 0.2, 0); box(44, 34, 1.5, met, 0, 17, -22); box(1.5, 34, 44, met, -22, 17, 0); box(1.5, 34, 44, met, 22, 17, 0); box(46, 1.5, 46, met, 0, 34.5, 0);
  for (let k = -3; k <= 3; k++) box(2.4, 0.15, 0.8, yel, k * 5, 0.75, 14); // hazard stripes
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) box(1, 1, 1, new THREE.MeshBasicMaterial({ color: '#fff4c0' }), sx * 20.5, 10 + k * 9, -10 + k * 8);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#1a1e24'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#ffc21a'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillText('MECH BAY 6', 128, 46);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(20, 5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); sign.position.set(0, 28, -21); g.add(sign);
  rg.mech = make7278(); rg.mech.pos.set(x, y + 0.6, z - 10); rg.mech.g.rotation.y = 0;
  jack.inSpace = false; jack.pos.set(x + 6, y + 1, z + 8); jack.vel.set(0, 0, 0); jack.yaw = Math.PI;
}
function rgMouth() { return rg.nast.mouthPt.getWorldPosition(new THREE.Vector3()); }
function startRing() {
  rg.stage = 1; rgBuild(); rg.stalkers.forEach(s => scene.remove(s.g)); rg.stalkers = []; if (rg.nast) { scene.remove(rg.nast.g); rg.nast = null; }
  for (let i = 0; i < RGC.stalkers; i++) { const s = makeStalker(); let x, z; do { x = RW.x + rand(-220, 220); z = RW.z + rand(-180, 240); } while (Math.hypot(x - RGP.x, z - RGP.z) < 70); s.pos.set(x, ringHeight(x, z), z); rg.stalkers.push(s); }
  const sh = rg.stalkers[0]; sh.pos.set(RGP.x - 30, ringHeight(RGP.x - 30, RGP.z - 26), RGP.z - 26); sh.yaw = Math.atan2(RGP.x - sh.pos.x, RGP.z - sh.pos.z); sh.state = 'show';
  if (jack.inSpace) jack.inSpace = false; jack.pos.set(RGP.x + 6, ringHeight(RGP.x + 6, RGP.z + 6) + 1, RGP.z + 6); jack.vel.set(0, 0, 0); jack.group.visible = false;
  rg.pod.position.set(RGP.x, ringHeight(RGP.x, RGP.z) + 220, RGP.z - 130); rg.pod.userData.flame.visible = true;
  cine = { kind: 'rgland', t: 0, step: -1 }; setCine(true, '📻 "This is escape pod 0.3. Boosters ONLINE. Preparing for landing."');
}
function rgHear() { return 6 + rg.noise * RGC.hearing; }
function rgStalkers(dt, time) {
  const J = jack.pos, range = rgHear();
  for (const s of rg.stalkers) {
    if (s.dead) { s.deadT += dt; s.g.scale.setScalar(Math.max(0.01, 1 - s.deadT)); if (s.deadT > 1) s.g.visible = false; continue; }
    if (s.state === 'frozen') continue;
    const d = Math.hypot(J.x - s.pos.x, J.z - s.pos.z), hears = !jack.dead && !cine && inRingAt(J.x, J.z) && d < range;
    if (s.state !== 'show') { if (hears) { if (s.state !== 'hunt') { s.state = 'hunt'; if (d < 70) playRoar(0.25); } s.heard = new THREE.Vector3(J.x, 0, J.z); s.lostT = 0; } else if (s.state === 'hunt') { s.lostT += dt; } }
    let goal = null, speed = 0;
    if (s.state === 'hunt') { goal = s.heard; speed = RGC.stalkerSpeed; if (Math.hypot(goal.x - s.pos.x, goal.z - s.pos.z) < 3 || s.lostT > 4) { s.state = 'wander'; s.goal = null; } }
    else if (s.state === 'wander') { if (!s.goal || Math.hypot(s.goal.x - s.pos.x, s.goal.z - s.pos.z) < 4) s.goal = new THREE.Vector3(Math.max(RW.x - 240, Math.min(RW.x + 240, s.pos.x + rand(-60, 60))), 0, Math.max(RW.z - 240, Math.min(RW.z + 260, s.pos.z + rand(-60, 60)))); goal = s.goal; speed = 3.5; }
    if (goal && speed > 0) { const want = Math.atan2(goal.x - s.pos.x, goal.z - s.pos.z); let dy = want - s.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; s.yaw += dy * Math.min(1, dt * 5); s.pos.x += Math.sin(s.yaw) * speed * dt; s.pos.z += Math.cos(s.yaw) * speed * dt; s.walkT += dt * speed * 0.7; }
    s.pos.y = ringHeight(s.pos.x, s.pos.z); s.g.rotation.y = s.yaw;
    s.legs.forEach((l, k) => { l.rotation.x = Math.sin(s.walkT + (k % 2 ? Math.PI : 0) + (k > 1 ? Math.PI / 2 : 0)) * (speed > 0 ? 0.5 : 0.05); });
    const wantOpen = s.state === 'hunt' || s.state === 'show' && cine && cine.t > 18 ? 1 : 0; s.open += (wantOpen - s.open) * Math.min(1, dt * 6); s.jaw.rotation.x = s.open * 0.75; s.head.rotation.x = -s.open * 0.25;
    s.ears.forEach((e, k) => { e.rotation.z = (k ? -0.3 : 0.3) + Math.sin(time * 9 + k) * (s.state === 'hunt' ? 0.25 : 0.06); });
    s.cool -= dt; if (s.state === 'hunt' && d < 3.4 && s.cool <= 0 && !jack.dead && !cine) { s.cool = 1.5; hurtJack(RGC.stalkerBite); const k = new THREE.Vector3(J.x - s.pos.x, 0, J.z - s.pos.z).normalize(); jack.pos.addScaledVector(k, 3); roarShake = Math.max(roarShake, 0.6); toast('🦇 A STALKER got you! Be QUIET (sneak with C / 🤫) or run!', 2.5); }
  }
}
function rgFrostAll() { const ice = new THREE.MeshLambertMaterial({ color: RGC.iceColor, emissive: '#2a5a7a', flatShading: true });
  for (const s of rg.stalkers) if (!s.dead) { s.state = 'frozen'; s.g.traverse(o => { if (o.isMesh) o.material = ice; }); }
  if (rg.nast) { rg.nast.frozen = true; rg.nast.g.traverse(o => { if (o.isMesh) o.material = ice; }); } }
function rgPush(n) { const N = rg.nast, d = Math.hypot(N.pos.x - RGF.x, N.pos.z - RGF.z) || 1; N.pos.x += (N.pos.x - RGF.x) / d * n; N.pos.z += (N.pos.z - RGF.z) / d * n; N.pos.x = Math.max(RW.x - 260, Math.min(RW.x + 260, N.pos.x)); N.pos.z = Math.min(RW.z + 270, N.pos.z); }
function hitRG(b) {
  if (rg.stage < 2 || rg.stage > 3) return false; const p = b.mesh.position; if (!inRingAt(p.x, p.z)) return false;
  for (const s of rg.stalkers) { if (s.dead || s.state === 'frozen') continue; if (Math.hypot(p.x - s.pos.x, p.z - s.pos.z) < 2.6 && Math.abs(p.y - s.pos.y - 3.3) < 2.6) { boom(p.clone(), 1.6); s.hp--; s.state = 'hunt'; s.heard = jack.pos.clone(); s.lostT = 0; if (s.hp <= 0) { s.dead = true; s.deadT = 0; jack.samples += 2; const left = rg.stalkers.filter(q => !q.dead).length; toast(`🦇 A STALKER is down. ${left} left.`, 2.5); } return true; } }
  const N = rg.nast; if (rg.stage === 3 && N && !N.frozen && Math.hypot(p.x - N.pos.x, p.z - N.pos.z) < 14 && p.y < N.pos.y + 66) { boom(p.clone(), 3); rgPush(RGC.pushBack); rg.hits++;
    if (rg.hits % 10 === 0) { rgPush(12); roarShake = 1.5; playRoar(0.7); toast('🦖 NASTZILLA STUMBLES BACK! Keep shooting!', 2.5); } return true; }
  return false;
}
function nearRGRay() { return rg.stage === 2 && !cine && Math.hypot(jack.pos.x - RGF.x, jack.pos.z - RGF.z) < 16; }
function nearRGPod() { return rg.stage === 4 && !cine && rg.pod && Math.hypot(jack.pos.x - rg.pod.position.x, jack.pos.z - rg.pod.position.z) < 10; }
function rgGoHome() { jack.pos.set(20, heightAt(20, 60) + 2, 60); jack.vel.set(0, 0, 0); flash(600); toast('🚀 Pod 0.3 flies Jack home to Earth. (Fly back with the creative menu any time.)', 6); }
function rgStartFight() { cine = { kind: 'rgnast', t: 0, step: -1 }; setCine(true, 'Jack finds the FREEZE RAY. But the ground starts to SHAKE...');
  if (rg.nast) scene.remove(rg.nast.g); rg.nast = makeNast(); rg.nast.pos.set(RGN.x, ringHeight(RGN.x, RGN.z) - 60, RGN.z); rg.nast.yaw = Math.atan2(RGF.x - RGN.x, RGF.z - RGN.z); rg.nast.g.rotation.y = rg.nast.yaw; rg.charge = 0; rg.hits = 0; rg.fireT = 4; }
function rgBreath(on, from, to) {
  if (!rg.breath) { rg.breath = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 7, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: RGC.nastGlow, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })); scene.add(rg.breath); }
  rg.breath.visible = on; if (!on) return; const d = from.distanceTo(to); rg.breath.position.copy(from).add(to).multiplyScalar(0.5); rg.breath.scale.set(1 + Math.random() * 0.3, d, 1 + Math.random() * 0.3); rg.breath.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  if (Math.random() < 0.3) boom(to.clone().add(new THREE.Vector3(rand(-4, 4), 0, rand(-4, 4))), 5);
}
function rgNast(dt, time) {
  const N = rg.nast; if (!N || N.frozen) return; const dRay = Math.hypot(N.pos.x - RGF.x, N.pos.z - RGF.z);
  // it walks to the freeze ray (and then the control center behind it)
  const want = Math.atan2(RGF.x - N.pos.x, RGF.z - N.pos.z); N.yaw += (want - N.yaw) * Math.min(1, dt * 1.5); const sp = RGC.nastSpeed * (dRay < RGC.rayRange ? 1.25 : 1);
  N.pos.x += Math.sin(N.yaw) * sp * dt; N.pos.z += Math.cos(N.yaw) * sp * dt; N.walkT += dt * 2.2; N.pos.y = ringHeight(N.pos.x, N.pos.z); N.g.rotation.y = N.yaw;
  N.legs.forEach((l, k) => { l.rotation.x = Math.sin(N.walkT + k * Math.PI) * 0.35; }); N.body.rotation.z = Math.sin(N.walkT) * 0.04; if (Math.sin(N.walkT) > 0.97) roarShake = Math.max(roarShake, 0.5);
  // the freeze ray charges while Nastzilla is in range (so it can aim at the mouth)
  if (dRay < RGC.rayRange) rg.charge = Math.min(RGC.chargeTime, rg.charge + dt);
  rg.ray.coils.forEach((c, k) => c.material.color.set(rg.charge / RGC.chargeTime > (k + 1) / 4 ? '#8af4ff' : '#3a6a80')); rg.ray.tip.material.color.set(rg.charge > 0 ? (Math.sin(time * 20) > 0 ? '#eaffff' : '#5ad8ff') : '#3a6a80');
  rg.ray.gun.rotation.y = Math.atan2(N.pos.x - RGF.x, N.pos.z - RGF.z); rg.ray.gun.rotation.x = -0.35;
  if (dRay < RGC.tooClose) { rg.charge = 0; rgPush(120); flash(200); roarShake = 3; playRoar(1); boom(new THREE.Vector3(RGF.x, ringHeight(RGF.x, RGF.z) + 8, RGF.z), 14); toast('💥 NASTZILLA got too close and knocked the freeze ray! The charge is GONE. Keep it AWAY this time!', 5); }
  // fire breath at Jack
  rg.fireT -= dt; const J = jack.pos, dJ = Math.hypot(J.x - N.pos.x, J.z - N.pos.z);
  if (rg.fireT < 1.2 && rg.fireT > 0) N.open = Math.min(1, N.open + dt * 2); else if (rg.fireT <= 0 && rg.fireT > -1.6) { N.open = 1; if (!rg.aim) rg.aim = new THREE.Vector3(J.x, ringHeight(J.x, J.z) + 1, J.z); const m = rgMouth(), tgt = rg.aim.clone(); rgBreath(true, m, tgt);
    if (!jack.dead && new THREE.Vector3(J.x, J.y + 1, J.z).distanceTo(tgt) < 9) hurtJack(RGC.fireDamage * dt); }
  else if (rg.fireT <= -1.6) { rgBreath(false); rg.aim = null; rg.fireT = dJ < 140 ? rand(4, 6) : 3; } else N.open = Math.max(0, N.open - dt * 2);
  N.jaw.rotation.x = N.open * 0.7; N.head.rotation.x = -N.open * 0.2;
  if (rg.charge >= RGC.chargeTime) { rgBreath(false); rg.aim = null; cine = { kind: 'rgfreeze', t: 0, step: -1 }; setCine(true, '❄️ The FREEZE RAY is CHARGED!'); }
}
function updateRing(dt, time) {
  if (nr.stage === 4 && rg.stage === 0 && rg.waitT < 0) rg.waitT = RGC.arrivesAfter;
  if (!story.citadel && rg.built) updateBooms(dt);
  if (rg.waitT > 0 && rg.stage === 0 && !cine) { rg.waitT -= dt; if (rg.waitT <= 0) startRing(); }
  if (!rg.built && inRingAt(jack.pos.x, jack.pos.z)) { rgBuild(); rg.pod.position.set(RGP.x, ringHeight(RGP.x, RGP.z) + 7, RGP.z); }
  const here = rg.built && inRingAt(jack.pos.x, jack.pos.z) && !jack.inSpace;
  if (rg.band) rg.band.visible = here || (cine && cine.kind.startsWith('rg'));
  // noise: running is LOUD, walking is quieter, sneaking is very quiet, shooting is LOUDEST
  const sp = Math.hypot(jack.vel.x, jack.vel.z); let nz = Math.min(1, sp / JACK.sprintSpeed); if (jack.sneaking) nz *= 0.35; if (!jack.onGround) nz = Math.max(nz, 0.5); if (jack.fireCooldown > 0.18) nz = 1;
  rg.noise += (nz - rg.noise) * Math.min(1, dt * (nz > rg.noise ? 8 : 2.5));
  if (rg.meter) { const show = here && (rg.stage === 2 || rg.stage === 3) && !cine; rg.meter.style.display = show ? 'block' : 'none';
    if (show) { const n = Math.round(rg.noise * 10), col = rg.noise > 0.6 ? '#ff5a5a' : rg.noise > 0.3 ? '#ffd24a' : '#7aff8a';
      let h = `🔊 NOISE <span style="display:inline-block;width:150px;height:12px;background:#0007;border-radius:6px;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${rg.noise * 100}%;background:${col}"></span></span> ${n > 6 ? 'LOUD!' : n > 3 ? 'they can hear you' : 'quiet'}`;
      if (rg.stage === 3) { const dR = rg.nast ? Math.hypot(rg.nast.pos.x - RGF.x, rg.nast.pos.z - RGF.z) : 999; h += `<br>❄️ FREEZE RAY <span style="display:inline-block;width:150px;height:12px;background:#0007;border-radius:6px;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${rg.charge / RGC.chargeTime * 100}%;background:#8af4ff"></span></span> ${dR < RGC.rayRange ? 'CHARGING... shoot Nastzilla to push it BACK!' : 'waiting for Nastzilla to come in range'}`; }
      rg.meter.innerHTML = h; } }
  if (rg.stage >= 2 && rg.built) rgStalkers(dt, time);
  if (rg.stage === 3 && !cine) rgNast(dt, time);
  if (rg.stage === 4 && rg.nast && !cine) { rg.nast.jaw.rotation.x = 0.7; }
  if (rg.pod && rg.stage >= 2) rg.pod.userData.flame.visible = false;
  if (!cine) return;
  if (cine.kind === 'rgland') { const T = (cine.t += dt), say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; }, P = rg.pod, gy = ringHeight(RGP.x, RGP.z);
    jack.vel.set(0, 0, 0); rgStalkers(dt, time);
    if (T < 4.5) { const k = T / 4.5, e = 1 - (1 - k) * (1 - k); P.position.set(RGP.x, gy + 7 + (1 - e) * 213, RGP.z - 130 * (1 - e)); P.userData.flame.scale.y = 1.5 + Math.random(); rg.cam.set(RGP.x - 50, gy + 18, RGP.z + 45); rg.look.copy(P.position); }
    if (say(4.5, 'Pod 0.3 lands... ON THE RING.')) { P.position.set(RGP.x, gy + 7, RGP.z); P.userData.flame.visible = false; roarShake = 1.5; for (let i = 0; i < 6; i++) boom(new THREE.Vector3(RGP.x + rand(-6, 6), gy + 1, RGP.z + rand(-6, 6)), 5); }
    if (say(7.5, 'Jack climbs out. A DESTROYED CITY... all overgrown with plants and trees.')) { jack.group.visible = true; }
    if (T >= 7.5 && T < 13) { const a = (T - 7.5) * 0.18; rg.cam.set(RGP.x + Math.sin(a) * 30, gy + 10, RGP.z + Math.cos(a) * 30); rg.look.set(RW.x, gy + 12, RW.z); }
    say(13, 'He looks UP. The ring curves up into the sky, all the way around and over his head. What a VIEW.');
    if (T >= 13 && T < 19) { rg.cam.set(RGP.x, gy + 6, RGP.z + 20); rg.look.set(RW.x - 300, gy + 60 + (T - 13) * 45, RGP.z - 60); }
    if (say(19, 'But something took over this world. An alien species of PREDATORS... THE STALKERS.')) { const s = rg.stalkers[0]; s.state = 'show'; }
    if (T >= 19 && T < 27) { const s = rg.stalkers[0]; s.pos.x += Math.sin(s.yaw) * dt * 1.5; s.pos.z += Math.cos(s.yaw) * dt * 1.5; s.walkT += dt; rg.cam.set(s.pos.x + Math.sin(s.yaw) * 9 - 3, s.pos.y + 5, s.pos.z + Math.cos(s.yaw) * 9); rg.look.set(s.pos.x, s.pos.y + 3.6, s.pos.z); s.ears.forEach((e, k) => e.rotation.z = (k ? -0.3 : 0.3) + Math.sin(T * 12) * 0.35); }
    say(23, 'They can NOT see. They HEAR. It hears you... then it opens its mouth.');
    if (say(27, 'So be QUICK... and be QUIET. 🤫')) { const s = rg.stalkers[0]; s.state = 'wander'; s.pos.set(RGP.x - 70, 0, RGP.z - 60); }
    if (T >= 27) { rg.cam.set(jack.pos.x + 10, jack.pos.y + 5, jack.pos.z + 14); rg.look.copy(jack.pos); }
    if (T > 31) { cine = null; setCine(false); rg.stage = 2; jack.samples += 20;
      if (!seenDeep.has('hearing')) { seenDeep.add('hearing'); FACTS.push({ title: '🦉 Hunting by Sound', text: 'Some real animals hunt mostly with their <b>ears</b>. A <b>barn owl</b> can catch a mouse under the snow in total darkness, just by hearing it. Its face is shaped like a dish that collects sound, and one ear is a little higher than the other, so it can tell exactly where a sound comes from. <b>Bats</b> make clicks and listen for the echoes to “see” in the dark. That is called <b>echolocation</b>.' }); FACTS.push({ title: '💍 Ring Worlds', text: 'A <b>ring world</b> is a giant ring in space that people could live on the inside of. If the ring <b>spins</b>, everything on the inside gets pushed outward against the floor, and that feels like gravity! That is why the ground curves UP into the sky in both directions. Nobody has built one yet. It is an idea scientists and writers dream about.' }); factsKnown = FACTS.length; }
      toast('🦇 THE STALKERS hunt by SOUND. Running is LOUD, sneaking (C / 🤫) is quiet. Watch the NOISE meter. Find the FREEZE RAY (blue dot) in the middle of the city. +20 samples.', 10); }
    return; }
  if (cine.kind === 'rgnast') { const T = (cine.t += dt), say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; }, N = rg.nast, gy = ringHeight(RGN.x, RGN.z);
    jack.vel.set(0, 0, 0); roarShake = Math.max(roarShake, T < 7 ? 1.2 : 0);
    if (T < 7) { N.pos.y = gy - 60 + Math.min(1, T / 6) * 60; if (Math.random() < 0.3) boom(new THREE.Vector3(N.pos.x + rand(-25, 25), gy + 2, N.pos.z + rand(-25, 25)), 8); }
    rg.cam.set(RGF.x + 30, ringHeight(RGF.x, RGF.z) + 14, RGF.z - 30); rg.look.set(N.pos.x, N.pos.y + 40, N.pos.z);
    say(3, 'Something rises out of the ruins... the thing that DESTROYED this city.');
    if (say(7, 'NASTZILLA. It is STILL on this world.')) playRoar(1);
    if (T >= 9 && T < 12) { N.open = Math.min(1, N.open + dt * 2); N.jaw.rotation.x = N.open * 0.7; if (T > 10) { const m = rgMouth(), tg = new THREE.Vector3(RW.x - 120, ringHeight(RW.x - 120, RW.z + 120) + 10, RW.z + 120); rgBreath(true, m, tg); } }
    if (say(9, 'It opens its mouth and breathes FIRE... enough to burn down a whole city.')) {}
    if (T >= 12 && cine.step < 12) { rgBreath(false); N.open = 0; N.jaw.rotation.x = 0; }
    if (say(12, 'It wants to blast the CONTROL CENTER and DESTROY THE RING.')) {}
    if (T >= 12 && T < 16) { rg.cam.set(RGCC.x + 40, ringHeight(RGCC.x, RGCC.z) + 30, RGCC.z + 40); rg.look.set(RGCC.x, ringHeight(RGCC.x, RGCC.z) + 40, RGCC.z); }
    say(16, 'The FREEZE RAY needs 5 SECONDS to charge. Then it fires into Nastzilla’s mouth. There is a 0.1% chance this will work...');
    say(21, 'Keep Nastzilla AWAY from the freeze ray while it charges! Shoot it to push it back.');
    if (T > 25) { cine = null; setCine(false); rg.stage = 3; rg.fireT = 4; playRoar(1); toast('❄️ Shoot NASTZILLA (big orange dot) to PUSH IT BACK. The freeze ray charges while it is close, but if it gets TOO close, it smashes the charge!', 10); }
    return; }
  if (cine.kind === 'rgfreeze') { const T = (cine.t += dt), say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; }, N = rg.nast;
    jack.vel.set(0, 0, 0); const gy = ringHeight(RGF.x, RGF.z); rg.cam.set(RGF.x - 26, gy + 12, RGF.z - 22); rg.look.set((RGF.x + N.pos.x) / 2, gy + 30, (RGF.z + N.pos.z) / 2);
    if (T < 3) { N.open = Math.min(1, N.open + dt * 1.5); N.jaw.rotation.x = N.open * 0.7; }
    say(1.5, 'Nastzilla opens its mouth to breathe fire...');
    if (say(3, 'FIRE THE FREEZE RAY!')) { const tip = rg.ray.tip.getWorldPosition(new THREE.Vector3()); rg.beam = tpBeam(tip, rgMouth(), '#bff6ff', 2.2); rg.beam.material = new THREE.MeshBasicMaterial({ color: '#bff6ff', fog: false }); flash(150); roarShake = 2; }
    if (rg.beam && T < 9) rg.beam.scale.set(1 + Math.random() * 0.4, 1, 1 + Math.random() * 0.4);
    say(5, '0.1% chance... 0.1% chance...');
    if (say(7, 'IT WORKS! Nastzilla is FREEZING from the INSIDE!')) { rgFrostAll(); playRoar(0.6); }
    if (T >= 9 && rg.beam) { scene.remove(rg.beam); rg.beam = null; }
    if (say(9.5, 'The cold blast spreads through the whole city... and every STALKER freezes solid too.')) { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); f.position.set(N.pos.x, N.pos.y + 20, N.pos.z); scene.add(f); rg.frost = f; }
    if (rg.frost) { const k = Math.min(1, (T - 9.5) / 4); rg.frost.scale.setScalar(20 + k * 420); rg.frost.material.opacity = 0.5 * (1 - k); if (T >= 9.5 && T < 14) { rg.cam.set(RGF.x - 60, gy + 60, RGF.z - 80); rg.look.set(N.pos.x, gy + 20, N.pos.z); } }
    if (say(14, 'THE RING IS OURS.')) { if (rg.frost) { scene.remove(rg.frost); rg.frost = null; } }
    if (T >= 14) { rg.cam.set(RGP.x, ringHeight(RGP.x, RGP.z) + 8, RGP.z + 24); rg.look.set(RW.x, 400, RW.z - 260); }
    // Patrick: "And then he gets attacked in first person, then wakes up. It was all a dream. In MECH BAY 6, he sees his new mech 7278. It turns out 7278 is real."
    if (say(18, 'Then, right behind Jack... the ice CRACKS.')) { jack.pos.set(RGF.x, ringHeight(RGF.x, RGF.z + 16) + 1, RGF.z + 16); jack.yaw = 0; const q = makeStalker(); rg.jumper = q; const f = new THREE.Vector3(Math.sin(jack.yaw), 0, Math.cos(jack.yaw)); q.pos.set(jack.pos.x + f.x * 11, ringHeight(jack.pos.x + f.x * 11, jack.pos.z + f.z * 11), jack.pos.z + f.z * 11); q.yaw = Math.atan2(-f.x, -f.z); q.g.rotation.y = q.yaw; q.skin.color.set('#c8e8f4'); }
    if (T >= 18 && T < 22 && rg.jumper) { const q = rg.jumper, f = new THREE.Vector3(Math.sin(jack.yaw), 0, Math.cos(jack.yaw)); rg.cam.set(jack.pos.x, jack.pos.y + 3.4, jack.pos.z); rg.look.set(jack.pos.x + f.x * 20, jack.pos.y + 3.2, jack.pos.z + f.z * 20); jack.group.visible = false;
      if (T >= 20) { const k = Math.min(1, (T - 20) / 1.4); q.pos.set(jack.pos.x + f.x * (11 - 8 * k), ringHeight(jack.pos.x, jack.pos.z) + Math.sin(k * Math.PI) * 1 - k * 0.6, jack.pos.z + f.z * (11 - 8 * k)); q.open = 1; q.jaw.rotation.x = 0.8; q.head.rotation.x = -0.3; q.ears.forEach(e => e.rotation.z *= -1); if (cine.step < 20) { cine.step = 20; setCine(true, 'It HEARD him.'); playRoar(1); } } }
    if (T >= 21.4 && cine.step < 21.4) { cine.step = 21.4; fader.style.background = '#000'; fader.style.opacity = 1; setCine(true, '...'); if (rg.jumper) { scene.remove(rg.jumper.g); rg.jumper = null; } }
    if (say(23.5, 'Jack WAKES UP... in MECH BAY 6.')) { rgBay(); fader.style.opacity = 0; setTimeout(() => { fader.style.background = '#e8c8ff'; }, 1500); jack.group.visible = true; }
    if (T >= 23.5) { const B = rg.bay; rg.cam.set(B.x + 18, B.y + 9, B.z + 26); rg.look.set(B.x, B.y + 12, B.z - 10); if (T >= 29.5) { rg.cam.set(B.x + 8, B.y + 14, B.z + 14); rg.look.set(B.x, B.y + 24, B.z - 14); } }
    say(26.5, 'The ring, the Stalkers, Nastzilla... it was ALL A DREAM.');
    say(29.5, 'And standing in the bay is his NEW MECH... 7278.');
    if (say(32.5, 'It turns out 7278 is REAL.')) { rg.mech.arms.forEach(a => a.rotation.x = -0.4); }
    say(35.5, '🤖 7278: "Jack. Our job is real. Let&#39;s get to work."'.replace(/&#39;/g, '’'));
    say(39.5, 'Then Jack is SHOCKED. Everyone on the ship SAW THE RING too... so was it really a dream?');
    say(44, 'TO BE CONTINUED...');
    if (T > 47) { cine = null; setCine(false); rg.stage = 4; jack.samples += 60; jack.pos.set(rg.bay.x + 6, rg.bay.y + 1, rg.bay.z + 8); jack.vel.set(0, 0, 0); toast('🤖 Jack woke up in MECH BAY 6 with his new mech 7278. But everyone on the ship saw the ring too... +60 samples. TO BE CONTINUED.', 10); }
    return; }
}

// ---------------------------------------------------------------- NYMUS + THE SS MANILA (Patrick, Dec 17)
const nm = { stage: 0, waitT: -1, world: null, V: new THREE.Vector3(RW.x, -1500, RW.z), sub: null, ny: null, jackSwim: null, ship: null, guns: [], evil: null, beams: [], shotT: 2, evilShotT: 1, ringT: 3, manilaHp: 100, pod: null, meter: null, cam: new THREE.Vector3(), look: new THREE.Vector3(), path: [] };
function makeManila() { // the SS MANILA (KBS): long gray hull, blue windows, command tower, blue engines, four guns
  const g = new THREE.Group(), h = new THREE.MeshLambertMaterial({ color: '#5a6270', flatShading: true }), d = new THREE.MeshLambertMaterial({ color: '#2c3038', flatShading: true }), blue = new THREE.MeshBasicMaterial({ color: '#5ac8ff' }), win = new THREE.MeshBasicMaterial({ color: '#3a7a9a' });
  const B = (w, hh, dd, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, dd), m); o.position.set(x, y, z); g.add(o); return o; };
  B(14, 8, 60, h, 0, 0, 0); B(10, 5, 50, d, 0, -6, -2); const nose = new THREE.Mesh(new THREE.ConeGeometry(7, 16, 4), h); nose.rotation.x = Math.PI / 2; nose.rotation.y = Math.PI / 4; nose.position.z = 38; g.add(nose);
  B(6, 7, 10, h, 0, 7, -12); B(5.2, 1.2, 0.3, blue, 0, 9, -6.9);
  for (let i = 0; i < 7; i++) for (const sx of [-1, 1]) B(0.3, 1, 4, win, sx * 7.1, 1, -22 + i * 7);
  for (const sx of [-1, 0, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 5, 10), d); e.rotation.x = Math.PI / 2; e.position.set(sx * 4.5, 0, -32); g.add(e); const f = new THREE.Mesh(new THREE.ConeGeometry(2.2, 8, 10), new THREE.MeshBasicMaterial({ color: '#7ad8ff' })); f.rotation.x = -Math.PI / 2; f.position.set(sx * 4.5, 0, -38); g.add(f); }
  for (let i = 0; i < 6; i++) { const L = new THREE.Mesh(new THREE.BoxGeometry(18, 0.6, 3), d); L.position.set(0, 4.3, -20 + i * 8); g.add(L); } // armor plates
  const guns = []; [[-7, 5, 16], [7, 5, 16], [-7, 5, -16], [7, 5, -16]].slice(0, NYC.manilaGuns).forEach(([x, y, z]) => { const t = new THREE.Group(); t.position.set(x, y, z); g.add(t); const dome = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#b03030', emissive: '#400a0a', flatShading: true })); t.add(dome); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 4, 6), d); bar.rotation.z = Math.PI / 2; bar.position.set(Math.sign(x) * 2.4, 1, 0); t.add(bar); guns.push({ t, dome, hp: NYC.gunHits, dead: false }); });
  const smoke = []; for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(rand(2, 4), 8, 6), new THREE.MeshBasicMaterial({ color: '#3a3a3a', transparent: true, opacity: 0.6, depthWrite: false })); s.position.set(rand(-6, 6), 5, rand(-20, 20)); g.add(s); smoke.push(s); }
  g.scale.setScalar(1.3); scene.add(g); return { g, guns, smoke };
}
function nmBuildSea() {
  if (nm.world) scene.remove(nm.world); const V = nm.V, W = new THREE.Group(); W.position.copy(V); scene.add(W); nm.world = W; const L = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const fl = new THREE.PlaneGeometry(900, 900, 60, 60); fl.rotateX(-Math.PI / 2); const fp = fl.attributes.position; for (let i = 0; i < fp.count; i++) fp.setY(i, Math.sin(fp.getX(i) * 0.03) * 4 + Math.cos(fp.getZ(i) * 0.025) * 5 + rand(0, 1.5)); fl.computeVertexNormals(); W.add(new THREE.Mesh(fl, L('#3a4a5a')));
  for (let i = 0; i < 120; i++) { const x = rand(-300, 300), z = rand(-300, 300), k = new THREE.Mesh(new THREE.ConeGeometry(rand(0.6, 1.4), rand(8, 22), 5), L(i % 3 ? '#2a6a4a' : '#4a7a3a')); k.position.set(x, 6, z); W.add(k); }
  for (let i = 0; i < 50; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(2, 7)), L('#4a5260')); r.position.set(rand(-300, 300), 2, rand(-300, 300)); W.add(r); }
  // THE BREACH: a long crack in the sea floor, glowing purple
  const cr = new THREE.Mesh(new THREE.BoxGeometry(14, 1, 160), new THREE.MeshBasicMaterial({ color: NYC.glowColor })); cr.position.set(0, 0.4, -120); cr.rotation.y = 0.3; W.add(cr); nm.crack = cr;
  for (let i = 0; i < 40; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(rand(0.4, 1.2), 6, 4), new THREE.MeshBasicMaterial({ color: NYC.glowColor, transparent: true, opacity: 0.7 })); p.position.set(rand(-10, 10), rand(2, 40), -120 + rand(-70, 70)); p.userData.vy = rand(3, 8); W.add(p); (nm.bubbles = nm.bubbles || []).push(p); }
  nm.sub = makeSub(); nm.sub.position.set(0, 30, 120); W.add(nm.sub); nm.sub.rotation.y = Math.PI;
  // NYMUS: a long purple sea serpent full of radiation
  const ny = { segs: [], head: new THREE.Group(), jaw: new THREE.Group() }, skin = new THREE.MeshLambertMaterial({ color: NYC.nymusColor, emissive: '#2a0a4a', flatShading: true }), glow = new THREE.MeshBasicMaterial({ color: NYC.glowColor });
  for (let i = 0; i < NYC.segments; i++) { const r = 7 * (1 - i / NYC.segments * 0.75), s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), skin); s.scale.z = 1.4; if (i % 3 === 0) { for (const sx of [-1, 1]) { const spot = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 6, 4), glow); spot.position.set(sx * r * 0.9, r * 0.3, 0); s.add(spot); } const fin = new THREE.Mesh(new THREE.ConeGeometry(r * 0.35, r * 1.4, 4), glow); fin.position.y = r * 0.95; s.add(fin); } W.add(s); ny.segs.push(s); }
  const sk = new THREE.Mesh(new THREE.BoxGeometry(12, 7, 18), skin); sk.position.z = 9; ny.head.add(sk); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 6), glow); e.position.set(sx * 5, 3, 14); ny.head.add(e); const fr = new THREE.Mesh(new THREE.ConeGeometry(2, 10, 4), glow); fr.position.set(sx * 6, 4, 2); fr.rotation.set(-1.1, 0, sx * 0.4); ny.head.add(fr); }
  ny.jaw.position.set(0, -3, 2); ny.head.add(ny.jaw); const lj = new THREE.Mesh(new THREE.BoxGeometry(11, 3, 17), skin); lj.position.set(0, -1.5, 8); ny.jaw.add(lj); const tg = new THREE.Mesh(new THREE.BoxGeometry(9, 0.4, 15), glow); tg.position.set(0, 0.2, 8); ny.jaw.add(tg);
  for (let k = 0; k < 7; k++) for (const top of [0, 1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.2, 4), new THREE.MeshBasicMaterial({ color: '#f0e8ff' })); t.position.set(-4.5 + k * 1.5, top ? -3.6 : 0.4, 17); if (top) t.rotation.x = Math.PI; (top ? ny.head : ny.jaw).add(t); }
  W.add(ny.head); nm.ny = ny; nm.path = []; for (let i = 0; i < 400; i++) nm.path.push(new THREE.Vector3(0, -40, -120));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 40), new THREE.MeshBasicMaterial({ color: NYC.glowColor, transparent: true, opacity: 0.8 })); ring.visible = false; W.add(ring); nm.roarRing = ring;
  const js = new THREE.Group(); const jb = new THREE.Mesh(new THREE.CapsuleGeometry(0.6, 1.4, 4, 8), L('#2a4a7a')); js.add(jb); const jh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), L('#c8ccd4')); jh.position.y = 1.4; js.add(jh); js.visible = false; W.add(js); nm.jackSwim = js;
}
function nmMoveNymus(headPos, dt) { // the body follows the path the head swam
  const ny = nm.ny, P = nm.path; P.unshift(headPos.clone()); P.length = 400; ny.head.position.copy(headPos); if (P[3]) ny.head.lookAt(headPos.clone().add(headPos.clone().sub(P[3]).normalize()));
  ny.segs.forEach((s, i) => { const p = P[Math.min(P.length - 1, 4 + i * 4)]; s.position.copy(p); const q = P[Math.min(P.length - 1, 4 + i * 4 + 2)]; if (q && q.distanceToSquared(p) > 0.001) s.lookAt(q); });
}
function startNymus() {
  nm.stage = 1; rgBuild(); nmBuildSea(); jack.vel.set(0, 0, 0); jack.inSpace = false; jack.group.visible = false;
  nm.fogSave = [scene.fog.near, scene.fog.far]; scene.fog.near = 20; scene.fog.far = 330;
  cine = { kind: 'nmsea', t: 0, step: -1 }; setCine(true, 'Jack takes the sub to explore the OCEAN of the ring...');
}
function nmShipStart() {
  nm.stage = 2; if (nm.world) { scene.remove(nm.world); nm.world = null; } if (nm.fogSave) { scene.fog.near = nm.fogSave[0]; scene.fog.far = nm.fogSave[1]; }
  jack.group.visible = true; jack.pos.set(RGP.x + 12, ringHeight(RGP.x + 12, RGP.z + 12) + 1, RGP.z + 12); jack.vel.set(0, 0, 0);
  if (nm.ship) scene.remove(nm.ship.g); nm.ship = makeManila(); nm.ship.g.position.set(RW.x + 700, 700, RW.z - 300); nm.manilaHp = 100;
  cine = { kind: 'nmship', t: 0, step: -1 }; setCine(true, 'Jack swims back to the shore...');
}
function nmRingLaser(to) { // the ring's own lasers, from high up on the ring
  const a = rand(-1.3, 1.3), from = new THREE.Vector3(RW.x + Math.sin(a) * (RW.RR - 5), RW.RR - Math.cos(a) * (RW.RR - 5), RW.z + rand(-300, 300)); const b = tpBeam(from, to, '#5affd0', 1.2); b.material = new THREE.MeshBasicMaterial({ color: '#5affd0', fog: false }); nm.beams.push({ m: b, t: 0.35 });
}
function nmBeam(from, to, color, w = 0.6) { const b = tpBeam(from, to, color, w); b.material = new THREE.MeshBasicMaterial({ color, fog: false }); nm.beams.push({ m: b, t: 0.3 }); return b; }
function nmManilaPos(time) { const a = time * 0.12; return new THREE.Vector3(RW.x + Math.sin(a) * 70, 95 + Math.sin(time * 0.7) * 4, RW.z + 40 + Math.cos(a) * 70); }
function hitNM(b) {
  if (nm.stage !== 3 && nm.stage !== 4) return false; const p = b.mesh.position;
  if (nm.stage === 3 && nm.ship) for (const gn of nm.ship.guns) { if (gn.dead) continue; const w = gn.t.getWorldPosition(new THREE.Vector3()); if (p.distanceTo(w) < 6) { boom(p.clone(), 2); gn.hp--; if (gn.hp <= 0) { gn.dead = true; gn.dome.material = new THREE.MeshLambertMaterial({ color: '#222' }); boom(w, 10); roarShake = 1; const left = nm.ship.guns.filter(q => !q.dead).length; toast(left ? `🔫 A Manila gun is DOWN. ${left} left.` : '🔫 ALL the Manila guns are down!', 3); } return true; } }
  if (nm.stage === 3 && nm.ship && p.distanceTo(nm.ship.g.position) < 40) { boom(p.clone(), 2); return true; }
  if (nm.stage === 4 && nm.evil && !nm.evil.dead && p.distanceTo(nm.evil.g.position) < 40) { boom(p.clone(), 3); nm.evil.hp--; return true; }
  return false;
}
function updateNymus(dt, time) {
  if (rg.stage === 4 && rg.mech && nm.stage === 0 && nm.waitT < 0) nm.waitT = NYC.arrivesAfter;
  if (nm.waitT > 0 && nm.stage === 0 && !cine) { nm.waitT -= dt; if (nm.waitT <= 0) startNymus(); }
  for (let i = nm.beams.length - 1; i >= 0; i--) { const b = nm.beams[i]; b.t -= dt; if (b.t <= 0) { scene.remove(b.m); nm.beams.splice(i, 1); } }
  if (nm.ship && (nm.stage === 3 || nm.stage === 4) && !cine) {
    const S = nm.ship; S.g.position.lerp(nmManilaPos(time), Math.min(1, dt * 0.8)); S.g.rotation.y = time * 0.12 + Math.PI / 2; S.g.rotation.z = Math.sin(time) * 0.05; S.smoke.forEach((s, i) => { s.position.y = 5 + ((time * 4 + i * 3) % 14); s.material.opacity = 0.6 * (1 - ((time * 4 + i * 3) % 14) / 14); });
    if (nm.stage === 3) { nm.shotT -= dt; if (nm.shotT <= 0) { const live = S.guns.filter(q => !q.dead); if (live.length) { nm.shotT = rand(1.8, 3); const gn = live[Math.floor(Math.random() * live.length)], from = gn.t.getWorldPosition(new THREE.Vector3()), miss = rand(0, 7), a = rand(0, 6.3), to = new THREE.Vector3(jack.pos.x + Math.cos(a) * miss, jack.pos.y + 1, jack.pos.z + Math.sin(a) * miss); nmBeam(from, to, '#ff3a3a'); boom(to, 2); if (miss < 3.5 && inRingAt(jack.pos.x, jack.pos.z)) hurtJack(NYC.gunDamage, true); } }
      if (S.guns.every(q => q.dead)) { cine = { kind: 'nmevil', t: 0, step: -1 }; setCine(true, '📻 COOPER: "My guns are down... I can launch my escape pod now!"'); } }
    if (nm.stage === 4 && nm.evil) { const E = nm.evil, a = time * 0.2; E.g.position.lerp(new THREE.Vector3(S.g.position.x + Math.sin(a) * 120, 150, S.g.position.z + Math.cos(a) * 120), Math.min(1, dt * 0.6)); E.g.lookAt(S.g.position);
      nm.evilShotT -= dt; if (nm.evilShotT <= 0) { nm.evilShotT = 1.3; nmBeam(E.g.position, S.g.position.clone().add(new THREE.Vector3(rand(-10, 10), rand(-3, 3), rand(-20, 20))), '#ff6a2a', 0.9); nm.manilaHp = Math.max(5, nm.manilaHp - 1.5); }
      nm.ringT -= dt; if (nm.ringT <= 0) { nm.ringT = 2.5; nmRingLaser(E.g.position.clone()); E.hp -= NYC.ringLaserDamage; boom(E.g.position.clone(), 6); }
      if (E.hp <= 0) { cine = { kind: 'nmwin', t: 0, step: -1 }; setCine(true, '💥 The EVIL SHIP is going down!'); } }
  }
  if (!nm.meter) { const d = document.createElement('div'); Object.assign(d.style, { position: 'fixed', top: '64px', left: '50%', transform: 'translateX(-50%)', padding: '4px 12px', background: 'rgba(0,0,0,0.6)', color: '#fff', font: 'bold 15px sans-serif', borderRadius: '8px', display: 'none', zIndex: 20, textAlign: 'center' }); document.body.appendChild(d); nm.meter = d; }
  const bar = (k, c) => `<span style="display:inline-block;width:140px;height:12px;background:#0007;border-radius:6px;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${Math.max(0, k) * 100}%;background:${c}"></span></span>`;
  const showM = (nm.stage === 3 || nm.stage === 4) && !cine; nm.meter.style.display = showM ? 'block' : 'none';
  if (showM) nm.meter.innerHTML = nm.stage === 3 ? `🔫 SS MANILA guns left: ${nm.ship.guns.filter(q => !q.dead).length} (shoot the RED domes)` : `👿 EVIL SHIP ${bar(nm.evil.hp / NYC.evilHits, '#ff5a3a')} &nbsp; 🚀 SS MANILA ${bar(nm.manilaHp / 100, '#5ac8ff')}`;
  if (!cine) return;
  const T = (cine.t !== undefined && cine.kind.startsWith('nm')) ? (cine.t += dt) : 0, say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; };
  if (cine.kind === 'nmsea') { const V = nm.V, S = nm.sub, ny = nm.ny; jack.vel.set(0, 0, 0);
    for (const b of nm.bubbles) { b.position.y += b.userData.vy * dt; if (b.position.y > 60) b.position.y = 2; }
    if (T < 11) { S.position.z = 120 - T * 9; S.userData.prop.rotation.z += dt * 12; nm.cam.copy(S.position).add(V).add(new THREE.Vector3(14, 6, 22)); nm.look.copy(S.position).add(V).add(new THREE.Vector3(0, -6, -30)); nmMoveNymus(new THREE.Vector3(0, -40, -120), dt); }
    say(4, 'Down on the sea floor... a BREACH. A huge crack, glowing PURPLE.');
    if (T >= 7 && T < 11 && Math.random() < dt * 14) geigerClick();
    say(7.5, '☢️ Radiation! The Geiger counter goes CRAZY.');
    if (T >= 11 && T < 19) { const k = Math.min(1, (T - 11) / 5), hp = new THREE.Vector3(Math.sin(T * 0.9) * 30 * (1 - k * 0.5), -40 + k * 75, -120 + k * 95); nmMoveNymus(hp, dt); nm.cam.copy(S.position).add(V).add(new THREE.Vector3(-30, 10, 40)); nm.look.copy(ny.head.position).add(V); if (Math.random() < dt * 20) geigerClick(); }
    if (say(11, 'Something is coming OUT of the breach...')) roarShake = 1.5;
    if (say(15, 'A LEVIATHAN. Long, strong, and PURPLE. Its name is NYMUS.')) playRoar(1);
    if (say(18, 'Nymus ROARS... and its roar STOPS everything from moving.')) { nm.roarRing.visible = true; nm.roarRing.position.copy(ny.head.position); nm.roarRing.lookAt(S.position); playRoar(1.2); roarShake = 2.5; }
    if (nm.roarRing.visible) { const k = (T - 18) * 30; nm.roarRing.scale.setScalar(5 + k); nm.roarRing.material.opacity = Math.max(0, 0.8 - (T - 18) * 0.3); if (T > 21) nm.roarRing.visible = false; }
    if (T >= 18 && T < 26) { ny.jaw.rotation.x = Math.min(0.8, (T - 18) * 0.6); }
    if (say(21, 'Jack can barely move... he squeezes out of the hatch just in time!')) { nm.jackSwim.visible = true; nm.jackSwim.position.copy(S.position).add(new THREE.Vector3(0, 3, 0)); }
    if (T >= 21 && nm.jackSwim.visible) { nm.jackSwim.position.y += dt * 7; nm.jackSwim.position.x += dt * 3; }
    if (T >= 22 && T < 25) { const k = (T - 22) / 3, from = nm.path[0].clone(), hp = from.lerp(S.position.clone().add(new THREE.Vector3(0, 0, -8)), Math.min(1, k * 1.5)); nmMoveNymus(hp, dt); nm.cam.copy(S.position).add(V).add(new THREE.Vector3(-40, 14, 30)); nm.look.copy(S.position).add(V); }
    if (say(24, 'NYMUS ATE THE SUB!')) { S.visible = false; roarShake = 2; ny.jaw.rotation.x = 0; }
    if (T >= 25 && T < 30) { nmMoveNymus(nm.path[0].clone().add(new THREE.Vector3(0, -dt * 25, -dt * 15)), dt); nm.cam.copy(nm.jackSwim.position).add(V).add(new THREE.Vector3(6, 4, 10)); nm.look.copy(nm.jackSwim.position).add(V); }
    say(25.5, 'Nymus swims back down into the breach. Jack swims UP, as fast as he can...');
    if (T > 30) nmShipStart();
    return; }
  if (cine.kind === 'nmship') { const Sg = nm.ship.g, gy = ringHeight(RW.x, RW.z); jack.vel.set(0, 0, 0);
    if (T < 10) { const k = T / 10; Sg.position.set(RW.x + 700 - k * 800, 700 - k * 560, RW.z - 300 + k * 330); Sg.rotation.set(0.25 * k, -Math.PI / 2 - 0.4, Math.sin(T * 3) * 0.1); nm.cam.set(RGP.x + 16, jack.pos.y + 5, RGP.z + 2); nm.look.copy(Sg.position); if (T > 3 && Math.random() < dt * 3) { nmRingLaser(Sg.position.clone()); boom(Sg.position.clone().add(new THREE.Vector3(rand(-15, 15), 0, rand(-20, 20))), 8); } }
    say(2, 'Then... a SHIP comes down from SPACE.');
    say(4.5, 'It is zooming right THROUGH THE RING. That is BAD.');
    say(7, 'The RING&#39;S LASERS fire at it! It is CRASHING...'.replace(/&#39;/g, '’'));
    if (say(10, 'Wait. Is that... the SS MANILA? From KBS!')) { Sg.position.copy(nmManilaPos(time)); }
    if (T >= 10) { Sg.position.lerp(nmManilaPos(time), Math.min(1, dt)); Sg.rotation.set(0, time * 0.12 + Math.PI / 2, 0.08); nm.cam.set(Sg.position.x - 60, Sg.position.y - 30, Sg.position.z + 80); nm.look.copy(Sg.position); }
    say(13, 'COOPER is on that ship. We need to SAVE him!');
    say(16.5, '📻 COOPER: "Jack?! My ship is out of control... the guns are firing at EVERYTHING! Shoot them, then I can launch my escape pod!"');
    if (T > 22) { cine = null; setCine(false); nm.stage = 3; nm.shotT = 2; toast('🔫 Shoot the 4 RED GUNS on the SS MANILA so Cooper can launch his escape pod. Watch out, they fire back!', 9); }
    return; }
  if (cine.kind === 'nmevil') { const Sg = nm.ship.g; jack.vel.set(0, 0, 0);
    if (say(3.5, 'But ANOTHER ship comes through the ring... one of the EVIL ships!')) { nm.evil = makeVentureStar(); if (!nm.evil.g.parent) scene.add(nm.evil.g); if (nm.evil.shield) nm.evil.shield.visible = false; nm.evil.hp = NYC.evilHits; nm.evil.g.scale.multiplyScalar(1.4); nm.evil.g.position.set(RW.x - 600, 600, RW.z + 300); }
    if (nm.evil && T < 12) { nm.evil.g.position.lerp(new THREE.Vector3(Sg.position.x - 120, 150, Sg.position.z), Math.min(1, dt * 0.7)); nm.evil.g.lookAt(Sg.position); nm.cam.set(RGP.x + 16, jack.pos.y + 5, RGP.z + 2); nm.look.copy(nm.evil.g.position); }
    if (T >= 7 && T < 12 && Math.random() < dt * 3) nmBeam(nm.evil.g.position, Sg.position, '#ff6a2a', 0.9);
    say(7, 'It is shooting its lasers at the SS MANILA!');
    say(10, 'FIRE ALL LASERS at the evil ship! The ring&#39;s lasers will help!'.replace(/&#39;/g, '’'));
    if (T > 13) { cine = null; setCine(false); nm.stage = 4; nm.evilShotT = 1; nm.ringT = 2; toast('👿 Shoot the EVIL SHIP before it destroys the SS Manila! The ring’s green lasers are helping.', 8); }
    return; }
  if (cine.kind === 'nmwin') { const E = nm.evil, Sg = nm.ship.g, gy = ringHeight(RW.x, RW.z); jack.vel.set(0, 0, 0);
    if (T < 6) { E.g.position.y -= dt * (8 + T * 10); E.g.rotation.z += dt * 0.5; if (Math.random() < dt * 8) boom(E.g.position.clone().add(new THREE.Vector3(rand(-20, 20), rand(-5, 5), rand(-20, 20))), 12); nm.cam.set(RGP.x + 16, jack.pos.y + 6, RGP.z + 2); nm.look.copy(E.g.position); }
    if (T >= 6 && E.g.visible) { E.g.visible = false; flash(300); roarShake = 3; for (let i = 0; i < 8; i++) boom(E.g.position.clone().add(new THREE.Vector3(rand(-30, 30), rand(0, 20), rand(-30, 30))), 20); }
    say(6, 'The evil ship is DOWN!');
    if (say(8.5, 'Cooper launches his ESCAPE POD!')) { nm.pod = jmMakePod('C'); nm.pod.scale.setScalar(2); nm.pod.position.copy(Sg.position).add(new THREE.Vector3(0, -12, 0)); }
    if (nm.pod && T >= 8.5 && T < 15) { const tgt = new THREE.Vector3(jack.pos.x + 20, ringHeight(jack.pos.x + 20, jack.pos.z - 12) + 7, jack.pos.z - 12); nm.pod.position.lerp(tgt, Math.min(1, dt * 0.9)); nm.pod.userData.flame.scale.y = 1.5 + Math.random(); nm.cam.set(RGP.x + 16, jack.pos.y + 5, RGP.z + 2); nm.look.copy(nm.pod.position); Sg.position.y -= dt * 6; }
    if (say(15, 'The pod lands. The hatch opens...')) { nm.pod.userData.flame.visible = false; for (let i = 0; i < 5; i++) boom(nm.pod.position.clone().add(new THREE.Vector3(rand(-4, 4), -6, rand(-4, 4))), 4); }
    say(18, '📻 COOPER: "Jack! You saved me. Again."');
    // Patrick: "And then a star laser kills everyone on the ship."
    if (say(21.5, 'Then a giant beam comes down from SPACE... a STAR LASER.')) { const top = Sg.position.clone().add(new THREE.Vector3(-150, 900, 80)); nm.star = tpBeam(top, Sg.position.clone(), '#fff6c0', 7); nm.star.material = new THREE.MeshBasicMaterial({ color: '#fff6c0', fog: false }); flash(250); roarShake = 3; playRoar(0.8); }
    if (T >= 21.5 && T < 26) { nm.cam.set(RGP.x + 16, jack.pos.y + 8, RGP.z + 2); nm.look.copy(Sg.position); if (nm.star) nm.star.scale.set(1 + Math.random() * 0.3, 1, 1 + Math.random() * 0.3); if (Math.random() < dt * 10) boom(Sg.position.clone().add(new THREE.Vector3(rand(-30, 30), rand(-8, 8), rand(-40, 40))), 16); }
    if (T >= 24 && Sg.visible) { Sg.visible = false; flash(500); roarShake = 3; for (let i = 0; i < 10; i++) boom(Sg.position.clone().add(new THREE.Vector3(rand(-40, 40), rand(-10, 10), rand(-40, 40))), 22); }
    if (say(26, 'It hits the SS MANILA. Nobody else on the ship made it out.')) { if (nm.star) { scene.remove(nm.star); nm.star = null; } }
    say(30, 'Cooper is the ONLY survivor. Who fired the star laser?');
    say(34, 'TO BE CONTINUED...');
    if (T > 37) { cine = null; setCine(false); nm.stage = 5; jack.samples += 60; toast('🚀 Cooper is SAVED... but a STAR LASER destroyed the SS Manila. Who fired it? +60 samples. TO BE CONTINUED.', 10); }
    return; }
}

// ---------------------------------------------------------------- SHOOTING STAR OPS (Patrick, Dec 17)
const ss = { stage: 0, waitT: -1, ops: [], ours: null, caps: [], foes: [], cannon: null, haveCannon: false, beams: [], debris: [], cam: new THREE.Vector3(), look: new THREE.Vector3(), spin: 0 };
function makeSSO(color, glow) { // a SHOOTING STAR OP: a giant five-pointed star of metal with a glowing core cannon
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color, emissive: '#101014', flatShading: true, fog: false }), gm = new THREE.MeshBasicMaterial({ color: glow, fog: false });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(26, 1), m); g.add(core); const eye = new THREE.Mesh(new THREE.SphereGeometry(12, 16, 12), gm); eye.position.z = 20; g.add(eye);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, sp = new THREE.Mesh(new THREE.ConeGeometry(11, 70, 4), m); sp.position.set(Math.sin(a) * 50, Math.cos(a) * 50, 0); sp.rotation.z = -a; g.add(sp); const tip = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), gm); tip.position.set(Math.sin(a) * 86, Math.cos(a) * 86, 0); g.add(tip); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(36, 3, 6, 40), m); g.add(band);
  const shield = new THREE.Mesh(new THREE.SphereGeometry(105, 24, 16), new THREE.MeshBasicMaterial({ color: '#ff8aff', wireframe: true, transparent: true, opacity: 0.3, fog: false })); shield.visible = false; g.add(shield);
  scene.add(g); return { g, eye, shield };
}
function ssBeam(a, b, color, w, life = 0.35) { const m = tpBeam(a, b, color, w); m.material = new THREE.MeshBasicMaterial({ color, fog: false }); ss.beams.push({ m, t: life }); return m; }
function makeSeeingStalker() { const s = makeStalker(); for (const sx of [-0.4, 0.4]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); e.position.set(sx, 0.55, 1.9); s.head.add(e); } s.skin.color.set('#7a6a6a'); s.hp = 3; s.state = 'wander'; return s; }
function ssTown() { return br.home || (br.home = new THREE.Vector3(220, heightAt(220, -260), -260)); }
function startShootingStar() {
  ss.stage = 1; rgBuild(); ss.ops.forEach(o => scene.remove(o.g)); ss.ops = []; ss.debris.forEach(d => scene.remove(d)); ss.debris = [];
  jack.inSpace = false; jack.pos.set(RGP.x + 8, ringHeight(RGP.x + 8, RGP.z + 8) + 1, RGP.z + 8); jack.vel.set(0, 0, 0);
  const o = makeSSO(SSC.enemyColor, SSC.enemyGlow); o.g.position.set(RW.x, RW.RR, RW.z + 850); o.g.lookAt(RW.x, RW.RR * 0.3, RW.z); ss.ops.push(o);
  for (let i = 0; i < 3; i++) { const q = makeSSO(SSC.enemyColor, SSC.enemyGlow); q.g.position.set(RW.x + (i - 1) * 260, RW.RR + 120 - Math.abs(i - 1) * 80, RW.z + 820 - Math.abs(i - 1) * 60); q.g.lookAt(RW.x, 0, RW.z); q.g.scale.setScalar(0.01); q.g.visible = false; ss.ops.push(q); }
  cine = { kind: 'sso1', t: 0, step: -1 }; setCine(true, '📻 "The ring is too DEADLY, crew. We have to leave. NOW."');
}
function ssStage2() {
  ss.stage = 2; ss.ops.forEach(o => { o.g.visible = false; }); ss.debris.forEach(d => scene.remove(d)); ss.debris = []; rgBay(); const H = ssTown();
  jack.pos.set(H.x - 30, heightAt(H.x - 30, H.z + 40) + 1, H.z + 40); jack.vel.set(0, 0, 0); jack.group.visible = true;
  if (!ss.cannon) { const g = new THREE.Group(), B = rg.bay, m = new THREE.MeshLambertMaterial({ color: '#8a96a6', flatShading: true }); g.position.set(B.x + 13, B.y, B.z - 4); scene.add(g);
    const st = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 4), m); st.position.y = 1.5; g.add(st); const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 9, 12), m); tube.rotation.x = Math.PI / 2; tube.position.y = 4.5; g.add(tube);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.35, 6, 16), new THREE.MeshBasicMaterial({ color: SSC.cannonColor })); c.position.set(0, 4.5, -2.5 + k * 2.5); g.add(c); } ss.cannon = g; }
  ss.cannon.visible = !ss.haveCannon;
  ss.caps.forEach(c => scene.remove(c.g)); ss.caps = []; ss.foes.forEach(f => scene.remove(f.g)); ss.foes = [];
  for (let i = 0; i < SSC.capsules; i++) { const a = i / SSC.capsules * 6.28 + 0.5, x = H.x + Math.cos(a) * 85, z = H.z + Math.sin(a) * 85, g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: '#4a3a4a', flatShading: true });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 12, 8), m); g.add(body); const nose = new THREE.Mesh(new THREE.ConeGeometry(4, 6, 8), m); nose.position.y = 9; g.add(nose); const fire = new THREE.Mesh(new THREE.ConeGeometry(4, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: 0.8 })); fire.rotation.x = Math.PI; fire.position.y = -12; g.add(fire);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 0.3), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); eye.position.set(0, 3, 4.7); g.add(eye);
    g.position.set(x, heightAt(x, z) + 400 + i * 120, z); scene.add(g); ss.caps.push({ g, fire, x, z, landed: false }); }
  toast('🛸 CAPSULES are falling on NEW EARTH, full of STALKERS that CAN SEE! Protect the survivors, and get the ENERGY CANNON from MECH BAY 6 (cyan dot).', 10);
}
function nearSSCannon() { return ss.stage === 2 && !ss.haveCannon && ss.cannon && !cine && Math.hypot(jack.pos.x - ss.cannon.position.x, jack.pos.z - ss.cannon.position.z) < 9; }
function takeSSCannon() { ss.haveCannon = true; ss.cannon.visible = false; flash(200); toast(ss.foes.some(f => !f.dead) || ss.caps.some(c => !c.landed) ? '⚡ Got the ENERGY CANNON! Now stop the Stalkers at New Earth.' : '⚡ Got the ENERGY CANNON!', 5); }
function hitSS(b) {
  if (ss.stage !== 2) return false; const p = b.mesh.position;
  for (const s of ss.foes) { if (s.dead) continue; if (Math.hypot(p.x - s.pos.x, p.z - s.pos.z) < 2.6 && Math.abs(p.y - s.pos.y - 3.3) < 2.8) { boom(p.clone(), 1.6); s.hp--; s.state = 'hunt'; if (s.hp <= 0) { s.dead = true; s.deadT = 0; jack.samples += 2; const left = ss.foes.filter(q => !q.dead).length + ss.caps.filter(c => !c.landed).length * SSC.perCapsule; toast(left ? `👁️ A SEEING STALKER is down. ${left} left.` : '👁️ All the Stalkers are DOWN! New Earth is safe.', 3); } return true; } }
  return false;
}
function updateShootingStar(dt, time) {
  if (nm.stage === 5 && ss.stage === 0 && ss.waitT < 0) ss.waitT = SSC.arrivesAfter;
  if (ss.waitT > 0 && ss.stage === 0 && !cine) { ss.waitT -= dt; if (ss.waitT <= 0) startShootingStar(); }
  for (let i = ss.beams.length - 1; i >= 0; i--) { const b = ss.beams[i]; b.t -= dt; if (b.t <= 0) { scene.remove(b.m); ss.beams.splice(i, 1); } }
  if (ss.stage >= 1 && rg.band) rg.band.rotation.z += dt * ss.spin;
  if (ss.stage === 2 && !cine) {
    for (const c of ss.caps) { if (c.landed) continue; const gy = heightAt(c.x, c.z); c.g.position.y -= dt * 90; c.fire.scale.y = 1 + Math.random(); if (c.g.position.y <= gy + 6) { c.landed = true; c.g.position.y = gy + 6; c.fire.visible = false; roarShake = Math.max(roarShake, 1.2); for (let k = 0; k < 4; k++) boom(new THREE.Vector3(c.x + rand(-6, 6), gy + 1, c.z + rand(-6, 6)), 6);
      for (let k = 0; k < SSC.perCapsule; k++) { const s = makeSeeingStalker(), x = c.x + rand(-8, 8), z = c.z + rand(-8, 8); s.pos.set(x, heightAt(x, z), z); ss.foes.push(s); } } }
    const J = jack.pos, H = ssTown();
    for (const s of ss.foes) {
      if (s.dead) { s.deadT += dt; s.g.scale.setScalar(Math.max(0.01, 1 - s.deadT)); if (s.deadT > 1) s.g.visible = false; continue; }
      const d = Math.hypot(J.x - s.pos.x, J.z - s.pos.z), sees = !jack.dead && !jack.inSpace && d < SSC.sightRange; if (sees) s.state = 'hunt'; else if (d > SSC.sightRange * 1.5) s.state = 'wander';
      const goal = s.state === 'hunt' ? J : H, speed = s.state === 'hunt' ? SSC.stalkerSpeed : 5, dg = Math.hypot(goal.x - s.pos.x, goal.z - s.pos.z);
      if (dg > 3) { const want = Math.atan2(goal.x - s.pos.x, goal.z - s.pos.z); let dy = want - s.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; s.yaw += dy * Math.min(1, dt * 5); s.pos.x += Math.sin(s.yaw) * speed * dt; s.pos.z += Math.cos(s.yaw) * speed * dt; s.walkT += dt * speed * 0.7; }
      s.pos.y = heightAt(s.pos.x, s.pos.z); s.g.rotation.y = s.yaw; s.legs.forEach((l, k) => { l.rotation.x = Math.sin(s.walkT + (k % 2 ? Math.PI : 0) + (k > 1 ? Math.PI / 2 : 0)) * 0.5; });
      s.open += ((s.state === 'hunt' ? 1 : 0) - s.open) * Math.min(1, dt * 6); s.jaw.rotation.x = s.open * 0.75;
      s.cool -= dt; if (s.state === 'hunt' && d < 3.4 && s.cool <= 0 && !jack.dead) { s.cool = 1.5; hurtJack(SSC.stalkerBite); const k = new THREE.Vector3(J.x - s.pos.x, 0, J.z - s.pos.z).normalize(); jack.pos.addScaledVector(k, 3); toast('👁️ These Stalkers can SEE you! Sneaking will not help. Shoot them!', 2.5); }
    }
    if (ss.haveCannon && ss.caps.every(c => c.landed) && ss.foes.every(f => f.dead)) { cine = { kind: 'sso2', t: 0, step: -1 }; setCine(true, 'New Earth is safe, and the ENERGY CANNON is loaded onto OUR Shooting Star Op...'); }
  }
  if (!cine || !cine.kind.startsWith('sso')) return;
  const T = (cine.t += dt), say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; };
  jack.vel.set(0, 0, 0);
  if (cine.kind === 'sso1') { const P = rg.pod, O = ss.ops[0], gy = ringHeight(RGP.x, RGP.z), CC = new THREE.Vector3(RGCC.x, ringHeight(RGCC.x, RGCC.z) + 40, RGCC.z);
    ss.ops.forEach((o, i) => { o.g.rotateZ(dt * 0.1 * (i % 2 ? 1 : -1)); o.eye.scale.setScalar(1 + Math.sin(T * 4 + i) * 0.1); });
    if (T < 4) { P.userData.flame.visible = true; P.userData.flame.scale.y = 1.5 + Math.random(); if (T > 1.5) { jack.group.visible = false; P.position.y = gy + 7 + (T - 1.5) * 12; } ss.cam.set(RGP.x + 16, gy + 6, RGP.z + 2); ss.look.copy(P.position); }
    if (T >= 4) { P.position.y = Math.min(gy + 120, P.position.y + dt * 10); P.userData.flame.scale.y = 1.5 + Math.random(); }
    say(4, 'Something is in ORBIT. Something BIG. Something STRONG.');
    if (T >= 4 && T < 21) { const k = Math.min(1, (T - 4) / 8); ss.cam.set(RW.x + 20, gy + 40 + k * 60, RW.z + 100 + k * 250); ss.look.copy(O.g.position); }
    say(8, 'Wait... is that a SHOOTING STAR OP?');
    say(11, 'THAT is the thing that fired the star laser at the SS Manila.');
    if (say(14, 'And it will fire at US if we get too close.')) { ssBeam(O.g.position, P.position.clone().add(new THREE.Vector3(60, 30, 0)), SSC.enemyGlow, 3, 0.8); flash(120); }
    say(17, '"What if we bring a DISTRACTION? But there is a 0.0000001% chance it will work..."');
    if (say(21, 'Wait, what is that? Something is appearing... out of NOWHERE.')) ss.ops.forEach((o, i) => { if (i) o.g.visible = true; });
    if (T >= 21) ss.ops.forEach((o, i) => { if (i) o.g.scale.setScalar(Math.min(1, (T - 21) / 3) + 0.01); });
    if (T >= 21 && T < 31) { ss.cam.set(RW.x - 40, gy + 30, RW.z - 60); ss.look.set(RW.x, RW.RR, RW.z + 800); }
    say(25, 'They fire SHOOTING STAR LASERS at the ring!');
    if (T >= 25 && T < 31 && Math.random() < dt * 6) { const o = ss.ops[Math.floor(Math.random() * ss.ops.length)]; ssBeam(o.g.position, CC.clone().add(new THREE.Vector3(rand(-8, 8), rand(-20, 10), rand(-8, 8))), SSC.enemyGlow, 2.5); boom(CC.clone(), 14); }
    say(28, 'ALL of their energy is focused on the ring&#39;s CONTROL CENTER.'.replace(/&#39;/g, '’'));
    if (T >= 30 && rg.cc && rg.cc.visible) { rg.cc.visible = false; flash(300); roarShake = 3; for (let i = 0; i < 8; i++) boom(CC.clone().add(new THREE.Vector3(rand(-20, 20), rand(-30, 20), rand(-20, 20))), 20); }
    if (say(31, 'The ring goes OUT OF CONTROL. It spins too FAST...')) { }
    if (T >= 31) ss.spin = Math.min(0.6, ss.spin + dt * 0.08);
    if (T >= 31 && T < 40) { ss.cam.set(RW.x + 70, gy + 50, RW.z + 160); ss.look.set(RW.x - 40, gy + 90, RW.z - 60); roarShake = Math.max(roarShake, 0.8); }
    if (say(34, 'It is FLINGING everything off!')) { const m = new THREE.MeshLambertMaterial({ color: '#8a8a86', flatShading: true }); for (let i = 0; i < 50; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(rand(3, 12), rand(3, 14), rand(3, 12)), m), x = RW.x + rand(-250, 250), z = RW.z + rand(-250, 250); d.position.set(x, ringHeight(x, z) + 4, z); d.userData.v = new THREE.Vector3(rand(-20, 20), rand(40, 90), (z > RW.z ? 1 : -1) * rand(30, 80)); scene.add(d); ss.debris.push(d); } for (const s of rg.stalkers) s.g.userData.v = new THREE.Vector3(rand(-10, 10), rand(30, 70), rand(-60, 60)); }
    if (T >= 34) { for (const d of ss.debris) { d.position.addScaledVector(d.userData.v, dt); d.rotation.x += dt * 2; d.rotation.y += dt; } for (const s of rg.stalkers) if (s.g.userData.v) s.g.position.addScaledVector(s.g.userData.v, dt); if (rg.nast) rg.nast.g.position.y += dt * 25; }
    say(37.5, '"That is SICK."');
    say(40, 'And there are MORE of them... heading for NEW EARTH, where ALL the survivors are.');
    if (T >= 40 && T < 48) { ss.ops.forEach((o, i) => { o.g.position.z += dt * (40 + i * 10); o.g.position.y += dt * 15; }); ss.cam.set(RW.x, RW.RR, RW.z + 300); ss.look.copy(ss.ops[0].g.position); }
    say(44, 'They send CAPSULES... filled with STALKERS that CAN SEE.');
    say(48, 'We have our OWN Shooting Star Op! But theirs has a SHIELD.');
    if (T >= 48 && cine.step >= 48) ss.ops[0].shield.visible = true;
    say(51.5, 'Only an ENERGY CANNON burst can power down the shield.');
    say(55, 'We have to head back to EARTH to get one.');
    say(58, '"What a waste of time."');
    if (T > 61.5) { cine = null; setCine(false); ssStage2(); }
    return; }
  if (cine.kind === 'sso2') { const H = ssTown(), A = ss.ours, E = ss.ops[0];
    if (!A) { ss.ours = makeSSO(SSC.ourColor, '#5af0ff'); ss.ours.g.position.set(H.x - 380, 650, H.z - 100); E.g.position.set(H.x + 380, 700, H.z - 300); E.g.visible = true; E.g.scale.setScalar(1); E.shield.visible = true; ss.ours.g.lookAt(E.g.position); E.g.lookAt(ss.ours.g.position); }
    const O = ss.ours; ss.cam.set(H.x, heightAt(H.x, H.z) + 60, H.z + 260); ss.look.set(H.x, 560, H.z - 200); O.g.rotateZ(dt * 0.1); E.g.rotateZ(-dt * 0.1);
    say(3, 'OUR Shooting Star Op takes aim at theirs...');
    if (say(6, 'ENERGY CANNON... FIRE!')) { ssBeam(O.g.position, E.g.position, SSC.cannonColor, 9, 2.5); flash(150); roarShake = 1.5; }
    if (T >= 6 && T < 9) E.shield.material.opacity = 0.3 + Math.random() * 0.5;
    if (say(9, 'The SHIELD is DOWN!')) { E.shield.visible = false; }
    if (say(12, 'Now... SHOOTING STAR LASER!')) { ssBeam(O.g.position, E.g.position, '#ffe88a', 7, 3); flash(200); roarShake = 2; }
    if (T >= 12 && T < 15 && Math.random() < dt * 10) boom(E.g.position.clone().add(new THREE.Vector3(rand(-60, 60), rand(-60, 60), rand(-30, 30))), 25);
    if (T >= 15 && E.g.visible) { E.g.visible = false; flash(400); roarShake = 3; for (let i = 0; i < 12; i++) boom(E.g.position.clone().add(new THREE.Vector3(rand(-80, 80), rand(-80, 80), rand(-40, 40))), 30); }
    say(15, 'One enemy Shooting Star Op is GONE! New Earth is safe... for now.');
    say(19.5, 'But there are MORE of them out there...');
    if (say(23, 'Then Jack sees a NEW STAR in the sky. They call it DEB DEB.')) { const st = new THREE.Mesh(new THREE.SphereGeometry(34, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff0b0', fog: false })); st.position.set(H.x + 150, 900, H.z - 500); scene.add(st); const gl = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd86a', transparent: true, opacity: 0.3, fog: false })); st.add(gl); ss.debdeb = st; flash(150); }
    if (ss.debdeb && T >= 23) { ss.look.lerp(ss.debdeb.position, Math.min(1, (T - 23) / 2)); ss.debdeb.scale.setScalar(1 + Math.sin(T * 3) * 0.08); }
    say(28, 'TO BE CONTINUED...');
    if (T > 31) { cine = null; setCine(false); ss.stage = 4; jack.samples += 60; toast('⭐ OUR Shooting Star Op knocked out the shield and destroyed one of theirs! New Earth is safe for now. +60 samples. TO BE CONTINUED.', 10); }
    return; }
}

// ---------------------------------------------------------------- THE INFINITE + ARMOR 118 (Patrick, Dec 17)
const inf = { stage: 0, waitT: -1, suit: false, ship: null, room: null, twin: null, plate: null, ny: null, path: [], hp: 0, roarT: 6, frozenT: 0, hold: null, cool: 0, saved: null, cam: new THREE.Vector3(), look: new THREE.Vector3(), a: Math.atan2(-260, 220) };
function infShip() { // THE INFINITE: a huge long gray-white ship
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: INFC.shipColor, flatShading: true }), d = new THREE.MeshLambertMaterial({ color: '#3a4250', flatShading: true }), bl = new THREE.MeshBasicMaterial({ color: '#7ad8ff' });
  const B = (w, h, l, mm, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), mm); o.position.set(x, y, z); g.add(o); return o; };
  B(40, 18, 220, m, 0, 0, 0); B(30, 10, 180, d, 0, -12, -10); const nose = new THREE.Mesh(new THREE.ConeGeometry(22, 50, 4), m); nose.rotation.x = Math.PI / 2; nose.rotation.y = Math.PI / 4; nose.position.z = 134; g.add(nose);
  B(16, 22, 30, m, 0, 18, -50); B(14, 2, 0.5, bl, 0, 24, -34.6); for (const sx of [-1, 1]) { B(30, 4, 60, m, sx * 34, -2, -40); for (let k = 0; k < 10; k++) B(0.5, 2, 6, bl, sx * 20.3, 3, -90 + k * 18); }
  for (const sx of [-12, 0, 12]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(7, 8, 12, 10), d); e.rotation.x = Math.PI / 2; e.position.set(sx, 0, -116); g.add(e); const f = new THREE.Mesh(new THREE.ConeGeometry(6, 20, 10), bl); f.rotation.x = -Math.PI / 2; f.position.set(sx, 0, -132); g.add(f); }
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#c8ced6'; c.fillRect(0, 0, 512, 64); c.fillStyle = '#2a3240'; c.font = 'bold 52px sans-serif'; c.textAlign = 'center'; c.fillText('INFINITE', 256, 52);
  const nm2 = new THREE.Mesh(new THREE.PlaneGeometry(80, 10), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); nm2.position.set(20.2, 2, 40); nm2.rotation.y = Math.PI / 2; g.add(nm2);
  scene.add(g); return g;
}
function infRoom() { // the chamber on the ship where Jack gets bigger and stronger
  const g = new THREE.Group(), H = ssTown(); g.position.set(H.x, 900, H.z); scene.add(g); const w = new THREE.MeshLambertMaterial({ color: '#d8dee6', side: THREE.BackSide }), fl = new THREE.MeshLambertMaterial({ color: '#4a525e' });
  const room = new THREE.Mesh(new THREE.BoxGeometry(40, 20, 40), w); room.position.y = 10; g.add(room); const f = new THREE.Mesh(new THREE.BoxGeometry(40, 0.4, 40), fl); g.add(f);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 7, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#7ae8ff', transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); tube.position.set(0, 3.7, 0); g.add(tube); inf.tube = tube;
  for (const y of [0.3, 7.2]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.6, 20), new THREE.MeshLambertMaterial({ color: '#3a4250' })); r.position.y = y; g.add(r); }
  const lt = new THREE.PointLight('#bff4ff', 30, 40); lt.position.set(0, 12, 6); g.add(lt);
  // the armor 118 on a stand
  const st = new THREE.Group(); st.position.set(9, 0, -4); g.add(st); const ar = new THREE.MeshLambertMaterial({ color: INFC.armorColor, flatShading: true }); const tor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 0.8), ar); tor.position.y = 2.4; st.add(tor); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), ar); hd.position.y = 3.8; st.add(hd); const vz = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.05), new THREE.MeshBasicMaterial({ color: INFC.visorColor })); vz.position.set(0, 3.85, 0.46); st.add(vz); const pl = infPlate(); pl.position.set(0, 2.6, 0.41); pl.scale.setScalar(1.3); st.add(pl); inf.stand = st;
  return g;
}
function infPlate() { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#1e3a1c'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#ffa01e'; c.font = 'bold 48px sans-serif'; c.textAlign = 'center'; c.fillText('118', 64, 50); return new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); }
function infWear(on) {
  const M = jack.mats; if (on) { if (!inf.saved) inf.saved = [M.suit.color.getHex(), M.armor.color.getHex(), M.visor.color.getHex()]; M.suit.color.set('#2f6a2c'); M.armor.color.set(INFC.armorColor); M.visor.color.set(INFC.visorColor); if (!inf.plate) { inf.plate = infPlate(); inf.plate.position.set(0, 2.05, 0.335); jack.group.add(inf.plate); } inf.plate.visible = true; inf.suit = true; }
  else { if (inf.saved) { M.suit.color.setHex(inf.saved[0]); M.armor.color.setHex(inf.saved[1]); M.visor.color.setHex(inf.saved[2]); } if (inf.plate) inf.plate.visible = false; inf.suit = false; }
}
function infNymus() { // NYMUS comes back, in Earth's sea
  const ny = { g: new THREE.Group(), segs: [], head: new THREE.Group(), jaw: new THREE.Group() }, skin = new THREE.MeshLambertMaterial({ color: NYC.nymusColor, emissive: '#2a0a4a', flatShading: true }), glow = new THREE.MeshBasicMaterial({ color: NYC.glowColor });
  scene.add(ny.g); for (let i = 0; i < NYC.segments; i++) { const r = 7 * (1 - i / NYC.segments * 0.75), s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), skin); s.scale.z = 1.4; if (i % 3 === 0) { const fin = new THREE.Mesh(new THREE.ConeGeometry(r * 0.35, r * 1.4, 4), glow); fin.position.y = r * 0.95; s.add(fin); for (const sx of [-1, 1]) { const sp = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 6, 4), glow); sp.position.set(sx * r * 0.9, r * 0.3, 0); s.add(sp); } } ny.g.add(s); ny.segs.push(s); }
  const sk = new THREE.Mesh(new THREE.BoxGeometry(12, 7, 18), skin); sk.position.z = 9; ny.head.add(sk); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 6), glow); e.position.set(sx * 5, 3, 14); ny.head.add(e); }
  ny.jaw.position.set(0, -3, 2); ny.head.add(ny.jaw); const lj = new THREE.Mesh(new THREE.BoxGeometry(11, 3, 17), skin); lj.position.set(0, -1.5, 8); ny.jaw.add(lj); const tg = new THREE.Mesh(new THREE.BoxGeometry(9, 0.4, 15), glow); tg.position.set(0, 0.2, 8); ny.jaw.add(tg);
  for (let k = 0; k < 7; k++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.2, 4), new THREE.MeshBasicMaterial({ color: '#f0e8ff' })); t.position.set(-4.5 + k * 1.5, -3.6, 17); t.rotation.x = Math.PI; ny.head.add(t); }
  ny.g.add(ny.head); inf.ny = ny; const C = infSea(); inf.path = []; for (let i = 0; i < 400; i++) inf.path.push(new THREE.Vector3(C.x, WATER_Y - 30, C.z)); return ny;
}
function infSea() { return new THREE.Vector3(Math.cos(inf.a) * 760, WATER_Y, Math.sin(inf.a) * 760); }
function infBeach() { const x = Math.cos(inf.a) * 630, z = Math.sin(inf.a) * 630; return new THREE.Vector3(x, heightAt(x, z), z); }
function infMove(hp) { const ny = inf.ny, P = inf.path; P.unshift(hp.clone()); P.length = 400; ny.head.position.copy(hp); if (P[3] && P[3].distanceToSquared(hp) > 0.0001) ny.head.lookAt(hp.clone().add(hp.clone().sub(P[3]).normalize())); ny.segs.forEach((s, i) => { const p = P[Math.min(399, 4 + i * 4)]; s.position.copy(p); const q = P[Math.min(399, 6 + i * 4)]; if (q.distanceToSquared(p) > 0.001) s.lookAt(q); }); }
function startInfinite() {
  inf.stage = 1; const H = ssTown(); if (!inf.ship) inf.ship = infShip(); inf.ship.position.set(H.x - 80, 220, H.z + 40); inf.ship.rotation.y = 0.6; inf.ship.visible = true; if (!inf.room) inf.room = infRoom();
  jack.inSpace = false; jack.pos.set(H.x - 20, heightAt(H.x - 20, H.z + 60) + 1, H.z + 60); jack.vel.set(0, 0, 0);
  cine = { kind: 'inf1', t: 0, step: -1 }; setCine(true, 'A giant ship arrives over New Earth...');
}
function hitInf(b) { if (inf.stage !== 2 || !inf.ny) return false; const p = b.mesh.position, h = inf.ny.head.position; if (p.distanceTo(h) < 12) { boom(p.clone(), 3); inf.hp--; return true; } for (let i = 0; i < 12; i++) if (p.distanceTo(inf.ny.segs[i].position) < 7) { boom(p.clone(), 2); return true; } return false; }
function updateInfinite(dt, time) {
  if (ss.stage === 4 && inf.stage === 0 && inf.waitT < 0) inf.waitT = INFC.arrivesAfter;
  if (inf.waitT > 0 && inf.stage === 0 && !cine) { inf.waitT -= dt; if (inf.waitT <= 0) startInfinite(); }
  if (inf.ship && inf.ship.visible) inf.ship.position.y += Math.sin(time * 0.5) * dt * 2;
  if (inf.stage === 2 && !cine && inf.ny) {
    const C = infSea(), J = jack.pos, dJ = Math.hypot(J.x - C.x, J.z - C.z); let hp;
    if (dJ < 220 && !jack.dead) { const tgt = new THREE.Vector3(J.x, J.y + 2, J.z), cur = inf.path[0].clone(); hp = cur.add(tgt.sub(cur).normalize().multiplyScalar(Math.min(cur.distanceTo(new THREE.Vector3(J.x, J.y + 2, J.z)), dt * 26))); if (Math.sin(time * 0.8) < -0.3) hp.lerp(new THREE.Vector3(C.x + Math.sin(time) * 50, WATER_Y + 8, C.z + Math.cos(time) * 50), dt * 2); }
    else hp = new THREE.Vector3(C.x + Math.sin(time * 0.6) * 70, WATER_Y + 6 + Math.sin(time * 2) * 4, C.z + Math.cos(time * 0.6) * 70);
    hp.y = Math.max(hp.y, WATER_Y + 2); infMove(hp); inf.ny.jaw.rotation.x = 0.3 + Math.sin(time * 3) * 0.2;
    inf.cool -= dt; if (hp.distanceTo(new THREE.Vector3(J.x, J.y + 1, J.z)) < 9 && inf.cool <= 0 && !jack.dead) { inf.cool = 1.4; hurtJack(INFC.bite); roarShake = 1; toast('🐍 NYMUS bit Jack! Armor 118 took most of it.', 2); }
    inf.roarT -= dt; if (inf.roarT <= 0 && dJ < 260) { inf.roarT = rand(8, 11); inf.frozenT = 1.6; inf.hold = J.clone(); playRoar(1); roarShake = 2; toast('🐍 Nymus ROARS... Jack can’t move!', 2); }
    if (inf.frozenT > 0) { inf.frozenT -= dt; if (inf.hold) { J.x = inf.hold.x; J.z = inf.hold.z; } }
    if (inf.hp <= 0) { cine = { kind: 'inf2', t: 0, step: -1 }; setCine(true, 'Nymus is HURT... and FURIOUS.'); }
  }
  if (!cine || !cine.kind.startsWith('inf')) return;
  const T = (cine.t += dt), say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; }; jack.vel.set(0, 0, 0);
  if (cine.kind === 'inf1') { const S = inf.ship, R = inf.room, H = ssTown();
    if (T < 3) { inf.cam.set(jack.pos.x + 30, jack.pos.y + 12, jack.pos.z + 60); inf.look.copy(S.position); } else if (T < 8) { inf.cam.copy(S.localToWorld(new THREE.Vector3(170, -10, 40))); inf.look.copy(S.localToWorld(new THREE.Vector3(0, 0, 30))); }
    say(3, 'Its name is painted on the side: THE INFINITE.');
    if (say(6, 'Jack goes aboard.')) { flash(400); }
    if (T >= 8 && !inf.twin) { inf.twin = jack.group.clone(); inf.twin.visible = true; inf.twin.position.set(0, 0.6, 0); inf.twin.rotation.y = 0.5; R.add(inf.twin); jack.group.visible = false; }
    if (T >= 8 && T < 24) { inf.cam.set(R.position.x + 10, R.position.y + 5, R.position.z + 14); inf.look.set(R.position.x + 1, R.position.y + 3, R.position.z); }
    say(8.5, 'Inside the Infinite, Jack steps into a glowing chamber...');
    if (T >= 11 && T < 16) { inf.tube.material.opacity = 0.25 + Math.abs(Math.sin(T * 6)) * 0.5; inf.twin.scale.setScalar(1 + Math.min(1, (T - 11) / 4) * (INFC.bigger - 1)); }
    say(11, 'Jack gets BIGGER... and his BONES get STRONGER.');
    if (say(16, 'Then they give him the IMPROVED TITANIUM ARMOR.')) { inf.tube.material.opacity = 0.2; }
    if (T >= 16 && T < 24) { inf.cam.set(R.position.x + 6, R.position.y + 4, R.position.z + 7); inf.look.set(R.position.x + 6, R.position.y + 3, R.position.z - 3); }
    if (say(19.5, 'Green... orange visor... and 118 on the front.')) { infWear(true); inf.stand.visible = false; if (inf.twin) { R.remove(inf.twin); inf.twin = jack.group.clone(); inf.twin.visible = true; inf.twin.position.set(6, 0.6, -2); inf.twin.rotation.y = Math.PI + 0.3; R.add(inf.twin); } flash(200); }
    if (T >= 24) { inf.cam.set(H.x + 60, heightAt(H.x, H.z) + 40, H.z + 120); inf.look.copy(S.position); }
    say(24, '📻 "Jack, your first mission: a GIANT SNAKE is in the sea, heading for NEW EARTH."');
    say(28, 'It is NYMUS. It came back.');
    if (T > 31.5) { cine = null; setCine(false); if (inf.twin) { inf.room.remove(inf.twin); inf.twin = null; } jack.group.visible = true; jack.group.scale.setScalar(INFC.bigger); const B = infBeach(); jack.pos.set(B.x, B.y + 1, B.z); jack.vel.set(0, 0, 0);
      inf.stage = 2; if (!inf.ny) infNymus(); inf.ny.g.visible = true; inf.hp = INFC.nymusHits; inf.roarT = 6;
      if (!seenDeep.has('bones')) { seenDeep.add('bones'); FACTS.push({ title: '🦴 Strong Bones', text: 'Your skeleton has <b>206 bones</b>. Bones are alive: they are always breaking down a tiny bit and rebuilding. Running, jumping and lifting make them <b>stronger</b>. In space there is no gravity pulling on astronauts, so their bones get weaker. That is why astronauts exercise about <b>2 hours every day</b> on the space station.' }); factsKnown = FACTS.length; }
      toast('🐍 MISSION: stop NYMUS at the beach before it reaches New Earth! Armor 118 blocks 80% of damage. Watch out for its ROAR.', 9); }
    return; }
  if (cine.kind === 'inf2') { const ny = inf.ny, J = jack.pos;
    inf.cam.set(J.x - Math.cos(inf.a) * 34, J.y + 22, J.z - Math.sin(inf.a) * 34); inf.look.set(J.x, J.y + 3, J.z);
    if (T < 4) { const hp = inf.path[0].clone().lerp(new THREE.Vector3(J.x, J.y + 3, J.z), Math.min(1, dt * 2)); infMove(hp); ny.jaw.rotation.x = Math.min(0.9, T * 0.4); }
    if (say(2, 'NYMUS lunges and GRABS Jack in its jaws!')) { playRoar(1.2); roarShake = 2.5; }
    if (T >= 4 && T < 8) { ny.jaw.rotation.x = 0.1; roarShake = Math.max(roarShake, 1.2); if (Math.random() < dt * 12) { const sp = new THREE.Mesh(new THREE.BoxGeometry(rand(0.3, 0.8), rand(0.3, 0.8), 0.2), new THREE.MeshLambertMaterial({ color: INFC.armorColor })); sp.position.set(J.x + rand(-2, 2), J.y + rand(1, 4), J.z + rand(-2, 2)); scene.add(sp); boom(sp.position.clone(), 1.5); setTimeout(() => scene.remove(sp), 2500); } }
    say(4, 'CRUNCH! The armor cracks... sparks fly...');
    if (say(7.5, 'Jack&#39;s NEW SUIT is DESTROYED.'.replace(/&#39;/g, '’'))) { infWear(false); flash(300); }
    if (T >= 8 && T < 14) { infMove(inf.path[0].clone().lerp(infSea().add(new THREE.Vector3(0, -40, 0)), Math.min(1, dt * 0.8))); }
    say(9.5, 'Nymus drops Jack on the beach and dives back into the deep.');
    say(13, 'Jack is OK. His bones are stronger now. But the 118 armor is gone...');
    say(17, 'TO BE CONTINUED...');
    if (T > 20) { cine = null; setCine(false); inf.stage = 4; inf.ny.g.visible = false; jack.samples += 60; toast('🐍 Nymus destroyed the 118 armor on its very first mission. Jack is bigger and stronger now, though. +60 samples. TO BE CONTINUED.', 10); }
    return; }
}

// ---------------------------------------------------------------- THE SANDWORM (Patrick picked it, Dec 17)
const SWK = 1.9; // how much bigger than normal the worm is
const sw = { stage: 0, built: false, g: null, segs: [], head: null, petals: [], path: [], rocks: [], C: null, state: 'under', t: 0, hp: 0, vib: 0, target: null, lunge: null, cool: 0, mound: null, puffs: [], meter: null, cam: new THREE.Vector3(), look: new THREE.Vector3() };
function swBuild(cx, cz) {
  sw.built = true; sw.C = new THREE.Vector3(cx, 0, cz); sw.g = new THREE.Group(); scene.add(sw.g);
  const skin = new THREE.MeshLambertMaterial({ color: SWC.color, flatShading: true }), plate = new THREE.MeshLambertMaterial({ color: SWC.plateColor, flatShading: true }), inner = new THREE.MeshBasicMaterial({ color: SWC.mouthColor }), tooth = new THREE.MeshLambertMaterial({ color: '#f2ead8' });
  for (let i = 0; i < SWC.segments; i++) { const r = 5.2 * (1 - i / SWC.segments * 0.55), s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 5, 12), skin); s.rotation.x = Math.PI / 2; const holder = new THREE.Group(); holder.add(s); const p = new THREE.Mesh(new THREE.BoxGeometry(r * 1.3, r * 0.4, 4), plate); p.position.y = r * 0.95; holder.add(p); sw.g.add(holder); holder.scale.setScalar(SWK); sw.segs.push(holder); }
  const head = new THREE.Group(); sw.g.add(head); sw.head = head; head.scale.setScalar(SWK); const neck = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.6, 4, 12), skin); neck.rotation.x = Math.PI / 2; head.add(neck);
  const throat = new THREE.Mesh(new THREE.CircleGeometry(4.6, 16), inner); throat.position.z = 1.6; head.add(throat);
  for (let ring = 0; ring < 3; ring++) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + ring * 0.25, rr = 4.2 - ring * 1.2, t = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.4 - ring * 0.25, 4), tooth); t.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 1.8 + ring * 0.2); t.rotation.x = Math.PI / 2; t.lookAt(t.position.clone().multiplyScalar(0.2).setZ(3)); head.add(t); }
  for (let k = 0; k < 3; k++) { const piv = new THREE.Group(); piv.rotation.z = k / 3 * Math.PI * 2; head.add(piv); const hinge = new THREE.Group(); hinge.position.set(0, 5.2, 2); piv.add(hinge); const pet = new THREE.Mesh(new THREE.ConeGeometry(4.2, 9, 3, 1, true), skin); pet.material.side = THREE.DoubleSide; pet.rotation.x = Math.PI / 2; pet.position.set(0, -3.4, 4.2); pet.scale.set(1, 1, 0.45); hinge.add(pet); sw.petals.push(hinge); }
  const C = sw.C; for (let i = 0; i < 400; i++) sw.path.push(new THREE.Vector3(C.x, heightAt(C.x, C.z) - 14, C.z));
  sw.mound = new THREE.Mesh(new THREE.ConeGeometry(5, 2.4, 10), new THREE.MeshLambertMaterial({ color: '#d8b47a', flatShading: true })); scene.add(sw.mound);
  const rk = new THREE.MeshLambertMaterial({ color: '#8a6a4a', flatShading: true });
  for (let i = 0; i < SWC.rocks; i++) { const a = i / SWC.rocks * Math.PI * 2, x = C.x + Math.cos(a) * 55, z = C.z + Math.sin(a) * 55, y = heightAt(x, z); const m = new THREE.Mesh(new THREE.DodecahedronGeometry(8, 0), rk); m.scale.set(1, 1.6, 1); m.position.set(x, y + 6, z); m.rotation.y = a; scene.add(m); sw.rocks.push(m); }
  if (!sw.meter) { const d = document.createElement('div'); Object.assign(d.style, { position: 'fixed', top: '64px', left: '50%', transform: 'translateX(-50%)', padding: '4px 12px', background: 'rgba(0,0,0,0.6)', color: '#fff', font: 'bold 15px sans-serif', borderRadius: '8px', display: 'none', zIndex: 20, textAlign: 'center' }); document.body.appendChild(d); sw.meter = d; }
}
function swMove(hp, dir) { const P = sw.path; P.unshift(hp.clone()); P.length = 400; sw.head.position.copy(hp); const fw = dir || (P[2] ? hp.clone().sub(P[2]) : new THREE.Vector3(0, 0, 1)); if (fw.lengthSq() > 0.0001) sw.head.lookAt(hp.clone().add(fw.normalize())); let j = 0, acc = 0; const pts = []; for (let i = 0; i < sw.segs.length; i++) { const want = (i + 1) * 4.4 * SWK; while (j < 398 && acc + P[j].distanceTo(P[j + 1]) < want) { acc += P[j].distanceTo(P[j + 1]); j++; } const seg = P[j].distanceTo(P[j + 1]) || 1, f = Math.min(1, (want - acc) / seg); pts.push(P[j].clone().lerp(P[j + 1], f)); } sw.segs.forEach((s, i) => { const p = pts[i], q = i ? pts[i - 1] : hp; s.position.copy(p); if (q.distanceToSquared(p) > 0.001) s.lookAt(q); }); }
function swPuff(p, n = 10) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(rand(1, 2.4), 6, 4), new THREE.MeshLambertMaterial({ color: '#d8b47a', transparent: true, opacity: 0.85 })); m.position.copy(p).add(new THREE.Vector3(rand(-3, 3), rand(0, 2), rand(-3, 3))); scene.add(m); sw.puffs.push({ m, v: new THREE.Vector3(rand(-6, 6), rand(6, 16), rand(-6, 6)), t: 0 }); } }
function swOpen(o) { for (const h of sw.petals) h.rotation.x = -o * 1.1; }
function startSandworm() {
  let x = jack.pos.x, z = jack.pos.z; const okAt = (x, z) => [[0, 0], [100, 0], [30, 0], [-40, 0], [30, 70], [30, -70], [90, 50], [90, -50]].every(([a, b]) => biomeAt(x + a, z + b) === 'desert');
  if (!okAt(x, z) || jack.inSpace || jack.inSea) { let s = spotIn('desert'); for (let k = 0; k < 60 && !okAt(s[0], s[1]); k++) s = spotIn('desert'); x = s[0]; z = s[1]; jack.inSpace = false; jack.inSea = false; }
  if (!sw.built) swBuild(x + 30, z); sw.C.set(x + 30, 0, z); jack.pos.set(x, heightAt(x, z) + 1, z); jack.vel.set(0, 0, 0);
  sw.stage = 1; sw.g.visible = true; cine = { kind: 'swin', t: 0, step: -1 }; setCine(true, 'The sand starts to shake...');
}
function hitSW(b) { if (sw.stage !== 2 || !sw.built) return false; const p = b.mesh.position; if (p.distanceTo(sw.head.position) < 12) { swPuff(p, 2); if (sw.state === 'stun') { sw.hp--; flash(60); } else toast('🪱 Its mouth is too fast! Lure it into a ROCK first.', 1.5); return true; } for (let i = 0; i < sw.segs.length; i += 2) if (p.distanceTo(sw.segs[i].position) < 10) { swPuff(p, 1); return true; } return false; }
function updateSandworm(dt, time) {
  for (let i = sw.puffs.length - 1; i >= 0; i--) { const f = sw.puffs[i]; f.t += dt; f.v.y -= 30 * dt; f.m.position.addScaledVector(f.v, dt); f.m.material.opacity = Math.max(0, 0.85 - f.t * 0.5); if (f.t > 1.7) { scene.remove(f.m); sw.puffs.splice(i, 1); } }
  const inDesert = !jack.inSpace && !jack.inSea && biomeAt(jack.pos.x, jack.pos.z) === 'desert' && !inRingAt(jack.pos.x, jack.pos.z);
  if (sw.stage === 0 && inDesert && !cine && !jack.dead && jack.samples !== undefined) { sw.wait = (sw.wait || 0) + dt; if (sw.wait > 6) startSandworm(); }
  if (sw.meter) sw.meter.style.display = 'none';
  if (sw.stage === 2 && !cine && sw.built) {
    const J = jack.pos, here = inDesert && Math.hypot(J.x - sw.C.x, J.z - sw.C.z) < 400;
    const sp = Math.hypot(jack.vel.x, jack.vel.z); let nz = Math.min(1, sp / JACK.sprintSpeed); if (jack.sneaking) nz *= 0.25; if (jack.fireCooldown > 0.18) nz = Math.max(nz, 0.7); if (!here) nz = 0;
    sw.vib += (nz - sw.vib) * Math.min(1, dt * (nz > sw.vib ? 6 : 1.5));
    if (here) { sw.meter.style.display = 'block'; const col = sw.vib > 0.55 ? '#ff5a5a' : sw.vib > 0.25 ? '#ffd24a' : '#7aff8a';
      sw.meter.innerHTML = `🪱 FOOTSTEPS <span style="display:inline-block;width:150px;height:12px;background:#0007;border-radius:6px;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${sw.vib * 100}%;background:${col}"></span></span> ${sw.vib > 0.55 ? 'it FEELS you!' : sw.vib > 0.25 ? 'careful...' : 'quiet'}<br>SANDWORM <span style="display:inline-block;width:150px;height:12px;background:#0007;border-radius:6px;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${sw.hp / SWC.hits * 100}%;background:#e05a3a"></span></span>${sw.state === 'stun' ? ' STUNNED! Shoot the mouth!' : ''}`; }
    const H = sw.path[0].clone(); sw.t += dt;
    if (sw.state === 'under') {
      if (sw.vib > 0.3 && here) sw.target = new THREE.Vector3(J.x, 0, J.z);
      const goal = sw.target || new THREE.Vector3(sw.C.x + Math.sin(time * 0.3) * 80, 0, sw.C.z + Math.cos(time * 0.3) * 80);
      const d = new THREE.Vector3(goal.x - H.x, 0, goal.z - H.z), dl = d.length(); const step = Math.min(dl, SWC.speed * (sw.target ? 1 : 0.5) * dt); if (dl > 0.01) d.multiplyScalar(step / dl);
      const nx = H.x + d.x, nz2 = H.z + d.z; swMove(new THREE.Vector3(nx, heightAt(nx, nz2) - 22, nz2)); swOpen(0);
      sw.mound.visible = true; sw.mound.position.set(nx, heightAt(nx, nz2) + 0.4, nz2); sw.mound.scale.setScalar(1 + Math.sin(time * 8) * 0.1);
      if (sw.target) { roarShake = Math.max(roarShake, Math.max(0, 0.5 - dl / 120)); if (dl < 4) { sw.state = 'lunge'; sw.t = 0; const dir = new THREE.Vector3(J.x - nx, 0, J.z - nz2); if (dir.lengthSq() < 1) dir.set(1, 0, 0); dir.normalize(); sw.lunge = { from: new THREE.Vector3(nx, 0, nz2), dir, hitRock: null, bit: false }; for (const r of sw.rocks) if (Math.hypot(r.position.x - nx, r.position.z - nz2) < 18) sw.lunge.hitRock = r; swPuff(new THREE.Vector3(nx, heightAt(nx, nz2) + 1, nz2), 18); playRoar(0.8); sw.target = null; } }
    } else if (sw.state === 'lunge') {
      const L = sw.lunge, u = Math.min(1, sw.t / 1.8), along = L.hitRock ? Math.min(u * 26, Math.hypot(L.hitRock.position.x - L.from.x, L.hitRock.position.z - L.from.z) - 7) : u * 30;
      const px = L.from.x + L.dir.x * along, pz = L.from.z + L.dir.z * along, g = heightAt(px, pz), y = g - 14 + Math.sin(Math.min(u, L.hitRock ? 0.5 : 1) * Math.PI) * 40;
      sw.mound.visible = false; swMove(new THREE.Vector3(px, y, pz), new THREE.Vector3(L.dir.x, Math.cos(u * Math.PI) * 1.5, L.dir.z)); swOpen(Math.min(1, sw.t * 2));
      if (!L.bit && !L.hitRock && Math.hypot(J.x - px, J.z - pz) < 7 && Math.abs(J.y - y) < 10) { L.bit = true; sw.state = 'under'; sw.t = 0; cine = { kind: 'sweat', t: 0, step: -1 }; setCine(true, 'GULP!'); }
      if (L.hitRock && u >= 0.5) { sw.state = 'stun'; sw.t = 0; roarShake = 2; swPuff(sw.head.position.clone(), 24); flash(120); toast('🪨 CRASH! The sandworm hit the rock and is STUNNED! Shoot its MOUTH!', 3); }
      else if (u >= 1) { sw.state = 'under'; sw.t = 0; }
    } else if (sw.state === 'stun') {
      const h = sw.head.position, g = heightAt(h.x, h.z); h.y += (g + 7 - h.y) * Math.min(1, dt * 3); swMove(h.clone(), new THREE.Vector3(-sw.lunge.dir.x, 0, -sw.lunge.dir.z)); swOpen(0.9 + Math.sin(time * 4) * 0.1);
      if (sw.t > SWC.stunTime) { sw.state = 'under'; sw.t = 0; swPuff(h.clone(), 12); toast('🪱 It dug back under the sand...', 2); }
    }
    if (sw.hp <= 0) { sw.camAt = sw.head.position.clone(); cine = { kind: 'swwin', t: 0, step: -1 }; setCine(true, 'The sandworm screeches...'); sw.meter.style.display = 'none'; }
  }
  if (!cine || !cine.kind.startsWith('sw')) return;
  const T = (cine.t += dt), say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; }, J = jack.pos; jack.vel.set(0, 0, 0);
  if (cine.kind === 'swin') { const C = sw.C, g = heightAt(C.x, C.z);
    sw.cam.set(J.x - 50, J.y + 26, J.z + 12); sw.look.set(C.x, g + 30, C.z);
    if (T < 3) { roarShake = Math.max(roarShake, T * 0.4); swMove(new THREE.Vector3(C.x, g - 16, C.z)); sw.mound.position.set(C.x, g + 0.4, C.z); }
    if (T >= 3 && T < 7) { const u = Math.min(1, (T - 3) / 1.2); swMove(new THREE.Vector3(C.x, g - 12 + u * 58, C.z), new THREE.Vector3(-2, 0.6, 0.3)); swOpen(Math.max(0, (T - 4.2) / 1.2)); }
    if (say(3, 'A GIANT SANDWORM bursts out of the desert!')) { swPuff(new THREE.Vector3(C.x, g + 2, C.z), 30); playRoar(1.1); roarShake = 2.5; }
    say(5.5, 'Its mouth opens in THREE parts... full of teeth.');
    if (T >= 7 && T < 10) { const u = (T - 7) / 3; swMove(new THREE.Vector3(C.x + u * 14, g + 46 - u * 70, C.z), new THREE.Vector3(0.4, -1, 0)); swOpen(1 - u); }
    say(8, 'It has NO eyes. It hunts by FEELING your footsteps.');
    if (T > 11) { cine = null; setCine(false); sw.stage = 2; sw.state = 'under'; sw.hp = SWC.hits; sw.vib = 0;
      if (!seenDeep.has('vibes')) { seenDeep.add('vibes'); FACTS.push({ title: '🪱 Feeling Footsteps', text: 'Some animals feel the ground instead of looking. A <b>sand cat</b> and many snakes can sense tiny <b>vibrations</b> in the sand. Footsteps send little waves through the ground, the same kind of waves (much smaller) that scientists measure in an <b>earthquake</b> with a <b>seismometer</b>.' }); factsKnown = FACTS.length; }
      toast('🪱 THE SANDWORM feels footsteps. Walk slowly or sneak (C) to stay quiet. To fight: make noise, run to a BIG ROCK, and it will crash into the rock. Then shoot its MOUTH!', 10); }
    return; }
  if (cine.kind === 'sweat') { const L = sw.lunge, g = heightAt(J.x, J.z);
    sw.cam.set(J.x - L.dir.z * 70, g + 32, J.z + L.dir.x * 70); sw.look.set(J.x, g + 6, J.z);
    if (say(0, 'GULP! The SANDWORM swallowed Jack!')) { fader.style.background = '#3a1208'; fader.style.opacity = 1; jack.group.visible = false; playRoar(0.9); }
    if (say(1.6, 'It is dark and squishy in here... Jack BLASTS his way out!')) { roarShake = 2; }
    if (T > 1.6 && T < 3.4 && Math.random() < dt * 5) { roarShake = Math.max(roarShake, 1); }
    if (say(3.4, 'PTOOEY! It spits Jack back out. It has a tummy ache.')) { fader.style.opacity = 0; setTimeout(() => { fader.style.background = '#e8c8ff'; }, 900); swMove(new THREE.Vector3(J.x, g + 8, J.z), new THREE.Vector3(L.dir.x, 0.3, L.dir.z)); swOpen(1); J.x += L.dir.x * 18; J.z += L.dir.z * 18; J.y = heightAt(J.x, J.z) + 1; jack.group.visible = true; swPuff(new THREE.Vector3(J.x, J.y + 2, J.z), 14); sw.hp = Math.max(1, sw.hp - 3); }
    if (T > 6) { cine = null; setCine(false); hurtJack(SWC.bite); toast('🪱 The sandworm ATE you and spat you out! Stand by a BIG ROCK so it crashes into the rock instead.', 4); }
    return; }
  if (cine.kind === 'swwin') { const h = sw.head.position;
    const A = sw.camAt; sw.cam.set(A.x + 55, A.y + 26, A.z + 55); sw.look.set(A.x, A.y - 4, A.z);
    if (T < 2.5) { swOpen(1); roarShake = Math.max(roarShake, 1); if (cine.step < 0) { cine.step = 0; playRoar(1.2); } }
    if (T >= 2.5 && T < 6) { const u = (T - 2.5) / 3.5, g = heightAt(h.x, h.z); swMove(new THREE.Vector3(h.x + 0.3, g + 4 - u * 30, h.z), new THREE.Vector3(0, -1, 0.1)); swOpen(1 - u); if (Math.random() < dt * 6) swPuff(new THREE.Vector3(h.x, g + 1, h.z), 4); }
    say(2.5, 'It dives deep, deep under the desert...');
    say(6, 'The SANDWORM is gone. The desert is safe to walk again.');
    if (T > 10) { cine = null; setCine(false); sw.stage = 4; sw.g.visible = false; sw.mound.visible = false; jack.samples += 40; toast('🪱 You beat THE SANDWORM! +40 samples.', 6); }
    return; }
}

// ---------------------------------------------------------------- THE FIRST CHRISTMAS OF THE UNIVERSE (Patrick, Dec 18)
const xm = { built: false, g: null, santa: false, gift: false, present: null, ship: null, oreT: 0, oreCool: 0, fw: [], fwT: 0, santaT: 0, aurora: null, sleigh: null, seat: null, eatFood: null, cam: new THREE.Vector3(), look: new THREE.Vector3() };
const xmOn = () => new Date().getMonth() + 1 === XMC.month;
function xmSpot() { const H = ssTown(); const x = H.x - 60, z = H.z + 50; return new THREE.Vector3(x, heightAt(x, z), z); }
function xmSign(txt, w, col = '#c8102e') { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const c = cv.getContext('2d'); c.fillStyle = col; c.fillRect(0, 0, 512, 96); c.fillStyle = '#fff'; c.font = 'bold 44px sans-serif'; c.textAlign = 'center'; c.fillText(txt, 256, 64); const m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }), g = new THREE.Group(), a = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 96 / 512), m), b = a.clone(); b.rotation.y = Math.PI; g.add(a, b); return g; }
function xmBuild() {
  xm.built = true; const S = xmSpot(), g = new THREE.Group(); g.position.copy(S); scene.add(g); xm.g = g; const L = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  // the big tree with lights and a star
  const tree = new THREE.Group(); tree.position.set(0, 0, 0); g.add(tree); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 3, 8), L('#6a4a2a')); trunk.position.y = 1.5; tree.add(trunk);
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(7 - k * 1.5, 6, 10), L('#1f6a32')); c.position.y = 5 + k * 3.6; tree.add(c); }
  xm.bulbs = []; const cols = ['#ff3a3a', '#ffd24a', '#4ab0ff', '#7aff8a', '#ff7af0'];
  for (let i = 0; i < 60; i++) { const h = rand(3, 16), r = (7 - (h - 2) / 3.6 * 1.5) * 0.92, a = rand(0, Math.PI * 2), b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 4), new THREE.MeshBasicMaterial({ color: cols[i % 5] })); b.position.set(Math.cos(a) * Math.max(0.8, r * (1 - ((h - 2) % 3.6) / 6)), h, Math.sin(a) * Math.max(0.8, r * (1 - ((h - 2) % 3.6) / 6))); tree.add(b); xm.bulbs.push(b); }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), new THREE.MeshBasicMaterial({ color: '#ffe04a' })); star.position.y = 18.6; tree.add(star); xm.star = star;
  const sg = xmSign('FIRST CHRISTMAS OF THE UNIVERSE', 16); sg.position.set(0, 9, 16); g.add(sg); const pole = new THREE.Mesh(new THREE.BoxGeometry(0.3, 9, 0.3), L('#5a4030')); pole.position.set(0, 4.5, 16.1); g.add(pole);
  // the long food table with benches and people eating
  const T = new THREE.Group(); T.position.set(22, 0, 0); g.add(T); xm.table = T; const top = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 16), L('#8a5a32')); top.position.y = 1.4; T.add(top); const cloth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 16.2), L('#c8102e')); cloth.position.y = 1.58; T.add(cloth);
  for (const z of [-7, 7]) for (const x of [-1.2, 1.2]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.4, 0.25), L('#5a3a20')); l.position.set(x, 0.7, z); T.add(l); }
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.25, 16), L('#6a4426')); b.position.set(sx * 2.6, 0.8, 0); T.add(b); }
  const foods = ['Burger', 'Waffle', 'Steak', 'Cookie', 'Burger', 'Waffle', 'Cookie', 'Steak'];
  xm.plates = []; foods.forEach((f, i) => { const z = -6.5 + i * 1.85, sx = i % 2 ? 1 : -1; const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 12), L('#f4f4f4')); pl.position.set(sx * 0.8, 1.64, z); T.add(pl); try { const fm = makeMealMesh(f); fm.scale.setScalar(0.5); fm.position.set(sx * 0.8, 1.7, z); T.add(fm); xm.plates.push(fm); } catch (e) {} });
  xm.eaters = []; for (let i = 0; i < 6; i++) { const p = makePerson(['#2a6aff', '#c8102e', '#2aa44a', '#e0a020'][i % 4]).g; const sx = i % 2 ? 1 : -1; p.position.set(sx * 2.6, -0.45, -5 + i * 1.8); p.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; T.add(p); xm.eaters.push(p); }
  xm.seat = new THREE.Vector3(S.x + 22 - 2.6, S.y, S.z + 6.2); const ts = xmSign('FREE FOOD', 6, '#2a8a3a'); ts.position.set(0, 4, -8.5); T.add(ts);
  // the free ore place: miners give ore to everyone waiting in line
  const O = new THREE.Group(); O.position.set(-22, 0, 4); O.rotation.y = Math.PI / 2; g.add(O); xm.ore = O; const cnt = new THREE.Mesh(new THREE.BoxGeometry(8, 1.4, 1.6), L('#6a6a72')); cnt.position.y = 0.7; O.add(cnt);
  const rf = new THREE.Mesh(new THREE.BoxGeometry(9, 0.3, 4), L('#c8102e')); rf.position.set(0, 4.2, -0.8); O.add(rf); for (const x of [-4.2, 4.2]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 0.3), L('#5a5a60')); p.position.set(x, 2.1, -2.5); O.add(p); }
  const os = xmSign('FREE ORE', 6, '#3a6ac8'); os.position.set(0, 5.3, 0.6); O.add(os);
  for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(0.4, 0.8), 0), L(['#7a8aa8', '#5af0ff', '#9a7a5a'][i % 3])); r.position.set(rand(-3.5, 3.5), 1.6, rand(-0.5, 0.4)); O.add(r); }
  for (const x of [-2, 2]) { const m = makePerson('#c07a2a').g; m.position.set(x, 0, -1.8); O.add(m); const hat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.7), L('#ffd200')); hat.position.set(x, 2.8, -1.8); O.add(hat); }
  xm.line = []; for (let i = 0; i < 3; i++) { const p = makePerson(['#8a2ad0', '#2a8ad0', '#d02a6a'][i]).g; p.position.set(0, 0, 3 + i * 1.6); p.rotation.y = Math.PI; O.add(p); xm.line.push(p); }
  xm.oreSpot = new THREE.Vector3(); O.localToWorld(xm.oreSpot.set(0, 0, 8));
  // presents under the tree
  for (let i = 0; i < 6; i++) { const a = i, b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 1.2), L(['#c8102e', '#2a8a3a', '#3a6ac8'][i % 3])); b.position.set(Math.cos(a) * 3.5, 0.5, Math.sin(a) * 3.5); g.add(b); const rb = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.05, 0.2), L('#ffd24a')); rb.position.copy(b.position); g.add(rb); }
  xm.konnies = []; for (let i = 0; i < 4; i++) { const k = makeKonnie(); k.position.set(-6 + i * 4, 0, 10); k.rotation.y = rand(-0.6, 0.6); g.add(k); xm.konnies.push(k); }
  const ks = xmSign('FREE KONNIES', 7, '#2a8a3a'); ks.position.set(0, 3.2, 12.5); g.add(ks);
  if (xm.gift) xmParkShip(false);
  if (xm.konnie) xmKonnieJoin(false);
  // a big TV with commercials (Patrick)
  const tv = new THREE.Group(); tv.position.set(-14, 0, -14); tv.rotation.y = Math.PI / 4; g.add(tv); const frame = new THREE.Mesh(new THREE.BoxGeometry(9.6, 5.8, 0.6), L('#1a1a1e')); frame.position.y = 6; tv.add(frame); for (const x of [-3.5, 3.5]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.2, 0.4), L('#2a2a30')); lg.position.set(x, 1.6, 0); tv.add(lg); }
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 288; xm.tvCtx = cv.getContext('2d'); xm.tvTex = new THREE.CanvasTexture(cv); const scr = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.1), new THREE.MeshBasicMaterial({ map: xm.tvTex })); scr.position.set(0, 6, 0.31); tv.add(scr); const scr2 = scr.clone(); scr2.rotation.y = Math.PI; scr2.position.z = -0.31; tv.add(scr2); xm.tvAd = -1;
}
const XM_ADS = [['NEW! PLANET SHIP 2.0', 'Now with MORE engines!', '#1a3a6a'], ['KONNIE SPACE TOYS', 'Coiled. Cosmic. Cute.', '#2a8a3a'], ['HOT COCOA', 'Refills your jump pack!', '#6a3a1a'], ['SKI RACES', 'Biggest mountain in the world!', '#3a6ac8'], ['WINTER OBBY', 'Win your own FRIGATE!', '#5a2a8a'], ['NEW EARTH NEWS', 'Snowman titans spotted on the mountain', '#8a1a1a']];
function xmTV(time) { if (!xm.tvCtx) return; const k = Math.floor(time / 4) % XM_ADS.length; if (k === xm.tvAd) return; xm.tvAd = k; const [a, b, c] = XM_ADS[k], x = xm.tvCtx; x.fillStyle = c; x.fillRect(0, 0, 512, 288); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 44px sans-serif'; x.fillText(a, 256, 120); x.font = '28px sans-serif'; x.fillText(b, 256, 180); x.font = 'bold 18px sans-serif'; x.fillText('COMMERCIAL', 256, 260); xm.tvTex.needsUpdate = true; }
function xmDevice(kind) { const g = new THREE.Group(), blk = new THREE.MeshLambertMaterial({ color: '#1a1a20' }), scr = new THREE.MeshBasicMaterial({ color: '#4ab0ff' });
  if (kind === 0) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 1), blk); b.position.y = 0.1; g.add(b); const s = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.9), scr); s.position.y = 0.12; g.add(s); }
  else if (kind === 1) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 0.9), new THREE.MeshLambertMaterial({ color: '#e8e8ee' })); b.position.y = 0.2; g.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.15, 0.4), blk); c.position.set(0.9, 0.1, 0.4); g.add(c); }
  else { const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.3, 0.8), blk); b.position.y = 0.17; g.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#5aff7a' })); l.position.set(0.3, 0.33, 0.41); g.add(l); const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.15, 0.4), blk); c.position.set(-0.9, 0.1, 0.4); g.add(c); }
  return g; }
function xmKonnieJoin(say) { if (!xm.pet) { xm.pet = makeKonnie(); xm.pet.scale.setScalar(1.1); scene.add(xm.pet); xm.pet.position.set(jack.pos.x + 3, heightAt(jack.pos.x + 3, jack.pos.z), jack.pos.z); } xm.konnie = true; if (xm.konnies && xm.konnies.length) { const k = xm.konnies.pop(); k.visible = false; } if (say) toast('🐍 A KONNIE astronaut joins you! It will follow you everywhere on Earth.', 5); }
function nearXmKonnie() { return xm.built && xmOn() && !xm.konnie && !cine && !jack.inSpace && xm.konnies.some(k => k.visible && k.getWorldPosition(new THREE.Vector3()).distanceTo(jack.pos) < 5); }
// KONNIES (Patrick's own astronaut snakes from his Konnie Space Program): green coiled snakes, big eyes, open-face helmet, backpack.
function makeKonnie() {
  const g = new THREE.Group(), gr = new THREE.MeshLambertMaterial({ color: '#3ab84a', flatShading: true }), belly = new THREE.MeshLambertMaterial({ color: '#c8e86a' }), wh = new THREE.MeshLambertMaterial({ color: '#f2f4f6' }), blk = new THREE.MeshBasicMaterial({ color: '#111' });
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 3, r = 0.9 - i * 0.02, s = new THREE.Mesh(new THREE.SphereGeometry(0.38 - i * 0.009, 8, 6), i % 2 ? gr : belly); s.position.set(Math.cos(a) * r, 0.3 + i * 0.02, Math.sin(a) * r); g.add(s); }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 1.1, 8), gr); neck.position.set(0.9, 0.85, 0); g.add(neck);
  const head = new THREE.Group(); head.position.set(0.9, 1.65, 0); g.add(head); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), gr); hd.scale.set(1, 0.9, 1.15); head.add(hd);
  for (const sx of [-0.2, 0.2]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), wh); e.position.set(sx, 0.18, 0.38); head.add(e); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), blk); pu.position.set(sx, 0.18, 0.52); head.add(pu); }
  const helm = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.12, 6, 14), wh); helm.position.set(0, 0.05, 0.05); head.add(helm); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), wh); dome.rotation.x = -Math.PI / 2; dome.position.z = -0.05; head.add(dome);
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.12, 6, 12), wh); col.rotation.x = Math.PI / 2; col.position.set(0.9, 1.25, 0); g.add(col); const pack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.35), new THREE.MeshLambertMaterial({ color: '#9aa4b0' })); pack.position.set(0.9, 0.9, -0.45); g.add(pack);
  g.userData.head = head; return g;
}
function xmAurora() {
  const g = new THREE.Group(); scene.add(g); const cv = document.createElement('canvas'); cv.width = 4; cv.height = 128; const c = cv.getContext('2d'); const gr = c.createLinearGradient(0, 128, 0, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.12, XMC.lightsColor); gr.addColorStop(0.55, 'rgba(77,255,154,0.5)'); gr.addColorStop(0.8, XMC.lightsTop); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 4, 128);
  const tex = new THREE.CanvasTexture(cv); xm.auroraMats = []; xm.ribbons = [];
  for (let k = 0; k < 4; k++) { const geo = new THREE.PlaneGeometry(900, 160, 80, 1), m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }); const r = new THREE.Mesh(geo, m); r.position.set(rand(-150, 150), 120 + k * 28, -420 - k * 60); r.rotation.x = 0.15; r.userData.base = geo.attributes.position.array.slice(); r.userData.ph = k * 1.7; g.add(r); xm.auroraMats.push(m); xm.ribbons.push(r); }
  xm.aurora = g; return g;
}
function xmFirework(at) { const cols = ['#ff3a3a', '#ffd24a', '#4ab0ff', '#7aff8a', '#ff7af0', '#ffffff'], col = cols[Math.floor(Math.random() * cols.length)]; const pts = []; for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.45, 5, 4), new THREE.MeshBasicMaterial({ color: col, transparent: true, fog: false })); m.position.copy(at); scene.add(m); const v = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(14, 20)); pts.push({ m, v }); } xm.fw.push({ pts, t: 0 }); }
function xmMakeSleigh() {
  const g = new THREE.Group(), red = new THREE.MeshLambertMaterial({ color: '#c8102e', flatShading: true }), gold = new THREE.MeshLambertMaterial({ color: '#ffd24a' }), brown = new THREE.MeshLambertMaterial({ color: '#7a5030', flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 5), red); body.position.y = 1.6; g.add(body); const back = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 1), red); back.position.set(0, 3, -2); g.add(back);
  for (const sx of [-1.3, 1.3]) { const run = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 6.5), gold); run.position.set(sx, 0.3, 0.4); g.add(run); }
  const sack = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 6), new THREE.MeshLambertMaterial({ color: '#7a5a3a' })); sack.position.set(0, 3.2, -1.2); g.add(sack);
  const santa = new THREE.Group(); santa.position.set(0, 2.6, 0.8); g.add(santa); const sb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 1), red); sb.position.y = 0.8; santa.add(sb); const fc = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshLambertMaterial({ color: '#f1c7a3' })); fc.position.y = 2; santa.add(fc); const beard = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.6, 0.3), new THREE.MeshLambertMaterial({ color: '#ffffff' })); beard.position.set(0, 1.7, 0.45); santa.add(beard); const hat = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1, 8), red); hat.position.y = 2.8; santa.add(hat); const pom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 4), new THREE.MeshLambertMaterial({ color: '#ffffff' })); pom.position.y = 3.3; santa.add(pom);
  for (let i = 0; i < 4; i++) { const d = new THREE.Group(); d.position.set(i % 2 ? 1 : -1, 1.5, 6 + Math.floor(i / 2) * 3.4); g.add(d); const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1, 2.2), brown); d.add(b); const h = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.9), brown); h.position.set(0, 0.9, 1.3); d.add(h); for (const sx of [-0.3, 0.3]) { const an = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), new THREE.MeshLambertMaterial({ color: '#d8c8a0' })); an.position.set(sx, 1.6, 1.2); an.rotation.z = sx; d.add(an); } for (const lx of [-0.3, 0.3]) for (const lz of [-0.8, 0.8]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.9, 0.15), brown); lg.position.set(lx, -0.8, lz); d.add(lg); } if (i === 0) { const nose = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 4), new THREE.MeshBasicMaterial({ color: '#ff2020' })); nose.position.set(0, 0.9, 1.8); d.add(nose); } }
  scene.add(g); return g;
}
function xmParkShip(land) { const S = xmSpot(), x = S.x + 70, z = S.z - 10; if (!xm.ship) { xm.ship = makePlanetShip(); xm.ship.scale.setScalar(0.12); scene.add(xm.ship); } xm.ship.position.set(x, heightAt(x, z) + (land ? 120 : 6), z); xm.ship.rotation.y = 0.4; xm.ship.visible = true; xm.shipSpot = new THREE.Vector3(x, heightAt(x, z), z); }
function nearXmOre() { return xm.built && xmOn() && !cine && !jack.inSpace && xm.oreCool <= 0 && xm.oreT <= 0 && jack.pos.distanceTo(xm.oreSpot) < 6; }
function nearXmTable() { return xm.built && xmOn() && !cine && !jack.inSpace && Math.hypot(jack.pos.x - xm.seat.x, jack.pos.z - xm.seat.z) < 5; }
function nearXmPresent() { return xm.present && xm.present.visible && !cine && jack.pos.distanceTo(xm.present.position) < 6; }
function nearXmShip() { return xm.gift && xm.ship && xm.ship.visible && !cine && !jack.inSpace && Math.hypot(jack.pos.x - xm.shipSpot.x, jack.pos.z - xm.shipSpot.z) < 22; }
function xmAction() {
  if (nearXmKonnie()) { xmKonnieJoin(true); return true; }
  if (nearXmOre()) { xm.oreT = XMC.oreWait; toast('⛏️ You get in line... the miners are handing out ore...', XMC.oreWait); return true; }
  if (nearXmTable()) { cine = { kind: 'xmeat', t: 0, step: -1 }; setCine(true, 'Jack sits down at the Christmas table.'); return true; }
  if (nearXmPresent()) { cine = { kind: 'xmgift', t: 0, step: -1 }; setCine(true, 'Jack opens Santa&#39;s present...'.replace(/&#39;/g, '’')); return true; }
  if (nearXmShip()) { launch(); toast('🚀 YOUR OWN PLANET SHIP lifts off!', 3); return true; }
  return false;
}
function xmPrompt() { if (nearXmKonnie()) return '🐍 Press E (✋) to take a FREE KONNIE astronaut'; if (nearXmOre()) return '⛏️ Press E (✋) to wait in line for FREE ORE'; if (nearXmTable()) return '🍽️ Press E (✋) to sit and eat FREE FOOD'; if (nearXmPresent()) return '🎁 Press E (✋) to open SANTA’S PRESENT'; if (nearXmShip()) return '🚀 Press E (✋) to fly YOUR PLANET SHIP to space'; return null; }
const XM_GIFTS = { 1: ['ore', 50], 2: ['samples', 5], 3: ['full'], 4: ['ore', 100], 5: ['samples', 10], 6: ['ore', 150], 7: ['full'], 8: ['ore', 200], 9: ['samples', 15], 10: ['ore', 250], 11: ['samples', 20], 12: ['ore', 300], 13: ['full'], 14: ['ore', 400], 15: ['samples', 25], 16: ['ore', 500], 17: ['samples', 30], 18: ['mega'], 19: ['ore', 1000], 20: ['samples', 50], 21: ['ore', 5000], 22: ['samples', 100], 23: ['ore', 10000], 24: ['ore', 1000000] };
xm.days = new Set();
function xmDailyGift() { const now = new Date(), day = now.getDate(); if (!xmOn() || day > 24 || xm.days.has(day) || cine || jack.dead) return; xm.days.add(day); const [k, n] = XM_GIFTS[day] || ['ore', 50]; let what = '';
  if (k === 'ore') { jack.ore += n; what = `${n.toLocaleString()} ORE`; } else if (k === 'samples') { jack.samples += n; what = `${n} SAMPLES`; } else if (k === 'full') { jack.hunger = HUNGER.max; jack.health = jack.maxHealth; jack.fuel = jack.maxFuel; what = 'FULL stamina, health and jump pack'; }
  else if (k === 'mega') { techs.mech = true; mm.stage = 3; mech.group.visible = true; setMega(true); parkMega(); what = 'THE MEGA MECH (parked by the rocket pad)'; }
  const left = 24 - day; toast(`🎁 <b>December ${day} gift:</b> ${what}! ${left > 0 ? `Come back tomorrow for the next one (${left} left).` : 'That was the LAST gift. Merry Christmas!'}`, 9); saveGame && saveGame(); }
function xmSnowTime() { const n = new Date(); return n.getMonth() + 1 === XMC.month && n.getDate() <= 25; }
function xmSnowify() { // the whole map turns snowy (Patrick: Dec 1 to 25)
  xm.snowDone = true; const g = wasteRefs.ground; if (g) { const col = g.geometry.attributes.color, snow = new THREE.Color('#f2f6fa'); xm.preSnow = col.array.slice(); for (let i = 0; i < col.count; i++) { const r = col.getX(i), gg = col.getY(i), b = col.getZ(i); if (r > 0.9 && gg < 0.5) continue; if (b > r + 0.15 && b > gg) continue; col.setXYZ(i, r + (snow.r - r) * 0.7, gg + (snow.g - gg) * 0.7, b + (snow.b - b) * 0.7); } col.needsUpdate = true; }
  const N = 1800, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = rand(-120, 120); pos[i * 3 + 1] = rand(0, 90); pos[i * 3 + 2] = rand(-120, 120); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); xm.snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.6, transparent: true, opacity: 0.85, depthWrite: false })); xm.snow.frustumCulled = false; scene.add(xm.snow);
  // Christmas lights on poles around the town
  const H = ssTown(), cols = ['#ff3a3a', '#ffd24a', '#4ab0ff', '#7aff8a', '#ff7af0']; xm.townBulbs = []; const pm = new THREE.MeshLambertMaterial({ color: '#3a3a40' }); let prev = null;
  for (let k = 0; k <= 28; k++) { const a = k / 28 * Math.PI * 2, x = H.x + Math.cos(a) * 52, z = H.z + Math.sin(a) * 52, y = heightAt(x, z), top = new THREE.Vector3(x, y + 5, z);
    if (k < 28) { const pole = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5, 0.25), pm); pole.position.set(x, y + 2.5, z); scene.add(pole); }
    if (prev) for (let j = 1; j < 8; j++) { const u = j / 8, p2 = prev.clone().lerp(top, u); p2.y -= Math.sin(u * Math.PI) * 1.2; const bl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), new THREE.MeshBasicMaterial({ color: cols[(k * 8 + j) % 5] })); bl.position.copy(p2); scene.add(bl); xm.townBulbs.push(bl); }
    prev = top; }
}
function updateChristmas(dt, time) {
  if (!xm.snowDone && xmSnowTime() && started) xmSnowify();
  if (xm.snow) { const onE = !jack.inSpace && !jack.inSea && !inHollowAt(jack.pos.x, jack.pos.z); xm.snow.visible = onE; if (onE) { xm.snow.position.set(camera.position.x, camera.position.y - 40, camera.position.z); const a = xm.snow.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.array[i * 3 + 1] - dt * 6; if (y < 0) y += 90; a.array[i * 3 + 1] = y; a.array[i * 3] += Math.sin(time + i) * dt * 0.6; } a.needsUpdate = true; } }
  if (xm.townBulbs) xm.townBulbs.forEach((b, i) => { b.visible = Math.sin(time * 2.5 + i * 0.7) > -0.5; });
  if (started && !xm.giftChecked) { xm.giftT = (xm.giftT || 0) + dt; if (xm.giftT > 4) { xm.giftChecked = true; xmDailyGift(); } }
  if (xm.giftChecked && !xm.days.has(new Date().getDate()) && !cine) { xm.recheck = (xm.recheck || 0) + dt; if (xm.recheck > 30) { xm.recheck = 0; xmDailyGift(); } }
  for (let i = xm.fw.length - 1; i >= 0; i--) { const f = xm.fw[i]; f.t += dt; for (const p of f.pts) { p.v.y -= 6 * dt; p.v.multiplyScalar(1 - dt * 0.8); p.m.position.addScaledVector(p.v, dt); p.m.material.opacity = Math.max(0, 1 - f.t / 2.2); } if (f.t > 2.2) { f.pts.forEach(p => scene.remove(p.m)); xm.fw.splice(i, 1); } }
  if (!xmOn()) { if (xm.aurora) xm.aurora.visible = false; return; }
  const onEarthNow = !jack.inSpace && !jack.inSea && !inHollowAt(jack.pos.x, jack.pos.z) && !inRingAt(jack.pos.x, jack.pos.z);
  // northern lights: at night, bright in the Frozen Land
  const nightAmt = Math.max(0, Math.min(1, (dayNight.night - 0.2) / 0.5)), frozen = biomeAt(jack.pos.x, jack.pos.z) === 'ice';
  if (onEarthNow && nightAmt > 0) { if (!xm.aurora) xmAurora(); xm.aurora.visible = true; xm.aurora.position.set(camera.position.x, 0, camera.position.z);
    const op = nightAmt * (frozen ? 0.85 : 0.5); xm.auroraMats.forEach(m => { m.opacity = op; });
    for (const r of xm.ribbons) { const a = r.geometry.attributes.position, B = r.userData.base; for (let i = 0; i < a.count; i++) { const x = B[i * 3]; a.array[i * 3 + 2] = Math.sin(x * 0.012 + time * 0.4 + r.userData.ph) * 40 + Math.sin(x * 0.03 - time * 0.7) * 12; } a.needsUpdate = true; }
    if (!seenDeep.has('aurora')) { seenDeep.add('aurora'); FACTS.push({ title: '🌌 Northern Lights', text: 'The <b>northern lights</b> (aurora) happen when tiny charged bits blown off the <b>Sun</b> crash into the air high above Earth. Earth&#39;s magnet field steers them toward the North and South Poles. When they hit <b>oxygen</b> the sky glows <b>green</b>; when they hit <b>nitrogen</b> it can glow <b>purple</b> or blue.'.replace(/&#39;/g, '’') }); factsKnown = FACTS.length; toast('🌌 The NORTHERN LIGHTS are out! New journal page (J).', 5); } }
  else if (xm.aurora) xm.aurora.visible = false;
  if (xm.konnie && !xm.pet && onEarthNow) xmKonnieJoin(false);
  if (xm.pet) { const pt = xm.pet, J = jack.pos, d = Math.hypot(J.x - pt.position.x, J.z - pt.position.z); pt.visible = onEarthNow; if (d > 60) pt.position.set(J.x - 3, J.y, J.z); else if (d > 4) { const k = Math.min(1, dt * 3); pt.position.x += (J.x - pt.position.x) * k * 0.6; pt.position.z += (J.z - pt.position.z) * k * 0.6; } pt.position.y = heightAt(pt.position.x, pt.position.z) + Math.abs(Math.sin(time * 6)) * (d > 4 ? 0.6 : 0.1); pt.lookAt(J.x, pt.position.y, J.z); }
  const S = xmSpot(), dF = Math.hypot(jack.pos.x - S.x, jack.pos.z - S.z);
  if (!xm.built && onEarthNow && dF < 260) xmBuild();
  if (!xm.built) return;
  xm.bulbs.forEach((b, i) => { b.visible = Math.sin(time * 3 + i) > -0.4; }); xm.star.rotation.y += dt;
  xm.eaters.forEach((p, i) => { p.rotation.x = Math.max(0, Math.sin(time * 2 + i * 1.3)) * 0.25; });
  // fireworks at night over the festival
  xm.fwT -= dt; if (onEarthNow && dF < 300 && (dayNight.night > 0.5 || (cine && cine.kind === 'xmsanta')) && xm.fwT <= 0) { xm.fwT = rand(0.6, 1.6); xmFirework(new THREE.Vector3(S.x + rand(-30, 30), S.y + rand(45, 70), S.z + rand(-30, 30))); }
  // free ore line
  if (xm.oreCool > 0) xm.oreCool -= dt;
  if (xm.oreT > 0) { xm.oreT -= dt; if (jack.pos.distanceTo(xm.oreSpot) > 9) { xm.oreT = 0; toast('You left the line.', 2); } else if (xm.oreT <= 0) { jack.ore += XMC.freeOre; xm.oreCool = XMC.oreAgain; toast(`⛏️ "Merry Christmas!" The miners give you <b>${XMC.freeOre} FREE ORE</b>.`, 4); } }
  // Santa comes once
  if (!xm.santa && !cine && onEarthNow && dF < 120) { xm.santaT += dt; if (xm.santaT > XMC.santaAfter) { xm.santa = true; cine = { kind: 'xmsanta', t: 0, step: -1 }; setCine(true, 'Bells in the sky...'); } }
  if (xm.ship && xm.ship.visible && !cine && xm.shipSpot) { xm.ship.position.y += (xm.shipSpot.y + 6 - xm.ship.position.y) * Math.min(1, dt); }
  xmTV(time);
  { const H = ssTown(), today = new Date().getDate(); if (xm.santa && !cine && !sk.active && today <= 24 && xm.santaDay !== today && onEarthNow && Math.hypot(jack.pos.x - H.x, jack.pos.z - H.z) < 150) { xm.waitS = (xm.waitS || 0) + dt; if (xm.waitS > 8) { xm.waitS = 0; xm.santaDay = today; cine = { kind: 'xmsanta2', t: 0, step: -1 }; setCine(true, 'Bells in the sky again...'); } } }
  if (!cine || !cine.kind.startsWith('xm')) return;
  const T = (cine.t += dt), say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; }, J = jack.pos; jack.vel.set(0, 0, 0);
  if (cine.kind === 'xmsanta2') { const H = ssTown(), sl = xm.sleigh || (xm.sleigh = xmMakeSleigh());
    const u = Math.min(1, T / 9), from = new THREE.Vector3(H.x - 260, H.y + 90, H.z + 180), to = new THREE.Vector3(H.x + 260, H.y + 80, H.z - 180); sl.visible = T < 10; sl.position.lerpVectors(from, to, u); sl.lookAt(to.x, sl.position.y, to.z);
    xm.cam.set(H.x + 50, H.y + 30, H.z + 60); xm.look.set(T < 4 ? sl.position.x : H.x, T < 4 ? sl.position.y : H.y + 8, T < 4 ? sl.position.z : H.z);
    say(1, 'SANTA is back! This time he has presents for ALL the survivors.');
    if (T > 3 && T < 8 && Math.random() < dt * 4) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), new THREE.MeshLambertMaterial({ color: ['#c8102e', '#2a8a3a', '#3a6ac8'][Math.floor(Math.random() * 3)] })); b.position.copy(sl.position); scene.add(b); const a = rand(0, Math.PI * 2), r = rand(6, 30), x = H.x + Math.cos(a) * r, z = H.z + Math.sin(a) * r; (xm.drops = xm.drops || []).push({ b, to: new THREE.Vector3(x, heightAt(x, z) + 0.8, z), opened: false }); }
    if (xm.drops) for (const d of xm.drops) { if (!d.opened) d.b.position.lerp(d.to, Math.min(1, dt * 1.5)); if (T > 11 && !d.opened) { d.opened = true; scene.remove(d.b); const dv = xmDevice(Math.floor(Math.random() * 3)); dv.position.copy(d.to).add(new THREE.Vector3(0, -0.7, 0)); dv.scale.setScalar(1.6); scene.add(dv); xmFirework(d.to.clone().add(new THREE.Vector3(0, 12, 0))); } }
    say(5, 'Presents fall all over New Earth...');
    say(11, 'The survivors open them: new PHONES, GAME CONSOLES and TABLETS!');
    if (T > 16) { cine = null; setCine(false); xm.drops = []; sl.visible = false; toast(`🎅 Santa comes every day until December 24. ${24 - new Date().getDate()} more visits to go!`, 6); }
    return; }
  if (cine.kind === 'xmeat') { const st = xm.seat;
    if (T < 0.1) { J.set(st.x, st.y + 1, st.z); jack.group.rotation.y = Math.PI / 2; }
    xm.cam.set(st.x - 6, st.y + 4.5, st.z + 5); xm.look.set(st.x + 1.5, st.y + 1.6, st.z);
    if (!xm.eatFood) { xm.eatFood = makeMealMesh(['Burger', 'Waffle', 'Steak'][Math.floor(Math.random() * 3)]); xm.eatFood.scale.setScalar(0.7); xm.eatFood.position.set(st.x + 1.8, st.y + 1.75, st.z); scene.add(xm.eatFood); }
    xm.eatFood.scale.setScalar(Math.max(0.05, 0.7 * (1 - T / 5)));
    say(1, 'Everyone shares the food. Jack eats... and eats...');
    if (say(4, 'Jack&#39;s STAMINA goes all the way up.'.replace(/&#39;/g, '’'))) { jack.hunger = HUNGER.max; jack.health = jack.maxHealth; jack.fuel = jack.maxFuel; }
    if (T > 6) { cine = null; setCine(false); scene.remove(xm.eatFood); xm.eatFood = null; toast('🍽️ Stamina, health and jump pack FULL. Free food, Merry Christmas!', 4); }
    return; }
  if (cine.kind === 'xmsanta') { const sl = xm.sleigh || (xm.sleigh = xmMakeSleigh());
    const u = Math.min(1, T / 9), from = new THREE.Vector3(S.x - 300, S.y + 110, S.z - 200), to = new THREE.Vector3(S.x + 300, S.y + 90, S.z + 160); sl.visible = T < 10; sl.position.lerpVectors(from, to, u); sl.position.y += Math.sin(T * 2) * 3; sl.lookAt(to.x, sl.position.y, to.z);
    xm.cam.set(J.x - 8, J.y + 3, J.z + 10); xm.look.copy(T < 9 ? sl.position : new THREE.Vector3(J.x + 6, J.y, J.z + 4));
    say(1.5, 'It&#39;s SANTA&#39;S SLEIGH!'.replace(/&#39;/g, '’'));
    say(4, '"HO HO HO! Merry first Christmas of the universe, Jack!"');
    if (say(5, 'Santa drops a present...')) { const p = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), new THREE.MeshLambertMaterial({ color: '#c8102e' })); p.add(b); for (const r of [0, Math.PI / 2]) { const rb = new THREE.Mesh(new THREE.BoxGeometry(3.1, 3.1, 0.5), new THREE.MeshLambertMaterial({ color: '#ffd24a' })); rb.rotation.y = r; p.add(rb); } const bow = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.25, 6, 10), new THREE.MeshLambertMaterial({ color: '#ffd24a' })); bow.position.y = 1.8; p.add(bow); p.position.copy(sl.position); scene.add(p); xm.present = p; xm.drop = new THREE.Vector3(J.x + 6, heightAt(J.x + 6, J.z + 4) + 1.5, J.z + 4); }
    if (xm.present && T >= 5 && T < 9.5) { xm.present.position.lerp(xm.drop, Math.min(1, dt * 1.4)); xm.present.rotation.y += dt; }
    if (T >= 9.5 && xm.present) xm.present.position.copy(xm.drop);
    say(9.5, 'It lands right next to Jack. What could it be?');
    if (T > 12) { cine = null; setCine(false); sl.visible = false; toast('🎁 Press E (✋) by the present to open it!', 5); }
    return; }
  if (cine.kind === 'xmgift') { const P = xm.present;
    xm.cam.set(J.x - 14, J.y + 10, J.z + 16); xm.look.set(J.x + 40, J.y + 20, J.z - 10);
    if (T < 1.5) { xm.cam.set(P.position.x - 6, P.position.y + 3, P.position.z + 6); xm.look.copy(P.position); }
    if (say(1.5, 'The box bursts open!')) { flash(300); P.visible = false; for (let i = 0; i < 3; i++) xmFirework(P.position.clone().add(new THREE.Vector3(0, 6 + i * 4, 0))); xmParkShip(true); }
    if (T >= 1.5 && xm.ship) xm.ship.position.y += (xm.shipSpot.y + 6 - xm.ship.position.y) * Math.min(1, dt * 0.8);
    if (T >= 1.5) { xm.cam.set(J.x - 40, J.y + 30, J.z + 50); xm.look.copy(xm.ship.position); }
    say(3, 'A ship comes down from the sky...');
    say(6.5, 'It&#39;s JACK&#39;S OWN PLANET SHIP! His Christmas wish came true.'.replace(/&#39;/g, '’'));
    if (T > 10) { cine = null; setCine(false); xm.gift = true; toast('🚀 YOUR OWN PLANET SHIP is parked at the festival. Press E (✋) by it to fly to space.', 8); }
    return; }
}

// ---------------------------------------------------------------- THE WINTER OBBY (Patrick, Dec 18)
const ob = { built: false, active: false, won: false, plats: [], cp: null, start: null, B: 0, sweep: null, balls: [], ballT: 0, frigate: null, finish: null, told: false, sign: null, cam: new THREE.Vector3(), look: new THREE.Vector3() };
function obSpot() { if (ob.start) return ob.start; let best = null; for (let k = 0; k < 80; k++) { const s = spotIn('ice'); let ok = true; for (let x = -10; x <= 130; x += 20) if (biomeAt(s[0] + x, s[1]) !== 'ice') { ok = false; break; } if (ok) { best = s; break; } if (!best) best = s; } ob.start = new THREE.Vector3(best[0], heightAt(best[0], best[1]), best[1]); return ob.start; }
function obBuild() {
  ob.built = true; const S = obSpot(); let mx = -1e9; for (let x = 0; x <= 130; x += 4) for (let z = -10; z <= 10; z += 5) mx = Math.max(mx, heightAt(S.x + x, S.z + z)); ob.B = mx + OBC.height; const B = ob.B;
  const ice = new THREE.MeshLambertMaterial({ color: '#bfe8ff', flatShading: true }), snowM = new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), red = new THREE.MeshLambertMaterial({ color: '#d0202a' }), gold = new THREE.MeshLambertMaterial({ color: '#ffd24a' });
  const P = (x, z, w, d, kind = 'still', mat = snowM, extra = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), kind === 'melt' ? new THREE.MeshLambertMaterial({ color: '#9ad8ff', transparent: true, opacity: 0.9 }) : mat); const p = { m, x: S.x + x, z: S.z + z, w, d, top: B, kind, ox: S.x + x, oz: S.z + z, t: 0, ...extra }; m.position.set(p.x, B - 0.5, p.z); scene.add(m); ob.plats.push(p); return p; };
  ob.first = P(0, 0, 6, 6); ob.cps = [ob.first];
  // 1. ice stepping stones
  for (let i = 1; i <= 5; i++) P(i * 5.5, (i % 2 ? 1.5 : -1.5), 2.6, 2.6, 'still', ice);
  ob.cps.push(P(33, 0, 5, 5, 'still', snowM)); // checkpoint
  // 2. moving platforms
  P(40, 0, 3.5, 3.5, 'move', ice, { amp: 5, sp: 0.9, ph: 0 }); P(46.5, 0, 3.5, 3.5, 'move', ice, { amp: 5, sp: 0.9, ph: Math.PI });
  // 3. spinning candy cane sweeper
  const sp = P(55, 0, 9, 9, 'still', snowM); ob.sweep = { p: sp, a: 0, g: new THREE.Group() }; ob.sweep.g.position.set(sp.x, B + 1, sp.z); scene.add(ob.sweep.g);
  for (let k = 0; k < 9; k++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 8), k % 2 ? red : snowM); seg.rotation.z = Math.PI / 2; seg.position.x = -4 + k * 0.9 + 0.45; ob.sweep.g.add(seg); } const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.4, 10), red); ob.sweep.g.add(hub);
  ob.cps.push(P(63, 0, 4, 4, 'still', snowM));
  // 4. snowball bridge
  ob.bridge = P(73, 0, 14, 3, 'still', ice);
  ob.cps.push(P(84, 0, 4, 4, 'still', snowM));
  // 5. cracking ice blocks
  for (let i = 0; i < 5; i++) P(89 + i * 3.6, (i % 2 ? 1 : -1), 2.6, 2.6, 'melt');
  ob.cps.push(P(108, 0, 4, 4, 'still', snowM));
  // 6. present staircase to the finish
  for (let i = 0; i < 4; i++) { const p = P(112 + i * 3.4, 0, 2.8, 2.8, 'still', [red, gold, new THREE.MeshLambertMaterial({ color: '#2a8a3a' })][i % 3]); p.top = B + (i + 1) * 1.6; p.m.position.y = p.top - 0.5; p.m.scale.y = 1; }
  ob.finish = P(128, 0, 7, 7, 'still', gold); ob.finish.top = B + 7.4; ob.finish.m.position.y = ob.finish.top - 0.5;
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5, 0.2), new THREE.MeshLambertMaterial({ color: '#444' })); flag.position.set(ob.finish.x + 2.5, ob.finish.top + 2.5, ob.finish.z); scene.add(flag); const fl = xmSign('FINISH', 3.6, '#2a8a3a'); fl.position.set(ob.finish.x + 2.5, ob.finish.top + 4.3, ob.finish.z + 1.9); fl.rotation.y = Math.PI / 2; scene.add(fl);
  // start sign on the ground
  const sg = xmSign('WINTER OBBY', 7, '#3a6ac8'); sg.position.set(S.x - 6, S.y + 4, S.z + 6); scene.add(sg); const pole = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 0.3), new THREE.MeshLambertMaterial({ color: '#5a4030' })); pole.position.set(S.x - 6, S.y + 2, S.z + 6); scene.add(pole); ob.signPos = new THREE.Vector3(S.x - 6, S.y, S.z + 6);
  ob.cp = ob.first;
}
function obFloor(x, z, y) { if (!ob.built) return -1e9; let g = -1e9; for (const p of ob.plats) { if (!p.m.visible) continue; if (Math.abs(x - p.x) < p.w / 2 + 0.3 && Math.abs(z - p.z) < p.d / 2 + 0.3 && y >= p.top - 1.2 && p.top > g) { g = p.top; ob.on = p; } } return g; }
function obRespawn(msg) { const c = ob.cp; jack.pos.set(c.x, c.top + 1, c.z); jack.vel.set(0, 0, 0); if (msg) toast(msg, 2); }
function nearObSign() { return ob.built && !ob.active && !cine && !jack.inSpace && Math.hypot(jack.pos.x - ob.signPos.x, jack.pos.z - ob.signPos.z) < 7; }
function obEnter() { ob.active = true; ob.cp = ob.first; obRespawn(); toast('❄️ WINTER OBBY! Jump from block to block. No jump pack here. Fall and you go back to the last checkpoint.', 7); }
function makeFrigate() { // Patrick's FRIGATE: original look, long gray-white warship with a big front cannon and blue engines
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: OBC.frigateColor, flatShading: true }), d = new THREE.MeshLambertMaterial({ color: '#3a4250', flatShading: true }), gl = new THREE.MeshBasicMaterial({ color: OBC.frigateGlow });
  const B = (w, h, l, mm, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), mm); o.position.set(x, y, z); g.add(o); return o; };
  B(10, 5, 60, m, 0, 0, 0); B(7, 3, 46, d, 0, -3.5, -4); const nose = new THREE.Mesh(new THREE.ConeGeometry(6, 16, 4), m); nose.rotation.x = Math.PI / 2; nose.rotation.y = Math.PI / 4; nose.position.z = 38; g.add(nose);
  B(5, 6, 10, m, 0, 5, -12); B(4.6, 1, 0.3, gl, 0, 7, -6.9); for (const sx of [-1, 1]) { B(12, 1.2, 18, m, sx * 10, -1, -14); B(0.3, 1, 14, gl, sx * 5.2, 1, 4); }
  const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 18, 10), d); gun.rotation.x = Math.PI / 2; gun.position.set(0, 3.6, 22); g.add(gun); const tip = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), gl); tip.position.set(0, 3.6, 31); g.add(tip);
  for (const sx of [-3.5, 3.5]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.4, 4, 10), d); e.rotation.x = Math.PI / 2; e.position.set(sx, 0, -31); g.add(e); const f = new THREE.Mesh(new THREE.ConeGeometry(1.8, 7, 10), gl); f.rotation.x = -Math.PI / 2; f.position.set(sx, 0, -36); g.add(f); }
  scene.add(g); return g;
}
function updateObby(dt, time) {
  const onE = !jack.inSpace && !jack.inSea;
  if (!ob.built && onE && biomeAt(jack.pos.x, jack.pos.z) === 'ice') { const S = obSpot(); if (Math.hypot(jack.pos.x - S.x, jack.pos.z - S.z) < 300) obBuild(); }
  if (!ob.built) return;
  if (!ob.told && !ob.won && Math.hypot(jack.pos.x - ob.signPos.x, jack.pos.z - ob.signPos.z) < 60) { ob.told = true; toast('❄️ The WINTER OBBY is here! Press E (✋) at the blue sign to start. The prize: your own FRIGATE warship.', 7); }
  // moving platforms, sweeper, cracking ice, snowballs
  for (const p of ob.plats) { if (p.kind === 'move') { const nz = p.oz + Math.sin(time * p.sp + p.ph) * p.amp; if (ob.active && ob.on === p && Math.abs(jack.pos.y - p.top) < 0.3) jack.pos.z += nz - p.z; p.z = nz; p.m.position.z = nz; }
    if (p.kind === 'melt') { if (p.gone > 0) { p.gone -= dt; if (p.gone <= 0) { p.m.visible = true; p.t = 0; p.m.material.opacity = 0.9; } } else if (ob.active && ob.on === p && Math.abs(jack.pos.y - p.top) < 0.3 && Math.abs(jack.pos.x - p.x) < p.w / 2 + 0.3 && Math.abs(jack.pos.z - p.z) < p.d / 2 + 0.3) { p.t += dt; p.m.material.opacity = 0.9 - p.t / OBC.meltTime * 0.6; p.m.position.x = p.x + Math.sin(time * 60) * 0.06; if (p.t > OBC.meltTime) { p.m.visible = false; p.gone = 2.5; } } } }
  const sw2 = ob.sweep; sw2.a += dt * OBC.sweeperSpeed; sw2.g.rotation.y = sw2.a;
  if (ob.active && !cine) { const rx = jack.pos.x - sw2.p.x, rz = jack.pos.z - sw2.p.z, dx = Math.cos(-sw2.a), dz = Math.sin(-sw2.a), along = rx * dx + rz * dz, side = -rx * dz + rz * dx; if (Math.abs(jack.pos.y - (sw2.p.top + 0.5)) < 1.5 && Math.abs(along) < 4.2 && Math.abs(side) < 0.8) { jack.pos.x += -dz * Math.sign(side || 1) * 5 + rx * 0.4; jack.pos.z += dx * Math.sign(side || 1) * 5 + rz * 0.4; jack.vel.y = 6; toast('🍬 WHACK! The candy cane got you!', 1.5); } }
  ob.ballT -= dt; if (ob.active && ob.ballT <= 0) { ob.ballT = OBC.snowballEvery; const br = ob.bridge, m = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), new THREE.MeshLambertMaterial({ color: '#ffffff' })); const bx = br.x + rand(-6, 6); m.position.set(bx, br.top + 0.9, br.z - 8); scene.add(m); ob.balls.push({ m, life: 0 }); }
  for (let i = ob.balls.length - 1; i >= 0; i--) { const b = ob.balls[i]; b.life += dt; b.m.position.z += dt * 9; b.m.rotation.x += dt * 10; if (b.life > 1.2 && b.life < 2.0) b.m.position.y = ob.bridge.top + 0.9; else if (b.life >= 2.0) b.m.position.y -= dt * 20; if (ob.active && b.m.position.distanceTo(new THREE.Vector3(jack.pos.x, jack.pos.y + 0.9, jack.pos.z)) < 1.8) { jack.pos.z += 4; jack.vel.y = 5; toast('☃️ SPLAT! Dodge the rolling snowballs!', 1.5); } if (b.life > 4) { scene.remove(b.m); ob.balls.splice(i, 1); } }
  if (ob.active && !cine) {
    jack.fuel = 0; // no jump pack in the obby
    for (const c of ob.cps) if (c !== ob.cp && Math.abs(jack.pos.x - c.x) < c.w / 2 && Math.abs(jack.pos.z - c.z) < c.d / 2 && Math.abs(jack.pos.y - c.top) < 0.5 && ob.cps.indexOf(c) > ob.cps.indexOf(ob.cp)) { ob.cp = c; toast('🚩 CHECKPOINT!', 1.5); }
    if (jack.pos.y < ob.B - 6) obRespawn('❄️ You fell! Back to the checkpoint.');
    const f = ob.finish; if (Math.abs(jack.pos.x - f.x) < f.w / 2 && Math.abs(jack.pos.z - f.z) < f.d / 2 && Math.abs(jack.pos.y - f.top) < 0.6) { ob.active = false; cine = { kind: 'obwin', t: 0, step: -1 }; setCine(true, 'YOU BEAT THE WINTER OBBY!'); }
    if (Math.hypot(jack.pos.x - ob.start.x - 64, jack.pos.z - ob.start.z) > 120) { ob.active = false; }
  }
  if (ob.frigate && !cine && ob.won) { ob.frigate.position.y += Math.sin(time * 0.6) * dt * 0.8; }
  if (!cine || !cine.kind.startsWith('ob')) return;
  const T = (cine.t += dt), say = (at, txt) => { if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); return true; } return false; }, J = jack.pos; jack.vel.set(0, 0, 0);
  if (cine.kind === 'obwin') { const f = ob.finish;
    if (T < 0.1) { J.set(f.x, f.top, f.z); for (let i = 0; i < 3; i++) xmFirework(new THREE.Vector3(f.x + rand(-10, 10), f.top + 20 + i * 5, f.z + rand(-10, 10))); }
    if (!ob.frigate) { ob.frigate = makeFrigate(); ob.frigate.position.set(f.x - 220, f.top + 60, f.z); ob.frigate.rotation.y = Math.PI / 2; }
    const F = ob.frigate;
    if (T < 9) { F.position.x += (f.x - 40 - F.position.x) * Math.min(1, dt * 0.6); F.position.y += (f.top + 30 - F.position.y) * Math.min(1, dt * 0.6); xm.cam.set(f.x + 30, f.top + 12, f.z + 75); xm.look.set(F.position.x, F.position.y, F.position.z); ob.cam.copy(xm.cam); ob.look.copy(xm.look); }
    say(2, 'The prize flies in...');
    say(4.5, 'YOUR OWN FRIGATE! A warship made to conquer enemy planets.');
    if (say(8, 'Its big cannon can destroy a tripod in ONE shot...')) { const tip = F.localToWorld(new THREE.Vector3(0, 3.6, 31)); flash(80); xmFirework(tip.clone().add(new THREE.Vector3(0, 10, 0))); }
    say(11, '...but not now. It is WINTERFEST.');
    if (T >= 9 && T < 14) { ob.cam.set(f.x + 10, f.top + 8, f.z + 60); ob.look.set(F.position.x, F.position.y, F.position.z); }
    // presents for friends
    if (say(14, 'What does Jack give his friends?')) { ob.gifts = []; const names = [['COOPER', '#c8102e'], ['7278', '#2a8a3a'], ['KONNIE', '#3a6ac8']]; names.forEach(([n, c], i) => { const gb = new THREE.Group(); const bx = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), new THREE.MeshLambertMaterial({ color: c })); gb.add(bx); const tag = xmSign(n, 2.4, '#222'); tag.position.y = 1.4; gb.add(tag); gb.position.set(f.x - 2 + i * 2, f.top + 0.7, f.z + 2); scene.add(gb); ob.gifts.push(gb); }); }
    if (T >= 14) { ob.cam.set(f.x + 2, f.top + 4, f.z + 9); ob.look.set(f.x, f.top + 1, f.z + 2); }
    say(15.5, 'Cooper gets a new helmet. 7278 gets a shiny winter paint job.');
    say(19, 'And his Konnie gets a tiny rocket of its own.');
    if (say(22.5, 'Then the frigate flies up to join the fleet in space.')) { ob.gifts && ob.gifts.forEach(g => scene.remove(g)); }
    if (T >= 22.5) { F.position.y += dt * 60; ob.cam.set(f.x + 30, f.top + 10, f.z + 30); ob.look.copy(F.position); }
    if (T > 27) { cine = null; setCine(false); ob.won = true; F.position.set(60, SPACE_Y + 70, -80); F.rotation.y = 0.8; jack.samples += 50; toast('🚀 You won YOUR OWN FRIGATE! It waits in space by the station. +50 samples. Merry Winterfest!', 9); }
    return; }
}

// ---------------------------------------------------------------- SKI RACES (Patrick, Dec 18)
const sk = { built: false, active: false, C: null, peak: null, dir: null, perp: null, L: 0, W: 40, s: 0, u: 0, v: 0, t: 0, gates: [], snowmen: [], balls: [], missed: 0, best: 0, stun: 0, lift: null, told: false };
function skCone(x, z) { const r = Math.hypot(x - sk.C.x, z - sk.C.z); return SKC.height * (1 - r / SKC.radius); }
function skCenter(s) { const w = Math.sin(s * 0.012) * 50; return new THREE.Vector3(sk.peak.x + sk.dir.x * s + sk.perp.x * w, 0, sk.peak.z + sk.dir.z * s + sk.perp.z * w); }
function skPoint(s, u) { const c = skCenter(s); c.x += sk.perp.x * u; c.z += sk.perp.z * u; c.y = skCone(c.x, c.z) + 0.4; return c; }
function skBuild() {
  sk.built = true; const S = obSpot(), d = Math.hypot(S.x, S.z) || 1; sk.C = new THREE.Vector3(S.x / d * 960, 0, S.z / d * 960); sk.dir = new THREE.Vector3(-S.x / d, 0, -S.z / d); sk.perp = new THREE.Vector3(-sk.dir.z, 0, sk.dir.x);
  sk.peak = sk.C.clone().addScaledVector(sk.dir, 18); sk.L = SKC.radius - 40;
  const mt = new THREE.Mesh(new THREE.ConeGeometry(SKC.radius, SKC.height, 48, 8), new THREE.MeshLambertMaterial({ color: '#eef4fa', flatShading: true })); mt.position.set(sk.C.x, SKC.height / 2, sk.C.z); scene.add(mt);
  const rock = new THREE.MeshLambertMaterial({ color: '#7a7f88', flatShading: true }); for (let i = 0; i < 26; i++) { const a = rand(0, Math.PI * 2), r = rand(80, SKC.radius - 40), x = sk.C.x + Math.cos(a) * r, z = sk.C.z + Math.sin(a) * r; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(8, 20), 0), rock); m.position.set(x, skCone(x, z), z); scene.add(m); }
  // clouds around the middle of the mountain
  const cl = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + rand(-0.05, 0.05), r = SKC.radius * 0.55 + rand(-20, 40), c = new THREE.Mesh(new THREE.SphereGeometry(rand(25, 45), 8, 6), cl); c.scale.y = 0.35; c.position.set(sk.C.x + Math.cos(a) * r, SKC.height * 0.5 + rand(-8, 8), sk.C.z + Math.sin(a) * r); scene.add(c); }
  // the ski run (a ribbon of smooth blue snow)
  const N = 160, pos = [], idx = []; for (let i = 0; i <= N; i++) { const s = i / N * sk.L; for (const u of [-sk.W / 2, sk.W / 2]) { const p = skPoint(s, u); pos.push(p.x, p.y - 0.25, p.z); } if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const run = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: '#d4ecff', side: THREE.DoubleSide })); scene.add(run);
  // gates
  const red = new THREE.MeshLambertMaterial({ color: '#e0202a' }), blue = new THREE.MeshLambertMaterial({ color: '#2a5ae0' });
  for (let i = 0; i < SKC.gates; i++) { const s = 50 + i * (sk.L - 90) / SKC.gates, u = rand(-12, 12), g = new THREE.Group(), m = i % 2 ? red : blue; for (const du of [-4, 4]) { const p = skPoint(s, u + du), pole = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4, 0.4), m); pole.position.set(p.x, p.y + 2, p.z); g.add(pole); const fl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 1.6), m); fl.position.set(p.x, p.y + 3.4, p.z); g.add(fl); } const a = skPoint(s, u - 4), b = skPoint(s, u + 4), ban = new THREE.Mesh(new THREE.BoxGeometry(8, 0.8, 0.2), m); ban.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 4.2, (a.z + b.z) / 2); ban.lookAt(ban.position.clone().add(sk.dir)); g.add(ban); scene.add(g); sk.gates.push({ s, u, g, done: false }); }
  // SNOWMAN TITANS
  const sn = new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), coal = new THREE.MeshBasicMaterial({ color: '#111' }), carrot = new THREE.MeshLambertMaterial({ color: '#ff8a1a' }), stick = new THREE.MeshLambertMaterial({ color: '#6a4426' });
  for (let i = 0; i < SKC.snowmen; i++) { const s = 110 + i * (sk.L - 160) / SKC.snowmen, side = i % 2 ? 1 : -1, u = side * 14, g = new THREE.Group(); const p = skPoint(s, u); g.position.copy(p); scene.add(g);
    [[5, 5], [3.6, 12.5], [2.6, 18.5]].forEach(([r, y]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), sn); b.position.y = y; g.add(b); });
    for (const sx of [-0.9, 0.9]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 4), coal); e.position.set(sx, 19.2, 2.3); g.add(e); } const nose = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.4, 8), carrot); nose.rotation.x = Math.PI / 2; nose.position.set(0, 18.5, 3.6); g.add(nose);
    const arm = new THREE.Group(); arm.position.set(side * -3.4, 13, 0); g.add(arm); const st = new THREE.Mesh(new THREE.BoxGeometry(9, 0.6, 0.6), stick); st.position.x = side * -4.5; arm.add(st);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 2.6, 12), coal); hat.position.y = 21.8; g.add(hat);
    g.lookAt(skPoint(s - 40, 0)); sk.snowmen.push({ s, u, g, arm, side, cool: 0 }); }
  // start sign + ski lift at the bottom
  const B = skPoint(sk.L, 0); sk.lift = new THREE.Vector3(B.x + sk.dir.x * 10, 0, B.z + sk.dir.z * 10); sk.lift.y = heightAt(sk.lift.x, sk.lift.z);
  const sg = xmSign('SKI RACES - SKI LIFT', 9, '#e0202a'); sg.position.set(sk.lift.x, sk.lift.y + 4.5, sk.lift.z); sg.lookAt(sk.lift.x - sk.dir.x, sk.lift.y + 4.5, sk.lift.z - sk.dir.z); scene.add(sg);
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.5, 0.4), stick); pole.position.set(sk.lift.x, sk.lift.y + 2.2, sk.lift.z); scene.add(pole);
  const fin = skPoint(sk.L - 6, 0), fb = new THREE.Mesh(new THREE.BoxGeometry(sk.W, 1.2, 0.4), new THREE.MeshLambertMaterial({ color: '#2a8a3a' })); fb.position.set(fin.x, fin.y + 6, fin.z); fb.lookAt(fb.position.clone().add(sk.dir)); scene.add(fb);
  if (!sk.hud) { const d = document.createElement('div'); Object.assign(d.style, { position: 'fixed', top: '64px', left: '50%', transform: 'translateX(-50%)', padding: '4px 12px', background: 'rgba(0,0,0,0.6)', color: '#fff', font: 'bold 16px sans-serif', borderRadius: '8px', display: 'none', zIndex: 20, textAlign: 'center' }); document.body.appendChild(d); sk.hud = d; }
}
function nearSkiLift() { return sk.built && !sk.active && !cine && !jack.inSpace && Math.hypot(jack.pos.x - sk.lift.x, jack.pos.z - sk.lift.z) < 8; }
function skStart() { if (piloting) exitMech(); sk.active = true; sk.s = 2; sk.u = 0; sk.v = 4; sk.t = 0; sk.missed = 0; sk.stun = 0; sk.gates.forEach(g => { g.done = false; g.g.visible = true; }); sk.count = 3; toast('🎿 The ski lift takes you to the TOP, above the clouds! Steer left/right, hold sprint to tuck, back to brake.', 6); }
function skEnd(win) { sk.active = false; if (sk.hud) sk.hud.style.display = 'none'; const p = skPoint(sk.L, 0); jack.pos.set(sk.lift.x + sk.perp.x * 6, sk.lift.y + 1, sk.lift.z + sk.perp.z * 6); jack.vel.set(0, 0, 0);
  if (win) { const T = sk.t + sk.missed * SKC.missPenalty, nb = !sk.best || T < sk.best; if (nb) sk.best = T; jack.samples += SKC.prize; toast(`🏁 FINISH! Time <b>${T.toFixed(1)} s</b> (${sk.missed} gates missed, +${SKC.missPenalty} s each). ${nb ? '🏆 NEW BEST!' : `Best: ${sk.best.toFixed(1)} s`} +${SKC.prize} samples.`, 9); } }
function skUpdate(dt, time) { // runs instead of normal walking while skiing
  let mx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + touch.mx, mz = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0) + touch.my; const tuck = keys.ShiftLeft || keys.ShiftRight || touch.sprint;
  if (sk.count > 0) { sk.count -= dt; sk.hud.style.display = 'block'; sk.hud.innerHTML = `🎿 READY... ${Math.ceil(sk.count)}`; const p = skPoint(sk.s, sk.u); jack.pos.copy(p); return; }
  sk.t += dt; if (sk.stun > 0) sk.stun -= dt;
  const cap = SKC.topSpeed * (tuck ? 1 : 0.75); sk.v += (9 * (tuck ? 1.3 : 1) - (mz > 0.3 ? 20 : 0)) * dt; sk.v = Math.max(4, Math.min(cap, sk.v)); if (sk.v > cap) sk.v -= 12 * dt;
  if (sk.stun <= 0) sk.u += mx * 18 * dt;
  if (Math.abs(sk.u) > sk.W / 2 - 1) { sk.u = Math.sign(sk.u) * (sk.W / 2 - 1); sk.v *= 1 - dt * 2; }
  const s0 = sk.s; sk.s += sk.v * dt; const p = skPoint(sk.s, sk.u), ahead = skPoint(sk.s + 3, sk.u); jack.pos.copy(p); jack.vel.set(0, 0, 0); jack.onGround = true; jack.yaw = Math.atan2(ahead.x - p.x, ahead.z - p.z); camYaw = jack.yaw + Math.PI;
  for (const g of sk.gates) if (!g.done && s0 < g.s && sk.s >= g.s) { g.done = true; if (Math.abs(sk.u - g.u) < 4.2) { toast('✅ GATE!', 0.8); } else { sk.missed++; toast(`❌ Missed a gate! +${SKC.missPenalty} s`, 1.2); } }
  for (const m of sk.snowmen) { const ds = m.s - sk.s; m.arm.rotation.z = Math.sin(time * 2.5 + m.s) * 0.6; m.cool -= dt;
    if (ds < 70 && ds > 15 && m.cool <= 0) { m.cool = 2.2; const from = m.g.position.clone().add(new THREE.Vector3(0, 14, 0)), tgt = skPoint(sk.s + sk.v * 1.4, sk.u + rand(-3, 3)); const b = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), new THREE.MeshLambertMaterial({ color: '#ffffff' })); b.position.copy(from); scene.add(b); sk.balls.push({ m: b, from, tgt, t: 0, dur: 1.4 }); }
    if (Math.abs(ds) < 4 && Math.abs(sk.u - m.u) < 7 && sk.stun <= 0) { sk.stun = 1.2; sk.v *= 0.25; sk.u += -Math.sign(m.u) * 6; roarShake = 1; toast('☃️ WHAM! A SNOWMAN TITAN swatted you!', 1.5); } }
  for (let i = sk.balls.length - 1; i >= 0; i--) { const b = sk.balls[i]; b.t += dt; const k = Math.min(1, b.t / b.dur); b.m.position.lerpVectors(b.from, b.tgt, k); b.m.position.y += Math.sin(k * Math.PI) * 18; if (k >= 1) { if (b.m.position.distanceTo(jack.pos) < 3.5 && sk.stun <= 0) { sk.stun = 0.8; sk.v *= 0.4; toast('☃️ SPLAT! Hit by a giant snowball!', 1.2); } scene.remove(b.m); sk.balls.splice(i, 1); } }
  const T = sk.t + sk.missed * SKC.missPenalty, gl = sk.gates.filter(g => !g.done).length; sk.hud.style.display = 'block'; sk.hud.innerHTML = `🎿 ${T.toFixed(1)} s · speed ${Math.round(sk.v * 2.2)} · gates left ${gl}${sk.best ? ` · best ${sk.best.toFixed(1)} s` : ''}`;
  if (sk.s >= sk.L - 4) skEnd(true);
}
function skCamera() { const back = skPoint(sk.s - 14, sk.u * 0.8); camera.position.set(back.x, back.y + 6, back.z); const f = skPoint(sk.s + 20, sk.u); camera.lookAt(f.x, f.y + 1, f.z); sun.position.set(jack.pos.x + 80, jack.pos.y + 140, jack.pos.z + 40); sun.target.position.copy(jack.pos); }
function updateSki(dt, time) {
  if (!sk.built && !jack.inSpace) { const S = obSpot(); if (S && Math.hypot(jack.pos.x, jack.pos.z) > 200 && biomeAt(jack.pos.x, jack.pos.z) === 'ice') skBuild(); }
  if (sk.built && !sk.told && !sk.active && Math.hypot(jack.pos.x - sk.lift.x, jack.pos.z - sk.lift.z) < 70) { sk.told = true; toast('🎿 SKI RACES! Press E (✋) at the red SKI LIFT sign to ride to the top of the giant mountain.', 7); }
  if (sk.active && (jack.dead || cine)) skEnd(false);
}

// ---------------------------------------------------------------- THE TRIPODS WAKE UP (Patrick, Dec 14)
const wk = { stage: 0, waitT: 0, tris: [], crawlers: [], caps: [], portal: null, px: -260, pz: 280, msgT: 0, hardin: null };
function makeSharpTri() {
  const g = new THREE.Group(), body = new THREE.MeshLambertMaterial({ color: '#4a4f5a', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#22252c', flatShading: true });
  const head = new THREE.Group(); head.position.y = 30; g.add(head);
  const hull = new THREE.Mesh(new THREE.SphereGeometry(6, 10, 8), body); hull.scale.set(1, 0.55, 1.3); head.add(hull);
  const spike = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 4), dark); spike.rotation.x = -2.2; spike.position.set(0, 2.5, -6.5); head.add(spike); // the SHARP BACK
  for (const sx of [-1.8, 0, 1.8]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff3b0' })); l.position.set(sx, 0.3, 7.6); head.add(l); } // 3 lights, all in front
  const legs = []; for (let i = 0; i < 3; i++) { const a = i * 2.1, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 32, 6), i % 2 ? body : dark); leg.position.set(Math.cos(a) * 6, 15, Math.sin(a) * 6); leg.rotation.set(Math.sin(a) * 0.38, 0, -Math.cos(a) * 0.38); g.add(leg); legs.push(leg); }
  const shield = new THREE.Mesh(new THREE.SphereGeometry(13, 14, 10), new THREE.MeshBasicMaterial({ color: '#7fe9ff', wireframe: true, transparent: true, opacity: 0.35 })); head.add(shield);
  scene.add(g); return { g, head, shield, legs, pos: g.position, yaw: 0, shieldHits: WK.shieldHits, dead: false, deadT: 0, cool: rand(1, 3), capT: rand(5, WK.capsuleEvery), goal: null };
}
function makeWkCrawler(x, z) {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: '#3a2a1a', flatShading: true }), eye = new THREE.MeshBasicMaterial({ color: '#ff3a3a' });
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 2.4), m); b.position.y = 1; g.add(b);
  for (const sx of [-0.3, 0.3]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 4), eye); e.position.set(sx, 1.2, 1.25); g.add(e); }
  const legs = []; for (let i = 0; i < 6; i++) { const sx = i < 3 ? -1 : 1, leg = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 0.15), m); leg.position.set(sx * 1.2, 0.6, -0.8 + (i % 3) * 0.8); leg.rotation.z = sx * 0.5; g.add(leg); legs.push(leg); } // SIX legs
  g.position.set(x, heightAt(x, z), z); scene.add(g); return { g, legs, pos: g.position, hp: WK.crawlerHealth, dead: false, bite: 0, t: rand(0, 6) };
}
function startWaking() {
  if (wk.stage === 1 || wk.stage === 2 || wk.stage === 3) return; wk.stage = 1;
  if (jack.inSpace) jack.inSpace = false; jack.pos.set(20, heightAt(20, 60) + 2, 60); jack.vel.set(0, 0, 0);
  wk.broadcast = false; wk.bT = 0; wk.airT = 12; wk.spawnT = 30;
  wk.tris.forEach(t => { tzHideIK(t); scene.remove(t.g); }); wk.crawlers.forEach(c => scene.remove(c.g)); wk.tris = []; wk.crawlers = [];
  for (let i = 0; i < WK.tripods; i++) { const t = makeSharpTri(), a = i * 2.1 + 0.5, x = Math.cos(a) * 170, z = Math.sin(a) * 170; t.pos.set(x, heightAt(x, z), z); wk.tris.push(t); }
  if (!wk.portal) { const g = new THREE.Group(), y = heightAt(wk.px, wk.pz), ringM = new THREE.MeshLambertMaterial({ color: '#3a3a44', flatShading: true });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(10, 1.6, 8, 28), ringM); ring.position.y = 12; g.add(ring);
    const fill = new THREE.Mesh(new THREE.CircleGeometry(9, 28), new THREE.MeshBasicMaterial({ color: '#111118', side: THREE.DoubleSide, transparent: true, opacity: 0.8 })); fill.position.y = 12; g.add(fill); wk.fill = fill;
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 2), ringM); p.position.set(sx * 9, 1, 0); g.add(p); }
    g.position.set(wk.px, y, wk.pz); scene.add(g); wk.portal = g; }
  wk.fill.material.color.set('#111118');
  cine = { kind: 'waking', t: 0, step: -1 }; setCine(true, 'They thought the tripods were gone...');
}
function hitWK(b) {
  if (wk.stage !== 2) return false; const p = b.mesh.position;
  for (const c of wk.crawlers) if (!c.dead && p.distanceTo(tmp.set(c.pos.x, c.pos.y + 1, c.pos.z)) < 2) { c.hp -= b.dmg; if (c.hp <= 0) { c.dead = true; boom(p.clone(), 1.5); scene.remove(c.g); } return true; }
  for (const t of wk.tris) { if (t.dead) continue; const hp = t.head.getWorldPosition(new THREE.Vector3());
    if (p.distanceTo(hp) < 14) {
      if (t.shieldHits > 0) { t.shieldHits--; boom(p.clone(), 3); t.shield.material.opacity = 0.1 + 0.25 * t.shieldHits / WK.shieldHits; toast(t.shieldHits > 0 ? `🛡️ ANTI-TRIPOD SHIELD CANNON hit! Shield: ${t.shieldHits} more` : '🛡️ SHIELD DOWN! Hit it again to call in the NUKE!', 3); if (t.shieldHits <= 0) t.shield.visible = false; }
      else { t.dead = true; t.deadT = 0; tzHideIK(t); t.legs.forEach(l => l.visible = true); flash(400); roarShake = 2; for (let i = 0; i < 6; i++) boom(hp.clone().add(new THREE.Vector3(rand(-10, 10), rand(-6, 10), rand(-10, 10))), 14); const left = wk.tris.filter(t => !t.dead).length; jack.samples += 8; toast(left ? `☢️ NUKE! The tripod is gone. ${left} left.` : '☢️ NUKE! All the tripods are gone. Get to the PORTAL (purple dot)!', 6); }
      return true; } }
  return false;
}
function nearWKPortal() { return wk.stage === 2 && !jack.inSpace && (wk.broadcast || wk.tris.every(t => t.dead)) && Math.hypot(jack.pos.x - wk.px, jack.pos.z - wk.pz) < 14; }
function updateWaking(dt, time) {
  wk.msgT -= dt;
  if (wk.stage === 0 && es.stage === 3 && started && !cine) { wk.waitT += dt; if (wk.waitT > WK.arrivesAfter) startWaking(); }
  if (cine && cine.kind === 'waking') { const T = (cine.t += dt), lines = [[3, 'But they only SLEPT... for 100 years. Now they are AWAKE.'], [7, 'The bombs hit 3 days ago. Everyone else is sleeping. Tripods wander everywhere.'], [11, 'These ones are different: a SHARP BACK and 3 LIGHTS in front. Their capsules carry CRAWLERS: six legs, and they eat anything.'], [16, 'From the antimatter war we made the ANTI-TRIPOD SHIELD CANNON. It puts down the shield... then a NUKE finishes them.'], [21, 'There is a PORTAL to another world, untouched by the war. That is where we need to go.']];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); if (at === 3) { roarShake = 1.2; playSiren && playSiren(); } }
    if (T > 25) { cine = null; setCine(false); wk.stage = 2; toast('🛡️ Your blaster is now the ANTI-TRIPOD SHIELD CANNON. 3 hits drop a shield, 1 more calls the NUKE. Beat the 3 tripods, then go to the PORTAL!', 9); } return; }
  if (cine && cine.kind === 'wkportal') { const T = (cine.t += dt);
    if (T > 3 && cine.step < 3) { cine.step = 3; setCine(true, 'HARDIN: "I&#39;ve got it. Powering it up now."'.replace(/&#39;/g, '’')); }
    if (T > 3) wk.fill.material.color.setHSL(0.45 + Math.sin(T * 3) * 0.05, 0.9, Math.min(0.6, (T - 3) * 0.15));
    if (T > 7 && cine.step < 7) { cine.step = 7; setCine(true, 'The PORTAL is ON. On the other side: a world with NO tripods, untouched by the war.'); flash(300); }
    if (T > 11 && cine.step < 11) { cine.step = 11; setCine(true, 'TO BE CONTINUED...'); }
    if (T > 15) { cine = null; setCine(false); wk.stage = 3; jack.samples += 30; toast('🌀 HARDIN powered the PORTAL! +30 samples.', 8); } return; }
  if (wk.stage !== 2) return;
  // ANTI-TRIPOD AIRSTRIKES: 5 nukes. Great on crawlers, but they can't get through a shield.
  wk.airT = (wk.airT ?? 12) - dt;
  if (wk.airT <= 0 && wk.crawlers.length) { wk.airT = 20; let bounced = false;
    const spots = wk.crawlers.slice(0, 5).map(c => [c.pos.x, c.pos.z]); while (spots.length < 5) spots.push([jack.pos.x + rand(-40, 40), jack.pos.z + rand(-40, 40)]);
    spots.forEach(([x, z], i) => setTimeout(() => { const y = heightAt(x, z); boom(new THREE.Vector3(x, y + 2, z), 12); roarShake = Math.max(roarShake, 0.6);
      for (const c of wk.crawlers) if (!c.dead && Math.hypot(c.pos.x - x, c.pos.z - z) < 12) { c.dead = true; scene.remove(c.g); }
      for (const t of wk.tris) if (!t.dead && t.shieldHits > 0 && Math.hypot(t.pos.x - x, t.pos.z - z) < 25) bounced = true; }, i * 350));
    flash(150); toast('✈️ ANTI-TRIPOD AIRSTRIKE! 5 NUKES on the crawlers!', 4);
    setTimeout(() => { if (bounced) toast('🛡️ The airstrike bounced off a tripod shield. Only the SHIELD CANNON can get through.', 4); }, 2000); }
  // EMERGENCY BROADCAST FROM 8272: the portal is ready, and tripods keep spawning
  wk.bT = (wk.bT || 0) + dt;
  if (!wk.broadcast && wk.bT > 40) { wk.broadcast = true; playSiren && playSiren();
    const msgs = ['📻 EMERGENCY BROADCAST FROM 8272: Everybody get to the PORTAL. The portal is READY.', '📻 Don&#39;t stay on the surface. TRIPODS ARE SPAWNING. Get here NOW.'.replace(/&#39;/g, '’'), `📻 Coordinates: X ${wk.px}, Z ${wk.pz} (the purple dot on the radar).`];
    msgs.forEach((m, i) => setTimeout(() => toast(m, 5), i * 5200)); }
  if (wk.broadcast && (wk.spawnT = (wk.spawnT ?? 30) - dt) <= 0 && wk.tris.filter(t => !t.dead).length < 5) { wk.spawnT = 35; const [x, z] = randLand(120), t = makeSharpTri(); t.pos.set(x, heightAt(x, z), z); wk.tris.push(t); toast('🔺 Another TRIPOD is spawning!', 3); }
  for (const t of wk.tris) {
    if (t.dead) { t.deadT += dt; t.g.position.y -= dt * 6; t.g.rotation.z = Math.min(1.3, t.deadT); if (t.deadT > 6) t.g.visible = false; continue; }
    if (!t.goal || Math.hypot(t.goal[0] - t.pos.x, t.goal[1] - t.pos.z) < 10) t.goal = Math.hypot(jack.pos.x - t.pos.x, jack.pos.z - t.pos.z) < 160 ? [jack.pos.x, jack.pos.z] : randLand(80);
    const dx = t.goal[0] - t.pos.x, dz = t.goal[1] - t.pos.z, d = Math.hypot(dx, dz) || 1; t.pos.x += dx / d * 7 * dt; t.pos.z += dz / d * 7 * dt; t.pos.y = heightAt(t.pos.x, t.pos.z); t.yaw = Math.atan2(dx, dz); t.g.rotation.y = t.yaw;
    tzWalk(t, dt); // legs bend at the knees and step one at a time, like the Tri Zone tripods (KBS)
    const dj = Math.hypot(jack.pos.x - t.pos.x, jack.pos.z - t.pos.z);
    if (!jack.dead && !jack.inSpace && dj < 120 && (t.cool -= dt) <= 0) { t.cool = WK.shotEvery; enemyShot(t.head.getWorldPosition(new THREE.Vector3()), jack.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 90, '#ff3030', 0.7, WK.laserDamage); }
    if (!jack.dead && !jack.inSpace && dj < 160 && (t.capT -= dt) <= 0) { t.capT = WK.capsuleEvery; const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 3, 8), new THREE.MeshLambertMaterial({ color: '#555a66' })); cap.position.copy(t.head.getWorldPosition(new THREE.Vector3())); scene.add(cap); wk.caps.push({ m: cap, to: [jack.pos.x + rand(-12, 12), jack.pos.z + rand(-12, 12)], t: 0 }); toast('⚠️ A CAPSULE! Crawlers are coming out!', 3); }
  }
  for (let i = wk.caps.length - 1; i >= 0; i--) { const c = wk.caps[i]; c.t += dt; const f = Math.min(1, c.t / 2); c.m.position.x += (c.to[0] - c.m.position.x) * f * 0.1; c.m.position.z += (c.to[1] - c.m.position.z) * f * 0.1; c.m.position.y -= dt * 18;
    const gy = heightAt(c.m.position.x, c.m.position.z); if (c.m.position.y <= gy + 1.5) { boom(c.m.position.clone(), 3); for (let k = 0; k < WK.crawlersPerCapsule; k++) wk.crawlers.push(makeWkCrawler(c.m.position.x + rand(-3, 3), c.m.position.z + rand(-3, 3))); scene.remove(c.m); wk.caps.splice(i, 1); } }
  for (const c of wk.crawlers) { if (c.dead) continue; c.t += dt * 12; const dx = jack.pos.x - c.pos.x, dz = jack.pos.z - c.pos.z, d = Math.hypot(dx, dz);
    if (d > 1.8 && d < 200) { c.pos.x += dx / d * 11 * dt; c.pos.z += dz / d * 11 * dt; } c.pos.y = heightAt(c.pos.x, c.pos.z); c.g.rotation.y = Math.atan2(dx, dz); c.legs.forEach((l, i) => { l.rotation.x = Math.sin(c.t + i) * 0.5; });
    if (d < 2.5 && !jack.dead && !jack.inSpace && (c.bite -= dt) <= 0) { c.bite = 1; hurtJack(WK.crawlerBite); } }
  wk.crawlers = wk.crawlers.filter(c => !c.dead);
}

// ---------------------------------------------------------------- GET JACK BACK: the evil Starzilla (Patrick, Dec 13)
const es = { stage: 0, waitT: 0, boss: null, cool: 2, stompT: 4, msgT: 0, saved: null, papers: [] };
function trooperLook(on) {
  if (on) { es.saved = { suit: jack.mats.suit.color.getHex(), armor: jack.mats.armor.color.getHex(), visor: jack.mats.visor.color.getHex() }; jack.mats.suit.color.set('#4a5d3a'); jack.mats.armor.color.set('#3d4f30'); jack.mats.visor.color.set('#59c8ff'); }
  else if (es.saved) { jack.mats.suit.color.setHex(es.saved.suit); jack.mats.armor.color.setHex(es.saved.armor); jack.mats.visor.color.setHex(es.saved.visor); es.saved = null; }
}
function startEvilStar() {
  if (es.stage === 1 || es.stage === 2) return; es.stage = 1;
  if (jack.inSpace) { jack.inSpace = false; } jack.pos.set(20, heightAt(20, 60) + 2, 60); jack.vel.set(0, 0, 0); jack.group.visible = true;
  if (es.boss) scene.remove(es.boss.g); const B = makePGFoe('star'); B.g.scale.setScalar(ES.size); B.hp = B.max = ES.health; B.size = 8 * ES.size; const x = 160, z = -160; B.pos.set(x, heightAt(x, z), z); es.boss = B;
  trooperLook(true);
  cine = { kind: 'esmsg', t: 0, step: -1 }; setCine(true, '📡 "Hey, it&#39;s me. It&#39;s serious."'.replace(/&#39;/g, '’'));
}
function hitES(b) {
  if (es.stage !== 2 || !es.boss || es.boss.dead) return false; const B = es.boss, p = b.mesh.position;
  if (Math.hypot(p.x - B.pos.x, p.z - B.pos.z) < 22 && p.y < B.pos.y + 75) { B.hp -= b.dmg; boom(p.clone(), 2);
    if (B.hp <= 0) { B.dead = true; cine = { kind: 'esend', t: 0, step: -1 }; setCine(true, 'The evil Starzilla falls...'); playRoar(1.3); roarShake = 2; }
    else if (es.msgT <= 0) { es.msgT = 5; toast(`⭐ Evil Starzilla: ${Math.round(B.hp / B.max * 100)}%`, 2); }
    return true; }
  return false;
}
function updateEvilStar(dt, time) {
  es.msgT -= dt;
  if (es.stage === 0 && ut.stage === 3 && started && !cine) { es.waitT += dt; if (es.waitT > ES.arrivesAfter) startEvilStar(); }
  const B = es.boss; if (!B) return;
  if (cine && cine.kind === 'esmsg') { const T = (cine.t += dt), lines = [[3, 'To the troopers of the SS MANILA SQUAD: something happened to our commander, JACK COOPER.'], [7.5, 'He was shredded into PAPER. And Starzilla SWALLOWED the paper... Jack&#39;s AND Cooper&#39;s. It did not chew.'], [12.5, 'Starzilla has gone EVIL. But the good news: he might still be ALIVE in there. Not confirmed yet.'], [17, 'You are a TROOPER now. We might have to just... defeat Starzilla. Let&#39;s go.']];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt.replace(/&#39;/g, '’')); if (at === 7.5) { playRoar(1.2); roarShake = 1; } }
    if (T > 21) { cine = null; setCine(false); es.stage = 2; toast('⭐ Defeat the giant EVIL STARZILLA (big red dot) to get Jack and Cooper back! Stay away from its feet.', 8); } return; }
  if (cine && cine.kind === 'esend') { const T = (cine.t += dt); B.g.rotation.z = Math.min(1.4, T * 0.5); B.pos.y = heightAt(B.pos.x, B.pos.z) - Math.min(10, T * 3);
    if (T > 4 && cine.step < 4) { cine.step = 4; setCine(true, 'It coughs... and SPITS OUT two balls of paper!'); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(2.5), new THREE.MeshLambertMaterial({ color: '#f4f1e6', flatShading: true })); m.position.set(B.pos.x + 20 + i * 8, heightAt(B.pos.x + 20, B.pos.z) + 30, B.pos.z + 10 + i * 6); scene.add(m); es.papers.push(m); } }
    for (const m of es.papers) { const gy = heightAt(m.position.x, m.position.z) + 2.5; m.position.y = Math.max(gy, m.position.y - dt * 20); m.rotation.x += dt * 3; }
    if (T > 8 && cine.step < 8) { cine.step = 8; setCine(true, 'The paper UNFOLDS... it is JACK COOPER! He is ALIVE!'); flash(300); trooperLook(false); const m0 = es.papers[0]; if (m0) { jack.pos.set(m0.position.x, heightAt(m0.position.x, m0.position.z), m0.position.z); jack.vel.set(0, 0, 0); m0.visible = false; } }
    if (T > 12 && cine.step < 12) { cine.step = 12; setCine(true, 'And COOPER is back too. The SS Manila Squad has its commander again.'); }
    if (T > 16) { cine = null; setCine(false); es.stage = 3; es.papers.forEach(m => scene.remove(m)); es.papers = []; B.g.visible = false; jack.samples += 40; toast('⭐ JACK IS BACK! +40 samples.', 8); } return; }
  if (es.stage !== 2 || B.dead) return;
  const dx = jack.pos.x - B.pos.x, dz = jack.pos.z - B.pos.z, d = Math.hypot(dx, dz); B.yaw = Math.atan2(dx, dz); B.g.rotation.y = B.yaw;
  if (d > 30 && !jack.dead) { B.pos.x += dx / d * 9 * dt; B.pos.z += dz / d * 9 * dt; } B.pos.y = heightAt(B.pos.x, B.pos.z);
  if (jack.dead || jack.inSpace) return;
  if ((B.cool -= dt) <= 0 && d < 200) { B.cool = 2.2; enemyShot(B.pos.clone().add(new THREE.Vector3(Math.sin(B.yaw) * 14, 58, Math.cos(B.yaw) * 14)), jack.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 90, '#ff2a4a', 1.6, ES.breathDamage); }
  if ((es.stompT -= dt) <= 0 && d < 40) { es.stompT = 3; roarShake = 1; boom(B.pos.clone().add(new THREE.Vector3(dx / d * 15, 1, dz / d * 15)), 8); if (d < 26) hurtJack(ES.stompDamage); }
}

// ---------------------------------------------------------------- THE UTRA (Patrick, Dec 13)
const ut = { stage: 0, waitT: 0, g: null, hp: UT.health, spots: [[60, -700], [700, 200], [-560, 420]], spot: 0, roarT: 6, jumpT: 0, shotT: 3, rings: [], portals: [], ships: [], tris: [], msgT: 0, jumping: 0 };
function makeUtra() {
  const g = new THREE.Group(), body = new THREE.MeshLambertMaterial({ color: UT.color, emissive: '#12041a', flatShading: true }), crack = new THREE.MeshBasicMaterial({ color: UT.crackColor });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(120, 1), body); g.add(core);
  for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(rand(3, 6), rand(30, 70), 3), crack); const v = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(0.1, 1)).normalize(); c.position.copy(v.multiplyScalar(119)); c.lookAt(0, 0, 0); c.rotateZ(rand(0, 3)); g.add(c); }
  const eye = new THREE.Mesh(new THREE.SphereGeometry(42, 20, 14), new THREE.MeshBasicMaterial({ color: UT.eyeColor })); eye.position.z = 95; g.add(eye);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(18, 14, 10), new THREE.MeshBasicMaterial({ color: '#0a0008' })); pupil.position.z = 130; g.add(pupil);
  g.userData.arms = [];
  for (let i = 0; i < 8; i++) { const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 4; const seg = new THREE.Mesh(new THREE.ConeGeometry(22, 260, 7), body); seg.position.y = 210; arm.add(seg); const tip = new THREE.Mesh(new THREE.SphereGeometry(10, 8, 6), crack); tip.position.y = 340; arm.add(tip); g.add(arm); g.userData.arms.push(arm); }
  g.visible = false; scene.add(g); return g;
}
{
  // REALITY PORTALS: open them to bring ships from every reality
  const bodies = ['station', 'moon', 'alien', 'aegis'].map(id => spaceBodies.find(b => b.id === id)).filter(Boolean);
  for (const b of bodies) { const off = b.id === 'station' ? 22 : b.R * 0.35, x = b.x + off, z = b.z - off * 0.3, y = spaceGroundY(b, x, z);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(5, 0.8, 8, 24), new THREE.MeshBasicMaterial({ color: '#b04aff' })); ring.position.set(x, y + 6, z); ring.visible = false; scene.add(ring);
    const fill = new THREE.Mesh(new THREE.CircleGeometry(4.4, 20), new THREE.MeshBasicMaterial({ color: '#7dffea', transparent: true, opacity: 0.35, side: THREE.DoubleSide })); ring.add(fill);
    ut.portals.push({ ring, x, z, y, body: b.name, open: false }); }
  // space tripods on the Moon. Will they team up?
  const moon = spaceBodies.find(b => b.id === 'moon');
  for (const [dx, dz, mood] of [[-40, 30, 'yes'], [30, 45, 'yes'], [10, -50, 'no']]) { const x = moon.x + dx, z = moon.z + dz, y = spaceGroundY(moon, x, z), g = new THREE.Group(), bodyM = new THREE.MeshLambertMaterial({ color: '#6a6a7a', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#2a2a33', flatShading: true });
    const head = new THREE.Mesh(new THREE.SphereGeometry(4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), bodyM); head.position.y = 20; const eyeM = new THREE.MeshBasicMaterial({ color: '#ff3030' }), eye = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), eyeM); eye.position.set(0, 19.8, 4.4); g.add(head, eye);
    for (let i = 0; i < 3; i++) { const a = i * 2.1, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 22, 6), i % 2 ? bodyM : dark); leg.position.set(Math.cos(a) * 4, 10, Math.sin(a) * 4); leg.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); g.add(leg); }
    g.position.set(x, y, z); g.visible = false; scene.add(g);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.9, depthWrite: false })); beam.visible = false; scene.add(beam);
    ut.tris.push({ g, eyeM, beam, x, z, y, mood, state: 'wait', hp: 300, shotT: 2 }); }
}
function utPos() { const s2 = ut.spots[ut.spot]; return new THREE.Vector3(s2[0], SPACE_Y + 160, s2[1]); }
function startUtra() {
  if (ut.stage === 1 || ut.stage === 2) return; ut.stage = 1; ut.hp = UT.health; ut.spot = 0;
  if (!ut.g) ut.g = makeUtra(); ut.g.visible = true; ut.g.position.copy(utPos()); ut.g.scale.setScalar(0.01);
  for (const p of ut.portals) { p.open = false; p.ring.visible = true; } ut.ships.forEach(sh => scene.remove(sh.g)); ut.ships = [];
  for (const t of ut.tris) { t.state = 'wait'; t.hp = 300; t.g.visible = true; t.g.rotation.set(0, 0, 0); t.g.position.y = t.y; t.eyeM.color.set('#ff3030'); }
  if (!jack.inSpace) { jack.inSpace = true; jack.pos.set(8, SPACE_Y + 4, 8); jack.vel.set(0, 0, 0); }
  // a little planet for it to SHATTER with its roar
  const pl = new THREE.Mesh(new THREE.SphereGeometry(30, 16, 12), new THREE.MeshLambertMaterial({ color: '#3a8a6a', flatShading: true })); pl.position.copy(utPos()).add(new THREE.Vector3(160, -40, 220)); scene.add(pl); ut.victim = pl;
  cine = { kind: 'utra', t: 0, step: -1 }; setCine(true, 'Alright crew... something is coming for EVERY SINGLE PLANET.');
}
function nearUtPortal() { if (ut.stage !== 2 || !jack.inSpace) return null; return ut.portals.find(p => !p.open && Math.hypot(jack.pos.x - p.x, jack.pos.z - p.z) < 8) || null; }
function nearUtTri() { if (ut.stage !== 2 || !jack.inSpace) return null; return ut.tris.find(t => t.state === 'wait' && Math.hypot(jack.pos.x - t.x, jack.pos.z - t.z) < 12) || null; }
function openUtPortal(p) {
  p.open = true; p.ring.material.color.set('#7dffea'); flash(200);
  const g = makePlanetShip(); g.scale.setScalar(0.25); g.position.set(p.x, p.y + 40, p.z); scene.add(g);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#7dffea', transparent: true, opacity: 0.8, depthWrite: false })); beam.visible = false; scene.add(beam);
  ut.ships.push({ g, beam, a: rand(0, 6.3) });
  toast(`🌀 A REALITY PORTAL opens on ${p.body}! A ship from another reality joins the battle! (${ut.portals.filter(p => p.open).length}/${ut.portals.length})`, 6);
}
function askUtTri(t) {
  if (t.mood === 'yes') { t.state = 'friend'; t.eyeM.color.set('#3aa0ff'); toast('🔺 The space tripod TEAMS UP! It fires its lasers at THE UTRA.', 5); }
  else { t.state = 'enemy'; t.eyeM.color.set('#ff0000'); vs.ammo = Math.max(vs.ammo, 8); toast('🔺 It REJECTS us! Then we destroy it. Your blaster has ANTIMATTER: fire!', 6); }
}
function hitUT(b) {
  if (ut.stage !== 2 || !jack.inSpace) return false; const p = b.mesh.position;
  for (const t of ut.tris) if (t.state === 'enemy' && Math.hypot(p.x - t.x, p.z - t.z) < 6 && p.y < t.y + 24) { if (b.anti) { t.hp -= b.dmg * 2; boom(p.clone(), 3); if (t.hp <= 0) { t.state = 'dead'; boom(new THREE.Vector3(t.x, t.y + 20, t.z), 8); t.g.rotation.z = 1.3; toast('⚛️ The tripod that rejected us is DESTROYED.', 4); } } else if (ut.msgT <= 0) { ut.msgT = 3; toast('Use ANTIMATTER on it!', 3); } return true; }
  if (ut.g && p.distanceTo(ut.g.position) < 140) { ut.hp -= b.dmg * 0.2; boom(p.clone(), 3); return true; }
  return false;
}
function updateUtra(dt, time) {
  ut.msgT -= dt;
  if (ut.stage === 0 && pg.stage === 3 && started && !cine) { ut.waitT += dt; if (ut.waitT > UT.arrivesAfter) startUtra(); }
  if (!ut.g || !ut.g.visible) return;
  const G = ut.g; G.userData.arms.forEach((a, i) => { a.rotation.x = Math.sin(time * 0.8 + i) * 0.25; }); G.rotation.z += dt * 0.05;
  for (let i = ut.rings.length - 1; i >= 0; i--) { const r = ut.rings[i]; r.t += dt; const R = r.t * 160; r.m.scale.setScalar(R); r.m.material.opacity = Math.max(0, 0.8 - r.t * 0.12);
    if (!r.hit && jack.inSpace && !jack.dead) { const d = Math.hypot(jack.pos.x - r.m.position.x, jack.pos.z - r.m.position.z), b = spaceBodyAt(jack.pos.x, jack.pos.z), gy = b ? spaceGroundY(b, jack.pos.x, jack.pos.z) : SPACE_Y; if (Math.abs(d - R) < 8) { r.hit = true; if (jack.pos.y < gy + 3) { hurtJack(UT.roarDamage); roarShake = 1; toast('💥 The ROAR shock wave hit you! JUMP over the next one!', 3); } } }
    if (r.t > 7) { scene.remove(r.m); ut.rings.splice(i, 1); } }
  if (cine && cine.kind === 'utra') {
    const T = (cine.t += dt); G.scale.setScalar(Math.min(1, 0.01 + T / 6));
    const lines = [[3, 'It is 10 TIMES THE SIZE OF THE SUN. It is called... THE UTRA.'], [7, 'Its ROAR is big enough to SHATTER AN ENTIRE PLANET.'], [12, 'It has REALITY JUMP installed. We have sent every single reality we know of to attack.'], [16.5, 'Open the REALITY PORTALS. Make the tripods on the Moon team up. If they reject us, we destroy them.'], [21, 'Alright crew. Get to the battle, kill that thing, and we are good.']];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); }
    if (T > 8 && ut.victim) { roarShake = 2; playRoar(1.5); flash(300); const v = ut.victim.position.clone(); for (let i = 0; i < 12; i++) boom(v.clone().add(new THREE.Vector3(rand(-30, 30), rand(-30, 30), rand(-30, 30))), 25); scene.remove(ut.victim); ut.victim = null; }
    if (T > 25) { cine = null; setCine(false); ut.stage = 2; G.scale.setScalar(1); toast('🌀 Open the 4 REALITY PORTALS (station, Moon, alien planet, Station Aegis) and ask the Moon tripods to TEAM UP! Jump over the ROAR waves!', 10); }
    return;
  }
  if (cine && cine.kind === 'utraend') {
    const T = (cine.t += dt); G.scale.setScalar(Math.max(0.01, 1 - T / 8)); if (Math.random() < dt * 6) boom(G.position.clone().add(new THREE.Vector3(rand(-150, 150), rand(-150, 150), rand(-150, 150))), 40);
    if (T > 4 && cine.step < 4) { cine.step = 4; setCine(true, 'Every reality fired at once... THE UTRA is breaking apart!'); }
    if (T > 9 && cine.step < 9) { cine.step = 9; setCine(true, 'Every planet is safe. We are good...'); }
    if (T > 12 && cine.step < 12) { cine.step = 12; setCine(true, 'But with its LAST ROAR... Jack gets SHREDDED INTO PAPER!'); playRoar(1.5); roarShake = 2; jack.group.visible = false;
      ut.paper = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(rand(0.4, 0.9), rand(0.5, 1.1)), new THREE.MeshBasicMaterial({ color: i % 4 ? '#f4f1e6' : '#dcd6c4', side: THREE.DoubleSide })); m.position.copy(jack.pos).add(new THREE.Vector3(0, 1.5, 0)); m.userData.v = new THREE.Vector3(rand(-6, 6), rand(2, 9), rand(-6, 6)); m.userData.s = new THREE.Vector3(rand(-6, 6), rand(-6, 6), rand(-6, 6)); scene.add(m); ut.paper.push(m); } }
    if (ut.paper) for (const m of ut.paper) { m.position.addScaledVector(m.userData.v, dt); m.userData.v.y -= dt * 2; m.rotation.x += m.userData.s.x * dt; m.rotation.y += m.userData.s.y * dt; }
    if (T > 16 && cine.step < 16) { cine.step = 16; setCine(true, 'TO BE CONTINUED...'); }
    if (T > 20) { cine = null; setCine(false); G.visible = false; ut.stage = 3; jack.samples += 50; ut.ships.forEach(sh => sh.beam.visible = false); ut.tris.forEach(t => t.beam.visible = false); (ut.paper || []).forEach(m => scene.remove(m)); ut.paper = null; jack.group.visible = true; toast('🌀 THE UTRA IS DEFEATED! +50 samples. (Jack got put back together.)', 8); }
    return;
  }
  if (ut.stage !== 2) return;
  // REALITY JUMP
  ut.jumpT += dt; if (ut.jumpT > UT.jumpEvery) { ut.jumpT = 0; ut.jumping = 1; flash(250); boom(G.position.clone(), 60); ut.spot = (ut.spot + 1) % ut.spots.length; toast('🌀 REALITY JUMP! The Utra blinked to another spot!', 3); }
  const P = utPos(); G.position.lerp(P, ut.jumping ? 1 : dt); ut.jumping = 0; G.lookAt(jack.pos);
  // ROAR shock wave
  if ((ut.roarT -= dt) <= 0) { ut.roarT = UT.roarEvery; playRoar(1.3); roarShake = 1.2; const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 6, 64), new THREE.MeshBasicMaterial({ color: '#ff5aff', transparent: true, opacity: 0.8 })); m.rotation.x = Math.PI / 2; m.position.set(G.position.x, jack.inSpace ? jack.pos.y + 1 : SPACE_Y, G.position.z); scene.add(m); ut.rings.push({ m, t: 0, hit: false }); toast('🦖 THE UTRA ROARS! A shock wave is coming: JUMP!', 3); }
  if ((ut.shotT -= dt) <= 0 && jack.inSpace && !jack.dead) { ut.shotT = 2.5; enemyShot(G.position.clone(), jack.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 160, UT.crackColor, 2, 8); shots[shots.length - 1].space = true; }
  let dps = 0;
  for (const sh of ut.ships) { sh.a += dt * 0.2; const sp = G.position.clone().add(new THREE.Vector3(Math.sin(sh.a) * 380, -40, Math.cos(sh.a) * 380)); sh.g.position.lerp(sp, dt * 0.5); sh.g.lookAt(G.position); const on = (time + sh.a) % 2 < 1.3; sh.beam.visible = on; if (on) { beamBetween(sh.beam, sh.g.position, G.position); dps += UT.shipLaser * 1.5; } }
  for (const t of ut.tris) { if (t.state === 'friend') { const on = (time * 1.3 + t.x) % 2 < 1.2; t.beam.visible = on; if (on) { beamBetween(t.beam, new THREE.Vector3(t.x, t.y + 20, t.z), G.position); dps += UT.tripodLaser * 1.6; } } else t.beam.visible = false;
    if (t.state === 'enemy' && jack.inSpace && !jack.dead && (t.shotT -= dt) <= 0 && Math.hypot(jack.pos.x - t.x, jack.pos.z - t.z) < 150) { t.shotT = 1.8; enemyShot(new THREE.Vector3(t.x, t.y + 20, t.z), jack.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 90, '#ff3030', 0.7, 7); shots[shots.length - 1].space = true; } }
  ut.hp -= dps * dt;
  if (ut.hp <= 0) { ut.hp = 0; cine = { kind: 'utraend', t: 0, step: -1 }; setCine(true, 'All the realities hit THE UTRA at once!'); playRoar(1.5); roarShake = 2; }
  else if (ut.msgT <= -8) { ut.msgT = 0; toast(`🌀 THE UTRA health: ${Math.round(ut.hp / UT.health * 100)}%`, 2.5); }
}

// ---------------------------------------------------------------- PLANET 4547G (Patrick, Dec 13)
// Signal from 4547G. The last Planet Ship was smashed to oblivion. Lava kaiju climb out of the cracks, Skull Stalkers, evil Starzillas.
// Kill them all, then find who sent the signal... it was just a ROCK on the signal button. "What a waste of time."
const PGB = spaceBodies.find(b => b.id === 'p4547g');
const PHB = spaceBodies.find(b => b.id === 'phobos');
const PAB = spaceBodies.find(b => b.id === 'pandora');
const SCB = spaceBodies.find(b => b.id === 'scmoon');
{ const cm = new THREE.MeshLambertMaterial({ color: '#5e5246' }); PHB.extra = []; for (let i = 0; i < 9; i++) { const a = rand(0, 6.3), r = i === 0 ? 0 : rand(25, PHB.R - 20), x = PHB.x + Math.cos(a) * r + (i === 0 ? 40 : 0), z = PHB.z + Math.sin(a) * r - (i === 0 ? 30 : 0), c = new THREE.Mesh(new THREE.TorusGeometry(i === 0 ? 22 : rand(4, 9), i === 0 ? 3 : rand(0.8, 1.6), 6, 18), cm); c.rotation.x = Math.PI / 2; c.position.set(x, spaceGroundY(PHB, x, z) + 0.3, z); scene.add(c); PHB.extra.push(c); } }
const pg = { stage: 0, waitT: 0, foes: [], button: null, rock: null, msgT: 0, hurtT: 0 };
{
  const B = PGB, gy = (x, z) => spaceGroundY(B, x, z), L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', flatShading: true }), lava = new THREE.MeshBasicMaterial({ color: '#ff5a1a' });
  // CRACKS glowing with lava
  for (let i = 0; i < 26; i++) { const a = rand(0, 6.3), r = rand(10, B.R - 15), x = B.x + Math.cos(a) * r, z = B.z + Math.sin(a) * r;
    const c = new THREE.Mesh(new THREE.BoxGeometry(rand(0.8, 1.6), 0.4, rand(14, 34)), lava); c.position.set(x, gy(x, z) + 0.2, z); c.rotation.y = rand(0, 3.14); scene.add(c); }
  for (let i = 0; i < 30; i++) { const a = rand(0, 6.3), r = rand(10, B.R - 10), x = B.x + Math.cos(a) * r, z = B.z + Math.sin(a) * r, h = rand(4, 14);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(rand(1.5, 3.5), h, 5), L('#1a1416')); sp.position.set(x, gy(x, z) + h / 2 - 0.5, z); sp.rotation.set(rand(-0.3, 0.3), 0, rand(-0.3, 0.3)); scene.add(sp); }
  // the Planet Ship that was SMASHED TO OBLIVION: pieces everywhere
  const hull = L('#4a5260'), dk = L('#2c3038');
  for (let i = 0; i < 16; i++) { const a = rand(0, 6.3), r = rand(30, 110), x = B.x + 40 + Math.cos(a) * r * 0.5, z = B.z - 30 + Math.sin(a) * r * 0.5;
    const pc = new THREE.Mesh(new THREE.BoxGeometry(rand(6, 22), rand(3, 10), rand(6, 26)), i % 3 ? hull : dk); pc.position.set(x, gy(x, z) + 1.5, z); pc.rotation.set(rand(-0.6, 0.6), rand(0, 3), rand(-0.6, 0.6)); scene.add(pc); }
  // the SIGNAL BUTTON... with a rock on it
  const bx = B.x + 40, bz = B.z - 30, by = gy(bx, bz), box = new THREE.Mesh(new THREE.BoxGeometry(3, 2.5, 3), dk); box.position.set(bx, by + 1.25, bz); scene.add(box);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.4, 12), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); btn.position.set(bx, by + 2.7, bz); scene.add(btn); pg.button = btn;
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 8), L('#aaaaaa')); ant.position.set(bx + 1.2, by + 6, bz); scene.add(ant);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1), L('#6a5a50')); rock.position.set(bx, by + 3.6, bz); scene.add(rock); pg.rock = rock; pg.bx = bx; pg.bz = bz;
}
function makePGFoe(kind) {
  const g = new THREE.Group(), L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', flatShading: true });
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  let hp, size;
  if (kind === 'stalker') { // SKULL STALKER: bony, skull head, sharp tail
    const bone = L('#d8d0c0'), dk = L('#1a1a1a'); box(1.4, 1.2, 3.2, bone, 0, 1.6, 0); box(1.3, 1.3, 1.3, bone, 0, 2.2, 1.9); box(0.35, 0.35, 0.1, dk, -0.3, 2.4, 2.56); box(0.35, 0.35, 0.1, dk, 0.3, 2.4, 2.56);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.35, 3, 5), bone); tail.rotation.x = -Math.PI / 2 - 0.3; tail.position.set(0, 2, -3); g.add(tail); const blade = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.2, 3), new THREE.MeshBasicMaterial({ color: '#ff3a3a' })); blade.rotation.x = -Math.PI / 2; blade.position.set(0, 2.4, -4.6); g.add(blade);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.3, 1.2, 0.3, bone, sx * 0.6, 0.6, sz * 1);
    hp = PG.stalkerHealth; size = 2.5;
  } else if (kind === 'lava') { // LAVA KAIJU: black rock with glowing lava
    const rk = L('#2a1a14'), lv = new THREE.MeshBasicMaterial({ color: '#ff6a1a' }); box(5, 6, 4, rk, 0, 5, 0); box(3.4, 2.6, 3, rk, 0, 9, 1.2); box(2.6, 0.5, 0.2, lv, 0, 9.2, 2.75);
    for (let i = 0; i < 6; i++) box(0.4, rand(2, 4), 0.2, lv, rand(-2, 2), rand(3, 7), 2.05);
    for (const sx of [-1, 1]) { box(1.6, 4, 1.6, rk, sx * 1.6, 1.5, 0); box(1.4, 4, 1.4, rk, sx * 3.2, 5.5, 0.5); }
    hp = PG.lavaHealth; size = 5;
  } else { // EVIL STARZILLA: dark, with red glowing back plates
    const dk = L('#2a1830', '#10040c'), red = new THREE.MeshBasicMaterial({ color: '#ff2a4a' }); box(6, 8, 5, dk, 0, 9, 0); box(3.6, 3, 4.4, dk, 0, 14, 2.4); box(2.4, 0.5, 0.2, red, 0, 14.6, 4.65);
    for (let i = 0; i < 5; i++) { const pl = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3.4, 4), red); pl.position.set(0, 13 - i * 1.6, -2.6 - i * 0.6); pl.rotation.x = -0.5; g.add(pl); }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(1.8, 9, 6), dk); tail.rotation.x = -Math.PI / 2 + 0.4; tail.position.set(0, 4, -6.5); g.add(tail);
    for (const sx of [-1, 1]) { box(2.2, 5, 2.4, dk, sx * 1.9, 2.5, 0); box(1.2, 4, 1.2, dk, sx * 3.6, 10, 1.6); }
    hp = PG.starHealth; size = 8;
  }
  scene.add(g); return { kind, g, hp, max: hp, size, pos: g.position, yaw: 0, cool: rand(1, 3), rise: kind === 'lava' ? 1 : 0, dead: false, deadT: 0 };
}
function pgSignal() { pg.stage = 1; cine = { kind: 'pgmsg', t: 0, step: -1 }; setCine(true, '📡 Alright crew... we are picking up SIGNALS from 4547G.'); }
function pgSpawn() {
  pg.stage = 2; pg.foes.forEach(f => scene.remove(f.g)); pg.foes = [];
  const add = (kind, n) => { for (let i = 0; i < n; i++) { const f = makePGFoe(kind), a = rand(0, 6.3), r = rand(40, PGB.R - 25), x = PGB.x + Math.cos(a) * r, z = PGB.z + Math.sin(a) * r; f.pos.set(x, spaceGroundY(PGB, x, z) - (f.rise ? 12 : 0), z); pg.foes.push(f); } };
  add('stalker', PG.skullStalkers); add('lava', PG.lavaKaiju); add('star', PG.evilStarzillas);
  pg.wave = undefined; roarShake = 1.5; playRoar(1); toast(`💀 4547G! SKULL STALKERS first. Then LAVA KAIJU and EVIL STARZILLAS. Kill them all: ${pg.foes.length} left.`, 8);
}
function hitPG(b) {
  if (pg.stage !== 2 || !jack.inSpace) return false; const p = b.mesh.position;
  for (const f of pg.foes) { if (f.dead || !f.g.visible || f.rise > 0) continue; if (Math.hypot(p.x - f.pos.x, p.z - f.pos.z) < f.size * 0.8 && p.y < f.pos.y + f.size * 2.2 && p.y > f.pos.y - 2) { f.hp -= b.dmg; boom(p.clone(), 1.5);
    if (f.hp <= 0) { f.dead = true; f.deadT = 0; boom(f.pos.clone().add(new THREE.Vector3(0, f.size, 0)), f.size * 1.5); const left = pg.foes.filter(f => !f.dead).length; jack.samples += 2;
      toast(left ? `💀 Down! ${left} left.` : '💀 ALL OF THEM ARE DEAD! Now find who sent the signal (the red button).', 6); }
    return true; } }
  return false;
}
function nearPGButton() { return pg.stage === 2 && jack.inSpace && pg.foes.every(f => f.dead) && Math.hypot(jack.pos.x - pg.bx, jack.pos.z - pg.bz) < 6; }
function pgButton() { pg.stage = 3; cine = { kind: 'pgend', t: 0, step: -1 }; setCine(true, 'Who sent that? WHO SENT THAT?'); }
function updatePG(dt, time) {
  if (pg.stage === 0 && bu.stage === 3 && started && !cine && !jack.inSpace) { pg.waitT += dt; if (pg.waitT > PG.arrivesAfter) pgSignal(); }
  if (cine && cine.kind === 'pgmsg') { const T = (cine.t += dt), lines = [[3.5, 'That is BAD news. 4547G is the DEADLIEST planet in the entire universe.'], [7.5, 'The last Planet Ship we sent there did not even crash. It was SMASHED TO OBLIVION. No response.'], [12, 'All of its gear and armor was destroyed. But for some reason, they sent US to go there.'], [16, 'This is a risk. Take it easy, pilots. Don&#39;t mess up... and let&#39;s go.']];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt.replace(/&#39;/g, '’')); }
    if (T > 20) { cine = null; setCine(false); toast('🚀 Fly the rocket to PLANET 4547G (the dark planet with the 💀 in space).', 8); } return; }
  if (cine && cine.kind === 'pgend') { const T = (cine.t += dt);
    if (T > 3 && cine.step < 3) { cine.step = 3; setCine(true, 'It was just... a ROCK. It fell on the signal button.'); pg.rock.position.y += 0; }
    if (T > 3) { pg.rock.position.x = pg.bx + Math.min(2.5, (T - 3) * 2); pg.rock.position.y = spaceGroundY(PGB, pg.bx, pg.bz) + 3.6 - Math.min(3, (T - 3) * 3); }
    if (T > 7 && cine.step < 7) { cine.step = 7; setCine(true, 'JACK: "What a waste of time."'); }
    if (T > 11) { cine = null; setCine(false); jack.samples += 25; toast('💀 PLANET 4547G CLEARED! +25 samples. (It was just a rock.)', 8); } return; }
  if (pg.stage === 1 && jack.inSpace && spaceBodyAt(jack.pos.x, jack.pos.z) === PGB && !cine) pgSpawn();
  if (pg.stage !== 2) return;
  const onIt = jack.inSpace && spaceBodyAt(jack.pos.x, jack.pos.z) === PGB && !jack.dead;
  const WV = { stalker: 0, lava: 1, star: 2 }, wave = Math.min(...pg.foes.filter(f => !f.dead).map(f => WV[f.kind]), 9);
  if (wave !== pg.wave) { if (pg.wave !== undefined && wave < 9) { roarShake = 1.2; playRoar(0.9); toast(wave === 1 ? '🌋 The ground CRACKS open... LAVA KAIJU are climbing out!' : '⭐ EVIL STARZILLAS are coming!', 6); } pg.wave = wave; }
  for (const f of pg.foes) {
    if (!f.dead && WV[f.kind] > wave) { f.g.visible = false; continue; } f.g.visible = !f.dead || f.deadT <= 4;
    if (f.dead) { f.deadT += dt; f.g.rotation.z = Math.min(1.5, f.deadT * 2); continue; }
    const gy = spaceGroundY(PGB, f.pos.x, f.pos.z);
    if (f.rise > 0) { f.pos.y = gy - f.rise * 12; if (onIt) f.rise = Math.max(0, f.rise - dt * 0.35); if (f.rise > 0) continue; }
    f.pos.y = gy;
    if (!onIt) continue;
    const dx = jack.pos.x - f.pos.x, dz = jack.pos.z - f.pos.z, d = Math.hypot(dx, dz); f.yaw = Math.atan2(dx, dz); f.g.rotation.y = f.yaw;
    const sp = f.kind === 'stalker' ? 17 : f.kind === 'lava' ? 6 : 8, want = f.kind === 'stalker' ? 2.5 : f.size * 2.5;
    if (d > want) { f.pos.x += dx / d * sp * dt; f.pos.z += dz / d * sp * dt; if (Math.hypot(f.pos.x - PGB.x, f.pos.z - PGB.z) > PGB.R - 6) { f.pos.x -= dx / d * sp * dt; f.pos.z -= dz / d * sp * dt; } }
    f.cool -= dt;
    if (f.kind === 'stalker') { if (d < 4 && f.cool <= 0) { f.cool = 1.2; hurtJack(PG.stalkerDamage); } }
    else if (f.cool <= 0 && d < 140) { f.cool = f.kind === 'lava' ? 2.4 : 2;
      const from = f.pos.clone().add(new THREE.Vector3(0, f.size * 1.8, 0)), to = jack.pos.clone().add(new THREE.Vector3(0, 1.5, 0));
      if (f.kind === 'lava') enemyShot(from, to, 45, '#ff6a1a', 1.2, PG.lavaDamage, 18); else enemyShot(from, to, 80, '#ff2a4a', 1, PG.starDamage);
      shots[shots.length - 1].space = true; }
  }
}

// ---------------------------------------------------------------- BABY UNKHON (Patrick, Dec 13)
// "The giant starfish is coming to eat the entire planet... shoot it with lasers from different stars, and make friends with the tripods.
//  If they don't team up with us, we'll just fire an antimatter laser at them."
const bu = { stage: 0, waitT: 0, g: null, hp: BU.health, moonT: 3, msgT: 0, beacons: [], tris: [], t: 0, center: new THREE.Vector3(120, 150, -120) };
function makeBabyUnkhon() {
  const g = new THREE.Group(), S = 70 * BU.size, pink = new THREE.MeshLambertMaterial({ color: BU.color, emissive: '#40081e', flatShading: true }), bump = new THREE.MeshLambertMaterial({ color: '#ffd0e0', flatShading: true });
  const body = new THREE.Mesh(new THREE.SphereGeometry(S * 0.35, 16, 10), pink); body.scale.y = 0.45; g.add(body);
  g.userData.arms = [];
  for (let i = 0; i < 5; i++) { const arm = new THREE.Group(); arm.rotation.y = i * Math.PI * 2 / 5;
    const a = new THREE.Mesh(new THREE.ConeGeometry(S * 0.2, S, 8), pink); a.rotation.z = -Math.PI / 2; a.position.x = S * 0.55; a.scale.z = 0.5; arm.add(a);
    for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(S * 0.035, 6, 4), bump); b.position.set(S * (0.25 + k * 0.13), S * 0.07 * (1 - k / 7), 0); arm.add(b); }
    g.add(arm); g.userData.arms.push(arm); }
  // mouth underneath with 8 teeth, and two white eyes on top (like Unkhon)
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(S * 0.12, 16), new THREE.MeshBasicMaterial({ color: '#2a0010', side: THREE.DoubleSide })); mouth.rotation.x = Math.PI / 2; mouth.position.y = -S * 0.155; g.add(mouth);
  for (let i = 0; i < 8; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(S * 0.02, S * 0.06, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); const a = i * Math.PI / 4; t.position.set(Math.cos(a) * S * 0.1, -S * 0.17, Math.sin(a) * S * 0.1); t.rotation.x = Math.PI; g.add(t); }
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(S * 0.045, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); e.position.set(sx * S * 0.08, S * 0.15, S * 0.06); g.add(e); }
  g.scale.setScalar(0.01); scene.add(g); return g;
}
const beamBetween = (m, a, b) => { const d = a.distanceTo(b); m.scale.set(1, d, 1); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); };
{
  // three STAR BEACONS in different places: each one pulls a laser down from a star
  for (const [x, z, name] of [[330, 60, 'DESERT'], [-60, -360, 'ICE'], [-340, 80, 'JUNGLE']]) {
    const g = new THREE.Group(), y = Math.max(heightAt(x, z), WATER_Y + 1), dk = new THREE.MeshLambertMaterial({ color: '#2a2e3a', flatShading: true });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3, 4, 14, 6), dk); base.position.y = 7; g.add(base);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(2.6), new THREE.MeshBasicMaterial({ color: '#8a7a40' })); star.position.y = 17; g.add(star);
    g.position.set(x, y, z); g.visible = false; scene.add(g);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe36a', transparent: true, opacity: 0.85, depthWrite: false })); beam.visible = false; scene.add(beam);
    bu.beacons.push({ g, star, beam, x, z, y, name, on: false }); }
  // three TRIPODS waiting near the Last City. Will they team up?
  for (const [x, z, mood] of [[95, 40, 'yes'], [-40, 105, 'yes'], [60, -100, 'no']]) {
    const g = new THREE.Group(), body = new THREE.MeshLambertMaterial({ color: '#7a3a2a', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#3a1d17', flatShading: true });
    const head = new THREE.Mesh(new THREE.SphereGeometry(5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), body); head.position.y = 26; const rim = new THREE.Mesh(new THREE.CylinderGeometry(6, 5, 1.6, 12), dark); rim.position.y = 26;
    const eyeM = new THREE.MeshBasicMaterial({ color: '#ff3030' }), eye = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), eyeM); eye.position.set(0, 25.8, 5.6); g.add(head, rim, eye);
    for (let i = 0; i < 3; i++) { const a = i * 2.1, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 28, 6), i % 2 ? body : dark); leg.position.set(Math.cos(a) * 5, 13, Math.sin(a) * 5); leg.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); g.add(leg); }
    const y = heightAt(x, z); g.position.set(x, y, z); g.visible = false; scene.add(g);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.9, depthWrite: false })); beam.visible = false; scene.add(beam);
    bu.tris.push({ g, eyeM, beam, x, z, y, mood, state: 'wait', hp: 300, shotT: 2 }); }
}
function startBabyUnkhon() {
  if (bu.stage === 1 || bu.stage === 2) return; bu.stage = 1; bu.hp = BU.health; bu.t = 0;
  if (!bu.g) bu.g = makeBabyUnkhon(); bu.g.visible = true; bu.g.scale.setScalar(0.01); bu.g.position.set(bu.center.x, 900, bu.center.z);
  for (const b of bu.beacons) { b.on = false; b.g.visible = true; b.star.material.color.set('#8a7a40'); b.beam.visible = false; }
  for (const t of bu.tris) { t.state = 'wait'; t.hp = 300; t.g.visible = true; t.g.rotation.set(0, 0, 0); t.g.position.y = t.y; t.eyeM.color.set('#ff3030'); t.beam.visible = false; }
  if (jack.inSpace) { jack.inSpace = false; jack.pos.set(10, heightAt(10, 30) + 2, 30); jack.vel.set(0, 0, 0); }
  cine = { kind: 'bunkhon', t: 0, step: -1 }; setCine(true, 'Alright crew... something is coming toward Earth.');
}
function nearBeacon() { if (bu.stage !== 2 || jack.inSpace || jack.inSea) return null; return bu.beacons.find(b => !b.on && Math.hypot(jack.pos.x - b.x, jack.pos.z - b.z) < 7) || null; }
function nearBUTri() { if (bu.stage !== 2 || jack.inSpace || jack.inSea) return null; return bu.tris.find(t => t.state === 'wait' && Math.hypot(jack.pos.x - t.x, jack.pos.z - t.z) < 14) || null; }
function lightBeacon(b) { b.on = true; b.star.material.color.set('#ffe36a'); b.beam.visible = true; boom(new THREE.Vector3(b.x, b.y + 17, b.z), 4); const n = bu.beacons.filter(b => b.on).length; toast(`⭐ The ${b.name} STAR BEACON is ON! A laser from the stars hits Baby Unkhon! (${n}/3)`, 5); }
function askTripod(t) {
  if (t.mood === 'yes') { t.state = 'friend'; t.eyeM.color.set('#3aa0ff'); toast('🔺 The tripod&#39;s eye turns BLUE. It TEAMS UP with you! It fires its lasers at Baby Unkhon.', 6); }
  else { t.state = 'enemy'; t.eyeM.color.set('#ff0000'); playSiren && playSiren(); vs.ammo = Math.max(vs.ammo, 8); toast('🔺 This tripod says NO and attacks! Your blaster is loaded with ANTIMATTER: fire an antimatter laser at it!', 7); }
}
function hitBU(b) {
  if (bu.stage !== 2) return false; const p = b.mesh.position;
  for (const t of bu.tris) if (t.state === 'enemy' && Math.hypot(p.x - t.x, p.z - t.z) < 7 && p.y < t.y + 32) { if (b.anti) { t.hp -= b.dmg * 2; boom(p.clone(), 3); if (t.hp <= 0) { t.state = 'dead'; boom(new THREE.Vector3(t.x, t.y + 26, t.z), 10); roarShake = 1; t.g.rotation.z = 1.3; t.g.position.y = t.y + 2; toast('⚛️ ANTIMATTER! The tripod that refused is DOWN. Who cares? We don&#39;t even need it.', 5); } } else if (bu.msgT <= 0) { bu.msgT = 3; toast('Normal shots bounce off. Use ANTIMATTER on it!', 3); } return true; }
  if (bu.g && p.distanceTo(bu.g.position) < 75 * BU.size) { bu.hp -= b.dmg * 0.05; if (bu.msgT <= 0) { bu.msgT = 4; toast('Your blaster barely tickles it. Turn on the STAR BEACONS (gold dots) and team up with the tripods!', 4); } return true; }
  return false;
}
function updateBabyUnkhon(dt, time) {
  bu.msgT -= dt;
  if (bu.stage === 0 && k47.done && started && !cine && !jack.inSpace) { bu.waitT += dt; if (bu.waitT > BU.arrivesAfter) startBabyUnkhon(); }
  if (!bu.g || !bu.g.visible) return;
  const G = bu.g; G.rotation.y += dt * 0.15; G.userData.arms.forEach((a, i) => { a.rotation.z = Math.sin(time * 1.5 + i) * 0.12; });
  if (cine && cine.kind === 'bunkhon') {
    const T = (cine.t += dt); G.position.y = Math.max(bu.center.y, 900 - T * 90); G.scale.setScalar(Math.min(1, 0.01 + T / 8));
    const lines = [[3, 'BABY UNKHON! But it is not what you think...'], [6.5, 'It is a GIANT STARFISH. It spits out MOONS, and it wants to EAT THE ENTIRE PLANET!'], [11, 'Don&#39;t be scared. We have a way to defeat it, but you are not gonna like it.'], [15, 'Turn on the 3 STAR BEACONS to shoot it with lasers from the stars. And make friends with the TRIPODS.'], [19.5, 'If they don&#39;t team up with us... we fire an ANTIMATTER laser at them.']];
    for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt.replace(/&#39;/g, '’')); if (at === 3) { playRoar(1.2); roarShake = 1.5; } }
    if (T > 23) { cine = null; setCine(false); bu.stage = 2; G.position.y = bu.center.y; G.scale.setScalar(1); toast('⭐ Find the 3 STAR BEACONS (gold dots) and press E. Walk up to the TRIPODS and press E to ask them to team up!', 9); }
    return;
  }
  if (cine && cine.kind === 'bunkhonend') {
    const T = (cine.t += dt); G.position.y = bu.center.y - T * 14; G.rotation.x = T * 0.15; if (Math.random() < dt * 4) boom(G.position.clone().add(new THREE.Vector3(rand(-50, 50), rand(-10, 10), rand(-50, 50))), 12);
    if (T > 4 && cine.step < 4) { cine.step = 4; setCine(true, 'It falls into the sea... the planet is SAFE.'); }
    if (T > 8 && cine.step < 8) { cine.step = 8; setCine(true, 'The tripods that teamed up stay with us. They will be good in the RED WAR.'); }
    if (T > 12) { cine = null; setCine(false); G.visible = false; bu.stage = 3; jack.samples += 30; for (const b of bu.beacons) b.beam.visible = false; for (const t of bu.tris) t.beam.visible = false; toast('⭐ BABY UNKHON IS DEFEATED! +30 samples.', 8); }
    return;
  }
  if (bu.stage !== 2) return;
  G.position.set(bu.center.x + Math.sin(time * 0.1) * 40, bu.center.y + Math.sin(time * 0.7) * 5, bu.center.z + Math.cos(time * 0.1) * 40);
  // it spits MOONS at Jack
  if ((bu.moonT -= dt) <= 0 && !jack.dead && !jack.inSpace && !jack.inSea) { bu.moonT = BU.moonEvery; enemyShot(G.position.clone().add(new THREE.Vector3(0, -12, 0)), jack.pos.clone().add(new THREE.Vector3(rand(-6, 6), 0, rand(-6, 6))), 70, '#c8c8c8', 3.5, BU.moonDamage, 25); }
  // star lasers and tripod friends
  let dps = 0; const top = G.position;
  for (const b of bu.beacons) if (b.on) { beamBetween(b.beam, new THREE.Vector3(b.x, b.y + 17, b.z), top); b.beam.material.opacity = 0.6 + Math.sin(time * 20) * 0.25; dps += BU.starLaser; }
  for (const t of bu.tris) {
    if (t.state === 'friend') { t.g.rotation.y = Math.atan2(top.x - t.x, top.z - t.z); const on = (time * 1.3 + t.x) % 2 < 1.2; t.beam.visible = on; if (on) { beamBetween(t.beam, new THREE.Vector3(t.x, t.y + 26, t.z), top); dps += BU.tripodLaser * 1.6; } }
    else t.beam.visible = false;
    if (t.state === 'enemy' && !jack.dead) { t.g.rotation.y = Math.atan2(jack.pos.x - t.x, jack.pos.z - t.z); if ((t.shotT -= dt) <= 0 && Math.hypot(jack.pos.x - t.x, jack.pos.z - t.z) < 150) { t.shotT = 1.6; enemyShot(new THREE.Vector3(t.x, t.y + 26, t.z), jack.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 90, '#ff3030', 0.7, 8); } }
  }
  bu.hp -= dps * dt;
  if (bu.hp <= 0) { bu.hp = 0; cine = { kind: 'bunkhonend', t: 0, step: -1 }; setCine(true, 'The star lasers and the tripods hit it all at once... BABY UNKHON IS GOING DOWN!'); playRoar(1.3); roarShake = 2; }
  else if (bu.msgT <= -6) { bu.msgT = 0; toast(`⭐ Baby Unkhon health: ${Math.round(bu.hp / BU.health * 100)}%`, 2.5); }
}

// ---------------------------------------------------------------- 4547j: PLANET 4547B and the whole KBS story (Patrick, Dec 13)
// "Jack heads to 4547B to find the entire KBS storyline. The Ultrapod Prime, Harvester, Attackers, Flame Pod, everything, including his mech."
const P47 = spaceBodies.find(b => b.id === 'p4547');
const k47 = { found: new Set(), wrecks: [], lava: [], done: false, lavaMsg: 0 };
{
  const B = P47, gy = (x, z) => spaceGroundY(B, x, z), L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', flatShading: true });
  // blue sea patches and LOTS of lava
  const sea = new THREE.MeshBasicMaterial({ color: '#2a6ad8' }), lavaM = new THREE.MeshBasicMaterial({ color: '#ff5a1a' }), lavaGlow = new THREE.MeshBasicMaterial({ color: '#ffd23a' });
  for (const [dx, dz, r] of [[-95, 60, 28], [-70, 95, 20]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), sea); m.rotation.x = -Math.PI / 2; m.position.set(B.x + dx, gy(B.x + dx, B.z + dz) + 0.3, B.z + dz); scene.add(m); }
  for (let i = 0; i < 14; i++) { const a = i * 2.39, r = 40 + (i * 37) % 110, x = B.x + Math.cos(a) * r, z = B.z + Math.sin(a) * r, rr = rand(4, 9);
    const m = new THREE.Mesh(new THREE.CircleGeometry(rr, 16), lavaM); m.rotation.x = -Math.PI / 2; m.position.set(x, gy(x, z) + 0.35, z); scene.add(m);
    const c = new THREE.Mesh(new THREE.CircleGeometry(rr * 0.45, 12), lavaGlow); c.rotation.x = -Math.PI / 2; c.position.set(x, gy(x, z) + 0.4, z); scene.add(c); k47.lava.push({ x, z, r: rr }); }
  // FIRE MOUNTAIN
  const fmx = B.x + 90, fmz = B.z - 70, mt = new THREE.Mesh(new THREE.ConeGeometry(34, 40, 10), L('#4a3a32')); mt.position.set(fmx, gy(fmx, fmz) + 16, fmz); scene.add(mt);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(7, 9, 2, 10), lavaM); top.position.set(fmx, gy(fmx, fmz) + 35.5, fmz); scene.add(top);
  for (let i = 0; i < 40; i++) { const a = rand(0, 6.3), r = rand(15, B.R - 15), x = B.x + Math.cos(a) * r, z = B.z + Math.sin(a) * r; if (Math.hypot(x - fmx, z - fmz) < 40) continue;
    const h = rand(3, 7), t = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, h, 5), L('#5a3a22')); t.position.set(x, gy(x, z) + h / 2, z); const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(1.6, 2.8)), L('#2f7a2a')); lf.position.y = h / 2 + 1; t.add(lf); scene.add(t); }
  // wreck builders (KBS tripods: dome head, rim, 3 long legs) lying fallen on the ground
  const tri = (sc, body, dark, eyeC, extra) => { const g = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), body), rim = new THREE.Mesh(new THREE.CylinderGeometry(6, 5, 1.6, 12), dark), eye = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), new THREE.MeshBasicMaterial({ color: eyeC }));
    eye.position.set(0, -0.2, 5.6); const head = new THREE.Group(); head.add(dome, rim, eye); head.rotation.set(0.9, 0, 0.5); head.position.y = 4; g.add(head);
    for (let i = 0; i < 3; i++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 28, 6), i % 2 ? body : dark); leg.rotation.z = Math.PI / 2; leg.rotation.y = i * 2.1 + 0.3; leg.position.set(Math.cos(i * 2.1) * 13, 0.8, Math.sin(i * 2.1) * 13); g.add(leg); }
    if (extra) extra(g, head); g.scale.setScalar(sc); return g; };
  const W = [
    { id: 'manila', name: 'THE SS MANILA', at: [-30, 20], build: () => { const g = new THREE.Group(), h = L('#5a6270'), d = L('#2c3038');
        const a = new THREE.Mesh(new THREE.BoxGeometry(30, 10, 60), h); a.rotation.set(0.15, 0.4, 0.2); a.position.y = 3; g.add(a); const b2 = new THREE.Mesh(new THREE.BoxGeometry(26, 9, 34), d); b2.rotation.set(-0.2, 0.9, -0.15); b2.position.set(28, 2, 30); g.add(b2);
        for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1, 4), new THREE.MeshBasicMaterial({ color: '#3a7a9a' })); w.position.set(15.2, 4, -20 + i * 8); a.add(w); } return g; },
      text: 'The <b>SS MANILA</b> crashed here on Planet 4547B. Cooper got out in an escape pod, and the navigator <b>ATLES</b> came with him, inside his helmet.' },
    { id: 'attacker', name: 'ATTACKER TRIPODS', at: [40, 60], build: () => { const g = new THREE.Group(); const a = tri(1, L('#7a3a2a'), L('#3a1d17'), '#ff3030'); g.add(a); const b2 = tri(1, L('#7a3a2a'), L('#3a1d17'), '#ff3030'); b2.position.set(22, 0, 14); b2.rotation.y = 2; g.add(b2); return g; },
      text: '<b>ATTACKER TRIPODS</b> were the first ones. They came out of the ground after lightning struck over and over, searched with scanner lights, and shot lasers at the mechs.' },
    { id: 'harvester', name: 'THE HARVESTER', at: [-60, -50], build: () => tri(1.4, L('#6a6a3a'), L('#33331a'), '#ffb02e', (g, head) => { const cage = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 6, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#ffb02e', wireframe: true })); cage.position.set(8, 3, 4); cage.rotation.z = 1.3; g.add(cage); }),
      text: 'The <b>HARVESTER</b> grabbed survivors from camps, and animals too. The aliens were trying to destroy every living thing. It fought by stepping on mechs with its legs.' },
    { id: 'flame', name: 'THE FLAME POD', at: [10, -100], build: () => tri(1.1, L('#b0401a', '#3a0a00'), L('#3a1a10'), '#ffd23a', (g, head) => { const n = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.6, 4, 8), L('#2a2a2a')); n.rotation.x = Math.PI / 2; n.position.set(0, -1.5, 6.5); head.add(n); }),
      text: 'The <b>FLAME POD</b> ran right up to the mechs and breathed FIRE. It was one of the Tri Legion tripods.' },
    { id: 'prime', name: 'THE ULTRA POD PRIME', at: [80, 10], build: () => tri(4.2, L('#3a2a4a', '#120818'), L('#1a1222'), '#c04aff', (g, head) => { const cr = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.6, 6, 16), L('#d8b23a')); cr.rotation.x = Math.PI / 2; cr.position.y = 4; head.add(cr); }),
      text: 'The <b>ULTRA POD PRIME</b> was the final boss of KBS: as tall as five mechs, with the power of all the tripods combined. The <b>MEGA MECH</b> beat it, and <b>THE WAR WAS OVER</b>.' },
    { id: 'mech', name: 'COOPER&#39;S MECH', at: [-20, 110], build: () => { const g = new THREE.Group(), pl = L('#6a7a8a'), dk = L('#2a2e36'), bx = (w, h, d, m, x, y, z, r = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.z = r; g.add(b); return b; };
        bx(9, 8, 6, pl, 0, 9, 0, 0.15); bx(4, 3, 3.5, pl, 0.6, 14.5, 0); bx(3.4, 0.7, 0.3, new THREE.MeshBasicMaterial({ color: '#59c8ff' }), 0.6, 14.8, 1.8); bx(6, 2.5, 4, dk, 0, 4, 0);
        for (const sx of [-1, 1]) { bx(2.6, 5, 2.8, pl, sx * 2.4, 1.5, 2, 0); bx(2.4, 7, 2.4, dk, sx * 6, 7, 0, sx * 0.3); } g.scale.setScalar(1.3); return g; },
      text: '<b>COOPER&#39;S MECH</b>: in KBS, Cooper found a hurt mech on 4547B, fixed it and claimed it. That is how he became a pilot. Now it is here, waiting.' },
  ];
  for (const w of W) { const x = B.x + w.at[0], z = B.z + w.at[1], g = w.build(); g.position.set(x, gy(x, z), z); scene.add(g);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 80, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#7fe9ff', transparent: true, opacity: 0.25, depthWrite: false })); beam.position.set(x, gy(x, z) + 40, z); scene.add(beam);
    k47.wrecks.push({ ...w, x, z, beam, r: w.id === 'prime' ? 26 : 16 }); }
}
function nearWreck47() { if (!jack.inSpace) return null; return k47.wrecks.find(w => !k47.found.has(w.id) && Math.hypot(jack.pos.x - w.x, jack.pos.z - w.z) < w.r) || null; }
function readWreck47(w) {
  k47.found.add(w.id); w.beam.visible = false; jack.samples += 3;
  toast(`📜 ${w.name}: ${w.text} (${k47.found.size}/${k47.wrecks.length} found)`, 10);
  FACTS.push({ title: '📜 KBS: ' + w.name, text: w.text }); factsKnown = FACTS.length;
  if (k47.found.size === k47.wrecks.length && !k47.done) { k47.done = true; jack.samples += 20; setTimeout(shipAppears47, 6000); }
}
function makePlanetShip() { // KBS Planet Ship, whole (not crashed): hull, deck, belly, command tower, armor plates, guns, blue engines, rows of windows
  const g = new THREE.Group(), hull = new THREE.MeshLambertMaterial({ color: '#5a6270', emissive: '#1a1e24', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#2c3038', flatShading: true }), blue = new THREE.MeshBasicMaterial({ color: '#59c8ff' }), lightM = new THREE.MeshBasicMaterial({ color: '#fff3c0' });
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; }, len = 280;
  box(135, 30, len, hull, 0, 0, 0); box(129, 1, len - 6, dark, 0, 15.5, 0); box(75, 24, len * 0.45, hull, 0, -25, 0); box(70, 20, 40, hull, 0, -4, len / 2 + 14);
  const tw = box(36, 39, 60, hull, 33, 34, -len * 0.15);
  for (let i = 0; i < 6; i++) box(4.5, 4.5, 40, dark, (i % 2 ? 1 : -1) * 45, 19, len / 2 - 30 - i * 30);
  for (let i = 0; i < 6; i++) box(105, 9, 18, dark, 0, -6, -len / 2 + 20 + i * (len / 6));
  for (let i = 0; i < Math.floor(len / 12); i++) for (const sx of [-1, 1]) box(0.4, 1.2, 7.5, blue, sx * 67.8, 6 - (i % 3) * 6, -len / 2 + 6 + i * 11);
  for (let i = 0; i < Math.floor(len / 22); i++) for (const sx of [-1, 1]) box(2.4, 1, 2.4, lightM, sx * 63, 16, -len / 2 + 8 + i * 22);
  for (const sx of [-1, 0, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(12, 15, 8, 16), blue); e.rotation.x = Math.PI / 2; e.position.set(sx * 45, -6, -len / 2 - 4); g.add(e); }
  return g;
}
function shipAppears47() {
  if (k47.ship) return; k47.ship = makePlanetShip(); k47.ship.scale.setScalar(0.6); k47.ship.position.set(P47.x + 20, SPACE_Y + 130, P47.z - 20); k47.ship.rotation.y = 0.7; k47.ship.visible = false; scene.add(k47.ship);
  cine = { kind: 'p47ship', t: 0, step: -1 }; setCine(true, 'Jack found the WHOLE KBS story...');
}
function update47Cine(dt) {
  if (k47.ship && (!cine || cine.kind !== 'p47ship')) { k47.ship.position.y = SPACE_Y + 130 + Math.sin(performance.now() / 1500) * 3; }
  if (!cine || cine.kind !== 'p47ship') return;
  const T = (cine.t += dt);
  if (T > 3 && !k47.ship.visible) { k47.ship.visible = true; flash(500); thunder && thunder(); roarShake = 1.2; setCine(true, 'Then... a PLANET SHIP from KBS pops out of NOWHERE!'); }
  if (T > 3) k47.ship.position.y = SPACE_Y + 130 + Math.max(0, 6 - T) * 10;
  if (T > 8 && cine.step < 8) { cine.step = 8; setCine(true, 'Where did it come from? Who is flying it?'); }
  if (T > 12 && cine.step < 12) { cine.step = 12; setCine(true, '4547j ... TO BE CONTINUED'); }
  if (T > 16) { cine = null; setCine(false); toast('🌋 4547j COMPLETE! Jack found the WHOLE KBS story. +20 samples. A PLANET SHIP is over 4547B...', 9); }
}
function load47(ids) { for (const id of ids || []) { const w = k47.wrecks.find(w => w.id === id); if (w) { k47.found.add(id); w.beam.visible = false; } } k47.done = k47.found.size === k47.wrecks.length; if (k47.done) { shipAppears47(); cine = null; setCine(false); k47.ship.visible = true; } }
function update47(dt) {
  if (!jack.inSpace || jack.dead || cine || spaceBodyAt(jack.pos.x, jack.pos.z) !== P47) return;
  const gyJ = spaceGroundY(P47, jack.pos.x, jack.pos.z);
  if (jack.pos.y < gyJ + 1 && k47.lava.some(l => Math.hypot(jack.pos.x - l.x, jack.pos.z - l.z) < l.r)) { hurtJack(14 * dt); if ((k47.lavaMsg -= dt) <= 0) { k47.lavaMsg = 4; toast('🔥 LAVA! Get out!', 2); } }
}

// ---------------------------------------------------------------- THE TITANIUM SUIT + THE BOOK OF FAILURES (Patrick, Dec 13)
// A long time ago they made a titanium suit. It failed. Then Pelicans, mechs and Planet Ships failed. The Planet Ship crashed here.
const tis = { have: false, book: false, stand: null, bookM: null };
{
  const p = cp.inside, sx = p.x + 16, sz = p.z - 6, y = heightAt(sx, sz);
  const g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const green = L(TI.color), dk = L('#26352a'), ped = L('#3a3d44'), vis = new THREE.MeshBasicMaterial({ color: TI.visorColor });
  const box = (w, h, d, m, x, yy, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, yy, z); g.add(b); return b; };
  box(3, 0.6, 3, ped, 0, 0.3, 0);
  box(1.2, 1.5, 0.8, green, 0, 2.4, 0); box(1.4, 0.7, 0.9, green, 0, 2.9, 0.05); box(0.85, 0.85, 0.85, green, 0, 3.75, 0);
  box(0.7, 0.32, 0.06, vis, 0, 3.78, 0.44); box(0.3, 0.3, 0.06, dk, 0.32, 2.9, 0.5);
  for (const s2 of [-1, 1]) { box(0.38, 1.3, 0.38, green, s2 * 0.85, 2.4, 0); box(0.5, 0.35, 0.5, green, s2 * 0.85, 3.1, 0); box(0.42, 1.6, 0.42, dk, s2 * 0.3, 1.4, 0); }
  g.position.set(sx, y, sz); g.rotation.y = Math.atan2(p.x - sx, p.z - sz); g.visible = false; scene.add(g); tis.stand = g;
  const bx = p.x + 10, bz = p.z - 12, crate = new THREE.Mesh(new THREE.BoxGeometry(2, 1.2, 2), L('#5a4630')); crate.position.set(bx, heightAt(bx, bz) + 0.6, bz);
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 1.2), L('#8a1c1c')); book.position.y = 0.7; book.rotation.y = 0.4; crate.add(book);
  crate.visible = false; scene.add(crate); tis.bookM = crate; tis.bookOnly = book;
}
function tisReady() { return cp.stage >= 3 && !jack.inSpace && !jack.inSea; }
function nearTiSuit() { return tisReady() && !tis.have && Math.hypot(jack.pos.x - tis.stand.position.x, jack.pos.z - tis.stand.position.z) < 5; }
function nearTiBook() { return tisReady() && !tis.book && Math.hypot(jack.pos.x - tis.bookM.position.x, jack.pos.z - tis.bookM.position.z) < 4.5; }
function wearTitanium() {
  tis.have = true; tis.stand.visible = false;
  jack.mats.suit.color.set(TI.color); jack.mats.armor.color.set('#5c9a52'); jack.mats.armor.emissive = new THREE.Color('#000000'); jack.mats.visor.color.set(TI.visorColor);
  jack.maxHealth += TI.extraHealth; jack.health = jack.maxHealth;
}
function takeTiSuit() {
  cine = { kind: 'tisuit', t: 0, step: -1 }; setCine(true, 'A long time ago, they made a TITANIUM SUIT...');
}
function readTiBook() {
  tis.book = true; tis.bookOnly.visible = false;
  toast('📕 THE BOOK OF FAILURES: "Titanium armor: FAIL. Pelicans: FAIL. Mechs: FAIL. Planet Ships: FAIL." (Saved in your Journal)', 9);
  if (!seenDeep.has('tibook')) { seenDeep.add('tibook'); FACTS.push({ title: '📕 The Book of Failures', text: '<b>Titanium armor: FAIL. Pelicans: FAIL. Mechs: FAIL. Planet Ships: FAIL.</b> Every one was sent out, and none came back. <br><br>Real science: <b>titanium</b> is a metal as strong as steel but about <b>45% lighter</b>. It does not rust, so it is used in jet engines, spacecraft and even artificial hips and knees.' }); factsKnown = FACTS.length; }
}
function updateTitanium(dt) {
  const show = cp.stage >= 3; tis.stand.visible = show && !tis.have; tis.bookM.visible = show;
  if (show && !tis.have) tis.stand.rotation.y += dt * 0.4;
  if (!cine || cine.kind !== 'tisuit') return;
  const T = (cine.t += dt), lines = [[3.5, 'It did not go so well. The soldier who took it out made NO RESPONSE on the radio...'], [7.5, 'So they sent PELICANS. They failed. Then more MECHS. They failed.'], [11.5, 'Then they sent the PLANET SHIP. It CRASHED... right here.'], [15.5, 'Jack Cooper finds it: the TITANIUM SUIT. Green, with an orange visor.']];
  for (const [at, txt] of lines) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); }
  if (T > 15.5 && !tis.have) { wearTitanium(); flash(0.6); }
  if (T > 19.5) { cine = null; setCine(false); toast('🛡️ TITANIUM SUIT ON! It blocks most hits. Lasers still mostly get through, so be careful.', 8); }
}

// ---------------------------------------------------------------- THE VENTURE STARS, Chapter 48 (Patrick, Dec 13, from KBS)
const vs = { stage: 0, waitT: 0, ships: [], cells: [], ammo: 0, msgT: 0 };
const antiMat = new THREE.MeshBasicMaterial({ color: '#e8c8ff' }), antiGlow = new THREE.MeshBasicMaterial({ color: '#b060ff', transparent: true, opacity: 0.45, depthWrite: false });
function makeVentureStar() {
  // KBS look: long white carrier, pointed nose, wide wings, blue engines, glowing drop bay underneath
  const g = new THREE.Group(), S = 0.32;
  const white = new THREE.MeshLambertMaterial({ color: '#dfe6f0', emissive: '#6a7384', flatShading: true }), dark = new THREE.MeshLambertMaterial({ color: '#39404e', flatShading: true }), blue = new THREE.MeshBasicMaterial({ color: '#5ac8ff' });
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x * S, y * S, z * S); g.add(o); return o; };
  add(new THREE.BoxGeometry(90 * S, 46 * S, 420 * S), white, 0, 0, 0);
  const nose = add(new THREE.ConeGeometry(46 * S, 130 * S, 4), white, 0, 0, 270); nose.rotation.x = Math.PI / 2; nose.rotation.z = Math.PI / 4;
  for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(110 * S, 8 * S, 150 * S), white, sx * 95, -6, -120); const e = add(new THREE.CylinderGeometry(20 * S, 20 * S, 30 * S, 12), blue, sx * 60, 0, -215); e.rotation.x = Math.PI / 2; }
  add(new THREE.BoxGeometry(70 * S, 26 * S, 60 * S), dark, 0, 30, -60);
  for (let i = 0; i < 12; i++) for (const sx of [-1, 1]) add(new THREE.BoxGeometry(1, 4 * S, 18 * S), blue, sx * 45.5, 8, -180 + i * 32);
  const bay = add(new THREE.BoxGeometry(50 * S, 2, 120 * S), new THREE.MeshBasicMaterial({ color: '#ffd23a' }), 0, -24, 40);
  // ANTIMATTER thrusters for landing (purple-white glow)
  const anti = []; for (const [x, z] of [[-30, 120], [30, 120], [-30, -120], [30, -120]]) { const a = add(new THREE.SphereGeometry(7 * S * 3, 10, 8), antiGlow, x, -30, z); anti.push(a); }
  // the SHIELD
  const shield = new THREE.Mesh(new THREE.IcosahedronGeometry(80, 2), new THREE.MeshBasicMaterial({ color: '#5affc0', wireframe: true, transparent: true, opacity: 0.3 })); g.add(shield);
  scene.add(g);
  return { g, shield, anti, bay, pos: new THREE.Vector3(), shieldHits: VS.shieldHits, hp: VS.hullHealth, dead: false, deadT: 0, shotT: rand(1, 3), yaw: 0, land: 0, home: new THREE.Vector3() };
}
function spawnCell(x, z) { const c = new THREE.Group(), core = new THREE.Mesh(new THREE.OctahedronGeometry(1.2), antiMat), glow = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 8), antiGlow); c.add(core, glow); c.position.set(x, heightAt(x, z) + 2, z); scene.add(c); vs.cells.push(c); }
function nearCell() { if (vs.stage !== 2 || jack.inSpace || jack.inSea) return null; return vs.cells.find(c => Math.hypot(jack.pos.x - c.position.x, jack.pos.z - c.position.z) < 5) || null; }
function takeCell(c) { scene.remove(c); vs.cells.splice(vs.cells.indexOf(c), 1); vs.ammo += VS.shotsPerCell; toast(`⚛️ ANTIMATTER CELL! Your next ${vs.ammo} shots are ANTIMATTER LASERS: deadly, and there is FRIENDLY FIRE, so keep them away from your allies!`, 6); }
function startVenture() {
  vs.stage = 1; vs.ships.forEach(v => scene.remove(v.g)); vs.ships = []; vs.cells.forEach(c => scene.remove(c)); vs.cells = [];
  for (let i = 0; i < VS.ships; i++) { const v = makeVentureStar(), a = Math.atan2(jack.pos.x, jack.pos.z) + (i - 1) * 0.8, r = 170 + i * 25; v.home.set(jack.pos.x + Math.sin(a) * r, 0, jack.pos.z + Math.cos(a) * r); v.home.y = Math.max(heightAt(v.home.x, v.home.z), WATER_Y) + 95; v.yaw = a + Math.PI / 2; v.pos.set(v.home.x + 600, v.home.y + 900, v.home.z - 400); v.g.position.copy(v.pos); vs.ships.push(v); }
  cine = { kind: 'venture', t: 0, step: -1 }; setCine(true, 'CHAPTER 48: THE VENTURE STARS');
}
function hitVenture(b) {
  if (vs.stage !== 2) return false; const p = b.mesh.position;
  for (const v of vs.ships) { if (v.dead) continue; const d = p.distanceTo(v.pos);
    if (v.shieldHits > 0 && d < 80) {
      if (b.anti) { v.shieldHits--; v.shield.material.opacity = 0.1 + v.shieldHits / VS.shieldHits * 0.25; boom(p.clone(), 3); if (v.shieldHits <= 0) { v.shield.visible = false; toast('⚛️ SHIELD DOWN! Now blast the Venture Star!', 4); } else toast(`⚛️ Antimatter laser hit! Shield ${v.shieldHits}/${VS.shieldHits}. Antimatter shots left: ${vs.ammo}`, 2); }
      else if (vs.msgT <= 0) { vs.msgT = 4; toast('🛡️ Your blasts bounce off the shield! Grab an ANTIMATTER CELL (purple dots) and use their own antimatter against them!', 4); }
      return true; }
    if (v.shieldHits <= 0 && d < 45) { v.hp -= b.dmg; if (v.hp <= 0) { v.dead = true; v.deadT = 0; roarShake = 1.5; jack.samples += 10; const left = vs.ships.filter(s => !s.dead).length; toast(left ? `💥 VENTURE STAR DESTROYED! ${left} left.` : '💥 The last Venture Star is going down...', 5); } return true; }
  }
  return false;
}
function updateVenture(dt, time) {
  vs.msgT -= dt;
  if (vs.stage === 0) { if (cp.stage === 3 && started && !cine) { vs.waitT += dt; if (vs.waitT > VS.arrivesAfter) startVenture(); } return; }
  if (vs.stage === 3) return;
  vs.cells.forEach((c, i) => { c.rotation.y += dt * 2; c.position.y = heightAt(c.position.x, c.position.z) + 2 + Math.sin(time * 3 + i) * 0.4; });
  if (vs.stage === 1 && cine && cine.kind === 'venture') {
    const T = (cine.t += dt), k = Math.min(1, Math.max(0, (T - 3) / 9)), e = k * k * (3 - 2 * k);
    vs.ships.forEach((v, i) => { v.pos.set(v.home.x + 600 * (1 - e), v.home.y + 900 * (1 - e), v.home.z - 400 * (1 - e)); v.g.position.copy(v.pos); v.g.rotation.set(0, v.yaw, 0); v.anti.forEach((a, j) => a.scale.setScalar(1 + Math.sin(time * 20 + j) * 0.3 + (1 - e) * 1.5)); });
    if (T > 3 && T < 13 && Math.floor(T * 2) !== Math.floor((T - dt) * 2)) { flash(80); const v = vs.ships[Math.floor(rand(0, vs.ships.length))]; boom(v.pos.clone().add(new THREE.Vector3(0, -12, 0)), 4); }
    const caps = [[3, 'The new star was never a star... it is a FLEET.'], [7, 'They land with ANTIMATTER.'], [11, 'They are here to destroy everything we know. Not even a fire mech stands a chance.'], [16, 'We use their own ANTIMATTER against them. Got it, crew?']];
    for (const [at, txt] of caps) if (T >= at && cine.step < at) { cine.step = at; setCine(true, txt); if (at === 7) { playRoar(0.4); roarShake = 1; } }
    if (T > 20) { cine = null; setCine(false); vs.stage = 2; story.healed = story.healed; mm.starGone = true;
      vs.ships.forEach(v => { for (let k = 0; k < 2; k++) { const a = rand(0, 6.3); spawnCell(v.home.x + Math.sin(a) * rand(20, 40), v.home.z + Math.cos(a) * rand(20, 40)); } });
      toast('⚛️ The landings dropped ANTIMATTER CELLS (purple dots). Grab one (E), then shoot the shields with ANTIMATTER LASERS!', 9);
      if (!seenDeep.has('antimatter')) { seenDeep.add('antimatter'); FACTS.push({ title: '⚛️ Antimatter', text: 'Antimatter is real! Every tiny particle has an opposite twin. When antimatter touches normal matter, both disappear in a flash of pure <b>energy</b>. Scientists at <b>CERN</b> make tiny amounts of it, but all the antimatter ever made would not even light a light bulb for long.' }); factsKnown = FACTS.length; } }
    return;
  }
  if (vs.stage === 2) {
    let alive = 0;
    for (const v of vs.ships) {
      if (v.dead) { v.deadT += dt; v.g.rotation.z = Math.min(0.8, v.deadT * 0.3); v.pos.y -= dt * (6 + v.deadT * 6); v.g.position.copy(v.pos); if (Math.floor(v.deadT * 3) !== Math.floor((v.deadT - dt) * 3) && v.deadT < 6) boom(v.pos.clone().add(new THREE.Vector3(rand(-30, 30), rand(-10, 10), rand(-30, 30))), 8); if (v.deadT > 6 && v.g.visible) { v.g.visible = false; boom(v.pos.clone(), 20); } continue; }
      alive++;
      v.pos.set(v.home.x + Math.sin(time * 0.2 + v.yaw) * 20, v.home.y + Math.sin(time * 0.7 + v.yaw) * 3, v.home.z + Math.cos(time * 0.2 + v.yaw) * 20); v.g.position.copy(v.pos);
      v.shield.rotation.y += dt * 0.3; v.anti.forEach((a, j) => a.scale.setScalar(0.8 + Math.sin(time * 12 + j) * 0.2));
      const d = Math.hypot(jack.pos.x - v.pos.x, jack.pos.z - v.pos.z);
      if (d < 260 && !jack.dead && !jack.inSpace && !jack.inSea && (v.shotT -= dt) <= 0) { v.shotT = 2.2; enemyShot(v.pos.clone().add(new THREE.Vector3(0, -10, 0)), new THREE.Vector3(jack.pos.x, jack.pos.y + 1, jack.pos.z), 90, '#ffd23a', 0.9, VS.beamDamage); }
    }
    if (vs.ammo <= 0 && vs.cells.length === 0 && alive) { const v = vs.ships.find(s => !s.dead && s.shieldHits > 0); if (v) { for (let k = 0; k < 2; k++) { const a = rand(0, 6.3); spawnCell(jack.pos.x + Math.sin(a) * 25, jack.pos.z + Math.cos(a) * 25); } toast('⚛️ More ANTIMATTER CELLS leaked from the ships (purple dots)!', 4); } }
    if (!alive && vs.ships.every(v => v.deadT > 7) && !cine) { cine = { kind: 'venturewin', t: 0, step: -1 }; setCine(true, 'The Venture Stars that landed are destroyed...'); }
  }
  if (cine && cine.kind === 'venturewin') {
    const T = (cine.t += dt);
    if (T >= 4 && cine.step < 4) { cine.step = 4; setCine(true, 'Jack fires the last ANTIMATTER into the sky... at the MAIN Venture Star fleet.'); }
    if (T >= 7 && cine.step < 7) { cine.step = 7; flash(600); roarShake = 2; playRoar(0.8); }
    if (T >= 8 && cine.step < 8) { cine.step = 8; setCine(true, 'The new star goes dark. The MAIN FLEET is DESTROYED!'); story.fleetGone = true; }
    if (T > 13) { cine = null; setCine(false); vs.stage = 3; jack.samples += 30; toast('🏆 CHAPTER 48 COMPLETE! You used their own antimatter to destroy the Venture Star fleet. +30 samples!', 9); }
  }
}

// FRIENDLY FIRE (Patrick): antimatter lasers are deadly, so keep them away from your allies!
function antiFriendlyFire(b) {
  const p = b.mesh.position;
  for (let i = soldiers.length - 1; i >= 0; i--) { const sd = soldiers[i]; if (p.distanceTo(tmp.set(sd.pos.x, sd.pos.y + 1.5, sd.pos.z)) < 2.2) { scene.remove(sd.g); soldiers.splice(i, 1); boom(p.clone(), 2); toast('⚠️ FRIENDLY FIRE! Your antimatter laser hit one of your SOLDIERS!', 4); return true; } }
  for (const t of titans) if (t.tamed && !t.dead && Math.hypot(p.x - t.pos.x, p.z - t.pos.z) < t.radius * 0.7 && p.y < t.pos.y + 16) { t.health -= b.dmg; boom(p.clone(), 3); toast('⚠️ FRIENDLY FIRE! You hit your own tamed titan with ANTIMATTER!', 4); if (t.health <= 0) { t.dead = true; t.deadT = 0; t.tamed = false; t.beam.visible = false; } return true; }
  if (baby.tamed && p.distanceTo(tmp.set(baby.pos.x, baby.pos.y + 2, baby.pos.z)) < 3.5) { boom(p.clone(), 2); toast('⚠️ FRIENDLY FIRE! You hit Baby Thunderclaw! Careful with the antimatter!', 4); return true; }
  return false;
}
function hollowCamera() {
  const T = cine.t;
  if (cine.kind === 'waste') {
    const b = cine.b, T = cine.t, fx = -Math.sin(b.g.rotation.y + Math.PI), fz = -Math.cos(b.g.rotation.y + Math.PI);
    const dx = Math.sin(b.g.rotation.y), dz = Math.cos(b.g.rotation.y), push = 6 + T * 5;
    camera.position.set(b.x + dx * push, heightAt(b.x, b.z) + 3 + T * 1.5, b.z + dz * push);
    camera.lookAt(b.x + dx * (push + 60), heightAt(b.x, b.z) + 4, b.z + dz * (push + 60));
  } else if (cine.kind === 'starzilla') {
    const S = star, T = cine.t, sh = roarShake > 0 ? rand(-1, 1) : 0;
    if (cine.stage === 'jack') { const a = S.yaw + 1.2; camera.position.set(jack.pos.x + Math.sin(a) * 30 + sh, jack.pos.y + 14, jack.pos.z + Math.cos(a) * 30); camera.lookAt((jack.pos.x + S.pos.x) / 2, S.pos.y + 20, (jack.pos.z + S.pos.z) / 2); }
    else { const a = S.yaw + 0.5 + T * 0.04; camera.position.set(S.pos.x + Math.sin(a) * 95 + sh, S.pos.y + 30 + sh, S.pos.z + Math.cos(a) * 95); camera.lookAt(S.pos.x, S.pos.y + 22 * S.k, S.pos.z); }
  } else if (cine.kind === 'fmtalk') {
    const c = fm.camp, a = 0.6 + cine.t * 0.05;
    camera.position.set(c.x + Math.sin(a) * 12, heightAt(c.x, c.z) + 5, c.z + Math.cos(a) * 12); camera.lookAt(c.x, heightAt(c.x, c.z) + 1.8, c.z);
  } else if (cine.kind === 'venture') {
    const v = vs.ships[1] || vs.ships[0]; camera.position.set(jack.pos.x - 30, jack.pos.y + 12, jack.pos.z - 30); camera.lookAt(v.pos.x, v.pos.y, v.pos.z);
  } else if (cine.kind === 'venturewin') {
    camera.position.set(jack.pos.x - 12, jack.pos.y + 4, jack.pos.z - 12); camera.lookAt(jack.pos.x + 200, jack.pos.y + (cine.t < 8 ? 120 : 300), jack.pos.z + 200);
  } else if (cine.kind === 'coopermsg') {
    const o = cine.t * 0.1; camera.position.set(jack.pos.x + Math.sin(o) * 9, jack.pos.y + 4, jack.pos.z + Math.cos(o) * 9); camera.lookAt(jack.pos.x, jack.pos.y + 2.2, jack.pos.z);
  } else if (cine.kind === 'nw') {
    const a = cine.t * 0.06; camera.position.set(NW.x + Math.sin(a) * 120, heightAt(NW.x, NW.z) + 40 + cine.t * 2, NW.z + Math.cos(a) * 120); camera.lookAt(NW.x, heightAt(NW.x, NW.z) + 10 + (cine.t > 8 ? cine.t * 6 : 0), NW.z);
  } else if (cine.kind === 'scat') {
    if (cine.t < 8) { const a = cine.t * 0.2; camera.position.set(jack.pos.x + Math.sin(a) * 14, jack.pos.y + 6, jack.pos.z + Math.cos(a) * 14); camera.lookAt(jack.pos.x, jack.pos.y + 2, jack.pos.z); }
    else { const G = sc.giant.position; camera.position.set(jack.pos.x + 10, jack.pos.y + 4, jack.pos.z + 14); camera.lookAt(cine.t < 15 ? G.x : jack.pos.x, cine.t < 15 ? G.y : jack.pos.y + 2, cine.t < 15 ? G.z : jack.pos.z); }
  } else if (cine.kind === 'entry') {
    const R = ent.rocket.position; camera.position.set(R.x + 16, R.y + 10 + (cine.t < 4 ? 6 : 0), R.z + 22); camera.lookAt(R.x, R.y - 2, R.z);
  } else if (cine.kind === 'jm') {
    const S = jm.ship, P = jm.p01; let L = S.visible ? S.position : jm.portal.position; if (cine.t > 22.5 && P) L = P.position; camera.position.set(jack.pos.x + 8, jack.pos.y + 3, jack.pos.z + 12); camera.lookAt(L.x, L.y, L.z);
  } else if (cine.kind === 'rrmsg') {
    const a = cine.t * 0.03, P = RPB; camera.position.set(P.x + Math.sin(a) * 170, SPACE_Y + 60, P.z + Math.cos(a) * 170); camera.lookAt(P.x, SPACE_Y - 5, P.z);
  } else if (cine.kind === 'rrpump') {
    const b = cine.p.b; camera.position.set(b.x + b.R + 50, SPACE_Y + 35, b.z + 50); camera.lookAt(b.x, SPACE_Y, b.z);
  } else if (cine.kind === 'rrwash') {
    camera.position.set(RPB.x + 150, SPACE_Y + 110, RPB.z + 150); camera.lookAt(RPB.x, SPACE_Y + 20, RPB.z);
  } else if (cine.kind.startsWith('ob')) {
    camera.position.copy(ob.cam); camera.lookAt(ob.look);
  } else if (cine.kind.startsWith('xm')) {
    camera.position.copy(xm.cam); camera.lookAt(xm.look);
  } else if (cine.kind.startsWith('sw')) {
    camera.position.copy(sw.cam); camera.lookAt(sw.look);
  } else if (cine.kind.startsWith('inf')) {
    camera.position.copy(inf.cam); camera.lookAt(inf.look);
  } else if (cine.kind.startsWith('sso')) {
    camera.position.copy(ss.cam); camera.lookAt(ss.look);
  } else if (cine.kind.startsWith('nm')) {
    camera.position.copy(nm.cam); camera.lookAt(nm.look);
  } else if (cine.kind === 'rgland' || cine.kind === 'rgnast' || cine.kind === 'rgfreeze') {
    camera.position.copy(rg.cam); camera.lookAt(rg.look);
  } else if (cine.kind === 'nbr') {
    camera.position.copy(nr.cam); camera.lookAt(nr.look);
  } else if (cine.kind === 'brip') {
    camera.position.copy(br.cam); camera.lookAt(br.look);
  } else if (cine.kind === 'itking') {
    const T = cine.t, K = ds.king ? ds.king.pos : jack.pos, y0 = heightAt(SPI.x, SPI.z);
    if (T < 9) { camera.position.set(K.x - 40, heightAt(K.x, K.z) + 25 + Math.max(0, K.y - heightAt(K.x, K.z)) * 0.5, K.z - 60); camera.lookAt(K.x, K.y + 5, K.z); }
    else if (T < 20) { camera.position.set(SPI.x - 110, y0 + 30, SPI.z - 110); camera.lookAt(SPI.x, y0 + 50, SPI.z); }
    else { const s = it.sents[0]; camera.position.set(s.pos.x - 40, s.pos.y + 20, s.pos.z + 30); camera.lookAt(s.pos.x, s.pos.y + 25, s.pos.z); }
  } else if (cine.kind === 'itspire') {
    const R = it.reacher.pos, y0 = heightAt(SPI.x, SPI.z); if (cine.t < 13.5) { camera.position.set(SPI.x + (R.x - SPI.x) * 2.2 + 30, y0 + 40, SPI.z + (R.z - SPI.z) * 2.2 + 30); camera.lookAt(SPI.x, y0 + 30, SPI.z); }
    else { camera.position.set(jack.pos.x - 10, jack.pos.y + 6, jack.pos.z - 16); camera.lookAt(ds.L0.clone().lerp(ds.tip.position, 0.6)); }
  } else if (cine.kind === 'itstar') {
    camera.position.set(jack.pos.x + 170, jack.pos.y + 15, jack.pos.z + 170); const S = it.star.visible ? it.star.position : it.gate.position, k = cine.t > 11 ? 0.5 : 0; camera.lookAt(S.x + (ds.tip.position.x - S.x) * k, S.y + (ds.tip.position.y - S.y) * k, S.z + (ds.tip.position.z - S.z) * k);
  } else if (cine.kind === 'dsgreen') {
    const mid = ds.L0.clone().lerp(ds.tip.position, 0.6), L = cine.t < 7 ? new THREE.Vector3(jack.pos.x + 80, jack.pos.y + 140, jack.pos.z + 40) : cine.t < 16 ? mid : new THREE.Vector3(DSP.x, heightAt(DSP.x, DSP.z) + 25, DSP.z + 20);
    if (cine.t >= 7 && cine.t < 16) camera.position.set(jack.pos.x + 170, jack.pos.y + 15, jack.pos.z + 170); else camera.position.set(jack.pos.x - 10, jack.pos.y + 5, jack.pos.z - 16); camera.lookAt(L);
  } else if (cine.kind === 'dsstop') {
    const L = ds.tip.visible ? ds.tip.position : new THREE.Vector3(DSP.x, heightAt(DSP.x, DSP.z) + 200, DSP.z); camera.position.set(DSP.x + 40, heightAt(DSP.x + 40, DSP.z - 60) + 12, DSP.z - 60); camera.lookAt(L);
  } else if (cine.kind === 'dsking') {
    const k = ds.king.pos, T = cine.t;
    if (T < 16) { const mx = (k.x + jack.pos.x) / 2, mz = (k.z + jack.pos.z) / 2, a = 2.2 + T * 0.03; camera.position.set(mx + Math.sin(a) * 18, heightAt(mx, mz) + 6 + (T < 4 ? 10 : 0), mz + Math.cos(a) * 18); camera.lookAt(mx, (T < 4 ? k.y : heightAt(mx, mz)) + 4, mz); }
    else if (T < 21 && ds.ice) { const P = ds.ice.position; camera.position.set(P.x - 25, P.y + 10, P.z - 25); camera.lookAt(P); }
    else { const V = VOLCANO, y = heightAt(V.x, V.z); camera.position.set(V.x - 90, y + 50, V.z - 90); camera.lookAt(V.x, y, V.z); }
  } else if (cine.kind === 'bhport') {
    if (cine.t < 4.6) { const a = cine.t * 0.25; camera.position.set(jack.pos.x + Math.sin(a) * 16, jack.pos.y + 9, jack.pos.z + Math.cos(a) * 16); camera.lookAt(jack.pos.x, jack.pos.y, jack.pos.z); }
    else { const C = bh.C, k = Math.min(1, (cine.t - 6) / 4); camera.position.set(jack.pos.x + 10, jack.pos.y + 4, jack.pos.z + 16); camera.lookAt(jack.pos.x + (C.x - jack.pos.x) * Math.max(0, k), jack.pos.y + 2 + (C.y - jack.pos.y) * Math.max(0, k), jack.pos.z + (C.z - jack.pos.z) * Math.max(0, k)); }
  } else if (cine.kind === 'bhmach') {
    const m = cine.m, y = bhGY(m.x, m.z), C = bh.C; camera.position.set(m.x + (m.x - C.x) * 0.06, y + 12, m.z + (m.z - C.z) * 0.06); camera.lookAt(cine.t < 1.5 ? m.x : (m.x + C.x) / 2, cine.t < 1.5 ? y + 9 : (y + C.y) / 2, cine.t < 1.5 ? m.z : (m.z + C.z) / 2);
  } else if (cine.kind === 'bhworm') {
    if (cine.t < 11) { const C = bh.C; camera.position.set(BHP.x + 20, bhGY(BHP.x + 20, BHP.z + 110) + 25, BHP.z + 110); camera.lookAt(C.x, C.y, C.z); }
    else { const G = bh.tunnel.position, sp = 60 + Math.pow(cine.t - 11, 2) * 4, z = -((cine.t - 11) * sp) % 700; camera.position.set(G.x + Math.sin(-z / 12 * 0.25) * 6, G.y + Math.cos(-z / 12 * 0.18) * 5, G.z + z); camera.lookAt(G.x, G.y, G.z + z - 40); camera.rotateZ(cine.t * 0.6); }
  } else if (cine.kind === 'jmpod') {
    const P = jm.p01.position; camera.position.set(P.x + 14, P.y + 4, P.z + 14); camera.lookAt(P.x + 3, P.y - 1, P.z + 2);
  } else if (cine.kind === 'scring') {
    const G = sc.ring.position; camera.position.set(jack.pos.x - 8, jack.pos.y + 3, jack.pos.z + 10); camera.lookAt(G.x, G.y, G.z);
  } else if (cine.kind === 'scpod') {
    const P = sc.pod, y = spaceGroundY(SCB, P.x, P.z); camera.position.set(P.x + 26, y + 14, P.z + 30); camera.lookAt(P.x, y + 14, P.z);
  } else if (cine.kind === 'pago') {
    const y = heightAt(GB.x, GB.z), s0 = ph.ships[1] || ph.ships[0]; camera.position.set(ph.dock.x + 70, y + 30 + Math.max(0, cine.t - 3) * 8, ph.dock.z + 90); camera.lookAt(s0.position.x, s0.position.y - 15, s0.position.z);
  } else if (cine.kind === 'paland') {
    const a = 0.4 + cine.t * 0.05; camera.position.set(PAB.x + Math.sin(a) * 110, SPACE_Y + 45, PAB.z + Math.cos(a) * 110); camera.lookAt(PAB.x, SPACE_Y + (cine.t > 4 ? 40 : 5), PAB.z + 10);
  } else if (cine.kind === 'paend') {
    camera.position.set(jack.pos.x + 14, jack.pos.y + 7, jack.pos.z + 14); camera.lookAt(jack.pos.x, jack.pos.y + 2, jack.pos.z);
  } else if (cine.kind === 'phgo') {
    const y = heightAt(GB.x, GB.z), s0 = ph.ships[1] || ph.ships[0]; camera.position.set(ph.dock.x + 70, y + 30 + Math.max(0, cine.t - 4) * 8, ph.dock.z + 90); camera.lookAt(s0.position.x, s0.position.y - 15, s0.position.z);
  } else if (cine.kind === 'phland') {
    camera.position.set(PHB.x + 60, SPACE_Y + 45, PHB.z + 120); camera.lookAt(PHB.x, SPACE_Y + 10, PHB.z);
  } else if (cine.kind === 'phend') {
    camera.position.set(PHB.x + 230, SPACE_Y + 110, PHB.z + 230); camera.lookAt(PHB.x, PHB.cy + 20, PHB.z);
  } else if (cine.kind === 'mrescue') {
    const py = heightAt(TPP.x, TPP.z), t = mr.tri; if (cine.t < 14) { camera.position.set(TPP.x - 30, py + 40, TPP.z + 75); camera.lookAt(TPP.x + 12, py + 18, TPP.z + 12); } else { camera.position.set(t.pos.x + 50, t.pos.y + 30, t.pos.z - 40); camera.lookAt(t.pos.x, t.pos.y + 24, t.pos.z); }
  } else if (cine.kind === 'mrbase') {
    const a = 0.5 + cine.t * 0.07, y = heightAt(GB.x, GB.z); camera.position.set(GB.x + Math.sin(a) * 60, y + 26, GB.z + Math.cos(a) * 60); camera.lookAt(GB.x, y + 6, GB.z);
  } else if (cine.kind === 'mrbuild') {
    const y = heightAt(GB.x, GB.z); camera.position.set(GB.x + 40, y + 22, GB.z + 30); camera.lookAt(GB.x + 18, y + 16, GB.z - 10);
  } else if (cine.kind === 'tpmech') {
    const M = tp.mechCopy ? tp.mechCopy.position : jack.pos; camera.position.set(jack.pos.x - 22, jack.pos.y + 14, jack.pos.z - 30); camera.lookAt(M.x, M.y + 10, M.z);
  } else if (cine.kind === 'tpcave') {
    const y = heightAt(TPC.x, TPC.z); camera.position.set(TPC.x + 7, y + 5, TPC.z + 9); camera.lookAt(jack.pos.x, jack.pos.y + 1.5, jack.pos.z);
  } else if (cine.kind === 'tpend') {
    const hp = tp.prime.head.getWorldPosition(new THREE.Vector3()), dx = jack.pos.x - hp.x, dz = jack.pos.z - hp.z, d = Math.hypot(dx, dz) || 1; camera.position.set(jack.pos.x + dx / d * 16 + 6, jack.pos.y + 13, jack.pos.z + dz / d * 16); camera.lookAt(hp.x, hp.y - 12, hp.z);
  } else if (cine.kind === 'nwcap') {
    camera.position.set(jack.pos.x + 25, jack.pos.y + 6, jack.pos.z + 25); camera.lookAt(jack.pos.x, jack.pos.y + 4, jack.pos.z);
  } else if (cine.kind === 'waking') {
    const t0 = wk.tris[0], P = t0.pos, a = cine.t * 0.08; camera.position.set(P.x + Math.sin(a) * 70, P.y + 25, P.z + Math.cos(a) * 70); camera.lookAt(P.x, P.y + 28, P.z);
  } else if (cine.kind === 'wkportal') {
    const y = heightAt(wk.px, wk.pz); camera.position.set(wk.px + 18, y + 10, wk.pz + 30); camera.lookAt(wk.px, y + 10, wk.pz);
  } else if (cine.kind === 'esmsg' || cine.kind === 'esend') {
    const P = es.boss.pos, a = 0.6 + cine.t * 0.05; if (cine.kind === 'esend' && cine.t > 7.5 && es.papers[1]) { const q = es.papers[1].position; camera.position.set(q.x + 10, q.y + 5, q.z + 12); camera.lookAt(q.x - 4, q.y, q.z - 3); } else { camera.position.set(P.x + Math.sin(a) * 110, P.y + 40, P.z + Math.cos(a) * 110); camera.lookAt(P.x, P.y + 30, P.z); }
  } else if (cine.kind === 'utra' || cine.kind === 'utraend') {
    const P = ut.g.position; if (cine.kind === 'utraend' && cine.t > 11.5) { camera.position.set(jack.pos.x + 9, jack.pos.y + 5, jack.pos.z + 9); camera.lookAt(jack.pos.x, jack.pos.y + 2, jack.pos.z); } else { camera.position.set(P.x * 0.15, SPACE_Y + 60, P.z * 0.15); camera.lookAt(P.x, P.y, P.z); }
  } else if (cine.kind === 'pgmsg') {
    const a = cine.t * 0.05; camera.position.set(PGB.x + Math.sin(a) * 260, SPACE_Y + 90, PGB.z + Math.cos(a) * 260); camera.lookAt(PGB.x, SPACE_Y, PGB.z);
  } else if (cine.kind === 'pgend') {
    camera.position.set(pg.bx + 6, spaceGroundY(PGB, pg.bx, pg.bz) + 5, pg.bz + 6); camera.lookAt(pg.bx, spaceGroundY(PGB, pg.bx, pg.bz) + 2.5, pg.bz);
  } else if (cine.kind === 'bunkhon' || cine.kind === 'bunkhonend') {
    const P = bu.g.position; camera.position.set(jack.pos.x, jack.pos.y + 8, jack.pos.z); camera.lookAt(P.x, P.y, P.z);
  } else if (cine.kind === 'p47ship') {
    const a = 0.9 + cine.t * 0.04; camera.position.set(P47.x + 20 + Math.sin(a) * 240, SPACE_Y + 60, P47.z - 20 + Math.cos(a) * 240); camera.lookAt(P47.x + 20, SPACE_Y + 110, P47.z - 20);
  } else if (cine.kind === 'tisuit') {
    const a = cine.t * 0.25, r = 14 - Math.min(cine.t, 15) * 0.5; camera.position.set(jack.pos.x + Math.sin(a) * r, jack.pos.y + 4, jack.pos.z + Math.cos(a) * r); camera.lookAt(jack.pos.x, jack.pos.y + 2.5, jack.pos.z);
  } else if (cine.kind === 'cooperfind' || cine.kind === 'cooperend') {
    const B = cp.boss, a = B.yaw + 0.5, r = cine.kind === 'cooperfind' ? 70 - Math.min(cine.t, 10) * 3.5 : 50; camera.position.set(B.pos.x + Math.sin(a) * r, B.pos.y + 22, B.pos.z + Math.cos(a) * r); camera.lookAt(B.pos.x, B.pos.y + 20, B.pos.z);
  } else if (cine.kind === 'hive') {
    const sh = roarShake > 0 ? rand(-1, 1) : 0, a = Math.atan2(jack.pos.x - cine.x, jack.pos.z - cine.z) + 0.4;
    camera.position.set(cine.x + Math.sin(a) * 190 + sh, WATER_Y + 45 + sh, cine.z + Math.cos(a) * 190); camera.lookAt(cine.x, WATER_Y + 30 * Math.min(1, Math.max(0, cine.t - 6) / 5), cine.z);
  } else if (cine.kind === 'hiveburn') {
    const a = hive.yaw + 1.3; camera.position.set(hive.pos.x + Math.sin(a) * 160, hive.pos.y + 70, hive.pos.z + Math.cos(a) * 160); camera.lookAt(hive.pos.x, hive.pos.y + 15, hive.pos.z);
  } else if (cine.kind === 'megarepair') {
    const o = 0.4 + cine.t * 0.12, r = 70 + cine.t * 3;
    camera.position.set(aegis.pad.x + Math.sin(o) * r, SPACE_Y + 30 + cine.t * 2, aegis.pad.z + Math.cos(o) * r); camera.lookAt(aegis.pad.x, SPACE_Y + 10 + mech.group.scale.x * 8, aegis.pad.z);
  } else if (cine.kind === 'nuke') {
    const a = cine.a, T = cine.t, sh = roarShake > 0 ? rand(-1.2, 1.2) : 0;
    if (T < 28) { const back = 25 + T * 1.2; camera.position.set(jack.pos.x - Math.sin(a) * back + sh, jack.pos.y + 18 + T * 1.5 + sh, jack.pos.z - Math.cos(a) * back); camera.lookAt(jack.pos.x + Math.sin(a) * 300, jack.pos.y + 20 + Math.max(0, T - 8) * 8, jack.pos.z + Math.cos(a) * 300); }
    else { const w = fm.wrecks && fm.wrecks[0], o = 0.5 + (T - 28) * 0.08; if (w) { camera.position.set(w.pos.x + Math.sin(o) * 30, w.pos.y + 12, w.pos.z + Math.cos(o) * 30); camera.lookAt(w.pos.x, w.pos.y + 8, w.pos.z); } }
  } else if (cine.kind === 'firewar') {
    const a = cine.a, sh = roarShake > 0 ? rand(-0.6, 0.6) : 0, back = 20 + cine.t * 1.5;
    camera.position.set(jack.pos.x - Math.sin(a) * back + sh, jack.pos.y + 16 + cine.t * 0.6 + sh, jack.pos.z - Math.cos(a) * back);
    camera.lookAt(jack.pos.x + Math.sin(a) * 200, jack.pos.y + 14, jack.pos.z + Math.cos(a) * 200);
  } else if (cine.kind === 'tririse') {
    const z = cine.zone, a = cine.a, sh = roarShake > 0 ? rand(-0.8, 0.8) : 0;
    camera.position.set(z.x + Math.sin(a) * 85 + sh, heightAt(z.x, z.z) + 34 + sh, z.z + Math.cos(a) * 85);
    camera.lookAt(z.x, heightAt(z.x, z.z) + 10 + Math.min(1, Math.max(0, cine.t - 5) / 4) * 14, z.z);
  } else if (cine.kind === 'mars') {
    const M = marsBody, T = cine.t, sh = roarShake > 0 ? rand(-2, 2) : 0;
    camera.position.set(M.x - 60 + T * 4 + sh, SPACE_Y + 160 + sh, M.z + 520 - T * 6);
    camera.lookAt(M.x, SPACE_Y - 20, M.z);
  } else if (cine.kind === 'future') {
    const T = cine.t;
    const orbit = T * 0.25;
    camera.position.set(jack.pos.x + Math.sin(orbit) * (6 + Math.max(0, T - 3.5)), jack.pos.y + 3.2, jack.pos.z + Math.cos(orbit) * (6 + Math.max(0, T - 3.5)));
    if (T < 6.5) camera.lookAt(jack.pos.x, jack.pos.y + 2.6, jack.pos.z);
    else { const k = Math.min(1, (T - 6.5) / 2.5); camera.lookAt(jack.pos.x + 420 * k, jack.pos.y + 2.5 + 520 * k, jack.pos.z - 640 * k); }
  } else if (cine.kind === 'powerhouse') {
    const a = ape.yaw + 0.9;
    camera.position.set(ape.pos.x + Math.sin(a) * 70, ape.pos.y + 30 + (roarShake > 0 ? rand(-0.8, 0.8) : 0), ape.pos.z + Math.cos(a) * 70);
    camera.lookAt(ape.pos.x, ape.pos.y + 22, ape.pos.z);
  } else if (cine.kind === 'fall') {
    const a = T * 0.15;
    camera.position.set(ISL.x + Math.cos(a) * 120, 70 - T * 4 + (roarShake > 0 ? rand(-1, 1) : 0), ISL.z + Math.sin(a) * 120);
    camera.lookAt(ISL.x, 0, ISL.z);
  } else {
    const a = -0.6 + T * 0.12;
    camera.position.set(HOL.x + Math.cos(a) * 60, 40 + T * 6 + (roarShake > 0 ? rand(-0.8, 0.8) : 0), HOL.z + Math.sin(a) * 60);
    camera.lookAt(HOL.x - Math.cos(a) * 200, 30, HOL.z - Math.sin(a) * 200);
  }
  roarShake -= 1 / 60;
}

function updateEruption(dt, time) {
  // turtles wander the beach
  for (const t of turtles) { t.a += t.sp * dt * 10; const r = ISL.R - 70; t.g.position.set(ISL.x + Math.cos(t.a) * r, 0, ISL.z + Math.sin(t.a) * r); t.g.position.y = Math.max(islandHeight(t.g.position.x, t.g.position.z), WATER_Y + 0.3); t.g.rotation.y = -t.a + (t.sp > 0 ? 0 : Math.PI); }
  if (pelican.g.visible) pelican.props.forEach(p => { p.rotation.z += dt * (pelFlight ? 20 : 4); p.scale.setScalar(1 + Math.sin(performance.now() * 0.01) * 0.12); });
  // countdown to the eruption
  if (!story.evacuated && !story.erupting && !creative) {
    if (story.eruptT < 0 && jack.rescued >= ERUPT.startAfterSurvivors) { story.eruptT = ERUPT.warningTime; toast('🌋 The ground is rumbling... the volcano is waking up!', 5); }
    if (story.eruptT > 0) { story.eruptT -= dt; if (story.eruptT <= 0) startEruption(); }
  }
  if (story.erupting) {
    story.bombT -= dt;
    if (story.bombT <= 0 && !jack.inSpace && !jack.inSea && jack.pos.x < 2000) {
      story.bombT = 1 / ERUPT.lavaBombsPerSecond;
      const top = new THREE.Vector3(VOLCANO.x, heightAt(VOLCANO.x, VOLCANO.z) + 10, VOLCANO.z);
      const near = Math.random() < 0.4;
      const tx = near ? jack.pos.x + rand(-25, 25) : rand(-500, 500), tz = near ? jack.pos.z + rand(-25, 25) : rand(-450, 600);
      enemyShot(top, new THREE.Vector3(tx, heightAt(tx, tz), tz), 110, lavaBombsCol, 2.2, ERUPT.lavaBombDamage, 25);
    }
    if (jack.pos.x < 2000 && Math.random() < dt * 3) camera.position.y += rand(-0.4, 0.4); // the ground shakes
  }
  // the flight
  if (pelFlight) {
    const F = pelFlight; F.t += dt;
    const u = Math.min(1, F.t / F.dur), e = u * u * (3 - 2 * u);
    const p = pelican.g.position;
    p.lerpVectors(F.from, F.to, e); p.y += Math.sin(u * Math.PI) * 140;
    pelican.g.rotation.set(0, Math.atan2(F.to.x - F.from.x, F.to.z - F.from.z), 0);
    jack.pos.set(p.x, p.y + 4, p.z); jack.vel.set(0, 0, 0);
    if (u >= 1) {
      pelFlight = null;
      parkPelican(F.toIsland ? 'island' : 'main');
      jack.group.visible = true;
      const side = pelican.g.position.clone().add(new THREE.Vector3(0, 0, 22));
      jack.pos.set(side.x, heightAt(side.x, side.z) + 1, side.z);
      // tamed titans + soldiers come along
      titans.forEach((t, i) => { if (t.tamed) t.pos.set(side.x + 30 + i * 20, 0, side.z + 30); });
      soldiers.forEach(sd => sd.pos.set(side.x + rand(-6, 6), 0, side.z + rand(-6, 6)));
      if (F.toIsland) {
        toast('🏝️ Welcome to <b>NEW HAVEN</b>, the new island! No volcano. No titans. It’s SAFE here. The survivors are building their new city! (The Pelican can fly you back any time.)', 9);
        if (!seenDeep.has('island')) { seenDeep.add('island'); FACTS.push({ title: '🏝️ The New Island', text: 'Lots of real islands, like <b>Hawaii</b>, were made by volcanoes! Lava cooled into rock layer after layer until it poked out of the ocean. Over a long time, plants and animals arrive by floating, flying and swimming, like the sea turtles on this beach.' }); factsKnown = FACTS.length; }
      } else toast('🌋 Back on the old island. Careful out there!', 4);
    }
  }
}

// ---------------------------------------------------------------- CRAWLING CREATURES
const crawlers = [];
const CRAWL_INFO = {
  dog: { name: 'Titan Dogs', biome: 'plains', hp: 120, speed: 15, see: 55, r: 3, h: 4.5,
    fact: 'Giant dogs that hunt in <b>packs</b>, just like their wild cousins, <b>wolves</b>. A wolf pack is usually a family: a mom, a dad, and their pups. They work as a team to hunt animals much bigger than one wolf could catch alone!' },
  cat: { name: 'Titan Cats', biome: 'jungle', hp: 160, speed: 20, see: 45, r: 3, h: 4,
    fact: 'Giant jungle cats that sneak up and <b>POUNCE</b>. Real big cats like jaguars hunt the same way: creep slowly, then leap! A cat\'s whiskers help it feel its way in the dark.' },
  scorpion: { name: 'Titan Scorpions', biome: 'desert', hp: 200, speed: 9, see: 40, r: 3.5, h: 3,
    fact: 'Giant desert scorpions with a stinger on the tail. Scorpions have <b>8 legs</b>, so they are not insects. They are <b>arachnids</b>, like spiders! Real scorpions <b>glow blue</b> under a black light, and nobody is totally sure why.' },
};
function makeCrawler(kind, x, z, leader) {
  const info = CRAWL_INFO[kind];
  const g = new THREE.Group();
  const mat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const legs = [];
  const box = (w, h, d, c, x0, y0, z0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x0, y0, z0); g.add(m); return m; };
  if (kind === 'dog' || kind === 'cat') {
    const fur = kind === 'dog' ? ['#8a6a48', '#5a5550', '#c9a77a'][Math.floor(Math.random() * 3)] : ['#d9a33a', '#3a3a3a', '#c9762f'][Math.floor(Math.random() * 3)];
    box(2.2, 2, 5, fur, 0, 3, 0);
    const head = box(1.9, 1.8, 2, fur, 0, 4.4, 3);
    box(1, 0.8, 1.2, kind === 'dog' ? '#3a2a1a' : '#f2c9b0', 0, 4, 4.3); // snout
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 4), mat(fur)); ear.position.set(sx * 0.6, 5.7, 2.8); g.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 5), new THREE.MeshBasicMaterial({ color: kind === 'cat' ? '#b6ff3a' : '#111' })); eye.position.set(sx * 0.55, 4.7, 4.02); g.add(eye);
    }
    const tail = box(0.4, 0.4, 3, fur, 0, 4, -3.6); tail.rotation.x = kind === 'cat' ? -0.9 : -0.5;
    for (const [lx, lz] of [[-0.8, 1.8], [0.8, 1.8], [-0.8, -1.8], [0.8, -1.8]]) {
      const leg = new THREE.Group(); leg.position.set(lx, 2.2, lz);
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.2, 0.6), mat(fur)); l.position.y = -1.1; leg.add(l); g.add(leg); legs.push(leg);
    }
  } else {
    const shell = '#3a2a22';
    box(3, 1.2, 4, shell, 0, 1.6, 0);
    box(2.2, 1, 1.6, shell, 0, 1.6, 2.6);
    for (const sx of [-1, 1]) { // claws
      const arm = box(0.5, 0.5, 2.4, shell, sx * 1.6, 1.6, 3.6); arm.rotation.y = sx * -0.4;
      box(1.2, 0.8, 1.4, '#5a3a2a', sx * 2.1, 1.6, 5);
    }
    let ty = 2, tz = -2.4;
    for (let i = 0; i < 5; i++) { box(0.8, 0.8, 1.2, shell, 0, ty, tz); ty += 0.9; tz -= 0.4 - i * 0.3; }
    const sting = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.4, 6), new THREE.MeshBasicMaterial({ color: '#59d8ff' }));
    sting.position.set(0, ty + 0.2, tz + 1); sting.rotation.x = 2.2; g.add(sting);
    for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) {
      const leg = new THREE.Group(); leg.position.set(sx * 1.4, 1.6, 1.2 - i * 0.9);
      const l = new THREE.Mesh(new THREE.BoxGeometry(2, 0.3, 0.3), mat(shell)); l.position.x = sx * 1; l.rotation.z = sx * -0.6; leg.add(l); g.add(leg); legs.push(leg);
    }
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.scale.setScalar(1.5);
  scene.add(g);
  const c = { kind, info, group: g, legs, pos: new THREE.Vector3(x, heightAt(x, z), z), home: new THREE.Vector3(x, 0, z), target: new THREE.Vector3(x, 0, z), yaw: rand(0, 6.3), hp: info.hp, dead: false, deadT: 0, state: 'wander', atkT: 0, walkT: 0, leader, r: info.r * 1.5, h: info.h * 1.5, pounceT: 0 };
  crawlers.push(c);
  return c;
}
function spotIn(biome) {
  for (let i = 0; i < 400; i++) {
    const [x, z] = biome === 'plains' ? randPlains(60) : randLand(PLAINS_R);
    if (biomeAt(x, z) === biome && heightAt(x, z) > WATER_Y + 1) return [x, z];
  }
  return randPlains(60);
}
for (let p = 0; p < CRAWL.dogPacks; p++) {
  const [x, z] = spotIn('plains');
  const lead = makeCrawler('dog', x, z, null);
  makeCrawler('dog', x + 6, z + 4, lead); makeCrawler('dog', x - 6, z + 4, lead);
}
for (let i = 0; i < CRAWL.cats; i++) { const [x, z] = spotIn('jungle'); makeCrawler('cat', x, z, null); }
for (let i = 0; i < CRAWL.scorpions; i++) { const [x, z] = spotIn('desert'); makeCrawler('scorpion', x, z, null); }
const seenCrawl = new Set();
function damageCrawler(c, n) {
  c.hp -= n; c.state = 'chase';
  if (c.leader) c.leader.state = 'chase'; // the pack helps!
  crawlers.forEach(o => { if (o.leader === c) o.state = 'chase'; });
  if (c.hp <= 0 && !c.dead) {
    c.dead = true; c.deadT = 0; jack.samples += 1;
    toast(`You beat a ${c.info.name.replace('Titan ', 'titan ').replace(/s$/, '')}! +1 sample 🦷`, 3);
  }
}
function updateCrawler(c, dt, time) {
  if (c.dead) {
    c.deadT += dt; c.group.rotation.z = Math.min(Math.PI / 2, c.deadT * 2);
    if (c.deadT > 60) { c.dead = false; c.hp = c.info.hp; c.state = 'wander'; c.group.rotation.z = 0; c.pos.set(c.home.x, 0, c.home.z); }
    else { c.group.position.y = c.pos.y; return; }
  }
  const dJack = Math.hypot(jack.pos.x - c.pos.x, jack.pos.z - c.pos.z);
  const hidden = jack.sneaking && inTallGrass(jack.pos.x, jack.pos.z);
  const canSee = !jack.dead && !jack.inSpace && !jack.inSea && !launching && !jack.swimming && dJack < (hidden ? 10 : c.info.see * (dayNight.night > 0.5 ? DN.nightMonsterBoost : 1)) && Math.hypot(jack.pos.x, jack.pos.z) > CITY_R + 2 && !atOutpost();
  if (!seenCrawl.has(c.kind) && dJack < 90 && !jack.inSpace) {
    seenCrawl.add(c.kind);
    FACTS.push({ title: '🐾 ' + c.info.name, text: c.info.fact });
    factsKnown = FACTS.length;
    toast(`🐾 Crawling Creature: <b>${c.info.name}</b>! 📖 New journal page (J)`, 4);
  }
  let goal = null, speed = 0;
  if (c.state === 'wander') {
    if (c.leader && !c.leader.dead) { goal = tmp.set(c.leader.pos.x + (c.home.x > c.leader.home.x ? 6 : -6), 0, c.leader.pos.z - 4).clone(); speed = c.leader.state === 'chase' ? c.info.speed : c.info.speed * 0.3; if (c.leader.state === 'chase') c.state = 'chase'; }
    else {
      if (Math.hypot(c.target.x - c.pos.x, c.target.z - c.pos.z) < 3) c.target.set(c.home.x + rand(-50, 50), 0, c.home.z + rand(-50, 50));
      goal = c.target; speed = c.info.speed * 0.25;
    }
    if (canSee) { c.state = 'chase'; if (c.kind === 'cat') c.pounceT = 0; }
  } else if (c.state === 'chase') {
    goal = jack.pos;
    if (c.kind === 'cat') {
      // creep slowly... then POUNCE!
      c.pounceT += dt;
      speed = dJack < 18 && c.pounceT > 2 ? 34 : c.info.speed * 0.35;
      if (dJack < 18 && c.pounceT > 2.6) c.pounceT = 0;
    } else speed = c.info.speed;
    if (dJack < c.r + 2.5) {
      speed = 0;
      c.atkT -= dt;
      if (c.atkT <= 0) { c.atkT = 1; hurtJack(CRAWL.bite); }
    }
    if (!canSee && dJack > c.info.see * 1.6) c.state = 'wander';
    if (jack.dead || jack.inSpace) c.state = 'wander';
  }
  if (c.raid && c.state === 'wander') { goal = c.raidGoal; speed = Math.hypot(c.pos.x, c.pos.z) < CITY_R + 8 ? 0 : c.info.speed * 0.6; }
  if (goal) {
    const want = Math.atan2(goal.x - c.pos.x, goal.z - c.pos.z);
    let diff = want - c.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    c.yaw += Math.sign(diff) * Math.min(Math.abs(diff), dt * 4);
  }
  if (speed) {
    c.pos.x += Math.sin(c.yaw) * speed * dt; c.pos.z += Math.cos(c.yaw) * speed * dt;
    keepOnLand(c.pos, SHORE_R - 30);
    const r = Math.hypot(c.pos.x, c.pos.z); if (r < CITY_R + 4) { c.pos.x *= (CITY_R + 4) / r; c.pos.z *= (CITY_R + 4) / r; }
    c.walkT += dt * speed * 0.5;
  }
  c.pos.y = heightAt(c.pos.x, c.pos.z);
  const hop = c.kind === 'cat' && speed > 30 ? 3 : 0;
  c.group.position.set(c.pos.x, c.pos.y + hop, c.pos.z);
  c.group.rotation.y = c.yaw;
  c.legs.forEach((l, i) => { if (c.kind === 'scorpion') l.rotation.y = Math.sin(c.walkT + i) * 0.3; else l.rotation.x = Math.sin(c.walkT + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.6; });
}

// ---------------------------------------------------------------- THE BLOOP (sea behemoth)
const bloop = { group: new THREE.Group(), angle: 2.2, t: 0, seen: false };
{
  const S = 2.2 * CRAWL.bloopSize;
  const skin = new THREE.MeshLambertMaterial({ color: '#1c3b4a', flatShading: true });
  const g = bloop.group;
  const body = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), skin); body.scale.set(1.4, 0.8, 3.2); g.add(body);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(5, 1.2, 8, 20), new THREE.MeshLambertMaterial({ color: '#6b1f2a' })); mouth.position.set(0, 0, 31); g.add(mouth);
  const glow = new THREE.MeshBasicMaterial({ color: '#7dfcff' });
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.9, 6, 5), glow); d.position.set(i % 2 ? 12 : -12, 2, 24 - i * 3.6); g.add(d); }
  for (const sx of [-1, 1]) { const fin = new THREE.Mesh(new THREE.ConeGeometry(6, 18, 3), skin); fin.position.set(sx * 14, 0, 4); fin.rotation.z = sx * Math.PI / 2; fin.scale.z = 0.2; g.add(fin); }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(8, 22, 4), skin); tail.rotation.x = -Math.PI / 2; tail.position.z = -38; tail.scale.x = 0.2; g.add(tail);
  g.scale.setScalar(S);
  scene.add(g);
}
function updateBloop(dt, time) {
  bloop.t += dt; bloop.angle -= dt * 0.012;
  const r = 960, x = Math.cos(bloop.angle) * r, z = Math.sin(bloop.angle) * r;
  // it only rises up for a little while, every 50 seconds
  const ph = (bloop.t % 50) / 50, rise = ph > 0.75 ? Math.sin((ph - 0.75) / 0.25 * Math.PI) : 0;
  bloop.group.position.set(x, WATER_Y - 40 + rise * 42, z);
  bloop.group.rotation.y = Math.atan2(Math.sin(bloop.angle), -Math.cos(bloop.angle));
  bloop.group.rotation.x = -rise * 0.3;
  const d = Math.hypot(jack.pos.x - x, jack.pos.z - z);
  if (!bloop.seen && rise > 0.3 && d < 400 && !jack.inSpace) {
    bloop.seen = true;
    FACTS.push({ title: '🔊 THE BLOOP', text: 'A sea behemoth bigger than any whale. Real life: in 1997, underwater microphones heard a giant mystery sound scientists named <b>the Bloop</b>. It was louder than any animal. Scientists think it was probably a huge <b>iceberg cracking</b>... probably. 😏' });
    factsKnown = FACTS.length;
    toast('🔊 BLOOOOOP. The sea behemoth rises! 📖 New journal page (J)', 5);
  }
  if (rise > 0.3 && d < 70 && jack.swimming) hurtJack(40 * dt);
}

// ---------------------------------------------------------------- FOOD BAR (Patrick's idea): burgers, quesadillas, steak + sweets (waffles, ice cream, donuts, cookies, cupcakes)
const meals = [];
function makeMealMesh(name) {
  const g = new THREE.Group();
  const m = c => new THREE.MeshLambertMaterial({ color: c });
  if (name === 'Burger') {
    const parts = [['#d99a4a', 0.35, 0], ['#5a3318', 0.25, 0.32], ['#f2c84b', 0.08, 0.48], ['#4fa83a', 0.08, 0.56], ['#e8a95a', 0.4, 0.78]];
    for (const [c, h, y] of parts) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, h, 16), m(c)); p.position.y = y; g.add(p); }
  } else if (name === 'Quesadilla') {
    const q = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.25, 16, 1, false, 0, Math.PI), m('#e8c27a')); q.rotation.y = Math.PI / 2; g.add(q);
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.27, 16, 1, false, 0, Math.PI), m('#ffd23f')); ch.rotation.y = Math.PI / 2; ch.position.y = 0.01; ch.scale.set(1, 1, 0.98); g.add(ch);
  } else if (name === 'Waffle') {
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.3, 1.8), m('#e0a84a')); g.add(w);
    for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const sq = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.4), m('#b8782a')); sq.position.set(i * 0.55, 0.16, k * 0.55); g.add(sq); }
    const butter = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.5), m('#fff3a0')); butter.position.y = 0.3; g.add(butter);
  } else if (name === 'Ice Cream') {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 12), m('#d9a05a')); cone.rotation.x = Math.PI; cone.position.y = 0.2; g.add(cone);
    const sc = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), m('#ffb3d1')); sc.position.y = 1.1; g.add(sc);
    const sc2 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), m('#fff6e0')); sc2.position.y = 1.7; g.add(sc2);
  } else if (name === 'Donut') {
    const d = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.35, 10, 20), m('#d9a05a')); d.rotation.x = Math.PI / 2; g.add(d);
    const ic = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.3, 10, 20, Math.PI * 2), m('#ff7ab8')); ic.rotation.x = Math.PI / 2; ic.position.y = 0.1; ic.scale.z = 0.7; g.add(ic);
  } else if (name === 'Cookie') {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 16), m('#d9a05a')); g.add(c);
    for (let i = 0; i < 6; i++) { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), m('#4a2a14')); ch.position.set(Math.cos(i) * 0.5, 0.12, Math.sin(i * 1.7) * 0.5); g.add(ch); }
  } else if (name === 'Cupcake') {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.5, 0.8, 12), m('#6bb8ff')); g.add(cup);
    const fr = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), m('#ffd1e8')); fr.position.y = 0.4; g.add(fr);
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), m('#d0102e')); cherry.position.y = 1.2; g.add(cherry);
  } else {
    const st = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), m('#8a2f25')); st.scale.set(1.2, 0.3, 0.8); g.add(st);
    const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6), m('#f2ead8')); bone.rotation.z = Math.PI / 2; bone.position.y = 0.2; g.add(bone);
  }
  // a glowing ring so you can spot food from far away
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.08, 6, 24), new THREE.MeshBasicMaterial({ color: '#fff1a8' }));
  ring.rotation.x = Math.PI / 2; ring.position.y = -0.3; g.add(ring);
  g.scale.setScalar(1.1);
  scene.add(g);
  return g;
}
for (let i = 0; i < HUNGER.foodOnMap; i++) {
  const f = HUNGER.FOODS[i % HUNGER.FOODS.length];
  const meal = { food: f, mesh: makeMealMesh(f.name), alive: true, respawnAt: 0 };
  placeMeal(meal); meals.push(meal);
}
function placeMeal(meal) {
  let x, z, tries = 0;
  do { [x, z] = randLand(20); } while ((heightAt(x, z) < WATER_Y + 1 || Math.hypot(x - VOLCANO.x, z - VOLCANO.z) < 40) && tries++ < 50);
  meal.mesh.position.set(x, heightAt(x, z) + 1.2, z); meal.mesh.visible = true; meal.alive = true;
}
function nearestMeal() {
  let best = null, bd = 3.5;
  for (const m of meals) if (m.alive) { const d = Math.hypot(m.mesh.position.x - jack.pos.x, m.mesh.position.z - jack.pos.z); if (d < bd) { bd = d; best = m; } }
  return best;
}
let hungerWarned = false, foodFactShown = false;
function eatMeal(m) {
  m.alive = false; m.mesh.visible = false; m.respawnAt = clock.elapsedTime + 90;
  jack.hunger = Math.min(HUNGER.max, jack.hunger + m.food.fills);
  toast(`${m.food.emoji} Yum! Jack ate a <b>${m.food.name}</b>. (+${m.food.fills} food)`, 2.5);
  if (['Waffle', 'Ice Cream', 'Donut', 'Cookie', 'Cupcake'].includes(m.food.name) && !seenDeep.has('sugar')) { seenDeep.add('sugar'); FACTS.push({ title: '🧁 Sweets = Fast Energy', text: 'Sweets have lots of <b>sugar</b>. Your body burns sugar super fast, so you get quick energy... but it runs out fast too! That’s why sweets fill Jack’s food bar less than a burger or a steak. Fun fact: the biggest cupcake ever made weighed more than a car!' }); factsKnown = FACTS.length; }
  if (!foodFactShown) {
    foodFactShown = true;
    FACTS.push({ title: '🍔 Food = Fuel', text: 'Your body turns food into <b>energy</b>, like a car uses gas. Meat like steak and burgers has lots of <b>protein</b>, which builds strong muscles. The tortilla in a quesadilla has <b>carbs</b>, which give quick energy for running!' });
    factsKnown = FACTS.length;
  }
}
function updateHunger(dt, time) {
  for (const m of meals) { if (m.alive) m.mesh.rotation.y += dt; else if (time > m.respawnAt) placeMeal(m); }
  if (jack.dead || launching) return;
  if (creative) jack.hunger = HUNGER.max;
  jack.hunger = Math.max(0, jack.hunger - HUNGER.max / HUNGER.emptyAfterSeconds * dt * (jack.inSpace ? 0.5 : 1));
  if (jack.hunger <= 0) {
    if (!hungerWarned) { hungerWarned = true; toast('😫 Jack is STARVING! Find a 🍔 🫓 or 🥩 fast!', 4); }
    hurtJack(HUNGER.starveDamage * dt);
  } else if (jack.hunger < 25 && !hungerWarned) { hungerWarned = true; toast('🍔 Jack is getting hungry... find some food!', 3); }
  if (jack.hunger > 30) hungerWarned = false;
  $('food2').style.width = (jack.hunger / HUNGER.max * 100) + '%';
}

// ---------------------------------------------------------------- GIANT MECH (Patrick: "giant mechs that can fight and look awesome")
let piloting = false;
const mech = { group: new THREE.Group(), legs: [], arms: [], walkT: 0, cannonSide: 1 };
{
  const S = MECH.size;
  const plate = new THREE.MeshLambertMaterial({ color: MECH.color, flatShading: true });
  const dark = new THREE.MeshLambertMaterial({ color: '#2b2f36', flatShading: true });
  const accent = new THREE.MeshLambertMaterial({ color: '#c23b2b', flatShading: true });
  const glow = new THREE.MeshBasicMaterial({ color: MECH.glowColor }); mech.glow = glow;
  const g = mech.group;
  const box = (w, h, d, m, x, y, z, parent = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); parent.add(b); return b; };
  // hips + torso
  box(5, 2, 3, dark, 0, 9, 0);
  const torso = box(7, 6, 4.5, plate, 0, 13, 0);
  box(7.4, 1.2, 4.8, accent, 0, 11, 0);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.5, 20), glow); core.rotation.x = Math.PI / 2; core.position.set(0, 13.5, 2.3); g.add(core);
  // head with a glowing visor
  box(2.8, 2.2, 2.8, plate, 0, 17.2, 0);
  box(2.4, 0.6, 0.2, glow, 0, 17.4, 1.45);
  const antenna = box(0.2, 2, 0.2, dark, 1, 19, -0.5);
  // shoulder cannons
  for (const sx of [-1, 1]) {
    box(2.6, 2.6, 3.4, plate, sx * 4.6, 16, 0);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 5, 12), dark); barrel.rotation.x = Math.PI / 2; barrel.position.set(sx * 4.6, 17.8, 1.8); g.add(barrel);
    const muzzle = new THREE.Mesh(new THREE.CircleGeometry(0.5, 12), glow); muzzle.position.set(sx * 4.6, 17.8, 4.31); g.add(muzzle);
    // arms with giant fists
    const arm = new THREE.Group(); arm.position.set(sx * 5, 15, 0);
    box(1.8, 5, 1.8, dark, 0, -2.5, 0, arm);
    box(2.2, 1, 2.2, accent, 0, -5, 0, arm);
    box(2.6, 2.6, 2.6, plate, 0, -6.8, 0.2, arm);
    g.add(arm); mech.arms.push(arm);
    // legs
    const leg = new THREE.Group(); leg.position.set(sx * 1.8, 9, 0);
    box(2.2, 4.5, 2.4, plate, 0, -2.2, 0, leg);
    box(1.8, 4.5, 2, dark, 0, -6, 0, leg);
    box(3, 1, 4.4, plate, 0, -8.5, 0.6, leg);
    g.add(leg); mech.legs.push(leg);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.scale.setScalar(S);
  g.visible = false;
  scene.add(g);
}
function parkMech() {
  const x = -12, z = 12;
  mech.group.position.set(x, heightAt(x, z), z);
  mech.group.rotation.y = Math.PI / 4;
}
function nearMech() {
  return mech.group.visible && !piloting && !jack.inSpace && Math.hypot(jack.pos.x - mech.group.position.x, jack.pos.z - mech.group.position.z) < 8 * MECH.size;
}
function enterMech() {
  piloting = true;
  jack.pos.set(mech.group.position.x, mech.group.position.y, mech.group.position.z);
  jack.group.visible = false;
  toast(`🤖 You climbed into the <b>${MECH.name}</b>! Stomp around, and click (or FIRE) to blast the shoulder cannons!`, 5);
}
function exitMech() {
  piloting = false;
  jack.group.visible = true;
  jack.pos.x += Math.sin(jack.yaw + Math.PI / 2) * 6; jack.pos.z += Math.cos(jack.yaw + Math.PI / 2) * 6;
  toast('You climbed out of the mech.', 2);
}
function updateMechBody(moving, sprint, time) {
  const g = mech.group;
  g.position.copy(jack.pos);
  g.rotation.y = jack.yaw;
  if (moving && jack.onGround) mech.walkT += (sprint ? 6 : 4) * 0.016;
  const sw = moving ? Math.sin(mech.walkT * 2) * 0.5 : 0;
  mech.legs[0].rotation.x = sw; mech.legs[1].rotation.x = -sw;
  mech.arms[0].rotation.x = -sw * 0.6; mech.arms[1].rotation.x = sw * 0.6;
  g.position.y += moving ? Math.abs(Math.sin(mech.walkT * 2)) * 0.6 : 0;
  // big stomps shake the camera a tiny bit
  if (moving && Math.abs(Math.sin(mech.walkT * 2)) < 0.08) camera.position.y += 0.3;
}
const mechBoltGeo = new THREE.SphereGeometry(0.9, 10, 8), mechBoltMat = new THREE.MeshBasicMaterial({ color: MECH.glowColor });
function mechFire() {
  if (jack.dead || jack.fireCooldown > 0) return;
  jack.fireCooldown = techs.mech ? 0.2 : 0.35;
  mech.cannonSide *= -1;
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  const from = new THREE.Vector3(mech.cannonSide * 4.6 * MECH.size, 17.8 * MECH.size, 4 * MECH.size).applyAxisAngle(new THREE.Vector3(0, 1, 0), jack.yaw).add(jack.pos);
  const b = new THREE.Mesh(mechBoltGeo, mechBoltMat);
  b.position.copy(from); scene.add(b);
  bolts.push({ mesh: b, vel: dir.multiplyScalar(120), life: 2, dmg: MECH.cannonDamage * (techs.mech ? 2 : 1) });
}

// ---------------------------------------------------------------- THE ARMY (Patrick: "make a military to fight back and save the Last City")
const soldiers = [];
let armyMode = 'guard';
function trainSoldier() {
  if (soldiers.length >= jack.rescued || jack.ore < ARMY.trainCost) return;
  jack.ore -= ARMY.trainCost;
  const { g, arms } = makePerson('#4a5d3a');
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#3d4f30' }));
  helmet.position.y = 2.65; g.add(helmet);
  const gun = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 1.2), new THREE.MeshLambertMaterial({ color: '#222' }));
  gun.position.set(0.55, 1.7, 0.5); g.add(gun);
  const i = soldiers.length, a = (i % 4) * Math.PI / 2 + Math.floor(i / 4) * 0.25;
  const post = new THREE.Vector3(Math.cos(a) * (CITY_R - 4), 0, Math.sin(a) * (CITY_R - 4));
  g.position.set(0, heightAt(0, 0), 0);
  scene.add(g);
  soldiers.push({ g, arms, pos: g.position, post, shootT: rand(0, 1), walkT: 0 });
  toast(`🪖 A survivor trained as a soldier! Army: ${soldiers.length}`, 3);
}
function nearestEnemy(p, range, self = null) {
  let best = null, bd = range;
  const check = (pos, hit) => { const d = p.distanceTo(pos); if (d < bd) { bd = d; best = { pos: pos.clone() }; } };
  for (const t of titans) if (!t.dead && !t.tamed && t !== self) check(new THREE.Vector3(t.pos.x, t.pos.y + 9 * GRASS_TITAN.size, t.pos.z));
  for (const t of tripods) if (!t.dead && t.state !== 'arrive') check(t.headPos);
  for (const c of crawlers) if (!c.dead) check(new THREE.Vector3(c.pos.x, c.pos.y + c.h * 0.5, c.pos.z));
  if (!lav.dead && lav.awake) check(lav.group.position);
  if (story.fell && (!techs.mech || !techs.tripod)) dot(VAULT.x, VAULT.z, '#ffd23f', 6);
  if (story.fallout) bunkers.forEach(b => dot(b.x, b.z, '#ffd400', 5));
  if (!linked && !pz.dead && pz.state !== 'away' && pz.state !== 'frozen' && pz.state !== 'waking') check(new THREE.Vector3(pz.pos.x, pz.pos.y + 18 * pz.scale, pz.pos.z));
  return best;
}
const armyBoltMat = new THREE.MeshBasicMaterial({ color: '#9dff5a' });
function updateArmy(dt, time) {
  let fi = 0;
  for (const s of soldiers) {
    let goal = null, speed = 0;
    if (armyMode === 'follow' && !jack.inSpace && !jack.inSea && !launching) {
      fi++;
      const d = Math.hypot(s.pos.x - jack.pos.x, s.pos.z - jack.pos.z);
      if (d > 4 + fi * 1.5) { goal = jack.pos; speed = d > 40 ? 26 : 15; }
      if (d > 160) s.pos.set(jack.pos.x - 3, 0, jack.pos.z - 3);
    } else if (armyMode === 'guard') {
      if (Math.hypot(s.post.x - s.pos.x, s.post.z - s.pos.z) > 1) { goal = s.post; speed = 10; }
    }
    if (goal) {
      const a = Math.atan2(goal.x - s.pos.x, goal.z - s.pos.z);
      s.pos.x += Math.sin(a) * speed * dt; s.pos.z += Math.cos(a) * speed * dt;
      s.g.rotation.y = a; s.walkT += dt * speed;
      s.arms[0].rotation.x = Math.sin(s.walkT) * 0.6;
    }
    s.pos.y = Math.max(heightAt(s.pos.x, s.pos.z), WATER_Y - 1.2);
    // shoot at the closest monster
    s.shootT -= dt;
    const eye = new THREE.Vector3(s.pos.x, s.pos.y + 2, s.pos.z);
    const target = nearestEnemy(eye, ARMY.range);
    if (target) {
      s.g.rotation.y = Math.atan2(target.pos.x - s.pos.x, target.pos.z - s.pos.z);
      s.arms[1].rotation.x = -1.4;
      if (s.shootT <= 0) {
        s.shootT = 0.9;
        const b = new THREE.Mesh(boltGeo, armyBoltMat);
        b.position.copy(eye);
        // soldiers on guard shoot from the top of the wall
        if (armyMode === 'guard') b.position.y = heightAt(s.pos.x, s.pos.z) + cityWallHeight() + 1;
        scene.add(b);
        bolts.push({ mesh: b, vel: target.pos.clone().sub(b.position).normalize().multiplyScalar(90), life: 1.5, dmg: ARMY.shotDamage });
      }
    } else s.arms[1].rotation.x = 0;
  }
}

// ---------------------------------------------------------------- ATTACKS ON THE LAST CITY
let raidT = 0, raid = null;
function updateRaid(dt, time) {
  if (jack.rescued < 2 || creative || cityState.destroyed || story.evacuated) return;
  if (!raid) {
    raidT += dt;
    if (raidT > ARMY.attackEvery) {
      raidT = 0;
      const a = rand(0, Math.PI * 2);
      const gx = Math.cos(a) * (CITY_R + 10), gz = Math.sin(a) * (CITY_R + 10);
      const raiders = [];
      const t = tripods.find(t => !t.dead);
      if (t) { t.pos.set(Math.cos(a) * 170, 0, Math.sin(a) * 170); t.raid = true; t.raidGoal = new THREE.Vector3(gx, 0, gz); t.state = 'hunt'; raiders.push(t); }
      const lead = crawlers.find(c => c.kind === 'dog' && !c.leader && !c.dead);
      if (lead) crawlers.filter(c => c === lead || c.leader === lead).forEach((c, i) => { c.pos.set(Math.cos(a + 0.2) * 150 + i * 5, 0, Math.sin(a + 0.2) * 150); c.raid = true; c.raidGoal = new THREE.Vector3(gx, 0, gz); c.state = 'wander'; raiders.push(c); });
      raid = { raiders, t: 0 };
      toast('🚨 THE LAST CITY IS UNDER ATTACK! A tripod and a dog pack are coming! Defend it! 🪖', 6);
    }
  } else {
    raid.t += dt;
    const left = raid.raiders.filter(r => !r.dead);
    if (!left.length) {
      raid.raiders.forEach(r => { r.raid = false; });
      raid = null; jack.ore += ARMY.defendReward;
      toast(`🏰 YOU SAVED THE LAST CITY! +${ARMY.defendReward} ore`, 6);
    } else if (raid.t > 150) {
      raid.raiders.forEach(r => { r.raid = false; });
      raid = null;
      toast('The raiders gave up and wandered off... the walls held!', 4);
    }
  }
}

// ---------------------------------------------------------------- TAMING TITANS (Patrick: "like in Avatar, just try to ride it, then you tame it")
let rodeo = null, riding = null, rodeoCool = 0;
function titanBackY() { return 12 * GRASS_TITAN.size; }
function startRodeo(t) {
  rodeo = { t, tame: 20, time: 0 };
  t.state = 'buck'; t.stateT = 0; t.beam.visible = false; t.mouthMat.opacity = 0.2; t.mouth.scale.setScalar(1);
  toast('🤠 You jumped on a Grass Titan! It is BUCKING! Tap E (✋) super fast to tame it!', 4);
}
function endRodeo(won) {
  const t = rodeo.t; rodeo = null;
  t.group.rotation.x = 0; t.group.rotation.z = 0;
  if (won) {
    t.tamed = true; t.state = 'tamed'; t.health = GRASS_TITAN.health; t.tamedAt = clock.elapsedTime;
    toast('🎉 YOU TAMED A GRASS TITAN! It is YOUR titan now. Ride it around, click (or FIRE) for its mouth laser, E to hop off!', 7);
    mountTitan(t, true);
  } else {
    t.state = 'chase'; t.stateT = 0; t.lostT = 0;
    jack.vel.set(Math.sin(t.yaw + Math.PI / 2) * 22, 16, Math.cos(t.yaw + Math.PI / 2) * 22);
    jack.pos.y += 2; jack.onGround = false; rodeoCool = 3;
    toast('💨 The titan threw you off! Try again and tap faster!', 4);
  }
}
function updateRodeo(dt, time) {
  if (!rodeo) return;
  const t = rodeo.t;
  rodeo.time += dt; rodeo.tame -= TAMING.slipSpeed * dt;
  jack.pos.set(t.pos.x, t.pos.y + titanBackY() + 0.4 + Math.abs(Math.sin(time * 10)) * 1.2, t.pos.z);
  jack.vel.set(0, 0, 0);
  jack.group.position.copy(jack.pos); jack.group.rotation.y = t.yaw;
  if (rodeo.tame >= 100) endRodeo(true);
  else if (rodeo.tame <= 0 || rodeo.time > TAMING.holdOnTime) endRodeo(false);
}
function mountTitan(t, quiet) {
  riding = t; t.state = 'tamed';
  jack.pos.set(t.pos.x, t.pos.y, t.pos.z); jack.yaw = t.yaw; jack.vel.set(0, 0, 0);
  if (!quiet) toast('🦎 You climbed onto your titan! E = hop off', 3);
}
function dismount() {
  const t = riding; riding = null; rodeoCool = 2;
  jack.pos.x += Math.sin(t.yaw + Math.PI / 2) * (t.radius + 3); jack.pos.z += Math.cos(t.yaw + Math.PI / 2) * (t.radius + 3);
  jack.pos.y = heightAt(jack.pos.x, jack.pos.z) + 1;
  toast('You hopped off. Your titan will follow you and fight for you!', 3);
}
function nearTamedTitan() {
  if (riding || rodeo || piloting || jack.inSpace) return null;
  return titans.find(t => t.tamed && !t.dead && Math.hypot(t.pos.x - jack.pos.x, t.pos.z - jack.pos.z) < t.radius + 4) || null;
}
const titanBoltGeo = new THREE.SphereGeometry(1.3, 10, 8), titanBoltMat = new THREE.MeshBasicMaterial({ color: GRASS_TITAN.laserColor });
function titanFire(t, target) {
  if (t.fireT > 0) return;
  t.fireT = target ? 2.2 : 0.45;
  const from = t.mouth.getWorldPosition(new THREE.Vector3());
  const dir = new THREE.Vector3();
  if (target) dir.copy(target).sub(from).normalize(); else camera.getWorldDirection(dir);
  const b = new THREE.Mesh(titanBoltGeo, titanBoltMat);
  b.position.copy(from); scene.add(b);
  bolts.push({ mesh: b, vel: dir.multiplyScalar(110), life: 2, dmg: TAMING.laserDamage });
  t.mouthMat.opacity = 1; t.mouth.scale.setScalar(2);
}
function updateTamedTitan(t, dt, time) {
  t.stateT += dt; t.fireT = (t.fireT || 0) - dt;
  t.mouthMat.opacity = Math.max(0.2, t.mouthMat.opacity - dt * 2); t.mouth.scale.setScalar(Math.max(1, t.mouth.scale.x - dt * 3));
  let speed = 0, goal = null;
  if (t.state === 'buck') {
    // wild bucking! it runs around and shakes
    if (t.stateT > 1.2) { t.stateT = 0; t.target.set(t.pos.x + rand(-60, 60), 0, t.pos.z + rand(-60, 60)); }
    goal = t.target; speed = GRASS_TITAN.chaseSpeed * 1.2;
    t.group.rotation.z = Math.sin(time * 9) * 0.2; t.group.rotation.x = Math.sin(time * 6) * 0.12;
  } else if (riding === t) {
    t.pos.set(jack.pos.x, 0, jack.pos.z); t.yaw = jack.yaw;
    if (t.moving) t.walkT += dt * (t.sprint ? 24 : 16) * 0.35;
    speed = t.moving ? 1 : 0;
  } else {
    // follow Jack and fight anything nearby
    if (!jack.inSpace && !jack.inSea && !launching) {
      const d = Math.hypot(jack.pos.x - t.pos.x, jack.pos.z - t.pos.z);
      if (d > 28) { goal = jack.pos; speed = d > 80 ? GRASS_TITAN.chaseSpeed * 1.5 : GRASS_TITAN.chaseSpeed; }
      if (d > 300) t.pos.set(jack.pos.x - 40, 0, jack.pos.z - 40);
    }
    const enemy = nearestEnemy(new THREE.Vector3(t.pos.x, t.pos.y + 12, t.pos.z), 90, t);
    if (enemy) { goal = enemy.pos; if (Math.hypot(enemy.pos.x - t.pos.x, enemy.pos.z - t.pos.z) < 60) speed = 0; titanFire(t, enemy.pos); }
  }
  if (goal) {
    const want = Math.atan2(goal.x - t.pos.x, goal.z - t.pos.z);
    let diff = want - t.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    t.yaw += Math.sign(diff) * Math.min(Math.abs(diff), dt * 2);
  }
  if (speed > 0 && riding !== t) {
    t.pos.x = clampWorld(t.pos.x + Math.sin(t.yaw) * speed * dt);
    t.pos.z = clampWorld(t.pos.z + Math.cos(t.yaw) * speed * dt);
    keepOnLand(t.pos);
    t.walkT += dt * speed * 0.35;
  }
  t.pos.y = Math.max(heightAt(t.pos.x, t.pos.z), WATER_Y - 6);
  t.group.position.copy(t.pos);
  t.group.rotation.y = t.yaw;
  const sw = Math.sin(t.walkT) * (speed > 0 ? 0.45 : 0);
  t.legs[0].rotation.x = sw; t.legs[3].rotation.x = sw;
  t.legs[1].rotation.x = -sw; t.legs[2].rotation.x = -sw;
  t.tail.forEach((s, i) => { s.position.x = Math.sin(time * 1.5 + i * 0.6) * i * 0.5; });
}

// ---------------------------------------------------------------- blaster bolts
const bolts = [];
const boltGeo = new THREE.SphereGeometry(0.3, 8, 6);
const boltMat = new THREE.MeshBasicMaterial({ color: '#7fe9ff' }), antiBoltGeo = new THREE.SphereGeometry(0.6, 8, 6);

// ---------------------------------------------------------------- input
const keys = {};
let started = false, paused = false, creative = false;
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (!started) return;
  if (e.code === 'KeyE') action();
  if (e.code === 'KeyJ') toggleJournal();
  if (e.code === 'KeyB') toggleBuild();
  if (e.code === 'KeyV' && creative) summonMenu();
  if (e.code === 'KeyC') jack.sneaking = !jack.sneaking;
  if (e.code === 'Escape') closePanels();
});
addEventListener('keyup', e => { keys[e.code] = false; });

let camYaw = Math.PI, camPitch = 0.25;
const canvas = renderer.domElement;
function tryLock() { try { const r = canvas.requestPointerLock?.(); r?.catch?.(() => {}); } catch (e) {} }
let mouseDown = false;
canvas.addEventListener('mousedown', () => { mouseDown = true; });
addEventListener('mouseup', () => { mouseDown = false; });
canvas.addEventListener('click', () => {
  if (!started || isTouch) return;
  if (document.pointerLockElement !== canvas) tryLock();
  fire();
});
addEventListener('mousemove', e => {
  // look around: pointer lock if allowed, otherwise click-and-drag
  if (document.pointerLockElement !== canvas && !mouseDown) return;
  camYaw -= e.movementX * 0.0025;
  camPitch = Math.max(-0.35, Math.min(1.1, camPitch + e.movementY * 0.0025));
});

// touch controls
let panelY = null;
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const touch = { mx: 0, my: 0, jump: false, sprint: false };
if (isTouch) setupTouch();
function setupTouch() {
  document.getElementById('touch').style.display = 'block';
  document.body.classList.add('touch');
  const stick = document.getElementById('stick'), knob = document.getElementById('knob');
  let stickId = null, lookId = null, lx = 0, ly = 0;
  const center = () => { const r = stick.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]; };
  addEventListener('touchstart', e => {
    panelY = e.target.closest?.('.panel') ? e.touches[0].clientY : null;
    for (const t of e.changedTouches) {
      if (t.target.closest('.tbtn') || t.target.closest('.panel')) continue;
      if (t.clientX < innerWidth / 2 && stickId === null) { stickId = t.identifier; moveStick(t); }
      else if (lookId === null) { lookId = t.identifier; lx = t.clientX; ly = t.clientY; }
    }
  }, { passive: false });
  function moveStick(t) {
    const [cx, cy, r] = center();
    let dx = t.clientX - cx, dy = t.clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > r) { dx *= r / d; dy *= r / d; }
    touch.mx = dx / r; touch.my = dy / r; touch.sprint = d > r * 0.95;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  addEventListener('touchmove', e => {
    const panel = e.target.closest?.('.panel');
    if (panel) { // drag a finger to scroll the journal + lab pages!
      e.preventDefault();
      const t = e.touches[0];
      if (panelY !== null) panel.scrollTop -= t.clientY - panelY;
      panelY = t.clientY;
      return;
    }
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === stickId) moveStick(t);
      if (t.identifier === lookId) {
        camYaw -= (t.clientX - lx) * 0.006;
        camPitch = Math.max(-0.35, Math.min(1.1, camPitch + (t.clientY - ly) * 0.005));
        lx = t.clientX; ly = t.clientY;
      }
    }
  }, { passive: false });
  const end = e => {
    for (const t of e.changedTouches) {
      if (t.identifier === stickId) { stickId = null; touch.mx = touch.my = 0; touch.sprint = false; knob.style.transform = ''; }
      if (t.identifier === lookId) lookId = null;
    }
  };
  addEventListener('touchend', end); addEventListener('touchcancel', end);
  const btn = (id, down, up) => {
    const b = document.getElementById(id);
    b.addEventListener('touchstart', e => { e.preventDefault(); down(); });
    if (up) b.addEventListener('touchend', e => { e.preventDefault(); up(); });
  };
  btn('bJump', () => { touch.jump = true; }, () => { touch.jump = false; });
  btn('bAct', () => action());
  btn('bSneak', () => { jack.sneaking = !jack.sneaking; });
  btn('bFire', () => fire());
  btn('bBook', () => toggleJournal());
}

// ---------------------------------------------------------------- HUD helpers
const $ = id => document.getElementById(id);
let toastT = 0;
function toast(msg, secs = 3) { $('toast').innerHTML = msg; $('toast').style.opacity = 1; toastT = secs; }

// ---------------------------------------------------------------- actions
let mining = null, mineT = 0;
function nearCamp() { return !jack.inSpace && !jack.inSea && !pelFlight && ((Math.hypot(jack.pos.x - CAMP.x, jack.pos.z - CAMP.z) < 14 && Math.hypot(jack.pos.x - PAD.x, jack.pos.z - PAD.z) > 6) || (story.islandBuilt && Math.hypot(jack.pos.x - ISL_LAB.x, jack.pos.z - ISL_LAB.z) < 10)); }
function nearestRock() {
  let best = null, bd = 4.5;
  for (const r of oreRocks) if (r.alive) {
    const d = Math.hypot(r.group.position.x - jack.pos.x, r.group.position.z - jack.pos.z);
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}
// Can Jack grab a scale? He must be close to the titan's side or tail, NOT in front of its mouth.
function sampleTarget() {
  for (const t of titans) {
    if (t.dead || t.tamed || t.state === 'buck' || t.sampleCooldown > 0) continue;
    const dx = jack.pos.x - t.pos.x, dz = jack.pos.z - t.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > t.radius + 5) continue;
    const fx = Math.sin(t.yaw), fz = Math.cos(t.yaw);
    const facing = (dx * fx + dz * fz) / (d || 1);
    if (facing < 0.55) return t; // beside or behind
  }
  return null;
}
function action() {
  if (jack.dead) return;
  if (linked) { endLink(); return; }
  if ($('lab').style.display === 'block') { closePanels(); return; }
  if (launching) return;
  if (jack.inSea) { seaAction(); return; }
  const os = nearOutpost();
  if (os && !piloting && !riding && !rodeo) { outpostAction(os); return; }
  if (nearSubBay()) { enterSea(); return; }
  if (tzCtrl) { endTriControl(); return; }
  { const tp = techs.triTool && nearTriPod(); if (tp) { startTriControl(tp); return; } }
  if (tzCaged) { tzCaged.taps++; if (tzCaged.taps >= TZ.tapsToEscape) tzBreakOut(); else toast(`💪 Breaking the cage... ${tzCaged.taps}/${TZ.tapsToEscape}`, 0.6); return; }
  if (pelFlight || cine) return;
  { const ac = nearCell(); if (ac) { takeCell(ac); return; } }
  { const mp = nearMegaPart(); if (mp) { takeMegaPart(mp.id); return; } }
  if (nearAegisBay()) { repairMegaMech(); return; }
  if (nearTiSuit()) { takeTiSuit(); return; }
  { const w = nearWreck47(); if (w) { readWreck47(w); return; } }
  { const b = nearBeacon(); if (b) { lightBeacon(b); return; } }
  if (nearPGButton()) { pgButton(); return; }
  if (nearWKPortalGo()) { goNewWorld(); return; }
  if (nearSCPod()) { openSCPod(); return; }
  if (nearRRPump()) { cine = { kind: 'rrpump', t: 0, step: -1, p: nearRRPump() }; setCine(true, 'Jack switches on the WATER PUMP...'); return; }
  if (nearRRDrop()) { cine = { kind: 'rrwash', t: 0, step: -1 }; setCine(true, 'Jack gives the signal...'); return; }
  if (nearDSTri()) { fireDSTri(nearDSTri()); return; }
  if (nearBHMachine()) { useBHMachine(nearBHMachine()); return; }
  if (nearSkiLift()) { skStart(); return; }
  if (nearObSign()) { obEnter(); return; }
  if (xmAction()) return;
  if (nearSSCannon()) { takeSSCannon(); return; }
  if (nearRGRay()) { rgStartFight(); return; }
  if (nearRGPod()) { rgGoHome(); return; }
  if (nearJMPod()) { openJMPod(); return; }
  if (nearPhDock()) { startPhobos(); return; }
  if (nearPaDock()) { startPandora(); return; }
  if (nearMRShop()) { startMRBuild(); return; }
  if (nearOwnTri()) { startTriControl(mr.zone.pod); return; }
  if (nearNWPortalHome()) { flash(400); jack.pos.set(wk.px + 6, heightAt(wk.px + 6, wk.pz + 16) + 1, wk.pz + 16); jack.vel.set(0, 0, 0); toast('🌀 Back on Earth.', 3); return; }
  if (nearWKPortal()) { cine = { kind: 'wkportal', t: 0, step: -1 }; setCine(true, 'The PORTAL... but it has no power. Then someone walks up...'); return; }
  { const q = nearUtPortal(); if (q) { openUtPortal(q); return; } }
  { const t = nearUtTri(); if (t) { askUtTri(t); return; } }
  { const t = nearBUTri(); if (t) { askTripod(t); return; } }
  if (nearTiBook()) { readTiBook(); return; }
  if (nearShatterdome()) { useShatterdome(); return; }
  { const ft = nearFactoryDoor(); if (ft) { enterFactory(ft); return; } }
  if (nearPelican()) { boardPelican(); return; }
  if (rodeo) { rodeo.tame += TAMING.tapPower; return; }
  if (riding) { if (clock.elapsedTime > (riding.tamedAt || 0) + 3) dismount(); return; }
  if (piloting) { exitMech(); return; }
  if (!riding && !piloting && nearFirstCamp()) { talkFirstSurvivors(); return; }
  if (!riding && !piloting) { const sv = nearSurvivor(); if (sv) { sv.state = 'follow'; toast(`🧑 "${sv.line}" A survivor is following you! Bring them to the <b>Last City</b>.`, 4); return; } }
  const tk = nearTech(); if (tk) { grabTech(tk); return; }
  if (nearMech()) { enterMech(); return; }
  if (nearRocket()) { launch(); return; }
  if (nearCamp()) { openLab(); return; }
  const sm = catchableSea();
  if (sm) { catchSea(sm); return; }
  const meal = !jack.inSpace && nearestMeal();
  if (meal) { eatMeal(meal); return; }
  if (jack.inSpace && nearManta()) { manta.cool = 30; jack.samples++; toast('🦷 You grabbed a <b>Void Manta</b> sample! Research it back home.', 4); return; }
  if (nearBaby() && !baby.tamed) {
    if (jack.food > 0) feedBaby();
    else toast(`Baby Thunderclaw is hungry! Find glowing blue <b>${BABY.foodName}s</b> ⚡🪨`, 3);
    return;
  }
  const f = nearestFood();
  if (f) { f.alive = false; f.mesh.visible = false; f.respawnAt = clock.elapsedTime + 50; jack.food++; toast(`+1 ${BABY.foodName} ⚡🪨 (you have ${jack.food})`, 2); return; }
  const myT = nearTamedTitan();
  if (myT) { mountTitan(myT); return; }
  const t = sampleTarget();
  if (t) {
    jack.samples++;
    t.sampleCooldown = 40;
    t.state = 'chase'; t.lostT = 0; t.stateT = 0;
    toast('🦷 You grabbed a <b>Grass Titan scale</b>! It is ANGRY! Run back to camp to research it!', 4);
    return;
  }
  const r = nearestRock();
  if (r && !mining) { mining = r; mineT = 0; }
}
function fire() {
  if (tzCtrl) { triLaser(); return; }
  if (linked) { linkFire(); return; }
  if (jack.inSea) { torpedo(); return; }
  if (piloting) { mechFire(); return; }
  if (riding) { titanFire(riding, null); return; }
  if (!jack.built.has('suit') || jack.dead || jack.fireCooldown > 0) return;
  jack.fireCooldown = 0.22;
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  const anti = vs.ammo > 0 && vs.stage === 2; if (anti) vs.ammo--;
  const b = new THREE.Mesh(anti ? antiBoltGeo : boltGeo, anti ? antiMat : boltMat);
  b.position.copy(jack.pos).add(new THREE.Vector3(0, 2, 0));
  scene.add(b);
  bolts.push({ mesh: b, vel: dir.multiplyScalar(techs.tripod ? 130 : 90), life: 1.6, dmg: POWER_SUIT.blasterDamage * (techs.tripod ? 2.5 : 1) * (anti ? 3 : 1), anti });
}

// ---------------------------------------------------------------- lab (research + build)
function openLab() {
  paused = true;
  document.exitPointerLock?.();
  $('lab').style.display = 'block';
  renderLab();
}
function closePanels() {
  $('lab').style.display = 'none';
  $('journal').style.display = 'none';
  paused = false;
}
function renderLab() {
  const next = UNLOCKS[jack.researched];
  let html = `<h2>🔬 Camp Lab</h2>
  <p>Ore: <b>${jack.ore}</b> &nbsp; Titan samples: <b>${jack.samples}</b></p>
  <h3>Research</h3>`;
  if (next) {
    html += jack.samples > 0
      ? `<button id="doResearch">Research 1 sample → unlock <b>${next.name}</b></button>`
      : `<p class="dim">Bring a Grass Titan sample to research. Sneak up beside or behind a titan and press E (or ✋).</p>`;
  } else html += `<p>You researched everything for now! Tell Claude what to add next. 😉</p>`;
  html += `<h3>Build</h3>`;
  const unlocked = UNLOCKS.slice(0, jack.researched);
  if (!unlocked.length) html += `<p class="dim">Nothing unlocked yet.</p>`;
  for (const u of unlocked) {
    if (jack.built.has(u.id)) html += `<p>✅ <b>${u.name}</b>: ${u.what}</p>`;
    else html += `<p><button data-build="${u.id}" ${jack.ore < u.ore ? 'disabled' : ''}>Build <b>${u.name}</b> (${u.ore} ore)</button><br><span class="dim">${u.what}</span></p>`;
  }
  if (havenState.destroyed) html += `<h3>💥 New Haven was destroyed!</h3><button id="rebuildHaven" ${jack.ore < HAVEN.rebuildCost ? 'disabled' : ''}>🏗️ Rebuild New Haven (${HAVEN.rebuildCost} ore)</button>`;
  if (cityState.destroyed) html += `<h3>💥 The Last City was destroyed!</h3><button id="rebuild" ${jack.ore < PZ.rebuildCost ? 'disabled' : ''}>🏗️ Rebuild the Last City (${PZ.rebuildCost} ore)</button>`;
  html += techs.triTool ? `<p>✅ <b>TRI TOOL</b>: walk up to a tri zone tripod and press E to take control!</p>` : `<h3>🔺 TRI TOOL</h3><button id="triTool" ${jack.ore < TZ.triToolOre ? 'disabled' : ''}>Build the TRI TOOL (${TZ.triToolOre} ore)</button><br><span class="dim">Control a tri zone tripod: STOMP, CAGE and LASERS.</span>`;
  if (story.fell && !ape.powerhouse) html += `<h3>🦾 OPERATION POWERHOUSE</h3><p class="dim">A giant power hand for ${APE.name}, made to beat Plasmazilla, King of the Titans! Needs the Mech Tech from the vault.</p><button id="powerhouse" ${!techs.mech || jack.ore < APE.powerhouseOre ? 'disabled' : ''}>🦾 Build the POWERHOUSE hand (${APE.powerhouseOre} ore)</button>`;
  html += `<h3>🪖 Army of the Last City</h3><p>Soldiers: <b>${soldiers.length}</b> (each one needs a rescued survivor: ${jack.rescued} saved)</p>`;
  html += `<button id="train" ${soldiers.length >= jack.rescued || jack.ore < ARMY.trainCost ? 'disabled' : ''}>Train a soldier (${ARMY.trainCost} ore)</button> `;
  if (soldiers.length) html += `<button id="armyMode">${armyMode === 'guard' ? '🛡️ Guarding the city → switch to FOLLOW JACK' : '⚔️ Following Jack → switch to GUARD THE CITY'}</button>`;
  html += `<p class="dim">Resting at camp heals you. Press E or Esc to close.</p><button id="closeLab">Close</button>`;
  $('lab').innerHTML = html;
  $('doResearch')?.addEventListener('click', research);
  $('rebuild')?.addEventListener('click', () => { rebuildCity(); renderLab(); });
  $('rebuildHaven')?.addEventListener('click', () => { rebuildHaven(); renderLab(); });
  $('train')?.addEventListener('click', () => { trainSoldier(); renderLab(); });
  $('powerhouse')?.addEventListener('click', () => { if (!techs.mech || jack.ore < APE.powerhouseOre) return; jack.ore -= APE.powerhouseOre; closePanels(); startPowerhouse(); });
  $('triTool')?.addEventListener('click', () => { if (jack.ore < TZ.triToolOre) return; jack.ore -= TZ.triToolOre; techs.triTool = true; toast('🔺 You built the <b>TRI TOOL</b>! Find a tri zone tripod and press E near it to take control.', 7); renderLab(); });
  $('armyMode')?.addEventListener('click', () => { armyMode = armyMode === 'guard' ? 'follow' : 'guard'; renderLab(); });
  $('closeLab').addEventListener('click', closePanels);
  document.querySelectorAll('[data-build]').forEach(b => b.addEventListener('click', () => build(b.dataset.build)));
}
function research() {
  const u = UNLOCKS[jack.researched];
  if (!u || jack.samples < 1) return;
  jack.samples--; jack.researched++;
  unlockFact();
  toast(`🔓 Unlocked <b>${u.name}</b>! Build it with ${u.ore} ore.`, 4);
  renderLab();
}
function build(id) {
  const u = UNLOCKS.find(x => x.id === id);
  if (!u || jack.ore < u.ore) return;
  jack.ore -= u.ore; jack.built.add(id);
  if (id === 'mech') { mech.group.visible = true; parkMech(); }
  if (id === 'rocket') { rocket.visible = true; toast('🚀 The rocket is on its launch pad in the Last City!', 4); }
  if (id === 'suit') {
    jack.maxFuel = POWER_SUIT.flyFuel; jack.fuel = jack.maxFuel; jack.thrust = POWER_SUIT.flyPower;
    jack.maxHealth += POWER_SUIT.extraHealth; jack.health = jack.maxHealth;
    suitUp();
  }
  if (id === 'armor') { jack.maxHealth += 60; jack.health = jack.maxHealth; }
  toast(`🔧 Built <b>${u.name}</b>!`, 3);
  renderLab();
}

// ---------------------------------------------------------------- field journal (science!)
const FACTS = [
  { title: 'Grass Titan: first look', text: 'A giant lizard of the plains. Shoots lasers out of its mouth. Never sleeps! Real lizards are <b>cold-blooded</b> and get sleepy when it is cold, but not this one.' },
  { title: 'Camouflage', text: 'Its green and tan skin and grassy back spikes help it blend into the plains. That is <b>camouflage</b>. You can use it too: sneak (C) inside tall grass and titans can barely see you!' },
  { title: 'DNA', text: 'Every scale holds the titan\'s <b>DNA</b>, the instruction book that tells a living thing how to grow. Your lab reads the DNA to invent new tech.' },
  { title: 'Grasslands', text: 'The plains are a <b>grassland biome</b>. Grass roots grow deep underground, so grass grows back even after a fire. Big plant-eaters live here, and big hunters follow them.' },
  { title: 'Ore', text: 'Ore is rock with metal inside. Real people dig it up and heat it until the metal melts out. Orange crystals are copper, red is iron, yellow is gold, and blue is cobalt.' },
];
let factsKnown = 1;
function unlockFact() { if (factsKnown < FACTS.length) { factsKnown++; toast('📖 New page in your Field Journal! (J)', 3); } }
function toggleJournal() {
  const j = $('journal');
  if (j.style.display === 'block') { closePanels(); return; }
  paused = true; document.exitPointerLock?.();
  j.innerHTML = `<h2>📖 Jack's Field Journal</h2>` +
    FACTS.slice(0, factsKnown).map(f => `<h3>${f.title}</h3><p>${f.text}</p>`).join('') +
    (factsKnown < FACTS.length ? `<p class="dim">Research titan samples to fill more pages...</p>` : '') +
    `<button id="closeJ">Close</button>`;
  j.style.display = 'block';
  $('closeJ').addEventListener('click', closePanels);
}

// ---------------------------------------------------------------- update: Jack
const tmp = new THREE.Vector3();
function updateJack(dt, time) {
  if (jack.dead || launching || rodeo || jack.inSea || pelFlight) return;
  if (sk.active) { skUpdate(dt, time); jack.group.position.copy(jack.pos); jack.group.rotation.y = jack.yaw; return; }
  let mx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + touch.mx;
  let mz = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0) + touch.my;
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; }
  const sprint = (keys.ShiftLeft || keys.ShiftRight || touch.sprint) && !jack.sneaking;
  let speed = sprint ? JACK.sprintSpeed : JACK.walkSpeed;
  if (jack.sneaking) speed *= 0.5;
  if (mining) speed = 0;
  if (jack.swimming) speed *= 0.45;
  if (piloting) speed = sprint ? MECH.runSpeed : MECH.walkSpeed;
  if (linked) speed = sprint ? 32 : 18;
  if (riding) speed = sprint ? TAMING.rideSpeed * 1.5 : TAMING.rideSpeed;

  // move relative to camera
  const sin = Math.sin(camYaw), cos = Math.cos(camYaw);
  const wx = mx * cos + mz * sin, wz = -mx * sin + mz * cos;
  const moving = len > 0.1 && speed > 0;
  if (moving) jack.yaw = Math.atan2(-wx, -wz) + Math.PI;
  jack.vel.x = -wx * speed * -1; jack.vel.z = wz * speed;
  // (the line above keeps forward = away from camera)
  jack.vel.x = wx * speed; jack.vel.z = wz * speed;

  const jumpHeld = (keys.Space || touch.jump) && !riding;
  if (jumpHeld && jack.onGround) { jack.vel.y = JACK.jumpPower; jack.onGround = false; jack.jumpReleased = false; }
  if (!jumpHeld) jack.jumpReleased = true;
  // jump pack: hold jump again in the air
  const thrusting = !jack.onGround && jumpHeld && jack.jumpReleased !== false && jack.fuel > 0;
  if (thrusting) { jack.vel.y += jack.thrust * dt; jack.fuel = Math.max(0, jack.fuel - 30 * dt); }
  if (jack.onGround) jack.fuel = Math.min(jack.maxFuel, jack.fuel + 18 * dt);
  thrusterFlames.forEach(f => { f.visible = thrusting; f.scale.y = 0.8 + Math.random() * 0.6; });
  if (!jumpHeld && !jack.onGround) jack.jumpReleased = true;

  const body = jack.inSpace ? spaceBodyAt(jack.pos.x, jack.pos.z) : null;
  if (!jack.inSpace) jack.vel.y -= 28 * dt;
  else if (body) jack.vel.y -= 28 * body.g * dt;
  else {
    // zero gravity! Jack floats. The jump jet pushes him up; otherwise he drifts back to the level of the planets.
    jack.vel.y += ((SPACE_Y + 4) - jack.pos.y) * dt * 0.8 - jack.vel.y * dt * 0.8;
    if (jumpHeld) jack.vel.y += 16 * dt;
  }
  if (jack.inSpace) jack.fuel = jack.maxFuel; // the jump jet never runs out in space
  jack.pos.addScaledVector(jack.vel, dt);
  if (jack.inSpace) { keepInSpace(jack.pos); } else keepOnLand(jack.pos, 1000);
  if (!jack.inSpace && !piloting && !riding) cityWalls(jack.pos, jack.pos.y);
  if (!jack.inSpace) for (const o of obstacles) {
    const dx = jack.pos.x - o.x, dz = jack.pos.z - o.z, d = Math.hypot(dx, dz);
    if (d < o.r + 0.5) { jack.pos.x = o.x + dx / d * (o.r + 0.5); jack.pos.z = o.z + dz / d * (o.r + 0.5); }
  }
  if (!jack.inSpace) for (const t of titans) if (!t.dead && t !== riding) {
    const dx = jack.pos.x - t.pos.x, dz = jack.pos.z - t.pos.z, d = Math.hypot(dx, dz), r = t.radius * 0.6;
    if (d < r && jack.pos.y < t.pos.y + titanBackY() - 1.5) { jack.pos.x = t.pos.x + dx / d * r; jack.pos.z = t.pos.z + dz / d * r; }
  }
  let gy, landedOn = null;
  if (jack.inSpace) { gy = body ? spaceGroundY(body, jack.pos.x, jack.pos.z) : -1e9; jack.swimming = false; }
  else {
    gy = heightAt(jack.pos.x, jack.pos.z);
    jack.swimming = gy < WATER_Y - 1.5 && jack.pos.y <= WATER_Y - 1.2;
    if (gy < WATER_Y - 1.5) gy = WATER_Y - 1.2; // float on the water
    // you can land on a titan's back!
    if (!riding) for (const t of titans) if (!t.dead && Math.hypot(jack.pos.x - t.pos.x, jack.pos.z - t.pos.z) < t.radius * 0.55 && jack.pos.y >= t.pos.y + titanBackY() - 1.5) {
      if (jack.pos.y <= t.pos.y + titanBackY() && jack.vel.y <= 0) landedOn = t;
      gy = Math.max(gy, t.pos.y + titanBackY());
    }
    if (ob.built) gy = Math.max(gy, obFloor(jack.pos.x, jack.pos.z, jack.pos.y));
  }
  if (jack.pos.y <= gy) { jack.pos.y = gy; jack.vel.y = 0; jack.onGround = true; jack.jumpReleased = false; }
  if (landedOn && !piloting && rodeoCool <= 0) { if (landedOn.tamed) mountTitan(landedOn); else startRodeo(landedOn); return; }
  rodeoCool -= dt;

  // mining
  if (mining) {
    mineT += dt;
    $('prompt').textContent = `⛏️ Mining... ${Math.min(100, Math.round(mineT / 1.2 * 100))}%`;
    mining.group.rotation.y += dt * 4;
    if (mineT >= 1.2) {
      jack.ore += ORE.orePerRock;
      mining.alive = false; mining.group.visible = false; mining.respawnAt = time + 60;
      toast(`+${ORE.orePerRock} ore ⛏️ (you have ${jack.ore})`, 2);
      mining = null;
    } else if (!nearestRock()) mining = null;
  }

  if (nearCamp() || (jack.inSpace && nearStation())) jack.health = Math.min(jack.maxHealth, jack.health + 25 * dt);
  if ((Math.hypot(jack.pos.x, jack.pos.z) < CITY_R || Math.hypot(jack.pos.x - ISL.x, jack.pos.z - ISL.z) < 45) && !jack.inSpace && jack.rescued > 0) jack.hunger = Math.min(HUNGER.max, jack.hunger + jack.rescued * 0.5 * dt); // survivors cook for you!

  jack.group.position.copy(jack.pos);
  jack.group.rotation.y = jack.yaw;
  if (piloting) updateMechBody(moving, sprint, time);
  if (riding) { jack.group.position.y += titanBackY(); riding.moving = moving; riding.sprint = sprint; }
  jack.group.scale.y = jack.sneaking ? 0.75 : 1;
  const swing = moving && jack.onGround ? Math.sin(time * (sprint ? 14 : 9)) * 0.7 : 0;
  legs[0].rotation.x = swing; legs[1].rotation.x = -swing;
  jack.fireCooldown -= dt;
}

// ---------------------------------------------------------------- update: titans
function jackHiddenFrom(t, d) {
  const hidden = jack.sneaking && inTallGrass(jack.pos.x, jack.pos.z);
  return d > (hidden ? GRASS_TITAN.grassSeeDistance : GRASS_TITAN.seeDistance) * GRASS_TITAN.size;
}
function updateTitan(t, dt, time) {
  if (t.cagedT > 0) { t.cagedT -= dt; if (t.cageM) { t.cageM.visible = t.cagedT > 0; t.cageM.position.set(t.pos.x, t.pos.y + 8, t.pos.z); } t.group.position.set(t.pos.x, t.pos.y, t.pos.z); return; }
  if (t.fossil) return; // a dead old titan from before the fallout: just bones now
  if (t.riseT > 0) { // a NEW titan rising out of the wasteland
    t.riseT -= dt; t.pos.y = heightAt(t.pos.x, t.pos.z);
    t.group.position.set(t.pos.x, t.pos.y - 22 * Math.min(1, t.riseT / 5), t.pos.z); t.group.rotation.set(0, t.yaw, 0);
    t.mouthMat.opacity = 1 - t.riseT / 5;
    return;
  }
  if (t.dead) {
    t.deadT += dt;
    t.group.rotation.z = Math.min(Math.PI / 2, t.deadT * 1.2);
    if (t.deadT > 45 && !t.gone) spawnTitan(t);
    return;
  }
  if (t.state === 'buck' || t.tamed) { updateTamedTitan(t, dt, time); return; }
  t.stateT += dt;
  t.sampleCooldown = Math.max(0, t.sampleCooldown - dt);
  const dx = jack.pos.x - t.pos.x, dz = jack.pos.z - t.pos.z, d = Math.hypot(dx, dz);
  const sees = !jack.dead && !jack.inSpace && !jack.inSea && !launching && !cine && !jackHiddenFrom(t, d) && Math.hypot(jack.pos.x - CAMP.x, jack.pos.z - CAMP.z) > 30 && !atOutpost() && !(story.fell && Math.hypot(jack.pos.x - HOL.x, jack.pos.z - HOL.z) < HOLLOW.safeRadius);
  let speed = 0, goal = null;

  if (t.state === 'wander') {
    goal = t.target; speed = GRASS_TITAN.walkSpeed;
    if (Math.hypot(t.target.x - t.pos.x, t.target.z - t.pos.z) < 8) pickWander(t);
    if (sees) { t.state = 'chase'; t.stateT = 0; toast('⚠️ A Grass Titan spotted you!', 2); }
  } else if (t.state === 'chase') {
    goal = jack.pos; speed = d > 28 ? GRASS_TITAN.chaseSpeed : 2;
    if (!sees) { t.lostT += dt; if (t.lostT > 6) { t.state = 'wander'; pickWander(t); } } else t.lostT = 0;
    if (sees && d < 85 && t.stateT > 2.5) { t.state = 'charge'; t.stateT = 0; t.aim.copy(jack.pos); }
  } else if (t.state === 'charge') {
    // mouth glows brighter and brighter... then FIRE
    goal = jack.pos; speed = 0;
    t.mouthMat.opacity = 0.2 + t.stateT / 1.4 * 0.8;
    t.mouth.scale.setScalar(1 + t.stateT);
    if (t.stateT > 1.4) { t.state = 'fire'; t.stateT = 0; }
  } else if (t.state === 'fire') {
    goal = null; speed = 0;
    // the beam slowly follows Jack: run sideways to dodge it!
    t.aim.lerp(tmp.set(jack.pos.x, jack.pos.y + 1, jack.pos.z), dt * 1.3);
    if (t.stateT > 2.4) {
      t.state = 'chase'; t.stateT = 0; t.beam.visible = false;
      t.mouthMat.opacity = 0.2; t.mouth.scale.setScalar(1);
    }
  }

  // turn + walk
  if (goal) {
    const want = Math.atan2(goal.x - t.pos.x, goal.z - t.pos.z);
    let diff = want - t.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    t.yaw += Math.sign(diff) * Math.min(Math.abs(diff), dt * 1.3);
  }
  if (speed > 0) {
    t.pos.x = clampWorld(t.pos.x + Math.sin(t.yaw) * speed * dt);
    t.pos.z = clampWorld(t.pos.z + Math.cos(t.yaw) * speed * dt);
    t.walkT += dt * speed * 0.35;
  }
  t.pos.y = heightAt(t.pos.x, t.pos.z);
  t.group.position.copy(t.pos);
  t.group.rotation.y = t.yaw;
  const sw = Math.sin(t.walkT) * (speed > 0 ? 0.45 : 0);
  t.legs[0].rotation.x = sw; t.legs[3].rotation.x = sw;
  t.legs[1].rotation.x = -sw; t.legs[2].rotation.x = -sw;
  t.tail.forEach((s, i) => { s.position.x = Math.sin(time * 1.5 + i * 0.6) * i * 0.5; });

  // laser beam
  if (t.state === 'fire') {
    const from = t.mouth.getWorldPosition(new THREE.Vector3());
    const dir = tmp.copy(t.aim).sub(from).normalize();
    const L = 160;
    t.beam.visible = true;
    t.beam.position.copy(from);
    t.beam.lookAt(from.clone().add(dir));
    t.beam.scale.set(1 + Math.random() * 0.3, 1 + Math.random() * 0.3, L);
    // does the beam touch Jack?
    const toJack = new THREE.Vector3(jack.pos.x, jack.pos.y + 1.4, jack.pos.z).sub(from);
    const along = toJack.dot(dir);
    if (along > 0 && along < L && toJack.addScaledVector(dir, -along).length() < 2.2) hurtJack(GRASS_TITAN.laserDamage * dt);
  }
}
function hurtJack(n, laser = false) {
  if (jack.dead || creative) return;
  if (jack.inSea && !seaHurt) return; // nothing on land can reach you deep in the sea
  if (jack.inSea) n *= SUB.armor;
  if (piloting) n *= MECH.armor * (techs.mech ? 0.5 : 1);
  if (riding) n *= 0.5;
  if (tis.have && !piloting && !riding) n *= laser ? TI.laserArmor : TI.armor;
  if (inf.suit && !piloting && !riding) n *= INFC.armor;
  jack.health -= n; jack.hurtFlash = 0.25;
  if (jack.health <= 0) {
    jack.dead = true; jack.health = 0;
    if (piloting) { piloting = false; jack.group.visible = true; parkMech(); }
    if (rodeo) endRodeo(false); riding = null;
    const deathSpot = jack.pos.clone();
    toast('💥 Jack got zapped! Back to safety in 3...', 3);
    setTimeout(() => {
      if (jack.inSea) leaveSea(true);
      const wasInSpace = jack.inSpace;
      jack.dead = false; jack.health = jack.maxHealth; jack.hunger = Math.max(jack.hunger, 60); jack.pos.set(0, CAMP.y, 10); jack.inSpace = false; jack.vel.set(0, 0, 0);
      if (inRingAt(deathSpot.x, deathSpot.z) && rg.built) { jack.pos.set(RGP.x + 6, ringHeight(RGP.x + 6, RGP.z + 6) + 1, RGP.z + 6); if (rg.stage === 3 && rg.nast) { rg.charge = 0; rg.nast.pos.set(RGN.x, ringHeight(RGN.x, RGN.z), RGN.z); } for (const q of rg.stalkers) if (q.state === 'hunt') q.state = 'wander'; setTimeout(() => toast('💍 Back at pod 0.3. Stay QUIET.', 4), 3100); return; }
      if (inHollowAt(deathSpot.x, deathSpot.z)) { jack.pos.set(HOL.x + 8, hollowHeight(HOL.x + 8, HOL.z + 8) + 1, HOL.z + 8); setTimeout(() => toast('🌀 You woke up in New Haven, deep in Hollow Earth.', 4), 3100); return; }
      const op = !wasInSpace && nearestBuiltOutpost(deathSpot); if (op && Math.hypot(op.x - deathSpot.x, op.z - deathSpot.z) < Math.hypot(deathSpot.x, deathSpot.z)) { jack.pos.set(op.x + 6, heightAt(op.x + 6, op.z) + 1, op.z); setTimeout(() => toast(`🏕️ You woke up at the ${op.name} outpost.`, 3), 100); }
      toast('You\'re safe in the Last City. Tip: sneak (C) in tall grass to hide!', 4);
    }, 3000);
  }
}

// ---------------------------------------------------------------- bolts
function updateBolts(dt) {
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    b.mesh.position.addScaledVector(b.vel, dt);
    b.life -= dt;
    let hit = false;
    if (b.anti) hit = antiFriendlyFire(b);
    for (const t of titans) if (!t.dead && !t.tamed && t.state !== 'buck') {
      const p = b.mesh.position;
      if (Math.hypot(p.x - t.pos.x, p.z - t.pos.z) < t.radius * 0.7 && p.y < t.pos.y + 16 * GRASS_TITAN.size) {
        t.health -= b.dmg; hit = true;
        if (t.state === 'wander') { t.state = 'chase'; t.stateT = 0; }
        if (t.health <= 0) {
          t.dead = true; t.deadT = 0; t.beam.visible = false;
          jack.samples += 3;
          toast('🏆 You beat a Grass Titan! +3 samples. It will come back later...', 4);
        }
      }
    }
    if (!hit && jack.inSpace) hit = hitMars(b);
    if (!hit && inFactoryAt(b.mesh.position.x, b.mesh.position.z)) hit = hitMonster(b);
    if (!hit) hit = hitTriPod(b);
    if (!hit) hit = hitFire(b);
    if (!hit) hit = hitHive(b);
    if (!hit) hit = hitVenture(b);
    if (!hit) hit = hitBU(b);
    if (!hit) hit = hitPG(b);
    if (!hit) hit = hitUT(b);
    if (!hit) hit = hitES(b);
    if (!hit) hit = hitWK(b);
    if (!hit) hit = hitNW(b);
    if (!hit) hit = hitPH(b);
    if (!hit) hit = hitPA(b);
    if (!hit) hit = hitAtmo(b);
    if (!hit) hit = hitIT(b);
    if (!hit) hit = hitRG(b);
    if (!hit) hit = hitNM(b);
    if (!hit) hit = hitSS(b);
    if (!hit) hit = hitInf(b);
    if (!hit) hit = hitSW(b);
    if (!hit) hit = hitCooper(b);
    if (!hit) for (const t of tripods) if (!t.dead && b.mesh.position.distanceTo(t.headPos) < 7) { hit = true; damageTripod(t, b.dmg); }
    if (!hit) for (const c of crawlers) if (!c.dead && b.mesh.position.distanceTo(tmp.set(c.pos.x, c.pos.y + c.h * 0.5, c.pos.z)) < c.r + 1) { hit = true; damageCrawler(c, b.dmg); break; }
    if (!hit && !lav.dead && b.mesh.position.distanceTo(lav.group.position) < 22 * LAVA.size) { hit = true; damageLavanac(b.dmg); }
    if (!hit && !b.fromLink && !pz.dead && pz.state !== 'away' && pz.state !== 'frozen' && pz.state !== 'waking' && Math.hypot(b.mesh.position.x - pz.pos.x, b.mesh.position.z - pz.pos.z) < Math.max(4, 10 * pz.scale) && b.mesh.position.y < pz.pos.y + 46 * pz.scale + 2) { hit = true; damagePlasmazilla(b.dmg); }
    if (hit || b.life <= 0 || b.mesh.position.y < heightAt(b.mesh.position.x, b.mesh.position.z)) {
      scene.remove(b.mesh); bolts.splice(i, 1);
    }
  }
}

// ---------------------------------------------------------------- HUD
const radar = $('radar').getContext('2d');
function updateHUD() {
  $('hp').style.width = (jack.health / jack.maxHealth * 100) + '%';
  $('fuel').style.width = (jack.fuel / jack.maxFuel * 100) + '%';
  $('ore').textContent = jack.ore;
  $('samples').textContent = jack.samples;
  $('food').textContent = jack.food;
  $('rescued').textContent = `${jack.rescued}/${survivors.length}`;
  const hidden = jack.sneaking && inTallGrass(jack.pos.x, jack.pos.z);
  $('stealth').textContent = hidden ? '🌾 HIDDEN in tall grass' : jack.sneaking ? '🤫 Sneaking' : '';
  $('flash').style.opacity = jack.hurtFlash > 0 ? 0.45 : 0;
  const cb = $('cityBar');
  const pzActive = !linked && pz.state !== 'away' && pz.state !== 'frozen' && pz.state !== 'waking' && !pz.dead;
  const showCity = pzActive || cityState.destroyed || havenState.destroyed || havenState.warn > 0;
  cb.style.display = showCity ? 'block' : 'none';
  if (showCity) cb.innerHTML = cityState.destroyed ? '💥 LAST CITY DESTROYED: rebuild it at the Lab!' : `🏰 LAST CITY <span style="display:inline-block;width:160px;height:12px;background:#0007;border-radius:6px;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${Math.max(0, cityState.hp / PZ.cityHealth * 100)}%;background:${cityState.hp < 30 ? '#ff4040' : '#3cf2ff'}"></span></span>` + (pzActive ? ` &nbsp;☢️ PLASMAZILLA${pz.clone ? ' CLONE' : ''} <span style="display:inline-block;width:120px;height:12px;background:#0007;border-radius:6px;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${Math.max(0, pz.health / (pz.maxHp || PZ.health) * 100)}%;background:${PZ.plasmaColor}"></span></span> <span style="font-size:12px">${PZ_FORMS[pz.form].name}</span>` : '');
  if (havenState.destroyed && !(pzActive && pz.target !== 'haven')) cb.innerHTML = '💥 NEW HAVEN DESTROYED: rebuild it at the island Lab!';
  else if (havenState.warn > 0) cb.innerHTML = `☢️ RADIATION WARNING AT NEW HAVEN ☢️ ${Math.ceil(havenState.warn)}`;
  else if (pzActive && pz.target === 'haven') cb.innerHTML = `🏝️ NEW HAVEN <span style="display:inline-block;width:160px;height:12px;background:#0007;border-radius:6px;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${Math.max(0, havenState.hp / HAVEN.havenHealth * 100)}%;background:${havenState.hp < 40 ? '#ff4040' : '#7dff9a'}"></span></span> &nbsp;☢️ PLASMAZILLA CLONE`;

  if (!mining) {
    let p = '';
    if (launching) { $('prompt').textContent = ''; } else {
    if (jack.inSea) p = seaPrompt();
    else if (nearOutpost() && !piloting && !riding && !rodeo) { const o = nearOutpost(); p = o.built ? `🏕️ ${o.name} Outpost · Press E (✋) for FAST TRAVEL 🗺️` : `Press E (✋) to build an OUTPOST here (${OUTP.buildCost} ore) 🏕️`; }
    else if (nearUtPortal()) p = '🌀 Press E (✋) to open the REALITY PORTAL';
    else if (nearUtTri()) p = '🔺 Press E (✋) to ask the space tripod to TEAM UP';
    else if (nearWKPortalGo()) p = '🌀 Press E (✋) to go through the PORTAL to the new world';
    else if (nearSkiLift()) p = '🎿 Press E (✋) to ride the SKI LIFT to the top';
    else if (nearObSign()) p = '❄️ Press E (✋) to start the WINTER OBBY';
    else if (xmPrompt()) p = xmPrompt();
    else if (nearSSCannon()) p = '⚡ Press E (✋) to take the ENERGY CANNON';
    else if (nearRGRay()) p = '❄️ Press E (✋) to switch on the FREEZE RAY';
    else if (nearRGPod()) p = '🚀 Press E (✋) to fly POD 0.3 home to Earth';
    else if (nearJMPod()) p = '📦 Press E (✋) to open ESCAPE POD 0.1';
    else if (nearBHMachine()) p = '⚙️ Press E (✋) to switch on the PORTAL MACHINE';
    else if (nearDSTri()) p = '🔺 Press E (✋) to signal the TRIPOD to fire';
    else if (nearRRPump()) p = '💧 Press E (✋) to switch on the WATER PUMP';
    else if (nearRRDrop()) p = '🪣 Press E (✋) to drop the giant WATER BUCKET';
    else if (nearSCPod()) p = '📦 Press E (✋) to open the POD';
    else if (nearPaDock()) p = '🚀 Press E (✋) to take the SHIPS to PANDORA';
    else if (nearPhDock()) p = '🚀 Press E (✋) to take the SHIPS to PHOBOS';
    else if (nearMRShop()) p = '⚙️ Press E (✋) to have the Martians teach you to BUILD a tripod';
    else if (nearOwnTri()) p = '🔺 Press E (✋) to PILOT your own tripod';
    else if (nearNWPortalHome()) p = '🌀 Press E (✋) to go back to Earth';
    else if (nearWKPortal()) p = '🌀 Press E (✋) at the PORTAL';
    else if (nearPGButton()) p = '📡 Press E (✋) to find out who sent the signal';
    else if (nearBeacon()) p = `⭐ Press E (✋) to turn on the ${nearBeacon().name} STAR BEACON`;
    else if (nearBUTri()) p = '🔺 Press E (✋) to ask the tripod to TEAM UP';
    else if (nearWreck47()) p = `📜 Press E (✋) to look at the wreck of ${nearWreck47().name.replace('&#39;', '’')}`;
    else if (nearTiSuit()) p = '🛡️ Press E (✋) to take the TITANIUM SUIT';
    else if (nearTiBook()) p = '📕 Press E (✋) to read the little book';
    else if (nearFactoryDoor()) p = 'Press E (✋) to climb INSIDE the factory titan!';
    else if (tzCtrl) p = '🔺 You control the TRIPOD! FIRE = lasers · use STOMP and CAGE buttons · E = get out';
    else if (techs.triTool && nearTriPod()) p = '🔺 Press E (✋) to take CONTROL of the tripod with the TRI TOOL!';
    else if (nearShatterdome()) p = '🏭 SHATTERDOME · Press E (✋) to fix, build and LAUNCH your mech!';
    else if (pelFlight) p = '🦅 Flying on the PELICAN...';
    else if (nearPelican()) p = story.erupting ? 'Press E (✋) to board the PELICAN and ESCAPE with everyone! 🦅🌋' : `Press E (✋) to fly the PELICAN to ${pelican.at === 'main' ? 'NEW HAVEN 🏝️' : 'the OLD ISLAND 🌋'}`;
    else if (nearSubBay()) p = 'Press E (✋) to board the SUBMARINE and dive to the deep sea! 🚢';
    else if (rodeo) { const n = Math.max(0, Math.min(100, Math.round(rodeo.tame))); p = `🤠 HOLD ON! TAP E (✋) FAST! Taming: ${'🟩'.repeat(Math.round(n / 10))}${'⬜'.repeat(10 - Math.round(n / 10))} ${n}% ⏱️ ${Math.ceil(TAMING.holdOnTime - rodeo.time)}`; }
    else if (riding) p = '🦎 Riding YOUR Grass Titan! Click/FIRE = mouth laser · E = hop off';
    else if (nearTamedTitan()) p = 'Press E (✋) to climb on and RIDE your titan! 🦎';
    else if (linked) p = '🧬 TITAN LINK: you ARE Plasmazilla! Click/FIRE = plasma breath · E = unlink';
    else if (piloting) p = `🤖 Piloting the ${MECH.name}! Click/FIRE = cannons · E = climb out`;
    else if (nearTech()) p = nearTech().id === 'mech' ? 'Press E (✋) to take the MECH TECH! 🤖' : 'Press E (✋) to take the TRIPOD TECH! 🔴';
    else if (nearMech()) p = `Press E (✋) to climb into the ${MECH.name}! 🤖`;
    else if (nearRocket()) p = jack.inSpace ? 'Press E (✋) to fly the rocket HOME 🌍' : 'Press E (✋) to LAUNCH to space! 🚀';
    else if (nearCamp()) p = 'Press E (✋) for the Lab';
    else if (catchableSea()) { const m = catchableSea(); p = m.kind === 'cthulhu' ? 'Press E (✋) to catch ??? ...are you SURE?' : aquarium.caught.has(m.kind) ? `${m.name} (already in your aquarium 🐟)` : `Press E (✋) to CATCH the ${m.name} for your aquarium! 🐟`; }
    else if (!jack.inSpace && nearestMeal()) { const m = nearestMeal(); p = `Press E (✋) to eat the ${m.food.emoji} ${m.food.name}`; }
    else if (nearSurvivor()) p = 'Press E (✋) to rescue the survivor!';
    else if (jack.inSpace && nearManta()) p = 'Press E (✋) to grab a Void Manta sample!';
    else if (nearBaby() && !baby.tamed) p = jack.food > 0 ? `Press E (✋) to feed Baby Thunderclaw a ${BABY.foodName}` : 'Baby Thunderclaw looks hungry...';
    else if (nearestFood()) p = `Press E (✋) to pick up a ${BABY.foodName}`;
    else if (sampleTarget()) p = 'Press E (✋) to GRAB A SCALE! (or jump onto its back to TAME it! 🤠)';
    else if (nearestRock()) p = 'Press E (✋) to mine ore';
    $('prompt').textContent = p; }
  }

  // radar: camp always, titans only nearby (or all with the Titan Scanner)
  const R = 70, W = 140, scale = W / 2 / 160;
  radar.clearRect(0, 0, W, W);
  radar.fillStyle = 'rgba(20,40,20,0.55)'; radar.beginPath(); radar.arc(R, R, R, 0, 7); radar.fill();
  if (bh.blind) { radar.fillStyle = '#000'; radar.beginPath(); radar.arc(R, R, R, 0, 7); radar.fill(); for (let i = 0; i < 160; i++) { radar.fillStyle = `rgba(200,200,220,${Math.random() * 0.7})`; radar.fillRect(Math.random() * W, Math.random() * W, 2, 2); } radar.fillStyle = '#ff5a5a'; radar.font = 'bold 16px sans-serif'; radar.textAlign = 'center'; radar.fillText('NO SIGNAL', R, R + 6); return; }
  const dot = (x, z, c, s) => {
    const rx = x - jack.pos.x, rz = z - jack.pos.z;
    const sx = rx * Math.cos(camYaw) - rz * Math.sin(camYaw), sz = rx * Math.sin(camYaw) + rz * Math.cos(camYaw);
    let px = sx * scale, pz = sz * scale; const d = Math.hypot(px, pz);
    if (d > R - 4) { px *= (R - 4) / d; pz *= (R - 4) / d; }
    radar.fillStyle = c; radar.beginPath(); radar.arc(R - px, R - pz, s, 0, 7); radar.fill();
  };
  if (ds.stage === 2 && !jack.inSpace) for (const t of ds.tris) if (!t.fired) dot(t.pos.x, t.pos.z, '#5aff5a', 7);
  if (sw.stage === 2 && sw.built) dot(sw.head.position.x, sw.head.position.z, '#e0a060', 8);
  if (inf.stage === 2 && inf.ny) dot(inf.ny.head.position.x, inf.ny.head.position.z, '#c06aff', 9);
  if (ss.stage === 2) { for (const f of ss.foes) if (!f.dead) dot(f.pos.x, f.pos.z, '#ff3a3a', 4); for (const c of ss.caps) if (!c.landed) dot(c.x, c.z, '#ff9a3a', 6); if (!ss.haveCannon && ss.cannon) dot(ss.cannon.position.x, ss.cannon.position.z, '#5af0ff', 7); }
  if (nm.stage === 3 && nm.ship) for (const gn of nm.ship.guns) if (!gn.dead) { const w = gn.t.getWorldPosition(new THREE.Vector3()); dot(w.x, w.z, '#ff3a3a', 5); }
  if (nm.stage === 4 && nm.evil) dot(nm.evil.g.position.x, nm.evil.g.position.z, '#ff7a1a', 9);
  if ((rg.stage === 2 || rg.stage === 3) && inRingAt(jack.pos.x, jack.pos.z)) { dot(RGCC.x, RGCC.z, '#ffffff', 6); dot(RGF.x, RGF.z, '#5ad8ff', 7); for (const s of rg.stalkers) if (!s.dead && s.state !== 'frozen') dot(s.pos.x, s.pos.z, s.state === 'hunt' ? '#ff3a3a' : '#c8a0a0', 4); if (rg.nast && rg.stage === 3) dot(rg.nast.pos.x, rg.nast.pos.z, '#ff7a1a', 9); }
  if (it.stage === 2 && !jack.inSpace) { dot(SPI.x, SPI.z, '#ff7a2a', 7); for (const t of it.sents) if (!t.dead) dot(t.pos.x, t.pos.z, t === it.last ? '#9ad8ff' : '#e8e8ff', 6); }
  if (jack.inSea) {
    dot(0, 0, '#ffffff', 6);
    if (!angler.dead) dot(angler.g.position.x, angler.g.position.z, '#ff4040', 7);
    if (megaArm.visible && mm.stage >= 1) dot(megaArm.position.x, megaArm.position.z, '#40e0ff', 7);
    for (const c of chests) if (c.alive && Math.hypot(c.g.position.x - jack.pos.x, c.g.position.z - jack.pos.z) < 160) dot(c.g.position.x, c.g.position.z, '#ffd23f', 4);
  } else if (jack.inSpace) {
    if (jm.stage === 2 && jm.p01) dot(jm.p01.position.x, jm.p01.position.z, '#ffb02e', 7);
    if (bh.stage === 2) for (const m of bh.machines) if (!m.on) dot(m.x, m.z, '#c06aff', 7);
    if (rr.stage === 2) for (const p of rr.pumps) if (!p.done && spaceBodies.includes(p.b)) dot(p.b.x, p.b.z, '#7ac8ff', 7);
    if (rr.stage >= 1 && rr.stage <= 3) dot(RPB.x, RPB.z, '#ff2a3a', 8);
    if (sc.stage === 2 && sc.pod) dot(sc.pod.x, sc.pod.z, '#ff8a1e', 7);
    if (sc.mech && sc.stage === 3) dot(sc.mech.pos.x, sc.mech.pos.z, '#6af0ff', 6);
    if (pa.stage === 1) for (const f of pa.foes) if (!f.dead) dot(f.pos.x, f.pos.z, f.falling ? '#ff8a2a' : '#ff2a2a', 6);
    if (ph.stage === 1) for (const t of ph.evil) if (!t.dead) dot(t.pos.x, t.pos.z, '#ff2a2a', 6);
    for (const b of spaceBodies) dot(b.x, b.z, b.id === 'p4547g' ? '#ff3a3a' : b.color, 6);
    if (ut.stage === 2) { dot(ut.g.position.x, ut.g.position.z, '#b04aff', 12); for (const q of ut.portals) if (!q.open) dot(q.x, q.z, '#7dffea', 5); for (const t of ut.tris) if (t.state === 'wait' || t.state === 'enemy') dot(t.x, t.z, '#ff6a3a', 4); }
    if (pg.stage === 2) for (const f of pg.foes) if (!f.dead && f.rise <= 0 && f.g.visible) dot(f.pos.x, f.pos.z, '#ff2a2a', 4);
    dot(manta.group.position.x, manta.group.position.z, '#b98cff', 5);
  } else {
  dot(CAMP.x, CAMP.z, '#ffd23f', 5);
  if (pelican.at) dot(pelican.g.position.x, pelican.g.position.z, '#ff9f43', 6);
  for (const o of outposts) dot(o.x, o.z, o.built ? '#3cf2ff' : '#8899aa', o.built ? 5 : 3);
  dot(baby.pos.x, baby.pos.z, BABY.spikeColor, 5);
  for (const t of tripods) if (!t.dead && Math.hypot(t.pos.x - jack.pos.x, t.pos.z - jack.pos.z) < 160) dot(t.pos.x, t.pos.z, '#ff2a2a', 6);
  if (hive.state !== 'none' && hive.state !== 'done') { dot(hive.pos.x, hive.pos.z, '#c02060', 9); dot(VOLCANO.x, VOLCANO.z, '#ff8a1a', 6); }
  if (cp.stage >= 1 && cp.stage < 3) dot(cp.x, cp.z, '#ff3a3a', 8);
  if (mr.built) dot(GB.x, GB.z, '#5aff7a', 8);
  if (ph.dock && ph.stage === 0) dot(ph.dock.x, ph.dock.z, '#9affb0', 6);
  if (tp.prime && tp.stage >= 2 && !tp.primeDead) dot(tp.prime.pos.x, tp.prime.pos.z, '#c04aff', 8);
  if (nw.stage === 2) { for (const t of nw.tris) if (!t.dead) dot(t.pos.x, t.pos.z, '#ff2a2a', 7); for (const pr of nw.probes) if (!pr.landed) dot(pr.x, pr.z, '#ff8a2a', 6); }
  if (wk.stage === 2) { for (const t of wk.tris) if (!t.dead) dot(t.pos.x, t.pos.z, '#ff2a2a', 7); for (const c of wk.crawlers) dot(c.pos.x, c.pos.z, '#c08040', 3); dot(wk.px, wk.pz, '#b04aff', 7); }
  if (es.stage === 2 && es.boss && !es.boss.dead) dot(es.boss.pos.x, es.boss.pos.z, '#ff2a4a', 10);
  if (bu.stage === 2) { dot(bu.g.position.x, bu.g.position.z, BU.color, 10); for (const b of bu.beacons) if (!b.on) dot(b.x, b.z, '#ffd23a', 6); for (const t of bu.tris) if (t.state === 'wait' || t.state === 'enemy') dot(t.x, t.z, t.state === 'enemy' ? '#ff2a2a' : '#ff9a6a', 5); }
  if (vs.stage === 2) { for (const v of vs.ships) if (!v.dead) dot(v.pos.x, v.pos.z, '#ffffff', 8); for (const c of vs.cells) dot(c.position.x, c.position.z, '#d08aff', 4); }
  if (fm.stage === 0) dot(fm.camp.x, fm.camp.z, '#ffdd33', 5);
  for (const p of megaParts) if (p.g.visible) dot(p.x, p.z, '#40e0ff', 6);
  if (mm.stage === 3 && !piloting) dot(mech.group.position.x, mech.group.position.z, '#40e0ff', 7);
  for (const a of fm.animals) if (!a.dead) dot(a.pos.x, a.pos.z, '#ff2a2a', 3);
  for (const m of fm.mechs) if (!m.dead) dot(m.pos.x, m.pos.z, '#ff6a1a', 6);
  if (wx.kind === 'sand' && wx.inSand) { for (let i = 0; i < 90; i++) { radar.fillStyle = `rgba(210,180,120,${Math.random() * 0.8})`; radar.fillRect(Math.random() * W, Math.random() * W, 3, 3); } }
  for (const z of triZones) if (!z.gone) dot(z.x, z.z, z.pod.state === 'search' ? '#ff2a2a' : '#ffcc33', 5);
  for (const c of crawlers) if (!c.dead && c.state === 'chase') dot(c.pos.x, c.pos.z, '#ff8a3a', 3);
  if (!lav.dead) dot(lav.group.position.x, lav.group.position.z, '#ff9a1c', 7);
  if (!pz.dead && pz.state !== 'away' && pz.state !== 'frozen' && pz.state !== 'waking') dot(pz.pos.x, pz.pos.z, pz.clone ? PZ.cloneColor : PZ.plasmaColor, 8);
  for (const sv of survivors) if (sv.state === 'hiding' && Math.hypot(sv.pos.x - jack.pos.x, sv.pos.z - jack.pos.z) < 140) dot(sv.pos.x, sv.pos.z, '#ffffff', 4);
  for (const t of titans) if (!t.dead) {
    const d = Math.hypot(t.pos.x - jack.pos.x, t.pos.z - jack.pos.z);
    if (t.tamed) dot(t.pos.x, t.pos.z, '#4fc3ff', 6);
    else if (jack.built.has('scanner') || d < 110) dot(t.pos.x, t.pos.z, t.state === 'wander' ? '#7dff4a' : '#ff4040', 6);
  }
  }
  radar.fillStyle = '#fff'; radar.beginPath(); radar.moveTo(R, R - 7); radar.lineTo(R - 5, R + 5); radar.lineTo(R + 5, R + 5); radar.fill();
}

// ---------------------------------------------------------------- camera
function updateCamera() {
  if (cine) { if (cine.kind) hollowCamera(); else cineCamera(); return; }
  if (sk.active) { skCamera(); return; }
  if (roarShake > 0) { roarShake -= 1 / 60; }
  const dist = tzCtrl ? 55 : linked ? 80 : pelFlight ? 60 : jack.inSea ? 16 : piloting || riding ? (piloting && mm.mega ? 150 : 34) : 11, h = tzCtrl ? 30 : linked ? 52 : pelFlight ? 18 : piloting ? (mm.mega ? 95 : 14) : riding ? 12 : 3;
  const cx = jack.pos.x + Math.sin(camYaw) * Math.cos(camPitch) * dist;
  const cz = jack.pos.z + Math.cos(camYaw) * Math.cos(camPitch) * dist;
  let cy = jack.pos.y + h + Math.sin(camPitch) * dist;
  if (jack.inSea) cy = Math.max(cy, deepFloor(cx, cz) + 2);
  else if (!jack.inSpace) cy = Math.max(cy, heightAt(cx, cz) + 1);
  else { const b = spaceBodyAt(cx, cz); if (b) cy = Math.max(cy, spaceGroundY(b, cx, cz) + 1); }
  camera.position.set(cx, cy + (roarShake > 0 ? rand(-0.5, 0.5) : 0), cz);
  camera.lookAt(jack.pos.x, jack.pos.y + (linked ? 34 : piloting || riding ? 14 : 2.5), jack.pos.z);
  sun.position.set(jack.pos.x + 80, jack.pos.y + 140, jack.pos.z + 40);
  sun.target.position.copy(jack.pos);
}

// ---------------------------------------------------------------- loop
const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;
  if (started && !paused) {
    updateJack(dt, time);
    titans.forEach(t => updateTitan(t, dt, time));
    updateRodeo(dt, time);
    updateBolts(dt);
    updateBaby(dt, time);
    if (dayNight.saved) { scene.background.copy(dayNight.bg); scene.fog.color.copy(dayNight.fog); }
    updateBiome(dt);
    updateDayNight(dt, time);
    updateOutposts(dt, time);
    updateEruption(dt, time);
    updateHaven(dt, time);
    updateSea(dt, time);
    updateSurvivors(dt, time);
    tripods.forEach(t => updateTripod(t, dt, time));
    updateLavanac(dt, time);
    updatePlasmazilla(dt, time);
    crawlers.forEach(c => updateCrawler(c, dt, time));
    updateBloop(dt, time);
    updateHunger(dt, time);
    updateArmy(dt, time);
    updateAquarium(dt, time);
    updateDeep(dt, time);
    updateRaid(dt, time);
    updateShots(dt);
    updateSpace(dt, time);
    updateWeather(dt, time); updateTitanium(dt); update47(dt); update47Cine(dt); updateBabyUnkhon(dt, time); updatePG(dt, time); updateUtra(dt, time); updateEvilStar(dt, time); updateWaking(dt, time); updateNewWorld(dt, time); updateTripodPrison(dt, time); updateMartianRescue(dt, time); updatePhobos(dt, time); updatePandora(dt, time); updateScattered(dt, time); updateJM(dt, time); updateBlackHole(dt, time); updateDoomsday(dt, time); updateIronTide(dt, time); updateBigRip(dt, time); updateRedReturns(dt, time); updateNextRip(dt, time); updateRing(dt, time); updateNymus(dt, time); updateShootingStar(dt, time); updateInfinite(dt, time); updateSandworm(dt, time); updateChristmas(dt, time); updateObby(dt, time); updateSki(dt, time); updateAtmosphere(dt, time);
    updateMegaMission(dt, time);
    updateHive(dt, time);
    updateCooper(dt, time);
    updateVenture(dt, time);
    for (const f of foods) { f.mesh.rotation.y += dt; if (!f.alive && time > f.respawnAt) placeFood(f); }
    for (const r of oreRocks) if (!r.alive && time > r.respawnAt) placeRock(r);
    jack.hurtFlash -= dt;
    toastT -= dt; if (toastT <= 0) $('toast').style.opacity = 0;
  }
  updateCamera();
  updateHUD();
  dsTint(dt);
  renderer.render(scene, camera);
}
loop();

// ---------------------------------------------------------------- CREATIVE MODE (Patrick's idea)
function startCreative() {
  creative = true;
  jack.ore = 999; jack.samples = 99; jack.food = 99;
  jack.researched = UNLOCKS.length;
  for (const u of UNLOCKS) build_(u.id);
  jack.health = jack.maxHealth;
  $('summonBtn').style.display = 'block';
}
// call any creature to come right next to Jack
const SUMMONS = [
  ['🎿 SKI RACES (go to the ski lift)', () => null, () => { if (!sk.built) skBuild(); jack.inSpace = false; jack.inSea = false; jack.pos.set(sk.lift.x + sk.perp.x * 5, sk.lift.y + 1, sk.lift.z + sk.perp.z * 5); jack.vel.set(0, 0, 0); }],
  ['❄️ WINTER OBBY (go to the start)', () => null, () => { const S = obSpot(); if (!ob.built) obBuild(); jack.inSpace = false; jack.inSea = false; jack.pos.set(ob.signPos.x + 2, ob.signPos.y + 1, ob.signPos.z + 2); jack.vel.set(0, 0, 0); }],
  ['🎄 Christmas festival (Santa comes)', () => null, () => { const S = xmSpot(); jack.inSpace = false; jack.inSea = false; jack.pos.set(S.x + 8, S.y + 1, S.z + 20); jack.vel.set(0, 0, 0); xm.santa = false; xm.santaT = XMC.santaAfter - 3; }],
  ['🪱 THE SANDWORM', () => null, () => { sw.stage = 0; startSandworm(); }],
  ['🚀 THE INFINITE + armor 118 (Nymus returns)', () => null, () => startInfinite()],
  ['⭐ SHOOTING STAR OPS (the ring spins out of control)', () => null, () => startShootingStar()],
  ['🐍 NYMUS + the SS MANILA (the ring&#39;s ocean)'.replace(/&#39;/g, '’'), () => null, () => startNymus()],
  ['💍 POD 0.3 lands on THE RING (Stalkers + Nastzilla)', () => null, () => startRing()],
  ['🦍 ATLAS the Giant Ape (with Powerhouse)', () => null, () => { const x = jack.pos.x - Math.sin(camYaw) * 30, z = jack.pos.z - Math.cos(camYaw) * 30; ape.pos.set(x, heightAt(x, z), z); ape.g.visible = true; ape.friend = true; if (!ape.powerhouse) attachPowerhouse(); }],
  ['🧬 TITAN LINK: become Plasmazilla!', () => null, () => startLink()],
  ['⏩ Jump to the FUTURE (Jack is 22)', () => null, () => { if (!story.future) { story.futureT = 0.1; } }],
  ['🦖 New titans rise!', () => null, () => { if (!story.wasteland) makeWasteland(); story.newTitans = false; raiseNewTitans(); }],
  ['🎵 Play STARZILLA&#39;s theme song', () => null, () => playStarTheme()],
  ['⚡ Summon a TRI POD (rises like in KBS)', () => null, () => { const x = jack.pos.x - Math.sin(camYaw) * 45, z = jack.pos.z - Math.cos(camYaw) * 45;
    const ring = new THREE.Mesh(new THREE.RingGeometry(10, 12, 32), new THREE.MeshBasicMaterial({ color: '#ffcc33', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, heightAt(x, z) + 0.3, z); scene.add(ring);
    const zone = { x, z, ring, pod: makeTriPod(), backT: 0, seen: false, summoned: true }; zone.pod.pos.set(x, heightAt(x, z), z); triZones.push(zone); startTriRise(zone); }],
  ['🔥 Start the FIRE MECH campaign', () => null, () => { jack.pos.set(fm.camp.x + 6, heightAt(fm.camp.x + 6, fm.camp.z) + 1, fm.camp.z); talkFirstSurvivors(); }],
  ['🔥 Skip to the FIRE MECHS', () => null, () => { fm.animals.forEach(a => { a.dead = true; a.deadT = 9; a.g.visible = false; }); fmStartMechs(); }],
  ['☣️ Weather: ACID RAIN', () => null, () => startWeather('acid')],
  ['🌪️ Weather: TORNADO', () => null, () => startWeather('tornado')],
  ['🏜️ Weather: SANDSTORM (go to the desert)', () => null, () => startWeather('sand')],
  ['🔴 Weather: BLOOD MOON', () => null, () => { dayNight.t = 0.62; startWeather('blood'); }],
  ['☀️ Weather: clear skies', () => null, () => endWeather()],
  ['☢️ RED WAR Part 2 (nukes, 400 years later)', () => null, () => { if (fm.stage < 3) { fm.animals.forEach(a => { a.dead = true; a.deadT = 9; a.g.visible = false; }); fm.mechs.forEach(m => { m.dead = true; m.deadT = 9; m.g.visible = false; }); } startRedWar(); }],
  ['🦾 Start the MEGA MECH mission', () => null, () => startMegaMission()],
  ['🦾 Get all MEGA MECH parts', () => null, () => { if (!mm.stage) startMegaMission(); ['arm', 'head', 'chest', 'legs'].forEach(id => mm.have.add(id)); megaParts.forEach(p => p.g.visible = false); megaArm.visible = false; mm.stage = 2; toast('🦾 You have all 4 parts! Fly the rocket to STATION AEGIS.', 5); }],
  ['🤖 MEGA MECH on/off', () => null, () => { mech.group.visible = true; setMega(!mm.mega); if (!piloting) { mech.group.position.set(jack.pos.x + 30, heightAt(jack.pos.x + 30, jack.pos.z), jack.pos.z); } }],
  ['🐙 THE WALKING HIVE comes out of the sea', () => null, () => { if (hive.state !== 'none' && hive.state !== 'done') return; hive.state = 'none'; summonHive(); }],
  ['📡 COOPER&#39;S MESSAGE (crashed Planet Ship)', () => null, () => { if (!cp.stage) cooperMessage(); }],
  ['📡 Go to the crashed Planet Ship', () => null, () => { if (!cp.stage) { cp.stage = 1; } jack.pos.set(cp.x + 90, heightAt(cp.x + 90, cp.z) + 2, cp.z); }],
  ['❄️ THE NEXT BIG RIP (reality freezes, the ark)', () => null, () => startNextRip()],
  ['🩸 THE RED INFECTION RETURNS (ice worlds, water bucket)', () => null, () => startRedReturns()],
  ['🌌 THE BIG RIP (cryo pod, new Big Bang)', () => null, () => startBigRip()],
  ['⚙️ THE IRON TIDE + OPERATION METAL STAR', () => null, () => { if (!ds.L0) { const gy = heightAt(DSP.x, DSP.z); ds.L0 = new THREE.Vector3(DSP.x - 320, gy + 560, DSP.z + 380); ds.L1 = new THREE.Vector3(DSP.x, gy, DSP.z); } if (!ds.laser) { ds.laser = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 1, 10), new THREE.MeshBasicMaterial({ color: DSC.laserColor, fog: false })); scene.add(ds.laser); ds.tip = new THREE.Mesh(new THREE.SphereGeometry(9, 14, 10), new THREE.MeshBasicMaterial({ color: '#eaffea', fog: false })); scene.add(ds.tip); ds.laser.visible = ds.tip.visible = false; } startIronTide(); }],
  ['👑 DOOMSDAY HAS BEGUN (green sky, laser, Doomsday King)', () => null, () => startDoomsday()],
  ['🕳️ THE BLACK HOLE (portals, portal machines, wormhole)', () => null, () => startBlackHole()],
  ['📻 THE JAMES McCULLEN goes down (young Cooper)', () => null, () => startJM()],
  ['🪐 SCATTERED: Jack on the moon + mech 7278', () => null, () => startScattered()],
  ['💙 Go to PANDORA (save the Kree-Lin)', () => null, () => startPandora()],
  ['🌑 Attack PHOBOS (good tripods + ships)', () => null, () => startPhobos()],
  ['🛸 THE MARTIAN RESCUE (good tripod base)', () => null, () => { mr.stage = 0; startMartianRescue(); }],
  ['⛓️ THE TRIPOD PRISON (Ultra Pod Prime)', () => null, () => { tp.stage = 0; startTripodPrison(); }],
  ['🌿 Go through the portal to the NEW WORLD (Tripobes)', () => null, () => { if (nw.stage === 3) nw.stage = 0; goNewWorld(); }],
  ['🔺 THE TRIPODS WAKE UP (portal)', () => null, () => { wk.stage = 0; startWaking(); }],
  ['⭐ GET JACK BACK (evil Starzilla)', () => null, () => startEvilStar()],
  ['🌀 THE UTRA arrives', () => null, () => startUtra()],
  ['💀 Go to PLANET 4547G (deadliest planet)', () => null, () => { if (pg.stage === 0 || pg.stage === 3) { pg.stage = 1; pg.rock.position.set(pg.bx, spaceGroundY(PGB, pg.bx, pg.bz) + 3.6, pg.bz); } jack.inSpace = true; jack.pos.set(PGB.x - 60, SPACE_Y + 20, PGB.z + 30); jack.vel.set(0, 0, 0); }],
  ['⭐ BABY UNKHON arrives (giant starfish)', () => null, () => startBabyUnkhon()],
  ['🌋 Go to PLANET 4547B (4547j)', () => null, () => { jack.inSpace = true; jack.pos.set(P47.x - 40, SPACE_Y + 20, P47.z + 40); jack.vel.set(0, 0, 0); }],
  ['🛡️ Get the TITANIUM SUIT', () => null, () => { if (!tis.have) { if (cp.stage < 3) cp.stage = 3; jack.pos.set(tis.stand.position.x + 3, heightAt(tis.stand.position.x + 3, tis.stand.position.z + 3), tis.stand.position.z + 3); takeTiSuit(); } }],
  ['🚀 THE VENTURE STARS land (Chapter 48)', () => null, () => { if (vs.stage === 0 || vs.stage === 3) { vs.stage = 0; startVenture(); } }],
  ['🔺 Get the TRI TOOL', () => null, () => { techs.triTool = true; toast('🔺 You have the TRI TOOL! Press E near a tri zone tripod to control it.', 5); }],
  ['⭐ STARZILLA arrives (from KBS)', () => null, () => { story.starzilla = false; star.friend = false; startStarzilla(); }],
  ['🏰 The CITADEL + factory titans', () => null, () => { if (!story.wasteland) makeWasteland(); if (!story.newTitans) raiseNewTitans(true); story.citadel = false; startCitadel(); }],
  ['🏭 Go inside a factory titan', () => null, () => { if (!story.citadel) startCitadel(true); const f = factories.find(f => !f.dead); if (f) enterFactory(f); }],
  ['🚀 Go to MARS (revenge!)', () => null, () => { if (!jack.inSpace) { jack.inSpace = true; } jack.pos.set(marsBody.x + 110, SPACE_Y + 20, marsBody.z + 40); jack.vel.set(0, 0, 0); }],
  ['💥 Blow up Mars now', () => null, () => { if (!story.marsDone) { marsState.towers.forEach(t => killTower(t, true)); marsState.coreHp = 1; damageCore(5); } }],
  ['🐣 Baby KIRIs hatch', () => null, () => { if (!story.newTitans) { if (!story.wasteland) makeWasteland(); raiseNewTitans(true); } story.babyKiris = false; hatchBabyKiris(); }],
  ['🏜️ End the fallout (WASTELAND)', () => null, () => { if (!story.fallout) { if (!story.future) goFuture(true); startFallout(true); } story.falloutLeft = 0.05; }],
  ['☢️ Supernova FALLOUT!', () => null, () => { if (!story.future) goFuture(true); startFallout(); }],
  ['🦎 Grass Titan', () => titans.find(t => !t.dead) || titans[0], (t, x, z) => { t.dead = false; t.health = GRASS_TITAN.health; t.group.rotation.z = 0; t.pos.set(x, heightAt(x, z), z); t.state = 'wander'; }],
  ['🔴 Mars Tripod', () => tripods[0], (t, x, z) => { t.dead = false; t.health = TRI.health; t.group.rotation.z = 0; t.pos.set(x, heightAt(x, z), z); t.alt = 200; t.state = 'arrive'; }],
  ['🐕 Titan Dog pack', () => crawlers.find(c => c.kind === 'dog' && !c.leader), (c, x, z) => { crawlers.filter(o => o === c || o.leader === c).forEach((o, i) => { o.dead = false; o.hp = o.info.hp; o.group.rotation.z = 0; o.pos.set(x + i * 5, 0, z); o.home.set(x, 0, z); o.state = 'wander'; }); }],
  ['🐈 Titan Cat', () => crawlers.find(c => c.kind === 'cat'), (c, x, z) => { c.dead = false; c.hp = c.info.hp; c.group.rotation.z = 0; c.pos.set(x, 0, z); c.home.set(x, 0, z); c.state = 'wander'; }],
  ['🦂 Titan Scorpion', () => crawlers.find(c => c.kind === 'scorpion'), (c, x, z) => { c.dead = false; c.hp = c.info.hp; c.group.rotation.z = 0; c.pos.set(x, 0, z); c.home.set(x, 0, z); c.state = 'wander'; }],
  ['🧑 Survivor', () => null, () => spawnSurvivor()],
  ['🧑‍🤝‍🧑 5 Survivors', () => null, () => { for (let i = 0; i < 5; i++) spawnSurvivor(); }],
  ['☢️ Clone attacks New Haven!', () => null, () => { if (!story.evacuated) { toast('Escape to New Haven on the Pelican first! (summon the Volcano eruption)', 4); return; } havenState.safe = false; startHavenAttack(); }],
  ['🌀 Fall into Hollow Earth!', () => null, () => { if (!story.evacuated) { toast('Escape to New Haven on the Pelican first! (summon the Volcano eruption)', 4); return; } if (!story.fell) { story.fallT = 0.1; jack.pos.set(ISL.x + 20, islandHeight(ISL.x + 20, ISL.z + 20), ISL.z + 20); } }],
  ['🌋 Volcano eruption!', () => null, () => { if (!story.evacuated) startEruption(); }],
  ['☢️ Plasmazilla', () => pz, (p, x, z) => { pzArrive(3); p.pos.set(x, heightAt(x, z), z); }],
  ['👑 Lavanac', () => lav, (l, x, z) => { l.dead = false; l.health = LAVA.health; l.group.rotation.z = 0; l.group.position.set(x, heightAt(x, z) + 40, z); l.awake = true; }],
];
// Patrick: "you could spawn survivors" -- a new person appears near Jack, waving for help
function spawnSurvivor() {
  const shirts = ['#d94f4f', '#4f8fd9', '#e0b03a', '#7ac74f', '#b05fd0', '#ff8c3a'];
  const { g, arms } = makePerson(shirts[Math.floor(Math.random() * shirts.length)]);
  const a = rand(0, Math.PI * 2), x = jack.pos.x + Math.cos(a) * rand(7, 12), z = jack.pos.z + Math.sin(a) * rand(7, 12);
  g.position.set(x, heightAt(x, z), z); scene.add(g);
  const heart = new THREE.Sprite(heartMat); heart.scale.set(1.2, 1.2, 1); heart.visible = false; g.add(heart);
  survivors.push({ g, arms, heart, pos: g.position, state: 'hiding', line: SURVIVOR_LINES[Math.floor(Math.random() * SURVIVOR_LINES.length)], walkT: 0, home: new THREE.Vector3() });
}
function summonMenu() {
  if (jack.inSpace) { toast('You can only summon creatures on Earth.', 2); return; }
  paused = true; document.exitPointerLock?.();
  const panel = $('lab');
  panel.innerHTML = '<h2>🎨 Creative: Summon a creature</h2>' + SUMMONS.map((sm, i) => `<button data-sum="${i}">${sm[0]}</button>`).join(' ') + '<p class="dim">It appears in front of Jack.</p><button id="closeLab">Close</button>';
  panel.style.display = 'block';
  $('closeLab').addEventListener('click', closePanels);
  panel.querySelectorAll('[data-sum]').forEach(b => b.addEventListener('click', () => {
    const [name, pick, put] = SUMMONS[+b.dataset.sum];
    const x = jack.pos.x - Math.sin(camYaw) * 45, z = jack.pos.z - Math.cos(camYaw) * 45;
    put(pick(), x, z);
    closePanels();
    toast(`🎨 Summoned: <b>${name}</b>!`, 2);
  }));
}

// ---------------------------------------------------------------- SAVE GAME (Patrick: "you can continue even if you go off")
const SAVE_KEY = 'world-explorer-save-v1';
function saveGame() {
  if (!started || creative) return;
  try {
    const data = {
      ore: jack.ore, samples: jack.samples, food: jack.food, rescued: jack.rescued, researched: jack.researched,
      built: [...jack.built], hunger: jack.hunger, health: jack.health,
      pos: jack.inSpace || jack.inSea || launching || pelFlight ? null : [jack.pos.x, jack.pos.z],
      babyEaten: baby.eaten, babyTamed: baby.tamed, soldiers: soldiers.length, armyMode, tamedTitans: titans.filter(t => t.tamed).length, aquarium: [...aquarium.caught],
      survivors: survivors.map(sv => sv.state === 'home' || sv.state === 'island' ? sv.state : 'hiding'),
      facts: FACTS.slice(0, factsKnown).map(f => [f.title, f.text]),
      visited: [...visited], visitedSpace: [...visitedSpace], seenSea: [...seenSea], seenCrawl: [...seenCrawl], seenTripod, seenDeep: [...seenDeep], dayT: dayNight.t, evacuated: story.evacuated, havenSafe: havenState.safe, fell: story.fell, future: story.future, fallout: story.fallout ? story.falloutLeft : 0, wasteland: !!story.wasteland, newTitans: !!story.newTitans, babyKiris: !!story.babyKiris, cooper: cp.stage, titanium: [tis.have, tis.book], k47: [...k47.found], babyUnkhon: bu.stage === 3, p4547g: pg.stage === 3, utra: ut.stage === 3, jackBack: es.stage === 3, waking: wk.stage === 3, newWorld: nw.stage === 3, tripodPrison: tp.stage === 3, phobos: ph.stage === 3, pandora: pa.stage === 3, scattered: sc.stage >= 2 ? sc.stage : 0, jamesMc: jm.stage === 3, blackHole: bh.stage === 4, doomsday: ds.stage === 4, ironTide: it.stage === 4, bigRip: br.stage === 4, nextRip: nr.stage === 4, ring: rg.stage === 4, nymus: nm.stage === 5, shootingStar: ss.stage === 4, infinite: inf.stage === 4, sandworm: sw.stage === 4, xmSanta: xm.santa, xmGift: xm.gift, xmKonnie: !!xm.konnie, xmSantaDay: [new Date().getFullYear(), new Date().getMonth(), xm.santaDay || 0], obby: ob.won, skiBest: sk.best, xmDays: [new Date().getFullYear(), ...xm.days], redReturns: rr.stage === 4 ? [...rr.drained] : 0, martianRescue: [mr.stage >= 2 ? Math.max(2, mr.stage) : 0, mr.own], venture: vs.stage === 3, hiveDone: hive.state === 'done', fireMech: fm.stage, mega: [mm.stage, [...mm.have]], myCity: placed.map(p => [p.type, Math.round(p.x), Math.round(p.z), p.rot]), marsDone: !!story.marsDone, citadel: !!story.citadel, starzilla: !!star.friend, factoriesLeft: story.citadel ? factories.filter(f => !f.dead).length : -1, ape: [ape.friend, ape.powerhouse], techs: [techs.mech, techs.tripod, !!techs.triTool], pelicanAt: pelican.at, pzStory: [pzStory.beaten, pzStory.cloneBeaten], outposts: outposts.filter(o => o.built).map(o => o.name), city: [cityState.hp, cityState.destroyed], pzNext: pz.state === 'away' ? pz.nextT : 60,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) { /* saving isn't allowed here; the game still works */ }
}
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } }
function applySave(d) {
  jack.ore = d.ore || 0; jack.samples = d.samples || 0; jack.food = d.food || 0; jack.researched = d.researched || 0;
  for (const id of d.built || []) build_(id);
  jack.hunger = d.hunger ?? HUNGER.max; jack.health = Math.max(30, Math.min(jack.maxHealth, d.health ?? jack.maxHealth));
  if (d.pos) { jack.pos.set(d.pos[0], 0, d.pos[1]); jack.pos.y = heightAt(d.pos[0], d.pos[1]) + 2; }
  baby.eaten = d.babyEaten || 0;
  if (d.babyTamed) { baby.tamed = true; baby.pos.set(jack.pos.x - 4, 0, jack.pos.z - 4); }
  (d.survivors || []).forEach((st, i) => {
    const sv = survivors[i]; if (!sv) return;
    if (st === 'island') { moveToIsland(sv); return; }
    if (st !== 'home') return;
    sv.state = 'home'; sv.home.set(rand(-CITY_R * 0.6, CITY_R * 0.6), 0, rand(-CITY_R * 0.6, CITY_R * 0.6)); sv.pos.set(sv.home.x, 0, sv.home.z);
  });
  jack.rescued = survivors.filter(sv => sv.state === 'home' || sv.state === 'island').length; growCity();
  for (let i = 0; i < Math.min(d.soldiers || 0, jack.rescued); i++) { jack.ore += ARMY.trainCost; trainSoldier(); }
  if (d.armyMode) armyMode = d.armyMode;
  if (d.dayT != null) dayNight.t = d.dayT;
  if (d.havenSafe) havenState.safe = true;
  if (d.future) goFuture(true);
  if (d.fallout > 0) startFallout(true, d.fallout);
  if (d.wasteland) { makeWasteland(); bunkers.forEach(b => { b.g.visible = true; }); }
  if (d.newTitans) raiseNewTitans(true);
  if (d.babyKiris) hatchBabyKiris(true);
  if (d.myCity) d.myCity.forEach(([type, x, z, rot]) => placePiece(type, x, z, rot));
  if (d.marsDone) destroyMars(true);
  if (d.fireMech) fmLoad(d.fireMech);
  if (d.hiveDone) hive.state = 'done';
  if (d.cooper) cooperLoad(d.cooper);
  if (d.k47) load47(d.k47);
  if (d.babyUnkhon) { bu.stage = 3; bu.waitT = 0; }
  if (d.utra) ut.stage = 3;
  if (d.jackBack) es.stage = 3;
  if (d.waking) wk.stage = 3;
  if (d.newWorld) nw.stage = 3;
  if (d.blackHole) bh.stage = 4;
  if (d.doomsday) ds.stage = 4;
  if (d.ironTide) it.stage = 4;
  if (d.bigRip) br.stage = 4;
  if (d.nextRip) nr.stage = 4;
  if (d.ring) rg.stage = 4;
  if (d.nymus) nm.stage = 5;
  if (d.shootingStar) { ss.stage = 4; ss.spin = 0.6; }
  if (d.sandworm) sw.stage = 4;
  if (d.xmSanta) xm.santa = true; if (d.xmGift) xm.gift = true; if (d.xmKonnie) xm.konnie = true; if (d.xmSantaDay && d.xmSantaDay[0] === new Date().getFullYear() && d.xmSantaDay[1] === new Date().getMonth()) xm.santaDay = d.xmSantaDay[2]; if (d.skiBest) sk.best = d.skiBest; if (d.obby) { ob.won = true; ob.frigate = makeFrigate(); ob.frigate.position.set(60, SPACE_Y + 70, -80); ob.frigate.rotation.y = 0.8; } if (d.xmDays && d.xmDays[0] === new Date().getFullYear()) d.xmDays.slice(1).forEach(k => xm.days.add(k));
  if (d.infinite) { inf.stage = 4; jack.group.scale.setScalar(INFC.bigger); }
  if (d.redReturns) { rr.stage = 4; d.redReturns.forEach(id => rr.drained.add(id)); }
  if (d.tripodPrison) tp.stage = 3;
  if (d.phobos) { ph.stage = 3; phDestroyBody(); }
  if (d.pandora) pa.stage = 3;
  if (d.scattered) sc.stage = d.scattered;
  if (d.jamesMc) jm.stage = 4; // done (young Cooper's pod is not rebuilt after loading)
  if (d.martianRescue && d.martianRescue[0] >= 2) { mr.stage = d.martianRescue[0]; mr.own = !!d.martianRescue[1]; }
  if (d.p4547g) { pg.stage = 3; pg.rock.position.x = pg.bx + 2.5; }
  if (d.titanium) { if (d.titanium[0]) wearTitanium(); if (d.titanium[1]) { tis.book = true; tis.bookOnly.visible = false; } }
  if (d.venture) vs.stage = 3;
  if (d.mega) megaLoad(d.mega);
  if (d.citadel) startCitadel(true, d.factoriesLeft);
  if (d.starzilla) { story.starzilla = true; star.friend = true; star.g.visible = true; star.pos.set(jack.pos.x - 40, 0, jack.pos.z - 40); }
  if (d.ape) { ape.friend = d.ape[0]; if (d.ape[1]) attachPowerhouse(true); }
  if (d.techs) { if (d.techs[0]) grabTech(techItems[0], true); if (d.techs[1]) grabTech(techItems[1], true); if (d.techs[2]) techs.triTool = true; }
  if (d.evacuated) { story.evacuated = true; story.eruptT = -1; parkPelican(d.pelicanAt || 'island'); buildIslandCity(); if (d.fell) dropHaven(); }
  if (d.pzStory) { pzStory.beaten = d.pzStory[0]; pzStory.cloneBeaten = d.pzStory[1]; if (pzStory.beaten && !pzStory.cloneBeaten) setupFrozenClone(); else if (pzStory.cloneBeaten) pzGoAway(1e9); }
  (d.outposts || []).forEach(n => { const o = outposts.find(o => o.name === n); if (o) buildOutpost(o, true); });
  if (d.city) { cityState.hp = d.city[0]; cityState.destroyed = d.city[1]; growCity(); }
  if (d.pzNext != null) pz.nextT = d.pzNext;
  (d.aquarium || []).forEach(addToAquarium);
  titans.slice(0, d.tamedTitans || 0).forEach((t, i) => { t.tamed = true; t.state = 'tamed'; t.beam.visible = false; t.pos.set(CITY_R + 25 + i * 25, 0, CITY_R + 25); });
  if (d.facts && d.facts.length) { FACTS.length = 0; for (const [title, text] of d.facts) FACTS.push({ title, text }); factsKnown = FACTS.length; }
  (d.visited || []).forEach(v => visited.add(v)); (d.visitedSpace || []).forEach(v => visitedSpace.add(v));
  (d.seenSea || []).forEach(v => seenSea.add(v)); (d.seenCrawl || []).forEach(v => seenCrawl.add(v)); seenTripod = !!d.seenTripod; (d.seenDeep || []).forEach(v => seenDeep.add(v));
}
// build something without paying for it (used when loading a save)
function build_(id) {
  if (jack.built.has(id)) return;
  const ore = jack.ore; jack.ore = 9999; build(id); jack.ore = ore;
}
setInterval(saveGame, 5000);
addEventListener('pagehide', saveGame);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
{
  const save = loadSave();
  if (save) {
    $('start').textContent = 'CONTINUE';
    const nb = document.createElement('button'); nb.textContent = 'NEW GAME'; nb.id = 'newGame';
    nb.style.cssText = 'font-size:18px;opacity:.85';
    $('start').after(nb);
    nb.addEventListener('click', () => {
      if (nb.dataset.sure !== '1') { nb.dataset.sure = '1'; nb.textContent = 'Tap again to ERASE your save'; return; }
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
      location.reload();
    });
  }
}

$('creative').addEventListener('click', () => {
  $('title').style.display = 'none';
  $('hud').style.display = 'block';
  started = true; $('buildBtn').style.display = 'flex';
  startCreative();
  if (!isTouch) tryLock();
  toast('🎨 CREATIVE MODE! You can\'t get hurt, everything is unlocked, and you can summon creatures (B or 🎨 button).', 6);
});
if (isTouch) $('buildBtn').addEventListener('touchstart', e => { e.preventDefault(); toggleBuild(); });
else $('buildBtn').addEventListener('click', () => toggleBuild());
if (isTouch) $('summonBtn').addEventListener('touchstart', e => { e.preventDefault(); if (creative) summonMenu(); });
else $('summonBtn').addEventListener('click', () => { if (creative) summonMenu(); });

$('start').addEventListener('click', () => {
  const save = loadSave();
  if (save) { applySave(save); }
  $('title').style.display = 'none';
  $('hud').style.display = 'block';
  started = true; $('buildBtn').style.display = 'flex';
  if (!isTouch) tryLock();
  if (save) setTimeout(() => toast('💾 Welcome back, Jack! Your game was saved.', 4), 50);
  else toast('Welcome to the plains, Jack! ⛏️ Mine ore. 🦷 Grab titan scales. 🔬 Research at camp.', 6);
});
