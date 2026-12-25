// One voice (oneVoice; brief 10): every sentence v12 writes for itself goes through here on its way to the player.
// v12's words stay as they are in v12's code. This matches each one to a pool of new lines from packages/content
// and says one that is true today and has not been said for twelve days, or nothing at all. A night's worth of
// notes becomes one short morning: something about yesterday or the night, something about you, something about
// the day. What was won and lost stands under it as marks, not as sentences. Not in v12.

import { REST_DAYS, fill, firstWord, inBook, pool, sayLine, wordDice } from './book.ts';
import { clamp, hh } from './helpers.ts';
import { gauge } from './outcome.ts';
import { RULES } from './rules.ts';
import { rand } from './runtime.ts';
import { showScene, type SceneLine } from './scene.ts';
import { S } from './state.ts';
import { TUNING } from './tuning.ts';

export type Slot = 'night' | 'you' | 'day';
export interface Telling {
  /** v12's sentence, without its picture and tags. Named groups become {words} in the line. */
  is: RegExp;
  /** The pool that says it instead. None: it is not said. */
  say?: string;
  /** The pool once it has gone on for `after` mornings (default 4). */
  long?: string;
  after?: number;
  /** Which of the morning's three places it belongs in, and how badly it wants it (default 20). 80 and up must be heard. */
  slot?: Slot;
  rank?: number;
  /** One or two words under the morning, for something that is now broken or gone. */
  mark?: string;
  /** A short fixed answer to a click that did nothing. */
  as?: string;
  /** Already in the right voice: say it as it is. */
  keep?: true;
}

let tellings: readonly Telling[] = [];
/** v12's sentences nobody has written a telling for, so a test can name them. */
export const untold = new Set<string>();
export function setVoice(next: readonly Telling[]): void { tellings = next; untold.clear(); }
export const hasVoice = (): boolean => RULES.oneVoice && tellings.length > 0;

