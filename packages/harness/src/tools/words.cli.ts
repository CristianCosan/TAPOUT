// npm run words -- --seeds 60
// Every sentence a player can be shown, found by playing: how often, on which kind of page, and by whom.
//   --out file   write the whole list there
import { writeFileSync } from 'node:fs';
import { KIT_POOL, TAPOUT_RULES } from '@tapout/core';
import { CAST } from '@tapout/content';
import { runSolo } from '../parity/lockstep.ts';

const arg = (name: string, fallback: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? (process.argv[i + 1] ?? fallback) : fallback;
};
const seeds = Number(arg('seeds', '40')), prefix = arg('prefix', 'words');
const std = (KIT_POOL as Array<{ id: string; std?: boolean }>).filter((k) => k.std).map((k) => k.id), all = (KIT_POOL as Array<{ id: string }>).map((k) => k.id);
const plain = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const same = (t: string): string => t.replace(/[+−-]?\d+([.,:]\d+)?/g, '#');
const seen = new Map<string, { n: number; runs: Set<number>; from: Set<string> }>();
const add = (text: string, from: string, run: number): void => {
  const t = same(plain(text));
  if (t.length < 3) return;
  const row = seen.get(t) ?? { n: 0, runs: new Set<number>(), from: new Set<string>() };
  row.n += 1;
  row.runs.add(run);
  row.from.add(from);
  seen.set(t, row);
};
for (let i = 0; i < seeds; i += 1) {
  const persona = (['skilled', 'competent', 'survivor', 'random'] as const)[i % 4]!, kit = i % 3 ? std : [...all].sort((a, b) => (a + i).localeCompare(b + i)).slice(i % 7, (i % 7) + 10);
  const logs = new Set<string>();
  const run = runSolo({ seed: `${prefix}-${i}`, kit }, {
    days: 70, persona,
    onStep: (S) => { for (const l of S.log as Array<{ msg: string; t: string }>) logs.add(`${l.t}|${l.msg}`); },
  }, TAPOUT_RULES, CAST);
  for (const l of logs) add(l.split('|').slice(1).join('|'), 'log', i);
  for (const html of run.transcript) {
    const page = plain(html.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? 'typed').slice(0, 40).replace(/\d+/g, '#');
    const bits = html.match(/<li[^>]*>[\s\S]*?<\/li>|<p[^>]*>[\s\S]*?<\/p>|<div class="wsub[\s\S]*?<\/div>|<button[\s\S]*?<\/button>/g) ?? [html];
    for (const b of bits) add(b, b.startsWith('<button') ? `button on ${page}` : page, i);
  }
}
const rows = [...seen].sort((a, b) => b[1].n - a[1].n);
const text = rows.map(([t, r]) => `${(r.n / seeds).toFixed(2)}\t${r.runs.size}\t${[...r.from].slice(0, 3).join(' | ')}\t${t}`).join('\n');
if (arg('out', '')) writeFileSync(arg('out', ''), text);
process.stdout.write(`${rows.length} different sentences in ${seeds} runs\n${text.split('\n').slice(0, Number(arg('top', '40'))).join('\n')}\n`);
