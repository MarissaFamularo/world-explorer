// Numbers Patrick can change. Change one, then ask for a new build.
export const NUMBERS = {
  mechHealth: 100,
  mechSpeed: 17,
  missiles: 5,            // how many missiles one tap of FIRE shoots
  missileDamage: 2.4,     // what each missile takes off Trenched
  twoPlayerDamage: 0.6,   // with 2 players each missile does less, so the battle isn't over too fast (1 = the same)
  fireWait: 2.1,          // seconds before you can fire again
  trenchedHealth: 200,
  trenchedSpeed: 9.5,
  serratusHealth: 230,
  serratusSpeed: 10.5,
  infectedHealth: 270,
  infectedSpeed: 9.5,
  beamDamage: 22,         // the infected mech's cannon
  ripsAt: 0.4,            // it rips the cockpit open when it has this much health left (0.4 = 40%)
  dayLength: 110,         // mission 4: seconds of daylight before the Tripods come
  spotSpeed: 10,        // how fast a Tripod's light chases you (you run at 15)
  spotTime: 0.8,          // seconds in the light before the Tripod aims at you
  rayCharge: 1.8,         // seconds it charges before the heat ray fires. This is your time to hide
  rayTime: 1.1,           // how long the heat ray burns
  pvpTripods: false,      // PvP: do the Tripods come? Patrick said "No not yet", so it is off
  raidAt: 20,             // PvP: seconds before the Tripods come
  raidSpeed: 14,          // how fast they walk
  raidWait: 5,            // seconds between heat rays
  raidCharge: 2.2,        // seconds of warning (the blue ring) before a heat ray
  raidDamage: 14,         // what a heat ray takes off a mech
  railWait: 0.75,         // mission 5: seconds before the railgun can shoot again
  aimHelp: 0.045,         // how much the railgun helps you aim (0 = no help)
  walkSpeed: 14,          // how fast you run on foot
  kneeHealth: 6,          // railgun shots to break one of the Commander's knee lights
  coreHealth: 18,         // railgun shots to destroy its core
  striderHealth: 6, harvesterHealth: 5, scoutHealth: 3,
  tankHelp: 0.34,         // a tank shell counts as this much of a railgun shot
  tankWait: 4.5,          // seconds between tank shots
  cableTime: 10,          // seconds the harpoon truck can hold the Strider
  rayGap: 3,              // seconds between heat rays
  tankWarning: 2.4,       // seconds the blue ring warns you
  tankRayDamage: 30,      // what a heat ray takes off you (you have 100)
  healAfter: 6,           // seconds without a hit before you start to heal
  podLegHealth: 14,       // last mission: cuts it takes to cut off one leg of the Emperor Pod
  clawWait: 0.36,         // seconds between cuts
  valkyrieSpeed: 27,      // how fast Valkyrie runs
  jetSpeed: 78, jetWait: 1.5, // how fast the jets push it, and the seconds before you can use them again
  podGap: 2,              // seconds the pod waits between attacks
  podWarning: 1.5,        // seconds a red ring warns you
  stompDamage: 20, boltDamage: 11, waveDamage: 8, // what each attack takes off Valkyrie (it has 100)
  questsToWin: 3,         // PvP: finish this many quests to win without beating the other mech
  questWait: 9,           // PvP: seconds between quests
  questRepair: 30,        // health from the green quest
  questPower: 3,          // how many shots have double missiles after the yellow quest
  questShield: 8,         // seconds of shield from the blue quest
  hideTime: 9,            // seconds you can hide before the hide bar is empty and you have to get up
  rayRest: 2.5,           // seconds before the same Tripod can aim again
  spinDamage: 20,         // Serratus's tail spin
  slamDamage: 18,         // blade smash up close
  chargeDamage: 24,       // when it rushes at you
  warning: 0.95,          // seconds Trenched gets ready before a hit (bigger = easier)
};
