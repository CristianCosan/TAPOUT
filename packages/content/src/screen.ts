// The words on the screen itself: the bars, the things you own, the groups of actions, the settings, the first tips.
// They say what a thing is and what it does. Never what to do next.

export const BAR_TEXT = {
  energy: { name: 'Energy', words: 'What you have left in you today. Work spends it, sleep brings it back.' },
  health: { name: 'Health', words: 'Goes when you starve, freeze, thirst or get hurt. At nothing, the medics come for you.' },
  hunger: { name: 'Food', words: 'Falls by the hour. When it is empty, your body eats itself.' },
  thirst: { name: 'Water', words: 'Falls faster than food. Clean water has been boiled.' },
  warmth: { name: 'Warmth', words: 'A lit fire at camp raises it. Wind, rain and night take it.' },
  morale: { name: 'Morale', words: 'How much you still want to be here.' },
  stress: { name: 'Stress', words: 'What the dark, the noises and the near misses leave behind. Rest, music and quiet take it down.' },
} as const;
export type BarId = keyof typeof BAR_TEXT;

/** What lies at camp or in the pack, in the order it is shown. */
export const THING_TEXT = {
  water: { name: 'Clean water', words: 'Boiled, safe to drink.', use: 'Drink' },
  raw: { name: 'Lake water', words: 'Needs boiling before you drink it.' },
  berries: { name: 'Berries', words: 'Sweet, light, gone in a mouthful.', use: 'Eat' },
  meal: { name: 'A cooked meal', words: 'Hot food. Best eaten the day you cook it.', use: 'Eat' },
  smoked: { name: 'Smoked food', words: 'Keeps for days, smells for miles.', use: 'Eat' },
  meat: { name: 'Raw meat and fish', words: 'Cook it or smoke it before it turns.' },
  ration: { name: 'Rations', words: 'Dry, salty, yours.', use: 'Eat' },
  firewood: { name: 'Firewood', words: 'Dry sticks for the fire.' },
  tinder: { name: 'Tinder', words: 'Birch bark and dry grass. It catches the spark.' },
  logs: { name: 'Logs', words: 'For building, and for a long fire.' },
  rocks: { name: 'Stones', words: 'For the firepit, the stove and the cache.' },
  moss: { name: 'Moss', words: 'Stuffs a wall, softens a bed.' },
  clay: { name: 'Clay', words: 'From the bank. It bakes hard in a good fire.' },
  arrows: { name: 'Arrows', words: 'One for every shot. Some come back.' },
  line: { name: 'Fishing line', words: 'Every line you set uses some of it. There is no more.' },
  wire: { name: 'Snare wire', words: 'Every snare uses some of it. There is no more.' },
  fire: { name: 'The fire', lit: (h: number) => (h <= 1 ? 'Down to its last hour.' : `Good for about ${h} hours as it burns now.`), out: 'Out.' },
  carry: { name: 'On your back', words: 'It counts once you are home and drop it off.' },
  pack: { name: 'Your pack', words: 'What you brought, what you wear.' },
} as const;
export type ThingId = keyof typeof THING_TEXT;

/** Conditions the rules keep as a flag, without words of their own. The others bring theirs from modifiers.ts. */
export const CONDITION_TEXT = {
  wetBedding: { name: 'Wet bedding', words: 'The roof leaked on it. You sleep worse until the roof is patched and it dries.' },
  coldSnap: { name: 'Cold in your bones', words: 'Two cold nights running. Your energy tops out lower until two warm ones.' },
  medical: { name: 'Not right', words: 'Something in you needs looking after.' },
  brokenAnkle: { name: 'Broken ankle', words: 'It will not carry you.' },
  ankle: { name: 'Sprained ankle', words: 'Everything on your feet is slower.' },
  wrist: { name: 'Hurt wrist', words: 'Work with your hands costs more.' },
  damp: { name: 'Damp', words: 'You lose warmth faster. A fire dries you.' },
  soaked: { name: 'Soaked', words: 'You lose warmth fast. Get dry.' },
  wolf: { name: 'Something is close', words: 'You are not alone out here tonight.' },
  days: (n: number) => (n === 1 ? 'One more day.' : `${n} more days.`),
} as const;

