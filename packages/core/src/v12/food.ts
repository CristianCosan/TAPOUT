// Ported from legacy/tap-out-v12.html (lines 1474-1503). The code is v12's own,
// moved verbatim apart from: exports, imports, Math.random -> rand(), and presentation
// calls routed through ./ui.ts. Parity with the original is enforced by tests.

import { markSetback } from './director.ts';
import { RULES } from './rules.ts';
import { clamp, nowAbs } from './helpers.ts';
import { sensitivityMul } from './setup.ts';
import { S } from './state.ts';
import { TUNING } from './tuning.ts';
import { showModal } from './ui.ts';
// ============================== food storage ==============================
export const meatCount = () => S.meatQ.reduce((a,e)=>a+e.n,0);
export const berryCount = () => S.berryQ.reduce((a,e)=>a+e.n,0);
export function addMeat(n?, src?){ S.meatQ.push({n, abs: nowAbs()}); S.tot.food += n; if (src) S.tot[src] = (S.tot[src]||0) + n; }
export function addBerries(n?){ S.berryQ.push({n, abs: nowAbs()}); S.tot.food += n; S.tot.forage += n; }
export function takeMeat(n?){
  let got = 0;
  while (n > 0 && S.meatQ.length){
    const e = S.meatQ[0], t = Math.min(e.n, n);
    e.n -= t; n -= t; got += t;
    if (e.n <= 0) S.meatQ.shift();
  }
  return got;
}
export function takeBerries(n?){
  let got = 0;
  while (n > 0 && S.berryQ.length){
    const e = S.berryQ[0], t = Math.min(e.n, n);
    e.n -= t; n -= t; got += t;
    if (e.n <= 0) S.berryQ.shift();
  }
  return got;
}
export function meatSpoilHours(){ return S.winter ? TUNING.food.unsmokedShelfHoursBelowZero : 24; }
export function oldestMeatSpoiled(){ return S.meatQ.length>0 && (nowAbs() - S.meatQ[0].abs) >= meatSpoilHours(); }
export function oldestBerriesSpoiled(){ return S.berryQ.length>0 && (nowAbs() - S.berryQ[0].abs) >= 72; }
export function cookedMealSpoiled(){ return !!S.cookedMeal && (nowAbs() - S.cookedMeal.abs) >= 12; }
export function discardSpoiledMeat(){ if (S.meatQ.length){ const n=S.meatQ[0].n; S.meatQ.shift(); return n; } return 0; }
export function discardSpoiledBerries(){ if (S.berryQ.length){ const n=S.berryQ[0].n; S.berryQ.shift(); return n; } return 0; }
/** Meat you can hang out of reach without a cache. The rest lies on the ground (D-145). */
export const HANGS = 12;
export function looseMeat(){ return RULES.meatNeedsCache && S.cacheTier < 1 && !S.iceCache ? Math.max(0, meatCount() - HANGS) : 0; }
/** Takes from what lies on the ground: the last that came in, because the first was hung up. */
export function takeLoose(n?){
  let got = 0;
  while (n > 0 && S.meatQ.length){
    const e = S.meatQ[S.meatQ.length-1], t = Math.min(e.n, n);
    e.n -= t; n -= t; got += t;
    if (e.n <= 0) S.meatQ.pop();
  }
  return got;
}
/** At dawn: what has lain on the ground for half its time is gone. */
export function spoilLoose(notes?){
  let left = looseMeat(), gone = 0;
  for (let i = S.meatQ.length - 1; i >= 0 && left > 0; i--){
    const e = S.meatQ[i], t = Math.min(e.n, left);
    left -= t;
    if (nowAbs() - e.abs < meatSpoilHours()/2) continue;
    e.n -= t; gone += t;
  }
  S.meatQ = S.meatQ.filter(e => e.n > 0);
  if (gone > 0){ spoilageSting(); notes.push(`🥩 ${gone} of the meat on the ground went off in the night. What you had hung up is still good.`); }
  return gone;
}
/** The first time it happens, it is said, and never again. */
export function looseNotice(){
  const n = looseMeat();
  if (n <= 0 || S.looseSaid || S.loc !== 'camp') return false;
  S.looseSaid = true;
  showModal(`<h3>More than you can hang</h3><div class="wsub">You can hang ${HANGS} meat out of reach. The other ${n} lies on the ground, where it goes off in half the time, and where whoever comes at night will start. A food cache would hold all of it.</div><button class="mbtn" onclick="hideModal()">Okay</button>`);
  return true;
}
export function makeSick(days?){ S.sickDays = Math.max(S.sickDays, days); S.tot.sick++; if (S && S.day) markSetback(); }
export function spoilageSting(){ S.morale = clamp(S.morale - 3); S.stress = clamp(S.stress + 6*sensitivityMul()); S.tot.spoilage = (S.tot.spoilage||0) + 1; if (!RULES.rotNeedsReal){ S.spoilageDays.push(S.day); S.lastSpoilageDay = S.day; } }

