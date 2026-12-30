import * as THREE from "three";
"use strict";
// ---------- setup ----------
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const START_PEOPLE = 8.1e9;   // about 8.1 billion people live on Earth today
const MAX_PEOPLE = 10e9;

// ---------- sound ----------
let AC = null;
function boom(size) {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    const len = AC.sampleRate * (0.6 + size);
    const buf = AC.createBuffer(1, len, AC.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const src = AC.createBufferSource(); src.buffer = buf;
    const f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 300 + 500 / (1 + size);
    const g = AC.createGain(); g.gain.value = Math.min(1, 0.3 + size * 0.4);
    src.connect(f); f.connect(g); g.connect(AC.destination); src.start();
  } catch (e) {}
}
function blip(freq) {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.frequency.value = freq; g.gain.value = 0.08;
    g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + 0.25);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + 0.25);
  } catch (e) {}
}

// ---------- facts (real science) ----------
const FACTS = {
  Sun: "The Sun is a star. About 109 Earths could sit side by side across it.",
  Mercury: "Mercury is the closest planet to the Sun. One year there is only 88 days.",
  Venus: "Venus is the hottest planet, even hotter than Mercury, because its thick air traps heat.",
  Earth: "Earth is the only planet we know of with life. About 8 billion people live here.",
  Moon: "In real life the Moon is moving AWAY from Earth, about 4 centimeters every year. That is about as fast as your fingernails grow.",
  Mars: "Mars is red because its dirt has rust in it. It has two small moons, Phobos and Deimos.",
  Phobos: "Phobos is a real moon of Mars. Its name is Greek for FEAR. In real life it is slowly falling toward Mars and will break apart in about 50 million years.",
  Deimos: "Deimos is Mars's other moon. Its name means DREAD, a kind of fear.",
  Jupiter: "Jupiter is the biggest planet. About 1,300 Earths could fit inside it. It has more than 90 moons.",
  Saturn: "Saturn's rings are made of chunks of ice and rock. Saturn is so light for its size that it would float in a giant bathtub.",
  Uranus: "Uranus spins on its side, like a ball rolling around the Sun.",
  Neptune: "Neptune has the fastest winds in the solar system, faster than a jet plane.",
  Theia: "Theia is a real idea from science. Scientists think a planet about the size of Mars crashed into Earth about 4.5 billion years ago, and the pieces made our Moon. In this game, Earth wakes up and eats it.",
  Asteroid: "An asteroid about 10 kilometers wide hit Earth 66 million years ago. It ended the age of the dinosaurs.",
  Monster: "Patrica, the 8-armed monster. She is made up for the game. She makes moons and throws them.",
  ThrownMoon: "A moon made by Patrica. It wakes up when it is thrown, then goes back to sleep.",
  Planet: "A planet made by you, the god of this universe.",
  Gate: "The humans built this gate. It holds a wormhole: a tunnel through space. Wormholes are a real idea from Albert Einstein's math, but nobody has ever found one.",
  Vegas: "Vegas formed from the ring of pieces left when the Moon smashed into Earth. Its thin ring is made of little moon asteroids. Scientists think our real Moon formed the same way, from the pieces of Theia's crash.",
  EarthRing: "Earth has a ring of rock pieces from the crash. Scientists found clues that real Earth may have had a ring about 466 million years ago.",
  AngryMoon: "The Angry Moon came from Vegas IV, light years away. A light year is how far light travels in one year: about 9.5 trillion kilometers.",
  Rogue: "A rogue planet has no star. Scientists think there may be billions of them drifting through our galaxy in the dark.",
  DeathMoon: "A moon the humans built. It shoots lasers out of its mouth, strong enough to destroy a whole gas giant and its moons.",
  FriendMoon: "The Friend Moons are giant friend moons the KBS humans built. Each is as big as Jupiter.",
  Enterprise: "KBS Enterprise ships. Big KBS cruisers. The Earth humans used the Friend Planet to shoot them on purpose.",
  FriendHole: "A Friend Hole: a black hole the KBS people sent to Earth as revenge. They stack around Earth, destroy it, then leave. In real life black holes do not take sides.",
  Portal: "The Portal Plucker: a portal opens next to a planet, a giant fist comes out, punches it, grabs it, and pulls it back through the portal. Gone forever.",
  GammaRay: "A gamma ray burst is the brightest explosion in the universe. When a giant star collapses into a black hole, it fires a beam of energy stronger than what the Sun will make in its whole life. Real bursts are random: no one knows where the next one will come from.",
  BlackHole: "A black hole pulls so hard that nothing can escape, not even light. In real life nothing could destroy one. In this game the world's strongest laser can.",
  NewMoon: "A moon made by you. Real moons are held in orbit by the pull of their planet's gravity."
};

// ---------- world ----------
let bodies = [], particles = [], debris = [];
let earth = null, people = START_PEOPLE, cities = [], craters = [];
let shield = 0, paused = false, nextId = 1, t = 0;
let customPlanets = 0;

function makeBody(o) {
  const b = Object.assign({
    id: nextId++, name: "?", r: 10, color: "#888", parent: null, dist: 0, angle: rand(0, 6.28), speed: 0,
    x: 0, y: 0, awake: false, eye: 0, state: "orbit", vx: 0, vy: 0, kind: "planet", fact: "", rings: false,
    face: 0, timer: 0, holdMoon: null, huntSpeed: 10, sleepAt: 0, dead: false
  }, o);
  bodies.push(b);
  placeOnOrbit(b);
  return b;
}
function placeOnOrbit(b) {
  if (!b.parent) { if (b.dist) { b.x = Math.cos(b.angle) * b.dist; b.y = Math.sin(b.angle) * b.dist; } return; }
  b.x = b.parent.x + Math.cos(b.angle) * b.dist;
  b.y = b.parent.y + Math.sin(b.angle) * b.dist;
}
function byName(n) { return bodies.find(b => b.name === n && !b.dead); }

function newWorld() {
  if (typeof clearSaga === "function" && bodies.length) clearSaga();
  bodies = []; particles = []; debris = []; craters = []; cities = []; pluckers = []; shots = []; enterpriseSagaStarted = false; friendHolesRunning = false;
  shield = 0; people = START_PEOPLE; customPlanets = 0; doomRunning = false; wormholeBusy = false;
  const sun = makeBody({ name: "Sun", r: 60, color: "#ffcc33", kind: "star", dist: 0, angle: 0 });
  sun.x = 0; sun.y = 0;
  makeBody({ name: "Mercury", r: 6, color: "#a8a29a", dist: 130, speed: 0.20, fact: FACTS.Mercury });
  makeBody({ name: "Venus", r: 11, color: "#e8c27a", dist: 185, speed: 0.15, fact: FACTS.Venus });
  earth = makeBody({ name: "Earth", r: 12, color: "#2f7de0", dist: 255, speed: 0.12, fact: FACTS.Earth, huntSpeed: 0 });
  makeBody({ name: "Moon", r: 4, color: "#cfcfcf", kind: "moon", parent: earth, dist: 30, speed: 0.9, fact: FACTS.Moon, huntSpeed: 7 });
  const mars = makeBody({ name: "Mars", r: 9, color: "#d0552c", dist: 340, speed: 0.09, fact: FACTS.Mars, huntSpeed: 16 });
  makeBody({ name: "Phobos", r: 2.6, color: "#9b8b7a", kind: "moon", parent: mars, dist: 16, speed: 2.2, fact: FACTS.Phobos, huntSpeed: 22 });
  makeBody({ name: "Deimos", r: 2, color: "#b3a28f", kind: "moon", parent: mars, dist: 24, speed: 1.4, fact: FACTS.Deimos, huntSpeed: 22 });
  const jup = makeBody({ name: "Jupiter", r: 34, color: "#d9a066", dist: 540, speed: 0.05, fact: FACTS.Jupiter, huntSpeed: 11, bands: true });
  for (let i = 0; i < 4; i++) makeBody({ name: ["Io", "Europa", "Ganymede", "Callisto"][i], r: 3, color: ["#e8d36a", "#d8cfc0", "#a39a8c", "#7d7468"][i], kind: "moon", parent: jup, dist: 48 + i * 10, speed: 1.6 - i * 0.3, fact: "One of Jupiter's four biggest moons. Galileo found them in 1610 with an early telescope.", huntSpeed: 18 });
  makeBody({ name: "Saturn", r: 28, color: "#e3cf8f", dist: 730, speed: 0.035, fact: FACTS.Saturn, rings: true, huntSpeed: 11, bands: true });
  makeBody({ name: "Uranus", r: 18, color: "#9fe3e6", dist: 900, speed: 0.025, fact: FACTS.Uranus, huntSpeed: 11, tilt: true });
  makeBody({ name: "Neptune", r: 17, color: "#3f6fe0", dist: 1050, speed: 0.02, fact: FACTS.Neptune, huntSpeed: 11 });
  for (let i = 0; i < 6; i++) addCity(true);
  // asteroid belt dust
  belt = [];
  for (let i = 0; i < 260; i++) belt.push({ a: rand(0, 6.28), d: rand(400, 470), s: rand(0.03, 0.05), r: rand(0.6, 1.8) });
  cam.x = earth.x; cam.y = earth.y; cam.z = 1.4;
  updatePop();
}
let belt = [];

function addCity(silent) {
  if (!earth || earth.dead) return false;
  cities.push({ a: rand(0, 6.28), f: rand(0.15, 0.85), s: rand(0.7, 1.2) });
  if (!silent) people = Math.min(MAX_PEOPLE, people + 0.5e9);
  updatePop();
  return true;
}

// ---------- tools ----------
let mode = "look", tool = null;
const PANELS = {
  build: [
    ["city", "City", "Tap Earth to build a city. Each city adds people."],
    ["shield", "Earth Shield", null],
    ["planet", "New Planet", "Tap empty space to make a planet there."],
    ["moon", "New Moon", "Tap a planet to give it a new moon."],
    ["gate", "Friend Gate", "Tap empty space near Earth. The humans will build a gate there."],
    ["deathmoon", "Death Moon", null],
    ["newearth", "Rebuild Earth", null]
  ],
  summon: [
    ["fear", "Fear (Phobos)", null],
    ["asteroid", "Asteroid", null],
    ["theia", "Theia", null],
    ["angry", "Angry Moon", null],
    ["gamma", "Gamma Ray Burst", null],
    ["plucker", "Portal Plucker", null],
    ["friendholes", "Friend Holes War", null],
    ["seeyou", "Humans See You", "The humans find out a god is watching and build the Striker Titan."],
    ["monster", "Patrica", "Tap empty space to summon Patrica, the 8-armed monster."]
  ],
  powers: [
    ["wake", "Wake Up", "Tap a planet or moon to wake it up. It will head for Earth."],
    ["sleep", "Put to Sleep", "Tap an awake planet or moon to put it back to sleep."],
    ["erase", "Erase", "Tap anything to erase it."],
    ["lift", "Lift", "Tap a planet, then tap where you want to move it."],
    ["pinch", "Pinch", "Tap two planets to pinch them together into one."],
    ["spin", "Spin", "Tap a planet to speed up its spin. Tap again to slow it down."],
    ["follow", "Follow", "Tap a planet, then draw a path. The planet will follow it."],
    ["paint", "Paint", "Pick a color, then tap a planet."],
    ["theme", "Earth Theme", "Pick a theme for Earth: desert, ice, or jungle."],
    ["makeSun", "Make a Sun", "Tap a planet to turn it into a new sun."],
    ["makeMoon", "Make a Moon", "Tap a planet next to another planet to make it that planet&#39;s moon."],
    ["makeBH", "Make a Black Hole", "Tap a planet to turn it into a black hole."],
    ["rename", "Rename", "Tap anything to give it a new name."],
    ["physics", "Physics On/Off", "Turn the crash physics on or off. When on, planets that touch each other explode."]
  ]
};
document.querySelectorAll("#bottom button").forEach(btn => btn.addEventListener("click", () => setMode(btn.dataset.mode)));
function setMode(m) {
  if (m === "doom") { startDoomsday(); return; }
  mode = m; tool = null;
  document.querySelectorAll("#bottom button").forEach(b => b.classList.toggle("on", b.dataset.mode === m));
  const panel = $("panel");
  panel.innerHTML = "";
  if (PANELS[m]) {
    panel.style.display = "flex";
    for (const [id, label] of PANELS[m]) {
      const b = document.createElement("button");
      b.textContent = label; b.dataset.tool = id;
      b.addEventListener("click", () => chooseTool(id));
      panel.appendChild(b);
    }
    hint("Pick what to " + (m === "build" ? "build" : m === "summon" ? "summon" : "do") + ".");
  } else {
    panel.style.display = "none";
    hint("Tap anything to learn about it.");
  }
  hideCard();
}
function chooseTool(id) {
  const all = [...PANELS.build, ...PANELS.summon, ...PANELS.powers];
  const def = all.find(x => x[0] === id);
  document.querySelectorAll("#panel button").forEach(b => b.classList.toggle("on", b.dataset.tool === id));
  blip(660);
  // instant tools
  if (id === "shield") { if (earth.dead) { hint("Earth is gone. Rebuild Earth first."); return; } shield = 1; hint("Earth has a shield. It can stop one hit."); return; }
  if (id === "newearth") { rebuildEarth(); return; }
  if (id === "fear") { summonFear(); return; }
  if (id === "asteroid") { summonAsteroid(); return; }
  if (id === "theia") { summonTheia(); return; }
  if (id === "angry") { startAngryMoon(); return; }
  if (id === "gamma") { fireGammaRayBurst(); return; }
  if (id === "plucker") { startPlucker(); return; }
  if (id === "friendholes") { startFriendHoles(); return; }
  if (id === "seeyou") { startStrikerTitan(); return; }
  if (id === "physics") { physicsOn = !physicsOn; hint("Crash physics is " + (physicsOn ? "ON. Planets that touch explode." : "OFF. Planets pass through each other.")); return; }
  if (id === "paint") { const palette = ["#7fd36b", "#c46be0", "#e06b8f", "#6be0c9", "#e0b16b", "#8f9bff", "#ffe27a", "#d9d9d9"]; paintColor = palette[(palette.indexOf(paintColor) + 1) % palette.length]; hint("Paint color: " + paintColor + ". Tap a planet. Tap Paint again to pick a new color."); }
  if (id === "deathmoon") { if (earth.dead || world !== "home") { hint("There are no humans to build it."); return; } buildDeathMoon(); hint("The humans built a Death Moon. It shoots lasers out of its mouth."); return; }
  tool = id;
  hint(def[2]);
}

function tap(p, hitArg) {
  if (godDead) return;
  if (pilotMode && hitArg && hitArg !== strikerBody) { fireAntimatterAt(hitArg); return; }

  const hit = hitArg !== undefined ? hitArg : null;
  if (mode === "look" || !tool) {
    if (hit) showCard(hit); else hideCard();
    return;
  }
  if (!tool && hit && hit.friendPlanet && world === "kbs") { launchFriendMoons(hit); return; }
  switch (tool) {
    case "city":
      if (hit === earth) { addCity(); blip(880); sparkle(earth.x, earth.y, "#ffe27a"); hint("City built. People: " + fmtPeople(people)); }
      else hint(earth.dead ? "Earth is gone. Rebuild Earth first." : "Tap on Earth to build a city.");
      break;
    case "planet": {
      if (hit) { hint("Tap empty space, not on top of something."); break; }
      const d = Math.hypot(p.x, p.y);
      if (d < 100) { hint("Too close to the Sun. It would melt."); break; }
      customPlanets++;
      const colors = ["#7fd36b", "#c46be0", "#e06b8f", "#6be0c9", "#e0b16b", "#8f9bff"];
      makeBody({ name: "Planet " + customPlanets, r: rand(8, 22), color: colors[customPlanets % colors.length], dist: d, angle: Math.atan2(p.y, p.x), speed: 0.12 * Math.pow(255 / d, 1.5), fact: FACTS.Planet, huntSpeed: 12, bands: Math.random() < 0.5, rings: Math.random() < 0.3 });
      blip(520); sparkle(p.x, p.y, "#ffffff");
      break;
    }
    case "moon":
      if (hit && (hit.kind === "planet" || hit.kind === "star") && hit.kind !== "star") {
        const n = bodies.filter(b => b.parent === hit).length;
        makeBody({ name: hit.name + " moon " + (n + 1), r: rand(2.5, 4.5), color: "#d8d8d8", kind: "moon", parent: hit, dist: hit.r + 12 + n * 7, speed: rand(0.8, 1.6), fact: FACTS.NewMoon, huntSpeed: 14 });
        blip(720);
      } else hint("Tap a planet to give it a moon.");
      break;
    case "gate":
      if (hit) { hint("Tap empty space."); break; }
      setMode("look"); buildGate(p);
      break;
    case "monster":
      if (hit) { hint("Tap empty space."); break; }
      summonMonster(p);
      break;
    case "wake":
      if (hit && hit !== earth && hit.kind !== "star" && hit.kind !== "monster" && hit.kind !== "gate") { release(hit); wake(hit); }
      else hint(hit === earth ? "Earth cannot attack itself." : "Tap a planet or moon.");
      break;
    case "sleep":
      if (hit && hit.kind === "star" && hit.awake) { hit.awake = false; blip(330); hint(hit.name + " went back to sleep. KBS Earth is safe for now."); }
      else if (hit && hit.awake) { sleep(hit); blip(330); } else hint("Tap something that is awake. Awake things have open eyes.");
      break;
    case "erase":
      if (hit && hit.kind !== "star") {
        burst(hit.x, hit.y, hit.color, 30, hit.r);
        if (hit === earth) destroyEarth("You erased Earth.");
        else removeBody(hit);
        boom(0.3);
      } else if (hit) hint("The Sun is too big to erase. Even a god has limits.");
      break;
    case "lift":
      if (!liftPick) { if (hit && hit.kind !== "star" && hit.kind !== "monster" && hit.kind !== "gate") { liftPick = hit; hint("Now tap where you want " + hit.name + " to go."); blip(900); } else if (hit) hint("That cannot be lifted."); else hint("Tap a planet first."); }
      else { liftPick.state = "orbit"; liftPick.parent = null; liftPick.dist = Math.hypot(p.x, p.y); liftPick.angle = Math.atan2(p.y, p.x); liftPick.speed = 0.12 * Math.pow(255 / Math.max(80, liftPick.dist), 1.5); liftPick.x = p.x; liftPick.y = p.y; sparkle(p.x, p.y, "#ffe27a"); blip(700); hint("Lifted " + liftPick.name + " to the new spot."); liftPick = null; }
      break;
    case "pinch":
      if (!pinchPick) { if (hit && hit.kind !== "star") { pinchPick = hit; hint("Now tap another planet to pinch " + hit.name + " into it."); blip(900); } else hint("Tap a planet first."); }
      else { if (!hit || hit.kind === "star" || hit === pinchPick) { hint("Tap a different planet."); break; } const nr = Math.sqrt(hit.r * hit.r + pinchPick.r * pinchPick.r); hit.r = Math.min(80, nr); burst(hit.x, hit.y, hit.color, 50, hit.r); removeBody(pinchPick); hint(pinchPick.name + " and " + hit.name + " joined together."); boom(0.5); pinchPick = null; }
      break;
    case "spin":
      if (hit) { hit.speed = (hit.speed || 0.1) * (hit.spinBoost ? 0.3 : 3); hit.spinBoost = !hit.spinBoost; hint(hit.name + " is now spinning " + (hit.spinBoost ? "faster" : "slower") + "."); blip(660); }
      else hint("Tap a planet.");
      break;
    case "follow":
      if (!followPick) { if (hit && hit.kind !== "star") { followPick = hit; followPath = []; hint("Now drag your finger to draw a path for " + hit.name + "."); blip(900); } else hint("Tap a planet first."); }
      else { followPath.push({ x: p.x, y: p.y }); if (followPath.length >= 1) { followPick.state = "followPath"; followPick.pathIdx = 0; followPick.path = followPath; followPick.parent = null; hint(followPick.name + " is following your path."); followPick = null; followPath = []; } }
      break;
    case "paint":
      if (hit) { hit.color = paintColor; hit.earthKey = ""; sparkle(hit.x, hit.y, paintColor); hint(hit.name + " is now " + paintColor + "."); blip(540); }
      else hint("Tap a planet.");
      break;
    case "theme":
      if (hit === earth) { earth.theme = (earth.theme === "desert") ? "ice" : (earth.theme === "ice") ? "jungle" : (earth.theme === "jungle") ? "normal" : "desert"; earthThemeKey++; hint("Earth is now " + earth.theme + "."); blip(540); }
      else if (hit) hint("Earth themes only work on Earth."); else hint("Tap Earth.");
      break;
    case "makeSun":
      if (hit && hit !== earth && hit.kind !== "star" && hit.kind !== "monster" && hit.kind !== "gate") { hit.kind = "star"; hit.baseR = hit.r = Math.max(hit.r, 30); hit.color = "#ffcc33"; dropMesh(hit.id); sparkle(hit.x, hit.y, "#ffe27a"); boom(0.6); hint(hit.name + " is now a sun."); }
      else if (hit) hint("That cannot become a sun."); else hint("Tap a planet.");
      break;
    case "makeMoon":
      if (hit && hit !== earth && hit.kind === "planet") { const near = bodies.filter(x => x !== hit && !x.dead && x.kind === "planet"); let best = null, bd = 1e9; for (const x of near) { const d = Math.hypot(x.x - hit.x, x.y - hit.y); if (d < bd) { bd = d; best = x; } } if (best) { hit.kind = "moon"; hit.parent = best; hit.dist = Math.max(best.r + hit.r + 4, bd); hit.angle = Math.atan2(hit.y - best.y, hit.x - best.x); hit.speed = 1.2; hint(hit.name + " is now a moon of " + best.name + "."); blip(720); } else hint("No nearby planet to orbit."); }
      else hint("Tap a planet.");
      break;
    case "makeBH":
      if (hit && hit !== earth && hit.kind !== "star" && hit.kind !== "monster" && hit.kind !== "gate") { hit.kind = "blackhole"; hit.color = "#000000"; dropMesh(hit.id); sparkle(hit.x, hit.y, "#ff9a30"); boom(0.6); hint(hit.name + " is now a black hole."); }
      else if (hit) hint("That cannot become a black hole."); else hint("Tap a planet.");
      break;
    case "rename":
      if (hit) { const nm = prompt("New name for " + hit.name + ":", hit.name); if (nm && nm.trim()) { hit.name = nm.trim(); hint("Renamed to " + hit.name + "."); blip(540); } }
      else hint("Tap anything.");
      break;
  }
}

