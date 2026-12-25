import { clamp } from './art.ts';
import { btn, cardEl, closeModal, log, modalEl, openModal } from './dom.ts';
import { refresh } from './hud.ts';
import { SCENES } from './map.ts';
import { SES, iceDay, iced, saveX, vDusk, wxNow } from './run.ts';
import { G, R, shuffle } from './state.ts';
import { onView } from './view.ts';

export const N = {
  start: { warmth: 80, food: 80, body: 90, will: 70, wood: 1 },
  // the clock: a day runs from dawn to bed; dusk comes earlier every day; outside work stops at dark
  dawn: 7,
  dusk0: 18,
  duskDrop: 0.12,
  bed: 22,
  foodHour: 1.05,
  coldDiv: 4,
  fireWarmHour: 3.5,
  fireHours: 5,
  fireMax: 12,
  starveBody: 3,
  coldBody: 2,
  walk: { shore: 0.25, woods: 0.4 },
  limp: 1.5,
  hours: {
    wood: 1,
    fire: 0.5,
    cook: 1,
    whittle: 1,
    tea: 0.5,
    rest: 2,
    shelter: [3, 4, 5],
    fish: 1.5,
    sit: 1,
    forage: 1.5,
    setLine: 0.5,
    pullLines: 0.5,
    fell: 2.5,
    pitch: 0.5,
    deadwood: 1.5,
    setSnares: 1,
    checkSnares: 0.5,
    confess: 0.5,
    drift: 1.5,
    ridge: 1.5,
  },
  tempStart: 6,
  tempDrop: 1.55,
  tempFloor: -21,
  coldBase: 5,
  coldPerDeg: 0.58,
  shoreWind: 2,
  shelterDay: 2,
  fireWarm: 3,
  foodTurn: 4,
  nightBase: 10,
  nightPerDeg: 1.35,
  nightFood: 7,
  nightWill: 6,
  nightWillPerDay: 1 / 3,
  shelterNight: 8,
  blanketNight: 8,
  fireNight: 12,
  fireWill: 4,
  fireWood: 2,
  fireWoodCold: 3,
  fireGain: 15,
  woodGain: 2,
  woodsWood: 4,
  sawBonus: 2,
  woodFood: 1.5,
  woodsFood: 2.5,
  shelterCost: [3, 4, 6],
  cookFish: 30,
  cookHare: 40,
  cookWill: 4,
  hipsStart: 7,
  forageFood: 9,
  scrapFood: 4,
  fishOdds: 0.26,
  fishDrop: 0.01,
  iceFishOdds: 0.18,
  netBonus: 0.2,
  iceDay: 11,
  stormCold: 5,
  snareOdds: 0.26,
  wireBonus: 0.14,
  snareBreak: 0.1,
  thief: 0.35,
  letterWill: 20,
  pemmican: 25,
  deadfall: 10,
  fellWood: 6,
  fellFood: 1,
  lineOdds: 0.5,
  lineBreak: 0.12,
  stormLine: 0.3,
  restBody: 4,
  restWill: 2,
  teaWarm: 6,
  teaWill: 4,
  sitWill: 6,
  confessWill: 5,
  pitchMax: 3,
  earlyWarmth: 6,
  whittleWill: 4,
  firstAid: 25,
  socks: 1,
  harmonica: 4,
  spices: 5,
  snowshoes: 2,
  photo: 2,
  rivalOdds: (d) => (d < 5 ? 0.14 : 0.2 + 0.025 * d),
  forceDay: 15,
  doubleDay: 18,
};
export const seasonMods = (n) => ({
  temp: n >= 6 ? -5 : n >= 2 ? -3 : 0,
  fish: n >= 3 ? -0.08 : 0,
  hips: n >= 6 ? 3 : n >= 3 ? 4 : N.hipsStart,
  snare: n >= 4 ? -0.06 : 0,
  thief: n >= 4 ? 0.15 : 0,
  will: n >= 6 ? 3 : n >= 5 ? 2 : 0,
  force: n >= 6 ? 18 : n >= 5 ? 17 : N.forceDay,
  dbl: n >= 6 ? 21 : n >= 5 ? 20 : N.doubleDay,
  ice: n >= 6 ? -1 : 0,
});
export const WINTERS = [
  { id: 'plain', t: 'An ordinary winter', d: 'Cold, then colder.' },
  { id: 'early', t: 'An early freeze', d: 'The lake freezes on day 8 instead of day 11.', ice: 8 },
  { id: 'mild', t: 'A slow start', d: 'The first week is mild. From day 12 it is colder than usual.', temp: (d) => (d <= 7 ? 4 : d >= 12 ? -3 : 0) },
  { id: 'snowy', t: 'A snowy winter', d: 'More snow days. Hare tracks are easy to read, so snares catch more.', snow: 0.15, snare: 0.06 },
  { id: 'windy', t: 'A windy winter', d: 'More wind off the lake. Fish bite more in the chop.', wind: 0.15, fish: 0.05 },
  { id: 'berries', t: 'A good berry year', d: 'Twice as many rose hips on the shore.', hips: 2 },
];
export const has = (id) => G.S.items.includes(id);
export const CARDS = {
  cache: {
    title: 'Scratching in the dark',
    text: () =>
      G.S.hung
        ? 'Something sniffs around the woodpile. Your food hangs high in a tree. It can sniff all it wants.'
        : G.S.fish + G.S.hares > 0
          ? 'Something small and quick is at your food. You can hear it chewing.'
          : `Something sniffs along the ${G.S.shelter >= 3 ? 'hut wall' : 'tarp'}, then the woodpile. Small, quick, curious.`,
    choices: [
      {
        t: 'Shout and shine the light',
        d: 'It will probably run. Your heart will race.',
        run() {
          if (R() < 0.75) {
            G.S.will -= 2;
            return 'It bolts. A marten, tail like a bottle brush. You laugh, shaking.';
          }
          if (loseFood()) return 'It runs, and takes some of your food with it.';
          G.S.will -= 4;
          return 'It hisses at you from the dark before it goes.';
        },
      },
      {
        t: 'Stay in the sleeping bag',
        d: 'Stay warm. Lose whatever it finds.',
        run() {
          if (loseFood()) {
            G.S.will -= 4;
            return 'In the morning some food is gone. Tiny tracks everywhere.';
          }
          G.S.warmth += 4;
          return 'You stay warm. By morning it has moved on.';
        },
      },
      {
        t: 'Get up and hang the food high',
        d: 'Cold work, but nothing gets your food after this.',
        run() {
          G.S.warmth -= 8;
          G.S.hung = true;
          G.S.will += 3;
          return 'Numb fingers, a rope over a branch. Done.';
        },
      },
    ],
  },
  phone: {
    title: 'The green light',
    text: () =>
      G.S.day < 5
        ? 'The sat phone blinks in its pouch. One press and a boat comes. A warm truck, hot coffee, Mara by tomorrow night.'
        : `Day ${G.S.day}. The sat phone blinks. Everyone would understand. Nobody would blame you.`,
    choices: [
      {
        t: 'Hold it, then put it away',
        d: 'You choose to stay.',
        run() {
          G.S.will += 8;
          return 'You zip the pouch shut. That felt like something.';
        },
      },
      {
        t: 'Talk to the camera about Mara',
        d: 'Saying it out loud might help. Or not.',
        run() {
          if (R() < 0.7) {
            G.S.will += 14;
            return 'You talk for ten minutes. You feel lighter after.';
          }
          return 'Your voice cracks halfway. You switch the camera off, but you said it.';
        },
      },
      { t: 'Press the button', d: 'Ends the run. You go home.', danger: true, tap: true },
    ],
  },
  snow: {
    title: 'First snow',
    text: () => `Snow starts after dark. It hisses in the fire and settles on the ${G.S.shelter >= 3 ? 'roof' : 'tarp'}.`,
    choices: [
      {
        t: 'Feed the fire all night',
        d: () => (G.S.wood >= 2 ? 'Uses 2 wood. Warm, but you barely sleep.' : 'Needs 2 wood.'),
        can: () => G.S.wood >= 2,
        run() {
          G.S.wood -= 2;
          G.S.warmth += 15;
          G.S.will -= 3;
          G.S.body -= 2;
          return 'You doze in bits. The fire never goes out.';
        },
      },
      {
        t: 'Bank the coals and sleep',
        d: 'Colder, but you rest.',
        run() {
          G.S.warmth -= 10;
          G.S.body += 6;
          return 'You wake stiff with frost on the bag, but rested.';
        },
      },
      {
        t: 'Dig in under the boughs',
        d: () => (G.S.shelter > 0 ? 'Your boughs keep you off the frozen ground.' : 'Without a bough bed this will be cold.'),
        run() {
          if (G.S.shelter > 0) {
            G.S.warmth += 5;
            G.S.will += 3;
            return 'Snug in the boughs. The snow is almost pretty.';
          }
          G.S.warmth -= 6;
          G.S.will -= 3;
          return 'Wet knees, cold hands, a long night.';
        },
      },
    ],
  },
  wolves: {
    title: 'Wolves',
    text: () => 'Wolves howl across the lake. Close or far, you cannot tell.',
    choices: [
      {
        t: 'Build the fire up',
        d: () => (G.S.wood >= 1 ? 'Uses 1 wood. Warmth +6.' : 'Needs 1 wood.'),
        can: () => G.S.wood >= 1,
        run() {
          G.S.wood--;
          G.S.warmth += 6;
          G.S.will += 2;
          return 'Sparks go up. The howling moves off.';
        },
      },
      {
        t: 'Just listen',
        d: 'It could be beautiful. It could be awful.',
        run() {
          if (R() < 0.6) {
            G.S.will += 7;
            return 'It goes on for minutes. You have never heard anything like it.';
          }
          G.S.will -= 6;
          return 'Every crack of a branch is a wolf after that.';
        },
      },
      {
        t: 'Hood up and sleep',
        d: 'Body +3.',
        run() {
          G.S.body += 3;
          return 'You sleep through the rest of it.';
        },
      },
    ],
  },
  moose: {
    title: 'At first light',
    text: () => 'Before dawn you hear splashing. A cow moose wades the shallows, steam coming off her back.',
    when: () => !iced(),
    choices: [
      {
        t: 'Get up and watch',
        d: 'Warmth −4.',
        run() {
          G.S.warmth -= 4;
          G.S.will += 9;
          return 'She looks right at you, then walks on. You will remember that.';
        },
      },
      {
        t: 'Stay in the bag',
        d: 'Body +3.',
        run() {
          G.S.body += 3;
          return 'You listen until the splashing fades.';
        },
      },
    ],
  },
  aurora: {
    title: 'The sky is moving',
    text: () => 'Green curtains hang over the lake, folding and unfolding.',
    choices: [
      {
        t: 'Get up and watch',
        d: 'Warmth −8.',
        run() {
          G.S.warmth -= 8;
          G.S.will += 12;
          return 'You stand there until your toes go numb. Worth it.';
        },
      },
      {
        t: 'Stay warm',
        d: 'Warmth +2.',
        run() {
          G.S.warmth += 2;
          return G.S.shelter >= 3 ? 'You see a sliver of it through the door.' : 'You see a sliver of it past the tarp.';
        },
      },
    ],
  },
  boots: {
    title: 'Frozen boots',
    text: () => 'Your boots froze stiff where you left them.',
    when: () => G.S.day > 4,
    choices: [
      {
        t: 'Thaw them inside your bag',
        d: 'Warmth −6.',
        run() {
          G.S.warmth -= 6;
          return 'Wet, cold lumps against your belly all night. They thaw.';
        },
      },
      {
        t: 'Thaw them at the fire',
        d: () => (G.S.wood >= 1 ? 'Uses 1 wood.' : 'Needs 1 wood.'),
        can: () => G.S.wood >= 1,
        run() {
          G.S.wood--;
          return 'They steam and stink. Warm by morning.';
        },
      },
      {
        t: 'Wear them frozen',
        d: 'Body −8.',
        run() {
          G.S.body -= 8;
          return 'Your feet ache all morning.';
        },
      },
    ],
  },
  kerry: {
    title: 'A visit from Kerry',
    text: () =>
      'The producer comes by boat at dusk with a crate. "Hot food, chocolate, dry socks. Take it, and tomorrow the crew films you all morning."',
    choices: [
      {
        t: 'Take the crate',
        d: 'Food +35, Will −4. You lose tomorrow morning.',
        run() {
          G.S.food += 35;
          G.S.will -= 4;
          G.S.flags.lostMorning = true;
          return 'You eat until you feel sick. It feels like cheating, a bit.';
        },
      },
      {
        t: 'Say no on camera',
        d: 'Will +6.',
        run() {
          G.S.will += 6;
          return '"No thanks." Kerry grins. "Good TV."';
        },
      },
    ],
  },
  dream: {
    title: 'The workshop',
    text: () => "You dream of your dad's workshop. Sawdust, the radio, Tomas's hands on a plane.",
    choices: [
      {
        t: 'Tell the camera about him',
        d: 'Will +8.',
        run() {
          G.S.will += 8;
          return 'You talk about him for a long time.';
        },
      },
      {
        t: 'Push it away',
        d: 'Body +3.',
        run() {
          G.S.body += 3;
          return 'You roll over and sleep.';
        },
      },
    ],
  },
  dream2: {
    title: 'Kitchen light',
    text: () => "You dream of Ilse's kitchen. The smell of cardamom bread. Mara laughing at something.",
    when: () => G.S.day > 5,
    choices: [
      {
        t: 'Hold on to it',
        d: 'Will +6.',
        run() {
          G.S.will += 6;
          return 'You wake up smiling. It lasts a while.';
        },
      },
      {
        t: 'Get up and walk it off',
        d: 'Warmth −4, Body +2.',
        run() {
          G.S.warmth -= 4;
          G.S.body += 2;
          return 'Cold air clears your head.';
        },
      },
    ],
  },
  flare: {
    title: 'A red flare',
    text: () => 'Far down the lake, a red flare climbs and hangs. Someone is going home.',
    when: () => G.S.rivals.length > 1,
    choices: [
      {
        t: 'Raise your mug to them',
        d: 'Will +5.',
        run() {
          G.S.will += 5;
          return 'Good luck, whoever you are.';
        },
      },
      {
        t: 'Think: that could be me',
        d: 'Will −3, but the fear keeps you sharp. Body +3.',
        run() {
          G.S.will -= 3;
          G.S.body += 3;
          return 'You check every knot before you sleep.';
        },
      },
    ],
  },
  mouse: {
    title: 'In your pack',
    text: () => 'A mouse has found its way into your pack.',
    choices: [
      {
        t: 'Catch it',
        d: 'Warmth −4. Food +5, if you are quick.',
        run() {
          G.S.warmth -= 4;
          if (R() < 0.6) {
            G.S.food += 5;
            G.S.will += 2;
            return 'Quick hands. A tiny meal.';
          }
          return 'It is gone into the snow.';
        },
      },
      {
        t: 'Let it be',
        d: 'It might eat something.',
        run() {
          if (R() < 0.5 && loseFood()) return 'It ate into your food.';
          return 'It finds nothing and leaves.';
        },
      },
    ],
  },
  snareNight: {
    title: 'Up the trail',
    text: () => 'Something thrashes in the dark, up where your snares are.',
    when: () => G.S.snares > 0,
    choices: [
      {
        t: 'Go now with the headlamp',
        d: 'Warmth −8. You might hurt yourself in the dark.',
        run() {
          G.S.warmth -= 8;
          if (R() < 0.15) {
            G.S.ankle = 2;
            G.S.body -= 12;
            return 'A root in the dark. Your ankle rolls. Walking anywhere will be slow for two days.';
          }
          if (R() < 0.6) {
            G.S.hares++;
            G.S.caughtHares++;
            G.S.will += 4;
            return 'A hare, fresh in the wire. You carry it back.';
          }
          return 'Just an empty snare, pulled loose.';
        },
      },
      {
        t: 'Wait for morning',
        d: 'Whatever it is might get away.',
        run() {
          if (R() < 0.5) {
            G.S.caught = Math.min(3, G.S.caught + 1);
            return 'At dawn you can see something white in the snare.';
          }
          return 'By morning it has pulled free.';
        },
      },
    ],
  },
  ice: {
    title: 'The lake booms',
    text: () => 'All night the ice groans and booms as it grows. Like thunder underneath you.',
    when: () => G.S.day >= iceDay() - 1,
    choices: [
      {
        t: 'Listen to it',
        d: 'Will +5.',
        run() {
          G.S.will += 5;
          return 'Eerie, and beautiful.';
        },
      },
      {
        t: 'Pull the hood tight',
        d: 'Body +3.',
        run() {
          G.S.body += 3;
          return 'You sleep, mostly.';
        },
      },
    ],
  },
  owl: {
    title: 'The owl',
    text: () => `A great grey owl lands on ${G.S.shelter >= 3 ? 'the chimney' : 'the ridge pole of your tarp'} and stares at the fire.`,
    choices: [
      {
        t: 'Talk to it',
        d: 'Will +6.',
        run() {
          G.S.will += 6;
          return 'It listens to your whole day. Then it is gone without a sound.';
        },
      },
      {
        t: 'Shoo it off',
        d: 'Nothing happens.',
        run() {
          return 'It goes. You feel a bit lonelier.';
        },
      },
    ],
  },
};
Object.assign(CARDS, {
  radio: {
    title: 'The crew radio',
    text: () => 'The little radio for weather calls picks up a hockey game, far away and crackly.',
    choices: [
      {
        t: 'Listen to the whole game',
        d: 'Warmth −3, Will +7.',
        run() {
          G.S.warmth -= 3;
          G.S.will += 7;
          return 'Overtime. You cheer out loud, alone in the dark.';
        },
      },
      {
        t: 'Save the battery',
        d: 'Body +2.',
        run() {
          G.S.body += 2;
          return 'You switch it off and sleep.';
        },
      },
    ],
  },
  fever: {
    title: 'Chills',
    text: () => 'You wake up sweating and shaking at the same time.',
    when: () => G.S.day > 6,
    choices: [
      {
        t: 'Sit up by the fire with hot water',
        d: () => (G.S.wood >= 1 ? 'Uses 1 wood. Body +4.' : 'Needs 1 wood.'),
        can: () => G.S.wood >= 1,
        run() {
          G.S.wood--;
          G.S.body += 4;
          return 'Mug after mug. By dawn it breaks.';
        },
      },
      {
        t: 'Sleep it off',
        d: 'It might pass. It might not.',
        run() {
          if (R() < 0.5) {
            G.S.body -= 2;
            return 'It passes in the night.';
          }
          G.S.body -= 10;
          return 'A bad night. You feel hollow in the morning.';
        },
      },
    ],
  },
  stars: {
    title: 'No moon',
    text: () => 'No moon, no cloud. More stars than dark.',
    when: () => wxNow() === 'clear',
    choices: [
      {
        t: 'Lie on your back and look',
        d: 'Warmth −6, Will +8.',
        run() {
          G.S.warmth -= 6;
          G.S.will += 8;
          return 'A satellite crosses. Then another. You lose count.';
        },
      },
      {
        t: 'Stay in the bag',
        d: 'Warmth +2.',
        run() {
          G.S.warmth += 2;
          return G.S.shelter >= 3 ? 'You fall asleep watching the fire through the door.' : 'You fall asleep looking out the gap in the tarp.';
        },
      },
    ],
  },
  wolverine: {
    title: 'Something heavy',
    text: () => 'Something heavy is pulling at the woodpile. It grunts.',
    when: () => G.S.day > 7 && G.S.wood >= 2,
    choices: [
      {
        t: 'Bang the pot and yell',
        d: 'It will probably go. Will −2.',
        run() {
          G.S.will -= 2;
          if (R() < 0.75) return 'A wolverine, low and wide. It goes, slowly, like it is doing you a favour.';
          G.S.wood -= 2;
          return 'It takes its time. Two logs gone.';
        },
      },
      {
        t: 'Let it be',
        d: 'You will lose some wood.',
        run() {
          G.S.wood = Math.max(0, G.S.wood - 2);
          return 'In the morning, two logs are dragged off into the trees.';
        },
      },
    ],
  },
  fire2: {
    title: 'Another fire',
    text: () => 'Far across the water, a tiny orange point. Another contestant, still in it.',
    when: () => G.S.rivals.length > 1 && !iced(),
    choices: [
      {
        t: 'Flash your headlamp at it',
        d: 'Will +5.',
        run() {
          G.S.will += 5;
          return 'After a long minute, a light flashes back.';
        },
      },
      {
        t: 'Turn your back to it',
        d: 'Body +3.',
        run() {
          G.S.body += 3;
          return 'Not your problem. You sleep.';
        },
      },
    ],
  },
  thaw: {
    title: 'A warm wind',
    text: () => 'A warm wind in the night. Everything drips and the snow goes grey.',
    when: () => G.S.day > 8,
    choices: [
      {
        t: 'Dry your gear by the fire',
        d: () => (G.S.wood >= 1 ? 'Uses 1 wood. Warmth +6.' : 'Needs 1 wood.'),
        can: () => G.S.wood >= 1,
        run() {
          G.S.wood--;
          G.S.warmth += 6;
          return 'Steam off your socks, your gloves, your hat.';
        },
      },
      {
        t: 'Sleep in it',
        d: 'Warmth −5.',
        run() {
          G.S.warmth -= 5;
          return 'Damp all night. It freezes hard again by morning.';
        },
      },
    ],
  },
});
// rare nights: each run deals each of these into the deck about one time in three
Object.assign(CARDS, {
  lynx: {
    title: 'At the edge of the light',
    text: () => 'A lynx sits just past the firelight, ears tufted, watching you. It does not move.',
    choices: [
      {
        t: 'Sit still and watch it back',
        d: 'Warmth −3, Will +10.',
        run() {
          G.S.warmth -= 3;
          G.S.will += 10;
          return 'For a long time neither of you moves. Then it is simply gone.';
        },
      },
      {
        t: 'Throw a stick toward it',
        d: 'Nothing happens.',
        run() {
          return 'It turns and melts into the spruce.';
        },
      },
    ],
  },
  plane: {
    title: 'Thirty thousand feet',
    text: () => 'A plane crosses high overhead, blinking red and white. Somewhere up there people are eating peanuts.',
    choices: [
      {
        t: 'Flash your headlamp at it',
        d: 'Will +4.',
        run() {
          G.S.will += 4;
          return 'Nobody sees it. You feel better anyway.';
        },
      },
      {
        t: 'Roll over and sleep',
        d: 'Body +2.',
        run() {
          G.S.body += 2;
          return 'The engine noise fades after a long time.';
        },
      },
    ],
  },
  chocolate: {
    title: 'Under the woodpile',
    text: () => 'Digging out frozen logs, you find a bar of chocolate in foil. A crew member must have dropped it.',
    when: () => G.S.day > 8,
    choices: [
      {
        t: 'Eat it, slowly',
        d: 'Food +12, Will +4.',
        run() {
          G.S.food += 12;
          G.S.will += 4;
          return 'Square by square, letting each one melt. Incredible.';
        },
      },
      {
        t: 'Hand it to the crew tomorrow',
        d: 'Will +6.',
        run() {
          G.S.will += 6;
          return 'Kerry laughs and says it is the most honest thing on the show.';
        },
      },
    ],
  },
  silence: {
    title: 'The quiet',
    text: () => 'No wind. No ice cracking. No birds. The quietest night of your life.',
    when: () => G.S.day > 12,
    choices: [
      {
        t: 'Sit in it',
        d: 'Will +6.',
        run() {
          G.S.will += 6;
          return 'You can hear your own heartbeat. It is steady.';
        },
      },
      {
        t: 'Hum something',
        d: 'Will +3, Body +2.',
        run() {
          G.S.will += 3;
          G.S.body += 2;
          return 'An old song your mother used to sing. You only know half the words.';
        },
      },
    ],
  },
});
export const EVENTS = {
  pike: {
    site: 'shore',
    title: 'In the shallows',
    text: 'A pike, frozen at the edge of the ice, perfectly kept.',
    when: () => iced(),
    choices: [
      {
        t: 'Chip it free',
        d: 'Warmth −5. One fish.',
        run() {
          G.S.warmth -= 5;
          G.S.fish++;
          return 'Ten minutes with the axe. A whole pike.';
        },
      },
      {
        t: 'Leave it',
        d: 'Nothing happens.',
        run() {
          return 'You leave it for the ravens.';
        },
      },
    ],
  },
  jug: {
    site: 'shore',
    title: 'Washed up',
    text: 'Boards and a length of rope, tangled in the reeds after the last blow.',
    choices: [
      {
        t: 'Haul it all up',
        d: '+2 wood. Food −3.',
        run() {
          G.S.wood += 2;
          G.S.food -= 3;
          return 'Dry boards, good for the fire.';
        },
      },
      {
        t: 'Leave it',
        d: 'Nothing happens.',
        run() {
          return 'You leave it in the reeds.';
        },
      },
    ],
  },
  tracks: {
    site: 'shore',
    title: 'Tracks',
    text: 'Wolf tracks along the beach, fresh, as wide as your hand.',
    choices: [
      {
        t: 'Follow them a little way',
        d: 'Could be something. Could be a scare.',
        run() {
          if (R() < 0.6) {
            G.S.will += 6;
            return 'A scatter of hair and bones. They ate well. Somehow that helps.';
          }
          G.S.will -= 4;
          return 'The tracks go into thick spruce. You back out fast.';
        },
      },
      {
        t: 'Go back to what you were doing',
        d: 'Nothing happens.',
        run() {
          return 'You keep one eye on the treeline.';
        },
      },
    ],
  },
  grouse: {
    site: 'woods',
    title: 'A spruce grouse',
    text: 'A spruce grouse sits on a low branch, much too calm for its own good.',
    choices: [
      {
        t: 'Throw a stick',
        d: 'About 5 in 10. A small meal if it works.',
        run() {
          if (R() < 0.5) {
            G.S.hares++;
            return 'Got it. About the size of a hare, and it cooks like one.';
          }
          G.S.will -= 2;
          return 'It flutters to a higher branch and looks at you.';
        },
      },
      {
        t: 'Watch it',
        d: 'Will +3.',
        run() {
          G.S.will += 3;
          return 'It eats spruce needles, one at a time.';
        },
      },
    ],
  },
  cabin: {
    site: 'woods',
    title: 'An old cabin',
    text: "The roof of an old trapper's cabin, fallen in under the snow.",
    choices: [
      {
        t: 'Dig around inside',
        d: 'Warmth −4. Maybe something.',
        run() {
          G.S.warmth -= 4;
          if (R() < 0.6) {
            G.S.food += 15;
            return 'A tin of beans, years old, still sealed. Food +15.';
          }
          return 'Rusty traps and mouse nests. Nothing to eat.';
        },
      },
      {
        t: 'Leave it',
        d: 'Nothing happens.',
        run() {
          return 'Somebody lived out here once.';
        },
      },
    ],
  },
  birch: {
    site: 'woods',
    title: 'Birch',
    text: 'A stand of birch, bark peeling off in sheets. The best tinder there is.',
    choices: [
      {
        t: 'Strip some bark and wood',
        d: '+2 wood. Food −2.',
        run() {
          G.S.wood += 2;
          G.S.food -= 2;
          return 'Papery bark and dry branches, stuffed in every pocket.';
        },
      },
      {
        t: 'Leave it',
        d: 'Nothing happens.',
        run() {
          return 'You leave the birches alone.';
        },
      },
    ],
  },
  raven: {
    site: 'camp',
    title: 'A raven',
    text: 'A raven lands on the woodpile and talks at you in clicks and croaks.',
    choices: [
      {
        t: 'Talk back',
        d: 'Will +4.',
        run() {
          G.S.will += 4;
          return 'You have a whole conversation. It wins.';
        },
      },
      {
        t: 'Shoo it',
        d: 'Nothing happens.',
        run() {
          return 'It flaps off, complaining.';
        },
      },
    ],
  },
  drone: {
    site: 'camp',
    title: 'The drone',
    text: "The crew's camera drone hums low over camp and hangs there.",
    choices: [
      {
        t: 'Wave and show them the camp',
        d: 'Will +3.',
        run() {
          G.S.will += 3;
          return 'Somewhere, an editor is choosing this shot.';
        },
      },
      {
        t: 'Ignore it',
        d: 'Nothing happens.',
        run() {
          return 'It drifts off down the shore.';
        },
      },
    ],
  },
};
export function loseFood() {
  if (G.S.hung) return false;
  if (G.S.hares > 0) {
    G.S.hares--;
    return true;
  }
  if (G.S.fish > 0) {
    G.S.fish--;
    return true;
  }
  return false;
}
export function pickCard() {
  if ((G.S.will < 28 && !G.S.flags.phoneDay) || (G.S.will < 28 && G.S.day - G.S.flags.phoneDay >= 3)) {
    G.S.flags.phoneDay = G.S.day;
    return 'phone';
  }
  if (!G.S.flags.snow && G.S.temps[G.S.day - 1] <= 0) {
    G.S.flags.snow = true;
    return 'snow';
  }
  if (G.S.day === 2 && !G.S.flags.phoneDay) {
    G.S.flags.phoneDay = G.S.day;
    return 'phone';
  }
  for (let tries = 0; tries < 2; tries++) {
    for (let i = 0; i < G.S.deck.length; i++) {
      const id = G.S.deck[i];
      const c = CARDS[id];
      if (!c.when || c.when()) {
        G.S.deck.splice(i, 1);
        G.S.used.push(id);
        return id;
      }
    }
    G.S.deck = shuffle(G.S.used.filter((id) => !['snow'].includes(id)));
    G.S.used = [];
  }
  return 'owl';
}
export const owWords = (t) =>
  String(t)
    .replace(/\bWill\b/g, 'Morale')
    .replace(/\bBody\b/g, 'Health');
