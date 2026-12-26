import * as THREE from 'three';
import { NUMBERS as N } from './numbers.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { hideGlow } from './surface.js';
import * as snd from './sound.js';
import { makeStrikerTitan } from './striker.js';
import * as cockpit from './cockpit.js';
import { makeSerratus } from './serratus.js';
import { makeValley } from './dam.js';
import { makeFall } from './fall.js';
import { makeBreach, LEN, HOLE } from './breach.js';
import { makeCryo } from './cryo.js';
import { makeTanks } from './tanks.js';
import { makeLastMission } from './lastmission.js';
import { makeInfected } from './infected.js';
import { makeRuins } from './ruins.js';
import { makeAmbush, LENGTH } from './ambush.js';
import { makeRaid } from './raid.js';
import { makeCrimsonMantis } from './crimson.js';
import { makeVanguardTitan } from './vanguard.js';
import { makeBravoThunder } from './bravo.js';
import { makeTrenched, makeCity, makeHeli, makeMissile, halo } from './models.js';

const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, ease = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, 0.5, 1500);
scene.fog = new THREE.Fog(0x33444f, 130, 460);
const comp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })), bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.55, 0.95);
comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());
let quality = 2; // the most pixels an iPad screen has; it drops by itself if the game gets slow
let split = false; // two players: player 1 gets the top half of the screen, player 2 the bottom half
function size() { const w = innerWidth, h = innerHeight / (split ? 2 : 1); const q = Math.min(devicePixelRatio, quality); renderer.setPixelRatio(q); renderer.setSize(innerWidth, innerHeight, false); comp.setPixelRatio(q); comp.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 74 : 55; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();

const hemi = new THREE.HemisphereLight(0xa9c4d6, 0x1b2a2e, 0.7), moon = new THREE.DirectionalLight(0xd3e6f5, 2.6), rim = new THREE.DirectionalLight(0xff8a3c, 2.6), blast = new THREE.PointLight(0xff9a40, 0, 90, 1.4);
moon.position.set(-60, 90, 70); rim.position.set(70, 25, -90); scene.add(hemi, moon, rim, blast);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.12; Object.assign(moon.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 10, far: 260 }); scene.add(moon.target);
{ // stormy sky for the metal and wet hide to reflect
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=mix(vec3(.02,.05,.055),mix(vec3(.5,.62,.7),vec3(.12,.17,.21),smoothstep(0.,.6,v.y)),smoothstep(-.05,.05,v.y));c+=vec3(2.2,1.,.35)*exp(-abs(v.y)*9.)*pow(max(0.,dot(normalize(v.xz),vec2(.6,-.8))),4.);c+=vec3(.7,.8,.95)*pow(max(0.,dot(v,normalize(vec3(-.5,.7,.5)))),8.)*1.6;gl_FragColor=vec4(c,1.);}' })));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; scene.environmentIntensity = 0.75;
}

// ---- sky and sea ----
const U = { t: { value: 0 }, flash: { value: 0 }, dawn: { value: 0 }, m: { value: V() }, k: { value: V() }, breach: { value: V(0, 0, -70) }, open: { value: 0 }, fogC: { value: scene.fog.color }, ring: { value: V() }, ringOn: { value: 0 }, lane: { value: new THREE.Vector4(0, 0, 0, 0) }, laneOn: { value: 0 } };
const tail = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const noiseG = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.1+7.;a*=.5;}return s;}';
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({
  uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: noiseG + `varying vec3 d;uniform float t,flash,dawn;uniform vec3 fogC;void main(){vec3 v=normalize(d);float y=max(v.y,.02);vec2 p=v.xz/(y+.25)*1.6;float c=fb(p+vec2(t*.02,t*.008)+fb(p*1.7)*.7);
  vec3 col=mix(vec3(.018,.032,.045),vec3(.13,.18,.22),smoothstep(.25,.85,c));float side=max(0.,dot(normalize(v.xz+1e-4),normalize(vec2(.6,-.8))));float warm=exp(-y*7.)*pow(side,3.);
  col+=vec3(1.,.48,.16)*warm*mix(.35,1.5,dawn);col=mix(col,col*vec3(1.7,1.15,.95)+vec3(.16,.07,.05),dawn);col+=vec3(.55,.65,.9)*flash*(.25+c*.9);col=mix(fogC,col,smoothstep(-.01,.16,v.y));gl_FragColor=vec4(col,1.);${tail}}` }));