function removeBody(b) {
  b.dead = true;
  release(b);
  if (b.grabs) { for (const g of b.grabs) { g.b.grabber = null; g.b.awake = false; g.b.state = "return"; } b.grabs = []; }
  for (const c of bodies) if (c.parent === b && !c.dead) { // orphaned moons now circle the Sun
    c.parent = null; c.dist = Math.hypot(c.x, c.y); c.angle = Math.atan2(c.y, c.x); c.speed = 0.12 * Math.pow(255 / Math.max(c.dist, 80), 1.5);
  }
}

// ---------- waking / sleeping ----------
function wake(b, quiet) {
  if (earth.dead) { hint("Earth is gone. Nothing to attack."); return; }
  b.awake = true; b.state = "hunt"; b.vx = 0; b.vy = 0;
  if (!quiet) { hint(b.name + " has awakened. It is heading to Earth."); boom(0.1); }
}
function sleep(b) {
  b.awake = false;
  release(b);
  if (b.kind === "thrown") { b.state = "drift"; return; }
  b.state = "return";
}

// ---------- summons ----------
function summonFear() {
  const ph = byName("Phobos");
  if (!ph) { hint("Phobos is gone. Fear cannot be summoned."); return; }
  if (earth.dead) { hint("Earth is gone. Rebuild Earth first."); return; }
  ph.huntSpeed = 26;
  wake(ph, true);
  hint("You summoned FEAR. Phobos has left Mars and is heading for Earth.");
  showCard(ph);
  flyTo(ph.x, ph.y, 1.6);
  boom(0.15);
}
function summonAsteroid() {
  if (earth.dead) { hint("Earth is gone. Rebuild Earth first."); return; }
  const a = rand(0, 6.28);
  const b = makeBody({ name: "Asteroid", r: 3.5, color: "#8a7a6a", kind: "asteroid", dist: 0, fact: FACTS.Asteroid, huntSpeed: 45 });
  b.x = earth.x + Math.cos(a) * 260; b.y = earth.y + Math.sin(a) * 260;
  b.awake = false; b.state = "hunt"; b.rocky = true;
  hint("An asteroid is coming for Earth.");
  flyTo(earth.x, earth.y, 1.2);
}
let theiaBusy = false;
async function summonTheia() {
  if (earth.dead) { hint("Earth is gone. Rebuild Earth first."); return; }
  if (byName("Theia") || theiaBusy) { hint("Theia is already coming."); return; }
  theiaBusy = true;
  const a = Math.atan2(earth.y, earth.x) + 0.9;
  const th = makeBody({ name: "Theia", r: 9, color: "#b0785a", kind: "planet", dist: 0, fact: FACTS.Theia, huntSpeed: 13 });
  th.x = earth.x + Math.cos(a) * 320; th.y = earth.y + Math.sin(a) * 320;
  th.awake = true; th.state = "hunt";
  boom(0.8);
  await story(["Theia is heading to Earth.", "It is coming to destroy all of Earth.", "Everyone on Earth is sad."], 1700);
  flyTo((earth.x + th.x) / 2, (earth.y + th.y) / 2, 1.2);
  hint("Theia is heading to Earth. Everyone is sad.");
  theiaBusy = false;
}
function earthEats(b) {
  burst(b.x, b.y, b.color, 70, 20); boom(1.4); shake = 14;
  b.dead = true;
  earth.chomp = 1;
  hint("Earth woke up and ate Theia. Everyone on Earth is happy again.");
  makeEarthRing();
  setTimeout(() => { earth.faceOn = false; }, 4000);
}
function summonMonster(p) {
  makeBody({ name: "Patrica", r: 16, color: "#7b2fb0", kind: "monster", dist: Math.hypot(p.x, p.y), angle: Math.atan2(p.y, p.x), speed: 0.01, fact: FACTS.Monster, awake: true, eye: 1, timer: 2 });
  boom(0.4); burst(p.x, p.y, "#c77dff", 40, 20);
  hint("Patrica has arrived. She makes moons and throws them.");
}

// ---------- impacts ----------
function impact(b) {
  if (earth.dead) return;
  if (b.name === "Theia") { earthEats(b); return; }
  const ang = Math.atan2(b.y - earth.y, b.x - earth.x);
  if (shield > 0) {
    shield = 0;
    burst(b.x, b.y, "#6ff", 40, 10); boom(0.4);
    hint("The shield stopped " + b.name + ". The shield is broken now.");
    if (b.kind === "asteroid" || b.kind === "thrown") { burst(b.x, b.y, b.color, 20, b.r); b.dead = true; return; }
    b.x = earth.x + Math.cos(ang) * (earth.r + b.r + 40); b.y = earth.y + Math.sin(ang) * (earth.r + b.r + 40);
    sleep(b);
    return;
  }
  const big = b.r >= earth.r * 0.9;
  if (big) {
    burst(earth.x, earth.y, "#ff9a3c", 120, 40); flash(1); shake = 30; boom(2);
    destroyEarth(b.name + " crashed into Earth and destroyed it.", b);
    sleep(b);
    return;
  }
  let loss = 0.1e9;
  if (b.name === "Moon") loss = 3.6e9;
  else if (b.name === "Phobos") loss = 1.2e9;
  else if (b.kind === "asteroid") loss = 0.3e9;
  else if (b.kind === "moon") loss = 0.8e9;
  else if (b.kind === "planet") loss = 4e9;
  people = Math.max(0, people - loss);
  craters.push({ a: ang, f: 0.75, s: Math.min(1, b.r / 5) });
  // cities near the impact are lost
  cities = cities.filter(c => Math.abs(angDiff(c.a, ang)) > 0.5 + b.r * 0.05);
  burst(b.x, b.y, "#ffb347", 60 + b.r * 8, b.r * 3); flash(Math.min(1, 0.3 + b.r / 8)); shake = 8 + b.r * 2; boom(b.r / 4);
  b.dead = true;
  for (let i = 0; i < 6; i++) debris.push({ x: b.x, y: b.y, vx: rand(-8, 8), vy: rand(-8, 8), r: rand(0.5, 1.5), life: 6 });
  updatePop();
  if (b.name === "Moon" || b.name === "Vegas") makeEarthRing();
  if (b.name !== "Moon") hint(b.name + " hit Earth. About " + fmtPeople(loss) + " people lost.");
}
// ---------- Earth's ring and the new moon Vegas ----------
function makeEarthRing() {
  earth.ringAmt = 1; earth.ringTime = 0;
  if (!byName("Vegas") && !byName("Moon")) setTimeout(() => hint("The pieces made a ring around Earth. Watch: they will come together into a new moon. " + FACTS.EarthRing), 3500);
}
function ringUpdate(dt) {
  if (!earth.ringAmt || earth.dead) return;
  earth.ringTime += dt;
  if (earth.ringTime > 18 && !byName("Vegas") && !byName("Moon") && world === "home") makeVegas();
  if (earth.sagaAt && t > earth.sagaAt && !doomRunning && !sagaRunning && world === "home") { earth.sagaAt = 0; startAngryMoon(); }
}
function makeVegas() {
  const v = makeBody({ name: "Vegas", r: 4.5, color: "#bfe3ff", kind: "moon", parent: earth, dist: 36, speed: 0.8, fact: FACTS.Vegas, huntSpeed: 7, rings: true, thinRing: true, ringCol: "#b8b2a8" });
  earth.ringAmt = 0.45; if (!earth.sagaDone && !sagaRunning) earth.sagaAt = t + 20;
  sparkle(v.x, v.y, "#bfe3ff"); blip(660);
  hint("The pieces came together. Earth has a new moon called Vegas. Its thin ring is made of little moon asteroids.");
  return v;
}
// ---------- Angry Moon, Death Moons and black holes (Patrick's story, Dec 22) ----------
let sagaRunning = false, sagaId = 0, beams = [];
const sagaOk = id => id === sagaId && world === "home" && !earth.dead;
function edgePoint(dist) { const a = Math.atan2(earth.y, earth.x) + rand(-1.2, 1.2); return { x: earth.x + Math.cos(a) * dist, y: earth.y + Math.sin(a) * dist }; }
function buildDeathMoon() {
  const n = bodies.filter(b => b.kind === "deathmoon" && !b.dead).length;
  const m = makeBody({ name: "Death Moon " + (n + 1), r: 5, color: "#6c7280", kind: "deathmoon", parent: earth, dist: 48 + (n % 3) * 9, angle: n * 2.1, speed: 0.5, fact: FACTS.DeathMoon, huntSpeed: 7, faceMap: "death", faceEye: 1, cool: rand(0, 0.5) });
  sparkle(m.x, m.y, "#9fffb0"); blip(500);
  return m;
}
function fireBeam(from, to, w, col, life) { beams.push({ x1: from.x, y1: from.y, x2: to.x, y2: to.y, w, col, life, max: life, from, to }); }
function laserKill(tg) {
  burst(tg.x, tg.y, tg.color, 40 + tg.r * 4, tg.r * 2); boom(Math.min(1.5, tg.r / 10));
  const kids = bodies.filter(c => c.parent === tg && !c.dead);
  tg.dead = true; release(tg);
  for (const c of kids) { c.dead = true; burst(c.x, c.y, c.color, 20, 4); }
  if (tg.bands && !earth.saidGiant) { earth.saidGiant = true; hint("The Death Moon's laser destroyed a whole gas giant. Not even its moons were left."); }
}
function deathMoonUpdate(dt) {
  for (const bm of beams) { bm.life -= dt; if (bm.from && !bm.from.dead) { bm.x1 = bm.from.x; bm.y1 = bm.from.y; } if (bm.to && !bm.to.dead) { bm.x2 = bm.to.x; bm.y2 = bm.to.y; } }
  beams = beams.filter(bm => bm.life > 0);
  if (earth.dead || world !== "home") return;
  const targets = bodies.filter(b => !b.dead && (b.rogue || b.name === "Angry Moon"));
  for (const m of bodies) {
    if (m.kind !== "deathmoon" || m.dead) continue;
    m.cool -= dt;
    if (m.cool > 0) continue;
    let best = null, bd = 520;
    for (const tg of targets) { if (tg.dead) continue; const d = Math.hypot(tg.x - m.x, tg.y - m.y); if (d < bd) { bd = d; best = tg; } }
    if (!best) continue;
    m.cool = 0.9; m.chomp = 0.4;
    fireBeam(m, best, 1.4, "#66ff88", 0.35); blip(1200);
    laserKill(best);
  }
  for (const m of bodies) if (m.kind === "deathmoon" && m.chomp) m.chomp = Math.max(0, m.chomp - dt);
  for (const bh of bodies) if (bh.kind === "blackhole" && !bh.dead && Math.random() < 0.6) {
    const a = rand(0, 6.28), d = bh.r * rand(3, 6);
    particles.push({ x: bh.x + Math.cos(a) * d, y: bh.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 0.9, vy: -Math.sin(a) * d * 0.9, life: 1, max: 1, col: "#ffae42", r: 1 });
  }
}
async function startAngryMoon() {
  if (sagaRunning) { hint("The Angry Moon is already here."); return; }
  if (doomRunning) { hint("Wait for doomsday to finish first."); return; }
  if (world !== "home") { hint("The Angry Moon only comes to the home solar system."); return; }
  if (earth.dead) { hint("Earth is gone. Rebuild Earth first."); return; }
  sagaRunning = true; const id = ++sagaId; earth.sagaAt = 0; earth.saidGiant = false; earth.sagaDone = true;
  setMode("look");
  try {
    const prey = byName("Vegas") || byName("Moon");
    if (prey) { prey.awake = true; flyTo(prey.x, prey.y, 3); hint(prey.name + " woke up, but it is not moving."); boom(0.2); await sleepMs(3500); if (!sagaOk(id)) return; }
    await story(["Something is coming from Vegas IV.", "Light years away."], 2000);
    if (!sagaOk(id)) return;
    const p0 = edgePoint(420);
    const am = makeBody({ name: "Angry Moon", r: 6, color: "#a39490", kind: "moon", dist: 0, fact: FACTS.AngryMoon, huntSpeed: 4, awake: true, eye: 1, faceMap: "star", faceEye: 1 });
    am.x = p0.x; am.y = p0.y;
    if (prey && !prey.dead) { am.state = "seek"; am.target = prey; am.seekSpeed = 55; } else am.state = "hunt";
    hint("The Angry Moon is here, and it is attacking.");
    boom(0.8);
    for (let i = 0; i < 600 && am.state === "seek" && !am.dead && sagaOk(id); i++) { flyTo((am.x + earth.x) / 2, (am.y + earth.y) / 2, 1.2); await sleepMs(100); }
    if (!sagaOk(id)) return;
    flyTo(earth.x, earth.y, 2.5);
    await sleepMs(1200); if (!sagaOk(id)) return;
    for (let i = 0; i < 3; i++) buildDeathMoon();
    hint("The humans built their own moons: the Death Moons. They shoot lasers right out of their mouths.");
    await waitUntil(() => am.dead || !sagaOk(id));
    if (!sagaOk(id)) return;
    await sleepMs(2500); if (!sagaOk(id)) return;
    await story(["10,000,000,000 planets are waking up.", "They are coming towards us."], 2000);
    if (!sagaOk(id)) return;
    flyTo(earth.x, earth.y, 0.45);
    const cols = ["#7fd36b", "#c46be0", "#e06b8f", "#6be0c9", "#e0b16b", "#8f9bff", "#d9a066", "#e3cf8f"];
    for (let i = 0; i < 16; i++) {
      if (!sagaOk(id)) return;
      const giant = i % 3 === 0, q = edgePoint(rand(650, 900));
      const isVegasIV = (i === 0);
      const rp = makeBody({ name: isVegasIV ? "Vegas IV" : (giant ? "Rogue Gas Giant" : "Rogue Planet"), r: isVegasIV ? 36 : (giant ? rand(20, 28) : rand(8, 14)), color: isVegasIV ? "#d85a5a" : cols[i % cols.length], dist: 0, fact: isVegasIV ? "Vegas IV: the giant home world the Angry Moon came from. It woke up and came after Earth. The Death Moons destroyed it." : FACTS.Rogue, huntSpeed: isVegasIV ? 22 : 24, bands: isVegasIV || giant, rogue: true, awake: true, eye: 1 });
      rp.x = q.x; rp.y = q.y; rp.state = "hunt";
      if (giant) for (let k = 0; k < 2; k++) makeBody({ name: "Rogue moon", r: 3, color: "#cfc6b8", kind: "moon", parent: rp, dist: rp.r + 10 + k * 7, speed: 1.2, fact: FACTS.Rogue, rogueMoon: true });
      hint("Planets waking up: 10,000,000,000. The Death Moons are firing.");
      await sleepMs(900);
    }
    await waitUntil(() => !bodies.some(b => b.rogue && !b.dead) || !sagaOk(id));
    if (!sagaOk(id)) return;
    hint("The Death Moons stopped the planets.");
    await sleepMs(2500); if (!sagaOk(id)) return;
    await story(["But black holes are coming.", "And they look angry."], 2000);
    if (!sagaOk(id)) return;
    const holes = [];
    for (let i = 0; i < 2; i++) {
      const q = edgePoint(480 + i * 60);
      const bh = makeBody({ name: "Black Hole", r: 11, color: "#000000", kind: "blackhole", dist: 0, fact: FACTS.BlackHole, huntSpeed: 16, awake: true, eye: 1, faceMap: "star", faceEye: 1 });
      bh.x = q.x; bh.y = q.y; bh.state = "hunt"; holes.push(bh);
    }
    boom(1.2); flyTo(earth.x, earth.y, 0.8);
    hint("The Death Moon lasers cannot hurt black holes. Nothing can escape them, not even light.");
    await sleepMs(7000); if (!sagaOk(id)) return;
    await story(["There's only one way to stop it."], 2000);
    if (!sagaOk(id)) return;
    for (const bh of holes) {
      if (bh.dead) continue;
      hint("The humans are firing the world's strongest laser.");
      flyTo((bh.x + earth.x) / 2, (bh.y + earth.y) / 2, 1.3);
      fireBeam(earth, bh, 5, "#ff3cf0", 2.2); boom(1.5); shake = 20;
      await sleepMs(1800);
      burst(bh.x, bh.y, "#ffae42", 160, 40); burst(bh.x, bh.y, "#ffffff", 80, 30); flash(1); boom(2);
      bh.dead = true;
      await sleepMs(1200);
    }
    if (!sagaOk(id)) return;
    hint("The world's strongest laser destroyed the black holes.");
    flyTo(earth.x, earth.y, 2);
    await sleepMs(2500);
    await story(["Who knows what's coming next?"], 2500);
    showCard({ name: "Science check", fact: FACTS.BlackHole });
    // After the humans fought back so hard, the other planets are scared of Earth.
    for (const pl of bodies) {
      if (pl.dead || pl === earth || pl.parent || !["planet"].includes(pl.kind) || pl.kind === "star") continue;
      pl.state = "flee"; pl.awake = false; pl.eye = 0; pl.fleeD = Math.max(pl.dist + 180, 900);
    }
    hint("All the planets are scared of Earth now. The humans fought back so hard that the planets are running away.");
  } finally {
    if (id === sagaId) sagaRunning = false;
  }
}
let pluckers = [], friendHolesRunning = false;
let laserCage = false;
let godDead = false;
async function startStrikerTitan() {
  if (sagaRunning || earth.dead || world !== "home" || strikerBody) return;
  sagaRunning = true;
  await story(["The humans found out a god is watching.", "They fly up and trap you with lasers around Earth."], 1500);
  flyTo(earth.x, earth.y, 2.6);
  laserCage = true;
  boom(1.1); shake = 14; flash(0.6);
  await sleepMs(1500);
  const ang = earth.angle + 0.2;
  const sx = earth.x + Math.cos(ang) * (earth.r + 2), sy = earth.y + Math.sin(ang) * (earth.r + 2);
  strikerBody = makeBody({ name: "Striker Titan", r: 2, color: "#ffd14a", kind: "planet", dist: earth.dist, angle: earth.angle, speed: earth.speed, fact: "The Striker Titan on Earth's surface. Yellow, blue, and orange. He is small up here. Fly down to Earth to see him.", striker: true, awake: false, parent: earth });
  strikerBody.x = sx; strikerBody.y = sy;
  await story(["The Striker Titan is built, small on Earth's surface.", "From up here you cannot see him.", "Fly down to Earth to pilot him."], 1600);
  pilotMode = true;
  hint("Striker Titan is on Earth. Tap Earth, then Fly Down to pilot him.");
  sagaRunning = false;
  setTimeout(() => startHammerhead(), 10000);
}
async function startHammerhead() {
  if (!strikerBody || strikerBody.dead) return;
  sagaRunning = true;
  await story(["A kaiju called Hammerhead comes toward the Striker Titan.", "Cooper sees it through the cockpit."], 1500);
  const ang = strikerBody.angle + 1.2;
  const d = 800;
  const hx = strikerBody.x + Math.cos(ang) * d, hy = strikerBody.y + Math.sin(ang) * d;
  const hh = { x: hx, y: hy, state: "fly" };
  // Fly toward striker
  while (hh.state === "fly" && !strikerBody.dead) {
    const dx = strikerBody.x - hh.x, dy = strikerBody.y - hh.y, dd = Math.hypot(dx, dy) || 1;
    hh.x += dx / dd * 180 * 0.05; hh.y += dy / dd * 180 * 0.05;
    sparkle(hh.x, hh.y, "#5a3a2a");
    if (dd < strikerBody.r + 20) hh.state = "hit";
    await sleepMs(50);
  }
  flash(0.8); shake = 18; boom(1.3);
  await story(["Hammerhead broke a hole in the cockpit.", "Cooper sees it coming."], 1300);
  // Rip off head: visualize with burst and spin
  burst(strikerBody.x, strikerBody.y - strikerBody.r * 0.8, "#ffd14a", 40, 6);
  boom(1.0); shake = 16;
  await sleepMs(900);
  await story(["The Striker Titan head is ripped off.", "The body core is going to explode."], 1300);
  // Core explode
  for (let i = 0; i < 3; i++) {
    burst(strikerBody.x + rand(-10,10), strikerBody.y + rand(-10,10), "#ffe27a", 80, strikerBody.r);
    boom(1.4); shake = 22;
    await sleepMs(400);
  }
  burst(strikerBody.x, strikerBody.y, "#ff8a1f", 180, strikerBody.r * 2);
  flash(1); shake = 28; boom(1.8);
  strikerBody.dead = true;
  strikerBody = null;
  pilotMode = false;
  // The god dies. Full black screen, big message, powers off.
  flash(1);
  godDead = true;
  await sleepMs(900);
  const g = document.getElementById("godDead");
  if (g) { g.style.display = "flex"; g.style.opacity = "1"; }
  hint("The Striker Titan core exploded. The god is dead.");
  sagaRunning = false;
}
function fireAntimatterAt(target) {
  if (!strikerBody || !target || target.dead) return;
  strikerShots.push({ x: strikerBody.x, y: strikerBody.y, target, t: 0 });
  boom(0.5);
}
function strikerShotsUpdate(dt) {
  for (const s of strikerShots) {
    if (s.done) continue;
    s.t += dt;
    if (s.toCam) {
      const dx = -s.x, dy = -s.y, d = Math.hypot(dx, dy) || 1;
      s.x += dx / d * 200 * dt; s.y += dy / d * 200 * dt;
      sparkle(s.x, s.y, "#c060ff");
      if (d < 20) s.done = true;
    } else if (s.target) {
      const t = s.target;
      if (t.dead) { s.done = true; continue; }
      const dx = t.x - s.x, dy = t.y - s.y, d = Math.hypot(dx, dy) || 1;
      s.x += dx / d * 220 * dt; s.y += dy / d * 220 * dt;
      sparkle(s.x, s.y, "#c060ff");
      if (d < t.r + 2) {
        burst(t.x, t.y, "#c060ff", 60, t.r);
        if (t === earth) destroyEarth("Antimatter from the Striker Titan destroyed Earth.");
        else t.dead = true;
        boom(1.0); shake = 10;
        s.done = true;
      }
    }
  }
}
async function startFriendHoles() {
  if (friendHolesRunning) return;
  if (world !== "home") { hint("The Friend Holes War only comes to the home solar system."); return; }
  if (earth.dead) { hint("Earth is already destroyed."); return; }
  friendHolesRunning = true;
  setMode("look");
  await story(["KBS goes into war with Earth.", "They are sending the Friend Holes."], 2000);
  flyTo(earth.x, earth.y, 1.2);
  const holes = [];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * 6.283 + rand(-0.2, 0.2), d = rand(700, 900);
    const q = { x: earth.x + Math.cos(a) * d, y: earth.y + Math.sin(a) * d };
    const bh = makeBody({ name: "Friend Hole " + (i + 1), r: 8, color: "#000000", kind: "blackhole", dist: 0, fact: FACTS.FriendHole, huntSpeed: 30, awake: true, eye: 1, friendHole: true });
    bh.x = q.x; bh.y = q.y; bh.state = "fhStack"; bh.stackA = a + Math.PI;
    holes.push(bh);
    boom(0.5);
    await sleepMs(700);
  }
  hint("6 Friend Holes are stacking around Earth.");
  // wait until they are close, then destroy earth
  await waitUntil(() => holes.every(bh => bh.dead || Math.hypot(bh.x - earth.x, bh.y - earth.y) < earth.r + bh.r + 18));
  if (!earth.dead) {
    flash(1); shake = 30; boom(2.5);
    burst(earth.x, earth.y, "#2f7de0", 220, 50);
    destroyEarth("The Friend Holes stacked on Earth and destroyed it. Everyone is lost.");
  }
  // now they leave
  await sleepMs(2500);
  for (const bh of holes) { if (!bh.dead) { bh.state = "fhLeave"; const a = Math.atan2(bh.y, bh.x); bh.vx = Math.cos(a) * 60; bh.vy = Math.sin(a) * 60; } }
  hint("The Friend Holes are leaving.");
  await sleepMs(6000);
  for (const bh of holes) if (!bh.dead) bh.dead = true;
  friendHolesRunning = false;
}
async function startPlucker() {
  const cand = bodies.filter(b => !b.dead && b !== earth && !["star","gate","monster","deathmoon","blackhole"].includes(b.kind) && !b.pluckBusy);
  if (!cand.length) { hint("No planet to pluck."); return; }
  const tg = cand[Math.floor(rand(0, cand.length))];
  tg.pluckBusy = true;
  const ang = Math.atan2(tg.y - earth.y, tg.x - earth.x) + Math.PI / 2;
  const px = tg.x + Math.cos(ang) * (tg.r + 28), py = tg.y + Math.sin(ang) * (tg.r + 28);
  const pk = { x: px, y: py, r: tg.r * 1.6, open: 0, fist: 0, state: "opening", target: tg, dir: Math.atan2(tg.y - py, tg.x - px), life: 0, fistT: 0 };
  pluckers.push(pk);
  tg.smiling = true;
  blip(360); boom(0.3);
  hint("A portal opened near " + tg.name + ". Something is coming through.");
  flyTo((tg.x + px) / 2, (tg.y + py) / 2, 1.4);
}
function pluckerUpdate(dt) {
  for (const pk of pluckers) {
    pk.life += dt;
    if (pk.state === "opening") {
      pk.open = Math.min(1, pk.open + dt * 1.5);
      if (pk.open >= 1) { pk.state = "punch"; pk.fistT = 0; }
    } else if (pk.state === "punch") {
      pk.fistT += dt;
      pk.fist = Math.min(1, pk.fistT * 2.5);
      if (pk.fistT > 0.6) {
        burst(pk.target.x, pk.target.y, "#c8b8ff", 40, 8); boom(0.6); shake = 10;
        pk.state = "grab"; pk.fistT = 0;
      }
    } else if (pk.state === "grab") {
      pk.fistT += dt;
      pk.fist = 1;
      const tg = pk.target;
      const dx = pk.x - tg.x, dy = pk.y - tg.y, d = Math.hypot(dx, dy);
      const sp = (80 + d * 2) * dt;
      if (d < sp + 0.5) {
        burst(tg.x, tg.y, "#2b0b40", 60, tg.r); boom(0.8); flash(0.3);
        removeBody(tg);
        pk.state = "closing"; pk.fistT = 0;
        hint("The Portal Plucker took " + tg.name + ".");
      } else {
        tg.x += dx / d * sp; tg.y += dy / d * sp;
        tg.state = "grabbed";
      }
    } else if (pk.state === "closing") {
      pk.fist = Math.max(0, pk.fist - dt * 2);
      pk.open = Math.max(0, pk.open - dt * 1.2);
      if (pk.open <= 0) pk.state = "done";
    }
  }
  pluckers = pluckers.filter(pk => pk.state !== "done");
}
function fireGammaRayBurst() {
  if (world !== "home" && !earth) return;
  // random direction from a random point far from the Sun
  const srcA = rand(0, 6.283), srcD = rand(700, 1100);
  const src = { x: Math.cos(srcA) * srcD, y: Math.sin(srcA) * srcD };
  const dirA = rand(0, 6.283);
  const far = { x: src.x + Math.cos(dirA) * 2000, y: src.y + Math.sin(dirA) * 2000 };
  fireBeam(src, far, 2.6, "#c8ff66", 2.2);
  flash(0.7); boom(1.6); shake = 18;
  const targets = [];
  // which bodies does the line pass through?
  for (const b of bodies) {
    if (b.dead || b.kind === "star" || b.kind === "monster" || b.kind === "gate" || b.kind === "deathmoon") continue;
    const ax = b.x - src.x, ay = b.y - src.y;
    const u = Math.max(0, Math.min(1, (ax * Math.cos(dirA) + ay * Math.sin(dirA)) / 2000));
    const px = src.x + Math.cos(dirA) * 2000 * u, py = src.y + Math.sin(dirA) * 2000 * u;
    const d = Math.hypot(b.x - px, b.y - py);
    if (d < b.r + 12) targets.push(b);
  }
  if (!targets.length) { hint("A gamma ray burst! It flashed through empty space and missed everything. Random, just like the real ones."); return; }
  for (const tg of targets) {
    if (tg === earth) {
      if (shield > 0) { shield = 0; burst(earth.x, earth.y, "#6ff", 60, 10); hint("The gamma ray burst hit the shield and broke it."); continue; }
      const loss = 1.2e9;
      people = Math.max(0, people - loss); updatePop();
      burst(earth.x, earth.y, "#c8ff66", 60, 8);
      hint("A gamma ray burst hit Earth. About " + fmtPeople(loss) + " people lost. " + FACTS.GammaRay);
    } else {
      burst(tg.x, tg.y, "#c8ff66", 40, tg.r);
      const kids = bodies.filter(c => c.parent === tg && !c.dead);
      removeBody(tg); for (const c of kids) c.dead = true;
      hint("A gamma ray burst destroyed " + tg.name + ". " + FACTS.GammaRay);
    }
  }
}
function clearSaga() {
  sagaId++; sagaRunning = false; beams = [];
  for (const b of bodies) if (b.rogue || b.rogueMoon || b.kind === "blackhole" || b.kind === "deathmoon" || b.name === "Angry Moon") b.dead = true;
}
function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; return d; }

