// The brief's A10, on a thousand runs: "0 rivals" is never shown, and nobody loses with nobody left.
//   npx tsx packages/harness/src/tools/last-one.cli.ts [runs]
import { KIT_POOL, rivalsShown, TAPOUT_RULES } from '@tapout/core';
import { CAST } from '@tapout/content';
import { runSolo } from '../parity/lockstep.ts';

const KIT = (KIT_POOL as Array<{ id: string; std?: boolean }>).filter((k) => k.std).map((k) => k.id);
const n = Number(process.argv[2] ?? 1000);
let zero = 0, lost = 0, reached = 0;
const ends: Record<string, number> = {};
for (let i = 0; i < n; i++) {
  let alone = false;
  const r = runSolo({ seed: `last-${i}`, kit: KIT }, {
    days: 70, persona: i % 2 ? 'skilled' : 'competent', tapOutChance: 0.001,
    onStep: (S) => { if (S.rivals <= 0) alone = true; if (rivalsShown() <= 0 && S.cause !== 'win') zero++; },
  }, TAPOUT_RULES, CAST);
  if (alone) reached++;
  if (alone && r.over && r.cause !== 'win') lost++;
  ends[String(r.cause)] = (ends[String(r.cause)] ?? 0) + 1;
}
console.log(`${n} runs. ${reached} outlasted all nine. Lost with nobody left: ${lost}. "0 rivals" shown: ${zero}. Endings: ${JSON.stringify(ends)}`);
if (zero || lost) process.exit(1);