/** What a card says it did. Will is never a number. */
export const CARD_TEXT = { will: ['steadier in yourself', 'less sure of yourself'] } as const;

export const SCREEN_TEXT = {
  places: { camp: 'Camp', shore: 'Shore', woods: 'Woods' },
  here: 'You are here',
  rivals: (n: number) => (n === 1 ? '1 rival left' : `${n} rivals left`),
  phone: 'Sat phone',
  menu: 'Menu',
  notNow: (n: number) => `Not now (${n})`,
  groups: { hunt: 'The hunt', eat: 'Eat and drink', fire: 'Fire and food', build: 'Build', repair: 'Repairs', comfort: 'Comforts', fish: 'Fishing', shore: 'Shoreline', snares: 'Snares and food', track: 'Tracks', wood: 'Wood', rest: 'Time', night: 'Night' },
  sleep: { name: 'Sleep', words: 'Until dawn.', walk: 'Walk home and sleep until dawn.', notYet: 'from 16:00' },
  early: { name: 'Turn in early', walk: 'Head back and turn in', words: 'A longer night. −4 morale.' },
  dearer: { night: 'After dark: 30% more time, more energy, more nerves.', snow: 'In the snow: a quarter more energy.', shiver: 'Shivering: half again the time, twice the energy.' },
  tip: 'Good to know',
  gotIt: 'Got it',
  noTips: 'No more tips',
} as const;

/** Said once each, in the first run, when it matters. */
export const TIP_TEXT = {
  start: 'Last one in wins. Pick something in the picture, or in the list.',
  places: 'Shore and Woods are a walk away. Walking takes time too.',
  bars: 'Food, water and warmth fall by the hour. Run out of health and the medics take you home.',
  phone: 'The phone ends it, any time you like. Most people lose to that.',
  pack: 'Your pack holds what you brought. Pick it up to look inside.',
} as const;

export const SETTINGS_TEXT = {
  title: 'Settings',
  back: 'Back to the game',
  on: 'On',
  off: 'Off',
  music: 'Music',
  camp: 'Camp sounds',
  voice: 'Voices',
  sound: ['Sound', 'All of it.'],
  big: ['Bigger text', 'Larger words everywhere.'],
  subs: ['Subtitles', 'The words of a voice, on the screen.'],
  calm: ['Less motion', 'No walking, no drifting snow, no camera moves.'],
  dim: ['Less flashing', 'No lightning, no flicker from the fire.'],
  tips: ['Tips', 'A few words the first time you meet something.'],
  full: ['Full screen', 'The whole screen, nothing else.'],
  saves: ['Save folder', 'Where your run is kept on this computer.'],
  keys: 'Keys',
  keyList: [
    ['1 to 9', 'the actions in the list, or the answers on a card'],
    ['C  S  W', 'walk to Camp, Shore or Woods'],
    ['I', 'open your pack'],
    ['P', 'the sat phone'],
    ['M', 'sound on or off'],
    ['F', 'full screen'],
    ['Space', 'hurry him along, or skip a scene'],
    ['Esc', 'this menu, or back'],
  ],
  credits: 'Credits',
  creditText: 'TAP / OUT. The game, its pictures, its music and its sounds were made for it. Lettering: Barlow Condensed and Atkinson Hyperlegible, SIL Open Font License. Voices: Kokoro, Apache 2.0.',
} as const;

export const PACK_TEXT = {
  title: 'What you have',
  brought: 'What you brought',
  home: 'From home',
  putBack: 'Put it back',
  drink: 'Drink',
  eat: (name: string) => `Eat: ${name.toLowerCase()}`,
  wear: {
    jacket: { on: 'Put the thick jacket on', off: 'Take the thick jacket off', worn: 'Warm. You sweat in it when you work hard.', packed: 'Tied round your waist.' },
    shell: { on: 'Put the rain shell on', off: 'Take the rain shell off', worn: 'Keeps most of the rain out. Hot to work in.', packed: 'Rolled up in the pack.' },
  },
  close: 'Close the pack',
} as const;