function destroyEarth(msg, by) {
  earth.dead = true; people = 0; cities = []; craters = []; shield = 0; earth.ringAmt = 0;
  for (let i = 0; i < 160; i++) debris.push({ x: earth.x, y: earth.y, vx: rand(-25, 25), vy: rand(-25, 25), r: rand(0.6, 2.4), life: 30, col: Math.random() < 0.5 ? "#2f7de0" : "#5a8f3a" });
  for (const c of bodies) if (c.parent === earth) removeBody(c);
  for (const c of bodies) if (c.awake && c !== by && !c.friendMoon && c.state !== "fmHunt") sleep(c);
  updatePop();
  let extra = "";
  if (by && by.name === "Jupiter") extra = " Jupiter is so big that about 1,300 Earths could fit inside it.";
  hint(msg + extra + " You can Rebuild Earth in the Build menu.");
}
function rebuildEarth() {
  if (world !== "home" && earth.dead) { earth.dead = false; earth.dist = 260; craters = []; cities = []; people = 0; debris = []; for (const s of bodies) if (s.kind === "star") s.awake = false; hint("KBS Earth is back. The sun is asleep."); updatePop(); return; }
  if (!earth.dead) { hint("Earth is still here."); return; }
  earth.dead = false; craters = []; cities = []; people = 0; earth.burn = 0; enterpriseSagaStarted = false; shots = [];
  makeMoon();
  debris = [];
  sparkle(earth.x, earth.y, "#8fd3ff");
  hint("Earth is back, but it is empty. Build cities to bring people back.");
  updatePop(); flyTo(earth.x, earth.y, 1.6);
}

// ---------- doomsday ----------
let doomRunning = false;
let liftPick = null, pinchPick = null, followPick = null, followPath = [], paintColor = "#7fd36b", earthThemeKey = 0;
async function startDoomsday() {
  if (doomRunning) return;
  if (world !== "home") { hint("Doomsday only works at home. Go back through the Friend Gate."); return; }
  if (earth.dead) { hint("Earth is already destroyed. Rebuild Earth first."); return; }
  const moon = byName("Moon") || byName("Vegas");
  if (!moon) { hint("Earth has no Moon. Rebuild Earth to get the Moon back."); return; }
  doomRunning = true;
  setMode("look");
  ensureAC(); lunarOn = true; lunarCol = 0;
  await story(["The Awakening has begun."], 2200);
  flyTo(earth.x, earth.y, 3);
  moon.huntSpeed = 7;
  wake(moon, true);
  hint("The Moon has woken up. It is heading to Earth.");
  boom(0.5);
  // wait for impact
  await waitUntil(() => moon.dead || earth.dead || !moon.awake);
  if (!moon.dead) { doomRunning = false; lunarOn = false; hint("Doomsday was stopped."); return; }
  await sleepMs(2500);
  await story([
    "This is the 3rd anniversary of the lunar impact.",
    "About 3.6 billion of Earth's people were wiped out.",
    "Two questions echo louder than ever.",
    "Can mankind rebuild?",
    "And what other threats are lurking out there?"
  ], 2600);
  showCard({ name: "Science check", fact: "Percent means out of 100, so 100% is everyone. It can never go higher. About 8.1 billion people live on Earth. Losing 3.6 billion of them is about 44%, a little less than half." });
  flyTo(earth.x * 0.5, earth.y * 0.5, 0.35);
  await sleepMs(1500);
  for (const n of ["Saturn", "Uranus", "Jupiter"]) {
    const p = byName(n);
    if (p) { p.huntSpeed = 9; wake(p, true); boom(0.6); }
    await sleepMs(1300);
  }
  hint("Saturn, Uranus, and Jupiter have awakened. They are heading to Earth. Use God Powers or a Shield to stop them.");
  await sleepMs(6000);
  lunarOn = false;
  await sleepMs(3000);
  if (!earth.dead) summonTheia();
  doomRunning = false;
}
function story(lines, each) {
  return new Promise(res => {
    const box = $("story"), txt = $("storyText");
    txt.innerHTML = "";
    box.style.display = "flex";
    let i = 0, done = false, timer = null;
    const els = lines.map(l => { const p = document.createElement("p"); p.textContent = l; txt.appendChild(p); return p; });
    function step() {
      if (done) return;
      if (i < els.length) { els[i].classList.add("show"); i++; timer = setTimeout(step, each); }
      else timer = setTimeout(finish, 1200);
    }
    function finish() { if (done) return; done = true; clearTimeout(timer); box.style.display = "none"; box.removeEventListener("pointerdown", finish); res(); }
    box.addEventListener("pointerdown", finish);
    setTimeout(step, 300);
  });
}
const sleepMs = ms => new Promise(r => setTimeout(r, ms));
function waitUntil(fn) { return new Promise(r => { const id = setInterval(() => { if (fn()) { clearInterval(id); r(); } }, 100); }); }

// ---------- effects ----------
let shake = 0;
function burst(x, y, col, n, spread) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.28), s = rand(5, 30 + spread * 2);
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.6, 1.8), max: 1.8, col, r: rand(0.8, 2.5) });
  }
}
function sparkle(x, y, col) { burst(x, y, col, 18, 2); }
function flash(a) { const f = $("flash"); f.style.transition = "none"; f.style.opacity = a; requestAnimationFrame(() => { f.style.transition = "opacity 1.2s"; f.style.opacity = 0; }); }

// ---------- UI text ----------
function fmtPeople(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + " billion";
  if (n >= 1e6) return Math.round(n / 1e6) + " million";
  return Math.round(n).toLocaleString();
}
function updatePop() {
  const pct = Math.round(people / START_PEOPLE * 100);
  $("pop").innerHTML = earth && earth.dead
    ? "<b>" + (earth.name || "Earth") + ": destroyed</b><br>People: 0"
    : (world !== "home" ? "<b>KBS Earth</b><br>" : "") + "<b>People: " + fmtPeople(people) + "</b><br>" + (world === "home" ? pct + "% of the start" : "") + (shield ? " | Shield ON" : "") + "<br>Cities: " + cities.length;
}
let hintTimer = null;
function hint(s) {
  const h = $("hint"); h.textContent = s; h.style.display = "block";
  clearTimeout(hintTimer); hintTimer = setTimeout(() => h.style.display = "none", 6000);
}
function showCard(b) {
  if (b.kind === "gate") { gateCard(b); return; }
  const c = $("card");
  let status = "";
  if (b.kind && b.kind !== "star") status = b.awake ? "<p>Status: AWAKE</p>" : (b.kind === "monster" ? "" : "<p>Status: asleep</p>");
  const land = b.id && canLand(b);
  c.innerHTML = "<h3></h3><div class='sci'></div>" + status + (land ? "<button class='fly'>Fly Down</button> " : "") + "<button class='close'>Close</button>";
  c.querySelector("h3").textContent = b.name;
  c.querySelector(".sci").textContent = b.fact || "";
  c.querySelector(".close").addEventListener("click", hideCard);
  if (land) c.querySelector(".fly").addEventListener("click", () => flyDown(b));
  c.style.display = "block";
}
function hideCard() { $("card").style.display = "none"; }

$("findEarth").addEventListener("click", () => flyTo(earth.x, earth.y, 2));
$("pauseBtn").addEventListener("click", () => { paused = !paused; $("pauseBtn").textContent = paused ? "Play" : "Pause"; $("pauseBtn").classList.toggle("on", paused); });
let resetArm = 0;
$("resetBtn").addEventListener("click", () => {
  if (Date.now() - resetArm < 3000) { world = "home"; homeSave = null; newWorld(); setMode("look"); hint("A new universe."); resetArm = 0; $("resetBtn").textContent = "Reset"; }
  else { resetArm = Date.now(); $("resetBtn").textContent = "Tap again"; setTimeout(() => $("resetBtn").textContent = "Reset", 3000); }
});
$("startBtn").addEventListener("click", () => { $("title").style.display = "none"; blip(520); hint("Tap anything to learn about it. Use the buttons below to build, summon, or start doomsday."); });
$("godRestart").addEventListener("click", () => location.reload());