export const meatNow = () => (G.V.meatQ || []).reduce((a, e) => a + (e.n || 0), 0);
export function owStats() {
  G.S.warmth = G.V.warmth;
  G.S.food = G.V.hunger;
  G.S.body = G.V.health;
  G.S.will = G.V.morale;
  G.S.wood = G.V.stock.firewood | 0;
  const m = meatNow();
  G.S.fish = m >= 2 ? 1 : 0;
  G.S.hares = m >= 5 ? 1 : 0;
  G.S.hung = (G.V.cacheTier | 0) > 0;
  G.S.ankle = 0;
  G.S.caught = 0;
  G.S.snares = Math.min(3, (G.V.snareList || []).length);
  G.S.caughtHares = G.V.tot.snared | 0;
}
export function owApply(fn) {
  owStats();
  const b = { w: G.S.warmth, f: G.S.food, h: G.S.body, m: G.S.will, wd: G.S.wood, fi: G.S.fish, ha: G.S.hares };
  const text = fn();
  const c = (k, d) => {
    if (d) G.V[k] = clamp(Math.round((G.V[k] + d) * 10) / 10, 0, 100);
  };
  c('warmth', G.S.warmth - b.w);
  c('hunger', G.S.food - b.f);
  c('health', G.S.body - b.h);
  c('morale', G.S.will - b.m);
  G.V.stock.firewood = Math.max(0, (G.V.stock.firewood | 0) + Math.round(G.S.wood - b.wd));
  const meat = (G.S.fish - b.fi) * 2 + (G.S.hares - b.ha) * 3;
  if (meat > 0) {
    G.V.meatQ.push({ n: meat, abs: G.V.day * 24 + G.V.hour });
    G.V.tot.food += meat;
  } else if (meat < 0) {
    let n = -meat;
    while (n > 0 && G.V.meatQ.length) {
      const e = G.V.meatQ[0],
        t = Math.min(e.n, n);
      e.n -= t;
      n -= t;
      if (e.n <= 0) G.V.meatQ.shift();
    }
  }
  SES.click('hideModal()');
  return owWords(text);
}
export function owCardHtml(k, title, text) {
  cardEl.classList.remove('wide');
  cardEl.dataset.v = '';
  cardEl.innerHTML = `<p class="k">${k}</p><h2>${title}</h2><p>${owWords(text)}</p>`;
}
export function showOWCard() {
  owStats();
  const id = pickCard(),
    card = CARDS[id];
  G.OWX.deck = G.S.deck;
  G.OWX.used = G.S.used;
  if (!card) return false;
  G.OWCARD = true;
  saveX();
  owCardHtml(`Night ${G.V.day - 1}`, card.title, card.text());
  card.choices.forEach((ch) => {
    const d = typeof ch.d === 'function' ? ch.d() : ch.d;
    const b = btn(
      `<b>${ch.t}</b><small>${owWords(d)}</small>`,
      () => {
        if (ch.tap) {
          G.OWCARD = false;
          closeModal();
          SES.click('confirmTapOut()');
          return;
        }
        const tx = owApply(() => ch.run());
        cardEl.innerHTML = `<p class="k">Night ${G.V.day - 1}</p><p>${tx}</p>`;
        const g = btn(
          'Start the day',
          () => {
            G.OWCARD = false;
            closeModal();
            onView();
          },
          'go',
        );
        cardEl.appendChild(g);
        openModal();
        g.focus();
      },
      'choice' + (ch.danger ? ' danger' : ''),
    );
    if (ch.can && !ch.can()) b.disabled = true;
    cardEl.appendChild(b);
  });
  openModal();
  return true;
}
export function maybeEvent() {
  if (!G.V || G.V.over || G.VW.modal || G.OWCARD || !modalEl.hidden || G.OWX.evDay === G.V.day || G.V.hour >= vDusk() - 1 || R() >= 0.3) return;
  owStats();
  const ids = Object.keys(EVENTS).filter(
    (id) => EVENTS[id].site === G.V.loc && !G.OWX.events.includes(id) && (!EVENTS[id].when || EVENTS[id].when()),
  );
  if (!ids.length) return;
  const id = ids[(R() * ids.length) | 0],
    ev = EVENTS[id];
  G.OWX.evDay = G.V.day;
  G.OWX.events.push(id);
  saveX();
  G.OWCARD = true;
  owCardHtml(`Day ${G.V.day} · ${SCENES[G.V.loc].name}`, ev.title, ev.text);
  ev.choices.forEach((ch) =>
    cardEl.appendChild(
      btn(
        `<b>${ch.t}</b><small>${owWords(ch.d)}</small>`,
        () => {
          const tx = owApply(() => ch.run());
          G.OWCARD = false;
          closeModal();
          log(tx);
          refresh();
        },
        'choice',
      ),
    ),
  );
  openModal();
}