scene.add(sky);
const waveG = 'float wave(vec2 p){return sin(p.x*.075+t*1.1)*.75+sin(p.y*.11-t*1.3+p.x*.04)*.6+sin(p.x*.21+p.y*.17+t*2.)*.3+sin(p.y*.33-p.x*.13+t*2.5)*.16;}';
const sea = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100, 150, 150).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  uniforms: U, vertexShader: 'uniform float t;varying vec3 w;' + waveG + 'void main(){w=(modelMatrix*vec4(position,1.)).xyz;w.y+=wave(w.xz);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader: noiseG + `uniform float t,flash,dawn,open,laneOn,ringOn;uniform vec3 m,k,breach,fogC,ring;uniform vec4 lane;varying vec3 w;${waveG}
  void main(){vec2 p=w.xz;float dist=length(cameraPosition-w);float dt=exp(-dist*.012);vec2 q=p*.35+vec2(t*.5,-t*.3);float e=.6;
  float r0=n(q)+.5*n(q*2.7+t*.3),rx=n(q+vec2(.25,0))+.5*n((q+vec2(.25,0))*2.7+t*.3),ry=n(q+vec2(0,.25))+.5*n((q+vec2(0,.25))*2.7+t*.3);
  vec3 N=normalize(vec3((wave(p-vec2(e,0))-wave(p+vec2(e,0)))/(2.*e)+(r0-rx)*1.1*dt,1.,(wave(p-vec2(0,e))-wave(p+vec2(0,e)))/(2.*e)+(r0-ry)*1.1*dt));
  vec3 vd=normalize(cameraPosition-w);float fr=pow(1.-max(dot(N,vd),0.),4.);vec3 col=mix(vec3(.006,.026,.03),vec3(.015,.075,.072),clamp(w.y*.35+.45,0.,1.));
  col=mix(col,vec3(.15,.21,.24)+vec3(.5,.24,.1)*dawn,fr*.8);vec3 L=normalize(vec3(.6,.18,-.8));col+=vec3(1.,.55,.25)*pow(max(dot(reflect(-L,N),vd),0.),60.)*mix(.5,1.8,dawn);col+=vec3(.6,.75,1.)*flash*(.08+fr*.6);
  float foam=smoothstep(1.02,1.7,w.y+r0*.5-.1)*.6;float fn=fb(p*.55+t*.4);for(int i=0;i<2;i++){float d=length(p-(i==0?m.xz:k.xz));float R=i==0?5.:8.;foam+=smoothstep(R+7.,R-1.,d)*smoothstep(.36,.62,fn+.1*sin(d*1.4-t*5.));}
  col=mix(col,vec3(.5,.58,.6)*(.6+flash),clamp(foam,0.,1.)*.8);
  float bd=length(p-breach.xz);float cr=smoothstep(.13,.0,abs(fb(p*.07+3.)-.47))*smoothstep(46.,8.,bd)+smoothstep(24.,0.,bd)*.55;col+=mix(vec3(.05,.45,1.),vec3(.4,.2,1.),n(p*.12+t*.4))*cr*open*(1.6+.3*sin(t*5.));
  vec2 lp=p-lane.xy;float al=dot(lp,lane.zw),ac=abs(dot(lp,vec2(-lane.w,lane.z)));col+=vec3(1.,.62,.05)*laneOn*step(0.,al)*step(al,78.)*(smoothstep(11.,9.,ac)*.18+smoothstep(1.2,.2,abs(ac-10.))*.9);float rd=length(p-ring.xy);col+=vec3(1.,.42,.05)*ringOn*(smoothstep(ring.z,ring.z-1.,rd)*.2+smoothstep(1.3,.2,abs(rd-ring.z))*1.1);
  col=mix(col,fogC,smoothstep(110.,430.,dist));gl_FragColor=vec4(col,1.);${tail}}` }));
sea.frustumCulled = false; scene.add(sea);
const city = makeCity(); scene.add(city);

// lightning bolts
const boltG = new THREE.BufferGeometry(), boltM = new THREE.MeshBasicMaterial({ color: 0xe6f1ff, transparent: true, fog: false, side: THREE.DoubleSide }); const bolt = new THREE.Mesh(boltG, boltM); bolt.frustumCulled = false; scene.add(bolt);
let nextBolt = 2, thunderIn = -1;
function strike() {
  const a = Math.random() * 6.3, R = 330, pts = []; const cx = Math.sin(a) * R, cz = Math.cos(a) * R, sx = Math.cos(a), sz = -Math.sin(a);
  const seg = (x, y, x2, y2, w) => { const f = (u, v) => pts.push(cx + sx * u, v, cz + sz * u); f(x - w, y); f(x + w, y); f(x2 - w, y2); f(x + w, y); f(x2 + w, y2); f(x2 - w, y2); };
  let x = 0, y = 190; while (y > 5) { const nx = x + (Math.random() - 0.5) * 22, ny = y - 9 - Math.random() * 9; seg(x, y, nx, ny, 0.9); if (Math.random() < 0.3) { let bx = nx, by = ny; const s = Math.random() < 0.5 ? -1 : 1; for (let i = 0; i < 4; i++) { const ex = bx + s * Math.random() * 14, ey = by - Math.random() * 11; seg(bx, by, ex, ey, 0.35); bx = ex; by = ey; } } x = nx; y = ny; }
  boltG.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); boltM.opacity = 1; U.flash.value = 1; thunderIn = 0.9;
}
// rain
const RN = 1300, rainP = new Float32Array(RN * 6), rainS = new Float32Array(RN * 3); for (let i = 0; i < RN * 3; i++) rainS[i] = Math.random();
const rainG = new THREE.BufferGeometry(); rainG.setAttribute('position', new THREE.BufferAttribute(rainP, 3)); const rainM = new THREE.LineBasicMaterial({ color: 0xaac4d4, transparent: true, opacity: 0.3, fog: false }); const rain = new THREE.LineSegments(rainG, rainM); rain.frustumCulled = false; scene.add(rain);

// particles: one glowing set, one smoke/spray set
function particles(n, add) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 4), sz = new Float32Array(n), d = Array.from({ length: n }, () => ({ life: 0 })); let i = 0;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('col', new THREE.BufferAttribute(col, 4)); g.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { H: { value: 1 } }, vertexShader: 'attribute vec4 col;attribute float sz;uniform float H;varying vec4 c;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);c.a*=smoothstep(2.,11.,-p.z);gl_PointSize=min(sz*H/-p.z,420.);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.1,r));}' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = add ? 3 : 2; scene.add(pts);
  return {
    emit(p, v, life, size, grow, color, alpha, grav = 0) { const q = d[i = (i + 1) % n]; Object.assign(q, { x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, life, max: life, size, grow, c: color, alpha, grav }); },
    tick(dt) { d.forEach((q, j) => { if (q.life <= 0) { sz[j] = 0; col[j * 4 + 3] = 0; return; } q.life -= dt; q.vy -= q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.size += q.grow * dt; const k = Math.max(q.life / q.max, 0); pos.set([q.x, q.y, q.z], j * 3); col.set([...q.c, q.alpha * k], j * 4); sz[j] = q.y < -1 && q.grav ? 0 : q.size; });
      for (const a of ['position', 'col', 'sz']) g.attributes[a].needsUpdate = true; m.uniforms.H.value = renderer.domElement.height / (split ? 2 : 1) / (2 * Math.tan(cam.fov * Math.PI / 360)); },
    clear() { d.forEach(q => q.life = 0); } };
}
const fire = particles(700, true), smoke = particles(800, false), R = s => (Math.random() - 0.5) * 2 * s;
const FOAM = [0.72, 0.8, 0.82], SMOKE = [0.16, 0.17, 0.18], HOT = [1, 0.5, 0.12];
const dust = (p, n, pow) => { for (let i = 0; i < n; i++) smoke.emit(V(p.x + R(4), FEET + 0.6, p.z + R(4)), V(R(pow * 0.7), pow * 0.25 * Math.random(), R(pow * 0.7)), 0.9 + Math.random() * 0.7, 2, 4, [0.3, 0.29, 0.27], 0.35); };
const splash = (p, n, pow) => { if (mission === 2) return dust(p, Math.ceil(n / 2), pow); for (let i = 0; i < n; i++) smoke.emit(V(p.x + R(3), 0.5, p.z + R(3)), V(R(pow * 0.5), pow * (0.5 + Math.random()), R(pow * 0.5)), 0.7 + Math.random() * 0.7, 1.4, 2.5, FOAM, 0.55, 26); };
const explode = (p, k = 1) => { for (let i = 0; i < 14 * k; i++) { fire.emit(p, V(R(13), R(13), R(13)), 0.35 + Math.random() * 0.3, 3 * k, 6, HOT, 0.9); fire.emit(p, V(R(30), R(30) + 8, R(30)), 0.8, 0.6, 0, [1, 0.8, 0.4], 1, 30); } for (let i = 0; i < 5 * k; i++) smoke.emit(p, V(R(4), 3 + R(3), R(4)), 1.5, 3, 5, SMOKE, 0.5); blast.position.copy(p); blast.intensity = 900 * k; };

// ---- fighters ----
const M = makeStrikerTitan(), shade = o => { o.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); scene.add(o); }; shade(M.root);
// ---- missions ---- each one has its kaiju and its place. Things are built the first time they are needed.
const NONE = { b: 0, h: 0, j: 0, a: 0, z: 0, f: 0, leg: 0 }, foes = [{ name: 'Trenched', make: makeTrenched, size: 1.12, hp: N.trenchedHealth, speed: N.trenchedSpeed, bar: '#e8d438' }, { name: 'Serratus', make: makeSerratus, size: 1.06, hp: N.serratusHealth, speed: N.serratusSpeed, bar: '#2fd9ee' }, { name: 'Infected Mech', make: makeInfected, size: 1, hp: N.infectedHealth, speed: N.infectedSpeed, bar: '#b45cff', immortal: true }];
// on dry ground the warning lane is drawn on the road instead of the sea
const marks = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'uniform vec4 lane;uniform float laneOn;varying vec3 w;void main(){vec2 lp=w.xz-lane.xy;float al=dot(lp,lane.zw),ac=abs(dot(lp,vec2(-lane.w,lane.z)));gl_FragColor=vec4(vec3(1.,.5,.05)*laneOn*step(0.,al)*step(al,90.)*(smoothstep(9.,7.,ac)*.22+smoothstep(1.,.2,abs(ac-8.))*.9),1.);}' })); marks.position.y = -4.4;
let mission = 0, foe, K, valley = null, ruins = null, ambush = null;
function setMission(i) {
  M.armL.sh.visible = M.armR.sh.visible = true; rim.intensity = 2.6; mission = i; if (K) K.root.visible = false; foe = foes[i]; if (!foe.J) { foe.J = foe.make(); foe.J.root.scale.setScalar(foe.size); foe.J.off ||= NONE; shade(foe.J.root); } K = foe.J; K.root.visible = true; if (tr) tr.p = K.root.position;
  if (i === 1 && !valley) { valley = makeValley(p => { splash(p, 26, 22); snd.boom(); }); scene.add(valley.g); }
  if (i === 2 && !ruins) { ruins = makeRuins(FEET); ruins.g.add(marks); scene.add(ruins.g); ambush = makeAmbush({ scene, floor: FEET, shade, fire, smoke, snd, explode, dust, walkLegs, say, bump: k => shake = Math.max(shake, k) }); } if (ruins) { ruins.g.visible = i === 2; ambush.off(); ambush.show(i === 2); } sea.visible = i !== 2; cockpit.mend(); $('dark').style.opacity = 0;
  city.visible = i === 0; if (valley) { valley.g.visible = i === 1; valley.reset(); } $('foeName').textContent = foe.name; document.querySelector('#hpK .fill').style.background = foe.bar; blastAt = -1;
}
// ---- kills ---- the ending stays locked until every kaiju has been killed (the infected mech is immortal, so it does not count); the list is saved on this device
const SAVE = 'ironHorizonKills', PLACE = ['Trenched in the harbor', 'Serratus breaks the dam', 'The infected mech']; let killed = foes.map(() => false), newEnding = false;
try { const s = JSON.parse(localStorage.getItem(SAVE)); if (Array.isArray(s)) killed = foes.map((f, i) => s.includes(f.name)); } catch { /* no saving here: kills last until the page closes */ }
const kaiju = foes.filter(f => !f.immortal).length, count = () => killed.filter(Boolean).length, allKilled = () => count() === kaiju;
function showKills(tapped) { killed.forEach((k, i) => $('k' + i).textContent = k ? foes[i].name + ': killed' : PLACE[i]); $('fall').classList.toggle('locked', !allKilled()); $('kE').textContent = allKilled() ? 'The Fall' : tapped ? 'Still to kill: ' + foes.filter((f, i) => !killed[i] && !f.immortal).map(f => f.name).join(', ') : `Locked: ${count()} of ${kaiju} killed`; }
function addKill() { const had = allKilled(); killed[mission] = true; newEnding = !had && allKilled(); try { localStorage.setItem(SAVE, JSON.stringify(foes.filter((f, i) => killed[i]).map(f => f.name))); } catch { /* see above */ } showKills(); }
const nextUp = () => allKilled() && mission === foes.length - 1 ? -1 : mission + 1 < foes.length ? mission + 1 : killed.indexOf(false); // -1 = the ending
showKills();
let tr = null, blastAt = -1; setMission(0);
const FEET = -4.6, mech = { p: M.root.position, yaw: Math.PI, hp: 0, vel: V(), walk: 0, cool: 0, fireT: 9, kick: V(), hitT: 9 }; tr = { p: K.root.position, yaw: 0, hp: 0, st: 'rise', t: 0, walk: 0, spd: 0, pose: { b: 0, h: 0, j: 0, a: 0 }, dir: V(), flinch: 0 };
const helis = [0, 1, 2].map(() => { const h = makeHeli(); scene.add(h); return h; }), shots = [];
let state = 'title', T = 0, stT = 0, shake = 0, camP = V(0, 14, 60), camL = V(), msgT = 0, alarmed = false, angry = false;

function say(s, sec = 3) { $('msg').textContent = s; $('msg').classList.add('on'); msgT = sec; }
// ---- cockpit ---- inside = the player picked the inside view; within = we are looking out of it right now
let inside = false, within = false, fired = false; const eye = V(), arms = [M.armL.el, M.armR.el], bodyParts = []; M.root.traverse(o => { if (o.isMesh || o.isSprite) { let q = o; while (q && !arms.includes(q)) q = q.parent; if (!q) bodyParts.push(o); } });
function viewButton() { $('bView').firstChild.textContent = inside ? 'OUTSIDE' : 'COCKPIT'; $('bView').lastChild.textContent = inside ? 'See the whole mech' : 'See from inside'; } viewButton();
function swapView() { inside = !inside; viewButton(); }
function bars() { document.querySelector('#hpM .fill').style.width = Math.max(0, mech.hp / N.mechHealth * 100) + '%'; document.querySelector('#hpK .fill').style.width = Math.max(0, tr.hp / foe.hp * 100) + '%'; if (duo) document.querySelector('#hp2 .fill').style.width = two.hp / N.mechHealth * 100 + '%'; }
const go = s => { state = s; stT = 0; }, mode = (s) => { tr.st = s; tr.t = 0; };
function begin(i = mission, scene1 = true, kind = '') {
  leaveFall(); leaveBreach(); leaveFour(); leaveDuo(); if (kind) startDuo(kind); $('bSkip').classList.add('hide');
  setMission(i);
  snd.unlock(); snd.rainStarts(); $('title').classList.add('hide'); $('artT').classList.add('hide'); $('end').classList.add('hide'); $('hud').classList.remove('hide'); $('bHorn').classList.remove('ready');
  mech.p.set(0, FEET, 30); mech.yaw = Math.PI; mech.hp = N.mechHealth; mech.cool = 0; mech.fireT = mech.hitT = 9; mech.kick.set(0, 0, 0); M.root.rotation.set(0, mech.yaw, 0); M.hurt1.visible = M.hurt2.visible = false;
  tr.p.set(0, -48, -70); tr.yaw = 0; tr.hp = foe.hp; tr.spin = 0; tr.moves = 0; U.ringOn.value = 0; if (mission) tr.p.set(0, -30, -185); K.root.rotation.set(0, 0, 0); mode(mission ? 'burst' : 'rise'); while (shots.length) scene.remove(shots.pop().o);
  if (mission === 2) { mech.p.set(0, FEET, 72); tr.p.set(0, FEET, -128); mode('wait'); ambush.reset(); }
  if (pvp) { mech.p.set(-34, FEET, 0); two.p.set(34, FEET, 0); mech.yaw = Math.PI / 2; two.yaw = -Math.PI / 2; mode('wait'); }
  U.dawn.value = 0; U.open.value = 0; U.laneOn.value = 0; alarmed = angry = newEnding = false; $('hurt').style.opacity = 0; fire.clear(); smoke.clear(); bars(); if (mission === 2) { go('patrol'); say('You are on patrol. Walk with WASD or the pad.', 4); return; } if (pvp) { go('fight'); camP.set(-68, 21, 15); two.camP.set(68, 21, -15); camL.set(0, 10, 0); two.camL.set(0, 10, 0); say(`Beat the other mech, or be first to finish ${N.questsToWin} quests.`, 4); return; } if (!mission && scene1) return openBreach(); go('intro'); if (!mission) skipTo(); say(mission ? 'The dam holds back a whole lake.' : 'The breach is opening.', mission ? 2.3 : 3);
}
// ---- the breach ---- the scene before mission 1: Trenched climbs out of the crack in the sea floor and swims up
let breach = null; const above = () => [sea, city, sky, rain, bolt, M.root, ...helis];
const skipTo = () => { stT = tr.t = 2.7; U.open.value = 1; say('', 0); $('msg').classList.remove('on'); };
function openBreach() {
  if (!breach) { breach = makeBreach({ fire, smoke, snd, bump: k => shake = Math.max(shake, k) }); scene.add(breach.g); } breach.start(); breach.g.visible = true; for (const o of above()) o.visible = false;
  snd.rainStops(); moon.color.set(0x8fe6f5); rim.color.set(0x7d5cff); rim.position.set(-30, -40, 60); blast.color.set(0x49c8ff); mode('crawl'); go('breach'); $('bSkip').classList.remove('hide'); say('', 0); $('msg').classList.remove('on');
}
function leaveBreach() { if (!breach || !breach.g.visible) return; breach.g.visible = false; for (const o of above()) o.visible = true; moon.color.set(0xd3e6f5); rim.color.set(0xff8a3c); rim.position.set(70, 25, -90); blast.color.set(0xff9a40); blast.intensity = 0; $('bSkip').classList.add('hide'); fire.clear(); smoke.clear(); snd.rainStarts(); }
function tickBreach(dt) {
  if (stT > LEN) { leaveBreach(); K.root.rotation.set(0, 0, 0); tr.p.set(0, -48, -70); mode('rise'); go('intro'); skipTo(); U.flash.value = 1; return; }
  breach.tick(stT, dt, T, K); nextBolt = 3; scene.fog.color.setRGB(0.004, 0.028, 0.045); hemi.intensity = 0.35; moon.intensity = 1.1; rim.intensity = 1.3 * breach.U.power.value; blast.position.set(HOLE.x - 9, -7, HOLE.z + 15); blast.intensity = 330 * breach.U.power.value; rain.visible = bolt.visible = false; U.flash.value = 0;
  if (stT - dt < 7.1 && stT >= 7.1) say(foe.name, 1.8);
}
// ---- the ending of Part 1 ---- Jupiter's eye, the portal hand, and kaiju falling out of the sky
let fall = null; const F1 = V(30, 0, -44), F2 = V(-6, 0, -92);
function ending() {
  leaveFour(); leaveDuo();
  for (const f of [1, 0]) setMission(f); if (!fall) { fall = makeFall({ fire, smoke, splash, boom(p, k) { p.y = 0.5; explode(p, k); splash(p, Math.round(12 * k), 12 + 5 * k); snd.boom(); shake = Math.max(shake, 0.12 * k * k); } }); scene.add(fall.g); }
  snd.unlock(); snd.rainStops(); for (const id of ['title', 'artT', 'end', 'hud']) $(id).classList.add('hide'); $('bSkip').classList.remove('hide'); while (shots.length) scene.remove(shots.pop().o); fire.clear(); smoke.clear();
  mech.p.set(-13, FEET, 0); mech.yaw = 2.5; mech.hp = N.mechHealth; mech.fireT = mech.hitT = 9; mech.vel.set(0, 0, 0); mech.kick.set(0, 0, 0); M.root.rotation.set(0, mech.yaw, 0); M.hurt1.visible = M.hurt2.visible = false; $('hurt').style.opacity = 0;
  tr.p.set(F1.x, -40, F1.z); tr.yaw = -0.5; tr.hp = foe.hp; tr.spin = 0; angry = false; K.root.rotation.set(0, 0, 0); mode('fall'); const S = foes[1].J; S.root.position.set(F2.x, -40, F2.z); S.root.rotation.set(0, 0.1, 0); S.root.visible = true;
  U.open.value = U.laneOn.value = U.ringOn.value = 0; fall.start(cam.aspect); fall.g.visible = true; rim.color.set(0xb46cff); rim.intensity = 1.3; moon.intensity = 1.9; city.visible = false; go('fall');
}
function leaveFall() { if (!fall) return; fall.g.visible = false; foes[1].J.root.visible = false; rim.color.set(0xff8a3c); rim.intensity = moon.intensity = 2.6; $('warn').classList.remove('on'); $('bSkip').classList.add('hide'); M.head.rotation.set(0, 0, 0); helis.forEach(h => h.visible = true); }
const at = (s, dt) => stT >= s && stT - dt < s;
// ---- mission 4 ---- after The Fall: a laser hits Striker Titan, you eject, sleep for 200 years and wake up in an overgrown city
let deadAt = 0, four = false, cryo = null, drag = null; const escape = new THREE.Group(), ray = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })), rayIn = new THREE.Mesh(ray.geometry, new THREE.MeshBasicMaterial({ color: 0xfff0e0, fog: false }));
{ const c = new THREE.Mesh(new THREE.CapsuleGeometry(1.3, 2.2, 6, 16), new THREE.MeshStandardMaterial({ color: 0xc9d2d6, metalness: 0.5, roughness: 0.35 })), w = new THREE.Mesh(new THREE.SphereGeometry(1.02, 16, 12), new THREE.MeshStandardMaterial({ color: 0x0b2530, emissive: 0x2fb8e8, emissiveIntensity: 1.2, roughness: 0.1 })); w.position.set(0, 0.9, 0.62); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.5, 18), new THREE.MeshStandardMaterial({ color: 0xff8a2b, roughness: 0.5 })); b.position.y = -0.7; escape.add(c, w, b); shade(escape); escape.visible = ray.visible = rayIn.visible = false; scene.add(ray, rayIn); }
function beginFour() {
  leaveFall(); leaveBreach(); ending(); four = true; $('bSkip').classList.add('hide'); $('hud').classList.remove('hide'); $('bHorn').classList.remove('ready'); snd.rainStarts(); alarmed = angry = newEnding = false; mech.cool = 0; mech.left = 0; mech.p.set(0, FEET, 30); mech.yaw = Math.PI; tr.p.set(0, FEET - 0.6, -38); tr.yaw = 0; tr.moves = 0; mode('roar'); snd.roar(); foes[1].J.root.visible = false; bars(); go('fight'); say('The kaiju that fell from the sky are attacking. Fight Trenched.', 4);
}
function leaveFour() {
  if (!four) return; four = false; escape.visible = ray.visible = rayIn.visible = false; for (const id of ['bEject', 'years']) $(id).classList.add('hide'); $('frost').style.opacity = $('dark').style.opacity = 0; document.body.classList.remove('foot'); $('foeName').textContent = foe.name;
  if (tanks && tanks.g.visible) { tanks.g.visible = false; document.body.classList.remove('march', 'locked'); $('hpM').firstChild.textContent = 'Striker Titan'; $('bFire').childNodes[2].textContent = 'Shoots 5 missiles'; $('dark').style.opacity = 0; backToHarbor(); }
  if (cryo && cryo.g.visible) { cryo.g.visible = false; backToHarbor(); }
  if (valk && valk.g.visible) { valk.g.visible = false; document.body.classList.remove('march', 'close', 'free'); $('hpM').firstChild.textContent = 'Striker Titan'; $('bFire').childNodes[1].textContent = 'FIRE'; $('bFire').childNodes[2].textContent = 'Shoots 5 missiles'; $('bHide').classList.remove('on'); $('dark').style.opacity = 0; backToHarbor(); }
}
function backToHarbor() { for (const o of above()) o.visible = true; K.root.visible = true; moon.color.set(0xd3e6f5); rim.color.set(0xff8a3c); blast.color.set(0xff9a40); blast.intensity = 0; hemi.color.set(0xa9c4d6); hemi.groundColor.set(0x1b2a2e); scene.fog.near = 130; scene.fog.far = 460; cam.rotation.order = 'XYZ'; fire.clear(); smoke.clear(); }
function startLaser() { go('laser'); mode('roar'); U.laneOn.value = U.ringOn.value = 0; snd.alarm(); say('Warning. A laser is aimed at you.', 1.6); while (shots.length) scene.remove(shots.pop().o); mech.left = 0; }
function eject() { if (state !== 'laser' || stT < 1.8) return; $('bEject').classList.add('hide'); go('eject'); escape.visible = true; escape.position.copy(mech.p).setY(FEET + 24); snd.launch(); snd.boom(); shake = 1.4; $('bSkip').classList.remove('hide'); $('hud').classList.add('hide'); say('', 0); $('msg').classList.remove('on'); }
function tickFour(dt) {
  if (state === 'fight') { if (stT > 34) startLaser(); return; }
  if (state === 'laser') {
    const on = stT > 1.3, end = tmp.copy(mech.p).setY(FEET + 17), top = V(mech.p.x + 70, 300, mech.p.z - 210), r = on ? 2.6 * (1 + 0.2 * Math.sin(T * 50)) * clamp((2.5 - stT) * 3, 0, 1) : 0.16; for (const [m, k] of [[ray, 1], [rayIn, 0.45]]) { m.visible = r > 0.01; m.position.copy(end).add(top).multiplyScalar(0.5); const d = top.clone().sub(end), l = d.length(); m.scale.set(r * k, l, r * k); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.multiplyScalar(1 / l)); } rayIn.visible = on && r > 0.01;
    if (at(1.3, dt)) { snd.laser(); snd.smash(); explode(end.clone(), 2.2); shake = 2; U.flash.value = 1; mech.hp = 12; mech.hitT = 0; M.hurt1.visible = M.hurt2.visible = true; bars(); } if (on && stT < 2.5 && Math.random() < 0.5) { fire.emit(end, V(R(26), R(26), R(26)), 0.7, 0.8, 0, [1, 0.6, 0.3], 1, 20); shake = Math.max(shake, 0.4); }
    if (at(2.6, dt)) { $('bEject').classList.remove('hide'); snd.alarm(); say('Striker Titan is going to explode. Tap EJECT.', 9); } if (stT > 11) eject(); return;
  }
  if (state === 'eject') {
    const t = stT, p = escape.position; p.addScaledVector(V(9, 25 - t * 5.5, 20), dt); escape.rotation.set(0.5 + t * 0.25, 0.4, -0.3 - t * 0.12); if (t < 4.5) { const q = p.clone().add(V(-0.9, -2.2, -1.2)); fire.emit(q, V(-9 + R(3), -22, -14 + R(3)), 0.35, 2.4, -2, HOT, 0.9); if (Math.random() < 0.7) smoke.emit(q, V(R(2), -4, R(2)), 1.8, 1.4, 3, [0.3, 0.31, 0.33], 0.4); }
    for (const [s, k] of [[0.35, 1], [0.8, 1.4], [1.3, 3]]) if (at(s, dt)) { explode(V(mech.p.x + R(4), FEET + 12 + R(5), mech.p.z + R(4)), k); snd.smash(); shake = Math.max(shake, 0.4 * k); } if (at(3, dt)) { snd.hiss(); say('', 0); }
    $('frost').style.opacity = clamp((t - 3) / 1.6, 0, 1); $('dark').style.opacity = clamp((t - 4.8) / 0.7, 0, 1); $('years').classList.toggle('hide', t < 5.5); { const k = clamp((t - 5.7) / 3, 0, 1); $('years').firstChild.textContent = Math.round(200 * k * k * (3 - 2 * k)); } if (t > 10) wakeUp();
  }
}
function wakeUp() {
  leaveFall(); four = true; $('bSkip').classList.add('hide'); escape.visible = ray.visible = rayIn.visible = false; fire.clear(); smoke.clear(); if (!cryo) { cryo = makeCryo({ snd, say, bump: k => shake = Math.max(shake, k) }); scene.add(cryo.g); } for (const o of above()) o.visible = false; K.root.visible = false; $('artB').style.opacity = $('hurt').style.opacity = 0;
  if (within) { within = false; cockpit.show(false); for (const o of bodyParts) o.visible = true; } cryo.g.visible = true; cryo.start(); snd.rainStops(); $('years').classList.add('hide'); $('hud').classList.remove('hide'); document.body.classList.add('foot'); document.body.classList.remove('watch'); cam.rotation.order = 'YXZ'; shake = 0; go('cryo');
}
const mix3 = (c, a, b, e, n) => { const k = n < 0.5 ? n * 2 : n * 2 - 1, [p, q] = n < 0.5 ? [a, b] : [b, e]; c.setRGB(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)); };
// ---- mission 5, the tank battle ----
let tanks = null; const newTanks = () => { tanks ||= makeTanks({ snd, say, bump: bumpBy, fire, smoke, explode }); return tanks; };
function beginFive() {
  leaveFall(); leaveBreach(); leaveFour(); leaveDuo(); fire.clear(); smoke.clear(); four = true; newTanks(); scene.add(tanks.g); for (const o of above()) o.visible = false; K.root.visible = false; $('artB').style.opacity = $('hurt').style.opacity = 0; if (within) { within = false; cockpit.show(false); for (const o of bodyParts) o.visible = true; }
  tanks.g.visible = true; tanks.start(); snd.rainStops(); for (const id of ['title', 'artT', 'end', 'bSkip']) $(id).classList.add('hide'); $('hud').classList.remove('hide'); $('bHorn').classList.remove('ready'); document.body.classList.add('march'); document.body.classList.remove('watch', 'foot'); $('hpM').firstChild.textContent = 'You'; $('bFire').childNodes[2].textContent = 'Railgun'; cam.rotation.order = 'YXZ'; shake = 0; drag = null; go('tanks');
}
function tickTanks(dt) {
  const over = !$('end').classList.contains('hide'), k = over ? 0 : 1, me = tanks.me, S = tanks.S, x = clamp((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + pad.x, -1, 1) * k, y = clamp((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - pad.y, -1, 1) * k, r = tanks.tick(dt, T, { x, y, turn: ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * k });
  shake = Math.max(0, shake - dt * 1.8); cam.position.set(me.p.x + R(shake) * 0.25, me.eye + Math.abs(Math.sin(me.bob)) * 0.1 + R(shake) * 0.25, me.p.z); cam.rotation.set(me.pitch, me.yaw, 0);
  scene.fog.color.setRGB(0.36, 0.4, 0.42); scene.fog.near = 70; scene.fog.far = 520; moon.color.setRGB(1, 0.94, 0.84); moon.intensity = 2.6; hemi.color.setRGB(0.78, 0.86, 0.92); hemi.groundColor.setRGB(0.3, 0.28, 0.25); hemi.intensity = 1.5; rim.intensity = 0; moon.target.position.set(me.p.x - Math.sin(me.yaw) * 26, 0, me.p.z - Math.cos(me.yaw) * 26); moon.position.copy(moon.target.position).add(tmp.set(-60, 90, 45)); blast.color.set(0xff9a40); blast.intensity *= Math.exp(-7 * dt); U.flash.value = 0; $('flash').style.opacity = 0; fire.tick(dt); smoke.tick(dt);
  { const b = $('bHide'), on = !over && me.hp > 0 && ['intro', 'knees', 'kneel', 'core'].includes(S.step); b.classList.toggle('on', on); b.classList.toggle('safe', S.hidden); b.children[0].textContent = me.duck ? 'GET UP' : 'HIDE'; b.children[1].textContent = S.hidden ? 'The wall blocks heat rays' : me.duck ? 'Too open. Go to a wall' : S.tired ? 'Wait for the bar' : S.near ? 'Get down' : 'Go to a wall first'; const h = $('hideBar'); h.classList.toggle('on', on && (!!me.duck || S.hide < 1)); h.classList.toggle('low', S.hide < 0.3 || S.tired); h.querySelector('.fill').style.width = S.hide * 100 + '%'; }
  document.querySelector('#hpM .fill').style.width = Math.max(0, me.hp) + '%'; document.querySelector('#hpK .fill').style.width = tanks.boss01 * 100 + '%'; $('foeName').textContent = S.step === 'knees' || S.step === 'intro' ? 'Commander: knee lights' : 'Commander: core'; $('cool').style.width = me.cool / N.railWait * 100 + '%'; document.body.classList.toggle('locked', !!S.aim && (S.step === 'knees' || S.step === 'core')); document.body.classList.toggle('aiming', !over && ['knees', 'kneel', 'core'].includes(S.step)); $('hurt').style.opacity = me.hp <= 0 ? 1 : Math.max(Math.exp(-me.hurtT * 2) * 0.9, me.hp < 35 ? 0.4 : 0); $('dark').style.opacity = me.hp <= 0 ? clamp((stT - (deadAt ||= stT) - 0.5) / 0.9, 0, 1) : (deadAt = 0, clamp(1 - stT / 0.8, 0, 1));
  if (r === 'done' && !over) if (S.end === 'won') finish('You won', 'The Commander fell when its knees broke. Three legs never wobble, even on bumpy ground. But a Tripod can\'t lose even one leg, because two feet can\'t hold it up.'); else finish('You were hit', 'When a blue ring shows up on the ground, walk out of it. Or go to a wall and tap HIDE.');
}
// ---- the last mission and free play: Valkyrie against the Emperor Pod ----
let valk = null; const newValk = () => { valk ||= makeLastMission({ snd, say, bump: bumpBy, fire, smoke, explode }); return valk; };
function beginLast(free) {
  leaveFall(); leaveBreach(); leaveFour(); leaveDuo(); fire.clear(); smoke.clear(); four = true; newValk(); scene.add(valk.g); for (const o of above()) o.visible = false; K.root.visible = false; $('artB').style.opacity = $('hurt').style.opacity = 0; if (within) { within = false; cockpit.show(false); for (const o of bodyParts) o.visible = true; }
  for (const id of ['title', 'artT', 'end']) $(id).classList.add('hide'); $('bSkip').classList.toggle('hide', !!free); $('hud').classList.remove('hide'); $('bHorn').classList.remove('ready'); document.body.classList.add('march', 'close'); document.body.classList.toggle('free', !!free); document.body.classList.remove('watch', 'foot'); $('hpM').firstChild.textContent = 'Valkyrie'; $('bFire').childNodes[1].textContent = 'CUT'; $('bFire').childNodes[2].textContent = 'Claw'; cam.rotation.order = 'XYZ'; shake = 0; drag = null; snd.unlock(); snd.rainStarts(); valk.g.visible = true; valk.start(free); go('valkyrie');
}
function tickValk(dt) {
  const over = !$('end').classList.contains('hide'), k = over ? 0 : 1, me = valk.me, S = valk.S, C = valk.cam, x = clamp((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + pad.x, -1, 1) * k, y = clamp((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - pad.y, -1, 1) * k, r = valk.tick(dt, T, { x, y, turn: ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * k, tall: cam.aspect < 1 }), w = valk.U.win.value;
  shake = Math.max(0, shake - dt * 1.8); cam.position.copy(C.p).add(tmp.set(R(shake) * 0.5, R(shake) * 0.5, R(shake) * 0.5)); cam.lookAt(C.l); valk.g.children[0].position.copy(cam.position);
  scene.fog.color.setRGB(lerp(0.085, 0.5, w), lerp(0.115, 0.49, w), lerp(0.145, 0.46, w)); scene.fog.near = 100; scene.fog.far = 560; moon.color.setRGB(lerp(0.78, 1, w), lerp(0.88, 0.9, w), lerp(1, 0.75, w)); moon.intensity = 2.5 + w; hemi.color.setRGB(0.66, 0.76, 0.86); hemi.groundColor.setRGB(0.26, 0.2, 0.18); hemi.intensity = 1.15 + valk.U.flash.value * 1.4 + w * 0.5; rim.color.set(0xff5a3a); rim.intensity = 0.8 * (1 - w); const f = S.step === 'fall' || S.step === 'end' ? tmp.set(0, 0, 0) : tmp.set(me.p.x + Math.sin(C.yaw) * 16, 0, me.p.z + Math.cos(C.yaw) * 16); moon.target.position.copy(f); moon.position.copy(f).add(V(-60, 90, 45)); blast.color.set(0xff9a40); blast.intensity *= Math.exp(-7 * dt); U.flash.value = 0; $('flash').style.opacity = 0; rain.visible = w < 0.9; rainM.opacity = 0.3 * (1 - w); moveRain(); fire.tick(dt); smoke.tick(dt);
  const b = $('bHide'); b.classList.toggle('on', !over && S.step === 'fight' && me.hp > 0); b.classList.toggle('safe', !me.jetWait); b.children[0].textContent = 'JETS'; b.children[1].textContent = me.jetWait ? 'Filling up' : 'Fly up and forward'; if (S.step !== 'intro') $('bSkip').classList.add('hide'); document.body.classList.toggle('watch', S.step === 'intro' || S.step === 'fall');
  document.querySelector('#hpM .fill').style.width = me.hp + '%'; document.querySelector('#hpK .fill').style.width = valk.legs01 * 100 + '%'; $('foeName').textContent = (S.free && S.round > 1 ? `Pod ${S.round}: ` : 'Emperor Pod: ') + (S.legs === 1 ? '1 leg' : S.legs + ' legs'); $('cool').style.width = clamp(1 - me.swing / N.clawWait, 0, 1) * 100 + '%'; $('hurt').style.opacity = S.step === 'dead' ? 1 : Math.max(Math.exp(-me.hurtT * 2.4) * 0.85, me.hp < 35 && S.step === 'fight' ? 0.35 : 0); $('dark').style.opacity = S.step === 'dead' ? clamp((stT - (deadAt ||= stT) - 1.2) / 0.8, 0, 1) : (deadAt = 0, clamp(1 - stT / 0.8, 0, 1));
  if (r === 'done' && !over) if (S.end === 'won') finish('You won', 'All four legs are cut off, and the Emperor Pod went down with them. Gravity pulls everything toward the ground. Each time a leg was cut, the other legs had to hold more weight.'); else finish('Valkyrie fell', 'When a red ring shows up on the ground, run out of it. When a wave comes, tap JETS and fly over it.');
}
function duck() { if (state === 'valkyrie') return valk.jets();  if (state === 'tanks') { const m = tanks.me, S = tanks.S; if ((m.duck || !S.tired) && $('bHide').classList.contains('on')) { m.duck = m.duck ? 0 : 1; snd.tap(); } return; }
  if (cryo && !(cryo.S.tired && !cryo.me.duck) && $('bHide').classList.contains('on')) { cryo.me.duck = cryo.me.duck ? 0 : 1; snd.tap(); } }
function tickCryo(dt) {
  const x = clamp((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + pad.x, -1, 1), y = clamp((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - pad.y, -1, 1), over = !$('end').classList.contains('hide'), r = cryo.tick(dt, T, { x: over ? 0 : x, y: over ? 0 : y, look: !!drag }), me = cryo.me, n = cryo.S.night, o = r === 'out' ? 1 : 0;
  $('frost').style.opacity = clamp((2.6 - stT) / 1.6, 0, 1); $('dark').style.opacity = clamp(1 - stT / 0.8, 0, 1); shake = Math.max(0, shake - dt * 1.8); cam.position.set(me.p.x + R(shake) * 0.3, me.p.y + me.eye + Math.abs(Math.sin(me.bob)) * 0.12 + R(shake) * 0.3, me.p.z); cam.rotation.set(me.pitch, me.yaw, 0);
  mix3(scene.fog.color, [0.5, 0.6, 0.57], [0.42, 0.2, 0.13], [0.012, 0.02, 0.035], n); scene.fog.near = lerp(50, 30, n); scene.fog.far = lerp(360, 300, n); mix3(moon.color, [1, 0.93, 0.78], [1, 0.45, 0.18], [0.45, 0.6, 1], n); moon.intensity = lerp(3.2, 1.1, n); mix3(hemi.color, [0.72, 0.84, 0.9], [0.6, 0.42, 0.45], [0.2, 0.28, 0.45], n); hemi.groundColor.setRGB(0.14, 0.16, 0.1); hemi.intensity = ease(hemi.intensity, o ? lerp(1.3, 0.7, n) : 0.75, 3, dt); rim.intensity = 0;
  blast.color.set(o ? 0xffe2b0 : 0x9fdcff); blast.position.set(me.p.x * 0.4, o ? me.p.y + 7 : 8, me.p.z - (o ? 6 : 7)); blast.intensity = o ? n * 14 : 70; moon.target.position.set(me.p.x - Math.sin(me.yaw) * 22, 0, me.p.z - Math.cos(me.yaw) * 22); moon.position.copy(moon.target.position).add(tmp.set(-60, 90, -45)); U.flash.value = 0; $('flash').style.opacity = 0; fire.tick(dt); smoke.tick(dt);
  { const b = $('bHide'), S = cryo.S, on = ['loot', 'dusk', 'run'].includes(S.step) && me.p.z < -36; b.classList.toggle('on', on); if (!on) me.duck = 0; b.classList.toggle('safe', S.hidden); b.children[0].textContent = me.duck ? 'GET UP' : 'HIDE'; b.children[1].textContent = S.hidden ? "They can't see you" : me.duck ? 'Too open. Find a car or tall grass' : S.tired ? 'Wait for the bar' : 'Get down'; const h = $('hideBar'); h.classList.toggle('on', on && (!!me.duck || S.hide < 1)); h.classList.toggle('low', S.hide < 0.3 || S.tired); h.querySelector('.fill').style.width = S.hide * 100 + '%'; }
  document.querySelector('#day .fill').style.width = cryo.S.day * 100 + '%'; $('lootN').textContent = `Loot ${cryo.S.found} of 5`; $('hurt').style.opacity = cryo.S.end === 'dead' ? 1 : cryo.S.seen; if (cryo.S.step === 'dead') $('dark').style.opacity = clamp((stT - (deadAt ||= stT) - 0.5) / 0.9, 0, 1); else deadAt = 0;
  if (r === 'done' && !over) if (cryo.S.end !== 'thrive') finish(cryo.S.end === 'dead' ? 'You died' : 'Not enough', cryo.S.end === 'dead' ? `A blue heat ray hit you. Blue flames are hotter than orange ones. You had ${cryo.S.found} of 5 supplies. Hardcore means one life, so you start over.` : `You got back alive with ${cryo.S.found} of 5 supplies, but the pods need all 5. Start over and loot faster.`); else finish('You thrived', 'You brought back supplies for the 17 pods. Wood frogs can freeze in winter and thaw out alive in spring, because sugar in their bodies protects them. To be continued.');
}
const lookAt = (dx, dy) => { if (state === 'valkyrie') return valk.look(dx * 0.005, dy * 0.004); const me = state === 'tanks' ? tanks.me : cryo.me, k = state === 'tanks' ? 0.8 : 1; me.yaw -= dx * 0.005 * k; me.pitch = clamp(me.pitch - dy * 0.004 * k, -0.9, 1); };
$('c').addEventListener('pointerdown', e => { if (['cryo', 'tanks', 'valkyrie'].includes(state)) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; $('c').setPointerCapture(e.pointerId); } }); $('c').addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id || !['cryo', 'tanks', 'valkyrie'].includes(state)) return; lookAt(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; }); for (const ev of ['pointerup', 'pointercancel']) $('c').addEventListener(ev, () => drag = null);
function tickFall(dt) {
  U.dawn.value = 0.28; helis.forEach(h => h.visible = false); fall.tick(dt, stT, cam); M.head.rotation.x = -0.35 * clamp((stT - 4) / 2, 0, 1);
  if (at(8, dt)) { snd.thunder(); snd.roar(); shake = 0.7; } if (at(11, dt)) { snd.smash(); snd.thunder(); U.flash.value = 1; shake = 1; } if (at(9.6, dt)) { $('warn').classList.add('on'); snd.alarm(); } if (at(14.5, dt)) $('warn').classList.remove('on'); if (at(16.8, dt)) { snd.boom(); shake = 0.8; }
  if (at(19.6, dt)) fall.drop(F1.x, F1.z, 3.4, 3); if (at(21, dt)) fall.drop(F2.x, F2.z, 3.2, 2.6); if (at(23, dt)) U.flash.value = 0.8; if (at(26.3, dt)) { snd.roar(); shake = 0.9; } if (at(27.2, dt)) snd.roar();
  { const S = foes[1].J, q = clamp((stT - 24.6) / 2.6, 0, 1), e = 1 - (1 - q) ** 3, o = clamp((stT - 26.8) * 1.6, 0, 1) * clamp((31 - stT) * 0.8, 0, 1); S.root.position.y = lerp(-40, FEET - 0.6, e); if (q > 0 && q < 1) splash(S.root.position, 3, 18); S.torso.rotation.x = 0.3 - o * 0.35 + Math.sin(T * 1.9) * 0.03; S.head.rotation.x = -0.2; S.jaw.rotation.x = 0.1 + o * 0.6; S.armL.a.rotation.set(-0.4 - o * 0.5, 0, 0.3 + o * 0.25); S.armR.a.rotation.set(-0.4 - o * 0.5, 0, -0.3 - o * 0.25); S.tail.forEach((v, i) => v.rotation.y = Math.sin(T * 1.4 - i * 0.5) * 0.13); }
  if (stT > 30 && $('end').classList.contains('hide')) { $('bSkip').classList.add('hide'); $('warn').classList.remove('on'); finish('The Fall', "To be continued in Part 2. The eye is on Jupiter's Great Red Spot. The real spot is a storm that is wider than Earth."); }
}
function shoot() {
  if (state === 'tanks') return tanks.shoot(); if (state === 'valkyrie') return valk.cut();
  if (state !== 'fight' || mech.cool > 0 || duo && mech.hp <= 0) return; mech.cool = N.fireWait; mech.fireT = 0; mech.left = mech.volley = volley(mech); fired = true; snd.launch();
}
function horn() {
  if (state !== 'won') { if (state === 'fight') say('The warhorn is for the end. Beat ' + foe.name + ' first.', 2.5); return; }
  $('bHorn').classList.remove('ready'); go('horn'); snd.warhorn(); snd.rainStops(); say('', 0);
}
function hurtMech(d, dir) {
  if (state !== 'fight') return; mech.hp -= d; mech.hitT = 0; mech.kick.copy(dir).multiplyScalar(34); shake = 1.4; snd.smash(); explode(V(mech.p.x, 11, mech.p.z).addScaledVector(dir, -4), 1.2); splash(mech.p, 26, 14);
  if (mech.hp <= N.mechHealth * 0.66) M.hurt1.visible = true; if (mech.hp <= N.mechHealth * 0.34) { M.hurt2.visible = true; if (!alarmed) { alarmed = true; snd.alarm(); say('Striker Titan is badly damaged.', 2.5); } }
  if (four && mech.hp <= N.mechHealth * 0.3) { mech.hp = Math.max(mech.hp, 5); bars(); return startLaser(); }
  bars(); if (mech.hp <= 0 && mission === 2) return startRip(); if (duo && mech.hp <= 0) return fell('Striker Titan'); if (mech.hp <= 0) { go('lost'); mode('roar'); snd.roar(); U.laneOn.value = U.ringOn.value = 0; }
}
// ---- mission 3 ---- it grabs Striker Titan and rips the cockpit open. It is immortal, so every fight ends this way.
const OPEN = 3.6; let took = 0;
function startRip() { took = Math.round((1 - Math.max(tr.hp, 0) / foe.hp) * 100); go('rip'); mode('rip'); M.armL.sh.visible = M.armR.sh.visible = false; rim.intensity = 0.7; blast.intensity = 0; fire.clear(); while (shots.length) scene.remove(shots.pop().o); U.laneOn.value = 0; ambush.off(); snd.roar(); say('', 0); $('msg').classList.remove('on'); $('hud').classList.add('hide'); }
function tickRip(dt) {
  const t = stT, hit = s => t >= s && t - dt < s; if (hit(0.8)) { snd.smash(); shake = 1; } if (hit(1.1)) snd.alarm(); if (hit(2.3)) { snd.roar(); shake = 0.7; } if (t > 1 && t < OPEN) shake = Math.max(shake, 0.12 + t * 0.05); if (hit(OPEN)) { snd.smash(); snd.thunder(); snd.boom(); shake = 1.5; U.flash.value = 1; }
  if (hit(5)) snd.roar(); cockpit.rip(t, T, OPEN); $('dark').style.opacity = clamp((t - 6) / 0.8, 0, 1); if (hit(6.4)) snd.boom();
  if (t > 7.4 && $('end').classList.contains('hide')) finish('Ripped open', `The infected mech is immortal. You took off ${took}% of its health, and it still ripped the cockpit open. Its lightning shut down Crimson Mantis because metal is a conductor. Electricity moves through it easily.`);
}
function hurtTrenched(d) {
  if (state !== 'fight') return; tr.hp -= d; tr.flinch = 1; bars(); if (four && tr.hp <= foe.hp / 2) return startLaser();
  if (mission === 2 && tr.hp <= foe.hp * N.ripsAt) return startRip();
  if (tr.hp <= 0) { addKill(); go('won'); mode('dead'); snd.roar(); U.laneOn.value = U.ringOn.value = 0; shake = 1.2; $('bHorn').classList.add('ready'); say(foe.name + ' is beaten. Blow the warhorn.', 9999); }
  else if (!angry && tr.hp < foe.hp / 2) { angry = true; if (tr.st === 'walk') { mode('roar'); snd.roar(); } say(foe.name + ' is angry. It moves faster now.', 3); }
}

const volley = q => { if (!duo || !(q.power > 0)) return N.missiles; q.power--; return N.missiles * 2; }; // double missiles from a quest
// ---- two players ---- split screen on one iPad: player 1 is Striker Titan, player 2 gets a random teammate
const MATES = [['Crimson Mantis', makeCrimsonMantis], ['Vanguard Titan', makeVanguardTitan], ['Bravo Thunder', makeBravoThunder]], built = [], cam2 = new THREE.PerspectiveCamera(55, 1, 0.5, 1500), pad2 = { x: 0, y: 0, id: null };
let duo = false, pvp = false, two = null, target = mech; // target = the player the kaiju is after
const playTwo = () => { let i = Math.floor(Math.random() * 2); if (duo) i = 1 - mission; begin(i, false, 'team'); }, playPvp = () => begin(Math.floor(Math.random() * 2), false, 'pvp');
function startDuo(kind) {
  const i = Math.floor(Math.random() * MATES.length); if (!built[i]) { const J = MATES[i][1](); shade(J.root); built[i] = { J, name: MATES[i][0], p: J.root.position }; }
  two = built[i]; Object.assign(two, { hp: N.mechHealth, yaw: Math.PI, walk: 0, cool: 0, left: 0, fireT: 9, hitT: 9, down: 0, vel: V(), kick: V(), camP: V(18, 21, 64), camL: V(18, 10, 0) }); two.p.set(22, FEET, 36); two.J.root.visible = true; duo = true; pvp = kind === 'pvp'; if (pvp) { if (N.pvpTripods) raid ||= makeRaid({ scene, snd, say, bump: k => shake = Math.max(shake, k), splash, smoke, hurt: (q, d) => { if (q.shield > 0) { snd.tap(); return; } (q === mech ? hurtMech : hurtTwo)(N.raidDamage, d); q.kick.multiplyScalar(0.4); } }); if (raid) raid.stop(); } target = mech; mech.downT = 0; endQuest(); questIn = 6; for (const q of [mech, two]) q.power = q.shield = q.quests = 0;
  document.body.classList.add('duo'); document.body.classList.toggle('pvp', pvp); $('name2').textContent = two.name; score(); if (inside) swapView();
}
function leaveDuo() { if (!duo) return; duo = pvp = false; endQuest(); if (raid) raid.stop(); for (const b of bubbles) b.visible = false; document.body.classList.remove('pvp'); two.J.root.visible = false; target = mech; mech.downT = 0; document.body.classList.remove('duo'); $('hurt2').style.opacity = 0; if (split) { split = false; size(); } }
function hurtMate(d, dir) { // the kaiju hits the player it is after
  if (target === mech) hurtMech(d, dir); else hurtTwo(d, dir);
}
function hurtTwo(d, dir) {
  if (state !== 'fight' || two.hp <= 0) return;
  two.hp = Math.max(0, two.hp - d); two.hitT = 0; two.kick.copy(dir).multiplyScalar(34); shake = 1; snd.smash(); explode(V(two.p.x, 11, two.p.z).addScaledVector(dir, -4), 1.2); splash(two.p, 26, 14); bars(); if (two.hp <= 0) fell(two.name);
}
function fell(name) { if (pvp) return winPvp(mech.hp > 0 ? mech : two, 'beat the other mech');
  if (mech.hp <= 0 && two.hp <= 0) { go('lost'); mode('roar'); snd.roar(); U.laneOn.value = U.ringOn.value = 0; } else say(name + ' is down. The other mech fights on.', 3.5); }
// a missile from the other player
function hitPlayer(q) {
  if (q.hp <= 0 || state !== 'fight') return; if (q.shield > 0) { snd.tap(); return; } tmp.copy(q.p).sub((q === mech ? two : mech).p).setY(0).normalize(); const kick = q.kick.clone(); (q === mech ? hurtMech : hurtTwo)(N.missileDamage, tmp.clone()); q.kick.multiplyScalar(0.05).add(kick); shake = Math.min(shake, 0.45);
}
// quests: a tall light appears in a random place, and the first player who walks to it gets the prize
const QUESTS = [['green', 0x3dff8a, 'It repairs your mech.', q => { q.hp = Math.min(N.mechHealth, q.hp + N.questRepair); bars(); }], ['yellow', 0xffc83a, 'It gives you double missiles.', q => { q.power = N.questPower; }], ['blue', 0x4ac8ff, 'It gives you a shield.', q => { q.shield = N.questShield; }]];
let quest = null, questIn = 6, lastQuest = -1; const lightM = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color() }, a: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float a;varying float h;void main(){gl_FragColor=vec4(c*1.6,a*pow(1.-h,1.4)*.55);}' });
const light = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 90, 32, 1, true).translate(0, 45, 0), lightM); light.visible = false; scene.add(light);
const bubbles = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(11, 24, 16), new THREE.MeshBasicMaterial({ color: 0x4ac8ff, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })); m.visible = false; scene.add(m); return m; });
function endQuest() { quest = null; light.visible = false; questIn = N.questWait; }
function tickQuests(dt) {
  [mech, two].forEach((q, i) => { q.shield = Math.max(0, q.shield - dt); bubbles[i].visible = state === 'fight' && q.shield > 0 && (q.shield > 2 || Math.floor(T * 6) % 2 === 0); bubbles[i].position.set(q.p.x, 8, q.p.z); }); if (state !== 'fight') return;
  if (!quest) { if ((questIn -= dt) > 0) return; let i; do i = Math.floor(Math.random() * QUESTS.length); while (i === lastQuest); lastQuest = i; quest = { t: 0, q: QUESTS[i] }; // a fair place: the same distance from both players
    const m = V().addVectors(mech.p, two.p).multiplyScalar(0.5), d = V().subVectors(two.p, mech.p).setY(0).normalize(), s = (Math.random() < 0.5 ? -1 : 1) * (28 + Math.random() * 25); light.position.set(m.x - d.z * s, -1, m.z + d.x * s); if (Math.hypot(light.position.x, light.position.z) > 95) light.position.set(m.x + d.z * s, -1, m.z - d.x * s); lightM.uniforms.c.value.set(QUESTS[i][1]); light.visible = true; snd.launch(); say(`Quest: walk to the ${QUESTS[i][0]} light first. ${QUESTS[i][2]}`, 4); }
  quest.t += dt; lightM.uniforms.a.value = Math.min(1, quest.t * 2) * (0.8 + Math.sin(T * 5) * 0.2); const near = [mech, two].filter(q => q.hp > 0).map(q => [Math.hypot(q.p.x - light.position.x, q.p.z - light.position.z), q]).sort((a, b) => a[0] - b[0])[0];
  if (near && near[0] < 9) { quest.q[3](near[1]); near[1].quests++; score(); splash(near[1].p, 20, 14); snd.tap(); say((near[1] === mech ? 'Striker Titan' : two.name) + ' finished the quest.', 2.5); endQuest(); if (near[1].quests >= N.questsToWin) winPvp(near[1], 'finished ' + N.questsToWin + ' quests'); } else if (quest.t > 22) { say('The quest is over. Nobody got there.', 2.5); endQuest(); }
}
// two ways to win PvP: beat the other mech, or finish enough quests
let raid = null, winner = mech, how = ''; function winPvp(q, why) { winner = q; how = why; go('won'); endQuest(); $('bHorn').classList.add('ready'); snd.boom(); say(`${q.name || 'Striker Titan'} ${why} and wins. Blow the warhorn.`, 9999); }
function score() { $('q1').textContent = pvp ? `Quests ${mech.quests} of ${N.questsToWin}` : ''; $('q2').textContent = pvp ? `Quests ${two.quests} of ${N.questsToWin}` : ''; }
function shoot2() { if (!duo || state !== 'fight' || two.cool > 0 || two.hp <= 0) return; two.cool = N.fireWait; two.fireT = 0; two.left = two.volley = volley(two); snd.launch(); }
function tickTwo(dt) {
  if (pvp) { tickQuests(dt); if (raid) { if (state === 'fight' && !raid.on && stT > N.raidAt) raid.start(mission === 1); raid.tick(dt, T, [mech, two], state === 'fight'); raid.solid(mech.p); raid.solid(two.p); } tr.p.set((mech.p.x + two.p.x) / 2, -48, (mech.p.z + two.p.z) / 2); } const J = two.J, p = two.p, up = two.hp > 0; if (target.hp <= 0) target = target === mech ? two : mech; else if (tr.st === 'tired' && tr.t < dt * 1.5) target = mech.hp > 0 && (!up || Math.random() < 0.5) ? mech : two;
  to.copy(pvp ? mech.p : tr.p).sub(p).setY(0); const dist = to.length() || 1; fwd.copy(to).normalize(); side.set(-fwd.z, 0, fwd.x);
  let x = 0, y = 0; if (up && state === 'fight') { x = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0) + pad2.x; y = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0) - pad2.y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } }
  tmp.set(0, 0, 0).addScaledVector(side, x).addScaledVector(fwd, y).multiplyScalar(N.mechSpeed); two.vel.lerp(tmp, 1 - Math.exp(-6 * dt)); two.kick.multiplyScalar(Math.exp(-3.5 * dt)); p.addScaledVector(two.vel, dt).addScaledVector(two.kick, dt); if (mission === 1 && !pvp && state === 'fight' && p.z < 95) p.z += 1.8 * dt;
  if (dist < 13 && state === 'fight') p.addScaledVector(fwd, -(13 - dist)); // solid: not inside the kaiju, not inside Striker Titan
  { const dx = p.x - mech.p.x, dz = p.z - mech.p.z, d = Math.hypot(dx, dz) || 0.01; if (d < 12) { const k = (12 - d) / d / 2; p.x += dx * k; p.z += dz * k; mech.p.x -= dx * k; mech.p.z -= dz * k; } } for (const q of [p, mech.p]) { const r = Math.hypot(q.x, q.z); if (r > 116) { q.x *= 116 / r; q.z *= 116 / r; } }
  if (up) two.yaw += clamp(angDiff(Math.atan2(to.x, to.z), two.yaw), -4 * dt, 4 * dt); const sp = two.vel.length() / N.mechSpeed; if (sp > 0.08) footfall(two, dt * 5.2 * sp, 1); two.fireT += dt; two.hitT += dt; two.cool = Math.max(0, two.cool - dt);
  if (state === 'fight' && two.left > 0 && two.fireT > (two.volley - two.left) * 0.09 + 0.12) { const o = makeMissile(); J.chest.localToWorld(o.position.set(two.left-- % 2 ? 3 : -3, 6, 0)); scene.add(o); shots.push({ o, v: fwd.clone().multiplyScalar(34).addScaledVector(side, R(16)).add(V(0, 9 + Math.random() * 9, 0)), t: 0, at: pvp ? mech : null }); fire.emit(o.position, V(), 0.2, 6, 0, HOT, 0.8); }
  two.down = clamp(two.down + (up ? -dt : dt) / 2.4, 0, 1); const hit = Math.exp(-two.hitT * 4), rec = Math.exp(-two.fireT * 3), q = two.down ** 2, sw = Math.sin(two.walk) * 0.35 * sp; J.root.rotation.set(0, two.yaw, 0); walkLegs(J, two.walk, Math.min(sp, 1), -0.05); J.body.position.y = J.H + Math.abs(Math.cos(two.walk)) * 0.3 * sp + Math.sin(T * 1.6 + 1) * 0.08; J.chest.rotation.set(0.05 + 0.1 * sp - rec * 0.2 - hit * 0.5, Math.sin(two.walk) * 0.1 * sp, hit * 0.2);
  J.armL.sh.rotation.set(-0.15 + sw - rec * 0.3, 0, 0.05); J.armR.sh.rotation.set(-0.15 - sw - rec * 0.3, 0, -0.05); J.armL.el.rotation.x = J.armR.el.rotation.x = -0.4; if (J.armL.s2) { J.armL.s2.rotation.set(-sw, 0, 0); J.armR.s2.rotation.set(sw, 0, 0); for (const k of J.saws) k.rotation.z += up ? dt * 14 : 0; }
  if (q) { J.body.position.y = J.H - q * 5.6; J.legL.hip.rotation.x = J.legR.hip.rotation.x = -q * 1.1; J.legL.knee.rotation.x = J.legR.knee.rotation.x = q * 2; J.chest.rotation.x = q * 0.65; } if (two.hp < N.mechHealth * 0.34 && Math.random() < dt * 14) smoke.emit(tmp.set(p.x + R(3), 12, p.z), V(R(1), 5, R(1)), 1.6, 1.6, 3, SMOKE, 0.5);
  { const P = p.clone().addScaledVector(to.normalize(), -34).addScaledVector(side, 15).setY(21), L = V(p.x, 10, p.z).addScaledVector(to, Math.min(dist * 0.6, 40)).addScaledVector(side, 2); two.camP.lerp(P, 1 - Math.exp(-4 * dt)); two.camL.lerp(L, 1 - Math.exp(-5.2 * dt)); cam2.position.copy(two.camP).add(tmp.set(R(shake), R(shake), R(shake))); cam2.lookAt(two.camL); }
  $('cool2').style.width = two.cool / N.fireWait * 100 + '%'; $('hurt2').style.opacity = Math.max(Math.exp(-two.hitT * 3) * 0.8, up ? 0 : 0.35);
}
function draw() { // one picture, or two pictures, one above the other
  const want = duo && (state === 'fight' || state === 'won'), pass = comp.passes[0]; if (want !== split) { split = want; size(); } document.body.classList.toggle('whole', duo && !split); if (!split) { renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight); pass.camera = cam; return comp.render(); }
  const w = innerWidth, h = innerHeight / 2; cam2.aspect = cam.aspect; cam2.fov = cam.fov; cam2.updateProjectionMatrix(); renderer.setScissorTest(true);
  [cam, cam2].forEach((c, i) => { const y = (1 - i) * h; renderer.setViewport(0, y, w, h); renderer.setScissor(0, y, w, h); pass.camera = c; sky.position.copy(c.position); if (i) rain.position.subVectors(cam2.position, cam.position); renderer.shadowMap.autoUpdate = !i; comp.render(); });
  sky.position.copy(cam.position); rain.position.set(0, 0, 0); renderer.shadowMap.autoUpdate = true;
}

// ---- controls ----
const keys = {}, pad = { x: 0, y: 0, id: null };
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) state === 'cryo' ? duck() : shoot(); } if (e.code === 'ShiftLeft' && !e.repeat && (state === 'tanks' || state === 'valkyrie')) duck(); if (e.code === 'KeyH') horn(); if (e.code === 'Enter' && duo) { e.preventDefault(); shoot2(); } if (e.code === 'KeyC' && !e.repeat) swapView(); if (e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function bindStick(stick, knob, pad) { const moveStick = e => { const r = stick.getBoundingClientRect(); let x = (e.clientX - r.left - 70) / 50, y = (e.clientY - r.top - 70) / 50; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } pad.x = x; pad.y = y; knob.style.transform = `translate(${x * 42}px,${y * 42}px)`; };
stick.addEventListener('pointerdown', e => { pad.id = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); }); stick.addEventListener('pointermove', e => { if (e.pointerId === pad.id) moveStick(e); });
for (const ev of ['pointerup', 'pointercancel']) stick.addEventListener(ev, () => { pad.id = null; pad.x = pad.y = 0; knob.style.transform = ''; }); }
bindStick($('stick'), $('knob'), pad); bindStick($('stick2'), $('knob2'), pad2); $('bFire2').addEventListener('pointerdown', shoot2);
$('bFire').addEventListener('pointerdown', shoot); { let f = null; const b = $('bFire'); b.addEventListener('pointerdown', e => { if (state === 'tanks' || state === 'valkyrie') { f = { id: e.pointerId, x: e.clientX, y: e.clientY }; b.setPointerCapture(e.pointerId); } }); b.addEventListener('pointermove', e => { if (f && e.pointerId === f.id && (state === 'tanks' || state === 'valkyrie')) { lookAt(e.clientX - f.x, e.clientY - f.y); f.x = e.clientX; f.y = e.clientY; } }); for (const ev of ['pointerup', 'pointercancel']) b.addEventListener(ev, () => f = null); } /* keep your finger on FIRE and slide to aim */  $('bHorn').addEventListener('pointerdown', horn); $('bEject').addEventListener('pointerdown', eject); $('bHide').addEventListener('pointerdown', e => { e.preventDefault(); duck(); }); $('bView').addEventListener('pointerdown', swapView); for (const [id, f] of [['start', () => begin(0)], ['start2', () => begin(1)], ['start3', () => begin(2)], ['start4', beginFour], ['start5', beginFive], ['startLast', () => beginLast(false)], ['startFree', () => beginLast(true)], ['bStop', title], ['startTwo', playTwo], ['startPvp', playPvp], ['again', () => state === 'valkyrie' ? beginLast(false) : state === 'tanks' ? beginFive() : four ? beginFour() : state === 'fall' ? ending() : begin(mission, false, pvp ? 'pvp' : duo && 'team')], ['next', () => duo ? playTwo() : state === 'fall' ? beginFour() : nextUp() < 0 ? ending() : begin(nextUp())], ['fall', () => allKilled() ? ending() : showKills(true)], ['bSkip', () => { if (state === 'valkyrie') valk.skip(); if (state === 'eject') stT = 10; if (state === 'breach') stT = LEN; if (state === 'fall') { stT = Math.max(stT, 30); snd.boom(); } if (state === 'duel') { ambush.finish(tr, K); stT = LENGTH; } }], ['pick', title]]) $(id).onclick = e => { e.currentTarget.blur(); f(); };
function title() { leaveFall(); leaveFour(); leaveDuo(); showKills(); $('bSkip').classList.add('hide'); $('hud').classList.add('hide'); setMission(0); K.root.rotation.set(0, 0, 0); U.dawn.value = U.laneOn.value = U.ringOn.value = 0; snd.rainStarts(); mech.fireT = mech.hitT = 9; M.root.rotation.set(0, 0, 0); M.hurt1.visible = M.hurt2.visible = false; tr.hp = foe.hp; fire.clear(); smoke.clear(); go('title'); $('end').classList.add('hide'); $('title').classList.remove('hide'); $('artT').classList.remove('hide'); $('hurt').style.opacity = 0; }
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());

// ---- one step of the game ----
const fwd = V(), side = V(), tmp = V(), to = V();
function walkLegs(J, ph, amt, base = 0) { const s = Math.sin(ph) * amt, c = Math.cos(ph) * amt; J.legL.hip.rotation.x = -s * 0.55 + base; J.legR.hip.rotation.x = s * 0.55 + base; J.legL.knee.rotation.x = Math.max(0, c) * 0.75 - base; J.legR.knee.rotation.x = Math.max(0, -c) * 0.75 - base; }
function footfall(o, dphase, size) { const a = Math.floor(o.walk / Math.PI); o.walk += dphase; if (Math.floor(o.walk / Math.PI) !== a) { splash(o.p, 9, 8 * size); snd.step(); shake = Math.max(shake, 0.12 * size); } }

function tickMech(dt) {
  to.copy(pvp ? two.p : tr.p).sub(mech.p).setY(0); const dist = to.length(); fwd.copy(to).normalize(); side.set(-fwd.z, 0, fwd.x);
  let x = 0, y = 0;
  const dead1 = duo && mech.hp <= 0, ar = !duo; if (duo) mech.downT = dead1 ? mech.downT + dt : 0; // in two player games the arrow keys belong to player 2
  if ((state === 'fight' || state === 'patrol') && !dead1) { x = (keys.KeyD || ar && keys.ArrowRight ? 1 : 0) - (keys.KeyA || ar && keys.ArrowLeft ? 1 : 0) + pad.x; y = (keys.KeyW || ar && keys.ArrowUp ? 1 : 0) - (keys.KeyS || ar && keys.ArrowDown ? 1 : 0) - pad.y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } }
  tmp.set(0, 0, 0).addScaledVector(side, x).addScaledVector(fwd, y).multiplyScalar(N.mechSpeed); mech.vel.lerp(tmp, 1 - Math.exp(-6 * dt)); mech.kick.multiplyScalar(Math.exp(-3.5 * dt));
  mech.p.addScaledVector(mech.vel, dt).addScaledVector(mech.kick, dt); const r = Math.hypot(mech.p.x, mech.p.z); if (r > 116) { mech.p.x *= 116 / r; mech.p.z *= 116 / r; }
  if (mission === 1 && !pvp && state === 'fight' && mech.p.z < 95) mech.p.z += 1.8 * dt; // the flood pushes him downriver
  if (state === 'patrol') mech.p.z = Math.max(mech.p.z, 34);
  if (dist < 13 && state === 'fight') { mech.p.addScaledVector(fwd, -(13 - dist)); }
  if (mission === 2 && state === 'fight') ambush.solid(mech.p);
  if (state === 'fight' || state === 'intro' || state === 'patrol' || state === 'duel') mech.yaw += clamp(angDiff(Math.atan2(to.x, to.z), mech.yaw), -4 * dt, 4 * dt);
  const sp = mech.vel.length() / N.mechSpeed; if (sp > 0.08) footfall(mech, dt * 5.2 * sp, 1);
  mech.fireT += dt; mech.hitT += dt; mech.cool = Math.max(0, mech.cool - dt);
  if (state === 'fight' && mech.left > 0 && mech.fireT > (mech.volley - mech.left) * 0.09 + 0.12) {
    const i = mech.volley - mech.left--, o = makeMissile(); M.chest.localToWorld(o.position.copy(M.pods[i % 2])); scene.add(o);
    shots.push({ o, v: fwd.clone().multiplyScalar(34).addScaledVector(side, R(16)).add(V(0, 9 + Math.random() * 9, 0)), t: 0, at: pvp ? two : null }); fire.emit(o.position, V(), 0.2, 6, 0, HOT, 0.8);
  }
  // pose
  const hit = Math.exp(-mech.hitT * 4), rec = Math.exp(-mech.fireT * 3), S = M; S.root.rotation.y = mech.yaw; walkLegs(S, mech.walk, Math.min(sp, 1), -0.08);
  S.body.position.y = S.H + Math.abs(Math.cos(mech.walk)) * 0.35 * sp + Math.sin(T * 1.6) * 0.08; S.body.rotation.y = Math.sin(mech.walk) * 0.12 * sp; S.chest.rotation.x = 0.08 + 0.1 * sp * Math.sign(y || 0) - rec * 0.2 - hit * 0.5; S.chest.rotation.z = -x * 0.08 + hit * 0.2;
  const sw = Math.sin(mech.walk) * 0.35 * sp; let lift = 0; if (state === 'horn') lift = clamp(stT * 0.9, 0, 1);
  S.armL.sh.rotation.set(-0.25 + sw - rec * 0.2, 0, 0.32 + rec * 0.35); S.armR.sh.rotation.set(-0.25 - sw - rec * 0.2 - lift * 2.6, 0, -0.32 - rec * 0.35); S.armL.el.rotation.x = -0.75; S.armR.el.rotation.x = -0.75 + lift * 0.6;
  S.core.material.opacity = 0.55 + Math.sin(T * 4) * 0.12; S.jets.forEach(j => j.material.opacity = 0.25 + sp * 0.5);
  if (within) { S.armL.sh.rotation.set(-1.45 + sw * 0.4 - rec * 0.15, 0, -0.34); S.armR.sh.rotation.set(-1.45 - sw * 0.4 - rec * 0.15, 0, 0.34); S.armL.el.rotation.x = S.armR.el.rotation.x = -0.5; }
  if (state === 'lost' || state === 'eject' || dead1) { const f = clamp((dead1 ? mech.downT : stT) / 2.4, 0, 1), q = f * f; S.root.rotation.x = 0; S.body.position.y = S.H - q * 5.6; S.legL.hip.rotation.x = S.legR.hip.rotation.x = -q * 1.1; S.legL.knee.rotation.x = S.legR.knee.rotation.x = q * 2; S.chest.rotation.x = q * 0.65; S.armL.sh.rotation.x = S.armR.sh.rotation.x = q * -0.5; }
  if (mech.hp < N.mechHealth * 0.34 && Math.random() < dt * 14) { M.chest.localToWorld(tmp.set(R(3), 2.5, 2)); smoke.emit(tmp, V(R(1), 5, R(1)), 1.6, 1.6, 3, SMOKE, 0.5); if (Math.random() < 0.4) for (let i = 0; i < 5; i++) fire.emit(tmp, V(R(9), 5 + R(6), R(9)), 0.6, 0.45, 0, [1, 0.75, 0.3], 1, 22); }
}

function tickTrenched(dt) {
  to.copy(target.p).sub(tr.p).setY(0); const dist = to.length(), want = Math.atan2(to.x, to.z), fast = angry ? 1.3 : 1, P = { b: 0.3, h: -0.2, j: 0.15, a: 0 }; tr.t += dt; let turn = 0, sp = 0;
  let L = null; switch (tr.st) {
    case 'wait': break;
    case 'duel': { L = ambush.duel(stT, dt, T, tr, K); sp = stT < 2.6 ? 28 : 0; const q = tr.look || mech.p; tr.yaw += clamp(angDiff(Math.atan2(q.x - tr.p.x, q.z - tr.p.z), tr.yaw), -2.2 * dt, 2.2 * dt); P.b = 0.12; if (stT > 1.8 && stT < 2.7 || stT > 18.1) { P.b = -0.1; P.h = -0.25; P.a = 0.7; P.j = 1; } break; }
    case 'beam': { P.b = 0.05; const q = tmp.copy(tr.p).addScaledVector(tr.dir, 92).setY(FEET + 4); if (tr.t < 0.9) { shake = Math.max(shake, 0.35); if (Math.random() < 0.5) dust(q, 2, 10); } if (!tr.did && tr.t < 0.9) { const al = (mech.p.x - tr.p.x) * tr.dir.x + (mech.p.z - tr.p.z) * tr.dir.z, ac = Math.abs((mech.p.x - tr.p.x) * -tr.dir.z + (mech.p.z - tr.p.z) * tr.dir.x); if (al > 0 && ac < 8.5) { tr.did = true; hurtMate(N.beamDamage, tr.dir); } } U.laneOn.value = Math.max(0, 1 - tr.t * 1.2); if (tr.t > 1.1 && tr.st === 'beam') mode('tired'); break; }
    case 'rip': { const e = 1 - Math.exp(-tr.t * 3); tmp.set(Math.sin(mech.yaw), 0, Math.cos(mech.yaw)); const w = tr.t < OPEN ? 18 : 16; tr.p.x = lerp(tr.p.x, mech.p.x + tmp.x * w, e * 0.25); tr.p.z = lerp(tr.p.z, mech.p.z + tmp.z * w, e * 0.25); tr.yaw = mech.yaw + Math.PI; P.b = 0.1; P.j = tr.t > 2 ? 1 : 0.4; P.h = -0.1 + Math.sin(tr.t * 7) * 0.05; break; }
    case 'crawl': break;
    case 'burst': { const q = clamp((tr.t - 3.1) / 2.3, 0, 1), e = 1 - (1 - q) ** 2; tr.p.z = lerp(-185, -72, e); tr.p.y = q < 0.45 ? lerp(-2, 9, q / 0.45) : lerp(9, FEET - 0.6, clamp((q - 0.45) / 0.35, 0, 1) ** 2); if (q > 0 && q < 1) { P.b = 0.45; P.h = -0.25; P.a = 0.5; P.j = 0.7; sp = 0.01; tr.walk += dt * 5; splash(tr.p, 3, 18); } if (tr.t > 5.6) { P.b = -0.05; P.h = -0.25; P.j = 0.8; P.a = 0.7; } if (tr.t > 8 && state === 'fight') mode('walk'); break; }
    case 'fall': { const q = clamp((stT - 23.2) / 2.6, 0, 1); tr.p.y = lerp(-40, FEET - 0.6, 1 - (1 - q) ** 3); if (q > 0 && q < 1) splash(tr.p, 3, 20); if (stT > 25.8 && stT < 29) { P.b = -0.05; P.h = -0.25; P.j = 0.8; P.a = 0.7; } break; }
    case 'rise': tr.p.y = lerp(-48, FEET - 0.6, 1 - Math.pow(1 - clamp((tr.t - 3.2) / 3, 0, 1), 3)); if (tr.t > 3 && tr.t < 6) splash(tr.p, 3, 20); if (tr.t > 5.6) { P.b = -0.05; P.h = -0.25; P.j = 0.8; P.a = 0.7; } if (tr.t > 8 && state === 'fight') mode('walk'); break;
    case 'walk': turn = 1.7; if (dist > 21) sp = foe.speed * fast; if (state === 'fight' && tr.t > 0.7 / fast && Math.abs(angDiff(want, tr.yaw)) < 0.35) { if (dist < 24) { if (mission === 1 && tr.moves++ % 2 === 0) { mode('spinUp'); say('Tail spin. Walk back.', 1.8); } else mode('slamUp'); } else if (dist > 40 && tr.t > 2.4 / fast) { mode('aim'); say(mission === 2 ? 'Its cannon is charging. Walk sideways.' : 'It is going to charge. Walk sideways.', 1.8); } } break;
    case 'slamUp': turn = tr.t < N.warning * 0.6 ? 1.6 : 0; P.b = -0.42; P.h = -0.45; P.j = 0.7; P.a = 0.8; if (tr.t > N.warning) { mode('slam'); } break;
    case 'slam': P.b = 0.62; P.h = 0.42; P.j = 0.1; P.a = -0.3; if (!tr.did && tr.t > 0.16) { tr.did = true; tr.dir.set(Math.sin(tr.yaw), 0, Math.cos(tr.yaw)); splash(tmp.copy(tr.p).addScaledVector(tr.dir, 21), 30, 17); shake = Math.max(shake, 0.8); snd.boom(); if (dist < 29 && Math.abs(angDiff(want, tr.yaw)) < 0.55) hurtMate(N.slamDamage, tr.dir); } if (tr.t > 0.5 && tr.st === 'slam') mode('tired'); break;
    case 'spinUp': P.b = 0.35; P.h = -0.1; P.a = 0.4; P.j = 0.5; tr.spin = ease(tr.spin, -0.9, 4, dt); U.ring.value.set(tr.p.x, tr.p.z, 27); U.ringOn.value = Math.min(1, tr.t * 3); if (tr.t > N.warning + 0.35) { mode('spin'); snd.roar(); } break;
    case 'spin': P.b = 0.5; P.h = -0.1; P.a = -0.6; P.j = 0.6; tr.spin = lerp(-0.9, Math.PI * 2, clamp(tr.t / 0.7, 0, 1)); { const q = tr.yaw + tr.spin + Math.PI; for (let i = 0; i < 3; i++) splash(tmp.set(tr.p.x + Math.sin(q) * (12 + i * 6), 0, tr.p.z + Math.cos(q) * (12 + i * 6)), 2, 12); } U.ringOn.value = Math.max(0, 1 - tr.t * 1.6); if (!tr.did && tr.t > 0.3) { tr.did = true; snd.boom(); shake = Math.max(shake, 0.6); if (dist < 27) hurtMate(N.spinDamage, tmp.copy(to).normalize().clone()); } if (tr.t > 0.72 && tr.st === 'spin') { tr.spin = 0; mode('tired'); } break;
    case 'aim': turn = tr.t < N.warning * 0.7 ? 2.6 : 0; P.b = 0.4; P.h = -0.2; P.a = -0.7; P.j = 0.5; tr.dir.set(Math.sin(tr.yaw), 0, Math.cos(tr.yaw)); U.lane.value.set(tr.p.x, tr.p.z, tr.dir.x, tr.dir.z); U.laneOn.value = Math.min(1, tr.t * 3); if (tr.t > N.warning + 0.3) { if (mission === 2) { mode('beam'); snd.smash(); snd.launch(); } else { mode('charge'); snd.roar(); } } break;
    case 'charge': P.b = 0.5; P.h = -0.35; P.a = -0.9; P.j = 0.6; sp = 52; U.laneOn.value = Math.max(0, 1 - tr.t * 1.5); splash(tr.p, 2, 13); if (!tr.did && dist < 15) { tr.did = true; hurtMate(N.chargeDamage, tr.dir); if (tr.st === 'charge') mode('tired'); } else if (tr.t > 1.45 || Math.hypot(tr.p.x, tr.p.z) > 116) mode('tired'); break;
    case 'tired': P.b = 0.42; P.h = 0.3; P.a = -0.2; P.j = 0.4; U.laneOn.value = 0; if (tr.t > 1.5 / fast) mode('walk'); break;
    case 'roar': P.b = -0.1; P.h = -0.25; P.j = 0.9; P.a = 0.8; if (tr.t > 1.6 && state === 'fight') mode('walk'); break;
    case 'dead': P.b = 0.7; P.h = 0.5; P.j = 0.5; P.a = -0.5; K.root.rotation.z = clamp(tr.t / 3, 0, 1) ** 2 * 1.1; tr.p.y = FEET - 0.6 - Math.max(0, tr.t - 1.4) * 5; if (tr.t < 6) { if (Math.random() < 0.4) splash(tr.p, 3, 9); } K.root.visible = tr.t < 9; break;
  }
  if (tr.st !== 'dead') K.root.visible = tr.st !== 'wait' && (tr.st !== 'burst' || tr.t > 3); if (tr.st !== 'slam' && tr.st !== 'beam' && tr.st !== 'charge' && tr.st !== 'spin') tr.did = false; if (tr.st !== 'spin' && tr.st !== 'spinUp') tr.spin = ease(tr.spin, 0, 6, dt);
  if (turn) tr.yaw += clamp(angDiff(want, tr.yaw), -turn * fast * dt, turn * fast * dt);
  tr.spd = ease(tr.spd, sp, 6, dt); if (tr.st !== 'duel' && tr.st !== 'rip') { tr.p.x += Math.sin(tr.yaw) * tr.spd * dt; tr.p.z += Math.cos(tr.yaw) * tr.spd * dt; }
  const r = Math.hypot(tr.p.x, tr.p.z); if (r > 118 && tr.st !== 'burst' && tr.st !== 'wait' && tr.st !== 'duel') { tr.p.x *= 118 / r; tr.p.z *= 118 / r; }
  if (mission === 2 && state === 'fight' && tr.st !== 'rip') ambush.solid(tr.p, true);
  const g = Math.min(tr.spd / 9, 1.6); if (g > 0.1) footfall(tr, dt * 3.4 * g, 1.5); tr.flinch = Math.max(0, tr.flinch - dt * 4);
  const k = tr.st === 'slam' ? 22 : 5; for (const n in P) tr.pose[n] = ease(tr.pose[n], P[n], k, dt); const p = tr.pose, br = Math.sin(T * 1.9) * 0.03;
  const O = K.off, wh = tr.st === 'spin' || tr.st === 'spinUp' ? 1 : 0; K.root.rotation.y = tr.yaw + tr.spin; walkLegs(K, tr.walk, tr.st === 'burst' && tr.t > 3.1 && tr.t < 5.4 ? 1 : Math.min(g, 1), -0.1 + O.leg); K.body.position.y = (K.H || 10) + Math.abs(Math.cos(tr.walk)) * 0.4 * Math.min(g, 1); K.body.rotation.z = Math.sin(tr.walk) * 0.05 * g;
  K.torso.rotation.x = p.b - O.b + br - tr.flinch * 0.12; K.torso.rotation.y = R(0.05) * tr.flinch; K.head.rotation.x = p.h - O.h - br; K.head.rotation.y = Math.sin(T * 0.8) * 0.06; K.jaw.rotation.x = p.j - O.j + br;
  const s = Math.sin(tr.walk) * 0.25 * g; K.armL.a.rotation.set(-0.45 + O.a - p.a * 0.9 + s, 0, 0.3 - O.z + Math.abs(p.a) * 0.4); K.armR.a.rotation.set(-0.45 + O.a - p.a * 0.9 - s, 0, -0.3 + O.z - Math.abs(p.a) * 0.4); K.armL.f.rotation.x = K.armR.f.rotation.x = -0.75 + O.f;
  if (K.smL) { K.smL.a.rotation.set(-0.7 + Math.sin(T * 2.3) * 0.2, 0, 0.25); K.smR.a.rotation.set(-0.7 + Math.cos(T * 2.1) * 0.2, 0, -0.25); K.smL.f.rotation.x = K.smR.f.rotation.x = -0.9; }
  K.tail.forEach((q, i) => { q.rotation.y = Math.sin(T * 1.4 - i * 0.5) * 0.13; q.rotation.x = K.H ? wh * (i < 3 ? 0.16 : 0) : i < 3 ? -0.05 : 0.1; });
  const ready = tr.st === 'slamUp' || tr.st === 'aim' || tr.st === 'charge' || wh, dying = tr.st === 'dead' ? Math.max(0, 1 - tr.t / 2) : 1; K.edge.emissiveIntensity = ease(K.edge.emissiveIntensity, (ready ? 5 : K.idleEdge || 1.4) * dying, 9, dt); K.tipHalo.material.opacity = (ready ? 1 : 0.4) * dying; K.tipHalo.scale.setScalar(ready ? 13 : 7);
  if (K.claws) ambush.limbs(K, T, dt, L || { arm: tr.st === 'slamUp' ? 0 : tr.st === 'slam' ? 1 : 0, gun: tr.st === 'aim' ? clamp(tr.t * 1.3, 0, 1) : tr.st === 'beam' ? 1 : 0, open: p.j, rip: tr.st === 'rip' ? clamp(tr.t * 1.5, 0, 1) : 0 });
  hideGlow.value = (1.3 + Math.sin(T * (angry ? 9 : 3)) * 0.5 + tr.flinch * 3 + (ready ? 1.5 : 0)) * dying; K.veins.emissiveIntensity = (1.6 + Math.sin(T * (angry ? 9 : 3)) * 0.5 + tr.flinch * 3) * dying;
}

function moveRain() {
  for (let i = 0; i < RN; i++) { const x = cam.position.x + (rainS[i * 3] - 0.5) * 90, z = cam.position.z + (rainS[i * 3 + 2] - 0.5) * 90, y = cam.position.y + 28 - ((rainS[i * 3 + 1] * 56 + T * 62) % 56), o = i * 6; rainP[o] = x; rainP[o + 1] = y; rainP[o + 2] = z; rainP[o + 3] = x + 0.22; rainP[o + 4] = y + 1.5; rainP[o + 5] = z; } rainG.attributes.position.needsUpdate = true;
}
function tick(dt) {
  const win = pvp ? winner : mech;
  T += dt; stT += dt; U.t.value = T; if (msgT > 0 && (msgT -= dt) <= 0) $('msg').classList.remove('on');
  if (state === 'cryo') return tickCryo(dt); if (state === 'tanks') return tickTanks(dt); if (state === 'valkyrie') return tickValk(dt);
  if (state === 'title') { tr.p.set(15, FEET - 0.6, -10); tr.st = 'walk'; tr.t = 0; mech.p.set(-15, FEET, 0); mech.hp = 100; U.open.value = 0.5; U.breach.value.set(20, 0, -40); tr.yaw = -0.95; tickTrenched(dt); tr.spd = 0; tr.yaw = -0.95; mech.yaw = 0.75; tickMech(dt); }
  else { U.breach.value.set(0, 0, -70); tickTrenched(dt); tickMech(dt); if (duo) tickTwo(dt); }
  if (mission === 2 && state !== 'title') {
    if (state === 'patrol') { ambush.patrol(stT, dt, T); if (stT > 7 && stT - dt <= 7) { say('Something is moving in the smoke.', 3); snd.boom(); shake = 0.4; } if (stT > 9.5) { go('duel'); mode('duel'); $('bSkip').classList.remove('hide'); say(foe.name, 2.4); } }
    else if (state === 'duel') { if (stT > LENGTH) { $('bSkip').classList.add('hide'); go('fight'); mode('walk'); say('It is coming for you. Tap Fire.', 3); } } else ambush.rest(dt, T); if (state === 'rip') tickRip(dt); if (tr.st === 'beam' && tr.t < 0.9 && state === 'fight') ambush.shootBeam(K, tmp.copy(tr.p).addScaledVector(tr.dir, 92).setY(FEET + 4));
    for (const p of ruins.fires) if (Math.random() < dt * 8) { fire.emit(p.clone().add(V(R(6), 0, R(4))), V(R(2), 9, 0), 1.1, 9, -4, HOT, 0.6); if (Math.random() < 0.4) smoke.emit(p, V(3, 11, 0), 4, 8, 6, [0.07, 0.075, 0.08], 0.45); }
  }
  if (valley && mission === 1) { valley.tick(dt); if (state === 'intro') { if (stT > 1.6 && stT < 3) { valley.shudder((stT - 1.6) * 1.4); shake = Math.max(shake, (stT - 1.6) * 0.35); if (stT - dt <= 1.6) { snd.boom(); say('Something is behind it.', 1.6); } } if (stT > 3 && blastAt < 0) { blastAt = T; valley.smash(); snd.smash(); snd.thunder(); shake = 1.6; for (let i = 0; i < 5; i++) smoke.emit(V(R(26), 12 + i * 5, -128), V(R(6), 6, 16), 2.6, 9, 9, [0.5, 0.52, 0.52], 0.5); } } if (blastAt >= 0) for (let i = 0; i < 2; i++) smoke.emit(V(R(38), 1, -112 + R(6)), V(R(5), 7 + Math.random() * 7, 9), 1.6, 5, 6, FOAM, 0.4, 7); }
  { const a = state === 'breach' ? clamp(1.7 - stT, 0, 1) : 0; // Patrick's picture, then it starts to move
    $('artB').style.opacity = a; if (a) $('artB').style.transform = `scale(${1.04 + stT * 0.035})`; }
  if (state === 'intro') { U.open.value = mission ? 0 : Math.min(1, stT); if (stT > 5.7 && stT - dt <= 5.7) { snd.roar(); shake = 1; say(foe.name, 2); } if (stT > 7.8) { go('fight'); say('Walk with WASD or the pad. Tap Fire.', 4); } }
  else if (state !== 'title') U.open.value = mission || pvp ? 0 : ease(U.open.value, state === 'won' || state === 'horn' ? 0 : 0.55, 0.8, dt);
  if (state === 'fall') { U.open.value = 0; tickFall(dt); }
  if (four) { U.open.value = 0; fall.tick(dt, 30, cam); tickFour(dt); if (state === 'cryo') return; }
  // missiles
  for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; s.t += dt; const aim = s.at ? s.at.p : tr.p; tmp.set(aim.x, 11, aim.z); const d = tmp.distanceTo(s.o.position); tmp.sub(s.o.position).normalize().multiplyScalar(78); s.v.lerp(tmp, 1 - Math.exp(-(s.at ? s.t < 0.55 ? 2 + s.t * 6 : 0.2 : 1.5 + s.t * 7) * dt)); // in PvP missiles stop steering, so you can dodge
    s.o.position.addScaledVector(s.v, dt); s.o.lookAt(tmp.copy(s.o.position).add(s.v)); smoke.emit(s.o.position, V(R(1), R(1), R(1)), 0.8, 0.8, 2.2, [0.6, 0.62, 0.64], 0.45); fire.emit(s.o.position, V(), 0.12, 1.6, 0, HOT, 0.9);
    if (d < 8 || s.t > 4 || s.at && (s.o.position.y < -1 || s.t > 3.2)) { explode(s.o.position); snd.boom(); shake = Math.max(shake, 0.25); if (d < 8 && s.at) hitPlayer(s.at); else if (d < 8) hurtTrenched(N.missileDamage * (duo ? N.twoPlayerDamage : 1)); scene.remove(s.o); shots.splice(i, 1); } }
  // end of the battle
  if (state === 'horn') { U.dawn.value = Math.min(1, stT / 5); if (stT > 6.5 && $('end').classList.contains('hide')) finish(pvp ? (win.name || 'Striker Titan') + ' wins' : foe.name + ' is down', pvp ? `${win.name || 'Striker Titan'} ${how}. A fast missile can't turn sharply, because it keeps moving the way it was already going. That is why walking sideways works.` : ['The city heard the warhorn. Whales and submarines use sound too, because sound moves about four times faster in water than in air.', 'The town is safe. A dam is thickest at the bottom, because deep water pushes much harder than shallow water.'][mission] + (newEnding ? ' Both kaiju are killed, so the ending is unlocked.' : '')); }
  if (state === 'lost' && stT > 4 && $('end').classList.contains('hide')) finish(duo ? 'Both mechs fell' : 'Striker Titan fell', ['Watch the blade. When it glows bright, Trenched is about to attack.', 'Watch for the ring on the water. It shows how far the tail can reach, so walk back past it.'][mission]);
  // weather
  if (U.dawn.value < 0.2 && (nextBolt -= dt) < 0) { strike(); nextBolt = 4 + Math.random() * 7; } if (thunderIn > 0 && (thunderIn -= dt) <= 0) snd.thunder(); U.flash.value = Math.max(0, U.flash.value - dt * 2.6); boltM.opacity = Math.max(0, boltM.opacity - dt * 3); bolt.visible = boltM.opacity > 0.02;
  const dw = U.dawn.value; scene.fog.color.setRGB(lerp(0.033, 0.3, dw), lerp(0.058, 0.17, dw), lerp(0.078, 0.11, dw)); hemi.intensity = 0.7 + U.flash.value * 2.5 + dw * 0.5; rim.intensity = 2.6 + dw * 3.2; blast.intensity *= Math.exp(-7 * dt); rainM.opacity = 0.3 * (1 - dw); rain.visible = dw < 1;
  if (state === 'breach') tickBreach(dt); else moon.intensity = state === 'fall' ? 1.9 : 2.6;
  for (let i = 0; i < 3; i++) { const a = i * 2.2 - 1.1 + (i - 1) * 0; if (!mission && state !== 'breach' && Math.random() < dt * 9 * (1 - dw)) { const p = V(Math.sin(a * 0.75) * 252, 10, -Math.cos(a * 0.75) * 252); fire.emit(p.clone().add(V(R(6), 0, R(4))), V(R(2), 12, 0), 1.1, 13, -5, HOT, 0.7); smoke.emit(p, V(5, 13, 0), 5, 12, 6, [0.07, 0.075, 0.08], 0.5); } }
  helis.forEach((h, i) => { const a = T * 0.11 + i * 2.1, c = tr.p; h.position.set(c.x * 0.6 + Math.sin(a) * 58, 38 + i * 5 + Math.sin(T + i), c.z * 0.6 + Math.cos(a) * 58); h.rotation.set(0.12, a + Math.PI / 2, 0); h.rotor.rotation.y += dt * 24; h.updateMatrixWorld(); tmp.set(c.x, 6, c.z); h.worldToLocal(tmp).sub(h.beam.position).normalize(); h.beam.quaternion.setFromUnitVectors(V(0, -1, 0), tmp); });
  // camera
  document.body.classList.toggle('watch', state === 'laser' || state === 'duel' || state === 'breach'); const was = within; within = state === 'rip' || state === 'laser' && stT > 1.7 || inside && (state === 'fight' || state === 'patrol' || state === 'won' || state === 'intro' && stT > 7); if (was !== within) { cockpit.show(within); for (const o of bodyParts) o.visible = !within; }
  to.copy(pvp ? two.p : tr.p).sub(mech.p).setY(0); const d = to.length() || 1; to.normalize(); side.set(-to.z, 0, to.x); let P, L, k = 4;
  if (state === 'title') { P = V(Math.sin(T * 0.12) * 5, 5, cam.aspect < 1 ? 62 : 44); L = V(0, 3, -6); }
  else if (state === 'intro' && mission && stT < 7) { const q = clamp((stT - 3) / 3, 0, 1); P = V(-46 + stT * 3, 9 + stT * 0.6, lerp(-28, -22, q)); L = V(0, lerp(24, 12, q), lerp(-150, -76, q)); k = 6; }
  else if (state === 'intro' && stT < 7) { P = V(-44 + stT * 2, 5 + stT, -34); L = V(4, 4 + clamp(stT - 2, 0, 4) * 2.4, -70); k = 6; }
  else if (state === 'breach') { const n = cam.aspect < 1 ? 1 : 0, u = clamp((stT - 9.7) / 2.2, 0, 1); P = V(-3 + stT * 0.25 - n * 4, lerp(15, 9, u) + n * 5, 45 - stT * 0.7 + n * 16); L = V(4 + n * 4, 5.5 + u * u * 46, HOLE.z); k = stT < 0.1 ? 999 : 5; }
  else if (state === 'duel') { const t = stT, n = cam.aspect < 1 ? 1.7 : 1; if (t < 3) { P = V(16 * n, 5, -14 + 8 * n); L = V(-1, 11, -64); } else if (t < 9.3) { P = V(-1 + 27 * n, 9, -34 + (t - 3) * 1.2 + 12 * (n - 1)); L = V(-2, 11, -46); } else if (t < 13) { P = V(-28 * n, 7, -26 + 10 * (n - 1)); L = V(3, 10, -45); } else if (t < 17.4) { P = V(20 - 6 * n, 11, 26 + 43 * (n - 1)); L = V(26, 12, -22); } else { P = V(-12, 9, 4 + 10 * n); L = V(0, 14, -54); } k = [0, 3, 9.3, 13, 17.4].some(c => t >= c && t < c + 0.08) ? 999 : 2.5; }
  else if (state === 'fall') { const w = clamp((stT - 21) / 3, 0, 1), u = w * w * (3 - 2 * w), n = cam.aspect < 1 ? 1 : 0; P = V(6 + Math.sin(stT * 0.1) * 5, lerp(5, 13, u), lerp(56, 64, u) + n * 14); L = V(lerp(6, 0, u), lerp(34, 27, u) + n * 6, -70); k = 5; }
  else if (state === 'eject') { const u = clamp((stT - 1.2) / 1.6, 0, 1), p = escape.position; P = mech.p.clone().add(V(-20, 20, 44)).lerp(p.clone().add(V(-7, 1, 15)), u); L = V(mech.p.x, 14, mech.p.z).lerp(p, clamp(stT * 1.2, 0, 1)); k = 5; }
  else if (state === 'laser' && !within) { P = mech.p.clone().add(V(-30, 10, 30)); L = V(mech.p.x + 4, 20, mech.p.z); k = 5; }
  else if (state === 'horn') { const a = -0.75 + stT * 0.12; P = win.p.clone().add(V(Math.sin(win.yaw + a) * 30, 9, Math.cos(win.yaw + a) * 30)); L = V(win.p.x, 12, win.p.z); k = pvp && stT < 0.05 ? 999 : 1.6; }
  else if (state === 'lost') { P = mech.p.clone().addScaledVector(to, -26).addScaledVector(side, 20).setY(12); L = V(mech.p.x, 9, mech.p.z).addScaledVector(to, 8); k = 1.5; }
  else if (within) { const sp = mech.vel.length() / N.mechSpeed; P = mech.p.clone().addScaledVector(to, 1.2); P.y += 21 + Math.abs(Math.cos(mech.walk)) * 0.5 * sp; L = V(tr.p.x, Math.max(tr.p.y, FEET) + (state === 'rip' ? 19.5 : 15), tr.p.z); k = 30; }
  else { P = mech.p.clone().addScaledVector(to, -34).addScaledVector(side, 15).setY(21); L = V(mech.p.x, 10, mech.p.z).addScaledVector(to, Math.min(d * 0.6, 40)).addScaledVector(side, 2); }
  if (state === 'intro' && stT < 0.05 || state === 'fall' && stT < 0.05 || state === 'title' || was !== within) { camP.copy(P); camL.copy(L); } camP.lerp(P, 1 - Math.exp(-k * dt)); camL.lerp(L, 1 - Math.exp(-k * 1.3 * dt)); shake = Math.max(0, shake - dt * 1.8);
  cam.position.copy(camP).add(tmp.set(R(shake), R(shake), R(shake))); cam.lookAt(camL); sky.position.copy(cam.position); moon.target.position.set((mech.p.x + tr.p.x) / 2, 5, (mech.p.z + tr.p.z) / 2); moon.position.copy(moon.target.position).add(tmp.set(-60, 90, 70)); U.m.value.copy(mech.p); U.k.value.copy(tr.p); if (tr.p.y < -14 || mission && state === 'intro' && stT < 5) U.k.value.set(9999, 0, 0);
  moveRain();
  fire.tick(dt); smoke.tick(dt);
  if (within && state !== 'rip') { cam.updateMatrixWorld(); eye.set(tr.p.x, Math.max(tr.p.y, FEET) + 13, tr.p.z).project(cam); const A = tr.st === 'slamUp' || tr.st === 'aim' || tr.st === 'charge' || tr.st === 'spinUp' || tr.st === 'spin';
    cockpit.draw({ T, fired, walk: Math.min(1, mech.vel.length() / N.mechSpeed), hull: mech.hp / N.mechHealth, name: foe.name.toUpperCase(), enemy: Math.max(0, tr.hp / foe.hp), hit: Math.exp(-mech.hitT * 1.5), reload: mech.cool / N.fireWait, won: state === 'won', heading: Math.atan2(Math.sin(mech.yaw), -Math.cos(mech.yaw)), rel: [tr.p.x - mech.p.x, tr.p.z - mech.p.z], dist: Math.round(d * 4), danger: A && state === 'fight', target: state === 'fight' && eye.z < 1 ? [(eye.x + 1) / 2 * innerWidth, (1 - eye.y) / 2 * innerHeight] : null }, dt); } fired = false;
  $('cool').style.width = mech.cool / N.fireWait * 100 + '%'; $('flash').style.opacity = U.flash.value * 0.12; const low = state === 'fight' && mech.hp < N.mechHealth * 0.34; $('hurt').style.opacity = Math.max(Math.exp(-mech.hitT * 3) * 0.8, low ? 0.3 + Math.sin(T * 5) * 0.12 : 0);
}
function finish(h, p) {
  const more = nextUp() >= 0, over = state === 'fall'; $('endH').textContent = h; $('endP').textContent = p; $('again').textContent = state === 'cryo' || state === 'tanks' || state === 'valkyrie' ? 'Start over' : over ? 'Watch again' : 'Battle again'; $('next').textContent = more || over ? 'Next mission' : 'Watch the ending';
  $('next').classList.toggle('hide', pvp || !['horn', 'rip', 'fall'].includes(state)); $('pick').classList.toggle('hide', !over && !$('next').classList.contains('hide')); $('end').classList.remove('hide'); $('hud').classList.add('hide');
}