// ---------- update ----------
function update(dt) {
  t += dt;
  for (const b of bodies) {
    if (b.kind === "star" && !b.dead) { starUpdate(b, dt); continue; }
    if (b.dead) continue;
    b.eye += ((b.awake ? 1 : 0) - b.eye) * Math.min(1, dt * 3);
    if (b.state === "orbit") {
      b.angle += b.speed * dt;
      if (b.parent && b.parent.dead) removeBody(b);
      const ox = b.x, oy = b.y;
      placeOnOrbit(b);
      if (b === earth) { earth.dx = b.x - ox; earth.dy = b.y - oy; }
    } else if (b.state === "hunt") {
      if (earth.dead) { sleep(b); continue; }
      const dx = earth.x - b.x, dy = earth.y - b.y, d = Math.hypot(dx, dy);
      // move with Earth (so it can keep up) and also close in on it
      b.x += dx / d * b.huntSpeed * dt + (earth.dx || 0); b.y += dy / d * b.huntSpeed * dt + (earth.dy || 0);
      b.face = Math.atan2(dy, dx);
      if (d < earth.r + b.r) impact(b);
    } else if (b.state === "followPath") {
      const path = b.path || [];
      if (!path.length) { b.state = "orbit"; continue; }
      const tg = path[b.pathIdx % path.length];
      const dx = tg.x - b.x, dy = tg.y - b.y, d = Math.hypot(dx, dy) || 1;
      const sp = 40;
      b.x += dx / d * sp * dt; b.y += dy / d * sp * dt;
      if (d < 8) { b.pathIdx++; if (b.pathIdx >= path.length) { if (b.pathLoop !== false) b.pathIdx = 0; else { b.state = "orbit"; b.dist = Math.hypot(b.x, b.y); b.angle = Math.atan2(b.y, b.x); b.speed = 0.1; } } }
    } else if (b.state === "fhStack") {
      const tx = earth.x + Math.cos(b.stackA) * (earth.r + b.r + 6);
      const ty = earth.y + Math.sin(b.stackA) * (earth.r + b.r + 6);
      const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1;
      const sp = 40;
      b.x += dx / d * sp * dt + (earth.dx || 0); b.y += dy / d * sp * dt + (earth.dy || 0);
    } else if (b.state === "fhLeave") {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (Math.hypot(b.x, b.y) > 1800) b.dead = true;
    } else if (b.state === "fmHunt") {
      const tg = byName("KBS Black Hole");
      if (!tg || tg.dead) { b.state = "orbit"; b.parent = byName("Friend Planet"); if (b.parent) { b.dist = 70; b.angle = Math.atan2(b.y - b.parent.y, b.x - b.parent.x); b.speed = 0.7; } if (world === "kbs" && !enterpriseSagaStarted) startEnterpriseScene(); continue; }
      const dx = tg.x - b.x, dy = tg.y - b.y, d = Math.hypot(dx, dy) || 1;
      const sp = 60;
      b.x += dx / d * sp * dt; b.y += dy / d * sp * dt;
      if (d < b.r + tg.r) {
        burst(tg.x, tg.y, "#c8ff66", 160, 30); flash(0.9); boom(2); shake = 24;
        tg.dead = true;
        hint("The Friend Moons destroyed the KBS Black Hole.");
      }
    } else if (b.state === "flee") {
      const dx = b.x - earth.x, dy = b.y - earth.y, d = Math.hypot(dx, dy) || 1;
      const sp = 14;
      b.x += dx / d * sp * dt + (earth.dx || 0); b.y += dy / d * sp * dt + (earth.dy || 0);
      b.face = Math.atan2(dy, dx) + Math.PI;
      if (d > b.fleeD) { b.state = "orbit"; b.dist = Math.hypot(b.x, b.y); b.angle = Math.atan2(b.y, b.x); b.speed = 0.12 * Math.pow(255 / Math.max(80, b.dist), 1.5); }
    } else if (b.state === "seek") {
      const tg = b.target;
      if (!tg || tg.dead) { b.state = "hunt"; continue; }
      const dx = tg.x - b.x, dy = tg.y - b.y, d = Math.hypot(dx, dy);
      b.x += dx / d * b.seekSpeed * dt + (earth.dx || 0); b.y += dy / d * b.seekSpeed * dt + (earth.dy || 0);
      b.face = Math.atan2(dy, dx);
      if (d < tg.r + b.r) {
        burst(tg.x, tg.y, tg.color, 80, 14); boom(1); flash(0.5); shake = 12;
        removeBody(tg); for (const c of bodies) if (c.parent === tg) c.dead = true;
        earth.ringAmt = 1; earth.ringTime = -70; // the pieces join the ring again; a new Vegas forms much later
        hint("The Angry Moon destroyed " + tg.name + ". Now it is attacking Earth.");
        b.state = "hunt"; b.huntSpeed = 4;
      }
    } else if (b.state === "return") {
      const ox = (b.parent ? b.parent.x : 0) + Math.cos(b.angle) * b.dist;
      const oy = (b.parent ? b.parent.y : 0) + Math.sin(b.angle) * b.dist;
      b.angle += b.speed * dt;
      const dx = ox - b.x, dy = oy - b.y, d = Math.hypot(dx, dy);
      const s = Math.max(20, d * 1.2) * dt;
      if (d < s + 0.5) { b.state = "orbit"; placeOnOrbit(b); }
      else { b.x += dx / d * s; b.y += dy / d * s; }
    } else if (b.state === "emerge") {
      b.x += b.vx * dt; b.y += b.vy * dt; b.timer -= dt;
      b.face = Math.atan2(b.vy, b.vx);
      if (b.timer <= 0) { b.vx = 0; b.vy = 0; }
    } else if (b.state === "pulled" || b.state === "grabbed") {
      const m = b.grabber;
      if (!m || m.dead) { b.grabber = null; b.state = "return"; b.awake = false; continue; }
      const gr = m.grabs.find(x => x.b === b);
      if (!gr) { b.grabber = null; b.state = "return"; continue; }
      const h = heldPos(m, gr);
      b.face = h.a + Math.PI;
      if (b.state === "grabbed") { b.x = h.x; b.y = h.y; }
      else {
        const dx = h.x - b.x, dy = h.y - b.y, d = Math.hypot(dx, dy), sp = (60 + d * 1.2) * dt;
        if (d <= sp) { b.state = "grabbed"; b.x = h.x; b.y = h.y; } else { b.x += dx / d * sp; b.y += dy / d * sp; }
      }
    } else if (b.state === "drift") {
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vx *= 1 - dt * 0.15; b.vy *= 1 - dt * 0.15;
      if (b.awake && t > b.sleepAt) b.awake = false;
      if (!b.awake && Math.hypot(b.vx, b.vy) < 2) { // settles into orbit around the Sun
        b.dist = Math.hypot(b.x, b.y); b.angle = Math.atan2(b.y, b.x); b.speed = 0.12 * Math.pow(255 / Math.max(80, b.dist), 1.5); b.state = "orbit";
      }
      if (!earth.dead && Math.hypot(earth.x - b.x, earth.y - b.y) < earth.r + b.r) impact(b);
    }
    if (b.kind === "monster") monsterUpdate(b, dt);
    if (b.name === "Theia" && b.state === "hunt" && !earth.faceOn && Math.hypot(b.x - earth.x, b.y - earth.y) < earth.r + 80) {
      earth.faceOn = true; boom(0.6); hint("Earth is waking up.");
    }
    if (b === earth) { earth.faceEye = (earth.faceEye || 0) + ((earth.faceOn ? 1 : 0) - (earth.faceEye || 0)) * Math.min(1, dt * 3); if (earth.chomp) earth.chomp = Math.max(0, earth.chomp - dt); }
    if (b.kind === "gate" && b.build < 1 && !earth.dead) { b.build = Math.min(1, b.build + dt / 6); if (b.build >= 1) { hint("The humans finished the Friend Gate. Tap it to use it."); blip(880); } }
  }
  bodies = bodies.filter(b => !b.dead || b === earth);
  for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; p.vy *= 0.97; p.life -= dt; }
  particles = particles.filter(p => p.life > 0);
  for (const d of debris) { d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.995; d.vy *= 0.995; d.life -= dt; }
  debris = debris.filter(d => d.life > 0);
  for (const a of belt) a.a += a.s * dt * 0.3;
  ringUpdate(dt);
  deathMoonUpdate(dt);
  pluckerUpdate(dt);
  physicsCollide(dt);
  physicsDrift(dt);
  raidShipsUpdate(dt);
  strikerShotsUpdate(dt);
  kbsBlackHoleUpdate(dt);
  enterpriseUpdate(dt);
}
let physicsOn = true;
let physicsHotCount = 0;
let earthBadTriggered = false;
function physicsCollide(dt) {
  if (!physicsOn) return;
  physicsHotCount = 0;
  const planets = bodies.filter(b => !b.dead && !b.striker && (b.kind === "planet" || b.kind === "moon" || b.kind === "asteroid"));
  // Cool off a tiny bit each frame so lone planets reset slowly
  for (const b of planets) { if (b.hot) b.hot = Math.max(0, b.hot - dt * 0.15); if (b.hot > 0.3) physicsHotCount++; }
  for (let i = 0; i < planets.length; i++) {
    const a = planets[i];
    for (let j = i + 1; j < planets.length; j++) {
      const b = planets[j];
      if (a.parent === b || b.parent === a) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const pullR = (a.r + b.r) * 8;
      const dangerR = (a.r + b.r) * 2.2;
      if (d < pullR && d > a.r + b.r + 1) {
        const pull = (a.r * b.r) / (d * d) * dt * 2;
        a.vx = (a.vx || 0) + dx / d * pull; a.vy = (a.vy || 0) + dy / d * pull;
        b.vx = (b.vx || 0) - dx / d * pull; b.vy = (b.vy || 0) - dy / d * pull;
      }
      if (d < dangerR) {
        // Close contact: glow hot red, and stay hot
        const heat = Math.min(1, (dangerR - d) / dangerR + 0.3);
        a.hot = Math.max(a.hot || 0, heat);
        b.hot = Math.max(b.hot || 0, heat);
        if ((a.hot || 0) > 0.85 && (b.hot || 0) > 0.85 && Math.random() < dt * 2) sparkle((a.x + b.x) / 2, (a.y + b.y) / 2, "#ff3030");
      }
    }
  }
  // Humans find out Earth is bad -> they destroy it
  if (!earthBadTriggered && physicsHotCount >= 6 && !earth.dead && !sagaRunning) {
    earthBadTriggered = true;
    hint("Too many planets are glowing hot red. The humans decide Earth is bad and destroy it.");
    setTimeout(() => {
      if (!earth.dead) destroyEarth("The humans destroyed Earth because they learned it was causing planets to glow hot red. Everyone escaped in ships first.");
      setTimeout(() => startKBSRaid(), 2500);
    }, 3500);
  }
}
let pilotMode = false;
let strikerBody = null;
let strikerShots = [];
let kbsRaidDone = false;
let kbsRaidPending = false;
let raidShips = [];
function startKBSRaid() {
  if (kbsRaidDone) return; kbsRaidDone = true;
  hint("The humans raided KBS Earth and destroyed everyone.");
  const gate = bodies.find(b => b.kind === "gate" && !b.dead);
  const tx = gate ? gate.x : 0, ty = gate ? gate.y : 0;
  for (let i = 0; i < 5; i++) {
    const a = Math.random() * Math.PI * 2, d = 900;
    raidShips.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, tx, ty, done: false });
  }
  if (world === "kbs") killKBSNow();
  else kbsRaidPending = true;
}
function killKBSNow() {
  const ke = byName("KBS Earth");
  if (ke && !ke.dead) { burst(ke.x, ke.y, "#9f3", 90, ke.r); ke.dead = true; }
  for (const b of bodies) {
    if (b.dead || b.kind === "star" || b.kind === "gate") continue;
    if (b.friendPlanet || b.kbsBH) continue;
    if (world === "kbs" || b.awake) { burst(b.x, b.y, b.color, 30, b.r); b.dead = true; }
  }
  hint("The raid wiped out the KBS solar system.");
}
function raidShipsUpdate(dt) {
  for (const s of raidShips) {
    if (s.done) continue;
    const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy) || 1;
    const sp = 120;
    s.x += dx / d * sp * dt; s.y += dy / d * sp * dt;
    if (Math.random() < 0.6) sparkle(s.x - dx/d*6, s.y - dy/d*6, "#ff3020");
    if (d < 18) { s.done = true; burst(s.x, s.y, "#ff5a3a", 12, 3); }
  }
}
function physicsDrift(dt) {
  if (!physicsOn) return;
  for (const b of bodies) {
    if (!b.vx && !b.vy) continue;
    if (b.state !== "orbit") continue;
    if (b.kind === "star" || b.kind === "monster" || b.kind === "gate") continue;
    const vr = (b.vx * Math.cos(b.angle) + b.vy * Math.sin(b.angle));
    b.dist = Math.max(60, b.dist + vr * dt * 20);
    b.vx *= 0.85; b.vy *= 0.85;
  }
}
function monsterUpdate(m, dt) {
  m.timer -= dt;
  if (!m.holdMoon && m.timer <= 0) {
    const free = [0, 1, 2, 3, 4, 5, 6, 7].filter(a => !(m.grabs || []).some(g => g.arm === a));
    if (free.length) m.holdMoon = { arm: free[Math.floor(rand(0, free.length))], grow: 0 };
    else m.timer = 3;
  }
  if (m.holdMoon) {
    m.holdMoon.grow += dt / 2;
    if (m.holdMoon.grow >= 1) {
      const a = m.holdMoon.arm / 8 * 6.283 + t * 0.4;
      const tipX = m.x + Math.cos(a) * m.r * 2.6, tipY = m.y + Math.sin(a) * m.r * 2.6;
      const thrown = bodies.filter(b => b.kind === "thrown" && !b.dead);
      if (thrown.length > 40) thrown[0].dead = true;
      const sp = rand(10, 22);
      const nb = makeBody({ name: "Thrown Moon", r: rand(2.5, 4), color: ["#e6e0ff", "#ffd8a8", "#c8f0ff"][Math.floor(rand(0, 3))], kind: "thrown", fact: FACTS.ThrownMoon, dist: 0, awake: true });
      nb.x = tipX; nb.y = tipY; nb.vx = Math.cos(a) * sp; nb.vy = Math.sin(a) * sp; nb.state = "drift"; nb.sleepAt = t + rand(4, 7); nb.face = a;
      m.holdMoon = null; m.timer = rand(3, 5);
      blip(240);
    }
  }
}

