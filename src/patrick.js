// ============================================================================
//  PATRICK'S NUMBERS
//  This file is yours, Patrick. Change a number, rebuild, and the game changes.
//  That is coding!
// ============================================================================

// JACK COOPER: the explorer.
export const JACK = {
  health: 150,        // how much damage Jack can take (Patrick said 'make it easier': 100 -> 150)
  walkSpeed: 9,       // how fast Jack walks
  sprintSpeed: 16,    // how fast Jack runs (hold Shift)
  jumpPower: 11,      // how high Jack jumps
  jumpPackFuel: 100,  // how much fuel the basic jump pack has
};

// THE GRASS TITAN: a giant lizard of the plains. Very deadly. Always awake.
export const GRASS_TITAN = {
  howMany: 3,           // how many Grass Titans live on the plains
  health: 600,          // how much damage it can take
  size: 1,              // 1 is normal. 2 is twice as big!
  walkSpeed: 5,         // how fast it walks around
  chaseSpeed: 11,       // how fast it runs after Jack
  laserDamage: 15,      // how much a laser hurts Jack every second (easier: was 30)
  laserColor: '#7dff4a',// the colour of its mouth laser. '#ff0000' is red
  seeDistance: 50,      // how far away it can see Jack (easier: was 70)
  grassSeeDistance: 12, // how close it has to be to see Jack hiding in tall grass
};

// ORE: rocks with metal inside. Jack needs ore to BUILD stuff.
export const ORE = {
  rocks: 80,           // how many ore rocks are on the plains
  orePerRock: 3,       // how much ore one rock gives
};

// UNLOCKS: what Jack gets from RESEARCHING titan samples, in order.
// After you research, you still need ORE to build it.
export const UNLOCKS = [
  // Patrick's idea: the FIRST unlock is a high-tech flying power suit. "Now you see how high tech it's going to get!"
  { id: 'suit',     name: 'Power Suit',        ore: 6,  what: 'Armor, hand blasters (click or FIRE), and it can FLY! Hold jump in the air.' },
  // Patrick: get to space with a ROCKET and a jump jet.
  { id: 'rocket',   name: 'Rocket',            ore: 9, what: 'A launch pad and rocket in the Last City. Fly to SPACE!' },
  // Patrick: "giant mechs that can fight and look awesome"
  { id: 'mech',     name: 'Giant Mech',        ore: 12, what: 'A giant fighting robot parked in the Last City. Climb in with E!' },
  { id: 'scanner',  name: 'Titan Scanner',     ore: 5,  what: 'Shows every titan on your radar.' },
  { id: 'armor',    name: 'Titan Scale Armor', ore: 10, what: 'Armor made from titan scales. Even more health!' },
];

// POWER SUIT numbers
export const POWER_SUIT = {
  extraHealth: 100,   // health added when you wear it
  flyFuel: 400,       // how much flying fuel it has
  flyPower: 40,       // how strong the thrusters are
  blasterDamage: 12,  // how much one blaster shot hurts a titan
  suitColor: '#2fb8c9', // the suit's colour
  glowColor: '#7fffff', // the colour of the glowing parts
};

// BABY THUNDERCLAW: the baby king titan. Feed it to TAME it! (The grown-up is WAY bigger... coming soon.)
export const BABY_THUNDERCLAW = {
  foodName: 'Lightning Rock', // what it eats. Patrick can change this!
  foodNeeded: 3,              // how many it has to eat before it is tamed
  foodOnMap: 18,              // how many are lying around the plains
  size: 1,                    // 1 is normal (about twice as tall as Jack)
  skinColor: '#2f3a4a',       // dark storm-grey skin
  spikeColor: '#59c8ff',      // glowing back spikes
  zapDamage: 40,              // how hard its lightning zap hurts a titan
};

// SEA MONSTERS: they live in the ocean all around the world. The journal tells you about all of them...
// except ONE. Nobody knows anything about Cthulhu.
export const SEA_MONSTERS = {
  cthulhuSize: 1,        // 1 is ENORMOUS. 2 is even more enormous!
  cthulhuDamage: 60,     // how much it hurts Jack every second if he gets too close
  cthulhuRange: 90,      // how close is "too close"
  biteDamage: 12,        // how much the other sea monsters hurt a swimming Jack every second
};

// SURVIVORS: the tripods destroyed humanity. Jack can only save what's left.
// Every survivor you bring home helps build THE LAST CITY.
export const SURVIVORS = {
  citySize: 48,        // how wide the Last City is (Patrick made it BIGGER! it was 26)
  housesPerSurvivor: 2, // new houses that appear for each survivor you save
  howMany: 12,         // how many survivors are hiding around the world
  wallGrowth: 2.5,     // how much taller the city walls get for each survivor
  maxWallHeight: 32,   // the tallest the walls can get (a Grass Titan is about 16 tall)
};

// SPACE: gravity is how hard a place pulls you down. Earth is 1.
export const SPACE = {
  moonGravity: 0.17,        // the real Moon pulls about 1/6 as hard as Earth. You can jump super high!
  alienGravity: 2.5,        // a big heavy planet pulls harder. Jumping is tough!
  spaceTitanDamage: 20,     // how much the Void Manta hurts Jack every second if he's too close
};

