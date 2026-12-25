// What a run said to the player, line by line, the way a reader meets it: the strip, the mornings, the cards, the
// scenes and every other page. Labels on buttons, and the windows you work in (which snare, which line, what to take),
// are furniture and not counted.
import { isFact, readScene, type Fact } from '@tapout/core';
import type { Told } from './parity/lockstep.ts';

export interface Line { day: number; on: string; text: string }
export const plainText = (html: string): string => html.replace(/<button[\s\S]*?<\/button>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
/** The windows a job is done in. */
const WINDOWS = /^(Lines & net|The trapline|Set a snare|Set a fishing line|Cut a hole|Fish the ice|Move|Weave a gill net|Weaving|The pack|Kit)/;

export function linesOf(told: readonly Told[]): Line[] {
  const out: Line[] = [];
  for (const t of told){
    if (t.on === 'strip'){ out.push({ day: t.day, on: 'strip', text: plainText(t.text) }); continue; }
    const scene = readScene(t.text);
    if (scene){ for (const l of scene.lines) out.push({ day: t.day, on: scene.kind === 'morning' ? 'morning' : `${scene.kind} ${scene.id}`, text: plainText(l.text) }); continue; }
    const title = plainText(t.text.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? '').replace(/^[^\p{L}]+/u, '');
    if (WINDOWS.test(title)) continue;
    const bits = t.text.match(/<li[^>]*>[\s\S]*?<\/li>|<p[^>]*>[\s\S]*?<\/p>|<div class="wsub[\s\S]*?<\/div>/g) ?? (t.text.includes('<') ? [] : [t.text]);
    for (const b of bits){ const text = plainText(b); if (text) out.push({ day: t.day, on: title || 'typed', text }); }
  }
  return out;
}
export const wordsIn = (t: string): number => t.split(/\s+/).filter(Boolean).length;
/** Lines long enough to notice. "Too soon" is an answer, not a line. */
export const noticed = (lines: readonly Line[]): Line[] => lines.filter((l) => wordsIn(l.text) >= 6);
const same = (t: string): string => t.replace(/[+−-]?\d+([.,:]\d+)?/g, '#');
/** The share of lines he has met before in this run. */
export function repeatShare(lines: readonly Line[]): number {
  const n = noticed(lines);
  return n.length ? 1 - new Set(n.map((l) => same(l.text))).size / n.length : 0;
}
export function repeats(lines: readonly Line[], within = 12): Array<{ text: string; on: string; days: [number, number] }> {
  const last = new Map<string, number>(), out: Array<{ text: string; on: string; days: [number, number] }> = [];
  for (const l of noticed(lines)){
    const k = same(l.text), was = last.get(k);
    if (was !== undefined && l.day - was < within) out.push({ text: l.text, on: l.on, days: [was, l.day] });
    last.set(k, l.day);
  }
  return out;
}

/** Words that may only be used once the thing is really there. */
const THINGS: ReadonlyArray<readonly [RegExp, readonly Fact[]]> = [
  [/\bBetty\b/, ['betty', 'jayGone']], [/\bRoger\b/, ['roger']], [/\bthe marten\b/i, ['marten', 'raided']], [/\bwolverine\b/i, ['wolverine', 'raided', 'bigKill', 'bow']],
  [/\b(the|your) chair\b/i, ['chair']], [/\b(the|your) table\b/i, ['table']], [/\b(the bunk|your (bunk|bed))\b/i, ['bed', 'moss', 'leanTo', 'hut', 'timber', 'dugout']],
  [/(?<!over )\b(the|your) stove\b/i, ['stove']], [/\b(the|your) rack\b/i, ['rack']], [/\b(the|your) cache\b/i, ['cache', 'food']], [/\b(the|your) flute\b/i, ['flute']],
  [/\b(the|your) walls\b/i, ['leanTo', 'hut', 'timber', 'dugout']], [/\b(the|your) (snares|wires|trapline)\b/i, ['everSnares']], [/\b(the|your) bow\b/i, ['bow']], [/\b(the|your) (axe)\b/i, ['axe', 'axeBroken']],
  [/\b(the|your) net\b/i, ['net']], [/\b(the|your) (mace|can)\b/i, ['mace']], [/\b(the|your) pot\b/i, ['pot']],
  [/\bon the ice\b|\bthrough the ice\b|\bhole in the ice\b/i, ['snowed', 'lakeIce']], [/\b(the|a) snow\b/i, ['snowed', 'frost']],
];
/** What a line talks about that isn't there. */
export function untrue(text: string): string[] {
  const t = plainText(text);
  // A thing may be named while it is being lost.
  if (/\b(gone|down|torn|taken apart|took the|had the frame|kindling)\b/.test(t) && /\b(rack|net|cache|snares?|wires?)\b/.test(t)) return [];
  return THINGS.filter(([word, any]) => word.test(t) && !any.some((f) => isFact(f))).map(([word]) => word.source);
}
/** A man in the line who isn't the player. */
const OTHER = /\b(father|dad|marten|Roger|raven|medic|waiter|man|men|boy|uncle|neighbour|Tomas|brother|bear|bull|moose|doctor|pilot|cook|somebody|someone|king|fool|teacher|grandfather)\b/i;
/** What is wrong with a line, whoever wrote it. */
export function wrongWith(text: string): string[] {
  const t = plainText(text), out: string[] = [];
  if (/\p{Extended_Pictographic}/u.test(t)) out.push('emoji');
  if (/[—–]/.test(t)) out.push('long dash');
  if (/ - /.test(t)) out.push('a dash with spaces');
  if (/\d[.,]\d/.test(t) && !/\d,\d{3}\b/.test(t)) out.push('decimal');
  if (/verdict:|\bBMI\b|\bresolve\b|\bundefined\b|\bNaN\b|\{\w+\}/i.test(t)) out.push('machine word');
  if (/\b(the|a) (the|a|an)\b/i.test(t)) out.push('two articles');
  if (/\b(he|his|him|himself|he's|he'd|he'll)\b/i.test(t) && !OTHER.test(t)) out.push('he');
  if (/\b(update|version|chat|bug|playtest)\b/i.test(t)) out.push('about the making of it');
  return out;
}
