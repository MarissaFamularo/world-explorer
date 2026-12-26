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
};
// What the voices say. Change the words between the quotes.
export const VOICE = {
  radio: 'This is an emergency. Go indoors and stay away from the windows.',
  run: 'Get in the car! Go, go, go!',
  drive: 'It is right behind us! Do not stop!',
  horn: 'What was that sound?',
  over: 'It is stepping over us! Drive between the legs!',
  end: 'We got away. Wait. What is that?',
};