// MARS TRIPODS: they came from Mars and destroyed humanity. Now they hunt the survivors.
// If a tripod grabs a survivor, it keeps them in a cage. Destroy the tripod to set them free!
export const TRIPODS = {
  howMany: 3,          // how many tripods are on Earth at once
  health: 500,         // how much damage one can take
  speed: 6,            // how fast they walk
  laserDamage: 5,      // how much one laser shot hurts Jack (easier: was 10)
  laserColor: '#ff2a2a',
  seeDistance: 45,     // how far their scanner can see Jack (easier: was 60)
};

// LAVANAC: King of the Volcano. A dragon with FOUR heads, like a hydra.
export const LAVANAC = {
  health: 1800,        // VERY hard to beat (easier: was 3000)
  fireDamage: 12,      // how much one fireball hurts Jack (easier: was 25)
  size: 1,             // 1 is huge. 2 is HUGE-ER.
  wakeDistance: 160,   // how close Jack can get before Lavanac wakes up
  reward: 10,          // how many samples you get for beating it
};

// CRAWLING CREATURES UPDATE (Patrick's update name!)
export const CRAWLERS = {
  dogPacks: 3,         // packs of giant dogs on the plains (3 dogs in each pack)
  cats: 4,             // giant cats in the jungle (they sneak and POUNCE)
  scorpions: 5,        // giant scorpions in the desert
  bite: 7,             // how much a bite, scratch, or sting hurts Jack (easier: was 15)
  bloopSize: 1,        // THE BLOOP: the sea behemoth. 1 is gigantic.
};

// FOOD BAR: Jack gets hungry while he explores. When the food bar is empty, his health goes down!
export const HUNGER = {
  max: 100,              // how full Jack can get
  emptyAfterSeconds: 600, // how long a full food bar lasts (600 seconds = 10 minutes)
  starveDamage: 1,       // health lost every second when the food bar is empty
  foodOnMap: 80,         // how many foods are lying around the world
  FOODS: [
    { name: 'Burger',     emoji: '🍔', fills: 35 },
    { name: 'Quesadilla', emoji: '🫓', fills: 25 },
    { name: 'Steak',      emoji: '🥩', fills: 45 },
    // Patrick's sweets! Sugar is fast energy, so it fills you up less
    { name: 'Waffle',     emoji: '🧇', fills: 20 },
    { name: 'Ice Cream',  emoji: '🍦', fills: 15 },
    { name: 'Donut',      emoji: '🍩', fills: 15 },
    { name: 'Cookie',     emoji: '🍪', fills: 10 },
    { name: 'Cupcake',    emoji: '🧁', fills: 15 },
  ],
};

// GIANT MECH: climb in with E. Click (or FIRE) to blast the shoulder cannons.
export const MECH = {
  name: 'Striker Titan', // Patrick picked this name!
  size: 1,             // 1 is about 7 times taller than Jack
  walkSpeed: 13,
  runSpeed: 22,
  cannonDamage: 45,    // how much one cannon blast hurts a monster
  armor: 0.25,         // inside the mech, Jack only takes this much of the damage (0.25 = one quarter)
  color: '#d9dde3',
  glowColor: '#ff8a1c',
};

// THE ARMY: survivors in the Last City can train as soldiers to fight back!
export const ARMY = {
  trainCost: 3,        // ore to train one soldier (you need a rescued survivor for each soldier)
  shotDamage: 8,       // how much one soldier shot hurts a monster
  range: 60,           // how far soldiers can shoot
  attackEvery: 240,    // seconds between monster attacks on the Last City (240 = 4 minutes)
  defendReward: 10,    // ore you get for saving the Last City
};

// TAMING TITANS (Patrick: "like in Avatar, just try to ride it, then you tame it")
// Jump onto a Grass Titan's back, then tap E (or the hand button) super fast while it bucks!
export const TAMING = {
  tapPower: 9,        // how much each tap fills the taming bar
  slipSpeed: 9,       // how fast the bar drains while the titan bucks
  holdOnTime: 12,     // seconds you have before it throws you off
  laserDamage: 40,    // how much your tamed titan's mouth laser hurts monsters
  rideSpeed: 16,      // how fast your titan runs when you ride it
};

// THE SUBMARINE + DEEP SEA WORLD (Patrick: "you could make a sub... go in a sea world")
export const SUB = {
  speed: 22,            // how fast the sub swims
  torpedoDamage: 40,    // how much a torpedo hurts a deep sea monster
  armor: 0.5,           // the sub's hull blocks half of the damage
  anglerHealth: 400,    // the Angler Titan in the deep trench
  anglerBite: 15,       // how much the Angler Titan's bite hurts every second
  jellySting: 5,        // glowing jellyfish sting (every second)
  chestOre: 6,          // ore inside each sunken treasure chest
  subColor: '#ffd23f',  // yellow submarine!
};

// PLASMAZILLA (Patrick's new enemy!): a giant plasma titan that roams EVERY biome.
// Its crystal spikes light up from tail to head... then NUCLEAR PLASMA BREATH!
export const PLASMAZILLA = {
  size: 1,              // 1 is giant. 2 is GIGANTIC!
  health: 3000,         // super tough
  breathDamage: 25,     // how much the plasma breath hurts every second
  seeDistance: 130,     // how far away it can see Jack
  walkSpeed: 7,
  chaseSpeed: 11,
  plasmaColor: '#c34dff', // purple plasma! try '#3cf2ff' for blue
  // Patrick: "he only comes for the Last City and he has the power to destroy it"
  firstAttack: 300,     // seconds until Plasmazilla first marches on the city (300 = 5 minutes)
  attackEvery: 480,     // seconds between attacks after that (8 minutes)
  cityHealth: 100,      // how much plasma the Last City can take
  wallDamage: 3,        // how much the plasma laser hurts the city every second
  rebuildCost: 20,      // ore to rebuild the Last City if Plasmazilla destroys it
  // Patrick: after you beat Plasmazilla, its CLONE hides in a giant ice cube in the Frozen Land.
  // Get too close and it opens an eye and breaks out. It can destroy the Last City in SECONDS!
  cloneWakeDistance: 45,  // how close you can get before the eye opens
  cloneCityPower: 10,     // the clone's laser is this many times stronger against the city walls
  cloneColor: '#3cf2ff',  // icy blue plasma
};