const OURS: Telling = { is: /^/, keep: true, slot: 'you', rank: 40 };
/** v12's sentence as words: no tags, no pictures in front. */
export const bare = (msg: string): string => msg.replace(/<[^>]+>/g, '').replace(/^[^\p{L}\p{N}"'−-]+/u, '').trim();
const worded = (v: Record<string, string>): Record<string, string> => Object.fromEntries(Object.entries(v).filter(([, t]) => t !== undefined).map(([k, t]) => [k, /^\d+$/.test(t) ? numberWord(Number(t)) : t]));
function find(msg: string): { t: Telling; vars: Record<string, string>; text: string } | null {
  const text = bare(msg);
  for (const t of tellings){ const m = t.is.exec(text); if (m) return { t, vars: worded({ ...m.groups }), text }; }
  // Some of the rules already speak from our own book.
  if (inBook(text)) return { t: OURS, vars: {}, text };
  untold.add(text);
  return null;
}
/** What the strip under the picture says, or null for nothing. A card's answer has had a page of its own. */
export function retell(msg: string): string | null {
  if (!hasVoice()) return msg;
  if (/^(🎴|🌊)/u.test(msg)) return null;
  const hit = find(msg);
  if (!hit) return bare(msg);
  if (hit.t.keep) return hit.text;
  if (hit.t.as) return fill(hit.t.as, hit.vars);
  // A job done for the hundredth time gets a word or two, or none: the picture and the numbers show it.
  return hit.t.say ? sayLine(hit.t.say, { vars: hit.vars, once: true }) ?? sayLine(`${hit.t.say}.short`, { vars: hit.vars, again: true }) : null;
}

/** Straight onto the strip, already in our own words. */
export function tell(text: string | null, cls = 'good'): void {
  if (!text) return;
  S.log.unshift({ msg: text, cls, t: `D${S.day} ${hh(S.hour)}` });
  if (S.log.length > 90) S.log.pop();
}
/** The words on a page that stops him: ours if there are any left that are true, a short version once they have all been said lately, else v12's. */
export function page(pool: string, old: string, vars: Record<string, string | number> = {}): string {
  if (!hasVoice()) return old;
  const v = worded(Object.fromEntries(Object.entries(vars).map(([k, t]) => [k, String(t)])));
  return sayLine(pool, { vars: v }) ?? sayLine(`${pool}.short`, { vars: v, again: true }) ?? sayLine(pool, { vars: v, again: true }) ?? old;
}
const lately = (key: string): boolean => { const said: Record<string, number> = (S.said ??= {}); return said[key] !== undefined && S.day - said[key]! < REST_DAYS; };
/** A card that comes again comes in other words. The first in its pool is the one he met first. */
export function cardWords(id: string, first: string, met: boolean): string {
  const name = `card.${id}`, own = pool(name)[0];
  if (!own) return first;
  if (met) return page(name, first);
  (S.said ??= {})[own.id] = S.day;
  return first;
}
/** One of several ways to say the same thing: one he hasn't heard lately, if there is one. */
export function variant(list: readonly string[]): string {
  if (!hasVoice()) return list[Math.floor(rand() * list.length)]!;
  const free = list.filter((t) => !lately(`t:${t}`)), from = free.length ? free : list;
  const t = from[Math.floor(wordDice('variant') * from.length)]!;
  S.said[`t:${t}`] = S.day;
  return t;
}
/** An answer he has had lately is not told a second time in the same words. */
export function answer(text: string): string {
  if (!hasVoice()) return text;
  if (lately(`t:${text}`)) return page('out.again', text);
  S.said[`t:${text}`] = S.day;
  return text;
}
/** The pieces he hasn't used on the camera for twelve days, or what is left. */
export function unsaid(pieces: readonly string[]): string[] {
  const said: Record<string, number> = (S.said ??= {});
  return pieces.filter((p) => said[`cam:${p}`] === undefined || S.day - said[`cam:${p}`]! >= REST_DAYS);
}
export function nowSaid(...pieces: string[]): void {
  const said: Record<string, number> = (S.said ??= {});
  for (const p of pieces) said[`cam:${p}`] = S.day;
}

/** A line from a pool, on the strip, if there is one left. */
export const tellLine = (pool: string): void => tell(sayLine(pool, { once: true }), 'sys');
/** A sentence of v12's in our spelling. */
export const ourWay = (text: string): string => { const t = tellings.find((x) => x.as && x.is.test(text)); return t ? t.as! : text; };

/** What was done today, kept for the morning after, because v12 wipes its counters in the night. */
export function closeDay(): void {
  if (!hasVoice()) return;
  const acts = S.acts as Record<string, number>, was = (S._actsAt ?? {}) as Record<string, number>, did: Record<string, number> = {};
  for (const [k, n] of Object.entries(acts)) if (n > (was[k] ?? 0)) did[k] = n - (was[k] ?? 0);
  S.yesterday = { did, meals: S.mealsToday, caught: !!S.anyCatchToday, empties: S._emptyDay === S.day ? S._emptyToday : 0, bed: S.hour, sky: S.weather, away: S.loc !== 'camp', killed: S.lastKillDay === S.day };
  S._actsAt = { ...acts };
  S._nightGauge = gauge();
}

const WORDS_MAX = 60;
const count = (t: string): number => t.split(/\s+/).filter(Boolean).length;
const MARKS = ['meat', 'berries', 'firewood', 'health', 'morale'];

export interface Morning { lines: string[]; changes: Array<{ what: string; n: number }>; marks: string[] }
/** The night's notes as one short morning. */
export function morningOf(notes: readonly string[]): Morning {
  const opened = ((S._opened ??= []) as string[]).slice(-2);
  const heard = ((S._heard ??= {}) as Record<string, { since: number; last: number; told: number }>);
  interface Wish { slot: Slot; rank: number; make: () => string | null }
  const wishes: Wish[] = [], marks: string[] = [], seen = new Set<string>();
  // Only the very first line of a morning has to open differently from the last two mornings'.
  let first = true;
  const speak = (pool: string, vars: Record<string, string> = {}): string | null => sayLine(pool, first ? { vars, notOpening: opened } : { vars });
  for (const n of notes){
    const hit = find(n);
    if (!hit) continue;
    const { t, vars, text } = hit;
    if (t.mark && !marks.includes(t.mark)) marks.push(t.mark);
    if (!t.say && !t.keep && !t.as) continue;
    const key = t.say ?? t.as ?? text;
    if (seen.has(key)) continue;
    seen.add(key);
    const h = heard[key] && S.day - heard[key]!.last <= 1 ? heard[key]! : (heard[key] = { since: S.day, last: S.day, told: heard[key]?.told ?? -9 });
    h.last = S.day;
    const long = !!t.long && S.day - h.since >= (t.after ?? 4);
    let rank = t.rank ?? 20;
    // Something that goes on is not news every morning.
    if (rank < 80 && S.day - h.told < 3) rank -= 30;
    wishes.push({ slot: t.slot ?? 'you', rank, make: () => {
      const line = t.keep ? text : t.say ? speak(long && t.long ? t.long : t.say, vars) : fill(t.as!, vars);
      if (line) h.told = S.day;
      return line;
    } });
  }
  wishes.sort((a, b) => b.rank - a.rank);
  const got: Partial<Record<Slot, string>> = {}, order: Slot[] = ['night', 'you', 'day'];
  // A morning about a trouble is followed by one that isn't, unless the trouble is a bad one.
  const spared = S._youWas === 'trouble';
  const must = wishes.filter((w) => w.rank >= 80), may = wishes.filter((w) => w.rank < 80 && w.rank > 10 && !(spared && w.slot === 'you' && w.rank < 50));
  S._youWas = null;
  const total = (): number => Object.values(got).reduce((a, t) => a + count(t!), 0);
  const put = (slot: Slot, line: string | null): boolean => {
    if (!line || total() + count(line) > WORDS_MAX) return false;
    got[slot] = line; first = false;
    return true;
  };
  // What must be heard takes its own place, or the next free one.
  for (const w of must){
    const slot = !got[w.slot] ? w.slot : order.find((s) => !got[s]);
    if (slot) put(slot, w.make());
  }
  for (const slot of order){
    if (got[slot]) continue;
    for (const w of may.filter((x) => x.slot === slot)) if (put(slot, w.make())){ if (slot === 'you') S._youWas = 'trouble'; break; }
    if (got[slot]) continue;
    // Every fourth day or so, on a morning with no trouble in it, he finds something funny.
    if (slot === 'you' && !must.length && S.day - (S._joked ?? 1) >= 4 && put(slot, speak('joke'))) S._joked = S.day;
    else put(slot, speak(`morning.${slot}`));
  }
  const lines = order.map((s) => got[s]).filter((t): t is string => !!t);
  // Three mornings never start the same way, even when what must be heard starts that way.
  if (opened.length === 2 && opened.every((w) => w === firstWord(lines[0] ?? ''))){
    const other = lines.findIndex((l) => firstWord(l) !== opened[0]);
    if (other > 0) lines.unshift(...lines.splice(other, 1));
  }
  if (lines[0]) S._opened = [...opened, firstWord(lines[0])].slice(-2);
  const before = (S._nightGauge ?? {}) as Record<string, number>, after = gauge();
  const changes = MARKS.filter((k) => k in before).map((what) => ({ what, n: Math.round(after[what]! - before[what]!) }))
    .filter((c) => c.n !== 0 && (c.what !== 'morale' || Math.abs(c.n) >= 4));
  S._nightGauge = null;
  return { lines, changes, marks };
}
export function showMorning(notes: readonly string[]): void {
  const m = morningOf(notes);
  const lines: SceneLine[] = m.lines.map((text) => ({ text }));
  showScene({ kind: 'morning', id: 'morning', title: `Day ${S.day}`, lines, choices: [{ label: 'Get up', onclick: 'hideModal(); afterNightContinue();' }], changes: m.changes, marks: m.marks });
}

/** Coming to a place: the one thing worth saying about it now, on the strip and never in a window. */
export function arrive(loc: string, first: boolean, away: number, news: readonly string[]): void {
  let best: { rank: number; text: string } | null = null;
  for (const n of news){
    const hit = find(n);
    if (!hit || (!hit.t.say && !hit.t.keep)) continue;
    const rank = hit.t.rank ?? 20;
    if (best && best.rank >= rank) continue;
    const text = hit.t.keep ? hit.text : sayLine(hit.t.say!, { vars: hit.vars });
    if (text) best = { rank, text };
  }
  const place = (): string | null => (away >= 3 && loc !== 'camp' ? sayLine('place.back', { vars: { n: numberWord(away) } }) : null) ?? sayLine(`place.${loc}`);
  const text = best && best.rank >= 30 ? best.text : (first ? place() : null) ?? best?.text ?? null;
  tell(text, 'sys');
}
const ONES = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const numberWord = (n: number): string => ONES[Math.round(n)] ?? String(Math.round(n));

/** One night in three or so, and always in a fever. A dream of Mara can cost a mood, never the will to stay. */
export function dreamTonight(): string | null {
  const fever = !!S._dreamFeverFlag;
  if (!fever && rand() > TUNING.dreams.chance) return null;
  const of: string[] = fever ? ['fever'] : ['plain', 'plain', 'mara', 'parents'];
  if (!fever){
    if (S.day <= 6) of.push('life', 'life');
    if (S.hunger < 45) of.push('food', 'food', 'food'); else of.push('food');
    if (S.lastKillDay > 0 && S.day - S.lastKillDay <= 4) of.push('kill', 'kill');
    if (S.lostAnimal && S.day - S.lostAnimal.day <= 6) of.push('lost', 'lost');
    if (S.tot.raids > 0) of.push('marten');
    if (S.winter) of.push('snow');
  }
  const kind = of[Math.floor(rand() * of.length)]!;
  const line = sayLine(`dream.${kind}`) ?? sayLine('dream.plain');
  if (!line) return null;
  if (kind === 'mara') S.morale = clamp(S.morale - TUNING.dreams.mara);
  return `Dream: ${line}`;
}