// ---------- wormhole gate (built by the humans) ----------
function makeMoon() {
  return makeBody({ name: "Moon", r: 4, color: "#cfcfcf", kind: "moon", parent: earth, dist: 30, speed: 0.9, fact: FACTS.Moon, huntSpeed: 7 });
}
function buildGate(p) {
  if (earth.dead) { hint("There are no humans to build it. Rebuild Earth first."); return; }
  if (bodies.some(b => b.kind === "gate" && !b.dead)) { hint("The humans already built a Friend Gate. Tap it to use it."); return; }
  const d = Math.hypot(p.x, p.y);
  makeBody({ name: "Friend Gate", r: 14, kind: "gate", dist: d, angle: Math.atan2(p.y, p.x), speed: 0.12 * Math.pow(255 / Math.max(d, 100), 1.5), fact: FACTS.Gate, build: 0, open: 0 });
  hint("The humans are building a Friend Gate.");
  blip(500);
}
function gateCard(g) {
  const c = $("card");
  const done = g.build >= 1;
  c.innerHTML = "<h3>Friend Gate</h3><div class='sci'></div>" +
    (g.home ? "<button class='home'>Go Home</button> " : done ? "<button class='open'>Open Wormhole</button> <button class='thru'>Go Through the Gate</button> <button class='back'>Travel Back in Time</button> " : "<p>Being built: " + Math.floor(g.build * 100) + "%</p>") +
    "<button class='close'>Close</button>";
  c.querySelector(".sci").textContent = FACTS.Gate;
  c.querySelector(".close").addEventListener("click", hideCard);
  if (g.home) c.querySelector(".home").addEventListener("click", goHome);
  else if (done) {
    c.querySelector(".thru").addEventListener("click", goThroughGate);
    c.querySelector(".open").addEventListener("click", () => { hideCard(); openWormhole(g); });
    c.querySelector(".back").addEventListener("click", () => { hideCard(); timeTravel(g); });
  }
  c.style.display = "block";
}
let wormholeBusy = false;
async function openWormhole(g) {
  if (wormholeBusy) return;
  wormholeBusy = true;
  g.open = 1; boom(0.5); flash(0.3);
  flyTo(g.x, g.y, 1.1);
  hint("The wormhole is open. Something is coming through...");
  await sleepMs(2500);
  const nep = byName("Neptune");
  if (!nep) { hint("Nothing came through. Neptune is gone."); g.open = 0; wormholeBusy = false; return; }
  release(nep);
  burst(nep.x, nep.y, "#3f6fe0", 30, 10);
  const out = Math.atan2(g.y - earth.y, g.x - earth.x);
  nep.x = g.x; nep.y = g.y; nep.awake = true; nep.state = "emerge"; nep.vx = Math.cos(out) * 30; nep.vy = Math.sin(out) * 30; nep.timer = 1.6;
  burst(g.x, g.y, "#9fc0ff", 70, 20); boom(1.2); shake = 12;
  hint("Neptune came out of the wormhole.");
  await sleepMs(2500);
  let m = bodies.find(b => b.kind === "monster" && !b.dead);
  if (!m) {
    summonMonster({ x: nep.x + Math.cos(out) * 120, y: nep.y + Math.sin(out) * 120 });
    m = bodies.find(b => b.kind === "monster" && !b.dead);
    await sleepMs(1500);
  }
  flyTo((m.x + nep.x) / 2, (m.y + nep.y) / 2, 0.8);
  grab(m, nep);
  hint("Patrica grabbed Neptune by the eye.");
  boom(0.8);
  await sleepMs(3500);
  hint("Patrica is plucking the other gas giants.");
  flyTo(m.x, m.y, 0.9);
  for (const n of ["Jupiter", "Saturn", "Uranus"]) {
    const p = byName(n);
    if (p) { p.awake = true; grab(m, p); boom(0.5); }
    await sleepMs(1500);
  }
  g.open = 0; wormholeBusy = false;
}
function grab(m, b) {
  release(b);
  if (!m.grabs) m.grabs = [];
  const used = m.grabs.map(x => x.arm);
  const arm = [0, 2, 4, 6, 1, 3, 5, 7].find(a => !used.includes(a));
  if (arm === undefined) return;
  m.grabs.push({ b, arm });
  b.state = "pulled"; b.grabber = m; b.awake = true;
}
function release(b) {
  if (b.grabber) { b.grabber.grabs = (b.grabber.grabs || []).filter(x => x.b !== b); b.grabber = null; }
}
function armAngle(m, i) { return i / 8 * 6.283 + t * 0.4; }
function heldPos(m, gr) {
  const a = armAngle(m, gr.arm), len = m.r * 2.6 + 14 + gr.b.r * 0.85;
  return { x: m.x + Math.cos(a) * len, y: m.y + Math.sin(a) * len, a };
}
async function timeTravel(g) {
  if (wormholeBusy || world !== "home") return;
  wormholeBusy = true;
  g.open = 1; boom(0.6);
  await sleepMs(800);
  await story(["Travelling back in time...", "To before the lunar impact."], 1700);
  earth.dead = false; people = START_PEOPLE; cities = []; craters = []; debris = []; shield = 0; earth.ringAmt = 0;
  for (const v of bodies) if (v.name === "Vegas") removeBody(v);
  clearSaga();
  pluckers = [];
  for (let i = 0; i < 6; i++) addCity(true);
  if (!byName("Moon")) makeMoon();
  for (const b of bodies) {
    if (b.dead || ["thrown", "monster", "gate", "star"].includes(b.kind)) continue;
    if (b.kind === "asteroid") { b.dead = true; continue; }
    release(b);
    b.awake = false; b.eye = 0;
    if (b.state !== "orbit") b.state = "return";
  }
  for (const m of bodies) if (m.kind === "monster") m.grabs = [];
  g.open = 0; wormholeBusy = false;
  updatePop();
  flyTo(earth.x, earth.y, 1.6);
  hint("You went back in time. The Moon is asleep and everyone on Earth is safe again.");
  showCard({ name: "Science check", fact: "As far as scientists know, nobody can travel back in time. But time really does pass a tiny bit slower when you move very fast. Astronauts on the space station age less than 1/100 of a second slower in 6 months." });
}
// ---------- through the Friend Gate: the KBS solar system ----------
let world = "home", homeSave = null;
const STAR_TYPES = [
  { c: "#ff7a50", name: "red dwarf", fact: "A red dwarf star. These are the most common stars in our galaxy. They are smaller and cooler than our Sun." },
  { c: "#ffcc33", name: "yellow star", fact: "A yellow star, like our Sun." },
  { c: "#9fc4ff", name: "blue giant", fact: "A blue giant star. Blue stars are the hottest stars of all, much hotter than our Sun." },
  { c: "#ffffff", name: "white star", fact: "A white star. It is hotter than our Sun, but not as hot as a blue star." }
];
function randName() {
  const a = ["Zor", "Kal", "Vex", "Tor", "Nym", "Quo", "Ras", "Drak", "Ul", "Mor", "Xen", "Bry"], b = ["ion", "ara", "ex", "ul", "os", "ith", "an", "or", "is", "a"];
  return a[Math.floor(rand(0, a.length))] + b[Math.floor(rand(0, b.length))];
}
async function goThroughGate() {
  if (wormholeBusy) return;
  hideCard();
  homeSave = { bodies, earth, people, cities, craters, debris, shield, customPlanets, cam: { x: cam.x, y: cam.y, z: cam.z } };
  await story(["Through the Friend Gate...", "Another solar system.", "KBS Earth is here."], 1500);
  world = "kbs";
  bodies = []; debris = []; particles = []; craters = []; cities = []; shield = 0;
  const st = STAR_TYPES[Math.floor(rand(0, STAR_TYPES.length))];
  const sun = makeBody({ name: "KBS Sun", r: st.name === "red dwarf" ? 40 : st.name === "blue giant" ? 75 : 58, color: st.c, kind: "star", dist: 0, angle: 0, fact: st.fact + " This star woke up. Real stars cannot wake up, but our own Sun will swell into a red giant in about 5 billion years and may swallow Earth.", baseR: 0 });
  sun.x = 0; sun.y = 0; sun.baseR = sun.r;
  earth = makeBody({ name: "KBS Earth", r: 12, color: "#2f7de0", dist: 260, speed: 0.12, fact: "The Earth from Patrick's game KBS. Purple veins and green nests cover it, left over from the tripods.", kbs: true });
  for (let i = 0; i < 6; i++) addCity(true);
  people = 2e9;
  const n = Math.floor(rand(3, 7));
  const colors = ["#7fd36b", "#c46be0", "#e06b8f", "#6be0c9", "#e0b16b", "#8f9bff", "#d9d9d9", "#ff9f5a"];
  for (let i = 0; i < n; i++) {
    const d = 340 + i * rand(110, 170);
    makeBody({ name: randName(), r: rand(6, 30), color: colors[Math.floor(rand(0, colors.length))], dist: d, speed: 0.12 * Math.pow(260 / d, 1.5), fact: "A random planet in the KBS solar system. It is different every time you come through the gate.", huntSpeed: 12, bands: Math.random() < 0.5, rings: Math.random() < 0.3, tilt: Math.random() < 0.15 });
  }
  // A sleeping black hole in the KBS system. Wake it to burn KBS Earth.
  const bhA = earth.angle + 2.3, bhD = 440;
  const kbh = makeBody({ name: "KBS Black Hole", r: 14, color: "#000000", kind: "blackhole", dist: bhD, angle: bhA, speed: 0.04, fact: "A sleeping black hole in the KBS system. Wake it to see what happens.", huntSpeed: 0, kbs: true, kbsBH: true });
  // A friend planet with Jupiter-sized friend moons inside.
  const fpA = earth.angle - 2.6, fpD = 520;
  makeBody({ name: "Friend Planet", r: 20, color: "#9fe0a8", kind: "planet", dist: fpD, angle: fpA, speed: 0.12 * Math.pow(260 / fpD, 1.5), fact: "The Friend Planet. Tap it and the humans inside launch friend moons the size of Jupiter.", friendPlanet: true, bands: true });
  makeBody({ name: "Friend Gate", r: 14, kind: "gate", dist: 300, angle: earth.angle - 0.25, speed: 0.12 * Math.pow(260 / 300, 1.5), fact: FACTS.Gate, build: 1, open: 0, home: true });
  belt = [];
  cam.x = earth.x; cam.y = earth.y; cam.z = 0.9; cam.tx = null;
  updatePop();
  hint("You came through the Friend Gate. This sun is a " + st.name + ".");
  await sleepMs(1500);
  if (world !== "kbs") return;
  if (kbsRaidPending) {
    kbsRaidPending = false;
    await story(["The raid ships arrive through the gate.", "They have come for KBS Earth."], 1400);
    killKBSNow();
    return;
  }
  await sleepMs(2000);
  if (world !== "kbs") return;
  sun.awake = true;
  boom(1.2); shake = 10;
  flyTo(earth.x * 0.5, earth.y * 0.5, 0.7);
  hint("The sun woke up. It is going to eat KBS Earth. Use God Powers > Put to Sleep on the sun to stop it.");
}
function goHome() {
  if (!homeSave) return;
  hideCard();
  ({ bodies, earth, people, cities, craters, debris, shield, customPlanets } = homeSave);
  cam.x = homeSave.cam.x; cam.y = homeSave.cam.y; cam.z = homeSave.cam.z; cam.tx = null;
  particles = []; world = "home"; homeSave = null;
  belt = []; for (let i = 0; i < 260; i++) belt.push({ a: rand(0, 6.28), d: rand(400, 470), s: rand(0.03, 0.05), r: rand(0.6, 1.8) });
  updatePop(); flash(0.5); boom(0.5);
  hint("You came back home through the Friend Gate.");
}
function kbsBlackHoleUpdate(dt) {
  if (world !== "kbs") return;
  const bh = byName("KBS Black Hole");
  if (!bh || bh.dead || !bh.awake) return;
  if (earth.dead) return;
  // move toward earth and burn it
  const dx = earth.x - bh.x, dy = earth.y - bh.y, d = Math.hypot(dx, dy);
  bh.x += dx / d * 4 * dt; bh.y += dy / d * 4 * dt;
  earth.burn = Math.min(1, (earth.burn || 0) + dt * 0.25);
  if (Math.random() < 0.6) {
    const a = rand(0, 6.28), r = earth.r * rand(1.1, 1.6);
    particles.push({ x: earth.x + Math.cos(a) * r, y: earth.y + Math.sin(a) * r, vx: -Math.cos(a) * 20, vy: -Math.sin(a) * 20, life: 0.8, max: 0.8, col: "#ff8a30", r: 1 });
  }
  if (d < earth.r + bh.r + 30 || earth.burn >= 1) {
    flash(0.8); boom(2); shake = 25;
    burst(earth.x, earth.y, "#ff6630", 140, 36);
    hint("KBS Earth was destroyed. Don't worry: everyone got out in time.");
    // mark survivors escaped
    earth.saved = true;
    destroyEarth("The black hole burned " + earth.name + ".");
  }
}
function launchFriendMoons(fp) {
  if (fp.launched) { hint("Friend Moons are already out there."); return; }
  fp.launched = true;
  flash(0.4); boom(0.9); shake = 8;
  for (let i = 0; i < 3; i++) {
    const a = rand(0, 6.283);
    const d = fp.r + 30;
    const fm = makeBody({ name: "Friend Moon " + (i + 1), r: 34, color: "#d9a066", kind: "moon", parent: fp, dist: d + i * 30, speed: 0.7 - i * 0.1, fact: FACTS.FriendMoon, friendMoon: true, bands: true });
    fm.x = fp.x + Math.cos(a) * d; fm.y = fp.y + Math.sin(a) * d;
    sparkle(fm.x, fm.y, "#ffe27a");
  }
  hint("The Friend Planet launched 3 Friend Moons, each as big as Jupiter.");
  // The Friend Moons go after the KBS Black Hole
  for (const fm of bodies.filter(b => b.friendMoon && !b.dead)) { fm.state = "fmHunt"; fm.awake = true; fm.eye = 1; fm.parent = null; fm.dist = Math.hypot(fm.x, fm.y); fm.angle = Math.atan2(fm.y, fm.x); fm.speed = 0; }
}
let enterprises = [], shots = [], enterpriseSagaStarted = false;
function startEnterpriseScene() {
  if (enterpriseSagaStarted || world !== "kbs") return;
  const fp = byName("Friend Planet");
  if (!fp || fp.dead) return;
  enterpriseSagaStarted = true;
  for (let i = 0; i < 4; i++) {
    const a = rand(0, 6.283), d = rand(180, 320);
    const ent = makeBody({ name: "KBS Enterprise " + (i + 1), r: 11, color: "#dbe4f2", dist: 0, fact: FACTS.Enterprise, enterprise: true, hp: 1, awake: true, eye: 1 });
    ent.x = Math.cos(a) * d; ent.y = Math.sin(a) * d; ent.state = "enterpriseDrift";
    ent.vx = Math.cos(a + 1.57) * 10; ent.vy = Math.sin(a + 1.57) * 10;
  }
  fp.enterpriseCool = 1.2;
  hint("The Friend Planet is shooting at the KBS Enterprise ships. The Earth humans did this on purpose.");
  showCard({ name: "What happened", fact: "The Earth humans used the Friend Planet to shoot the KBS Enterprise ships on purpose. The ship crews jumped out in escape pods, so no one died." });
}
function enterpriseUpdate(dt) {
  for (const sh of shots) {
    sh.life -= dt;
    sh.x += sh.vx * dt; sh.y += sh.vy * dt;
    for (const ent of bodies) {
      if (!ent.enterprise || ent.dead) continue;
      if (Math.hypot(ent.x - sh.x, ent.y - sh.y) < ent.r) { sh.life = 0; ent.hp -= 0.5; burst(ent.x, ent.y, "#9ad8ff", 20, 4); if (ent.hp <= 0) { burst(ent.x, ent.y, "#ffb347", 60, 10); boom(0.5); burst(ent.x - 6, ent.y + 4, "#ffffff", 8, 2); ent.dead = true; } }
    }
  }
  shots = shots.filter(s => s.life > 0);
  if (!enterpriseSagaStarted || world !== "kbs") return;
  for (const b of bodies) if (b.state === "enterpriseDrift" && !b.dead) { b.x += b.vx * dt * 0.3; b.y += b.vy * dt * 0.3; }
  const fp = byName("Friend Planet");
  if (!fp || fp.dead) return;
  fp.enterpriseCool = (fp.enterpriseCool || 0) - dt;
  if (fp.enterpriseCool <= 0) {
    const live = bodies.filter(b => b.enterprise && !b.dead);
    if (live.length) {
      const tg = live[Math.floor(rand(0, live.length))];
      const dx = tg.x - fp.x, dy = tg.y - fp.y, d = Math.hypot(dx, dy) || 1;
      fireBeam(fp, tg, 1.8, "#ff5050", 0.35); boom(0.3); blip(900);
      shots.push({ x: fp.x, y: fp.y, vx: dx / d * 120, vy: dy / d * 120, life: d / 120 });
      fp.enterpriseCool = 1.1;
    } else {
      fp.enterpriseCool = 99;
      hint("All the KBS Enterprise ships are destroyed. Their crews escaped in pods.");
    }
  }
}
function starUpdate(s, dt) {
  s.eye += ((s.awake ? 1 : 0) - s.eye) * Math.min(1, dt * 2);
  if (!s.baseR) s.baseR = s.r;
  const want = s.awake ? s.baseR * 1.6 : s.baseR;
  s.r += (want - s.r) * Math.min(1, dt * 0.5);
  if (s.awake && earth && !earth.dead && !earth.parent) {
    earth.dist = Math.max(0, earth.dist - 9 * dt);
    earth.speed = 0.12 * Math.pow(260 / Math.max(earth.dist, 60), 1.5);
    if (earth.dist < s.r + earth.r) {
      burst(earth.x, earth.y, s.color, 100, 30); flash(0.9); shake = 25; boom(2);
      destroyEarth(s.name + " ate " + earth.name + ".");
      s.chomp = 1;
    }
  }
  if (s.chomp) s.chomp = Math.max(0, s.chomp - dt);
}
// ---------- flying down to a planet ----------
// gravity compared to Earth (real numbers, except Phobos which is made a bit stronger so you can still land)
const GRAV = { Mercury: 0.38, Venus: 0.91, Earth: 1, Moon: 0.17, Mars: 0.38, Phobos: 0.03, Deimos: 0.03, Io: 0.18, Europa: 0.13, Ganymede: 0.15, Callisto: 0.13, Jupiter: 2.5, Saturn: 1.1, Uranus: 0.9, Neptune: 1.1 };
const GAS = { Jupiter: 1, Saturn: 1, Uranus: 1, Neptune: 1 };
const SKY = { Earth: ["#4a9be8", "#bfe3ff"], Mars: ["#c98a5a", "#e9c49a"], Venus: ["#c9a24a", "#f3dc8a"], Jupiter: ["#8a5a32", "#e3b47c"], Saturn: ["#a8925a", "#f0deaa"], Uranus: ["#5fb8c0", "#c8f4f4"], Neptune: ["#1f3f9a", "#6f9cf0"] };
const SURF_FACT = {
  Earth: "Gravity here is normal. This is the gravity your body is used to.",
  Moon: "The Moon's gravity is about 1/6 of Earth's, so you can jump about 6 times higher. There is no air, so the sky is black even in the daytime.",
  Mars: "Mars's gravity is about 3/8 of Earth's. The sky is a dusty orange color.",
  Phobos: "Phobos is tiny, so its gravity is super weak. A hard jump could send you floating into space. Mars looks giant from here because Phobos is so close to it.",
  Deimos: "Deimos is even smaller than Phobos. Its gravity is super weak.",
  Venus: "The air on Venus is so thick and hot that it would crush and cook a real spaceship in a few hours.",
  Mercury: "Mercury has almost no air, so the sky is black. The Sun looks about 3 times bigger than it does from Earth.",
  Jupiter: "Jupiter has no solid ground. It is made mostly of gas, so you sink into the clouds. Its gravity is about 2.5 times Earth's.",
  Saturn: "Saturn has no solid ground. It is made mostly of gas. You can see its rings across the sky.",
  Uranus: "Uranus has no solid ground. It is a giant ball of gas and ice.",
  Neptune: "Neptune has no solid ground, and its winds are faster than a jet plane."
};
let surf = null; // { b, px, py, vx, vy, ground, g, gas, laser, beam, keys }
const sk = { left: false, right: false };
function canLand(b) { return b && !b.dead && b.kind !== "star" && b.kind !== "monster" && b.kind !== "gate" && b.kind !== "asteroid" && !(b === earth && earth.dead); }
function fireLaser() {
  if (!surf || !surf.laser || surf.beam > 0) return;
  surf.beam = 2.2; boom(0.6); flash(0.5);
  setTimeout(() => {
    if (!surf) return;
    surf.marsAwake = true;
    const mars = byName("Mars");
    hint("The laser was meant to destroy Mars, but it only woke Mars up. When you fly up, Mars will be heading to Earth.");
    if (mars && !earth.dead) { mars.awake = true; mars.eye = 1; mars.state = "hunt"; }
    boom(1);
  }, 1500);
}

// =====================================================================
//  3D: everything below draws the game with Three.js
//  The game rules above work on a flat map (x, y). In 3D that map is the
//  floor of space: map x -> 3D x, map y -> 3D z, and up is 3D y.
// =====================================================================
const cv = document.getElementById("c");
const lab = document.getElementById("lab");
const lctx = lab.getContext("2d");
let W = 0, H = 0, DPR = 1;
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
const scene = new THREE.Scene();
scene.background = new THREE.Color("#02030a");
const camera = new THREE.PerspectiveCamera(55, 1, 0.3, 300000);
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  renderer.setPixelRatio(DPR); renderer.setSize(W, H, false);
  lab.width = W * DPR; lab.height = H * DPR;
  camera.aspect = W / H; camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize); resize();

// camera: spins around a point (cam.x, cam.h, cam.y). cam.z is the zoom.
const cam = { x: 0, y: 0, h: 0, z: 1, th: 0.6, ph: 1.0, tx: null, ty: null, tz: null };
function camDist() { return 420 / cam.z; }
function flyTo(x, y, z) { cam.tx = x; cam.ty = y; cam.tz = z; }
function clampZ(z) { return Math.max(0.01, Math.min(12, z)); }

// ---------- textures drawn with a little canvas ----------
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const glowTex = canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
const dotTex = canvasTex(32, 32, (g) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(16, 16, 14, 0, 6.283); g.fill(); });
function eyesTex(open) {
  return canvasTex(256, 128, (g) => {
    for (const side of [-1, 1]) {
      const ex = 128 + side * 50, ey = 58;
      if (!open) {
        g.strokeStyle = "rgba(25,25,25,0.85)"; g.lineWidth = 7; g.lineCap = "round";
        g.beginPath(); g.arc(ex, ey - 6, 28, 0.35, Math.PI - 0.35); g.stroke();
      } else {
        g.fillStyle = "#fff"; g.beginPath(); g.ellipse(ex, ey, 32, 24, 0, 0, 6.283); g.fill();
        g.fillStyle = "#d01010"; g.beginPath(); g.arc(ex, ey + 3, 13, 0, 6.283); g.fill();
        g.strokeStyle = "#151515"; g.lineWidth = 9; g.lineCap = "round";
        g.beginPath(); g.moveTo(ex - 32 * side, ey - 40); g.lineTo(ex + 30 * side, ey - 24); g.stroke();
      }
    }
  });
}
const EYES_OPEN = eyesTex(true), EYES_SHUT = eyesTex(false);
const STAR_FACE = canvasTex(256, 256, (g) => {
  for (const side of [-1, 1]) {
    const ex = 128 + side * 46, ey = 96;
    g.fillStyle = "#fff"; g.beginPath(); g.ellipse(ex, ey, 26, 20, 0, 0, 6.283); g.fill();
    g.fillStyle = "#c00000"; g.beginPath(); g.arc(ex, ey + 3, 10, 0, 6.283); g.fill();
    g.strokeStyle = "#5a1a00"; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath(); g.moveTo(ex - 28 * side, ey - 34); g.lineTo(ex + 26 * side, ey - 20); g.stroke();
  }
  g.fillStyle = "#3a0a00"; g.beginPath(); g.ellipse(128, 172, 62, 32, 0, 0, 6.283); g.fill();
  g.fillStyle = "#fff";
  for (let i = -3; i <= 3; i++) { const tx = 128 + i * 15; g.beginPath(); g.moveTo(tx - 7, 144); g.lineTo(tx + 7, 144); g.lineTo(tx, 162); g.fill(); }
});
const DEATH_FACE = canvasTex(256, 256, (g) => {
  for (const side of [-1, 1]) {
    const ex = 128 + side * 48, ey = 92;
    g.fillStyle = "#b6ffc8"; g.beginPath(); g.ellipse(ex, ey, 22, 12, side * 0.3, 0, 6.283); g.fill();
    g.strokeStyle = "#1c2026"; g.lineWidth = 10; g.lineCap = "round";
    g.beginPath(); g.moveTo(ex - 26 * side, ey - 30); g.lineTo(ex + 24 * side, ey - 14); g.stroke();
  }
  g.fillStyle = "#0b2a12"; g.beginPath(); g.arc(128, 170, 40, 0, 6.283); g.fill();
  const gr = g.createRadialGradient(128, 170, 4, 128, 170, 34); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.4, "#66ff88"); gr.addColorStop(1, "rgba(30,120,50,0.9)");
  g.fillStyle = gr; g.beginPath(); g.arc(128, 170, 32, 0, 6.283); g.fill();
});
const DEATH_TEX = canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = "#6c7280"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = Math.random() < 0.5 ? "#575c68" : "#838a98"; g.fillRect(rand(0, w), rand(0, h), rand(6, 22), rand(4, 12)); }
  g.fillStyle = "#3a3e46"; g.fillRect(0, h / 2 - 4, w, 8);
  for (let x = 4; x < w; x += 10) { g.fillStyle = Math.random() < 0.5 ? "#9fffb0" : "#2b2f36"; g.fillRect(x, h / 2 - 2, 4, 4); }
});
const DISK_TEX = canvasTex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(128, 128, 56, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,220,1)"); gr.addColorStop(0.25, "rgba(255,170,60,0.95)"); gr.addColorStop(0.7, "rgba(200,60,20,0.6)"); gr.addColorStop(1, "rgba(120,20,10,0)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const MONSTER_FACE = canvasTex(128, 128, (g) => {
  for (const [ex, ey] of [[40, 52], [88, 52], [64, 84]]) {
    g.fillStyle = "#fff36b"; g.beginPath(); g.arc(ex, ey, 14, 0, 6.283); g.fill();
    g.fillStyle = "#000"; g.beginPath(); g.arc(ex, ey, 6, 0, 6.283); g.fill();
  }
});
const WINDOWS = canvasTex(64, 128, (g, w, h) => {
  g.fillStyle = "#5a6478"; g.fillRect(0, 0, w, h);
  for (let y = 6; y < h - 6; y += 12) for (let x = 6; x < w - 6; x += 14) { g.fillStyle = Math.random() < 0.7 ? "#ffe27a" : "#2a3040"; g.fillRect(x, y, 8, 7); }
});
const PLUCK_FACE = canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#050008";
  g.beginPath(); g.ellipse(94, 108, 26, 32, 0, 0, 6.283); g.fill();
  g.beginPath(); g.ellipse(162, 108, 26, 32, 0, 0, 6.283); g.fill();
  g.beginPath(); g.arc(128, 160, 58, 0.2, Math.PI - 0.2, false); g.lineTo(128 - 45, 155); g.arc(128, 155, 45, Math.PI - 0.1, 0.1, true); g.closePath(); g.fill();
});
const SWIRL = canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.3, "#9a7cff"); gr.addColorStop(1, "#1a0a50");
  g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 128, 0, 6.283); g.fill();
  g.strokeStyle = "rgba(220,230,255,0.75)"; g.lineWidth = 4;
  for (let k = 0; k < 3; k++) { g.beginPath(); for (let a = 0; a < 12; a += 0.1) { const rr = a / 12 * 120; g.lineTo(128 + Math.cos(a + k * 2.1) * rr, 128 + Math.sin(a + k * 2.1) * rr); } g.stroke(); }
});
function bandTex(color) {
  return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "rgba(120,60,20,0.25)" : "rgba(255,255,255,0.12)"; g.fillRect(0, i * h / 9 + Math.sin(i) * 3, w, h / 14 + (i % 3) * 3); }
  });
}
function strikerTex() {
  return canvasTex(256, 128, (g, w, h) => {
    const bands = ["#ffd14a","#3a8bff","#ff8a1f","#ffd14a","#3a8bff","#ff8a1f"];
    const bh = h / bands.length;
    for (let i = 0; i < bands.length; i++) { g.fillStyle = bands[i]; g.fillRect(0, i * bh, w, bh); }
    g.fillStyle = "rgba(0,0,0,0.5)";
    for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(1, 2.5), 0, 6.283); g.fill(); }
    g.fillStyle = "#1a1a24"; g.fillRect(w * 0.28, h * 0.42, w * 0.44, h * 0.16);
    g.fillStyle = "#4affff"; g.fillRect(w * 0.30, h * 0.44, w * 0.40, h * 0.10);
  });
}
function rockTex(color) {
  return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(0,0,0," + rand(0.05, 0.18) + ")"; g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(3, 14), 0, 6.283); g.fill(); }
  });
}
const RING_TEX = canvasTex(256, 256, (g, w, h) => {
  // ring of rock bits: drawn as dots around a circle so RingGeometry's UVs pick them up
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) {
    const a = rand(0, 6.283), d = rand(0.56, 1) * w / 2;
    g.fillStyle = ["#8a7e70", "#b5a898", "#6e6358", "#d0c4b4"][i % 4];
    g.globalAlpha = rand(0.5, 1);
    g.beginPath(); g.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, rand(0.8, 2.6), 0, 6.283); g.fill();
  }
  g.globalAlpha = 1;
});
const EARTH_THEMES = {
  normal: { water: "#2f7de0", land: "#3d9a46", poles: "#f2f6ff" },
  desert: { water: "#d9b26a", land: "#c48a3e", poles: "#eed7a1" },
  ice: { water: "#8ac2ef", land: "#d6edfa", poles: "#ffffff" },
  jungle: { water: "#1f4f7a", land: "#1f8b2e", poles: "#eafbe1" }
};
function earthTex(b) {
  return canvasTex(512, 256, (g, w, h) => {
    const th = EARTH_THEMES[b.theme] || EARTH_THEMES.normal; g.fillStyle = th.water; g.fillRect(0, 0, w, h);
    g.fillStyle = th.land;
    const land = [[90, 80, 60], [150, 130, 45], [300, 90, 70], [340, 170, 40], [430, 120, 55], [220, 200, 35]];
    for (const [x, y, r] of land) { g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.4, 0, 6.283); g.fill(); }
    g.fillStyle = th.poles; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
    for (const c of craters) { g.fillStyle = "rgba(60,30,10,0.9)"; g.beginPath(); g.arc((c.a / 6.283 % 1 + 1) % 1 * w, h * (0.3 + 0.4 * c.f), 18 + 20 * c.s, 0, 6.283); g.fill(); }
    for (const c of cities) { g.fillStyle = "#ffe27a"; g.beginPath(); g.arc((c.a / 6.283 % 1 + 1) % 1 * w, h * (0.2 + 0.6 * c.f), 5 * c.s + 2, 0, 6.283); g.fill(); }
    if (b.kbs) {
      g.strokeStyle = "rgba(170,60,220,0.9)"; g.lineWidth = 6;
      for (let i = 0; i < 9; i++) { g.beginPath(); let x = i * 57, y = 30 + (i * 37) % 190; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += 25; y += Math.sin(i + k) * 30; g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(120,255,120,0.9)"; g.beginPath(); g.arc((i * 97) % w, 40 + (i * 53) % 180, 8, 0, 6.283); g.fill(); }
    }
  });
}

