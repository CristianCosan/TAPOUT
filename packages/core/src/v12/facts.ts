// What is true in this run. One place, read by every line, card, picture and ending, so nothing in the game
// can name a thing that never happened. Not in v12. Reads only: no rule and no random number lives here.

import { ambientTempC } from './cost.ts';
import { meatCount, berryCount } from './food.ts';
import { iceCm } from './ice.ts';
import { S } from './state.ts';

export type Season = 'autumn' | 'late' | 'frost' | 'snow' | 'deep';

/** The five states of the land (brief 8.2). Driven by the run, never by the day number. */
export function seasonNow(): Season {
  if (S.winter) return S.day - (S.iceFrom ?? S.zeroCrossDay) >= 5 ? 'deep' : 'snow';
  if (S.firstFrostHit) return 'frost';
  return ambientTempC(false) <= 6 ? 'late' : 'autumn';
}

/** Any ice on the lake at all. */
export const iceOnLake = (): boolean => !!S.winter && iceCm() > 0;
/** One answer for every text and picture: a boat on open water, a helicopter over ice (A4). */
export const vehicle = (): 'boat' | 'helicopter' => (iceOnLake() ? 'helicopter' : 'boat');

/** How many of the others the player may see left: the last one going is Kerry's to tell (A10). */
export const rivalsShown = (): number => (S.over && S.cause === 'win' ? S.rivals : Math.max(1, S.rivals));

const had = (id: string): boolean => (S.cardHistory ?? []).some((c: { id: string }) => c.id === id);
const did = (...ids: string[]): boolean => ids.some((id) => (S.yesterday?.did[id] ?? 0) > 0);
const acted = (id: string): boolean => (S.acts?.[id] ?? 0) > 0;

/** The side of him that showed most, or null while nothing has shown yet. */
export function leaning(): string | null {
  let best: string | null = null, top = 2;
  for (const [k, v] of Object.entries((S.tags ?? {}) as Record<string, number>)) if (v > top){ top = v; best = k; }
  return best;
}

