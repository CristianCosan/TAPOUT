// Which deliberate changes to v12 are switched on (plan §2.4, §2.12, §8.3; M8).
//
// v12 mode (every flag off) is the untouched v12 game: the parity tests run in it, forever, so
// every system a change does not touch stays proven identical to the original. TAP / OUT mode
// (every flag on) is the game the player gets. Each flag has its own intended-difference test.

export interface RuleSet {
  /** Player-facing text: second person throughout, the authored cast, show and rival names, no orcas. */
  content: boolean;
  /** Director: three comfortable days bring a visible weather front, not an unexplained soaking. */
  directorFront: boolean;
  /** Camera confessionals: no nudge lines and no stress for days without one. */
  noCameraNag: boolean;
  /** Tree-mark post: no resolve cost for skipping it. */
  noTreeMarkPenalty: boolean;
  /** On a medical-check night the medics' check runs before the overnight death verdict. */
  medCheckBeforeDeath: boolean;
  /** LEG-002: drafted rations are eight real uses. */
  rations: boolean;
  /** LEG-005: one poultice dose resolves once. */
  poulticeOnce: boolean;
  /** LEG-008: active ice-fishing catches count as ice fishing, not as the net. */
  iceFishStat: boolean;
  /** §8.3: partner-tagged moments cannot hurt resolve or be the reason for a tap-out. */
  partnerRule: boolean;
  /** Arriving at camp unloads your pack into camp stock: dropping it off cost nothing anyway. */
  autoUnload: boolean;
  /** Numbers in the text are whole: max energy reads 162, never 161.6166666. */
  wholeNumbers: boolean;
  /** §8.4: the parents / no-contact thread and its Waiver card. */
  homeThread: boolean;
  /** M18: letters you write yourself, and the call home at the end of a run. */
  letters: boolean;
  /**
   * rc.3 (Sir): you never learn who tapped out or how many are left. Med checks come from day 14,
   * then every six to eight days; the win is told to you at a med check like any other.
   */
  quietField: boolean;
  /** rc.3: snares, lines and the net need half a day in the water or the wire before a catch. */
  soakTime: boolean;
  /** rc.3: rocks and timber lying about camp can be gathered there, straight onto the stock. */
  campHarvest: boolean;
  /** rc.3: the dugout is dug, then walled and roofed with logs and moss, not dug four times. */
  dugoutStages: boolean;
  /** rc.4 (Sir): the shelter and the dugout are one or the other; starting one closes the other. */
  oneRoute: boolean;
  /** rc.4 (Sir): past the lean-to, each build takes at most one session a day, so camp grows across the run. */
  buildPace: boolean;
  /** rc.4 (Sir): every camp build climbs in named steps (at least five a path), sharing v12's costs. */
  stepBuilds: boolean;
  /** rc.4 (Sir): realistic game time per action; energy and materials stay v12's. */
  realTimes: boolean;
  /** rc.5 (Sir): a thick jacket and a rain shell you put on and take off, a minute each. */
  clothing: boolean;
  /** rc.5 (Sir): a stone stove inside the hut or dugout keeps a banked fire going longer at night. */
  stove: boolean;
  /** rc.6 (Sir): the medics watch the camera feed; a night that would kill you ends in their pull instead. */
  medicWatch: boolean;
  /** rc.6 (Sir): the heavy second tarp is rigged into every shelter stage, and helps more the bigger the shelter. */
  tarpStages: boolean;
  /** rc.6 (Sir): after day 20, now and then, an idea for a new upgrade comes to you. */
  lateUpgrades: boolean;
  /** rc.6 (Sir): ten more choices at dawn, each once a run. */
  moreCards: boolean;
  /** rc.6 (Sir): lake ice thickens day by day; thin ice is slow and you can go through it. */
  thinIce: boolean;
  /** rc.6 (Sir): on storm days the shore rocks are slick and you can go in off them. */
  wetRocks: boolean;
  /** rc.8 (Sir): every build step is a few small jobs, each with its own time, energy and materials. */
  jobBuilds: boolean;
  /** rc.8 (Sir): his own times for fire, foraging, tinder, snares, tracks, carving, logs and travel. */
  sirTimes: boolean;
  /** Sir 2026-11-20: a warning when it gets dark, dearer work after dark, a midnight hard stop, waking at dawn. */
  sirNights: boolean;
  /** Proposed 2026-12-23: energy settles at 120 from day 8, as Sir set it on 2026-07-09, and falls only with the body. */
  energyTargets: boolean;
  /** Proposed 2026-12-23: a late, heavy morning needs real debt or a truly empty day, and at most one in four days. */
  rareLateRise: boolean;
  /** Proposed 2026-12-23: an empty check costs 1, at most 3 a day; the multiplier counts empty days in a row, not wires on one walk. */
  emptyByDay: boolean;
  /** Proposed 2026-12-23: warmth settles at a level set by the cold, the shelter, the fire, the clothes and the wet, instead of 100 or 0. */
  warmBalance: boolean;
  /** Proposed 2026-12-23: morale, hunger, cold and stress wear at the will to stay every night. */
  willToStay: boolean;
  /** Proposed 2026-12-23: once all nine rivals are gone he has won. A call or a medic after that brings the boat that tells him. */
  lastOneStanding: boolean;
  /** Sir 2026-07-11, never built: rivals leave from day 4 on, the last three between day 20 and 30. */
  rivalDays: boolean;
  /** Sir 2026-07-11, never built: out in the dark with the mace and nothing there, you choose again: back in, look, or shout. */
  bearTree: boolean;
  /** Sir 2026-07-11, never built: good conditions too. On a roll (meat three days running), Walls at last (shelter after a scare). */
  goodDays: boolean;
  /** Sir 2026-07-11, never built: while Night Fright lasts, dusk brings his fear in words. */
  fearAtDusk: boolean;
  /** Sir 2026-07-10, never built: something may be at the kill when you walk back for more. Bears and wolves send you home. */
  killSiteGuests: boolean;
  /** Sir 2026-07-11, never built: two days at zero morale and he stops mid-day, now and then, and does something else. */
  zeroMorale: boolean;
  /** Small asks never built: he counts line and wire after a loss, big tracks don't suggest a snare, racks say what they hold, ice fishing ends in a card. */
  smallAsks: boolean;
  /** Fix 2026-12-24: the only cure for a cracked tooth was a card that could come on its first dawn alone. Now it always comes, and the poultice works. */
  toothCure: boolean;
  /** Fix 2026-12-24: v12 rolled a slip once per job, when a job took most of an hour. With Sir's short jobs the risk goes by the time spent. */
  slipByHour: boolean;
  /** Sir 2026-07-11, written but never switched on: hours in the rain can mean a cold for four or five days. */
  coldFromRain: boolean;
  /** Fix 2026-12-24: boots and the axe handle were worn for a 57-day run and never gave out in a 25-day one. */
  gearWears: boolean;
  /** Fix 2026-12-24: a raider siege cost morale every night, raid or not, until the food was gone. Quiet nights and a finished cache end it now. */
  siegeEnds: boolean;
  /** Fix 2026-12-24: one spoiled scrap started Rot Streak and kept it going. A day counts only when real food is lost. */
  rotNeedsReal: boolean;
  /** Fix: a ready-made net still in the pack (never set at a spot) has nothing to check; v12 crashed on Check. */
  netSpot: boolean;
  /** Brief A3: every choice ends on a card that says what happened. */
  outcomeCards: boolean;
  /** Brief A1, A2, A4, A5: the endings in the right order, told only from what this run had; one rule for boat or helicopter. */
  trueEndings: boolean;
  /** Brief A7: the thermometer shows the design's numbers (12 to 16 degrees at noon on day 1) and moves with the hour. */
  thermometer: boolean;
  /** Brief A6 and 10.3: a line is only said when it is true, and rests twelve days before it comes back. */
  trueLines: boolean;
  /** Brief 6.3 (D-145): without a food cache, what you hold over twelve meat lies on the ground: it goes off in half the time and it is the first thing a visitor takes. */
  meatNeedsCache: boolean;
  /** Brief 11 (D-146): one deck of cards for the whole game, dealt all day, with the ten the brief wrote. */
  oneDeck: boolean;
  /** Brief 10: v12's own sentences are retold from one book, a morning is three short lines, and nothing repeats within twelve days. */
  oneVoice: boolean;
}

