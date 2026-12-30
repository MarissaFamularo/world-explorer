// Numbers Patrick can change. Save, then run build.sh.
export const N = {
  carHealth: 6,          // how many hits the car can take
  driveSpeed: 25,        // normal car speed, in meters each second
  fastSpeed: 32,         // speed when you push the pad up
  slowSpeed: 13,         // speed when you pull the pad down
  roadLength: 1500,      // meters to the hilltop
  timeToReachCar: 24,    // seconds before the laser reaches you on foot
  laserWarning: 1.35,    // seconds the road glows before the laser hits
  laserEvery: 4,         // seconds between lasers
  tripodGap: 72,         // how far behind you the Tripod walks
  tripodHeight: 30,      // height of its body
  uberpodHeight: 330,    // height of the giant in the distance
  thingsInRoad: 52,      // meters between things in the road (smaller = harder)
  // ---- mission 2, the highway ----
  health: 5,             // how many hits you can take on foot
  runSpeed: 6.6,         // your speed on foot, in meters each second
  highwayLaserEvery: 3.6,  // seconds between lasers on the highway
  roadFalls: 5.6,        // how fast the road falls down behind you
  uberpodHighway: 150,   // height of the Uberpod when you get close
  smgShots: 11,          // shots each second
  alienHealth: 95,       // how many SMG hits beat the alien
  alienSpeed: 3.5,       // how fast the alien comes at you
  // ---- mission 3, the giant Tripod with horns ----
  giantHeight: 70,       // height of its body when it stands up
  giantSpeed: 8.5,       // how fast it chases you
  giantLaserEvery: 2.9,  // seconds between its lasers
  eyeHits: 170,          // how many SMG hits on the eye bring it down
  eyeOpen: 8,            // seconds the eye stays open
  eyeShut: 5,            // seconds the eye stays shut
  // ---- mission 4, the front line ----
  laserReady: 70,        // seconds the AI laser needs to get ready
  frontAlienHealth: 14,  // how many SMG hits stop one alien
  frontAlienSpeed: 6.5,  // how fast the aliens run
  alienEvery: 2.6,       // seconds between aliens
  // ---- mission 6, the training (these are for our own Tripod) ----
  podWalk: 13,           // how fast our Tripod walks
  podLaserTime: 1.6,     // seconds the laser must stay on a weak spot
  podWarn: 2.3,          // seconds the ground glows before the laser comes
  // ---- mission 7, the battle ----
  podHealth: 6,          // how many hits our Tripod can take
  podCannonTime: 5,      // seconds the energy cannon can fire before it is too hot
  podCannonCool: 3.2,    // seconds it needs to cool down
  podKillTime: 3.4,      // seconds of cannon on a weak spot to beat a Tripod
  // ---- mission 8, the infantry evac ----
  gatePeople: 30, // people at the lockdown gate
  gateMaxLost: 10, // the Uberpod can never get more people than this, so most escape
  gateHealth: 5, // a stomp on you costs 1
  gateWalk: 7, gateRun: 10, // how fast you walk and run
  gateTurnTime: 2.2, // seconds to close one lock
  gateUberHeight: 62, gateUberSpeed: 12, // how tall and how fast the Uberpod is
  gateWarn: 1.5, // seconds from the red ring to the foot
  bunkerWaves: [3, 5, 7], // how many aliens come through the hole in each group
  bunkerAtOnce: 4, // the most aliens in the bunker at one time
  bunkerAlienHealth: 14, // how many of your bullets stop one alien
  bunkerAlienSpeed: 6.6, // how fast they run
  bunkerLaserEvery: 11, // seconds between laser shots through the hole
  wreckHeight: 30, // how tall the fallen Tripod is when it stands
  wreckRise: 9, // seconds it takes to stand up
  wreckShots: 5, // how many times it shoots
  rescueTime: 24, // seconds you hold on before the ship comes
  rescueAliens: 5, // the most aliens around you at one time
  shipHealth: 5, // how many hits the ship can take
  shipSteer: 26, // how fast the ship moves to the side
  ringTripods: 9, // how many Tripods follow you to Kelpiter
  ringBurn: 0.9, // seconds the ring lasers need to break one Tripod
  launchLift: 7, // how fast the rocket speeds up when it leaves the pad
  launchWind: 0.34, // how hard the wind pushes the rocket
  launchClimb: 30, // seconds to reach space when the dot stays in the ring
  desertSpeed: 7.5, // how fast Jack runs in the sand
  pourTime: 3.5, // seconds to pour the fuel in
  // ---- mission 15, the black hole and Earth ----
  steadyTime: 6,         // seconds the dot must be in the ring
  rockTime: 15,          // seconds you fly past the rocks
  rockSpeed: 130,        // how fast the rocks come at you
  juiceTime: 6,          // seconds of moon juice laser to start the core
  lockSpeed: 1.5,        // how fast the line in the tubes moves (bigger = harder)
  // ---- mission 16, Mars wakes up ----
  marsTime: 46,          // seconds until Mars hits Earth
  marsRun: 9,            // how fast you run to the bunker
  marsRockEvery: 1.5,    // seconds between falling rocks (smaller = harder)
  marsRockWarn: 1.5,     // seconds from the red ring to the rock
  doorTime: 3,           // seconds to close the bunker door
  // ---- mission 17, the giant hand ----
  beastHealth: 6,        // how many hits you can take
  beastSpot: 3.2,        // seconds of shooting to pop one glowing spot
  beastRest: 1.9,        // seconds between the monster's attacks (smaller = harder)
  beastWarn: 1.35,       // seconds from the red ring to the hit
  biteTime: 2.6,         // seconds to push its mouth open
  portalTime: 4.6,       // seconds the hand needs for one planet
  // ---- mission 18, the moonfected army ----
  moonRun: 9,            // how fast you run
  armySpeed: 8.5,        // how fast the army runs (bigger = harder)
  armyStart: 20,         // how many meters behind you the army starts
  grabAt: 11,            // how close you are when a pilot jumps out of a door
  grabTime: 0.8,         // seconds you are slow after a pilot grabs you
  // ---- mission 19, Earth 2.0 ----
  flyTime: 9,            // seconds of BOOST to reach Earth 2.0
  e2Run: 8.5,            // how fast you run
  lookEvery: 5.5,        // seconds the moon looks away
  lookWarn: 1.8,         // seconds it takes to turn to you
  lookTime: 2.6,         // seconds it looks at you
  moonHits: 4,           // how many moonbeams you can take
  // ---- mission 20, the Jupiter plan ----
  launchHold: 2,         // seconds you hold LAUNCH
  missileTime: 15,       // seconds the missile flies
  // ---- mission 21, the incursion ----
  incTime: 50,           // seconds before the planet hits
  incRun: 8.5,           // how fast you run
  freezeTime: 1.2,       // seconds you hold FREEZE for each row
  sleepTime: 6,          // seconds the long sleep takes in the game
  // ---- mission 22, the sandworm titan ----
  wormTime: 24,          // seconds you run before it swallows you
  wormRun: 8.6,          // how fast you run on the sand
  wormWarn: 1.8,         // seconds the red ring shows before it jumps out
  gutHealth: 6,          // how many hits you can take inside it
  gutRun: 8.4,           // how fast you run inside it
  gutWarn: 1.15,         // seconds a green ring shows inside it
  gutRest: 1.9,          // seconds between its attacks
  heartShoot: 4,         // seconds of shooting for each heart
  acidSpeed: 5.6,        // how fast the acid chases you
  // ---- mission 23, the way to new Earth ----
  yearsTime: 17,         // seconds it takes to count to a 1 with 28 zeros
  // ---- mission 24, the Tripods come again ----
  cityTime: 12,          // seconds it takes to watch 100 years of building
  againRun: 6.8,         // how fast you run
  againHits: 4,          // how many times it can shoot at you
  againAway: 6,          // seconds the Tripod looks at the people
  againWarn: 1.7,        // seconds it takes to turn to you
  againLook: 2.4,        // seconds it looks for you
  againWatch: 7,         // seconds you watch from each hiding place
  // ---- mission 25, the baby moon ----
  moonInside: 6,         // seconds the moon moves inside the monster
  // ---- mission 28, the inferno war ----
  infernoPods: 7,        // rogue Tripods to stop
  infernoHits: 7,        // hits you and Rogue 1 can take
  infernoShoot: 2.2,     // seconds of good shooting to stop one Tripod
  infernoCharge: 2.6,    // seconds its eye gets bright before the fire beam
  infernoRun: 6.4,       // how fast you walk when you build
  infernoBuild: 1.6,     // seconds to hold BUILD for each part
  infernoYears: 500,     // years everyone sleeps
  killTime: 80,          // Mission 27: seconds to stop the moon
  killNukes: 5,          // nukes that must hit
  killLoad: 1.5,         // seconds to load the next nuke
  killLaser: 3.6,        // seconds the laser must shoot into its mouth
  killOpen: 2.8,         // seconds the mouth stays open
  moonTime: 38,          // Mission 26: seconds to reach the bunker before the moon hits
  babyRun: 7.6,          // how fast you run to the bunker
  moonRockEvery: 1.5,    // seconds between falling moon rocks
  moonRockWarn: 1.7,     // seconds a red ring shows before a rock lands
  moonCool: 8,           // seconds the hot new moon takes to cool
  marsTripods: 4, // enemy Tripods on Mars
  marsAliensInDome: 4, // aliens in each of the 5 domes
  marsWalk: 15, // how fast your harvester walks
  marsPodKillTime: 1.7, // seconds of laser to beat a Tripod (3.4 on Earth, so this laser is twice as strong)
  marsDomeTime: 1.4, // seconds of laser to break a dome
  marsAlienKillTime: 0.3,
  marsAlienSpeed: 10,
  marsTakeRange: 85, // how far the green beam reaches
  marsGravity: 3.7, // the real gravity of Mars (Earth is 9.8)
  marsJump: 9, // how hard the aliens jump
  evacSoldiers: 12,      // how many soldiers must get on the helicopter
  evacEvery: 4.6,        // seconds between soldiers
  evacSoldierSpeed: 5.4, // how fast the soldiers run
  evacAlienSpeed: 7,     // how fast the aliens run
  eyeHitsToFree: 26,     // hits on the red eye to free the mech
  pinTime: 9,            // seconds before the red laser takes power from the mech
  alienSlowsLaser: 6,    // percent the laser loses when an alien hits it
  podLaserEvery: 8,      // seconds between the pod's lasers
};
// What the voices say. Change the words between the quotes.
export const VOICE = {
  radio: 'This is an emergency. Go indoors and stay away from the windows.',
  run: 'Get in the car! Go, go, go!',
  drive: 'It is right behind us! Do not stop!',
  horn: 'What was that sound?',
  over: 'It is stepping over us! Drive between the legs!',
  highway: 'The Uberpod is in the city. I need to get closer.',
  close: 'It is as tall as a skyscraper.',
  seen: 'It sees me! Run!',
  tunnel: 'A tunnel. It is too big to follow me in here.',
  smg: 'An SMG. Now I can fight back.',
  alien: 'Something is coming out of the rubble!',
  beat: 'It is down. We can beat them.',
  look: 'Hear that? It is close. Follow the footsteps.',
  found: 'There it is.',
  chase: 'Back to the army camp! Run!',
  camp: 'No more running. Shoot the eye!',
  shut: 'The eye is shut! Watch out for its feet!',
  hurtEye: 'It is working! Keep shooting!',
  down: 'It is coming down!',
  ai0: 'I am the AI laser. Keep the aliens away while I get ready.',
  aliens: 'Aliens! Here they come!',
  rocket: 'Rockets do not stop it. We need the laser!',
  ai1: 'Laser is half ready.',
  ai2: 'Almost ready. Hold the line.',
  ai3: 'Laser ready. Firing.',
  podDown: 'Direct hit! The pod is going down!',
  bunker: 'You want to pilot our Tripod? Help us get it ready first.',
  gotLaser: 'Careful. That laser is the strongest thing we have.',
  laserOn: 'It fits. Now give it power.',
  laserReady: 'The laser is awake.',
  rockets: 'Three rockets in each load. We need nine.',
  armed: 'All weapons are armed.',
  cage: 'That cage is for catching aliens. Lift it up!',
  cageOk: 'The cage works. Everything is ready.',
  pilot: 'You earned it. Climb in, pilot.',
  t_map: 'This is an enemy Tripod. Learn its three weak spots.',
  t_eye: 'The eye. Hit it, and the Tripod cannot aim.',
  t_neck: 'The neck. It holds the head up. The armor is thin there.',
  t_knee: 'The knees. Break one, and the Tripod trips.',
  t_in: 'I am your trainer. The lessons come in a random order.',
  t_walk: 'Walk to the blue light. Three times.',
  t_laser: 'Hold LASER and burn the weak spot that glows.',
  t_rockets: 'Point at each target until its ring turns green. Then fire.',
  t_dodge: 'When the ground glows, move to the side.',
  t_cage: 'Find the alien and catch it with the cage.',
  t_test: 'Last test. Burn the weak spots while it shoots at you.',
  t_pass: 'You passed. You are ready for the real fight.',
  b_start: 'Pilot, the energy cannon is ready. Fire.',
  b_wave1: 'You have control. One Tripod in front of you.',
  b_wave2: 'Two more are coming.',
  b_wave3: 'Three Tripods. Aim for the weak spots.',
  b_clear: 'That was the last one. The street is ours.',
  b_big: 'Wait. Something big is behind the smoke.',
  b_shield: 'The cannon does not hurt it.',
  b_down: 'Warning. No power. We are going down.',
  b_army: 'Pilot, get out of there. The whole army is coming.',
  g_start: 'Lock the gate! Let the people in first.',
  g_wait: 'Wait. People are still coming in.',
  g_now: 'Everyone is in. Turn both wheels.',
  g_bar: 'Now pull the lever in the middle.',
  g_locked: 'The gate is locked. We are safe in here.',
  g_hear: 'What is that noise?',
  g_see: 'It is an Uberpod. The wall will not stop it.',
  g_run: 'Run to the bunker! Watch for the red rings!',
  g_help: 'Someone fell. Help them up.',
  g_shut: 'The door is shut. Most of us made it.',
  k_start: 'Everyone is safe down here. The door is strong.',
  k_hear: 'Quiet. Something is outside the wall.',
  k_cut: 'A Tripod is burning through the wall! Get back!',
  k_in: 'Aliens are coming in! Shoot them!',
  k_wave2: 'More of them! Hold the line!',
  k_wave3: 'This is the last group. Do not let them pass!',
  k_rocket: 'That was the last alien. Now the Tripod. Rocket out!',
  k_won: 'It is down. The bunker is safe.',
  w_start: 'Stay behind the sandbags. My team will check the Tripod.',
  w_near: 'No lights. No sound. I think it is dead.',
  w_touch: 'It is cold. We did it. It is really dead.',
  w_eye: 'Wait. Did its eye just move?',
  w_back: 'It is not dead! Get back! Get back!',
  w_up: 'It is standing up!',
  w_shoot: 'It is shooting! Take cover!',
  w_you: 'It sees you! Run!',
  kp_start: 'They are all around you! Keep shooting!',
  kp_many: 'There are too many. Hold on!',
  kp_ship: 'This is the rescue ship. Stay down. We have them.',
  kp_run: 'Now! Run to the green light!',
  kp_fly: 'You are in! Take the controls. Do not let the red lines hit us.',
  kp_space: 'We are out. Next stop, Kelpiter 258762.',
  kp_ring: 'That is Kelpiter. People built that ring, and it is full of lasers.',
  kp_follow: 'The Tripods followed us! Point at them and fire the ring!',
  kp_won: 'All Tripods are gone. Welcome to Kelpiter 258762.',
  o1_start: 'Jack, you are an astronaut now. This is the practice room. Pull the lever with the light.',
  o1_pass: 'You passed the training. Omega 1 is ready for you.',
  o1_walk: 'Walk to the rocket, Jack. The door is open.',
  o1_prep: 'This is the real one, so no lights. Listen for each name.',
  o1_ready: 'All levers are set. Pull the big red lever to launch.',
  o1_fire: 'Engines on!',
  o1_up: 'Omega 1 is flying! Keep the dot inside the ring.',
  o1_drop: 'The side rockets are empty. Drop them.',
  o1_space: 'You are in space, Jack. The engine is off, so everything floats.',
  o1_hole: 'That light far away is the black hole Omega. Even light cannot get out of it.',
  d1_start: 'Warning. The fuel is almost gone.',
  d1_planet: 'We cannot reach the black hole. That planet is pulling us in. Hold on, Jack!',
  d1_wake: 'Jack, are you all right? Omega 1 has no fuel. Your scanner hears a fuel can. Go and find it.',
  d1_near: 'The beeps are fast now. It is very close.',
  d1_got: 'You found the fuel can. Carry it back to Omega 1.',
  d1_storm: 'A sand storm is coming. Follow the green light.',
  d1_pour: 'Hold the button to pour the fuel in.',
  d1_full: 'The tank is full. Climb in.',
  d1_levers: 'Pull FUEL, then ENGINES, then the big red lever.',
  d1_off: 'We are flying again! Next stop, the black hole.',
  u1_hole: 'This is the black hole Omega. We made it, Jack. Wait. It is moving.',
  u1_leave: 'The black hole is leaving!',
  u1_shake: 'The universe is not stable now. Hold the ship steady. Keep the dot in the ring.',
  u1_earth: 'Jack, look at that blue planet. That is Earth! It is coming to Kelpiter!',
  u1_two: 'They are going to crash! The Tripods are right between them!',
  u1_gone: 'The Tripods are gone. But look at Earth.',
  u1_rocks: 'Fly to Earth. Steer around the rocks.',
  u1_dome: 'Earth lost its air. We will build a dome around it. Fly to the orange parts and build them.',
  u1_open: 'The dome is ready. Now open the part above Mount Everest.',
  u1_gun: 'This is the moon juice laser. The crash made Mount Everest a volcano. Shoot inside it.',
  u1_half: 'It works! The core is waking up. Keep going.',
  u1_core: 'The core is on! Now make Earth stable.',
  u1_o2: 'First O2. That is the gas people breathe. Lock it when the line is in the green.',
  u1_o2low: 'Not enough O2. People could not breathe.',
  u1_o2high: 'Too much O2. Fires would burn too fast.',
  u1_o2ok: 'O2 is stable. Earth has air again.',
  u1_co2: 'Now CO2. Plants need a little, but not a lot.',
  u1_co2low: 'Not enough CO2. Plants could not grow.',
  u1_co2high: 'Too much CO2. Earth would get too hot.',
  u1_co2ok: 'CO2 is stable. The oceans and the plants are back.',
  u1_coreq: 'Last one, the core. Its moving iron makes the shield around Earth.',
  u1_corelow: 'The core is too cold. There would be no shield.',
  u1_corehigh: 'The core is too hot. There would be volcanoes everywhere.',
  u1_coreok: 'The core is stable.',
  u1_won: 'Look at that. Earth is alive again.',
  v1_years: 'Years later, Earth is full of life. But the crash broke Kelpiter deep inside.',
  v1_break: 'The cracks are opening. Kelpiter is breaking apart!',
  v1_cyl: 'Something came out of it. A cylinder! It is falling to Earth!',
  v1_zone: 'Jack, this is the Umbra Zone. That wall goes all around the Moon.',
  v1_moon: 'Years ago the Moon woke up and hit Earth. It is still here. We keep it asleep.',
  v1_fall: 'Something is falling!',
  v1_go: 'Go and look at the cylinder. Be careful.',
  v1_open: 'The top is turning. Something is inside.',
  v1_martian: 'It is a Martian!',
  v1_say: 'Mars. Wake up.',
  v1_eyes: 'Mars has eyes. It is awake!',
  v1_smile: 'It is smiling. It is coming here!',
  v1_run: 'Run to the bunker! It was made for the Moon. It can take the hit!',
  v1_half: 'Mars is close! Keep running!',
  v1_last: 'It is almost here! Get inside!',
  v1_door: 'Get in! Wait for the others, then close the door.',
  v1_shut: 'The door is shut. Hold on to something!',
  v1_hit: 'Mars is going to hit Earth!',
  v1_boom: 'It hit us!',
  v1_after: 'Is everyone all right?',
  v1_safe: 'The bunker held. We are alive.',
  x_gone: 'Mars broke into pieces when it hit Earth. But the Martian is still here, on the Moon.',
  x_say: 'Jupiter. Saturn. Uranus. Wake up.',
  x_eyes: 'Three planets have eyes now!',
  x_smile: 'They are smiling. They are coming here!',
  x_hand: 'A giant hand! But that portal is too small. It needs the moon juicer!',
  x_beast: 'Something is under the ground!',
  x_fight: 'A moon monster! Shoot its glowing spots. Stay out of the red rings!',
  x_one: 'One spot is gone. Two more!',
  x_two: 'Two spots are gone. One more!',
  x_fall: 'It is falling on you! Look out!',
  x_bite: 'Push! Hold its mouth open!',
  x_out: 'That was close. Now get to the moon juicer!',
  x_juicer: 'Shoot the portal. Hold it open for the hand!',
  x_jup: 'It has Jupiter!',
  x_sat: 'It has Saturn!',
  x_ura: 'It has Uranus!',
  x_in: 'Into the portal!',
  x_last: 'All three planets are gone. The hand is leaving.',
  y_ship: 'Jack, look up! That is a Planet Ship!',
  y_moon: 'The Moon... is... in us...',
  y_fall: 'Planet Ship, pull up! Pull up!',
  y_go: 'It crashed. Go inside and look for the pilots.',
  y_in: 'Hello? Is anyone here?',
  y_pods: 'The pods are all open.',
  y_who: 'There is someone up there. A lot of people.',
  y_hello: 'Pilots? Are you all right?',
  y_infected: 'Their eyes! They are moonfected!',
  y_army: 'It is a whole army!',
  y_run: 'Run, Jack! There is an escape pod at the end of the hall!',
  y_half: 'You are halfway. Do not stop!',
  y_close: 'Close the door!',
  y_launch: 'Launch the pod!',
  y_up: 'Look at all of them.',
  y_count: 'There are hundreds of them. The Moon did this.',
  z_army: 'The whole army is still down there.',
  z_ship: 'Another Planet Ship! It is falling on the army!',
  z_gone: 'The army is gone. Jack, this Earth is not safe. Fly to Earth 2.0.',
  z_earth2: 'There it is. Earth 2.0. Hold boost.',
  z_moon: 'It has a moon too.',
  z_awake: 'Its moon is not sleeping!',
  z_land: 'It saw you. Land fast and find the bunker!',
  z_run: 'Run to the bunker while the moon looks away!',
  z_hide: 'The moon is turning! Hide behind a wall!',
  z_now: 'It looked away. Run now!',
  z_half: 'The bunker is close. Keep going!',
  z_door: 'Get in! Close the door!',
  z_come: 'The moon is coming down!',
  z_knock: 'It is hitting the door!',
  z_quiet: 'The door holds. Welcome to Earth 2.0.',
  j_look: 'You are safe in here. Come and look at our plan.',
  j_plan1: 'We shoot a missile at our Jupiter. Then Jupiter implodes.',
  j_plan2: 'It turns into a bright light. The moon will go to look at it.',
  j_launch: 'You do it, Jack. Hold launch.',
  j_away: 'The missile is away!',
  j_fly: 'Watch the missile. That is Jupiter.',
  j_awake: 'Jupiter is awake too!',
  j_near: 'It is almost there!',
  j_crack: 'A hit! Jupiter is cracking!',
  j_implode: 'It is falling in on itself!',
  j_point: 'All of Jupiter is in that one bright point.',
  j_open: 'Open the door. Let us see the sky.',
  j_star: 'There is the light.',
  j_turn: 'The moon sees it. It is turning around!',
  j_gone: 'It is leaving. The plan worked!',
  q_out: 'The sky looks wrong.',
  q_inc: 'Something is breaking in. It is an incursion!',
  q_uni: 'It is a planet! It is destroying the universe!',
  q_run: 'Jack, run to the ship! Get everyone out!',
  q_bridge: 'The ground is cracking! Cross on the bridges!',
  q_half: 'There is the ship! Hurry!',
  q_fly: 'Everyone is in. We are flying!',
  q_gone: 'Earth 2.0 is gone.',
  q_new: 'We will find a new Earth. It is a very long way.',
  q_cryo: 'It will take years. Everyone must sleep in cryo.',
  q_freeze: 'Hold freeze to put them to sleep.',
  q_mine: 'They are asleep. Now get in your own pod.',
  q_sleep: 'Good night, everyone.',
  q_wake: 'Wake up. Wake up. The ship is falling.',
  q_planet: 'This is not the new Earth. It is a desert planet.',
  q_fall: 'Warning. We are going down.',
  q_brake: 'Hold the brake!',
  q_alive: 'We are alive. But the ship is broken.',
  q_desert: 'There is only sand here.',
  q_under: 'Wait. The sand is moving.',
  q_titan: 'It is a sandworm titan!',
  wt_quiet: 'Everyone is out of the ship. Stay quiet.',
  wt_ridge: 'Something is under the sand.',
  wt_titan: 'A sandworm titan! Run!',
  wt_run: 'Move! It jumps out where the red ring is!',
  wt_armor: 'Bullets do not work on its armor!',
  wt_under: 'It is right under me!',
  wt_down: 'It swallowed me!',
  wt_in: 'Jack, you are inside it. There is no armor in there. Find its hearts.',
  wt_heart: 'That is a heart! Shoot it!',
  wt_two: 'The second heart. Watch the green rings!',
  wt_big: 'This is the last heart. It is the biggest one!',
  wt_flood: 'Acid is coming! Run deeper!',
  wt_again: 'More acid! Run!',
  wt_dead: 'It is dying. I see light. I have to get out!',
  wt_free: 'I am out.',
  wt_win: 'Jack killed it from the inside!',
  wt_more: 'Wait. There are more of them.',
  ne_fix: 'The ship is fixed. Everyone get in!',
  ne_go: 'Close the door. Launch!',
  ne_titan: 'A titan is jumping at us!',
  ne_miss: 'It missed. Goodbye, titans.',
  ne_sleep: 'Everyone is asleep in cryo. It is a very long trip.',
  ne_stars: 'The stars are getting old. They are going out.',
  ne_red: 'The last red stars are going out now.',
  ne_dark: 'All the stars are gone. Only the ship is left.',
  ne_light: 'Wait. There is a new light.',
  ne_there: 'Ten octillion years. Wake up, everyone.',
  ne_new: 'That is it. That is new Earth!',
  ne_look: 'Look at this place.',
  ne_air: 'The air is good. We can breathe here.',
  ne_animal: 'There are animals here. They are friendly.',
  ne_home: 'Welcome home, everyone.',
  ag_year: 'We are home. Now we build it all again.',
  ag_city: 'One hundred years. Look what the people built.',
  ag_gone: 'And the Tripods are gone. There are none here.',
  ag_storm: 'A storm is coming. The clouds are strange.',
  ag_same: 'It hit the same spot again.',
  ag_wrong: 'Lightning does not do that. Everyone, get back!',
  ag_ground: 'The ground is breaking. Something is under it!',
  ag_pod: 'It is a Tripod! Hide!',
  ag_place: 'Get behind the wall in the green place.',
  ag_watch: 'Good. Watch it. Hold hide when it turns to you.',
  ag_next: 'It is chasing the people. The next green place is behind you.',
  ag_last: 'One more. Stay low.',
  ag_safe: 'The people are in the shelter. Wait. Look at the sky.',
  ag_more: 'More lightning. It is everywhere!',
  ag_again: 'They come again.',
  bm_stop: 'The Tripods stopped. They are all looking up.',
  bm_orbit: 'There is a monster in orbit. It has eight tentacles!',
  bm_near: 'It is bigger than the city. It is right over new Earth.',
  bm_inside: 'Something is glowing inside it. It is moving.',
  bm_open: 'Its mouth is opening.',
  bm_spit: 'It spat out a moon! A brand new moon!',
  bm_cool: 'The moon is still hot. It is cooling down.',
  bm_baby: 'It has a face. It is a baby moon.',
  bm_yawn: 'It is yawning.',
  bm_sleep: 'Shh. It is going to sleep.',
  bm_night: 'The baby moon is asleep over the city.',
  mw_sleep: 'The baby moon is still asleep.',
  mw_wake: 'Wait. It opened its eyes.',
  mw_cry: 'It is crying. Its tears are falling on the city!',
  mw_smile: 'It stopped crying. Now it is smiling.',
  mw_come: 'It is coming for new Earth!',
  mw_run: 'Everyone, run to the bunker! Stay out of the red rings!',
  mw_half: 'Keep running! It is getting bigger!',
  mw_last: 'It is almost here! Get in!',
  mw_in: 'Everyone is in. Close the door!',
  mw_shut: 'The door is closed. Hold on!',
  mw_hit: 'It hit new Earth!',
  mw_safe: 'Everyone in the bunker is safe.',
  mw_old: 'The old moon is in the ground. It will not get up.',
  mw_new: 'Look up. The monster made a new baby moon.',
  mw_shh: 'This one is sleeping. Shh.',
  mk_quiet: 'It is quiet. The moon is asleep.',
  mk_wake: 'The moon woke up!',
  mk_smile: 'It is smiling like the first one. It is coming here!',
  mk_nuke: 'Jack, you are on the big cannon. Aim at the moon and launch the nukes!',
  mk_hit: 'Hit! It is cracking!',
  mk_miss: 'That one missed. Put the circle on the moon.',
  mk_mouth: 'It is still coming. Shoot the laser into its mouth when it opens!',
  mk_open: 'Its mouth is open. Now!',
  mk_shut: 'Its mouth is closed. Wait.',
  mk_through: 'The laser went right through its mouth!',
  mk_boom: 'It is breaking apart!',
  mk_win: 'The moon is gone. We did it!',
  mk_dust: 'Look. It is only dust and shooting stars now.',
  mk_beast: 'The monster in orbit saw it too.',
  kn_ship: 'So this is your ship. It has a snake around it!',
  kn_moon: 'And that is the Friend Moon. It is ours.',
  kn_hi: 'Welcome to the SS Konnie. We fly for a while. Hang out with us!',
  kn_eat: 'This is moon cheese. It is from our moon.',
  kn_eat2: 'You ate it with your hands? What are hands?',
  kn_dance: 'This is our song. Dance!',
  kn_dance2: 'You dance very well for someone with legs.',
  kn_ball: 'Boop it to us. We only use our heads.',
  kn_ball2: 'Four boops! That is a lot of boops.',
  kn_coil: 'This is how we rest. Coil up. Go around and around.',
  kn_tail: 'You have no tail to sit on. I am confused again.',
  kn_wave: 'Look, the Friend Moon is moving away a bit. Wave to it.',
  kn_own: 'It comes back. We own it.',
  kn_snakes: 'Of course we own a moon. We are space snakes.',
  kn_type: 'Time to go. Tap the letters to type Kcalbeloh.',
  kn_ready: 'Kcalbeloh. That is right! Now press hyperdrive.',
  kn_go: 'Hyperdrive in three, two, one.',
  kn_wee: 'Wheeeee! My eyes are going backwards!',
  kn_near: 'We are here! That is Kcalbeloh.',
  kn_name: 'It is the prettiest planet we know.',
  kn_read: 'Kcalb is black, and eloh is hole. That is not a planet. It is a black hole!',
  kn_back: 'A black hole? But we wanted to land on it.',
  kn_o1: 'Then we fly around it. Not into it!',
  kn_o2: 'The black hole bends light. That is why you see the back of the ring over the top.',
  kn_o3: 'The ring is hot gas. The middle spins faster than the outside.',
  kn_o4: 'Nothing gets out of the black part. Not even light.',
  kl_look: 'Look! Our Friend Moon came back.',
  kl_wake: 'It opens its eyes. Good morning, moon!',
  kl_dot: 'There is a purple dot in the middle of the moon.',
  kl_nose: 'Is that its nose?',
  kl_move: 'That is not a nose. Fly away!',
  kl_follow: 'It follows us! Why does our own moon do that?',
  kl_hit: 'Hold on to your tail!',
  kl_hyper: 'It shot us into hyperspace! Steer through the green rings.',
  kl_dizzy: 'I am so dizzy that I see two tails.',
  kl_near: 'We are out! The engine is broken.',
  kl_earth: 'Wait. I know that planet. It is Konnie Earth!',
  kl_brake: 'We are too fast. Hold BRAKE!',
  kl_soft: 'Land on something soft. Not on a house!',
  kl_ok: 'We are all here. My helmet is on backwards.',
  kl_go: 'Those are the Konnies who live here. Go and talk to them.',
  kl_t1: 'Welcome to Konnie Earth! You landed on my house.',
  kl_t2: 'What are those two things you stand on? Are they tails?',
  kl_t3: 'Your own moon shot you? A moon is not allowed to do that!',
  kl_home: 'We are home! The moon sent us home.',
  kl_way: 'But it could just ask. We have a door.',
  nm_look: 'Look up! The stars make letters.',
  nm_read: 'OPDS RTI. Is that a word? I do not know that word.',
  nm_code: 'The letters are scrambled. Tap the stars in the right order.',
  nm_hint: 'It has seven letters. It starts with T.',
  nm_word: 'TRIPODS. It is a warning!',
  nm_what: 'What is a Tripod? Can you eat it?',
  nm_shake: 'Why is the ground shaking?',
  nm_leg1: 'A leg! There is a leg in the ground!',
  nm_leg2: 'Another leg! We do not even have one leg!',
  nm_leg3: 'And another! That is too many legs!',
  nm_pod: 'Oh. It is all one Tripod.',
  nm_run: 'We must call Nimus! Run to the big horn by the gold statue!',
  nm_ring: 'It shoots at the red rings. Get out of them!',
  nm_ouch: 'That was close. Keep running!',
  nm_horn: 'This is the horn. Hold BLOW to call Nimus!',
  nm_hill: 'Nothing came. Wait, that hill is moving.',
  nm_not: 'That is not a hill!',
  nm_nimus: 'It is Nimus, the titan snake!',
  nm_wrap: 'Nimus goes around and around it!',
  nm_sq: 'Hold SQUEEZE! Help Nimus!',
  nm_done: 'Nimus did it! The Tripod is broken.',
  nm_bye: 'Thank you, Nimus. You are the best hill we have.',
  df_shake: 'Something big is walking.',
  df_meet: 'It is the dragon Konnie!',
  df_heads: 'Three heads, two tails, two legs, and no arms. We have no arms too!',
  df_moon: 'Our moon is out. It is still asleep.',
  df_wake: 'It opens its eyes. It woke up!',
  df_big: 'Why does our moon get bigger?',
  df_close: 'It is not bigger. It is closer. It is going to crash!',
  df_run: 'Everyone, get in the bunker!',
  df_walk: 'Run to the Konnies at the green arrows. They will follow me.',
  df_come: 'We follow you! We are fast when we are scared.',
  df_tail: 'Wait for my tail!',
  df_drag: 'The dragon Konnie is too big for the bunker. It will watch the moon.',
  df_more: 'Not yet. There are still Konnies in the town.',
  df_all: 'That is everyone. Back to the bunker!',
  df_ouch: 'A moon rock! Keep running!',
  df_in: 'All ten of us are in. Close the door!',
  df_shut: 'The door is shut. Look, Nimus woke up!',
  df_nimus: 'Nimus goes up to stop the moon!',
  df_fire: 'The dragon Konnie uses all three heads!',
  df_hold: 'Nimus holds it!',
  df_fall: 'The moon is too heavy!',
  df_here: 'Is everyone here?',
  df_yes: 'I am here. My tail is here too.',
  df_open: 'It is quiet now. I will open the door.',
  df_where: 'Where is Nimus?',
  df_gone: 'Nimus is gone. The moon landed right there.',
  df_saved: 'Nimus held it back long enough. We are all here because of Nimus.',
  kz_calm: 'The moon went back to sleep. It is very big.',
  kz_again: 'What if it wakes up and crashes again?',
  kz_wall: 'Then we build an umbra zone, the same as on Earth!',
  kz_go: 'Bring the first pieces!',
  kz_where: 'Where does this piece go?',
  kz_there: 'On the wall. No, the other side of the wall!',
  kz_three: 'The dragon Konnie carries three stones at a time. One for each head!',
  kz_last: 'Here comes the last piece. Slowly!',
  kz_done: 'The umbra zone is done!',
  kz_years: 'Now the years go by.',
  kz_gold: 'We made a gold Nimus, so nobody forgets.',
  kz_still: 'A thousand years later, the wall is still here.',
  kz_night: 'It is night. Come and look over the wall.',
  kz_shh: 'Shhh. Do not wake the moon.',
  fg_quiet: 'It is quiet at the umbra zone. The moon is still asleep.',
  fg_other: 'Then what is that behind us?',
  fg_close: 'It is the Friend Moon! It is coming closer!',
  fg_ours: 'We already have a moon. We do not need two!',
  fg_hit: 'It is going to hit us! Hide! Where do snakes hide?',
  fg_stop: 'It stopped. Something is moving inside it.',
  fg_out: 'A giant is climbing out of the moon!',
  fg_robot: 'It is a robot! It has the same head as the moon!',
  fg_smile1: 'Why is it smiling? Should we smile too?',
  fg_help: 'Everyone is scared. Hold the button to calm them down.',
  fg_who: 'I am so confused. Who sent that moon?',
  fg_sent: 'A Friend Giant sent it! Look up!',
  fg_giant: 'It is a gas giant, with the same face as the moon.',
  fg_smiles: 'It is smiling at us!',
  fg_gas: 'Another giant is climbing out!',
  fg_two: 'Now there are two robots. I am twice as confused!',
  fg_family: 'They both smile. Nobody says anything. This is strange!',
  fg_portal: 'A portal is opening in the sky!',
  fg_hand: 'It is a giant hand!',
  fg_frown: 'It grabbed the Friend Giant. Now it is frowning.',
  fg_moon: 'It is coming back for the Friend Moon!',
  fg_frown2: 'The moon is frowning too!',
  fg_gone: 'They are gone. But who will take the robots home?',
  fg_still: 'Maybe they want to stay for lunch.',
  fh_look: 'The sky is getting dark. Is it night already?',
  fh_hole: 'That is a Friend Hole! It pulls everything in!',
  fh_nice: 'It looks nice. Why does it want to eat us?',
  fh_leave: 'We can not stay. Everyone has to leave!',
  fh_board: 'Hold the button. The green light brings everyone up.',
  fh_dragon: 'The dragon Konnie does not fit! The robot has to carry it!',
  fh_pull: 'The Friend Hole is pulling us back. Hold GO!',
  fh_robots: 'The robots are coming with us!',
  fh_eat: 'It ate my hat! I do not even have a hat!',
  fh_free: 'We are free!',
  fh_hyper: 'Hyperspace! Fly through the green rings.',
  fh_where: 'Where are we going? Does anybody know?',
  fh_near: 'Look, a planet! It is Konnie Planet 2.0!',
  fh_same: 'It looks just like home!',
  fh_home: 'It is just like home! The same hills and the same river!',
  fh_house: 'This is my house. But I left my house at home. I am confused.',
  fh_nobody: 'Nobody is here. Wait. What is behind us?',
  fh_moon: 'The moon! It already hit this planet!',
  fh_ruins: 'There was an umbra zone here too. It is in ruins.',
  fh_walk: 'Go to the ruins. Look at the three green marks.',
  fh_sign: 'The sign says do not wake the moon. The sign is broken.',
  fh_wall: 'This wall is just like our wall. Something broke it.',
  fh_crack: 'The moon is full of cracks. It is still asleep.',
  fh_who: 'If this place is just like home, where are the Konnies?',
  fh_us: 'Maybe we are the Konnies.',
  np_ten: 'Ten Konnie ships are in hyperspace. One, two, three, all the way to ten!',
  np_we: 'We are ship 10. We are the last one.',
  np_stop: 'Something is in front of us. It is blue, and it is very big.',
  np_old: 'It is Neptune! The old Neptune!',
  np_gone: 'Nobody said it was gone!',
  np_eat: 'It is eating the ships!',
  np_yum: 'Maybe it thinks we are noodles!',
  np_nine: 'Ships 1, 2, 3, 4, 5, 6, 7, 8 and 9. It ate them all!',
  np_run: 'We are ship 10. We need to go! Hold GO!',
  np_ice: 'It is spitting ice! Fly around it!',
  np_bump: 'Ouch! The ice pushed us back!',
  np_what: 'What is that? It has 8 tentacles!',
  np_hit: 'The monster hit Neptune!',
  np_go: 'This is our chance. Go, go, go!',
  np_left: 'Only ship 10 is left.',
  np_count: 'I counted again. One. Yes. One ship.',
  sn_calm: 'We are out of hyperspace. It is quiet here.',
  sn_see: 'Look! A giant space snake!',
  sn_same: 'It looks just like us!',
  sn_hi: 'Hello, cousin!',
  sn_mouth: 'Why is its mouth open?',
  sn_eat: 'It came to eat us! Go!',
  sn_chase: 'Fly in circles. Make the snake go over itself!',
  sn_bite: 'It almost got us! Keep flying!',
  sn_loop1: 'It went over its own body!',
  sn_loop2: 'One more loop!',
  sn_knot: 'It tied itself in a knot!',
  sn_me: 'That happens to me all the time.',
  sn_go: 'It is confused. We can go now.',
  br_bank: 'This is our bank. All our gold is in there.',
  br_mask: 'That Konnie has a mask on. Is there a party?',
  br_noise: 'That is a loud party.',
  br_rob: 'He robbed the bank!',
  br_stop: 'Stop! Come back with that gold!',
  br_run: 'Run after him!',
  br_who: 'Who is that Konnie?',
  br_know: 'I do not know him. He is not my cousin.',
  br_field: 'Where is he going? There is nothing out there.',
  br_slow: 'Too slow!',
  br_catch: 'You can not catch me now!',
  br_pod: 'The ground is moving! It is a Tripod!',
  br_on: 'He is on top of it!',
  br_what: 'What is he doing up there?',
  br_legs: 'He has legs! Konnies do not have legs!',
  br_martian: 'He is a Martian!',
  br_always: 'I said he was not my cousin.',
  ef_shake: 'The ground is moving again.',
  ef_pod: 'Is it another Tripod?',
  ef_planet: 'No. It is the whole planet!',
  ef_hat: 'Everyone, put your helmets on!',
  ef_up: 'We are up in space. What is wrong with our planet?',
  ef_eyes: 'Look! It has eyes!',
  ef_awake: 'Konnie Earth is waking up!',
  ef_morning: 'Good morning, planet!',
  ef_smile: 'It is smiling at us!',
  ef_nice: 'That is so nice.',
  ef_crack: 'It is cracking! The smile is too big!',
  ef_fall: 'It is falling in on itself!',
  ef_stop: 'Stop smiling! Stop smiling!',
  ef_gone: 'Where did our planet go?',
  ef_float: 'The Konnies are floating! We have to catch them!',
  ef_catch: 'Fly to the Konnies!',
  ef_one: 'Got one!',
  ef_like: 'I like floating.',
  ef_last: 'One more!',
  ef_all: 'Everyone is on the ship!',
  ef_where: 'So, where do we live now?',
  if_leave: 'Look up. The monster is moving.',
  if_gone: 'It is leaving! It is really gone!',
  if_eyes: 'Wait. Look at the eyes of the Tripods.',
  if_war: 'They went rogue! They are burning the city! It is an inferno war!',
  if_rogue: 'I am Rogue 1. I fight on your side. Get on my back and shoot!',
  if_bright: 'Its eye is getting bright. Shoot that one first!',
  if_stop: 'Good. You stopped its fire beam.',
  if_down: 'One is down. Keep shooting.',
  if_more: 'More are coming through the fire!',
  if_last: 'One more!',
  if_idea: 'There are too many. We need the bravo nuke. You build it. I will hold them back.',
  if_build: 'Find the four parts of the bravo nuke. They are in the green lights. Stay out of the red rings.',
  if_got: 'You have it. Bring it to the bravo nuke.',
  if_next: 'That part is in. Get the next one.',
  if_ready: 'All four parts are in. The bravo nuke is ready.',
  if_launch: 'Launching the bravo nuke!',
  if_wrong: 'Something is wrong. It should not be blue!',
  if_run: 'It is not flying away. Everyone get back!',
  if_sleep: 'I feel so sleepy.',
  if_k1: 'Is it a rock? The rock opened its eyes.',
  if_where: 'Who are you? How long did we sleep?',
  if_k2: 'It talks. Do rocks talk?',
  if_k3: 'It has no tail. I am very confused.',
  if_planet: 'What planet is that in the sky?',
  bm_quiet: 'Even the Tripods are quiet. Nobody wake it up.',
  m_start: 'This is Mars, their home. We land the way they landed.',
  m_horn: 'Now they hear our horn.',
  m_go: 'Pilot, break the domes. The laser kills. The green beam takes. The fleet is over you.',
  m_out: 'They are running out. Kill them or take them all.',
  m_more: 'More Tripods. Our laser is stronger than theirs.',
  m_half: 'Half of them are gone.',
  m_last: 'Only one left. Find it.',
  m_win: 'None are left. We won on Mars.',
  e_start: 'Pilot, get down. It sees you.',
  e_hit: 'I am hit. I cannot stand up.',
  e_mech: 'Mech here. I will fight the red one. You get the infantry out.',
  e_go: 'The helicopter is behind us. Cover the soldiers.',
  e_pin: 'It has me. Shoot the red eye.',
  e_half: 'Half of them are safe. Hold the line.',
  e_all: 'Everyone is on. Run to the helicopter.',
  e_fly: 'We are going up. Hold on.',
  end: 'We got away. Wait. What is that?',
};
