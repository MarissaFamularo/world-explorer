# World Explorer: Patrick's design

Told to Claude on 2026-12-09. Things marked **(Claude's call)** can be changed any time.

## The big idea
- A **world exploration game** in a made-up world full of giant creatures called **titans**.
- **More than one biome.** Jack starts in the **plains** (a grassland). More biomes come later.

## The hero
- **Jack Cooper**, an explorer. He starts with **basic tech**, but the tech gets super high tech later.
- He can get around **on foot, with a jump pack, in a giant robot, in a vehicle, and riding tamed titans** (the jump pack is in; the rest come later).

## What you do (the core loop)
- When Jack finds a titan he can **fight it, sneak past it, tame it, or study it**.
- **Ore** is used to **build** stuff.
- New stuff is **unlocked only by researching titans**. You research by **grabbing a sample**.

## Titans
- **Grass Titan**: a giant lizard. Very deadly. **Shoots lasers out of its mouth.** **Always awake.**
- **King titan** (name coming soon): Godzilla-style, **way bigger**. You meet the **baby first**, then the grown-up.

## Unlocks
1. **Power Suit** (Patrick's first unlock): high-tech flying armor with hand blasters. "Now you see how high tech it's going to get."

## How it works in the game right now (Claude's calls)
- Grab a scale by sneaking up **beside or behind** a titan (not in front of its mouth) and pressing E. That makes it angry!
- Sneak (C) inside **tall grass** and titans can barely see you (camouflage).
- The laser mouth glows before it fires, and the beam follows you slowly, so run sideways to dodge.
- Bring samples to the **Camp Lab**: research a sample to unlock, then spend ore to build.
- The **Field Journal** (J) fills with real science facts as you research.
- Change numbers in `src/patrick.js` to change the game.

## Added 2026-12-09 (later the same day)
- **Unlock order:** Power Suit, then **Rocket**, then Titan Scanner, then Titan Scale Armor.
- **Thunderclaw** (Patrick's name): the king titan, Godzilla-style, way bigger. You meet the **baby first**. You **tame** the baby with **food** (Claude's call: glowing Lightning Rocks, 5 of them). Tamed, it follows Jack and zaps titans.
- **More than one biome:** desert, frozen land, volcano land, jungle, and the ocean all around.
- **Sea monsters** live in the ocean. **The journal tells you about all of them except one: Cthulhu.** Cthulhu is **so big and deadly**. (Claude's calls: Coil Serpent, Mega Jaw, Deep Kraken; Cthulhu's page just says "???".)
- **Space:** get there with a **rocket and a jump jet**. Space has **all of it**: the Moon, an alien planet, a space station, and space titans (Claude's call: the Void Manta).
- **The story:** before the game, **tripods destroyed humanity**. Jack Cooper says you can **only save what's left of humanity**. The survivors **rebuilt a city with walls so high a titan can't see over it**, a new home for humanity called **THE LAST CITY**.
- **Coming next:** **tripods from Mars** are **searching for survivors** and **shoot lasers**. At the end, Jack and humanity **get revenge and destroy Mars**.
- **Mars tripods** (built): they hunt survivors and shoot lasers. (Claude's call: a captured survivor goes in a cage under the tripod; destroy the tripod to free them. They can't get into the Last City.)
- **Lavanac, King of the Volcano** (Patrick's name): a dragon with **4 heads, like a hydra**. **So big it can eat you.** (Claude's calls: it sleeps above the volcano, wakes when you get close, circles you shooting fireballs, and sometimes swoops down to swallow Jack.)
- **Coming next:** the **Crawling Creatures** update (Patrick named it), **dragons**, and **dungeons**.
- **Crawling Creatures update** (built, Patrick's name): giant **dogs**, **cats**, **scorpions**, and the sea behemoth **THE BLOOP**. (Claude's calls: dogs hunt in packs of 3 on the plains, cats sneak and pounce in the jungle, scorpions sting in the desert; the Bloop rises from the deep ocean every so often.)
- **Food bar** (Patrick): Jack gets hungry. Foods: **burgers, quesadillas, and steak**. (Claude's calls: empty food bar makes health drop; survivors in the Last City cook for you.)
- **"Make it easier"** (Patrick, after playing): more health (150), weaker titan/tripod lasers, creature bites, and Lavanac fireballs; titans and tripods see less far; Lavanac has less health and dives less often; food lasts 10 minutes; cheaper Power Suit and Rocket; Baby Thunderclaw tames with 3 rocks; you keep your samples when you get knocked out. Cthulhu is still deadly.
- **Save game** (Patrick: "you can continue even if you go off"): the game saves every few seconds on that device; CONTINUE or NEW GAME on the start screen.
- **Creative mode** (Patrick): can't get hurt, never hungry, everything unlocked, 999 ore, and a 🎨 summon menu (B) to call any creature. Creative games don't overwrite your real save.
- **Giant mech** (Patrick: "giant mechs that can fight and look awesome"): 3rd unlock, parked in the Last City. Climb in with E, stomp around, shoulder cannons, takes only 1/4 damage. Patrick wanted the name Striker Eureka (from a movie), then picked his own name: **Striker Titan**.

## The Army (Patrick: "you could make a military to fight back and save the last city")
- At the Camp Lab, a rescued survivor can train as a soldier (3 ore each). Soldiers wear helmets and carry blasters.
- Switch the army between 🛡️ GUARD THE CITY (they shoot from the walls) and ⚔️ FOLLOW JACK (they fight beside you).
- Every 4 minutes once you've saved 2 survivors, a tripod and a dog pack attack the Last City. Beat them all for +10 ore.
- Science: real soldier ants have giant heads and jaws, and their whole job is guarding the colony, just like the Last City's army.

## Bigger Last City (Patrick: "And the last city is biger")
- The city is almost twice as wide now (48 instead of 26), with 2 new houses for every survivor you save.

## Taming Titans (Patrick: "some titans can be tamed... like in Avatar, just try to ride it, then you tame it")
- Use the jump pack to land on a Grass Titan's back. It starts BUCKING like a rodeo!
- Tap E (or ✋) super fast to fill the taming bar before the timer runs out. Too slow and it throws you off.
- A tamed titan is YOURS: ride it (it runs fast), click/FIRE for its mouth laser, E to hop off.
- When you hop off, it follows you and blasts monsters (blue dot on the radar).
- Only SOME titans can be tamed: Lavanac and Cthulhu are way too wild.
- Science: real people tamed wild horses and elephants by earning their trust slowly, over weeks, not seconds!

## Journal scrolls on iPad (Patrick: "make it so the sea book can scroll")
- Drag a finger on the journal or lab to scroll.

## The Aquarium (Patrick: "collect all the sea monsters in an aquarium... and the survivors love it")
- A giant glass tank in the Last City. Swim near a sea monster when it surfaces and press E to catch a baby one.
- Catch the Coil Serpent, Mega Jaw and Deep Kraken. ??? (Cthulhu) is WAY too big for any aquarium.
- The survivors LOVE it: they walk over, cheer with hearts, and give you ore as a thank-you.
- Science: real aquariums like the Monterey Bay Aquarium help scientists study ocean animals and protect them.

## Submarine + Deep Sea World (Patrick: "you could make a sub... go in a sea world")
- A yellow submarine docks in the Sub Bay pool inside the Last City. Press E to dive through the secret tunnel.
- The Deep Sea World: coral, kelp forests, schools of fish, glowing jellyfish (they sting!), sunken ruins with treasure chests (ore + samples), and a deep trench.
- The ANGLER TITAN lives in the trench and lures you with its glowing light. Torpedo it (FIRE) for +4 samples.
- Controls: WASD/stick swim, look up/down to dive, Space = up, C = down, E at the bubble column = go home.
- Science pages: pressure and darkness in the deep sea, bioluminescence, anglerfish, shipwreck reefs, the Mariana Trench.

## PLASMAZILLA (Patrick's new boss)
- "Only comes for the Last City, and he has the power to destroy it." It attacks about 5 minutes after you save your first survivor, then about every 8 minutes.
- It comes from the SEA and EVOLVES through 4 forms:
  1. Sea Baby: small, crawls out of the ocean, squirts blood.
  2. Land Crawler: made it to land, crawls on all fours and bites.
  3. PLASMAZILLA: huge, stands like a T. rex with a giant tail. Its crystal spikes glow, then it fires a nuclear plasma LASER at the city walls (or at Jack).
  4. ALIEN: small, floating, glowing antennae, shoots plasma balls.
- Beat each form to make it evolve early (+2 samples). Beat Form 4 to win (+10 samples).
- A Last City health bar shows during the attack. If it hits 0, the walls crumble; rebuild at the Lab for 20 ore.
- Science pages: horned lizards squirt blood, Tiktaalik crawled onto land, metamorphosis, plasma is the 4th state of matter.

## Day and Night (Patrick's idea)
- One full day + night takes 6 minutes. The sky turns orange at sunset, then dark with stars and a moon.
- Jack's headlamp turns on at night. Monsters (crawling creatures) can see you from farther away at night.
- Science page: Earth spins once every 24 hours; that's what makes day and night.

## Outposts (Patrick's idea)
- 6 outpost sites around the world (blue flags + gray dots on the radar): Plains, Far Plains, Frozen Land, Desert, Volcano Land, Jungle.
- Build one for 8 ore. Outposts heal you, refill your jump pack, hide you from monsters, and you wake up at the nearest one if you get knocked out.
- FAST TRAVEL between outposts and the Last City (press E at an outpost).
- Science page: real research stations in Antarctica.

## The PLASMAZILLA CLONE (Patrick: "his clone is hiding in ice, a big cube blending in the mountain")
- After you beat Plasmazilla, its clone waits frozen in a giant ice cube in the Frozen Land.
- Get too close and an EYE opens... the cube shakes, then it BREAKS OUT (ice chunks fly everywhere).
- Icy blue plasma. Its laser is 10x stronger against the walls: it can destroy the Last City in SECONDS. Stop it before it gets there!
- Beat it (and its Alien form) to save the Last City for good.
- Science page: woolly mammoths found frozen in ice for thousands of years.

## Volcano Eruption, the Pelican, and the New Island (Patrick's idea)
- Once 5 survivors are rescued, the volcano starts rumbling, then ERUPTS (warning ~45s; ERUPTION numbers in patrick.js).
- Lava bombs rain from the volcano top; the sky turns ash-grey; the camera shakes.
- The PELICAN (a rescue plane from the FUTURE, not a bird: delta wings, glowing blue jet engines) lands by the Last City's east gate. Press E to board: all survivors (plus tamed titans and soldiers) fly away.
- They land on the NEW ISLAND far to the east. Patrick named the city NEW HAVEN (big welcome sign): palm trees, flowers, sea turtles, a lagoon. No volcano, no titans: it's SAFER. Survivors build a new village with a lab tent.
- The Pelican can fly you back to the old island any time. Newly rescued survivors go to the new island.
- Science: magma is melted rock underground; when it comes out it's called lava. Islands like Hawaii were made by volcanoes.

## Spawn Survivors (Patrick's idea)
- Creative Mode summon menu has "🧑 Survivor" and "🧑‍🤝‍🧑 5 Survivors". They pop up near Jack, waving for help. Press E to rescue them like normal.

## The Clone Attacks New Haven (Patrick's idea)
- After about 90 seconds on New Haven: RADIATION WARNING. Yellow ☢ signs pop up all over the island, a Geiger counter clicks faster and faster, and the sea glows green to the east.
- Then a CUT SCENE (black movie bars): the Plasmazilla Clone rises out of the glowing sea... and ROARS (a real roar sound, made with math, plus a big camera shake).
- It stomps toward New Haven, which has its own health bar. If it wins, New Haven is wrecked (rebuild at the island Lab). Beat all its forms to save New Haven for good.
- Plasmazilla now roars when it comes out of the sea and when the clone breaks out of the ice, too.
- Creative mode: "☢️ Clone attacks New Haven!" in the summon menu. Numbers in patrick.js: HAVEN_ATTACK.
- Science: a Geiger counter finds radiation by clicking; more radiation = faster clicks.

## Hollow Earth (Patrick's idea)
- After you beat the Plasmazilla Clone at New Haven, the ground shakes and a GIANT PORTAL opens under New Haven (cut scene). The whole city falls through... into HOLLOW EARTH.
- Hollow Earth: the sky is made of rock, upside-down mountains hang from the ceiling, an inner sun glows in the middle, glowing crystals and giant mushrooms everywhere. No night down here.
- TITANS EVERYWHERE: 16 titans of all colors and sizes (HOLLOW_EARTH in patrick.js). New Haven is a safe zone: titans can't see you near it. You can tame them too.
- A purple portal in Hollow Earth goes back up to the island (where the Pelican is), and the portal on the island goes back down.
- Creative mode: "🌀 Fall into Hollow Earth!".
- Science: people once believed Earth was hollow. The real Earth has a crust, a mantle, and an iron core about as hot as the Sun's surface. Scientists learned this from earthquake waves.
- THE GLOWING MOTH (Patrick's idea): a giant friendly moth with glowing wings flies loops over Hollow Earth, lighting up the ground. Stand under its falling glowing dust to heal. Science: moths use the Moon to find their way; the Atlas moth has wings as wide as a dinner plate.
- THE TECH VAULT + TRIPOD WRECK (Patrick's idea): an old vault in Hollow Earth (yellow radar dot) next to a giant crashed, smoking tripod wreck.
  - MECH TECH: the Striker Titan becomes MARK 2 (blue lights, double cannon power, faster shots, stronger armor). Builds the mech if you didn't have it.
  - TRIPOD TECH (in the wreck): Jack's blasters shoot big RED TRIPOD LASERS, faster and 2.5x stronger.
  - Science: reverse engineering = taking something apart to learn how it works.

## The Giant Ape + OPERATION POWERHOUSE (Patrick's idea, inspired by the monster movies but our own design)
- A giant ape lives in Hollow Earth. He's NOT the king, but he's nice: he never attacks you. Patrick named him ATLAS (after the giant in Greek stories who held up the sky).
- OPERATION POWERHOUSE: a giant YELLOW metal power hand that says POWERHOUSE. Build it at the New Haven Lab (needs the Mech Tech + 25 ore). Cut scene: the hand flies out and GRABS onto his arm, and he ROARS.
- Made to beat PLASMAZILLA, KING OF THE TITANS: with the Powerhouse, the ape follows Jack everywhere and fights Plasmazilla with giant Powerhouse punches (90 damage each).
- Creative mode: "🦍 Giant Ape (with Powerhouse)".
- Science: real exoskeletons are robot suits that help people lift heavy things or walk again.

## Titan Link (Patrick's idea)
- Creative mode: "🧬 TITAN LINK: become Plasmazilla!" Your mind links to Plasmazilla and YOU are the King of the Titans. Walk/run around (stomps shake the camera), click/FIRE = plasma breath (big plasma balls). E = unlink.

## Sweets (Patrick's idea)
- New foods on the map: 🧇 waffle, 🍦 ice cream, 🍩 donut, 🍪 cookie, 🧁 cupcake (80 foods on the map now).
- Sweets fill the food bar less than burgers/steak. Science: sugar is fast energy that runs out fast.

## The Future + the Supernova (Patrick's idea)
- After ATLAS (with the Powerhouse) and Jack beat Plasmazilla, King of the Titans: cut scene "14 YEARS LATER..." Jack Cooper is 22 now (a bit taller).
- A SUPERNOVA lights up the sky: a giant glowing exploding star with rays that stays in the sky, even in the daytime, and tints the sky.
- Creative mode: "⏩ Jump to the FUTURE (Jack is 22)".
- Science: a supernova is a giant star exploding; it can outshine a whole galaxy. The iron in your blood came from exploded stars. Betelgeuse will go supernova someday.
- Next: Patrick decides what the supernova does.

## Supernova Fallout + Bunkers + the Wasteland (Patrick's idea)
- A little after the supernova: FALLOUT. Green radiation dust falls, the sky turns green, a Geiger counter clicks. Survivors hide in BUNKERS.
- 6 bunkers (Last City, Plains, Jungle, Desert, Frozen Land, New Haven): concrete domes with yellow/black striped doors and a ☢ BUNKER sign (yellow radar dots).
- RADIATION meter: fills up outside (half as fast in the mech), empties inside a bunker. Full = Jack gets sick and loses health. Hollow Earth is safe (underground!).
- Fallout lasts 5 minutes (FALLOUT in patrick.js). Then a cut scene: the bunker doors open... and they see the WASTELAND: brown dusty ground, dead trees, rubble, burnt craters, a dusty sky.
- Creative: "☢️ Supernova FALLOUT!" and "🏜️ End the fallout (WASTELAND)".
- Science: thick concrete and dirt block radiation; a supernova would need to be closer than ~50 light-years to hurt Earth. Pioneer plants grow back first after disasters (Mount St. Helens).
- THE NEW TITANS (Patrick's idea): when the wasteland comes, the old surface titans die and only their BONES are left. A bit later the ground shakes and 6 NEW TITANS rise out of the ground: bigger, tougher, dark with glowing green radiation spots and green lasers.
- A FRIEND TITAN rises too: white with glowing BLUE spots. It's already your friend: it follows you, fights the other titans, and you can ride it. Patrick named it KIRI.
- Tamed titans survive the fallout with you. Creative: "🦖 New titans rise!".
- Science: after the asteroid wiped out the dinosaurs 66 million years ago, mammals took over.

## Baby KIRIs (Patrick's pick for KIRI's power)
- 40 seconds after KIRI rises, KIRI lays 3 glowing eggs. They wiggle, then CRACK: 3 baby KIRIs hatch (half size, white with blue spots).
- Babies are tamed: they follow Jack and zap bad titans with blue lasers.
- Creative: "🐣 Baby KIRIs hatch". Numbers in patrick.js NEW_TITANS (babyKiris, babyKiriSize, babyKiriHatchAfter).
- Science: dinosaur eggs and how much babies grow.

## MARS REVENGE: the ending (Patrick: "get revenge and destroy Mars")
- Mars is now in space (fly the rocket up, then jet past the station). Red ground, rocks, craters, gravity 0.38.
- The TRIPOD HIVE: a dark dome, and above it the MARS CORE (a giant red crystal) inside a shield bubble.
- 4 shield towers beam power into the core and shoot red lasers. Destroy all 4 and the shield turns off.
- Blast the core: MARS CORE OVERLOAD cut scene, Mars shakes and EXPLODES into chunks that float in space forever.
- Every tripod on Earth falls over and never comes back. "HUMANITY GOT ITS REVENGE!" You win, and can keep playing.
- Creative: "Go to MARS" and "Blow up Mars now". Numbers in patrick.js MARS.

## CALLING TITANS update (Patrick named it): THE CITADEL + FACTORY TITANS (Dec 13)
- 60 seconds after the new titans rise: the Last City is gone. Survivors + what is left of the US military build THE CITADEL in its place: armored octagon walls, 8 guard towers with guns (they shoot wild titans), 3 tanks, 2 helicopters circling.
- Hollow Earth is collapsing: all the Hollow Earth titans die.
- 2 EVIL FACTORY TITANS march toward the Citadel: huge, dark metal, smokestacks puffing smoke, a glowing orange door on the belly. Every 30 seconds each one makes a NEW titan.
- Stand under one and press E to climb INSIDE: a room with conveyor belts of glowing titan eggs, and the THREE-LEGGED MONSTER it ate, tangled in green cables, shooting lasers.
- Blow up the monster: Jack is thrown out and the factory titan EXPLODES and falls. Beat both: THE CITADEL IS SAFE.
- Numbers in patrick.js CITADEL. Creative: "The CITADEL + factory titans", "Go inside a factory titan".

## Citadel ALARM + elites (Patrick, Dec 13)
- When a factory titan comes within 320 of the Citadel: ALARM. A siren sounds and red lights flash on every tower.
- The military attacks all at once: 2 fighter jets take off and make bombing runs over the factory titan; the helicopters fly to it and fire. Under attack, the factory titan marches slower.
- 3 ELITE soldiers (black armor, red visors) go inside with Jack and shoot the three-legged monster too. If Jack waits, the elites can win, but it takes a long time.
- Numbers in patrick.js CITADEL (alarmDistance, jets, elites, eliteDamage).
- During the ALARM the factory titan CALLS for help: it roars and makes titans faster. Called titans protect it AND head for the Citadel (Patrick: "Both").

## STARZILLA (crossover from Patrick's KBS game, Dec 13)
- 45 seconds after the Citadel is built, a cut scene: in another reality, Starzilla watches Cooper and the other pilots get destroyed (dark blue memory, burning mech wrecks). The thing that did it is long gone.
- He wakes up in this world, angry: his purple crystal plates glow and he ROARS. Then he sees Jack, who used to be a pilot, and roars in happiness, breathing starlight into the sky.
- From destroyer to protector: he follows Jack and blasts wild titans with COSMIC BREATH (his plates light up first, same as KBS).
- Look matches KBS: dark cosmic blue with little white stars, jagged purple crystal plates, gold starlight mouth and eyes, size 2.
- Numbers in patrick.js STARZILLA. Creative: "STARZILLA arrives (from KBS)".

## CITY EDITOR (Patrick, Dec 13: "You colde bilge your own city with parts and A shaterdowm")
- Open with the 🏗️ BUILD button (iPad) or B (computer). Creative summon menu moved from B to V (the 🎨 button still works).
- Pieces: Wall, Tower, House, Road, Farm, Gate, Shatterdome. Free, anywhere. A see-through preview shows where it goes; PLACE, ↻ Turn, 🗑️ Remove, ✖ Done. Pieces snap to a grid.
- SHATTERDOME: a giant striped hangar. Stand near it and press E: it fixes you, builds a mech if you don't have one, and LAUNCHES you out in it.
- Your city is saved.
- STARZILLA'S THEME (Patrick: "heroic"): an original tune written note by note (not copied from any movie). It plays when Starzilla roars in happiness.

## TRI ZONES (Patrick, Dec 13, idea from KBS)
- Tripods were buried on Earth long before Mars, so they still work after Mars is gone.
- 3 tri zones on the map (yellow rings; yellow dots on the radar). Walk into one: lightning strikes the same spot again and again, then the tripod rises KBS-style: legs first, then it pushes itself up. The first time is a cut scene.
- New tripod look: dark metal, a SHARP spiky back, THREE searchlights that sweep the ground.
- If a light finds Jack, the lights turn red and it either shoots lasers at him, or traps him in a cage that hurts him. Tap E (✋) 10 times to break out. Sneaking in tall grass hides you.
- Blast its head to destroy it. It rises again after 2 minutes. Numbers in patrick.js TRI_ZONES.

## TRI TOOL (Patrick: "Tri tool controls tri pods with stomp and cage lazers")
- Build it at the Lab (10 ore). Walk up to a tri zone tripod and press E: you take CONTROL. Its lights turn blue.
- Buttons: STOMP (hurts every wild titan close by), CAGE (traps the closest wild titan for 12 seconds), LASERS (or FIRE). E or "Get out" to climb out; it waits for you.
- Numbers in patrick.js TRI_ZONES. Creative: "Get the TRI TOOL".
- KBS-style WALKING (Patrick: "walking anamatain"): the tri zone tripods walk like in KBS: feet stay planted, one foot lifts and steps in an arc, knees bend, the body bobs, and each footstep thumps.
- SUMMON A TRI POD (Patrick: "Summon it in creative" / "Anamathin" / ".same thing as kbs" / "All"): Creative menu (V) button. The tri pod rises in front of Jack with the KBS lightning animation, then searches for Jack, and the Tri Tool can take control of it. Summoned tri pods do not come back after they are destroyed.
- FIRE MECH CAMPAIGN (Patrick, Dec 13): a pilot was killed in the fallout inside a FIRE MECH; its pilot is a SKELETON. The RED INFECTION is still on Earth and corrupts animals. Talk to the FIRST SURVIVORS (camp with a yellow marker, E) to start. Beat 6 red infected animals, then 3 fire mechs (burnt armor, red cracks, flamethrower arms, skeleton in the open cockpit) that shoot fireballs and turn more animals red. Then a cut scene: more fire mechs march out and start a war. "THE RED WAR" then "TO BE CONTINUED...". Creative has Start / Skip buttons.
- WEATHER (Patrick, Dec 13): calm, then random ACID RAIN (green, hurts Jack unless under a roof: house/tower/shatterdome, city, outpost, camp, or in a mech), TORNADOES (big dark spinning funnel with flying debris, storm sky, lightning, throws Jack into the air), SANDSTORMS (desert only: thick sandy fog, fuzzy radar), and every 3rd night a BLOOD MOON (red sky and moon, red "blood rain", 2 fire mechs come out until morning). Creative has buttons for each.
- THE RED WAR, PART 2 (Patrick, Dec 13): after TO BE CONTINUED, talk to the first survivors again. The fire mechs get the NUKE CODES and launch nukes at every place they know (sirens, missiles, white flash, mushroom cloud). Black screen: "400 YEARS LATER..." Jack wakes up: the wasteland is green again, the red infection is gone, and rusted fire mechs are covered in vines, leaves, trees and flowers. Jack sees that the fire mechs were the reason the wasteland was not growing. Blood moons no longer bring fire mechs. NEXT MISSION idea (Patrick): a new star that is really a huge fleet of ships (10000000000000000), and the ships use antimatter to land.
- MEGA MECH MISSION (Patrick, Dec 13, from KBS): after Red War Part 2 a NEW STAR shows in the sky (the ship fleet, next mission). The Mega Mech from KBS is in pieces: its ARM lies in an UNDERWATER CITY in the Deep Sea World (glass domes, towers with lit windows); HEAD, CHEST and LEGS are on the NEW ISLAND (blue beams, blue radar dots). With all 4 parts, fly to STATION AEGIS in space (KBS look: white hub, spinning ring, solar arms, red AEGIS letters) and press E on the repair pad: cut scene, the Mega Mech is repaired and dropped to Earth by the rocket pad. Pilot it: 5 times the Striker Titan, dark blue and gold with cyan glow, 5x cannon damage. Creative has Start / Get all parts / Mega Mech on-off.
- THE WALKING HIVE (Patrick, Dec 13; our own sea monster, not the movie one): 60s after the Mega Mech is repaired (or Creative), the sea turns RED and the Walking Hive rises out of it (size 5, 4 legs, a hump full of glowing holes, one giant red eye). It follows Jack, spits infection from its holes and its eye, and infects animals around it. Shooting barely hurts it: lure it to the VOLCANO (orange radar dot); it falls into the lava, burns, and the sea turns blue again (+20 samples).
- COOPER'S MESSAGE (Patrick, Dec 13): 25s after the Walking Hive is beaten (or Creative), Jack decodes a signal: "If anyone is seeing this, I am pilot Cooper. I am still alive, just hurt." + coordinates. A hidden ruined city (red radar dot) where a KBS PLANET SHIP crashed and broke in two, smoking. Inside: a mech and Cooper, but he is INFECTED; the red infection controls the mech and it attacks (red lasers, stomp). Beat the mech: it kneels, Cooper is safe inside but still infected. TO BE CONTINUED (a cure?).

## Titanium Suit + Book of Failures (Dec 13)
- After Cooper's mech is stopped, a green titanium suit with an orange visor stands inside the crashed Planet Ship. E = story scene (suit failed, Pelicans failed, mechs failed, Planet Ship crashed here), then Jack wears it.
- Suit: Jack takes 35% of most hits, but 75% of lasers (lasers mostly get in). +40 health. Numbers in patrick.js TITANIUM.
- A little red book on a crate: E = "Titanium armor: FAIL. Pelicans: FAIL. Mechs: FAIL. Planet Ships: FAIL." Saved in the Journal with a titanium science fact.
- Creative button: Get the TITANIUM SUIT.

## 4547j: Planet 4547B (Dec 13)
- New space planet PLANET 4547B (from KBS): green, blue sea, lots of lava (lava hurts), Fire Mountain. Reach it with the rocket in space; Creative button "Go to PLANET 4547B".
- Six KBS wrecks with blue beams; E on each tells part of the KBS story and adds a Journal page: SS Manila, Attacker tripods, the Harvester, the Flame Pod, the Ultra Pod Prime (giant), Cooper's mech.
- All six found: +20 samples, then a KBS PLANET SHIP pops out of nowhere over the planet. "4547j ... TO BE CONTINUED". Saved (k47).

## Baby Unkhon (Dec 13)
- 30s after 4547j (back on Earth), BABY UNKHON arrives: a giant pink starfish (5 arms, 8 teeth, white eyes) that spits MOONS and wants to eat the planet. Creative button too.
- Win: turn on 3 STAR BEACONS (desert, ice, jungle; gold radar dots) that fire star lasers at it, and ask 3 tripods to team up (E). Two team up (blue eyes, red lasers). One refuses and attacks; Jack's blaster gets antimatter to take it down. Jack's blaster barely hurts the starfish.
- End: it falls into the sea; tripod friends "will be good in the RED WAR". +30 samples. Numbers: BABY_UNKHON in patrick.js.

## Planet 4547G (Dec 13)
- 30s after Baby Unkhon: signal cine from 4547G, "deadliest planet in the universe", last Planet Ship smashed to oblivion. New dark cracked lava planet in space (red radar dot); Creative button too.
- Waves: 4 Skull Stalkers, then 3 lava kaiju climb out of the cracks, then 2 evil Starzillas. Numbers: PLANET_4547G in patrick.js.
- All dead: E at the red signal button. It was just a ROCK on the button. JACK: "What a waste of time." +25 samples.

## The Utra (Dec 13)
- 30s after Planet 4547G: THE UTRA comes for every planet (looks picked by Claude, Patrick said "Random"): giant dark purple body, one huge yellow eye, glowing red cracks, 8 long arms. Its roar shatters a planet in the opening scene.
- Fight in space: ROAR shock-wave rings every 12s (jump over them), red shots, REALITY JUMP to a new spot every 22s.
- Win: open 4 REALITY PORTALS (station, Moon, alien planet, Station Aegis) to bring ships from other realities; ask the 3 space tripods on the Moon to team up (one rejects us: antimatter).
- Ending: The Utra breaks apart, but its last roar shreds Jack into paper. TO BE CONTINUED. Numbers: UTRA in patrick.js. Creative button.

## Get Jack Back (Dec 13)
- 30s after The Utra (or Creative button): message to the troopers of the SS MANILA SQUAD. Starzilla swallowed Jack's and Cooper's paper (didn't chew) and turned evil. The player is a trooper (army-green look).
- Boss: giant evil Starzilla on the plains (red breath shots, stomps). Numbers: EVIL_STARZILLA in patrick.js.
- Win: it falls and spits out two paper balls; they unfold into Jack Cooper (alive) and Cooper. Jack's look comes back. +40 samples.

## The Tripods Wake Up (Dec 14)
- 30s after Get Jack Back (or Creative button): story scene. The tripods only slept 100 years; the bombs hit 3 days ago.
- 3 new deadly tripods: sharp back, 3 lights in front, shield bubble, red lasers. Capsules land near Jack and release six-legged crawlers that chase and bite.
- ANTI-TRIPOD SHIELD CANNON: 3 hits drop a shield, the next hit calls a NUKE.
- With all 3 gone, E at the PORTAL (purple dot): HARDIN powers it up. A world with no tripods, untouched by the war. TO BE CONTINUED. Numbers: WAKING in patrick.js.
- Part 2 (Dec 14): ANTI-TRIPOD AIRSTRIKES every 20s drop 5 nukes on crawlers (they bounce off shields). After 40s, EMERGENCY BROADCAST FROM 8272: the portal is ready, get there now (portal works even with tripods alive), and new tripods spawn every 35s (max 5).

## The New World and the Tripobes (Dec 14)
- After Hardin powers the portal, press E at it (or use the Creative button) to go through to the NEW WORLD: a big grass world far from Earth.
- The tripods found it too. They send TRIPOBES, probes that fall from the sky and open, and a tripod climbs out of each one.
- Shoot the tripods: shield cannon first, then the nuke.
- When one tripod is left, it puts Jack in a cage and squeezes it. Jack is almost DESTROYED. TO BE CONTINUED.
- A portal home goes back to Earth.

## The Tripod Prison (Dec 14)
- Starts a few seconds after Jack is captured in the new world (or Creative: "THE TRIPOD PRISON").
- A tripod finds Jack's mech and tears it apart with LASERS.
- Jack is locked in a dark CAVE, then sent to the TRIPOD PRISON: high walls, 4 towers with red lights, a lava moat, 6 barred cells.
- Jack is a prisoner in a cell. THE ULTRA POD PRIME (from KBS: purple dome, gold crown, purple eye) guards the yard.
- After a while it turns to Jack's cell, charges its purple laser, and lava pours in. TO BE CONTINUED.
- Settings: TRIPOD_PRISON in patrick.js (colors, guardTime, lavaHeight). Journal page: Lava.

## The Martian Rescue + Good Tripod Base (Dec 14)
- 5 seconds after the tripod prison ending (or Creative: "THE MARTIAN RESCUE").
- A Martian tripod (red dome, green eye, a Martian pilot in a glass bubble) steps over the prison wall, fires its green laser at the Ultra Pod Prime and destroys it.
- It grabs Jack in a green cage and escapes over the wall. The pilot feels bad for what the tripods did to the humans.
- It takes Jack to the GOOD TRIPOD BASE: Martians and humans walk around and hang out together; 4 friendly tripods are parked there.
- TRIPOD WORKSHOP (green gear): press E and the Martians teach Jack to build a tripod. Jack gets his OWN TRIPOD: press E next to it to pilot it (lasers, STOMP, CAGE).
- Why they learn: to get revenge on Mars and the other planets (next part, Patrick).
- Settings: MARTIAN_RESCUE in patrick.js. Journal page: Mars.

## Phobos (Dec 14)
- Phobos is a lumpy grey moon in the sky of the new world 4548b.
- At the good tripod base, press E on the green SHIP DOCK pad (or Creative: "Attack PHOBOS"). 3 Martian ships carry the good tripods up to Phobos.
- Phobos is a space body (grey rock, giant Stickney crater, low gravity). 6 evil sharp-back tripods; 3 good tripods fight them with green lasers, and Jack shoots too.
- When all evil tripods are destroyed, the ships fire down into Phobos until it glows, cracks and explodes into rocks. PHOBOS IS DESTROYED. Jack returns to the base.
- Settings: PHOBOS in patrick.js. Journal page: Phobos. Saved: phobos.

## Pandora (Dec 14; planet from KBS)
- After Phobos, press E on the ship dock again (or Creative: "Go to PANDORA"). Everybody goes to Pandora.
- Pandora is a space body: sky-blue colors, two suns, crystal forests, big trees, a blue lake, and the Kree-Lin village (blue Kree-Lin with gold crests, huts with blue roofs).
- 10 dark KREE-LIN TRIPODS fall from the sky with blue lights. Shoot them down BEFORE they hit the ground. Landed ones are much stronger, walk toward the village and shoot at Jack and the huts; the Kree-Lin run away from them.
- The good tripods help but are weak against landed tripods ("some of our tripods aren't strong enough").
- When every tripod is destroyed, the Kree-Lin are safe. Ending: "Once we get back, we're making an Ultra Pod Prime, even stronger than the enemy one. Get to it." TO BE CONTINUED.
- Settings: PANDORA in patrick.js. Journal page: Two suns. Saved: pandora.

## Scattered + mech 7278 (Dec 16)
- 30 s after Pandora (or Creative: "SCATTERED"). While everyone builds our own Ultra Pod Prime, reality cracks and everyone is scattered into different realities.
- Jack lands on an icy moon (space body 'scmoon', low gravity). A giant banded planet with a ring, like Jupiter, fills the sky. Jack is scared; the moon is safe for now.
- An orange beam marks a POD. Press E: the lid opens and the rare mech 7278 rises out (original design: white armor, orange stripes, two cyan visor slits, arm cannon). 7278 follows Jack on the moon. TO BE CONTINUED.
- Settings: SCATTERED in patrick.js. Journal page: Giant planets and their moons.
- RING WORLD: 6 s after 7278 wakes up, Jack sees a small ring world floating near the moon (its own world). It spins (artificial gravity) and has forests, oceans and empty cities on the inside, but no people. TO BE CONTINUED. Journal page: Ring worlds. Settings ringRadius, ringWidth, ringAt, ringAfter.

## The James McCullen (Dec 16)
- 20 s after Jack sees the ring world (or Creative: "THE JAMES McCULLEN goes down"). The moon is not safe anymore.
- A purple portal opens in the sky for 0.3 seconds. The ship JAMES McCULLEN comes through, on fire, and goes down. Radio: "We are going down... All escape pods have launched. Only a couple will survive." Pods 12 and 13 lose their boosters and drift away; pod 0.1's landing boosters fire and it lands near Jack. The ship crashes far away.
- Press E at escape pod 0.1: YOUNG COOPER (23), from another reality, climbs out and follows Jack. TO BE CONTINUED.
- Settings: JAMES_McCULLEN in patrick.js.

## Atmospheres (Dec 16)
- Patrick: "Bigger planets with bigger atmospheres, so everything feels like it's in real life." Real sizes do not fit, so every world with air gets its own sky colour and thick haze when Jack is on it (the horizon fades out, so the world feels big). From space, those worlds glow with a coloured layer of air.
- Worlds with air: Alien Planet (purple), Mars (butterscotch), 4547B (blue), 4547G (smoky red), Pandora (sky blue), the scattered moon (grey-blue). No air, like the real Moon: Moon, Phobos, the stations.
- Settings: ATMOSPHERES in patrick.js (sky colour and fogFar per world). Journal page: Atmospheres.
- Next from the same description (waiting on names): a space monster ("like Starzilla, but space"), and an evil company raiding villages and cities vs Jack's side.
- ATMOSPHERE ENTRY: walking or flying from open space onto a world with air plays a rocket entry: the rocket drops from high above with an orange heat shield, plasma streaks, orange screen glow and shaking, then lands. Journal page: Entering an atmosphere.
- ATMOSPHERE TITANS: they are not always there (50% chance each time Jack arrives). One herd of 1000 small titans on each world with air (coloured like that world's sky, darker). They graze; if Jack gets within 35, they JUMP SCARE him (roar, shake), swarm him for 7 s with small bites, then run off. 6 shots into the herd scares it away. Settings: ATMO_TITANS in patrick.js.
- Names (Patrick): Jack's side = THE REBELLION; the bad company = THE DESTROYERS (instead of Titanfall's names).

## THE BLACK HOLE (Patrick, Dec 16)
- 25 s after young Cooper joins, a PORTAL opens under every living thing (Jack, Cooper, 7278, everyone). They all fall into the same reality: THE PLANET UNDER THE BLACK HOLE (space body `bhplanet`, x 60, z 740).
- The black hole fills the sky: black ball, spinning disk of hot gas, glowing bent-light ring. Rocks get pulled up off the ground into it.
- PULL meter rises; at 100% the planet is yanked closer (shake, damage) and drops back to 60%.
- 3 PORTAL MACHINES from other realities (purple dots on the radar). Press E at each; each fires a beam at the black hole.
- 0.0.0.1% chance: it does NOT destroy the black hole. A WORMHOLE opens, everyone goes BLIND on the radar (NO SIGNAL), and they go so fast it BENDS TIME (the outside year races ahead). TO BE CONTINUED.
- Journal: Black holes; Bending time. Numbers in patrick.js BLACK_HOLE.

## DOOMSDAY HAS BEGUN (Patrick, Dec 16)
- 20 s after the black hole: everyone is back on Earth. Sky, sun and light turn GREEN.
- A bright laser from the other side of the galaxy, faster than light, would destroy the universe (0.1% chance). Countdown meter.
- The TRIPODS put their differences aside: 3 rise out of the ground. Press E at each (green dots on the radar); they fire together, push the laser back and break it.
- The DOOMSDAY KING comes down: Patrick's KBS helmet but GREEN (glowing visor bar), green hoodie, cape, armor. Nobody knows who he is. He freezes Jack in ice and throws him into the volcano. "Will this be the end?" TO BE CONTINUED. He stays standing on the volcano.
- Journal: The speed of light. Numbers in patrick.js DOOMSDAY.

## THE IRON TIDE + OPERATION METAL STAR (Patrick, Dec 16-17)
- 25 s after the volcano: the Doomsday King flies off to his home planet and summons THE IRON TIDE. A SPIRE (the planet's core, glowing ring) rises out of the ground.
- 8 IRON TIDE SENTINELS: 3-legged iron walkers with an alien spotlight head that sweeps around. They walk to the spire. Shoot the head; allies fire red lasers from the hills too.
- One always makes it: the last Sentinel gets an IRON SHIELD and speeds up. At the spire: blast, "Jack's life ends." (black fade, no gore).
- DOOMSDAY BEGINS: a new laser 10 minutes away. OPERATION METAL STAR: a gate opens in the sky, the METAL STAR (a star as big as a planet, made of metal; it was there the whole time) fires a green laser and pushes the doomsday laser back to where it came from, destroying what started it. TO BE CONTINUED. Jack back at camp; the Metal Star stays in the sky.
- Not a dream (Patrick changed it Dec 17). Jack enlisting as an astronaut: not decided.
- Journal: The Earth's core. Numbers in patrick.js IRON_TIDE.

## THE BIG RIP (Patrick, Dec 17)
- 25 s after Operation Metal Star (or creative). The sky goes dark red; Jack climbs into a CRYO POD and it blasts into space.
- First person through the pod window: galaxies pulled apart, then stars, then planets break into pieces. The window frosts over; Jack falls asleep.
- Billions of years. The PLAYER sees a new BIG BANG (a point of light, a flash, a new spiral galaxy, new planets). Jack doesn't: he is asleep.
- Jack wakes up to a new universe. His pod lands on a new world. Other pods come down: he is not the last one. ONE capital ship survived and lands. A couple of years later they have rebuilt; Jack has a home again, and the tripods are extinct. TO BE CONTINUED.
- Journal: The Big Bang and the Big Rip. Numbers in patrick.js BIG_RIP.

## THE RED INFECTION RETURNS (Patrick, Dec 17)
- 25 s after the Big Rip (or creative). The last pod sent to a new planet radios: "I repeat, I'm going down. Red tentacles are grabbing my pod." The red infection survived inside a couple of cryo pods; pods landed on many planets.
- FALLOUT again: everyone hides in the bunkers. THE RED PLANET (space x -450, z 560) is covered in waving red tentacles that hurt Jack if he lands near them.
- WATER is its weakness. Fly to 3 ICE WORLDS (blue dots), press E at each WATER PUMP: the water is saved and the world breaks apart.
- With the tank full, press E at the red planet: a giant WATER BUCKET tips over, water covers the planet, the tentacles shrivel. "Pods landed on lots of planets... and the next Big Rip will come one day." TO BE CONTINUED.
- Journal: Water. Numbers in patrick.js RED_RETURNS.

## THE NEXT BIG RIP (Patrick, Dec 17)
- 25 s after the water bucket (or creative). Reality FREEZES: the galaxy turns to ice and stops, forever (to infinity).
- THE ARK (white ship, two blue boosters) saves Jack. Sepia memory: the James McCullen going down; he was one of the only survivors. "He doesn't know it is going to happen again."
- The ark flies over THE RING (it survived two Big Bangs and two Big Rips). Something on the ring fires missiles at its boosters. It goes down; all escape pods launch.
- Patrick's radio calls: escape pod 3, 2, 1... "Pete, we are going down"... 0.1, 0.2, 8, all pods... "No, this is escape pod 0.3. Boosters online, preparing for landing." TO BE CONTINUED.
- Journal: The Big Freeze. Numbers in patrick.js NEXT_RIP.

## Pod 0.3: The Ring, the Stalkers and Nastzilla (Dec 17)
- Pod 0.3 lands ON THE RING (separate area at x -3200, z 0). The ground curves up into a band that arches over the sky, with forests, oceans and deserts; walls at both edges.
- A destroyed, overgrown city: broken towers with vines and moss, rubble, trees, grass. Control center tower at the south end.
- THE STALKERS (Patrick's name): blind predators that hunt by SOUND. Ash gray, no eyes, big ear fans, a mouth that opens when they hear you. A NOISE meter shows how loud Jack is (running loud, walking medium, sneaking quiet, shooting loudest). Caught = knocked back and loses health (nothing shown being eaten).
- NASTZILLA (Patrick's name, replaced "Shin Starzilla"): charcoal with glowing orange spikes and cracks; breathes fire. Wants to blast the control center and destroy the ring.
- FREEZE RAY: E to switch on. It charges for 5 s while Nastzilla is in range; shoot Nastzilla to push it back. If it gets too close it smashes the charge. Charged: the ray fires into its open mouth ("0.1% chance"), it freezes from the inside, the cold blast freezes every Stalker. THE RING IS OURS.
- Ending: a Stalker jumps at Jack (first person), black screen, Jack wakes up in MECH BAY 6 with his new mech 7278. "It was all a dream", 7278: "Jack. Our job is real. Let's get to work." Then Jack is shocked: everyone on the ship saw the ring too. TO BE CONTINUED.
- Steered: "xenomorphs" (Alien films) -> THE STALKERS; Stranger Things petal face -> plain opening mouth; "Shin" + freeze-with-trains + tail/back lasers (Shin Godzilla) -> NASTZILLA + freeze ray, mouth fire only; "uphold the mission" (Titanfall BT line) -> Claude-written custom line (Patrick: "Cusom").

## Nymus and the SS Manila (Dec 17)
- Jack explores the ring's ocean in the sub. A purple BREACH (glowing crack) on the sea floor; Geiger clicks.
- NYMUS (Patrick's name): a long, strong purple leviathan with glowing radiation spots. Its roar stops everything from moving. It eats the sub; Jack squeezes out just in time.
- A ship comes down from space, through the ring; the ring's lasers fire at it. It's the SS MANILA (KBS), with Cooper on board. Its guns fire at everything: shoot the 4 red guns so Cooper can launch his escape pod.
- An EVIL SHIP (Venture Star look) comes through and shoots the SS Manila. Shoot it; the ring's green lasers help. Then Cooper's escape pod lands by Jack.
- A STAR LASER from space destroys the SS Manila; Cooper is the only survivor. "Someone has the shooting star ops" (who fired it = next mystery). TO BE CONTINUED.

## Shooting Star Ops (Dec 17)
- The ring is too deadly; pod 0.3 lifts off. In orbit: a SHOOTING STAR OP (giant dark five-pointed metal star, gold core cannon). It fired the star laser.
- Distraction idea (0.0000001% chance). More Shooting Star Ops appear out of nowhere, blast the ring's control center; the ring spins too fast and flings everything off. "That is sick."
- They head for NEW EARTH (the Big Rip town at 220,-260) and drop 3 capsules of STALKERS THAT CAN SEE (red eyes; sneaking does not help).
- Get the ENERGY CANNON from Mech Bay 6. Our own Shooting Star Op (white) fires the cannon burst: shield down, then a star laser destroys one enemy op. "What a waste of time."
- Ending: a new star appears, called DEB DEB (Patrick). TO BE CONTINUED.

## THE INFINITE + ARMOR 118 (Patrick, Dec 17)
- After Shooting Star Ops, THE INFINITE (long gray-white warship, name on the side) arrives over New Earth.
- Inside, a glowing chamber makes Jack BIGGER (x1.2) and his BONES STRONGER (journal page: Strong Bones).
- Improved titanium ARMOR 118: green, orange visor, 118 on the front. Blocks 80% of damage.
- First mission: NYMUS (the giant snake) comes back in Earth's sea. Its roar freezes Jack. Shoot its head.
- Nymus grabs Jack and crushes the suit: the new suit is DESTROYED. Jack is OK. TO BE CONTINUED.

## THE SANDWORM (Patrick picked idea 20, Dec 17; details Claude's, "Everything custom")
- Starts after 6 seconds in the desert (or from the creative menu).
- Giant worm under the sand, stone plates on its back, round mouth that opens in three parts with rings of teeth.
- No eyes: it FEELS footsteps (footsteps meter). Sneak or walk slowly to stay quiet.
- To fight: make noise, run to one of the 5 BIG ROCKS; it crashes into the rock and is stunned for 7 s. Shoot its mouth (24 hits).
- If it bursts up right under Jack it SWALLOWS him (dark inside), Jack blasts out, it spits him back out (Claude picked, Patrick said "Random"). Worm loses 3 HP.
- Win: it dives deep and leaves; +40 samples; journal page "Feeling Footsteps".
- Saved for later: Patrick's MACHINE STALKER (part robot, part Stalker, shoots lava, heals Stalkers; Jack pilots 7278). Spikes pin Jack instead of going through him.

## FIRST CHRISTMAS OF THE UNIVERSE (Patrick, Dec 18)
- Only in December. Festival next to New Earth: tree with lights and star, sign, presents, fireworks at night.
- FREE FOOD table: sit down (E), Jack eats, stamina, health and jump pack go full.
- FREE ORE place: wait in line (E, 3 s), miners give 25 ore (again after 90 s).
- Santa's sleigh comes once (20 s at the festival) and drops a present: Jack's OWN PLANET SHIP, parked at the festival; E flies to space.
- Northern lights at night (brighter in the Frozen Land); journal page "Northern Lights".
- Daily gift Dec 1 to 24 (Patrick): ore, samples, full stamina; Dec 18 = MEGA MECH; Dec 24 = 1,000,000 ore.
- FREE KONNIES: Patrick's own coiled astronaut snakes from his Konnie Space Program; one joins and follows Jack.
- Dec 1 to 25: the whole map is snowy, snow falls, and Christmas lights circle New Earth (Patrick).
- Fishing boat gift: needs a fishing game first (backlog).

## THE WINTER OBBY (Patrick, Dec 18; obstacles Claude's, "custom")
- Frozen Land, blue WINTER OBBY sign: E to start. Floating course, no jump pack, falling = back to last checkpoint.
- Obstacles: ice stepping stones, moving ice platforms, spinning candy-cane sweeper, snowball bridge, cracking ice blocks, present staircase, gold FINISH.
- Prize (Patrick): your own FRIGATE warship. Flies in space, made to conquer enemy planets, one shot destroys a tripod, "but don't use it now, it's Winterfest".
- Ending: Jack gives presents to his friends (Cooper a helmet, 7278 a winter paint job, his Konnie a tiny rocket); frigate flies to space by the station.
- Next (Patrick): command the fleet from the frigate.

## WINTERFEST PART 1: SKI RACES (Patrick, Dec 18)
- The biggest mountain in the world, beyond the Frozen Land, top above the clouds. Red SKI LIFT sign at the bottom: E rides to the top.
- Ski race: steer left/right, sprint = tuck (faster), back = brake. 14 gates (missed gate = +2 s). Timer and best time saved. +30 samples.
- 5 SNOWMAN TITANS along the run swat you and throw giant snowballs.
- TV at the festival plays commercials (Planet Ship 2.0, Konnie toys, hot cocoa, ski races, winter obby, news).
- Santa comes every day until Dec 24 and drops presents on New Earth: phones, game consoles and tablets for all the survivors (made-up devices, no real brands).
- Still to build from the Winterfest list: sledding, snowball fight, ice skating, snowman titan helper, ice fishing, snowmobile race, hot cocoa stand, present hunt, ice sculptures, snow fort battle.
