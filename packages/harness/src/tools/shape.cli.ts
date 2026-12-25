// npm run shape -- --persona skilled --seeds 150
// The shape of a run, measured: how runs end, the body and the mind day by day, how often the story
// deals a choice, and how much of the text repeats. Then a report card: every target from the master
// brief, what was measured, and whether it is inside.
//   --persona competent | skilled   a first-timer who is careful, or somebody who knows the game
//   --prefix two                    another set of seeds; the targets must hold on both
//   --before                        the rules as they were on 2026-11-21, without the December fixes
//   --off a,b                       switch single rules off to see what each one does
import { KIT_POOL, TAPOUT_RULES, deckIds, type RuleSet } from '@tapout/core';
import { CAST } from '@tapout/content';
import { runSolo } from '../parity/lockstep.ts';

const arg = (name: string, fallback: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? (process.argv[i + 1] ?? fallback) : fallback;
};
const persona = arg('persona', 'skilled') as 'random' | 'survivor' | 'competent' | 'skilled';
const seeds = Number(arg('seeds', '100'));
const prefix = arg('prefix', 'shape');
const DECEMBER = ['energyTargets', 'rareLateRise', 'emptyByDay', 'warmBalance', 'willToStay', 'lastOneStanding', 'rivalDays', 'bearTree', 'goodDays',
  'fearAtDusk', 'killSiteGuests', 'zeroMorale', 'smallAsks', 'toothCure', 'slipByHour', 'coldFromRain', 'gearWears', 'siegeEnds', 'rotNeedsReal'];
const off = process.argv.includes('--before') ? DECEMBER : arg('off', '').split(',').filter(Boolean);
const rules = { ...TAPOUT_RULES, ...Object.fromEntries(off.map((k) => [k, false])) } as RuleSet;
const kit = (KIT_POOL as Array<{ id: string; std?: boolean }>).filter((k) => k.std).map((k) => k.id);

