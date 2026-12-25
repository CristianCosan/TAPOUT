// The book: every line the game can say, handed in by packages/content, each with when it may be used.
// The picker keeps the promises the brief makes (10.3): a line only when it is true, never the same line twice
// inside twelve days, and no morning that opens on the same word as the last two. Not in v12.

import { ambientTempC } from './cost.ts';
import { isFact, seasonNow, type Fact, type Season } from './facts.ts';
import { rand } from './runtime.ts';
import { RULES } from './rules.ts';
import { S } from './state.ts';

export interface When {
  /** First and last day it may be said. */
  from?: number;
  to?: number;
  /** Noon temperature today: at least, at most. */
  above?: number;
  below?: number;
  /** Hour of the day: from, to (wraps past midnight). */
  hours?: readonly [number, number];
  season?: readonly Season[];
  weather?: readonly string[];
  will?: readonly [number, number];
  morale?: readonly [number, number];
  loc?: readonly string[];
  has?: readonly Fact[];
  not?: readonly Fact[];
}
export interface Line {
  id: string;
  text: string;
  when?: When;
  /** The words on the button, where the line answers a choice. */
  label?: string;
  /** How much this mattered, where several are picked at once. Default 1. */
  weight?: number;
  /** A recording of it. */
  clip?: string;
}
export type Book = Readonly<Record<string, readonly Line[]>>;

/** Days before the same line may come back. */
export const REST_DAYS = 12;

let book: Book = {};
let ours: Set<string> | null = null;
export function setBook(next: Book): void { book = next; ours = null; }
/** Whether a sentence is one of ours already. */
export const inBook = (text: string): boolean => (ours ??= new Set(Object.values(book).flat().map((l) => l.text))).has(text);
export function pool(name: string): readonly Line[] { return book[name] ?? []; }

export function fits(w: When | undefined): boolean {
  if (!w) return true;
  if (w.from !== undefined && S.day < w.from) return false;
  if (w.to !== undefined && S.day > w.to) return false;
  if (w.above !== undefined && ambientTempC(false) < w.above) return false;
  if (w.below !== undefined && ambientTempC(false) > w.below) return false;
  if (w.hours){
    const h = ((S.hour % 24) + 24) % 24, [a, b] = w.hours;
    if (a <= b ? h < a || h >= b : h < a && h >= b) return false;
  }
  if (w.season && !w.season.includes(seasonNow())) return false;
  if (w.weather && !w.weather.includes(S.weather)) return false;
  if (w.will && (S.resolve < w.will[0] || S.resolve > w.will[1])) return false;
  if (w.morale && (S.morale < w.morale[0] || S.morale > w.morale[1])) return false;
  if (w.loc && !w.loc.includes(S.loc)) return false;
  if (w.has && !w.has.every(isFact)) return false;
  if (w.not && w.not.some(isFact)) return false;
  return true;
}
/** How particular a line is: the more it asks for, the likelier it is to be the right one today. */
const pointed = (w: When | undefined): number => (w ? 1 + (w.has?.length ?? 0) * 1.5 + Object.keys(w).length * 0.5 : 1);
const firstWord = (t: string): string => (t.match(/[A-Za-z']+/)?.[0] ?? '').toLowerCase();

export function fill(text: string, vars: Readonly<Record<string, string | number>> = {}): string {
  return text.replace(/\{(\w+)\}/g, (all, key: string) => {
    if (key in vars) return String(vars[key]);
    if (key === 'day') return String(S.day);
    const low = key.charAt(0).toLowerCase() + key.slice(1);
    if (low !== key && low in vars){ const t = String(vars[low]); return t.charAt(0).toUpperCase() + t.slice(1); }
    return all;
  });
}
export interface SayOptions {
  vars?: Readonly<Record<string, string | number>>;
  /** Opening words it may not start with. */
  notOpening?: readonly string[];
  /** For the few words that may be said as often as they are needed. */
  again?: boolean;
  /** Never a second time in one run. */
  once?: boolean;
}
/** Words have dice of their own, so rewriting a line never changes what happens in a run. */
export function wordDice(name: string): number {
  if (!RULES.oneVoice) return rand();
  S.wordSeed ??= Math.floor(rand() * 1e9);
  let h = (S.wordSeed ^ Math.imul(Object.keys(S.said ?? {}).length + 1, 0x9e3779b1)) >>> 0;
  for (const c of `${name}|${S.day}|${Math.round(S.hour * 60)}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** One line that is true now and has not been said for twelve days, or null. Remembers what it said. */
export function sayLine(name: string, options: SayOptions = {}): string | null {
  const said: Record<string, number> = (S.said ??= {});
  const all = pool(name).filter((l) => (options.again || said[l.id] === undefined || (!options.once && S.day - said[l.id]! >= REST_DAYS)) && fits(l.when)
    && !(options.notOpening ?? []).includes(firstWord(l.text)));
  if (!all.length) return null;
  // What he hasn't heard at all comes before what he has only not heard lately.
  const fresh = all.filter((l) => said[l.id] === undefined), can = fresh.length ? fresh : all;
  const total = can.reduce((a, l) => a + pointed(l.when), 0);
  let r = wordDice(name) * total, chosen = can[0]!;
  for (const l of can){ r -= pointed(l.when); if (r <= 0){ chosen = l; break; } }
  said[chosen.id] = S.day;
  return fill(chosen.text, options.vars);
}
export { firstWord };
