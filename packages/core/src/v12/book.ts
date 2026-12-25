// The book: every line the game can say, handed in by packages/content, each with when it may be used.
// The picker keeps the promises the brief makes (10.3): a line only when it is true, never the same line twice
// inside twelve days, and no morning that opens on the same word as the last two. Not in v12.

import { ambientTempC } from './cost.ts';
import { isFact, seasonNow, type Fact, type Season } from './facts.ts';
import { rand } from './runtime.ts';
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
export function setBook(next: Book): void { book = next; }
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
    return all;
  });
}
export interface SayOptions {
  vars?: Readonly<Record<string, string | number>>;
  /** Opening words it may not start with. */
  notOpening?: readonly string[];
}
/** One line that is true now and has not been said for twelve days, or null. Remembers what it said. */
export function sayLine(name: string, options: SayOptions = {}): string | null {
  const said: Record<string, number> = (S.said ??= {});
  const can = pool(name).filter((l) => (said[l.id] === undefined || S.day - said[l.id]! >= REST_DAYS) && fits(l.when)
    && !(options.notOpening ?? []).includes(firstWord(l.text)));
  if (!can.length) return null;
  const total = can.reduce((a, l) => a + pointed(l.when), 0);
  let r = rand() * total, chosen = can[0]!;
  for (const l of can){ r -= pointed(l.when); if (r <= 0){ chosen = l; break; } }
  said[chosen.id] = S.day;
  return fill(chosen.text, options.vars);
}
export { firstWord };