const quantile = (values: number[], q: number): number => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0;
};
const plain = (html: string): string => html.replace(/<button[\s\S]*?<\/button>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const out = (line = ''): void => { process.stdout.write(`${line}\n`); };

interface DayRow { energy: number; health: number; food: number; warmth: number; morale: number; stress: number; will: number; lost: number }
const byDay = new Map<number, DayRow[]>();
const warmth = new Map<number, number[]>();
const ends: Record<string, number> = {};
const cards: Record<string, number> = {};
const lineCounts: Record<string, number> = {};
const endDays: number[] = [], choices: number[] = [], repeats: number[] = [], decisions: number[] = [];
let quietDays = 0, middleDays = 0;
let forced = 0, wavered = 0, cracked = 0, promises = 0, late = 0, days = 0, hurtDays = 0, ill = 0, bigGame = 0, nobodyLeft = 0;

for (let i = 0; i < seeds; i += 1) {
  let today = 0, wav = false, cra = false, sick = false;
  const run = runSolo({ seed: `${prefix}-${i}`, kit }, {
    days: 70, persona,
    onStep: (S) => {
      wav ||= S.resolveState === 'Wavering' || S.resolveState === 'Cracking';
      cra ||= S.resolveState === 'Cracking';
      warmth.set(S.day, [...(warmth.get(S.day) ?? []), S.warmth]);
      if (S.medicalArc) sick = true;
      if (S.day === today) return;
      today = S.day;
      if (S.injury) hurtDays += 1;
      const row = { energy: S.maxEnergy, health: S.health, food: S.hunger, warmth: S.warmth, morale: S.morale, stress: S.stress, will: S.resolve, lost: 100 * (1 - S.weight / S.startWeight) };
      byDay.set(S.day, [...(byDay.get(S.day) ?? []), row]);
    },
  }, rules, CAST);
  const S = run.state;
  const end = run.over ? (run.cause === 'tap' && S.forcedTapout ? 'broke (he makes the call)' : run.cause) : 'still in';
  ends[end] = (ends[end] ?? 0) + 1;
  endDays.push(run.finalDay); decisions.push(run.decisions); days += run.finalDay;
  if (S.forcedTapout) forced += 1;
  if (sick) ill += 1;
  if (S.tot.animalsKilled > 0) bigGame += 1;
  if (run.over && run.cause !== 'win' && run.cause !== 'dead' && S.rivals <= 0) nobodyLeft += 1;
  if (wav) wavered += 1;
  if (cra) cracked += 1;
  promises += (S.promisesFired ?? []).length;
  let dealt = 0;
  const seen: Record<string, number> = {};
  const mine = new Set<string>();
  for (const html of run.transcript) {
    const id = html.match(/resolveCardChoice\('([^']+)'/)?.[1];
    if (id) { dealt += 1; mine.add(id); }
    if (/couldn't make yourself move/.test(html)) late += 1;
    for (const part of html.match(/<li[^>]*>[\s\S]*?<\/li>|<p[^>]*>[\s\S]*?<\/p>/g) ?? []) {
      const text = plain(part).replace(/[−-]?\d+(\.\d+)?/g, '#');
      if (text.split(' ').length >= 6) seen[text] = (seen[text] ?? 0) + 1;
    }
  }
  for (const id of mine) cards[id] = (cards[id] ?? 0) + 1;
  // Days 8 to 20 on which the story had nothing to say.
  const told = new Set((S.cardHistory ?? []).map((c: { day: number }) => c.day));
  for (let d = 8; d <= Math.min(20, run.finalDay - 1); d += 1){ middleDays += 1; if (!told.has(d)) quietDays += 1; }
  choices.push(dealt / run.finalDay);
  const total = Object.values(seen).reduce((a, b) => a + b, 0);
  if (total) repeats.push(1 - Object.keys(seen).length / total);
  for (const [text, n] of Object.entries(seen)) if (n >= 3) lineCounts[text] = (lineCounts[text] ?? 0) + n;
}

const pct = (n: number): string => `${((100 * n) / seeds).toFixed(0)}%`;
out(`${seeds} ${persona} runs, the usual ten${process.argv.includes('--before') ? ', the rules of 21 November' : off.length ? `, without ${off.join(', ')}` : ''}`);
out(`how runs end: ${Object.entries(ends).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${pct(n)}`).join(' · ')}`);
out(`end day: middle ${quantile(endDays, 0.5)}, earliest tenth ${quantile(endDays, 0.1)}, latest tenth ${quantile(endDays, 0.9)} · clicks a day ${(decisions.reduce((a, b) => a + b, 0) / days).toFixed(0)}`);
out(`the mind: wavers in ${pct(wavered)} of runs, cracks in ${pct(cracked)}, makes the call himself in ${pct(forced)} · promises a run ${(promises / seeds).toFixed(2)}`);
out(`story choices a day ${quantile(choices, 0.5).toFixed(2)} · repeated lines ${(100 * quantile(repeats, 0.5)).toFixed(0)}% · late mornings a run ${(late / seeds).toFixed(1)}`);
out();
out('day | runs | max energy | health | food | warmth low/mid/high | morale | stress | will | weight lost');
for (const day of [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28]) {
  const rows = byDay.get(day);
  if (!rows || rows.length < 3) continue;
  const mid = (k: keyof DayRow): string => quantile(rows.map((r) => r[k]), 0.5).toFixed(0);
  const w = warmth.get(day) ?? [];
  out([day, rows.length, mid('energy'), mid('health'), mid('food'), [0.1, 0.5, 0.9].map((q) => quantile(w, q).toFixed(0)).join('/'), mid('morale'), mid('stress'), mid('will'), `${mid('lost')}%`].join(' | '));
}
out();
out(`cards seen, share of runs: ${Object.entries(cards).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${pct(n)}`).join(', ')}`);
out(`never or hardly seen (under 5% of runs): ${deckIds().filter((id) => (cards[id] ?? 0) < seeds * 0.05).map((id) => `${id} ${pct(cards[id] ?? 0)}`).join(', ') || 'none'} · days 8 to 20 without a story card: ${((100 * quietDays) / Math.max(1, middleDays)).toFixed(0)}%`);
out('most repeated lines:');
for (const [text, n] of Object.entries(lineCounts).sort((a, b) => b[1] - a[1]).slice(0, 12)) out(`  ${(n / seeds).toFixed(1)} a run  ${text.slice(0, 130)}`);

// ---------------------------------------------------------------- the report card
type Band = readonly [number, number];
const ENDS: Record<string, Record<string, Band>> = {
  competent: { win: [5, 10], broke: [30, 45], med: [40, 55], end: [14, 19] },
  skilled: { win: [20, 30], broke: [25, 40], med: [40, 55], end: [20, 25] },
};
const CURVES: Record<string, Record<number, Band>> = {
  energy: { 4: [165, 200], 8: [100, 118], 12: [92, 110], 16: [84, 102], 20: [76, 95], 24: [70, 90] },
  morale: { 4: [70, 90], 8: [55, 75], 12: [45, 65], 16: [35, 60], 20: [30, 55], 24: [25, 55] },
  warmth: { 4: [80, 98], 8: [70, 90], 12: [55, 80], 16: [42, 66], 20: [38, 62], 24: [35, 60] },
  will: { 4: [78, 92], 8: [75, 92], 12: [65, 88], 16: [50, 75], 20: [35, 62], 24: [20, 55] },
  lost: { 4: [2, 4], 8: [5, 8], 12: [7, 11], 16: [9, 13], 20: [11, 16], 24: [13, 18] },
};
const target = ENDS[persona];
if (target) {
  let inside = 0, all = 0;
  const check = (label: string, value: number, [lo, hi]: Band, unit = ''): string => {
    all += 1;
    const ok = value >= lo && value <= hi;
    if (ok) inside += 1;
    return `${ok ? 'ok ' : 'OFF'} ${label} ${Number.isInteger(value) ? value : value.toFixed(value < 10 ? 1 : 0)}${unit} (${lo} to ${hi}${unit})`;
  };
  const wins = ends.win ?? 0, losses = Math.max(1, seeds - wins);
  const ofLosses = (n: number): number => Math.round((100 * n) / losses);
  const share = (n: number): number => Math.round((100 * n) / seeds);
  out();
  out('REPORT CARD');
  out(check('wins', share(wins), target.win!, '%'));
  out(check('he breaks and calls, of the losses', ofLosses(ends['broke (he makes the call)'] ?? 0), target.broke!, '%'));
  out(check('the medics, of the losses', ofLosses(ends.med ?? 0), target.med!, '%'));
  out(check('middle end day', quantile(endDays, 0.5), target.end!));
  for (const [key, curve] of Object.entries(CURVES)) {
    const cells: string[] = [];
    for (const [day, band] of Object.entries(curve)) {
      const rows = byDay.get(Number(day));
      if (!rows || rows.length < 10) continue;
      const v = key === 'warmth' ? quantile(warmth.get(Number(day)) ?? [], 0.5) : quantile(rows.map((r) => r[key as keyof DayRow]), 0.5);
      cells.push(check(`day ${day}:`, Math.round(v), band, key === 'lost' ? '%' : ''));
    }
    out(`${key === 'energy' ? 'most energy' : key === 'lost' ? 'weight lost' : key}  ${cells.join('  |  ')}`);
  }
  out(check('story choices a day', Number(quantile(choices, 0.5).toFixed(1)), [1, 2]));
  out(check('repeated lines', Math.round(100 * quantile(repeats, 0.5)), [0, 15], '%'));
  out(check('late mornings a run', Number((late / seeds).toFixed(1)), [0, 2]));
  out(check('days with a sprain', Math.round((100 * hurtDays) / days), [8, 20], '%'));
  out(check('runs with an illness or injury story', share(ill), [35, 50], '%'));
  out(check('runs that take medium or big game', share(bigGame), [35, 50], '%'));
  out(check('lost with nobody left', nobodyLeft, [0, 0]));
  out(`${inside} of ${all} inside. Run it again with --prefix two before you believe it.`);
}