// DAY AND NIGHT (Patrick's idea): the sun goes down, stars come out, and monsters get hungrier
export const DAY_NIGHT = {
  dayLength: 360,       // seconds for one whole day + night (360 = 6 minutes)
  nightMonsterBoost: 1.4, // at night, crawling creatures can see you from farther away
};

// OUTPOSTS (Patrick's idea): build small safe bases all around the world
export const OUTPOSTS = {
  buildCost: 8,         // ore to build one outpost
  safeRadius: 16,       // monsters can't see you this close to an outpost
  healSpeed: 15,        // health you get back every second at an outpost
};

// THE VOLCANO ERUPTION + THE PELICAN + THE NEW ISLAND (Patrick's idea)
// When the volcano erupts, the survivors escape on the PELICAN ship to a new, safer island.
export const ERUPTION = {
  startAfterSurvivors: 5, // the volcano erupts after you save this many survivors
  warningTime: 45,        // seconds after that until it erupts
  lavaBombDamage: 15,     // how much a lava bomb hurts Jack
  lavaBombsPerSecond: 2,  // how many lava bombs fly out every second
};

// ☢️ The Plasmazilla Clone attacks NEW HAVEN (Patrick's idea): radiation signs, then a cut scene, then it ROARS!
export const HAVEN_ATTACK = {
  startAfter: 90,     // seconds you spend on New Haven before the radiation signs show up
  warningTime: 25,    // seconds of radiation warning before the clone rises out of the sea
  havenHealth: 150,   // how much damage New Haven can take
  rebuildCost: 20,    // ore to rebuild New Haven
};

// 🌀 HOLLOW EARTH (Patrick's idea): after you beat the clone, New Haven falls through a portal into Hollow Earth, where titans are EVERYWHERE
export const HOLLOW_EARTH = {
  fallAfter: 12,      // seconds after beating the clone until the ground breaks
  howManyTitans: 16,  // how many titans live in Hollow Earth
  safeRadius: 55,     // titans can't see you this close to New Haven
};

// 🦍 THE GIANT APE + OPERATION POWERHOUSE (Patrick's idea): a friendly giant ape lives in Hollow Earth.
// Operation Powerhouse = a GIANT metal power hand that grabs onto his arm, made to beat Plasmazilla, King of the Titans.
export const APE = {
  name: 'ATLAS',          // Patrick named him!
  powerhouseOre: 25,      // ore to build the Powerhouse hand at the Lab (you also need the Mech Tech)
  punchDamage: 90,        // how much one Powerhouse punch hurts Plasmazilla
  punchNoHand: 25,        // how much a punch hurts WITHOUT the Powerhouse hand
};

// ☢️ SUPERNOVA FALLOUT (Patrick's idea): radiation from the supernova falls on Earth, and everyone goes into BUNKERS
export const FALLOUT = {
  startsAfter: 8,       // seconds after the supernova cut scene
  lasts: 300,           // how long the fallout lasts (300 seconds = 5 minutes)
  radPerSecond: 2.5,    // how fast radiation builds up on Jack outside
  bunkerHeal: 12,       // how fast radiation goes away inside a bunker
  bunkerRadius: 11,     // how close you have to be to be "inside" a bunker
  sickDamage: 4,        // health lost every second when the radiation meter is full
};

// 💀 After the fallout the old titans are dead... and NEW titans rise (Patrick's idea)
export const NEW_TITANS = {
  howMany: 6,        // how many new titans rise out of the wasteland
  size: 1.4,         // they're bigger than the old ones
  health: 260,       // and tougher
  friendName: 'KIRI',  // one new titan is your FRIEND (Patrick named it!)
  babyKiris: 3,       // KIRI lays eggs and BABY KIRIs hatch (Patrick's idea!)
  babyKiriSize: 0.5,  // how big the babies are
  babyKiriHatchAfter: 40, // seconds after KIRI rises
};

// MARS REVENGE: the ending! Fly to Mars, smash the shield towers, then blow up the MARS CORE.
export const MARS = {
  gravity: 0.38,       // real Mars pulls about 0.38 as hard as Earth (you can jump high!)
  towers: 4,           // shield towers guarding the Mars Core
  towerHealth: 300,    // how tough each tower is
  laserDamage: 6,      // how much a tower laser hurts Jack
  coreHealth: 1200,    // how tough the Mars Core is
};