export const V12_RULES: Readonly<RuleSet> = Object.freeze({
  content: false,
  directorFront: false,
  noCameraNag: false,
  noTreeMarkPenalty: false,
  medCheckBeforeDeath: false,
  rations: false,
  poulticeOnce: false,
  iceFishStat: false,
  partnerRule: false,
  autoUnload: false,
  wholeNumbers: false,
  homeThread: false,
  letters: false,
  quietField: false,
  soakTime: false,
  campHarvest: false,
  dugoutStages: false,
  oneRoute: false,
  buildPace: false,
  stepBuilds: false,
  realTimes: false,
  clothing: false,
  stove: false,
  medicWatch: false,
  tarpStages: false,
  lateUpgrades: false,
  moreCards: false,
  thinIce: false,
  wetRocks: false,
  jobBuilds: false,
  sirTimes: false,
  sirNights: false,
  energyTargets: false,
  rareLateRise: false,
  emptyByDay: false,
  warmBalance: false,
  willToStay: false,
  lastOneStanding: false,
  rivalDays: false,
  bearTree: false,
  goodDays: false,
  fearAtDusk: false,
  killSiteGuests: false,
  zeroMorale: false,
  smallAsks: false,
  toothCure: false,
  slipByHour: false,
  coldFromRain: false,
  gearWears: false,
  siegeEnds: false,
  rotNeedsReal: false,
  netSpot: false,
  outcomeCards: false,
  trueEndings: false,
  thermometer: false,
  trueLines: false,
  meatNeedsCache: false,
  oneDeck: false,
  oneVoice: false,
});

export const TAPOUT_RULES: Readonly<RuleSet> = Object.freeze(
  Object.fromEntries(Object.keys(V12_RULES).map((key) => [key, true])) as unknown as RuleSet,
);

export let RULES: Readonly<RuleSet> = V12_RULES;

export function setRules(next: Readonly<RuleSet>): void {
  RULES = next;
}

/** v12's line in v12 mode, TAP / OUT's line otherwise. */
export function say<T>(v12: T, tapout: T): T {
  return RULES.content ? tapout : v12;
}