// ---------- the sky: stars and far galaxies ----------
{
  const n = 3000, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = rand(-1, 1), a = rand(0, 6.283), r = 120000, s = Math.sqrt(1 - u * u);
    pos[i * 3] = Math.cos(a) * s * r; pos[i * 3 + 1] = u * r; pos[i * 3 + 2] = Math.sin(a) * s * r;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, map: dotTex, transparent: true, depthWrite: false })));
}
const galaxies = [];
for (let i = 0; i < 14; i++) {
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: ["#9fb8ff", "#ffc8f0", "#fff2c0"][i % 3], transparent: true, opacity: 0.0, depthWrite: false }));
  const a = rand(0, 6.283);
  m.position.set(Math.cos(a) * rand(20000, 45000), rand(-8000, 8000), Math.sin(a) * rand(20000, 45000));
  m.scale.set(rand(3000, 6000), rand(1200, 2400), 1);
  scene.add(m); galaxies.push(m);
}
const sunLight = new THREE.PointLight(0xfff2d0, 2.6, 0, 0);
scene.add(sunLight);
scene.add(new THREE.AmbientLight(0xffffff, 0.28));

// ---------- one 3D group for each thing in the game ----------
const meshes = new Map();   // body id -> group
const sphereGeo = new THREE.SphereGeometry(1, 40, 24);
const smallSphere = new THREE.SphereGeometry(1, 12, 8);
function makeMesh(b) {
  const g = new THREE.Group();
  g.userData.b = b;
  if (b.kind === "star") {
    g.userData.ball = new THREE.Mesh(sphereGeo, new THREE.MeshBasicMaterial({ color: b.color }));
    g.add(g.userData.ball);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: b.color, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(5, 5, 1); g.add(halo);
    const face = new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR_FACE, transparent: true, depthTest: false }));
    face.scale.set(1.7, 1.7, 1); face.visible = false; g.add(face); g.userData.face = face;
  } else if (b.kind === "monster") {
    const body = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ color: "#7b2fb0", emissive: "#2a0a40", roughness: 0.5 }));
    g.add(body);
    const face = new THREE.Sprite(new THREE.SpriteMaterial({ map: MONSTER_FACE, transparent: true, depthTest: false })); face.scale.set(1.5, 1.5, 1); g.add(face); g.userData.face = face;
    const armMat = new THREE.MeshStandardMaterial({ color: "#5b1f86", roughness: 0.6 });
    const segs = [];
    for (let i = 0; i < 8 * 7; i++) { const s = new THREE.Mesh(smallSphere, armMat); scene.add(s); segs.push(s); }
    g.userData.segs = segs;
    const moon = new THREE.Mesh(smallSphere, new THREE.MeshStandardMaterial({ color: "#e6e0ff", emissive: "#554a88" })); scene.add(moon); g.userData.holdMoon = moon;
  } else if (b.kind === "gate") {
    g.userData.ringGroup = new THREE.Group(); g.add(g.userData.ringGroup);
    g.userData.ringMat = new THREE.MeshStandardMaterial({ color: "#9aa3b5", metalness: 0.7, roughness: 0.35 });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.82, 48), new THREE.MeshBasicMaterial({ map: SWIRL, transparent: true, opacity: 0.3, side: THREE.DoubleSide }));
    g.add(disc); g.userData.disc = disc; g.userData.built = -1;
  } else {
    let mat;
    if (b.name === "Earth" || b.kbs) { mat = new THREE.MeshStandardMaterial({ map: earthTex(b), roughness: 0.8 }); g.userData.earthKey = ""; }
    else if (b.striker) mat = new THREE.MeshStandardMaterial({ map: strikerTex(), roughness: 0.6, metalness: 0.3 });
    else if (b.bands) mat = new THREE.MeshStandardMaterial({ map: bandTex(b.color), roughness: 0.9 });
    else if (b.kind === "asteroid") mat = new THREE.MeshStandardMaterial({ color: b.color, emissive: "#ff5a10", emissiveIntensity: 0.6, flatShading: true });
    else mat = new THREE.MeshStandardMaterial({ map: rockTex(b.color), roughness: 1 });
    const ball = new THREE.Mesh(sphereGeo, mat);
    if (b.kind === "asteroid") ball.scale.set(1.2, 0.8, 0.9);
    if (b.striker) ball.visible = false;
    g.add(ball); g.userData.ball = ball;
    if (b.striker) {
      const mg = new THREE.Group();
      const matYellow = new THREE.MeshStandardMaterial({ color: "#ffd14a", metalness: 0.4, roughness: 0.4 });
      const matBlue = new THREE.MeshStandardMaterial({ color: "#3a8bff", metalness: 0.4, roughness: 0.4 });
      const matOrange = new THREE.MeshStandardMaterial({ color: "#ff8a1f", metalness: 0.4, roughness: 0.4 });
      const matDark = new THREE.MeshStandardMaterial({ color: "#1a1a24", metalness: 0.5, roughness: 0.5 });
      const matVisor = new THREE.MeshBasicMaterial({ color: "#4affff" });
      // Scale so whole mecha spans about +/-1 in local units, matching g.scale = b.r
      // Torso
      const torso = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.7), matYellow);
      torso.position.y = 0.1; mg.add(torso);
      // Chest stripe
      const chest = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.35, 0.72), matBlue);
      chest.position.y = 0.45; mg.add(chest);
      // Shoulders
      const sL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.55), matOrange); sL.position.set(-0.75, 0.55, 0); mg.add(sL);
      const sR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.55), matOrange); sR.position.set(0.75, 0.55, 0); mg.add(sR);
      // Arms
      const armGeo = new THREE.CylinderGeometry(0.15, 0.17, 0.9, 8);
      const aL = new THREE.Mesh(armGeo, matYellow); aL.position.set(-0.75, 0.0, 0); mg.add(aL);
      const aR = new THREE.Mesh(armGeo, matYellow); aR.position.set(0.75, 0.0, 0); mg.add(aR);
      // Fists
      const fistGeo = new THREE.BoxGeometry(0.35, 0.3, 0.35);
      const fL = new THREE.Mesh(fistGeo, matOrange); fL.position.set(-0.75, -0.5, 0); mg.add(fL);
      const fR = new THREE.Mesh(fistGeo, matOrange); fR.position.set(0.75, -0.5, 0); mg.add(fR);
      // Hips
      const hip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.3, 0.6), matBlue); hip.position.y = -0.55; mg.add(hip);
      // Legs
      const legGeo = new THREE.CylinderGeometry(0.2, 0.22, 0.7, 10);
      const lL = new THREE.Mesh(legGeo, matYellow); lL.position.set(-0.3, -1.0, 0); mg.add(lL);
      const lR = new THREE.Mesh(legGeo, matYellow); lR.position.set(0.3, -1.0, 0); mg.add(lR);
      // Feet
      const footGeo = new THREE.BoxGeometry(0.4, 0.2, 0.55);
      const feL = new THREE.Mesh(footGeo, matOrange); feL.position.set(-0.3, -1.45, 0.08); mg.add(feL);
      const feR = new THREE.Mesh(footGeo, matOrange); feR.position.set(0.3, -1.45, 0.08); mg.add(feR);
      // Head
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.55), matYellow); head.position.y = 0.95; mg.add(head);
      // Visor
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.13, 0.03), matVisor);
      visor.position.set(0, 0.95, 0.28); mg.add(visor);
      // Antenna
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 6), matDark);
      ant.position.set(0.18, 1.3, 0); mg.add(ant);
      // Center the mecha and tilt forward slightly
      mg.scale.set(0.9, 0.9, 0.9);
      g.add(mg); g.userData.mecha = mg;
    }
    if (b.rings || b.tilt) {
      const ring = new THREE.Mesh(b.thinRing ? new THREE.RingGeometry(1.55, 1.8, 64) : new THREE.RingGeometry(1.35, 2.2, 64), new THREE.MeshBasicMaterial({ map: b.thinRing ? RING_TEX : null, color: b.thinRing ? "#ffffff" : (b.tilt ? "#c8f0ff" : "#e6d2a0"), transparent: true, opacity: b.tilt ? 0.35 : 0.75, side: THREE.DoubleSide }));
      ring.rotation.x = b.tilt ? 0.1 : -Math.PI / 2 + 0.35;
      if (b.tilt) ring.rotation.y = Math.PI / 2;
      g.add(ring);
    }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: "#ff2828", transparent: true, opacity: 0, depthWrite: false }));
    glow.scale.set(3.6, 3.6, 1); g.add(glow); g.userData.glow = glow;
    const eyes = new THREE.Sprite(new THREE.SpriteMaterial({ map: EYES_SHUT, transparent: true, depthWrite: false }));
    eyes.scale.set(1.25, 0.62, 1); g.add(eyes); g.userData.eyes = eyes;
    if (b.kind === "blackhole") {
      ball.material = new THREE.MeshBasicMaterial({ color: "#000000" });
      const disk = new THREE.Mesh(new THREE.RingGeometry(1.25, 2.8, 64), new THREE.MeshBasicMaterial({ map: DISK_TEX, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      disk.rotation.x = -Math.PI / 2 + 0.45; g.add(disk); g.userData.disk = disk;
      glow.material.color.set("#ff9a30");
    }
    if (b.kind === "deathmoon") { ball.material = new THREE.MeshStandardMaterial({ map: DEATH_TEX, metalness: 0.6, roughness: 0.4 }); glow.material.color.set("#66ff88"); }
    if (b.faceMap) {
      eyes.visible = false;
      const face = new THREE.Sprite(new THREE.SpriteMaterial({ map: b.faceMap === "death" ? DEATH_FACE : STAR_FACE, transparent: true, depthWrite: false }));
      g.add(face); g.userData.face = face;
    }
    if (b.name === "Earth" || b.kbs) {
      eyes.visible = false;
      const face = new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR_FACE, transparent: true, depthWrite: false }));
      face.visible = false; g.add(face); g.userData.face = face;
      const er = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.7, 96, 1), new THREE.MeshBasicMaterial({ map: RING_TEX, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      er.rotation.x = -Math.PI / 2 + 0.3; er.visible = false; g.add(er); g.userData.eRing = er;
    }
    const shieldM = new THREE.Mesh(sphereGeo, new THREE.MeshBasicMaterial({ color: "#66ffff", transparent: true, opacity: 0.18, depthWrite: false }));
    shieldM.visible = false; g.add(shieldM); g.userData.shield = shieldM;
    const smileSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: PLUCK_FACE, transparent: true, depthWrite: false }));
    smileSp.visible = false; g.add(smileSp); g.userData.smile = smileSp;
  }
  scene.add(g);
  meshes.set(b.id, g);
  return g;
}
function dropMesh(id) {
  const g = meshes.get(id); if (!g) return;
  scene.remove(g);
  if (g.userData.segs) { g.userData.segs.forEach(s => scene.remove(s)); scene.remove(g.userData.holdMoon); }
  meshes.delete(id);
}
const orbitLines = new Map();
const circleGeo = (() => { const pts = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * 6.283; pts.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a))); } return new THREE.BufferGeometry().setFromPoints(pts); })();
const orbitMat = new THREE.LineBasicMaterial({ color: 0x7896ff, transparent: true, opacity: 0.22 });

// particles, debris and the asteroid belt use one cloud of points
const MAXP = 4000;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(MAXP * 3), pCol = new Float32Array(MAXP * 3);
pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
const pMat = new THREE.PointsMaterial({ size: 2.2, vertexColors: true, map: dotTex, transparent: true, depthWrite: false });
const pCloud = new THREE.Points(pGeo, pMat); pCloud.frustumCulled = false; scene.add(pCloud);
const tmpC = new THREE.Color();

let laserCageMesh = null;
function ensureLaserCage() {
  if (laserCageMesh) return laserCageMesh;
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: "#ff2828", transparent: true, opacity: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.4, 0.2), mat);
    const a = i / 10 * Math.PI * 2;
    bar.position.set(Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25);
    grp.add(bar);
  }
  const equator = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 8, 48), mat);
  equator.rotation.x = Math.PI / 2;
  grp.add(equator);
  scene.add(grp); laserCageMesh = grp;
  return grp;
}
function syncSpace(dt) {
  if (laserCage) {
    const g = ensureLaserCage();
    g.visible = true;
    // position at earth
    const scale = earth.r * 1.6;
    g.scale.setScalar(scale);
    g.position.set(earth.x, 0, earth.y);
    g.rotation.y += dt * 0.6;
  } else if (laserCageMesh) {
    laserCageMesh.visible = false;
  }
  _syncSpaceRest(dt);
}
function _syncSpaceRest(dt) {
  const seen = new Set();
  for (const b of bodies) {
    if (b.dead && b !== earth) continue;
    if (b === earth && earth.dead) continue;
    seen.add(b.id);
    const g = meshes.get(b.id) || makeMesh(b);
    const u = g.userData;
    g.position.set(b.x, b.hgt || 0, b.y);
    if (b.kind === "star") {
      u.ball.scale.setScalar(b.r); g.children[1].scale.set(b.r * 4.4, b.r * 4.4, 1);
      u.face.visible = b.eye > 0.05; u.face.material.opacity = b.eye;
      const s = b.r * 1.7 * (1 + (b.chomp || 0) * 0.2); u.face.scale.set(s, s, 1);
      u.face.position.copy(toCamDir(g.position, b.r * 1.05)).sub(g.position);
      if (b === bodies[0]) sunLight.position.copy(g.position);
      continue;
    }
    if (b.kind === "monster") { syncMonster(b, g); continue; }
    if (b.kind === "gate") { syncGate(b, g); continue; }
    g.scale.setScalar(b.r);
    u.ball.rotation.y += dt * 0.3;
    if (u.earthKey !== undefined) {
      const key = cities.length + ":" + craters.length + ":" + (b.theme || "normal") + ":" + earthThemeKey;
      if (key !== u.earthKey) { u.earthKey = key; u.ball.material.map && u.ball.material.map.dispose(); u.ball.material.map = earthTex(b); u.ball.material.needsUpdate = true; }
      if (b.burn !== undefined) { const bk = 1 - 0.75 * (b.burn || 0); u.ball.material.color = new THREE.Color(bk, bk * 0.55, bk * 0.25); u.ball.material.needsUpdate = true; }
      if (u.face) {
        const fe = b.faceEye || 0;
        u.face.visible = fe > 0.05; u.face.material.opacity = fe;
        const sc = 1.6 * (1 + (b.chomp || 0) * 0.35); u.face.scale.set(sc, sc, 1);
        u.face.position.copy(toCamDir(g.position, b.r * 1.03)).sub(g.position).divideScalar(b.r);
        u.glow.material.opacity = 0.5 * fe;
      }
      if (u.eRing) { const ra = b.ringAmt || 0; u.eRing.visible = ra > 0.01; u.eRing.material.opacity = Math.min(0.9, ra); u.eRing.rotation.z += dt * 0.15; }
      u.shield.visible = b === earth && shield > 0; u.shield.scale.setScalar(1.6 + 0.05 * Math.sin(t * 4));
    }
    if (b.faceMap && u.face) {
      const sc = 1.6 * (1 + (b.chomp || 0) * 0.5); u.face.scale.set(sc, sc, 1);
      u.face.position.copy(toCamDir(g.position, b.r * 1.03)).sub(g.position).divideScalar(b.r);
    }
    if (u.disk) u.disk.rotation.z += dt * 1.5;
    if (b.hot && b.hot > 0.05 && u.ball && u.ball.material) {
      const h = Math.min(1, b.hot);
      u.ball.material.color = new THREE.Color(1, 1 - h * 0.85, 1 - h * 0.9);
      u.ball.material.emissive = new THREE.Color(h * 0.6, h * 0.05, 0);
      u.ball.material.needsUpdate = true;
    } else if (u.hotWas && u.ball && u.ball.material) {
      u.ball.material.color = new THREE.Color(1, 1, 1);
      u.ball.material.emissive = new THREE.Color(0, 0, 0);
      u.ball.material.needsUpdate = true;
    }
    if (u.ball) u.hotWas = b.hot && b.hot > 0.05;
    if (b.kind === "deathmoon") u.glow.material.opacity = 0.9 * (b.chomp || 0) / 0.4;
    else if (b.kind === "blackhole") u.glow.material.opacity = 0.8;
    else u.glow.material.opacity = Math.max(0.55 * b.eye, 0.5 * (b.faceEye || 0)) * (0.85 + 0.15 * Math.sin(t * 6));
    if (u.eyes.visible) {
      u.eyes.material.map = b.eye > 0.4 ? EYES_OPEN : EYES_SHUT;
      u.eyes.position.copy(toCamDir(g.position, b.r * 1.02)).sub(g.position).divideScalar(b.r);
      u.eyes.position.y += 0.15;
    }
    if (u.smile) {
      u.smile.visible = !!b.smiling;
      if (b.smiling) {
        if (u.eyes) u.eyes.visible = false;
        u.smile.scale.set(1.5, 1.5, 1);
        u.smile.position.copy(toCamDir(g.position, b.r * 1.03)).sub(g.position).divideScalar(b.r);
      }
    }
    if (b.kind === "asteroid" && Math.random() < 0.8) particles.push({ x: b.x + rand(-1, 1), y: b.y + rand(-1, 1), vx: rand(-2, 2), vy: rand(-2, 2), life: 0.6, max: 0.6, col: "#ff9a3c", r: 1 });
    // orbit line
    if (!b.parent && b.dist && b.state === "orbit" && ["planet"].includes(b.kind) || (b === earth && !b.parent)) {
      let L = orbitLines.get(b.id);
      if (!L) { L = new THREE.LineLoop(circleGeo, orbitMat); scene.add(L); orbitLines.set(b.id, L); }
      L.scale.setScalar(b.dist); L.visible = true;
    }
  }
  for (const id of [...meshes.keys()]) if (!seen.has(id)) dropMesh(id);
  for (const [id, L] of orbitLines) if (!seen.has(id) || !meshes.has(id)) { scene.remove(L); orbitLines.delete(id); }
  // points
  let n = 0;
  const put = (x, y, z, col, a) => { if (n >= MAXP) return; pPos[n * 3] = x; pPos[n * 3 + 1] = y; pPos[n * 3 + 2] = z; tmpC.set(col).multiplyScalar(a); pCol[n * 3] = tmpC.r; pCol[n * 3 + 1] = tmpC.g; pCol[n * 3 + 2] = tmpC.b; n++; };
  for (const a of belt) put(Math.cos(a.a) * a.d, Math.sin(a.a * 7) * 6, Math.sin(a.a) * a.d, "#8a8070", 1);
  for (const d of debris) put(d.x, (d.hy || 0), d.y, d.col || "#9a8a7a", 1);
  for (const p of particles) { if (p.hy === undefined) p.hy = rand(-1, 1) * Math.hypot(p.vx, p.vy) * 0.6; p.hy += (p.hv || 0); put(p.x, p.hy * (1 - p.life / p.max), p.y, p.col, Math.max(0, p.life / p.max)); }
  pGeo.setDrawRange(0, n);
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
  pMat.size = Math.max(1.5, 2.2 * Math.sqrt(cam.z)) * DPR;
  pMat.sizeAttenuation = false;
  syncBeams();
  syncPluckers();
  for (const gx of galaxies) gx.material.opacity = Math.min(0.85, Math.max(0, (0.06 - cam.z) * 20));
}
// laser beams: a small pool of glowing cylinders
const beamGeo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
const beamPool = [];
const _up = new THREE.Vector3(0, 1, 0), _dir = new THREE.Vector3();
const PORTAL_TEX = canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  gr.addColorStop(0, "#f0d0ff"); gr.addColorStop(0.3, "#9930d0"); gr.addColorStop(0.7, "#3a0855"); gr.addColorStop(1, "rgba(30,0,50,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const pluckerVis = new Map();
function syncPluckers() {
  for (const [pk, vis] of pluckerVis) if (!pluckers.includes(pk)) { scene.remove(vis.portal); scene.remove(vis.fist); pluckerVis.delete(pk); }
  for (const pk of pluckers) {
    let vis = pluckerVis.get(pk);
    if (!vis) {
      const portal = new THREE.Sprite(new THREE.SpriteMaterial({ map: PORTAL_TEX, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      const fist = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ color: "#d9c7a1", emissive: "#2a1e10", roughness: 0.6 }));
      scene.add(portal); scene.add(fist);
      vis = { portal, fist }; pluckerVis.set(pk, vis);
    }
    vis.portal.position.set(pk.x, 0, pk.y);
    const sc = pk.r * 2.2 * pk.open; vis.portal.scale.set(sc, sc, 1);
    vis.portal.material.opacity = pk.open;
    vis.portal.material.rotation = pk.life * 2;
    const reach = pk.r * 0.4 + pk.r * 1.3 * pk.fist;
    const fx = pk.x + Math.cos(pk.dir) * reach, fy = pk.y + Math.sin(pk.dir) * reach;
    vis.fist.position.set(fx, 0, fy);
    vis.fist.scale.setScalar(pk.r * 0.55 * Math.max(0.3, pk.open));
    vis.fist.visible = pk.open > 0.2;
  }
}
function syncBeams() {
  while (beamPool.length < beams.length && beamPool.length < 24) {
    const m = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: "#66ff88", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.frustumCulled = false; scene.add(m); beamPool.push(m);
  }
  beamPool.forEach((m, i) => {
    const bm = beams[i];
    if (!bm) { m.visible = false; return; }
    m.visible = true;
    _dir.set(bm.x2 - bm.x1, 0, bm.y2 - bm.y1);
    const len = _dir.length() || 1;
    m.position.set((bm.x1 + bm.x2) / 2, 0, (bm.y1 + bm.y2) / 2);
    m.quaternion.setFromUnitVectors(_up, _dir.normalize());
    const w = bm.w * (0.7 + 0.3 * Math.sin(t * 40));
    m.scale.set(w, len, w);
    m.material.color.set(bm.col); m.material.opacity = Math.min(1, bm.life / bm.max * 2);
  });
}
// a point on the side of a ball that faces the camera
const _v = new THREE.Vector3();
function toCamDir(center, dist) {
  _v.copy(camera.position).sub(center).normalize().multiplyScalar(dist);
  return _v.clone().add(center);
}
function syncMonster(m, g) {
  const u = g.userData, r = m.r;
  g.scale.setScalar(r);
  u.face.position.copy(toCamDir(g.position, r * 1.02)).sub(g.position).divideScalar(r);
  let k = 0;
  u.holdMoon.visible = false;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283 + t * 0.4;
    const held = (m.grabs || []).find(x => x.arm === i && x.b.state === "grabbed");
    let tipx = 0, tipy = 0, tiph = 0;
    for (let s = 1; s <= 7; s++) {
      const f = s / 7;
      let x, y, h;
      if (held) {
        const tx = held.b.x - Math.cos(a) * held.b.r * 0.3, ty = held.b.y - Math.sin(a) * held.b.r * 0.3;
        const cx = m.x + Math.cos(a + 0.3) * r * 2, cy = m.y + Math.sin(a + 0.3) * r * 2;
        x = (1 - f) * (1 - f) * m.x + 2 * (1 - f) * f * cx + f * f * tx;
        y = (1 - f) * (1 - f) * m.y + 2 * (1 - f) * f * cy + f * f * ty;
        h = Math.sin(f * Math.PI) * r * 0.6 + f * held.b.r * 0.15;
      } else {
        const wav = Math.sin(t * 3 + i + s * 0.8) * 0.35;
        x = m.x + Math.cos(a + wav * f) * r * 2.6 * f;
        y = m.y + Math.sin(a + wav * f) * r * 2.6 * f;
        h = Math.sin(t * 2.4 + i * 1.3 + s * 0.7) * r * 0.5 * f;
      }
      const seg = u.segs[k++];
      seg.position.set(x, h, y); seg.scale.setScalar(r * (0.24 - f * 0.1));
      tipx = x; tipy = y; tiph = h;
    }
    if (m.holdMoon && m.holdMoon.arm === i) {
      u.holdMoon.visible = true; u.holdMoon.position.set(tipx, tiph, tipy); u.holdMoon.scale.setScalar(3.5 * m.holdMoon.grow + 0.1);
    }
  }
}
function syncGate(gb, g) {
  const u = g.userData, r = gb.r;
  g.scale.setScalar(r);
  g.lookAt(camera.position);
  const built = Math.floor(gb.build * 12);
  if (built !== u.built) {
    u.built = built;
    u.ringGroup.clear();
    for (let i = 0; i < 12; i++) {
      const seg = new THREE.Mesh(new THREE.TorusGeometry(1, 0.14, 10, 8, 6.283 / 12 * 0.85), i < built ? u.ringMat : new THREE.MeshBasicMaterial({ color: "#566", transparent: true, opacity: 0.2 }));
      seg.rotation.z = i / 12 * 6.283; u.ringGroup.add(seg);
    }
  }
  u.disc.material.opacity = gb.open ? 1 : gb.build >= 1 ? 0.35 : 0.05;
  u.disc.rotation.z -= gb.open ? 0.12 : 0.01;
  if (gb.build < 1 && Math.random() < 0.3) { const a = rand(0, 6.28); particles.push({ x: gb.x + Math.cos(a) * r, y: gb.y + Math.sin(a) * r, vx: rand(-6, 6), vy: rand(-6, 6), life: 0.5, max: 0.5, col: "#ffe27a", r: 0.8 }); }
}