// THE CITADEL + FACTORY TITANS (Patrick's update, Dec 13)
// After the fallout the Last City is gone. The survivors and what's left of the US military build THE CITADEL.
// Hollow Earth is collapsing, and EVIL factory titans come with a monster inside them.
export const CITADEL = {
  startsAfter: 60,        // seconds after the new titans rise
  towerRange: 120,        // how far the Citadel guard towers can shoot
  towerDamage: 20,        // how hard a tower shot hits
  tanks: 3,               // how many tanks guard the Citadel
  helicopters: 2,         // how many helicopters fly above it
  factoryTitans: 2,       // how many evil factory titans come
  factorySize: 3,         // how giant they are
  makeTitanEvery: 30,     // seconds between each new titan a factory titan makes
  monsterHealth: 500,     // the three-legged monster inside
  monsterLaser: 6,        // how much its laser hurts Jack
  alarmDistance: 320,    // how close a factory titan gets before the ALARM sounds
  jets: 2,               // fighter jets that attack when the alarm sounds
  elites: 3,             // elite soldiers who go inside with Jack
  eliteDamage: 4,        // how hard each elite's shot hits the monster
};

// STARZILLA: a crossover from Patrick's old game KBS (Kaiju Battle Simulator)! (Dec 13)
// He saw Cooper and the other pilots get destroyed. He wakes up in THIS world, angry... then he sees Jack,
// who used to be a pilot, and roars in happiness. He turns from a DESTROYER into a PROTECTOR.
export const STARZILLA = {
  name: 'STARZILLA',
  starColor: '#ffe14a',     // starlight in his mouth and eyes (same as KBS)
  plateColor: '#b07dff',    // his jagged crystal plates (same as KBS)
  size: 2,                  // same as KBS
  arrivesAfter: 45,         // seconds after the Citadel is built
  breathDamage: 90,         // COSMIC BREATH damage per second
  breathRange: 140,         // how far his breath reaches
};

// TRI ZONES (Patrick, Dec 13, idea from KBS): tripods that were buried on Earth long before Mars.
// Walk into a tri zone: lightning strikes the same spot again and again, then a tripod rises (legs first, like KBS).
// It has a sharp spiky back and THREE searchlights. If a light finds Jack, it shoots him OR traps him in a cage.
export const TRI_ZONES = {
  zones: 3,             // how many tri zones are on the map
  zoneSize: 120,        // how close you get before the tripod rises
  health: 600,          // how tough a tri zone tripod is
  laserDamage: 6,       // how much a laser hurts Jack
  cageDamage: 4,        // how much the cage hurts Jack every second
  tapsToEscape: 10,     // how many taps of E (✋) to break out of the cage
  comesBackAfter: 120,  // seconds before a beaten tri zone's tripod rises again
  triToolOre: 10,       // TRI TOOL (Patrick): build it at the Lab for this much ore, then take control of a tri zone tripod
  stompDamage: 120,     // STOMP: hurts every wild titan close by
  stompSize: 30,        // how far the stomp reaches
  laserDamage2: 30,     // your tripod's LASERS (when you control it)
  cageSeconds: 12,      // CAGE: how long a caged titan is stuck
};

// FIRE MECHS (Patrick, Dec 13): a pilot was killed in the fallout inside a FIRE MECH. Its pilot is a SKELETON now.
// The RED INFECTION is still on Earth. It corrupts animals. Talk to the FIRST SURVIVORS to start the campaign.
// There is more than one fire mech, and it ends with them starting a WAR... TO BE CONTINUED.
export const FIRE_MECHS = {
  infectedAnimals: 6,   // how many red infected animals to beat first
  animalHealth: 80,     // how tough an infected animal is
  animalDamage: 5,      // how much an infected animal's bite hurts Jack
  mechs: 3,             // how many fire mechs you fight
  mechHealth: 500,      // how tough a fire mech is
  fireDamage: 8,        // how much a fireball hurts Jack
  infectEvery: 20,      // seconds between a fire mech turning another animal red
  warMechs: 10,         // how many fire mechs march out at the end
  warTitle: 'THE RED WAR', // the big words at the end
};

// WEATHER (Patrick, Dec 13): acid rain, tornadoes, sandstorms, and the BLOOD MOON.
export const WEATHER = {
  calmSeconds: 60,       // calm time between weather
  stormSeconds: 45,      // how long acid rain, a tornado, or a sandstorm lasts
  acidDamage: 3,         // acid rain: how much it hurts Jack every second (unless he's under a roof)
  tornadoSize: 1.6,      // how big the tornadoes are
  tornadoSpeed: 14,      // how fast a tornado moves
  bloodMoonEvery: 3,     // every this many nights is a BLOOD MOON
  bloodMoonMechs: 2,     // fire mechs that come out during a blood moon
};

// THE WALKING HIVE (Patrick, Dec 13): a walking sea monster. The water turns red, then it comes out.
// 4 legs, holes that spit infection, and it spits infection out of its giant EYE. It infects stuff around it.
// Shooting barely hurts it. Lure it to the VOLCANO to beat it!
export const WALKING_HIVE = {
  size: 5,              // Patrick: size 5
  speed: 7,             // how fast it walks (Jack walks 9 and runs 16)
  spitDamage: 6,        // infection spit from the holes
  eyeDamage: 10,        // infection spit from the eye
  infectEvery: 12,      // seconds between turning another animal red
  arrivesAfter: 60,     // seconds after the Mega Mech is repaired
  volcanoReach: 75,     // how close to the volcano it must get
};

// COOPER'S MESSAGE (Patrick, Dec 13): Jack decodes a message: pilot Cooper is still alive, just hurt.
// The coordinates lead to a hidden city where a PLANET SHIP (from KBS) crashed. Inside: a mech and Cooper... but he's INFECTED.
export const COOPER = {
  messageAfter: 25,     // seconds after the Walking Hive is beaten
  mechHealth: 900,      // how tough Cooper's infected mech is
  laserDamage: 9,       // how much its red lasers hurt
  stompDamage: 15,      // its stomp, if Jack is too close
};