const FACTS = {
  // Camp, as it stands.
  walls: () => S.structure >= 1 && !S.dugout,
  leanTo: () => S.structure === 1 && !S.dugout,
  hut: () => S.structure === 2 && !S.dugout,
  timber: () => S.structure >= 3 && !S.dugout,
  dugout: () => !!S.dugout,
  bareTarp: () => S.structure === 0 && !S.dugout,
  solidRoof: () => S.structure >= 2 || !!S.dugout,
  moss: () => S.insulation > 0,
  bed: () => !!S.bed,
  chair: () => !!S.chair,
  table: () => !!S.table,
  stove: () => !!S.stove,
  firepit: () => S.firepitTier >= 1,
  rack: () => S.rackTier >= 1,
  noRack: () => S.rackTier < 1,
  rackEmpty: () => S.rackTier >= 1 && !S.smokingSession && !S.hugeSmokingSession && S.smoked <= 0,
  smoking: () => !!(S.smokingSession || S.hugeSmokingSession),
  cache: () => S.cacheTier >= 1,
  cacheHigh: () => S.cacheTier >= 3,
  flute: () => !!S.instrument,
  played: () => (S.tot.music ?? 0) > 0,
  jug: () => !!S.jug,
  fire: () => S.fireH > 0,
  someWood: () => S.stock.firewood >= 2,
  goodPile: () => S.stock.firewood >= 5,
  noFire: () => S.fireH <= 0,
  everFire: () => (S.tot.fires ?? 0) > 0,
  woodHigh: () => S.stock.firewood >= 10,
  woodLow: () => S.stock.firewood <= 2,
  // What he brought.
  bow: () => S.kit.has('bow'),
  axe: () => S.kit.has('axe') && S.gear.axe > 0,
  arrowsLeft: () => S.kit.has('bow') && S.arrows > 0,
  neverShot: () => S.kit.has('bow') && S.arrows === 9 && !S.firstKill && !S.lostAnimal && !had('fox') && !had('wolverineAtCache'),
  mace: () => S.kit.has('mace'),
  pot: () => S.kit.has('pot'),
  tarpKit: () => S.kit.has('tarp'),
  wire: () => S.kit.has('wire'),
  net: () => !!S.net?.built,
  // Food.
  food: () => meatCount() + S.smoked + berryCount() > 0,
  noFood: () => meatCount() + S.smoked + berryCount() <= 0,
  meat: () => meatCount() + S.smoked > 0,
  lastFood: () => { const n = meatCount() + S.smoked; return n >= 2 && n <= 6; },
  hungry: () => S.hunger < 30,
  starving: () => S.hunger < 12,
  fed: () => S.hunger >= 60,
  thirsty: () => S.thirst < 30,
  // The body.
  cold: () => S.warmth < 35,
  freezing: () => S.warmth < 15,
  warm: () => S.warmth >= 65,
  wet: () => S.wet > 50 || !!S.soakedThrough,
  worn: () => S.energy < S.maxEnergy * 0.25,
  weak: () => S.health < 40,
  ankle: () => S.injury?.type === 'ankle',
  brokenAnkle: () => S.injury?.type === 'ankle' && !!S.injury.broken,
  wrist: () => S.injury?.type === 'wrist',
  hurt: () => !!S.injury,
  ill: () => !!S.medicalArc || S.sickDays > 0,
  tooth: () => !!S.chains.tooth,
  thin: () => S.weight <= S.startWeight * 0.9,
  // The head.
  low: () => S.morale < 30,
  high: () => S.morale >= 70,
  wavering: () => S.resolveState === 'Wavering',
  cracking: () => S.resolveState === 'Cracking',
  strained: () => S.stress >= 65,
  // Who has been here.
  jay: () => S.jay.appeared && !S.jay.gone,
  betty: () => S.jay.stage >= 4 && !S.jay.gone,
  jayGone: () => !!S.jay.gone,
  roger: () => !!S.crowNamed,
  marten: () => S.martenEscalation > 0 || !!S.metMarten || (S.tot.raids ?? 0) > 0,
  martenOften: () => S.martenEscalation >= 3,
  raided: () => (S.tot.raids ?? 0) > 0,
  bear: () => !!S.bearDreadDay || had('heyBear'),
  wolverine: () => had('wolverineAtCache'),
  wolves: () => had('wolves'),
  fox: () => had('fox'),
  // What has happened.
  tally: () => (S.lastTreeMarkDay ?? 0) > 0, tallyLong: () => (S.acts?.treemark ?? 0) >= 8,
  /** The mark being cut now: the very first, or the one that goes through four. */
  firstMark: () => !acted('treemark'),
  fifthMark: () => ((S.acts?.treemark ?? 0) + 1) % 5 === 0,
  snares: () => S.snareList.length > 0,
  everSnares: () => acted('snare') || S.snareList.length > 0,
  lines: () => S.lineList.length > 0,
  caughtHare: () => (S.tot.snared ?? 0) > 0,
  caughtFish: () => (S.tot.lines ?? 0) + (S.tot.net ?? 0) + (S.tot.iceFish ?? 0) > 0,
  noFish: () => (S.tot.lines ?? 0) + (S.tot.net ?? 0) + (S.tot.iceFish ?? 0) <= 0,
  bigKill: () => !!S.firstKill,
  noKill: () => !S.firstKill,
  lostOne: () => !!S.lostAnimal,
  storm: () => (S.tot.storms ?? 0) > 0,
  bigStorm: () => !!S.bigStormHit,
  frost: () => !!S.firstFrostHit,
  openWater: () => !iceOnLake(),
  lakeIce: () => iceOnLake(),
  /** A fire indoors, under a solid roof, with new snow on it. */
  snowedIn: () => !!S.winter && (S.structure >= 2 || !!S.dugout) && !!S._nightCtx?.fireAtSleep && (S.weather === 'snow' || S.weather === 'storm'),
  snowed: () => !!S.winter,
  fellIn: () => !!S.fell,
  fellIce: () => S.fell?.kind === 'ice',
  camera: () => S.confessionals.length > 0,
  talksOften: () => S.confessionals.length >= 3,
  letterMara: () => S.letters.some((l: { trigger: string }) => l.trigger === 'toPartner'),
  letterParents: () => S.letters.some((l: { trigger: string }) => l.trigger === 'toParents'),
  vow: () => !!S.vow,
  homesick: () => (S.home?.stage ?? 0) >= 2,
  everSmoked: () => (S.tot.smoked ?? 0) > 0,
  rackUnused: () => S.rackTier >= 1 && (S.tot.smoked ?? 0) <= 0 && !S.smokingSession && !S.hugeSmokingSession,
  axeBroken: () => !!S.chains.axeHandle,
  roofTorn: () => !!S.chains.roof,
  cards: () => (S.cardHistory ?? []).length > 0,
  promiseKept: () => (S.promisesFired ?? []).some((p: { kept: boolean }) => p.kept),
  promiseBroken: () => (S.promisesFired ?? []).some((p: { kept: boolean }) => !p.kept),
  longEnough: () => S.day >= 7,
  // Who he turned out to be: the way he leaned most, once he has leaned at all.
  isProud: () => leaning() === 'proud',
  isHumble: () => leaning() === 'humble',
  isBold: () => leaning() === 'bold',
  isCareful: () => leaning() === 'cautious',
  isHard: () => leaning() === 'hard',
  isTender: () => leaning() === 'tender',
  isPractical: () => leaning() === 'practical',
  isSpiritual: () => leaning() === 'spiritual',
  noLeaning: () => leaning() === null,
  // Yesterday, and the night after it (oneVoice).
  yBuilt: () => did('shelter', 'dugout', 'firepit', 'rack', 'cache', 'iceCache', 'insulate', 'stove', 'late', 'chair', 'table', 'bed'),
  yWalls: () => did('shelter', 'dugout'),
  everFelled: () => acted('fell'),
  yFelled: () => did('fell'),
  yWood: () => did('wood', 'woodCamp', 'firewood', 'fell'),
  yStones: () => did('rocks'),
  yClay: () => did('clay'),
  yForaged: () => did('forage'),
  yFished: () => did('checkShore', 'iceFish'),
  ySetLine: () => did('lines'),
  yTraps: () => did('checkTraps'),
  ySetSnare: () => did('snare'),
  yHunted: () => did('scout', 'follow', 'trail', 'shot'),
  yKill: () => !!S.yesterday?.killed,
  yCaught: () => !!S.yesterday?.caught,
  yEmpty: () => !!S.yesterday && !S.yesterday.caught && S.yesterday.empties >= 2,
  yHungry: () => !!S.yesterday && S.yesterday.meals === 0,
  yFed: () => (S.yesterday?.meals ?? 0) >= 2,
  yRested: () => (S.yesterday?.did.rest ?? 0) >= 2,
  ySat: () => did('sitwatch'),
  yTalked: () => did('confess'),
  yPlayed: () => did('music'),
  yWrote: () => did('letter'),
  yWashed: () => did('wash'),
  yBoiled: () => did('boil'),
  yCooked: () => did('cook'),
  yWalked: () => (S.yesterday?.did.travel ?? 0) >= 5,
  yHome: () => !!S.yesterday && !S.yesterday.did.travel,
  lateBed: () => (S.yesterday?.bed ?? 0) >= 22,
  earlyBed: () => !!S.yesterday && S.yesterday.bed < 18,
  sleptOut: () => !!S.yesterday?.away,
  rainNight: () => S.yesterday?.sky === 'rain',
  stormNight: () => S.yesterday?.sky === 'storm',
  snowNight: () => S.yesterday?.sky === 'snow',
  clearNight: () => S.yesterday?.sky === 'clear' || S.yesterday?.sky === 'cold',
  /** Hair and beard, after two weeks without a mirror. */
  weeks: () => S.day >= 14,
  // The others.
  someGone: () => S.rivals < 9,
  /** Somebody went home in the night that has just been. */
  goneTonight: () => S.rivals > 0 && (S.rivalOrder ?? []).some((r: { day: number }) => r.day === S.day),
  company: () => rivalsShown() >= 2,
  fewLeft: () => S.rivals <= 3,
  // The run is ending because of...
  broke: () => !!S.forcedTapout,
  called: () => S.farewell?.how === 'tap',
  pulled: () => S.farewell?.how === 'med',
  won: () => !!S.farewell?.won,
  calledIt: () => S.farewell?.how === 'tap',
  collapsed: () => S.farewell?.how === 'dead' && S.farewell.why !== 'killed',
  killed: () => S.farewell?.why === 'killed',
  lastOther: () => S.rivals === 1,
  whyWeight: () => S.farewell?.why === 'weight',
  whyCold: () => S.farewell?.why === 'cold',
  whyIll: () => S.farewell?.why === 'ill',
  whyIce: () => S.farewell?.why === 'ice',
  whyThirst: () => S.farewell?.why === 'thirst',
  whyHunger: () => S.farewell?.why === 'hunger',
  whyAnkle: () => S.farewell?.why === 'ankle',
  whyRaids: () => S.farewell?.why === 'raids',
  whyBear: () => S.farewell?.why === 'bear',
  whyHome: () => S.farewell?.why === 'home',
  whyWorn: () => S.farewell?.why === 'worn',
  others: () => S.rivals > 0,
  boat: () => vehicle() === 'boat',
  helicopter: () => vehicle() === 'helicopter',
} as const;

export type Fact = keyof typeof FACTS;
export const isFact = (name: Fact): boolean => {
  const f = FACTS[name];
  if (!f) throw new Error(`No fact called "${name}"`);
  return !!f();
};
export const factNames = (): Fact[] => Object.keys(FACTS) as Fact[];
