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
