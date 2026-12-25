// One deck (brief 11; rule `oneDeck`). Every story card, v12's own, the ten that came later and the ones the page used
// to deal by itself, comes from here: on waking, on arriving somewhere, after a job, at dusk and in the night. At most
// three a day, never within three hours of the last, never two heavy ones in a day. Not in v12: with the switch off
// nothing in this file does anything.
//
// The words and the price of each card are data, handed in by packages/content (`setDeck`). This file is what they mean.

import { fill, fits, type When } from './book.ts';
import { CARDS, showCard } from './cards.ts';
import { showNightModal } from './endings.ts';
import { isFact, rivalsShown, vehicle, type Fact } from './facts.ts';
import { addBerries, addMeat, makeSick, meatCount, takeMeat } from './food.ts';
import { clamp } from './helpers.ts';
import { toothDue } from './asks.ts';
import { pushModifier, removeModifier } from './modifiers.ts';
import { darkHour } from './nights.ts';
import { takeSmoked } from './person.ts';
import { rand } from './runtime.ts';
import { resolveDelta } from './resolve.ts';
import { RULES } from './rules.ts';
import { hasKit, waterCap } from './setup.ts';
import { S } from './state.ts';
import { cardWords, hasVoice, variant } from './voice.ts';
import { tickHours } from './threads.ts';
import { TUNING } from './tuning.ts';

export type Moment = 'wake' | 'arrive' | 'job' | 'dusk' | 'night';
export type Lean = 'proud' | 'humble' | 'bold' | 'cautious' | 'hard' | 'tender' | 'practical' | 'spiritual';
/** What an answer does. Whole numbers, added on; the words beside them never repeat them. */
export interface Fx {
  morale?: number; stress?: number; will?: number; warmth?: number; energy?: number; food?: number; thirst?: number; health?: number; wet?: number;
  meat?: number; berries?: number; firewood?: number; logs?: number; tinder?: number; water?: number;
  /** Hours it takes. */
  hours?: number;
  /** Energy on or off tomorrow morning. */
  tomorrow?: number;
  sick?: number;
  hurt?: 'wrist' | 'ankle';
  does?: ReadonlyArray<keyof typeof DOES>;
}
export interface CardOutcome { p: number; needs?: readonly Fact[]; not?: readonly Fact[]; text: string; fx?: Fx }
export interface CardChoice { label: string; lean?: Lean | readonly Lean[]; needs?: readonly Fact[]; not?: readonly Fact[]; outcomes: readonly CardOutcome[] }
/** One text, or several of which the first that is true is used. */
export type CardText = string | ReadonlyArray<{ needs?: readonly Fact[]; not?: readonly Fact[]; text: string }>;
export interface DeckCard {
  id: string;
  title: string;
  at: readonly Moment[];
  /** Only straight after one of these jobs. */
  after?: readonly string[];
  when?: When;
  stress?: readonly [number, number];
  /** How often in one run, and days between. */
  times?: number;
  rest?: number;
  weight?: number;
  heavy?: boolean;
  /** Could happen in any run at all, so each run leaves some of these out. */
  common?: boolean;
  /** It is about something happening right now: when it can be dealt, it nearly always is. */
  now?: boolean;
  text: CardText;
  choices: readonly CardChoice[];
}
/** New words for a card whose rules live in v12's code: the text of each outcome, in the order the code has them. */
export interface Retold {
  title: string;
  at: readonly Moment[];
  heavy?: boolean;
  now?: boolean;
  weight?: number;
  common?: boolean;
  when?: When;
  text: CardText;
  choices: ReadonlyArray<{ label: string; needs?: readonly Fact[]; not?: readonly Fact[]; lean?: Lean | readonly Lean[]; says?: ReadonlyArray<string | readonly string[]>; /** An answer v12 did not have: then it has its own outcomes. */ outcomes?: readonly CardOutcome[] }>;
}

let cards: Record<string, DeckCard> = {};
let retold: Record<string, Retold> = {};
export const deckSize = (): number => Object.keys(cards).length + Object.keys(retold).length;
export const deckIds = (): string[] => [...Object.keys(retold), ...Object.keys(cards)];
export function setDeck(own: readonly DeckCard[], words: Readonly<Record<string, Retold>>): void {
  for (const id of Object.keys(cards)) delete CARDS[id];
  cards = Object.fromEntries(own.map((c) => [c.id, c]));
  retold = { ...words };
  for (const c of own) CARDS[c.id] = compile(c);
}