let last = 0, slow = 0.016, loading = true; const G = window.IH = { auto: true, tick, mech, tr, get foe() { return foe; }, get mission() { return mission; }, keys, shoot, horn, begin, ending, beginFour, eject, get cryo() { return cryo; }, beginFive, beginLast, duck, get valk() { return valk; }, get tanks() { return tanks; }, get ambush() { return ambush; }, swapView, get within() { return within; }, hit: d => hurtMech(d, V(0, 0, 1)), get state() { return state; }, comp, render: () => draw(), playTwo, playPvp, shoot2, get quest() { return quest && { x: light.position.x, z: light.position.z, name: quest.q[0] }; }, get two() { return two; }, get duo() { return duo; }, get raid() { return raid; } };
renderer.setAnimationLoop(t => { if (!G.auto || loading) return; const dt = Math.min((t - last) / 1000 || 0.016, 0.05); last = t; tick(dt); G.render();
  slow = lerp(slow, dt, 0.03); // slow device: draw fewer pixels first, then skip the glow
  if (T > 4 && slow > 0.03 && (quality > 1 || bloom.enabled)) { if (quality > 1) quality = quality > 1.5 ? 1.5 : 1; else bloom.enabled = false; size(); slow = 0.016; } });

// ---- loading ---- builds the big places and gets the graphics chip ready, so nothing freezes in the middle of a mission. The bar shows steps that are really finished.
const wait = ms => new Promise(r => setTimeout(r, ms));
async function warm(g) { // get one place ready to draw: hide the harbor, prepare every material, draw it once
  if (g) { scene.add(g); g.visible = true; for (const o of above()) o.visible = false; }
  const hidden = []; if (g) g.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true; } });
  renderer.setRenderTarget(comp.renderTarget1); const p = renderer.compileAsync(scene, cam); renderer.setRenderTarget(null);
  await Promise.race([p, wait(6000)]); comp.render();
  for (const o of hidden) o.visible = false; if (g) { g.visible = false; for (const o of above()) o.visible = true; }
}
const bumpBy = k => shake = Math.max(shake, k);
G.ready = (async () => {
  const c = $('c'), steps = [['Making the harbor', () => warm(null)], ['Opening the breach', () => { breach ||= makeBreach({ fire, smoke, snd, bump: bumpBy }); return warm(breach.g); }], ['Growing the city', () => { cryo ||= makeCryo({ snd, say, bump: bumpBy }); }], ['Waking the Tripods', () => warm(cryo.g)], ['Driving in the tanks', () => warm(newTanks().g)], ['Landing the Emperor Pod', () => warm(newValk().g)]];
  $('loadN').textContent = `Your screen gets ${(c.width * c.height).toLocaleString('en-US')} pixels. The game draws them all again many times every second.`;
  for (let i = 0; i < steps.length; i++) { $('loadT').textContent = steps[i][0]; await wait(30); try { await steps[i][1](); } catch (e) { console.error(e); } $('loadF').style.width = (i + 1) / steps.length * 100 + '%'; }
  await wait(250); loading = false; $('load').classList.add('hide');
})();