// THE VENTURE STARS, Chapter 48 (Patrick, Dec 13, from KBS): the new star is a fleet. They land with ANTIMATTER.
// "They're here to destroy everything we know." Use their own antimatter against them: antimatter lasers power down
// their shields, then destroy the main Venture Star fleet.
export const VENTURE = {
  ships: 3,             // Venture Stars that land
  arrivesAfter: 30,     // seconds after Cooper's mission
  shieldHits: 4,        // antimatter laser hits to power down one shield
  hullHealth: 400,      // how tough a ship is once its shield is down
  shotsPerCell: 6,      // antimatter lasers you get from one antimatter cell
  beamDamage: 8,        // how much their beams hurt Jack
};

// TITANIUM SUIT (Patrick, Dec 13): found inside the crashed Planet Ship
export const TITANIUM = {
  color: '#3f7a3a',        // green
  visorColor: '#ff8a1e',   // orange visor
  armor: 0.35,             // you only take 35% of hits (it withstands most stuff)
  laserArmor: 0.75,        // lasers still mostly get in: you take 75%
  extraHealth: 40,
};

// BABY UNKHON (Patrick, Dec 13): "it's not what you think, it's a giant star fish". It spits out moons and wants to eat the whole planet.
export const BABY_UNKHON = {
  color: '#ff3a8a',        // pink, like Unkhon's monsters in KBS
  size: 1,                 // 1 = arms 70 long. Try 1.5 for HUGE
  health: 4000,
  moonEvery: 3,            // seconds between moons it spits
  moonDamage: 12,
  starLaser: 25,           // damage per second from each Star Beacon you turn on
  tripodLaser: 12,         // damage per second from each tripod friend
  arrivesAfter: 30,        // seconds after the 4547j Planet Ship
};

// PLANET 4547G (Patrick, Dec 13): "the deadliest planet in the entire universe". The ground is cracking and lava kaiju climb out.
export const PLANET_4547G = {
  skullStalkers: 4, stalkerHealth: 36, stalkerDamage: 4,
  lavaKaiju: 3, lavaHealth: 90, lavaDamage: 6,
  evilStarzillas: 2, starHealth: 240, starDamage: 8,
  arrivesAfter: 30,   // seconds after Baby Unkhon is beaten
  // they come in WAVES: first Skull Stalkers, then lava kaiju climb out, then evil Starzillas
};

// THE UTRA (Patrick, Dec 13): "something's coming for every single planet... 10 times the size of the sun... reality jump...
// its roar is big enough to shatter an entire planet". Looks: Patrick said "Random", so Claude picked them. Change anything!
export const UTRA = {
  color: '#3a1450',        // dark purple
  crackColor: '#ff2a3a',   // glowing red cracks
  eyeColor: '#ffe36a',
  health: 9000,
  roarEvery: 12,           // seconds between planet-shattering ROARS (a shock wave: jump over it!)
  roarDamage: 15,
  jumpEvery: 22,           // seconds between REALITY JUMPS
  shipLaser: 30,           // damage per second from each allied reality ship
  tripodLaser: 15,
  arrivesAfter: 30,        // seconds after Planet 4547G
};

// GET JACK BACK (Patrick, Dec 13): Starzilla swallowed Jack's paper and Cooper's paper (didn't chew!). You play a trooper of the SS MANILA SQUAD.
export const EVIL_STARZILLA = {
  size: 4,             // 4 times an evil Starzilla on 4547G
  health: 2500,
  breathDamage: 10,
  stompDamage: 14,
  arrivesAfter: 30,    // seconds after The Utra
};

// THE TRIPODS WAKE UP (Patrick, Dec 14): sharp backs, 3 lights in front, capsules full of six-legged crawlers.
// The ANTI-TRIPOD SHIELD CANNON drops their shield, then a NUKE finishes them. HARDIN powers the portal.
export const WAKING = {
  tripods: 3,
  shotEvery: 1.4,        // seconds between laser shots (deadly!)
  shieldHits: 3,         // shield cannon hits to put down a tripod's shield
  capsuleEvery: 15,      // seconds between crawler capsules
  crawlersPerCapsule: 3,
  crawlerHealth: 20, crawlerBite: 3,
  laserDamage: 11,      // Patrick: "these tripods are so deadly"
  arrivesAfter: 30,      // seconds after Jack is back
};

// THE TRIPOD PRISON (Patrick, Dec 14): Jack's mech is torn apart by lasers, Jack is locked in a cave, then sent to a prison guarded by the ULTRA POD PRIME.
export const TRIPOD_PRISON = {
  primeColor: '#3a2a4a',   // Ultra Pod Prime body (from KBS)
  crownColor: '#d8b23a',   // its gold crown ring
  eyeColor: '#c04aff',     // purple eye + laser
  guardTime: 25,           // seconds Jack is a prisoner before the Prime aims its laser
  lavaHeight: 3,           // how high the lava rises in the ending
};

// THE MARTIAN RESCUE + GOOD TRIPOD BASE (Patrick, Dec 14): a Martian who feels bad for what the tripods did saves Jack.
export const MARTIAN_RESCUE = {
  goodEyeColor: '#5aff7a',  // the good Martian tripods glow green
  martianColor: '#8fd06a',  // Martian skin
  martians: 6,              // Martians hanging out at the base
  humans: 6,                // humans hanging out at the base
  parkedTripods: 4,         // friendly tripods parked at the base
};

