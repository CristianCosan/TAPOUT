// The words of what you build: the names, the steps and what each one changes.

export const UPGRADE_TEXT = {
  use: 'Use',
  build: 'Build',
  also: 'Also here',
  or: 'or',
  built: 'Built',
  done: 'Finished. Nothing more to build on it.',
  needsShovel: 'Needs the shovel, which you did not pack.',
  settling: 'Worked on today. It can go on tomorrow.',
  underWay: (name: string) => `${name}, going up`,
  mainChoose: 'Main build · pick one for this run',
  mainNow: (what: string) => `Main build · your ${what} now`,
  chooseNote: 'Starting one makes the other disappear.',
  toStart: 'to start',
  start: { shelter: 'Start the shelter', dugout: 'Start digging' },
  stepOf: (n: number, of: number, name: string) => `Next · step ${n} of ${of} · ${name}`,
  becomes: (n: number, name: string) => `After step ${n} it becomes: ${name}.`,
  resume: (name: string) => `Carry on: ${name.charAt(0).toLowerCase()}${name.slice(1)}`,
  go: (name: string) => `Start: ${name.charAt(0).toLowerCase()}${name.slice(1)}`,
  noun: { shelter: 'shelter', dugout: 'dugout', firepit: 'firepit', rack: 'rack', cache: 'cache' },
  names: {
    shelter: ['Tarp on the ground', 'Lean-to', 'Framed hut', 'Timber shelter'],
    dugout: ['Tarp on the ground', 'Dug pit', 'Walled pit', 'Earth dugout'],
    firepit: ['A fire on the ground', 'Stone ring', 'Clay-lined pit'],
    rack: ['No rack yet', 'Tripod rack', 'Roofed rack'],
    cache: ['No cache yet', 'Rock-and-timber cache', 'Clay-sealed cache', 'Raised cache'],
  },
  /** What each tier does for you, shown under its picture. */
  about: {
    shelter: [
      'What you have tonight. It keeps the worst of the rain off.',
      'Rain off, wind off one side. A fire in front warms you through the night.',
      'Closed on three sides with a bough roof. It holds heat far better.',
      'Log walls and a sod roof. Warm and dry, and it will take a storm.',
    ],
    dugout: [
      'What you have tonight. It keeps the worst of the rain off.',
      'Out of the wind, below the frost line. The tarp is stretched over it on four stakes.',
      'Log walls hold the soil back. The tarp is still the roof.',
      'Dug deep, roofed and banked with soil. The warmest bed there is, and storms barely touch it.',
    ],
    firepit: ['A fire on bare ground. It burns fast.', 'The stones hold the heat: fires burn longer and hotter.', 'Clay holds the heat longer still. Every stoke goes further.'],
    rack: ['Fresh meat spoils within a day or two.', 'Holds 6 lbs of meat over the smoke.', 'Sheds rain and is harder to raid. Holds 6 lbs.'],
    cache: ['You can hang twelve meat out of reach. Anything over that lies on the ground, and goes off in half the time.', 'Rock and timber, the lid weighted with stone.', 'Every seam sealed with clay. Nothing smells its way in.', 'Up on a platform, out of reach of anything on four legs.'],
  },
  /** Every step along each path, in order. */
  steps: {
    shelter: ['Posts and ridge pole', 'Poles and boughs', 'The A-frame', 'Wall poles', 'Bough thatch', 'Base logs', 'Walls to the waist', 'Walls to head height', 'Roof beams', 'Sod roof and a door'],
    dugout: ['Cut the sod', 'Dig the pit', 'Deepen and square it', 'Log walls', 'Roof and sod over'],
    firepit: ['Dig a fire bowl', 'Ring of stones', 'Dig clay and wet it', 'Line the pit', 'Fire it hard'],
    rack: ['Cut straight poles', 'Lash the tripod', 'Drying rails', 'Stone base', 'Bark roof'],
    cache: ['Gather flat stones', 'Timber box and stone lid', 'Mix the clay', 'Seal every seam', 'Cut the platform posts', 'Raise the platform', 'Lift the cache up'],
  },
  /** The two ways to a warm bed, side by side until you pick one. */
  routes: {
    shelter: { title: 'Shelter', hint: '10 steps above ground: lean-to, framed hut, timber shelter.' },
    dugout: { title: 'Earth dugout', hint: '5 steps into the ground. The warmest bed, and storms barely touch it.' },
    firepit: { title: 'Firepit', hint: '' },
    rack: { title: 'Smoking rack', hint: '' },
    cache: { title: 'Food cache', hint: '' },
  },
  /** Things built at a spot that are not open yet, and why, so they show from the start. */
  locked: {
    'a-hugeRack': { name: 'Second, huge rack', why: 'Once the tripod rack stands.' },
  } as Record<string, { name: string; why: string }>,
} as const;