const holds = (x: { needs?: readonly Fact[]; not?: readonly Fact[] }): boolean => (x.needs ?? []).every(isFact) && !(x.not ?? []).some(isFact);
const HOMES = ['the tarp', 'the lean-to', 'the hut', 'the cabin'];
const vars = (): Record<string, string | number> => {
  const n = rivalsShown(), gone = (S.rivalOrder ?? []).filter((r: { day: number }) => r.day >= S.day).length;
  return { home: S.dugout ? 'the dugout' : HOMES[S.structure] ?? HOMES[0]!, vehicle: vehicle(), n, before: n + Math.max(1, gone) };
};
const tell = (t: string): string => {
  const s = fill(t, vars());
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const words = (t: CardText): string => tell(typeof t === 'string' ? t : (t.find(holds) ?? t[t.length - 1]!).text);

// ---------------------------------------------------------------- what an answer can do besides move a number

/** Fear of the dark outside, by itself: v12 only ever gave it together with the bear. */
export function nightFright(){
  S.conditions.nightFright.active = true;
  S.conditions.nightFright.quietDays = 0;
  pushModifier('nightFright', '🌑 Night Fright', 'The dark outside camp doesn\'t feel neutral anymore. It fades after a run of quiet nights.', 'neg');
}
const GOOD_LIGHT = 'goodLight';
const DOES = {
  nightFright,
  axeBreaks(): void { if (hasKit('axe') && !S.chains.axeHandle){ S.chains.axeHandle = { day: S.day }; S.gear.axe = 0; } },
  roofTorn(): void { if (!S.chains.roof) S.chains.roof = { day: S.day }; },
  fireOut(): void { S.fireH = 0; },
  rackTorn(): void { if (S.rackTier > 0) S.rackTier = 0; else if (meatCount() > 0) takeMeat(3); },
  goodLight(): void { S.goodLight = true; pushModifier(GOOD_LIGHT, 'Good light', 'The next job outside costs you half.', 'pos', 2); },
  berryEye(): void { S.berryEye = true; },
  cameraOff(): void { S.confessedToday = true; S.cameraOffUntil = S.day + 2; },
  halfRations(): void { S.halfUntil = S.day + 3; pushModifier('halfRations', 'Half of everything', 'A meal takes half the meat, and you wake with less in you. Three days of it.', 'neg', 4); },
};

export function applyFx(fx: Fx | undefined, notes?: string[]): void {
  if (!fx) return;
  if (fx.hours) tickHours(fx.hours, S.loc !== 'camp');
  for (const k of ['morale', 'stress', 'warmth', 'thirst', 'wet'] as const) if (fx[k]) S[k] = clamp(S[k] + fx[k]!);
  if (fx.food) S.hunger = clamp(S.hunger + fx.food);
  // A card can hurt. Only the bear and the ice can kill.
  if (fx.health) S.health = Math.max(1, clamp(S.health + fx.health));
  if (fx.energy) S.energy = Math.max(0, Math.min(S.maxEnergy, S.energy + fx.energy));
  if (fx.will) resolveDelta(fx.will, notes);
  if (fx.meat && fx.meat > 0) addMeat(fx.meat, 'scavenge');
  if (fx.meat && fx.meat < 0){ const fresh = takeMeat(Math.min(-fx.meat, meatCount())); if (-fx.meat > fresh) takeSmoked(-fx.meat - fresh); }
  if (fx.berries) addBerries(fx.berries);
  if (fx.firewood) S.stock.firewood = Math.max(0, S.stock.firewood + fx.firewood);
  if (fx.logs) S.stock.wood = Math.max(0, S.stock.wood + fx.logs);
  if (fx.tinder) S.tinder += fx.tinder;
  if (fx.water) S.water = Math.max(0, Math.min(waterCap(), S.water + fx.water));
  if (fx.tomorrow) S.tomorrow = (S.tomorrow || 0) + fx.tomorrow;
  if (fx.sick) makeSick(fx.sick);
  if (fx.hurt && !S.injury){ S.injury = { type: fx.hurt, days: 3 }; S.tot.injuries++; }
  for (const d of fx.does ?? []) DOES[d]();
}
/** The last of the light: v12 waited for full dark, by when nobody is on a trail any more. */
export const lastLight = (): boolean => RULES.oneDeck && S.hour >= darkHour() - 1.5;
/** At dawn, once the new day's energy is known: what yesterday's answers left behind. */
export function deckDawn(): void {
  if (!RULES.oneDeck) return;
  S.goodLight = false;
  removeModifier(GOOD_LIGHT);
  let e = S.tomorrow || 0;
  S.tomorrow = 0;
  if ((S.halfUntil || 0) >= S.day) e -= 10;
  if (e) S.energy = Math.max(0, Math.min(S.maxEnergy, S.energy + e));
  if ((S.cameraOffUntil || 0) >= S.day) S.confessedToday = true;
}
/** "Use it": the next job out of doors, once. */
export const goodLightMul = (tags: string): number => (RULES.oneDeck && S.goodLight && /[ow]/.test(tags) ? 0.5 : 1);
export function goodLightSpent(outdoor: boolean, h: number): void {
  if (RULES.oneDeck && S.goodLight && outdoor && h > 0){ S.goodLight = false; removeModifier(GOOD_LIGHT); }
}
/** Meat a cooked meal takes: half while he is making it last. */
export const mealMeat = (n: number): number => (RULES.oneDeck && (S.halfUntil || 0) >= S.day ? Math.ceil(n / 2) : n);

// ---------------------------------------------------------------- a card of ours, in the shape v12's engine plays

const leanOf = (l: Lean | readonly Lean[] | undefined): Record<string, number> => Object.fromEntries((l === undefined ? [] : typeof l === 'string' ? [l] : l).map((k) => [k, 1]));
function answer(ch: CardChoice){
  return {
    label: ch.label, tagDeltas: leanOf(ch.lean), can: () => holds(ch),
    outcomes: () => {
      const can = ch.outcomes.filter(holds), all = can.reduce((a, o) => a + o.p, 0) || 1;
      return can.map((o) => ({ p: o.p / all, text: tell(o.text), effects: (notes: string[]) => applyFx(o.fx, notes) }));
    },
  };
}
function compile(c: DeckCard){
  return {
    id: c.id, title: c.title, weight: c.weight ?? 2, cooldown: c.rest ?? 6,
    trigger: () => RULES.oneDeck && !S.over && fits(c.when) && (!c.stress || (S.stress >= c.stress[0] && S.stress <= c.stress[1]))
      && (!c.after || c.after.includes(S.lastAct)) && timesSeen(c.id) < (c.times ?? 1),
    get scene(){ return words(c.text); },
    choices: c.choices.map(answer),
  };
}
const timesSeen = (id: string): number => (S.cardHistory ?? []).filter((c: { id: string }) => c.id === id).length;

/** One answer of a card: v12's, or one of ours added to it. */
export function choiceOf(card: any, i: number): any {
  const own = retelling(card.id)?.choices[i];
  return card.choices[i] ?? (own?.outcomes ? answer({ label: own.label, lean: own.lean, needs: own.needs, not: own.not, outcomes: own.outcomes }) : undefined);
}
export const answersOf = (card: any): number[] => [...Array(Math.max(card.choices.length, retelling(card.id)?.choices.length ?? 0)).keys()].filter((i) => canAnswer(card, i));

/** v12's own cards in our words. Null when the switch is off or the card has none. */
export const retelling = (id: string): Retold | null => (RULES.oneDeck ? retold[id] ?? null : null);
export const sceneOf = (card: any): string => { const r = retelling(card.id); const first = r ? words(r.text) : card.scene; return hasVoice() ? cardWords(card.id, first, timesSeen(card.id) > 0) : first; };
export const titleOf = (card: any): string => retelling(card.id)?.title ?? card.title ?? '';
export const labelOf = (card: any, i: number): string => { const r = retelling(card.id)?.choices[i]; return tell(r ? r.label : choiceOf(card, i).label); };
/** Whether an answer can be given at all: no mace, no line about the mace. */
export const canAnswer = (card: any, i: number): boolean => { const r = retelling(card.id)?.choices[i]; return r ? holds(r) : choiceOf(card, i).can ? choiceOf(card, i).can() : true; };
export function saidOf(card: any, choice: number, outcome: number): string | null {
  const s = retelling(card.id)?.choices[choice]?.says?.[outcome];
  if (s === undefined) return null;
  return tell(typeof s === 'string' ? s : variant(s));
}
export const leanFor = (card: any, i: number): Record<string, number> => { const r = retelling(card.id)?.choices[i]; return r?.lean ? leanOf(r.lean) : choiceOf(card, i).tagDeltas; };

// ---------------------------------------------------------------- the dealing

const nowAt = (): number => S.day * 24 + S.hour;
/** What this run will not see. Decided once, so that two runs never tell the same small stories. */
function leftOut(): readonly string[] {
  return (S.deckOut ??= deckIds().filter((id) => placeOf(id)!.common && rand() < TUNING.deck.leaveOut));
}
const placeOf = (id: string): { at: readonly Moment[]; heavy?: boolean; now?: boolean; weight?: number; common?: boolean } | null => cards[id] ?? retold[id] ?? null;

/** The card for this moment, or null: mostly null. */
function draw(moment: Moment): any | null {
  const T = TUNING.deck;
  if (S.over || S.day < T.fromDay || (S.cardsToday || 0) >= TUNING.cards.maxPerDay) return null;
  const since = nowAt() - (S.lastCardHour ?? -99);
  if (since < TUNING.cards.minGapHours) return null;
  if (toothDue()){ S.chains.tooth.asked = S.day; return CARDS.brokenTooth; }
  const out = leftOut();
  const can = deckIds().filter((id) => !out.includes(id)).map((id) => CARDS[id]).filter((c) => {
    if (!c || (RULES.toothCure && c.id === 'brokenTooth')) return false;
    const where = placeOf(c.id)!;
    if (!where.at.includes(moment) || (where.heavy && S.heavyDay === S.day)) return false;
    if (S.cardsFiredOnce[c.id] || S.day < (S.cardCooldowns[c.id] || 0)) return false;
    if (retold[c.id]?.when && !fits(retold[c.id]!.when)) return false;
    return !!c.trigger();
  });
  if (!can.length) return null;
  const urgent = can.filter((c) => placeOf(c.id)!.now), from = urgent.length ? urgent : can;
  // The longer nothing has happened, the likelier something does.
  const chance = urgent.length ? T.now : T.chance[moment] + Math.max(0, since - T.quietHours) * T.perQuietHour;
  if (rand() > chance) return null;
  const w = (c: any): number => placeOf(c.id)!.weight ?? c.weight;
  let r = rand() * from.reduce((a, c) => a + w(c), 0), chosen = from[0];
  for (const c of from){ r -= w(c); if (r <= 0){ chosen = c; break; } }
  return chosen;
}
function book(card: any): void {
  S.cardsToday = (S.cardsToday || 0) + 1;
  S.cardCooldowns[card.id] = S.day + (card.cooldown || 3);
  if (card.oncePerRun) S.cardsFiredOnce[card.id] = true;
  if (placeOf(card.id)?.heavy) S.heavyDay = S.day;
  S.lastCardHour = nowAt();
}
/** At the end of the night: a card in the dark, before the morning. The morning waits behind it. */
export function dealNight(notes: string[]): boolean {
  if (!RULES.oneDeck) return false;
  const card = draw('night');
  if (!card) return false;
  book(card);
  S.morning = notes;
  S.cardHour = TUNING.deck.nightHours[Math.floor(rand() * TUNING.deck.nightHours.length)];
  showCard(card);
  return true;
}
/** Nothing is on the screen: the morning that was waiting, or perhaps a card. True if it showed something. */
export function deckCheck(): boolean {
  if (!RULES.oneDeck || !S || S.over) return false;
  if (S.morning){
    const notes = S.morning;
    S.morning = null; S.cardHour = null;
    showNightModal(notes);
    return true;
  }
  const was = S.quiet, now = nowAt();
  // Time has to have passed: opening and closing things never deals a card.
  if (was && now <= was.at) return false;
  S.quiet = { at: now, loc: S.loc, day: S.day };
  if (!was) return false;
  let moment: Moment = 'job';
  if (S.day !== was.day) moment = 'wake';
  else if (S.loc !== was.loc) moment = 'arrive';
  else if (S.hour >= darkHour() && S.duskCardDay !== S.day){ moment = 'dusk'; S.duskCardDay = S.day; }
  const card = draw(moment);
  if (!card) return false;
  book(card);
  showCard(card);
  return true;
}
export const deckCard = (id: string) => CARDS[id];
/** Puts one card on the table, whatever the day: for the tests and the pictures. */
export function dealCard(id: string){ if (CARDS[id] && !S.over) showCard(CARDS[id]); }