// PHOBOS (Patrick, Dec 14): the good tripods take ships to Phobos, the moon of the new world 4548b, destroy all the evil tripods, then destroy the moon.
export const PHOBOS = {
  ships: 3,             // Martian ships that carry the good tripods
  goodTripods: 3,       // good tripods that fight with Jack
  evilTripods: 6,       // evil tripods on Phobos
  evilHealth: 90,
  goodDamage: 10, goodShotEvery: 2,
  laserDamage: 7, shotEvery: 2,
};

// PANDORA (Patrick, Dec 14; the planet is from KBS): shoot the Kree-Lin tripods down before they hit the ground.
export const PANDORA = {
  kreeLinColor: '#2a7aff',  // the Kree-Lin are BLUE (from KBS)
  lakeColor: '#1a6aff', lakeSize: 1, bigTreeColor: '#3ad8a0', bigTrees: 30, villageHuts: 7, kreeLin: 10,
  foeColor: '#2a2440',      // the Kree-Lin tripods
  fallingTripods: 10,       // how many fall from the sky
  dropEvery: 4,             // seconds between them
  dropHeight: 260, fallSpeed: 24,
  fallHealth: 60,           // shoot them while they fall
  landedHealth: 140,        // "Some of them hit the ground. That's bad."
  goodTripods: 3, goodDamage: 6, goodShotEvery: 3,
  weakVsLanded: 0.35,       // "Some of our tripods aren't strong enough"
  laserDamage: 5, shotEvery: 2.2,
};

// SCATTERED + MECH 7278 (Patrick, Dec 16): everyone is scattered into other realities; Jack lands on a moon under a giant ringed planet and finds a pod with a rare mech.
export const SCATTERED = {
  color: '#d6d9de',       // mech 7278's armor
  stripeColor: '#ff8a1e', // its orange stripes, and the pod's beacon
  visorColor: '#6af0ff',  // its two visor slits
  giantSize: 380,         // how big the ringed planet in the sky is
  arrivesAfter: 30,       // seconds after Pandora
  ringRadius: 60, ringWidth: 22,   // the small RING WORLD near the moon (Patrick)
  ringAt: [40, 120, -230],        // where it floats, from the moon's middle
  ringAfter: 6,                   // seconds after 7278 wakes up
};

// THE JAMES McCULLEN (Patrick, Dec 16): a portal opens for 0.3 seconds, the ship goes down, escape pods launch, pod 0.1 lands with YOUNG COOPER (23).
export const JAMES_McCULLEN = {
  arrivesAfter: 20,        // seconds after Jack sees the ring world
  cooperShirt: '#3a5a8a',  // young Cooper's flight suit
};

// ATMOSPHERES (Patrick, Dec 16): "Bigger planets with bigger atmospheres, so everything feels like it's in real life."
// The sky colour on each world. '' = no air (like the real Moon). fogFar: how far you can see there (smaller = thicker air, the world feels bigger).
export const ATMOSPHERES = {
  alien:   { sky: '#b48ae0', fogFar: 330 },
  mars:    { sky: '#d9a070', fogFar: 300 },  // the real Mars sky is butterscotch (dusty orange)
  p4547:   { sky: '#8fc8f0', fogFar: 360 },
  p4547g:  { sky: '#5a2018', fogFar: 240 },  // smoke and ash
  pandora: { sky: '#5ab4ff', fogFar: 320 },  // sky blue (from KBS)
  scmoon:  { sky: '#9ab0c8', fogFar: 330 },
  moon: { sky: '' }, phobos: { sky: '' }, station: { sky: '' }, aegis: { sky: '' },
};

// ATMOSPHERE TITANS (Patrick, Dec 16): small, annoying, they come in THOUSANDS. One herd on each world with air.
export const ATMO_TITANS = {
  count: 1000,         // how many in one herd
  chance: 0.5,         // they are NOT always there: chance the herd is on a world when Jack arrives (Patrick)
  herdSize: 20,        // how wide the herd is
  scareDistance: 35,   // how close Jack can get before they JUMP SCARE him
  bite: 1,             // damage per second while the herd is on Jack
  swarmTime: 7,        // seconds they swarm Jack before running off
  shotsToScare: 6,     // shots into the herd to make it run away
};

// THE BLACK HOLE (Patrick, Dec 16): a portal opens under every living thing, everyone lands on a planet under a BLACK HOLE that is pulling it in.
// PORTAL MACHINES from the other realities do NOT destroy it (0.0.0.1% chance). Everyone goes blind on the radar, in a WORMHOLE so fast it bends time.
export const BLACK_HOLE = {
  arrivesAfter: 25,     // seconds after young Cooper joins Jack
  machines: 3,          // portal machines to switch on
  pullTime: 240,        // seconds for the PULL meter to fill (then the planet jolts and it drops back to 60%)
  holeSize: 110,        // how big the black ball is
  diskColor: '#ff9a3a', // the glowing disk of hot gas spinning around it
  people: 14,           // other living things that fall through the portals with Jack
};

// DOOMSDAY HAS BEGUN (Patrick, Dec 16): the sky and the sun turn GREEN. A laser from the other side of the galaxy, faster than light, would destroy the universe.
// The tripods put their differences aside to save the universe. Then the DOOMSDAY KING (Patrick's helmet from KBS, but GREEN; hoodie, cape, armor) freezes Jack and throws him in a volcano.
export const DOOMSDAY = {
  arrivesAfter: 20,       // seconds after the black hole wormhole
  skyColor: '#4ad86a',    // the green sky
  sunColor: '#7aff5a',    // the green sun
  laserColor: '#eaff5a',  // the doomsday laser (bright yellow-green so it shows on the green sky)
  laserTime: 180,         // seconds before the laser gets here
  tripods: 3,             // tripods that team up with the humans
  kingSize: 2.6,          // how big the Doomsday King is (Jack = 1)
  kingHelmet: '#3ac84a',  // Patrick's helmet, but green (Patrick)
  kingHoodie: '#1e6a2e', kingCape: '#124a1e', kingArmor: '#7a8a80',
};