// ---------- name labels drawn on a flat layer over the 3D ----------
const _p = new THREE.Vector3();
function screenOf(b) {
  _p.set(b.x, b.hgt || 0, b.y).project(camera);
  if (_p.z > 1 || _p.z < -1) return null;
  const sx = (_p.x + 1) / 2 * W, sy = (1 - _p.y) / 2 * H;
  const d = camera.position.distanceTo(new THREE.Vector3(b.x, b.hgt || 0, b.y));
  const pr = b.r / d * (H / 2) / Math.tan(camera.fov * Math.PI / 360);
  return { x: sx, y: sy, r: pr };
}
function drawLabels() {
  lctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  lctx.clearRect(0, 0, W, H);
  if (surf) return;
  lctx.font = "13px -apple-system, sans-serif"; lctx.textAlign = "center";
  for (const b of bodies) {
    if (b.dead || b.kind === "thrown" || b.kind === "asteroid") continue;
    const s = screenOf(b); if (!s) continue;
    if (b.kind === "moon" && s.r < 2.5 && !b.awake) continue;
    if (s.x < -50 || s.x > W + 50 || s.y < -50 || s.y > H + 50) continue;
    lctx.fillStyle = b.awake ? "#ff8080" : "rgba(255,255,255,0.78)";
    lctx.fillText(b.name, s.x, s.y + Math.max(s.r, 3) + 15);
  }
  if (cam.z < 0.06) {
    lctx.fillStyle = "rgba(255,255,255,0.75)"; lctx.font = "15px -apple-system, sans-serif";
    lctx.fillText("Our solar system is the tiny dot in the middle. The fuzzy glows are other galaxies.", W / 2, H - 120);
  }
}
// tap: find the thing under your finger, or the spot on the floor of space
function pickAt(sx, sy) {
  let best = null, bd = 1e9;
  for (const b of bodies) {
    if (b.dead) continue;
    const s = screenOf(b); if (!s) continue;
    const d = Math.hypot(s.x - sx, s.y - sy) - s.r;
    if (d < 22 && d < bd) { bd = d; best = b; }
  }
  return best;
}
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function floorAt(sx, sy) {
  ray.setFromCamera(new THREE.Vector2(sx / W * 2 - 1, -(sy / H * 2 - 1)), camera);
  const hit = new THREE.Vector3();
  if (ray.ray.intersectPlane(plane, hit)) return { x: hit.x, y: hit.z };
  const p = ray.ray.at(camDist(), new THREE.Vector3()); return { x: p.x, y: p.z };
}

// ---------- touch: drag to spin, pinch to zoom, buttons to fly ----------
const pts = new Map();
let dragStart = null, pinchStart = null, moved = false;
cv.addEventListener("pointerdown", e => {
  cv.setPointerCapture(e.pointerId);
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size === 1) { dragStart = { x: e.clientX, y: e.clientY, th: cam.th, ph: cam.ph }; moved = false; }
  if (pts.size === 2) { const [a, b] = [...pts.values()]; pinchStart = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z }; moved = true; }
});
cv.addEventListener("pointermove", e => {
  if (!pts.has(e.pointerId)) return;
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size === 2 && pinchStart) {
    const [a, b] = [...pts.values()];
    cam.z = clampZ(pinchStart.z * Math.hypot(a.x - b.x, a.y - b.y) / pinchStart.d); cam.tz = cam.tx !== null ? cam.z : cam.tz;
  } else if (pts.size === 1 && dragStart) {
    const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
    if (Math.hypot(dx, dy) > 10) moved = true;
    if (moved) { cam.th = dragStart.th - dx * 0.006; cam.ph = Math.max(0.08, Math.min(3.06, dragStart.ph - dy * 0.006)); }
  }
});
function endPtr(e) {
  if (!pts.has(e.pointerId)) return;
  pts.delete(e.pointerId);
  if (pts.size === 0) {
    if (!moved && dragStart && !surf) tap(floorAt(e.clientX, e.clientY), pickAt(e.clientX, e.clientY));
    dragStart = null; pinchStart = null;
  } else if (pts.size === 1) {
    const p = [...pts.values()][0];
    dragStart = { x: p.x, y: p.y, th: cam.th, ph: cam.ph }; pinchStart = null;
  }
}
cv.addEventListener("pointerup", endPtr);
cv.addEventListener("pointercancel", endPtr);
cv.addEventListener("wheel", e => { e.preventDefault(); cam.z = clampZ(cam.z * Math.exp(-e.deltaY * 0.0015)); if (cam.tx !== null) cam.tz = cam.z; }, { passive: false });
document.addEventListener("gesturestart", e => e.preventDefault());
const fly = { f: false, b: false, u: false, d: false };
function holdFly(id, key) {
  const el = $(id);
  el.addEventListener("pointerdown", e => { e.preventDefault(); fly[key] = true; cam.tx = null; });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) el.addEventListener(ev, () => fly[key] = false);
}
holdFly("flyF", "f"); holdFly("flyB", "b");
window.addEventListener("keydown", e => {
  if (surf) return;
  if (e.key === "w" || e.key === "ArrowUp") fly.f = true;
  if (e.key === "s" || e.key === "ArrowDown") fly.b = true;
});
window.addEventListener("keyup", e => {
  if (e.key === "w" || e.key === "ArrowUp") fly.f = false;
  if (e.key === "s" || e.key === "ArrowDown") fly.b = false;
});
$("findEarth").addEventListener("click", () => { if (earth && !earth.dead) flyTo(earth.x, earth.y, 2); cam.h = 0; });

function placeCamera(dt) {
  if (cam.tx !== null) {
    const k = Math.min(1, dt * 2.5);
    cam.x += (cam.tx - cam.x) * k; cam.y += (cam.ty - cam.y) * k; cam.z += (cam.tz - cam.z) * k; cam.h += (0 - cam.h) * k;
    if (Math.abs(cam.tz - cam.z) < 0.01 && Math.hypot(cam.tx - cam.x, cam.ty - cam.y) < 1) cam.tx = null;
  }
  const d = camDist();
  const fwd = new THREE.Vector3(-Math.sin(cam.ph) * Math.cos(cam.th), -Math.cos(cam.ph), -Math.sin(cam.ph) * Math.sin(cam.th));
  if (fly.f || fly.b) {
    const sp = d * 0.9 * dt * (fly.f ? 1 : -1);
    cam.x += fwd.x * sp; cam.h += fwd.y * sp; cam.y += fwd.z * sp;
  }
  const sx = shake > 0 ? rand(-shake, shake) * 0.3 : 0, sy = shake > 0 ? rand(-shake, shake) * 0.3 : 0;
  shake = Math.max(0, shake - 0.6);
  camera.position.set(cam.x - fwd.x * d + sx, cam.h - fwd.y * d + sy, cam.y - fwd.z * d);
  camera.lookAt(cam.x, cam.h, cam.y);
}

