// The writing, checked by playing it (brief 10): two hundred whole runs, every line they say to the player, and what is
// wrong with any of them. Fails on a line heard twice inside twelve days, a "he" that means the player, an emoji, a long
// dash, a decimal, a machine's word, a thing that isn't there, a morning that goes on too long or starts like the last
// two, and on any sentence of v12's that nobody has written a line for.
import { beforeAll, describe, expect, it } from 'vitest';
import { TAPOUT_RULES, untold } from '@tapout/core';
import { BOOK, CAST, DECK, RETOLD } from '@tapout/content';
import { runSolo, watchFacts } from './parity/lockstep.ts';
import { linesOf, noticed, plainText, repeats, repeatShare, untrue, wordsIn, wrongWith } from './told.ts';

const RUNS = 200;
const found = { again: [] as string[], wrong: new Set<string>(), untrue: new Set<string>(), long: [] as string[], opening: [] as string[], untold: [] as string[], shares: [] as number[], heard: 0 };

beforeAll(() => {
  watchFacts(untrue);
  for (let i = 0; i < RUNS; i += 1) {
    const { told } = runSolo({ seed: `text-${i}` }, { days: 70, persona: (['skilled', 'competent', 'survivor', 'random'] as const)[i % 4]! }, TAPOUT_RULES, CAST);
    const lines = linesOf(told);
    found.heard += noticed(lines).length;
    found.shares.push(repeatShare(lines));
    for (const r of repeats(lines)) found.again.push(`run ${i}, days ${r.days.join(' and ')}, ${r.on}: ${r.text}`);
    for (const l of lines) for (const w of l.on.startsWith('scene') && /^(He|Dan) /.test(l.text) ? [] : wrongWith(l.text)) found.wrong.add(`${w} (${l.on}): ${l.text}`);
    for (const t of told) if (t.untrue?.length) found.untrue.add(`day ${t.day}, ${t.untrue.join(' ')}: ${plainText(t.text).slice(0, 240)}`);
    const mornings = new Map<number, string[]>();
    for (const l of lines) if (l.on === 'morning') mornings.set(l.day, [...(mornings.get(l.day) ?? []), l.text]);
    const first = [...mornings.values()].map((m) => m[0]!.match(/[A-Za-z']+/)?.[0].toLowerCase());
    first.forEach((w, k) => { if (k >= 2 && w === first[k - 1] && w === first[k - 2]) found.opening.push(`run ${i}, morning ${k + 1}: ${w}`); });
    for (const [day, m] of mornings) if (m.reduce((a, t) => a + wordsIn(t), 0) > 60 || m.length > 3) found.long.push(`run ${i}, day ${day}: ${m.join(' / ')}`);
  }
  found.untold = [...untold];
  watchFacts(null);
}, 300_000);

describe(`every line of ${RUNS} runs`, () => {
  it('says plenty', () => expect(found.heard).toBeGreaterThan(RUNS * 60));
  it('never says a line twice inside twelve days', () => expect(found.again).toEqual([]));
  it('repeats itself in far fewer than fifteen lines in a hundred', () => expect(Math.max(...found.shares)).toBeLessThan(0.15));
  it('has no emoji, no long dash, no decimal, no machine\'s word, and no "he" who is the player', () => expect([...found.wrong]).toEqual([]));
  it('never names a thing that isn\'t there', () => expect([...found.untrue]).toEqual([]));
  it('keeps a morning to three lines and sixty words', () => expect(found.long).toEqual([]));
  it('never opens three mornings with the same word', () => expect(found.opening).toEqual([]));
  it('has a line of its own for everything v12 says', () => expect(found.untold).toEqual([]));
});

describe('the book itself', () => {
  const all = Object.entries(BOOK).flatMap(([pool, lines]) => lines.map((l) => ({ pool, l })));
  it('gives every line its own name', () => {
    const seen = new Map<string, string>(), twice: string[] = [];
    for (const { pool, l } of all.filter((x) => !/^(end|win|later)\./.test(x.pool))) { if (seen.has(l.id)) twice.push(`${l.id} in ${seen.get(l.id)} and ${pool}`); seen.set(l.id, pool); }
    expect(twice).toEqual([]);
  });
  it('never writes the same line twice', () => {
    const texts = new Map<string, number>();
    for (const { l } of all) if (wordsIn(l.text) >= 6) texts.set(l.text, (texts.get(l.text) ?? 0) + 1);
    expect([...texts].filter(([, n]) => n > 1).map(([t]) => t)).toEqual([]);
  });
  it('has no emoji, long dash, decimal or player called "he", except the one sentence on the end card', () => {
    const wrong = all.filter(({ pool }) => pool !== 'end.who').flatMap(({ pool, l }) => wrongWith(l.text.replace(/\{\w+\}/g, 'one')).map((w) => `${pool}, ${w}: ${l.text}`));
    expect(wrong).toEqual([]);
  });
  it('is long enough', () => {
    const n = (...pools: string[]): number => all.filter(({ pool }) => pools.some((p) => pool === p || pool.startsWith(`${p}.`))).length;
    expect(n('morning')).toBeGreaterThanOrEqual(160);
    expect(n('dream')).toBeGreaterThanOrEqual(70);
    expect(n('place')).toBeGreaterThanOrEqual(140);
    expect(n('sit')).toBeGreaterThanOrEqual(70);
    expect(n('marten.watch', 'marten.first', 'joke', 'raid.marten', 'raid.again')).toBeGreaterThanOrEqual(35);
  });
  it('has nothing wrong with its cards', () => {
    const wrong: string[] = [];
    const walk = (x: unknown): void => {
      if (typeof x === 'string'){ if (wordsIn(x) > 2) wrong.push(...wrongWith(x.replace(/\{\w+\}/g, 'one')).map((w) => `${w}: ${x}`)); }
      else if (x && typeof x === 'object') Object.values(x).forEach(walk);
    };
    walk(DECK); walk(RETOLD);
    expect(wrong).toEqual([]);
  });
});