// THE IRON TIDE (Patrick, Dec 16-17): the Doomsday King goes home and summons the IRON TIDE. A spire (the planet's CORE) sticks out of the ground.
// IRON TIDE SENTINELS: 3-legged walkers with an alien spotlight head, walking to the spire. Everyone fights them, but one makes it.
// Then a new doomsday laser is 10 minutes away: OPERATION METAL STAR. The METAL STAR (a star as big as a planet, made of metal) sends the laser back.
export const IRON_TIDE = {
  arrivesAfter: 25,       // seconds after the Doomsday King throws Jack in the volcano
  sentinels: 8,           // how many Sentinels march to the spire
  sentinelHealth: 10,     // shots to knock one down
  walkSpeed: 3.2,         // how fast they walk
  startDistance: 330,     // how far from the spire they start
  ironColor: '#5a6070',   // their metal
  spotColor: '#bff4ff',   // their alien spotlight
  spireColor: '#ff7a2a',  // the glowing core in the spire
  starColor: '#9aa2ae',   // the METAL STAR
};

// THE BIG RIP (Patrick, Dec 17): Jack gets in a CRYO POD and flies into space. He sees the universe get ripped apart (first person, through the pod window).
// He sleeps for billions of years. The PLAYER sees the universe reform in a new Big Bang, but Jack doesn't. Jack wakes up to a new universe with new planets.
export const BIG_RIP = {
  arrivesAfter: 25,        // seconds after Operation Metal Star
  podColor: '#e8eef4',     // the cryo pod
  glassColor: '#8ae8ff',   // its window
  newGalaxyColors: ['#ffb0e0', '#7dd8ff', '#ffe08a'], // the new universe's galaxy
};

// THE RED INFECTION RETURNS (Patrick, Dec 17): it survived the Big Rip in a couple of cryo pods and landed on another new planet.
// The last pod sent there never came back: "Red tentacles are grabbing my pod." FALLOUT again. WATER is its weakness:
// destroy the ice worlds, save their water, and dump a giant water bucket over the red planet.
export const RED_RETURNS = {
  arrivesAfter: 25,      // seconds after the Big Rip
  iceWorlds: 3,          // planets to take water from (1 to 3)
  tentacles: 26,         // red tentacles on the red planet
  tentacleBite: 6,       // damage per second when the tentacles reach Jack
  redColor: '#8a1020',   // the infected planet
  waterColor: '#3a9aff', // the water
};

// THE NEXT BIG RIP (Patrick, Dec 17): reality FREEZES and goes on to infinity. The ARK saves Jack. He remembers the James McCullen crash.
// The ark flies over the RING (it survived 2 Big Bangs and Big Rips). Something fires missiles at its boosters. All escape pods launch. Pod 0.3 lands.
export const NEXT_RIP = {
  arrivesAfter: 25,      // seconds after the water bucket
  arkColor: '#eef2f6',   // the ark
  iceColor: '#bfe8ff',   // frozen reality
  missiles: 4,           // missiles that hit the ark's boosters
};

// POD 0.3 + THE STALKERS + NASTZILLA (Patrick, Dec 17): pod 0.3 lands ON THE RING. A destroyed city, overgrown, and a view of the ring curving up into the sky.
// THE STALKERS took over this world: they can't see, they HEAR. "So be quick, be quiet." It hears you, then opens its mouth.
// NASTZILLA destroyed the city and wants to blast the ring's control center. Fire the FREEZE RAY into its mouth.
// Keep Nastzilla away from the freeze ray while it charges up for 5 seconds. (0.1% chance this will work...)
export const RING = {
  arrivesAfter: 6,         // seconds after the Next Big Rip
  stalkers: 14,            // how many Stalkers in the city
  stalkerSpeed: 13,        // how fast a Stalker runs at a sound (Jack sprints at 16)
  stalkerBite: 14,         // damage when a Stalker catches Jack
  stalkerHits: 3,          // blaster hits to stop a Stalker
  hearing: 60,             // how far they hear Jack when he is as LOUD as possible
  stalkerColor: '#9a968c', // ash gray
  nastColor: '#1c1f22',    // Nastzilla's skin
  nastGlow: '#ff7a1a',     // Nastzilla's glowing plates, eyes and fire
  nastSpeed: 9,            // how fast Nastzilla walks
  pushBack: 1.4,           // how far one blaster hit pushes Nastzilla back
  fireDamage: 30,          // fire breath damage per second
  chargeTime: 5,           // seconds the FREEZE RAY needs to charge
  rayRange: 150,           // Nastzilla must be this close for the ray to aim at its mouth
  tooClose: 55,            // if Nastzilla gets this close, it smashes the charge
  iceColor: '#bfeaff',
};