// =====================================================================
//  Flying down to a planet, in 3D
// =====================================================================
const surfScene = new THREE.Scene();
const surfCam = new THREE.PerspectiveCamera(60, 1, 0.1, 5000);
let surfStuff = [];
const SG = 30; // Earth gravity in game units
function groundH(x, z) {
  if (!surf) return 0;
  const s = surf.seed;
  let h = Math.sin(x * 0.03 + s) * 3 + Math.sin(z * 0.025 + s * 2) * 3 + Math.sin((x + z) * 0.08 + s * 3) * 0.8;
  if (surf.b === earth) h *= 0.4;
  return h;
}
function addS(o) { surfScene.add(o); surfStuff.push(o); return o; }
function buildSurface() {
  for (const o of surfStuff) surfScene.remove(o);
  surfStuff = [];
  const s = surf, b = s.b;
  const sky = SKY[b.name] || (GRAV[b.name] < 0.4 || b.kind !== "planet" ? ["#000000", "#0a0a14"] : ["#2a2a5a", "#7a7ab0"]);
  surfScene.background = new THREE.Color(sky[0]);
  surfScene.fog = s.gas ? new THREE.Fog(sky[1], 20, 160) : sky[0] === "#000000" ? null : new THREE.Fog(sky[1], 120, 420);
  addS(new THREE.AmbientLight(0xffffff, 0.55));
  const sunL = addS(new THREE.DirectionalLight(0xfff2d0, 1.6)); sunL.position.set(-200, 300, -150);
  if (sky[0] === "#000000") {
    const n = 1500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = rand(0.05, 1), a = rand(0, 6.283), r = 2500, q = Math.sqrt(1 - u * u); pos[i * 3] = Math.cos(a) * q * r; pos[i * 3 + 1] = u * r; pos[i * 3 + 2] = Math.sin(a) * q * r; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    addS(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, map: dotTex, transparent: true, depthWrite: false, fog: false })));
  }
  // what you see in the sky
  if (b.parent && !b.parent.dead) {
    const P = b.parent, R = b.name === "Phobos" ? 900 : 260;
    const mat = P === earth ? new THREE.MeshStandardMaterial({ map: earthTex(P) }) : P.bands ? new THREE.MeshStandardMaterial({ map: bandTex(P.color) }) : new THREE.MeshStandardMaterial({ map: rockTex(P.color) });
    mat.fog = false;
    const big = addS(new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), mat));
    big.position.set(b.name === "Phobos" ? 250 : 500, b.name === "Phobos" ? 450 : 700, b.name === "Phobos" ? -1700 : -1900);
    s.skyBall = big;
    const eyes = addS(new THREE.Sprite(new THREE.SpriteMaterial({ map: EYES_OPEN, transparent: true, fog: false })));
    eyes.scale.set(R * 1.3, R * 0.65, 1);
    eyes.position.copy(big.position).add(new THREE.Vector3(0, R * 0.15, R * 1.05));
    eyes.visible = !!(P.awake);
    s.skyEyes = eyes;
  } else {
    const sunS = addS(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: "#ffd54a", transparent: true, fog: false, depthWrite: false })));
    const sz = b.name === "Mercury" ? 700 : 260; sunS.scale.set(sz, sz, 1); sunS.position.set(-900, 900, -1800);
  }
  if (b.name === "Saturn") {
    const ring = addS(new THREE.Mesh(new THREE.RingGeometry(900, 1300, 96), new THREE.MeshBasicMaterial({ color: "#f0e1b4", transparent: true, opacity: 0.55, side: THREE.DoubleSide, fog: false })));
    ring.position.set(0, -300, 0); ring.rotation.x = -Math.PI / 2 + 0.25;
  }
  if (s.gas) {
    // layers of clouds to sink through
    const cm = new THREE.SpriteMaterial({ map: glowTex, color: sky[1], transparent: true, opacity: 0.55, depthWrite: false });
    const cm2 = new THREE.SpriteMaterial({ map: glowTex, color: "#7a4a2a", transparent: true, opacity: 0.35, depthWrite: false });
    s.clouds = [];
    for (let i = 0; i < 260; i++) {
      const c = addS(new THREE.Sprite(i % 3 ? cm : cm2));
      c.position.set(rand(-200, 200), rand(-600, 40), rand(-200, 200)); c.scale.set(rand(40, 90), rand(14, 26), 1);
      s.clouds.push(c);
    }
  } else {
    const size = 420, seg = 140;
    const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, cols = new Float32Array(p.count * 3);
    const base = new THREE.Color(b === earth ? "#3d8a3a" : b.color), dark = base.clone().multiplyScalar(0.55);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = groundH(x, z); p.setY(i, h);
      const c = base.clone().lerp(dark, Math.min(1, Math.max(0, 0.5 - h / 8 + rand(-0.08, 0.08))));
      cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(cols, 3)); geo.computeVertexNormals();
    addS(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })));
    if (b !== earth) {
      const rockM = new THREE.MeshStandardMaterial({ color: dark, flatShading: true });
      const rockG = new THREE.DodecahedronGeometry(1, 0);
      for (let i = 0; i < 90; i++) { const x = rand(-200, 200), z = rand(-200, 200), r = rand(0.4, 2.2); const m = addS(new THREE.Mesh(rockG, rockM)); m.position.set(x, groundH(x, z) + r * 0.3, z); m.scale.set(r, r * 0.7, r); m.rotation.set(rand(0, 3), rand(0, 3), 0); }
      // craters
      const crM = new THREE.MeshStandardMaterial({ color: dark.clone().multiplyScalar(0.7), roughness: 1 });
      for (let i = 0; i < 25; i++) { const x = rand(-200, 200), z = rand(-200, 200), r = rand(3, 9); const c = addS(new THREE.Mesh(new THREE.CircleGeometry(r, 24), crM)); c.rotation.x = -Math.PI / 2; c.position.set(x, groundH(x, z) + 0.15, z); }
    } else {
      // cities become buildings
      const bm = new THREE.MeshStandardMaterial({ map: WINDOWS, emissive: "#ffffff", emissiveMap: WINDOWS, emissiveIntensity: 0.35 });
      cities.forEach((c, ci) => {
        const cx = Math.cos(ci * 2.4) * (30 + ci * 12), cz = Math.sin(ci * 2.4) * (30 + ci * 12);
        for (let k = 0; k < 7; k++) {
          const x = cx + rand(-12, 12), z = cz + rand(-12, 12), h = rand(5, 22), w = rand(3, 6);
          const m = addS(new THREE.Mesh(new THREE.BoxGeometry(w, h, w), bm)); m.position.set(x, groundH(x, z) + h / 2, z);
        }
      });
      const treeM = new THREE.MeshStandardMaterial({ color: "#2f6f2a" }), trunkM = new THREE.MeshStandardMaterial({ color: "#6b4a2a" });
      for (let i = 0; i < 70; i++) { const x = rand(-200, 200), z = rand(-200, 200); const tr = addS(new THREE.Mesh(new THREE.ConeGeometry(1.6, 5, 7), treeM)); tr.position.set(x, groundH(x, z) + 3.2, z); const tk = addS(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.2), trunkM)); tk.position.set(x, groundH(x, z) + 0.6, z); }
    }
    if (s.laser) {
      const cx = 14, cz = -10, gy = groundH(cx, cz);
      const metal = new THREE.MeshStandardMaterial({ color: "#6a7080", metalness: 0.6, roughness: 0.4 });
      const base = addS(new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 3, 16), metal)); base.position.set(cx, gy + 1.5, cz);
      const dome = addS(new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 12, 0, 6.283, 0, Math.PI / 2), metal)); dome.position.set(cx, gy + 3, cz);
      const barrel = addS(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 9, 12), new THREE.MeshStandardMaterial({ color: "#8a90a0", metalness: 0.7 })));
      const tip = new THREE.Vector3(cx, gy + 4, cz);
      const dir = s.skyBall.position.clone().sub(tip).normalize();
      barrel.position.copy(tip).addScaledVector(dir, 4.5);
      barrel.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      s.cannonTip = tip.clone().addScaledVector(dir, 9);
      const beam = addS(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1, 10), new THREE.MeshBasicMaterial({ color: "#ff3030", transparent: true, opacity: 0.9, fog: false })));
      beam.visible = false; s.beamMesh = beam;
      const core = addS(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1, 8), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false })));
      core.visible = false; s.beamCore = core;
    }
  }
  // the player: the god of this universe
  const p = new THREE.Group();
  const suit = new THREE.MeshStandardMaterial({ color: "#f4f4ff", emissive: "#5a5a50", roughness: 0.5 });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 1.4, 12), suit); torso.position.y = 1.5; p.add(torso);
  for (const sx of [-0.28, 0.28]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.9, 8), suit); leg.position.set(sx, 0.45, 0); p.add(leg); }
  for (const sx of [-0.75, 0.75]) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.1, 8), suit); arm.position.set(sx, 1.55, 0); arm.rotation.z = sx * 0.3; p.add(arm); }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), suit); head.position.y = 2.6; p.add(head);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshStandardMaterial({ color: "#2a3a6a", metalness: 0.8, roughness: 0.2 })); visor.position.set(0, 2.62, 0.25); visor.scale.set(1, 0.8, 0.7); p.add(visor);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 8, 24), new THREE.MeshBasicMaterial({ color: "#ffd54a" })); halo.position.y = 3.35; halo.rotation.x = Math.PI / 2; p.add(halo);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: "#fff0a0", transparent: true, opacity: 0.45, depthWrite: false })); glow.scale.set(5, 5, 1); glow.position.y = 1.6; p.add(glow);
  s.player = addS(p);
}
function flyDown(b) {
  if (!canLand(b)) return;
  hideCard();
  const g = GRAV[b.name] || (b.kind === "planet" ? 0.6 + (b.id % 7) / 7 : 0.1);
  surf = { b, px: 0, pz: 8, py: GAS[b.name] ? 0 : 30, vy: 0, onGround: false, g, gas: !!GAS[b.name], laser: b.name === "Phobos", beam: 0, seed: b.id * 13.7, said: false, marsAwake: false, heading: Math.PI, cth: 0, cph: 1.2, cd: 14 };
  buildSurface();
  surf.py = surf.gas ? 0 : groundH(0, 8) + 6;
  $("bottom").style.display = "none"; $("panel").style.display = "none"; $("findEarth").style.display = "none"; $("flyCtl").style.display = "none";
  $("surfCtl").style.display = "flex";
  $("laserBtn").style.display = surf.laser ? "block" : "none";
  hint("You flew down to " + b.name + ". " + (SURF_FACT[b.name] || "Gravity here is " + g.toFixed(1) + " times Earth's."));
  blip(440);
}
function flyUp(msg) {
  if (!surf) return;
  const b = surf.b; surf = null;
  for (const o of surfStuff) surfScene.remove(o); surfStuff = [];
  $("bottom").style.display = "flex"; $("findEarth").style.display = ""; $("flyCtl").style.display = "flex";
  $("surfCtl").style.display = "none";
  setMode("look");
  if (!b.dead) flyTo(b.x, b.y, 2.5);
  if (msg) hint(msg);
  blip(660);
}
const sk2 = { f: false, b: false, l: false, r: false };
function updateSurface(dt) {
  const s = surf, G = SG * s.g;
  // left / right turn the view, up / down walk
  if (sk2.l) s.cth += dt * 2; if (sk2.r) s.cth -= dt * 2;
  const fx = -Math.sin(s.cth), fz = -Math.cos(s.cth);
  const walk = (sk2.f ? 1 : 0) - (sk2.b ? 1 : 0);
  if (walk) { s.px += fx * walk * 9 * dt; s.pz += fz * walk * 9 * dt; s.heading = Math.atan2(fx * walk, fz * walk); }
  s.px = Math.max(-195, Math.min(195, s.px)); s.pz = Math.max(-195, Math.min(195, s.pz));
  if (s.gas) {
    s.vy -= G * 0.06 * dt; s.vy = Math.max(s.vy, -3 * s.g); s.py += s.vy * dt;
    if (s.py < -150 && !s.said) { s.said = true; hint("The deeper you sink, the hotter and more squeezed it gets. There is still no ground. Tap Fly Up."); }
    if (s.py < -580) s.py = -580;
  } else {
    s.vy -= G * dt; s.py += s.vy * dt;
    const gy = groundH(s.px, s.pz);
    if (s.py <= gy) { s.py = gy; s.vy = 0; s.onGround = true; } else s.onGround = false;
    if (s.py > 160) { flyUp("You jumped so hard you floated off " + s.b.name + ". Its gravity is too weak to pull you back."); return; }
  }
  if (s.beam > 0) s.beam -= dt;
}
function jump() {
  if (!surf) return;
  if (surf.gas) { surf.vy = 6; blip(500); return; }
  if (surf.onGround) { surf.vy = 12; surf.onGround = false; blip(500); }
}
function renderSurface() {
  const s = surf;
  surfCam.aspect = W / H; surfCam.updateProjectionMatrix();
  s.player.position.set(s.px, s.py, s.pz);
  s.player.rotation.y = s.heading;
  s.player.children[6].rotation.z += 0.03;
  const d = s.cd;
  surfCam.position.set(s.px + Math.sin(s.cth) * Math.sin(s.cph) * d, s.py + Math.cos(s.cph) * d + 2, s.pz + Math.cos(s.cth) * Math.sin(s.cph) * d);
  if (!s.gas) surfCam.position.y = Math.max(surfCam.position.y, groundH(surfCam.position.x, surfCam.position.z) + 1);
  surfCam.lookAt(s.px, s.py + 2, s.pz);
  if (s.clouds) for (const c of s.clouds) { c.position.x += 0.05 * ((c.id % 3) + 1); if (c.position.x > 200) c.position.x = -200; }
  if (s.gas) surfScene.background.set(SKY[s.b.name] ? SKY[s.b.name][0] : "#333").multiplyScalar(Math.max(0.25, 1 + s.py / 700));
  if (s.skyEyes) s.skyEyes.visible = !!(s.b.parent && s.b.parent.awake) || s.marsAwake;
  if (s.beamMesh) {
    const on = s.beam > 0;
    s.beamMesh.visible = s.beamCore.visible = on;
    if (on) {
      const a = s.cannonTip, bpos = s.skyBall.position, mid = a.clone().add(bpos).multiplyScalar(0.5), len = a.distanceTo(bpos);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), bpos.clone().sub(a).normalize());
      for (const m of [s.beamMesh, s.beamCore]) { m.position.copy(mid); m.quaternion.copy(q); m.scale.set(1 + Math.sin(t * 40) * 0.3, len, 1 + Math.sin(t * 40) * 0.3); }
    }
  }
  renderer.render(surfScene, surfCam);
  // name and gravity box
  lctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  lctx.clearRect(0, 0, W, H);
  lctx.fillStyle = "rgba(0,0,0,0.55)"; lctx.fillRect(10, H - 160, 270, 54);
  lctx.fillStyle = "#fff"; lctx.font = "bold 18px -apple-system, sans-serif"; lctx.textAlign = "left";
  lctx.fillText(s.b.name, 20, H - 138);
  lctx.font = "15px -apple-system, sans-serif";
  lctx.fillText(s.gas ? "No ground. Gravity: " + s.g + " x Earth" : "Gravity: " + gravText(s.g), 20, H - 116);
}
function gravText(g) {
  if (g === 1) return "same as Earth";
  if (Math.abs(g - 0.17) < 0.02) return "about 1/6 of Earth";
  if (Math.abs(g - 0.38) < 0.02) return "about 3/8 of Earth";
  if (g < 0.05) return "super weak";
  return g.toFixed(2) + " x Earth";
}
// spin the view around the player with a finger
cv.addEventListener("pointerdown", e => { if (surf) { surf.dragTh0 = surf.cth; surf.dragPh0 = surf.cph; surf.dx0 = e.clientX; surf.dy0 = e.clientY; } });
cv.addEventListener("pointermove", e => {
  if (!surf || surf.dx0 === undefined || pts.size !== 1) return;
  const dx = e.clientX - surf.dx0, dy = e.clientY - surf.dy0;
  if (Math.hypot(dx, dy) < 10) return;
  surf.cth = surf.dragTh0 - dx * 0.006; surf.cph = Math.max(0.3, Math.min(1.75, surf.dragPh0 - dy * 0.006));
});
cv.addEventListener("pointerup", () => { if (surf) surf.dx0 = undefined; });
function holdBtn(id, key) {
  const el = $(id);
  el.addEventListener("pointerdown", e => { e.preventDefault(); sk2[key] = true; });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) el.addEventListener(ev, () => sk2[key] = false);
}
holdBtn("leftBtn", "l"); holdBtn("rightBtn", "r"); holdBtn("fwdBtn", "f"); holdBtn("backBtn", "b");
$("jumpBtn").addEventListener("pointerdown", e => { e.preventDefault(); jump(); });
$("upBtn").addEventListener("click", () => flyUp());
$("laserBtn").addEventListener("click", fireLaser);
window.addEventListener("keydown", e => {
  if (!surf) return;
  if (e.key === "ArrowLeft" || e.key === "a") sk2.l = true;
  if (e.key === "ArrowRight" || e.key === "d") sk2.r = true;
  if (e.key === "ArrowUp" || e.key === "w") sk2.f = true;
  if (e.key === "ArrowDown" || e.key === "s") sk2.b = true;
  if (e.key === " ") { e.preventDefault(); jump(); }
});
window.addEventListener("keyup", e => {
  if (e.key === "ArrowLeft" || e.key === "a") sk2.l = false;
  if (e.key === "ArrowRight" || e.key === "d") sk2.r = false;
  if (e.key === "ArrowUp" || e.key === "w") sk2.f = false;
  if (e.key === "ArrowDown" || e.key === "s") sk2.b = false;
});

// ---------- Patrica's song ----------
// Patrick's rhythm: "dd dddd d ddd ddddd ddd ddd dddd" -> groups of 2, 4, 1, 3, 5, 3, 3, 4 quick notes
const SONG_GROUPS = [2, 4, 1, 3, 5, 3, 3, 4];
const SONG_ROOTS = [73.42, 73.42, 87.31, 110.0, 98.0, 87.31, 82.41, 73.42]; // deep notes: D, D, F, A, G, F, E, D
let songOn = true, songNext = 0, songGroup = 0, songTimer = null;
function songNote(time, freq, len, loud) {
  const o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
  o.type = "sawtooth"; o.frequency.value = freq;
  o2.type = "sine"; o2.frequency.value = freq / 2;
  f.type = "lowpass"; f.frequency.value = 520; f.Q.value = 6;
  g.gain.setValueAtTime(0.0001, time);
  g.gain.exponentialRampToValueAtTime(0.16 * loud, time + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, time + len);
  o.connect(f); o2.connect(f); f.connect(g); g.connect(AC.destination);
  o.start(time); o2.start(time); o.stop(time + len + 0.02); o2.stop(time + len + 0.02);
}
function songKick(time) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.frequency.setValueAtTime(120, time); o.frequency.exponentialRampToValueAtTime(40, time + 0.18);
  g.gain.setValueAtTime(0.35, time); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.25);
  o.connect(g); g.connect(AC.destination); o.start(time); o.stop(time + 0.3);
}
function songTick() {
  const patricaHere = bodies.some(b => b.kind === "monster" && !b.dead);
  $("songBtn").style.display = patricaHere ? "" : "none";
  if (!AC || !songOn || !patricaHere || edOpen || lunarOn) { songNext = 0; return; }
  if (songNext < AC.currentTime) songNext = AC.currentTime + 0.05;
  if (customSong) {
    while (songNext < AC.currentTime + 0.3) { playColumn(customSong, songGroup % ED_COLS, songNext); songGroup = (songGroup + 1) % ED_COLS; songNext += ED_STEP; }
    return;
  }
  while (songNext < AC.currentTime + 0.3) {
    const n = SONG_GROUPS[songGroup], root = SONG_ROOTS[songGroup], step = 0.13;
    songKick(songNext);
    for (let i = 0; i < n; i++) {
      const up = [1, 1.5, 1.2, 2][i % 4];
      songNote(songNext + i * step, root * (i === n - 1 ? up : 1), step * 0.9, i === 0 ? 1.2 : 0.9);
    }
    songNext += n * step + 0.26;
    songGroup = (songGroup + 1) % SONG_GROUPS.length;
  }
}
songTimer = setInterval(songTick, 100);
$("songBtn").addEventListener("click", () => { songOn = !songOn; $("songBtn").textContent = songOn ? "Song: On" : "Song: Off"; });

// ---------- song editor: tap squares to make Patrica's song ----------
const ED_ROWS = [
  { name: "High D", f: 293.66 }, { name: "C", f: 261.63 }, { name: "A", f: 220.0 }, { name: "G", f: 196.0 },
  { name: "F", f: 174.61 }, { name: "E", f: 164.81 }, { name: "D", f: 146.83 }, { name: "Low A", f: 110.0 },
  { name: "Deep D", f: 73.42 }, { name: "Drum", drum: true }
];
const ED_COLS = 16, ED_STEP = 0.15;
let edGrid = null, edPlaying = false, edCol = 0, edNext = 0, customSong = null, edOpen = false, edTarget = "patrica", lunarSong = null, lunarOn = false, lunarCol = 0, lunarNext = 0;
function lunarDefault() {
  const g = ED_ROWS.map(() => Array(ED_COLS).fill(false));
  [0, 2, 4, 6, 8, 10, 12, 14].forEach(c => g[9][c] = true);
  [0, 1, 2, 3].forEach(c => g[8][c] = true); [4, 5, 6, 7].forEach(c => g[7][c] = true);
  [8, 9, 10, 11].forEach(c => g[4][c] = true); [12, 13, 14, 15].forEach(c => g[6][c] = true);
  return g;
}
function edDefault() {
  const g = ED_ROWS.map(() => Array(ED_COLS).fill(false));
  // Patrick's rhythm to start with: dd dddd d ddd
  [0, 1, 3, 4, 5, 6, 8, 10, 11, 12].forEach(c => g[8][c] = true);
  [0, 3, 8, 10].forEach(c => g[9][c] = true);
  return g;
}
try { const s = JSON.parse(localStorage.getItem("patricaSong") || "null"); if (s && s.length === ED_ROWS.length) { customSong = s; } } catch (e) {}
try { const s = JSON.parse(localStorage.getItem("lunarSong") || "null"); if (s && s.length === ED_ROWS.length) { lunarSong = s; } } catch (e) {}
function lunarTick() {
  if (!AC || !lunarOn || edOpen) { lunarNext = 0; return; }
  if (lunarNext < AC.currentTime) lunarNext = AC.currentTime + 0.05;
  const g = lunarSong || lunarDefault();
  while (lunarNext < AC.currentTime + 0.3) { playColumn(g, lunarCol, lunarNext); lunarCol = (lunarCol + 1) % ED_COLS; lunarNext += ED_STEP; }
}
setInterval(lunarTick, 100);
function edTab(which) {
  if (edGrid) { if (edTarget === "patrica") edDraftP = edGrid; else edDraftL = edGrid; }
  edTarget = which;
  edGrid = which === "patrica" ? (edDraftP || (customSong || edDefault()).map(r => r.slice())) : (edDraftL || (lunarSong || lunarDefault()).map(r => r.slice()));
  $("edTabP").classList.toggle("on", which === "patrica"); $("edTabL").classList.toggle("on", which === "lunar");
  $("edTitle").textContent = which === "patrica" ? "Patrica's Song" : "Lunar Disaster";
  $("edUse").textContent = which === "patrica" ? "Use for Patrica" : "Use for Lunar Disaster";
  $("edOld").textContent = which === "patrica" ? "Patrica's first song" : "First Lunar Disaster";
  edBuild();
}
let edDraftP = null, edDraftL = null;
function edBuild() {
  const box = $("songGrid"); box.innerHTML = "";
  ED_ROWS.forEach((row, r) => {
    const lab = document.createElement("div"); lab.className = "edl"; lab.textContent = row.name; box.appendChild(lab);
    for (let c = 0; c < ED_COLS; c++) {
      const cell = document.createElement("button");
      cell.className = "edc" + (edGrid[r][c] ? " on" : "") + (row.drum ? " drum" : "") + (c % 4 === 0 ? " beat" : "");
      cell.dataset.r = r; cell.dataset.c = c;
      cell.addEventListener("pointerdown", e => {
        e.preventDefault();
        edGrid[r][c] = !edGrid[r][c]; cell.classList.toggle("on", edGrid[r][c]);
        if (edGrid[r][c]) { ensureAC(); if (row.drum) songKick(AC.currentTime); else songNote(AC.currentTime, row.f, 0.25, 1); }
      });
      box.appendChild(cell);
    }
  });
}
function ensureAC() { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); }
function openEditor() {
  edOpen = true; edGrid = null; edDraftP = null; edDraftL = null;
  edTab(edTarget); $("songEd").style.display = "flex"; ensureAC();
}
function closeEditor() { edOpen = false; edPlaying = false; $("edPlay").textContent = "Play"; $("songEd").style.display = "none"; }
function playColumn(grid, c, time) {
  ED_ROWS.forEach((row, r) => { if (!grid[r][c]) return; if (row.drum) songKick(time); else songNote(time, row.f, ED_STEP * 0.95, 1); });
}
function edTick() {
  if (!edOpen || !edPlaying || !AC) return;
  if (edNext < AC.currentTime) edNext = AC.currentTime + 0.05;
  while (edNext < AC.currentTime + 0.25) {
    playColumn(edGrid, edCol, edNext);
    const col = edCol, delay = Math.max(0, (edNext - AC.currentTime) * 1000);
    setTimeout(() => document.querySelectorAll(".edc").forEach(el => el.classList.toggle("now", +el.dataset.c === col)), delay);
    edCol = (edCol + 1) % ED_COLS; edNext += ED_STEP;
  }
}
setInterval(edTick, 50);
$("songEdBtn").addEventListener("click", openEditor);
$("edClose").addEventListener("click", closeEditor);
$("edPlay").addEventListener("click", () => { ensureAC(); edPlaying = !edPlaying; edCol = 0; edNext = 0; $("edPlay").textContent = edPlaying ? "Stop" : "Play"; });
$("edClear").addEventListener("click", () => { edGrid = ED_ROWS.map(() => Array(ED_COLS).fill(false)); edBuild(); });
$("edUse").addEventListener("click", () => {
  const copy = edGrid.map(r => r.slice());
  if (edTarget === "patrica") { customSong = copy; try { localStorage.setItem("patricaSong", JSON.stringify(copy)); } catch (e) {} closeEditor(); hint("Your song is now Patrica's song. Summon Patrica to hear it."); }
  else { lunarSong = copy; try { localStorage.setItem("lunarSong", JSON.stringify(copy)); } catch (e) {} closeEditor(); hint("Your song is now Lunar Disaster. It plays when the Moon wakes up. Press Doomsday to hear it."); }
});
$("edOld").addEventListener("click", () => {
  if (edTarget === "patrica") { customSong = null; try { localStorage.removeItem("patricaSong"); } catch (e) {} closeEditor(); hint("Patrica has her first song back."); }
  else { lunarSong = null; try { localStorage.removeItem("lunarSong"); } catch (e) {} closeEditor(); hint("Lunar Disaster is back to the first version."); }
});
$("edTabP").addEventListener("click", () => edTab("patrica"));
$("edTabL").addEventListener("click", () => edTab("lunar"));

// ---------- loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (surf) { t += dt; updateSurface(dt); if (surf) { for (const p of particles) p.life -= dt; renderSurface(); } }
  else {
    if (!paused) update(dt);
    placeCamera(dt);
    syncSpace(dt);
    renderer.render(scene, camera);
    drawLabels();
  }
  requestAnimationFrame(frame);
}
newWorld();
cam.th = 0.6; cam.ph = 1.0;
setMode("look");
$("hint").style.display = "none";
requestAnimationFrame(frame);
// for testing
window.G = { get bodies() { return bodies; }, get earth() { return earth; }, get people() { return people; }, get surf() { return surf; }, get world() { return world; }, cam, update, tap, setMode, chooseTool, startDoomsday, showCard, flyDown, flyUp, fireLaser, jump, openWormhole, goThroughGate, goHome, timeTravel, byName, summonMonster, impact, startAngryMoon, startKBSRaid, startStrikerTitan, startHammerhead, fireAntimatterAt, get pilotMode() { return pilotMode; }, get strikerBody() { return strikerBody; }, get raidShips() { return raidShips; }, get kbsRaidDone() { return kbsRaidDone; }, buildDeathMoon, fireGammaRayBurst, startPlucker, launchFriendMoons, startFriendHoles, get sagaRunning() { return sagaRunning; }, set paused(v) { paused = v; }, sk2 };