// NYMUS + THE SS MANILA (Patrick, Dec 17): Jack explores the ocean of the ring. A purple BREACH on the sea floor. Out comes a long purple
// leviathan, NYMUS (full of radiation; its roar stops everyone from moving). It ATE the sub. Then a ship comes down from space, right through
// the ring. The ring's lasers fire at it. It's the SS MANILA (from KBS), and Cooper is on it! Shoot its guns so Cooper can launch his
// escape pod. Then an EVIL SHIP comes through and shoots the SS Manila. Fire all lasers at the evil ship!
export const NYMUS = {
  arrivesAfter: 25,        // seconds after Mech Bay 6
  nymusColor: '#6a2a9a',   // strong purple
  glowColor: '#d07aff',    // its radiation glow
  segments: 46,            // how long Nymus is
  manilaGuns: 4,           // guns to shoot on the SS Manila
  gunHits: 6,              // hits per gun
  gunDamage: 10,           // a Manila laser that hits Jack
  evilHits: 50,            // hits to bring down the evil ship
  ringLaserDamage: 2,      // the ring's lasers help (hits per shot)
};

// SHOOTING STAR OPS (Patrick, Dec 17): the ring is too deadly, so the crew leaves. Something big and strong is in orbit: a SHOOTING STAR OP.
// It fired the star laser. More appear out of nowhere and blast the ring's control center; the ring spins too fast and flings everything off.
// They head for NEW EARTH (the survivors) and send capsules full of STALKERS THAT CAN SEE. We have our own Shooting Star Op, but theirs has a
// SHIELD: only an ENERGY CANNON burst can power it down. We have to go back to Earth to get one. "What a waste of time."
export const SHOOTING_STAR = {
  arrivesAfter: 25,       // seconds after Nymus
  enemyColor: '#3a1a2a',  // their Shooting Star Ops
  enemyGlow: '#ffcf4a',   // star laser gold
  ourColor: '#d8e4f0',    // OUR Shooting Star Op
  capsules: 3,            // capsules that land by New Earth
  perCapsule: 4,          // Stalkers in each capsule
  sightRange: 70,         // these Stalkers CAN see
  stalkerSpeed: 12,
  stalkerBite: 12,
  cannonColor: '#5af0ff', // the ENERGY CANNON
};

// THE INFINITE + ARMOR 118 (Patrick, Dec 17): Jack gets on a ship called THE INFINITE. He gets bigger and his bones get stronger.
// Then he gets the IMPROVED TITANIUM ARMOR: green, orange visor, 118 on the front (Patrick changed it from 117).
// His first mission: a giant snake (NYMUS comes back) and the new suit gets DESTROYED.
export const INFINITE = {
  arrivesAfter: 25,        // seconds after Shooting Star Ops
  shipColor: '#c8ced6',    // THE INFINITE
  armorColor: '#4a9a44',   // armor 118 green
  visorColor: '#ffa01e',   // orange visor
  armor: 0.2,              // you only take 20% of hits in armor 118
  bigger: 1.2,             // how much bigger Jack gets
  nymusHits: 30,           // hits on Nymus before it destroys the suit
  bite: 15,                // Nymus bite damage
};

// THE SANDWORM (Dec 17): Patrick picked idea 20 and said "Everything custom" (Claude picked the details).
// A giant worm under the desert. It can't see. It FEELS footsteps. Lure it into the big rocks to stun it, then shoot its mouth.
export const SANDWORM = {
  color: '#b48a52',      // sandy brown skin
  plateColor: '#7a6a58', // stone plates on its back
  mouthColor: '#e05a3a', // inside the mouth
  segments: 22,          // how long it is
  speed: 15,             // how fast it swims under the sand
  bite: 25,              // damage if it bursts up under you
  stunTime: 7,           // seconds it stays stunned after hitting a rock
  hits: 24,              // mouth hits to beat it
  rocks: 5,              // big rocks it can crash into
};

// THE FIRST CHRISTMAS OF THE UNIVERSE (Patrick, Dec 18): only in December (month 12).
// Northern lights, a festival at New Earth with free food, free ore from the miners, fireworks,
// and Santa's sleigh drops a present: Jack's OWN PLANET SHIP.
export const CHRISTMAS = {
  month: 12,            // the festival only happens in this month
  freeOre: 25,          // ore the miners give you
  oreWait: 3,           // seconds you wait in line
  oreAgain: 90,         // seconds before you can get more
  santaAfter: 20,       // seconds at the festival before Santa comes
  lightsColor: '#4dff9a', // northern lights green
  lightsTop: '#b45aff',   // northern lights purple top
};

// THE WINTER OBBY (Patrick, Dec 18): an obstacle course in the Frozen Land ("custom obstacles": Claude picked them).
// The prize is your own FRIGATE warship: flies in space, made to conquer enemy planets, one shot destroys a tripod.
export const WINTER_OBBY = {
  height: 8,             // how high above the snow the course floats
  frigateColor: '#d8dee8',
  frigateGlow: '#5ad0ff',
  snowballEvery: 1.4,    // seconds between rolling snowballs
  sweeperSpeed: 1.6,     // how fast the candy cane spins
  meltTime: 0.8,         // seconds before a cracking ice block falls
};

// SKI RACES (Patrick, Dec 18): the biggest mountain in the world, its top above the clouds.
// Slide through the gates. Giant SNOWMAN TITANS try to knock you off.
export const SKI = {
  height: 320,          // how tall the mountain is (the clouds are at about half)
  radius: 560,          // how wide the mountain is
  topSpeed: 46,         // fastest you can ski
  gates: 14,            // gates to slide through
  missPenalty: 2,       // seconds added for each missed gate
  snowmen: 5,           // snowman titans on the run
  prize: 30,            // samples for finishing
};
