// Ported from legacy/tap-out-v12.html (lines 1905-1979). The code is v12's own,
// moved verbatim apart from: exports, imports, Math.random -> rand(), and presentation
// calls routed through ./ui.ts. Parity with the original is enforced by tests.

import { clamp } from './helpers.ts';
import { hasTrait } from './interior.ts';
import { hasKit, tempFor } from './setup.ts';
import { S } from './state.ts';
import { LATE_UPGRADES, TARP_STAGE, TUNING } from './tuning.ts';
import { lateBuilt } from './late.ts';
import { RULES } from './rules.ts';
import { levelTempC } from './level.ts';
import { goodLightMul } from './deck.ts';
import { nightEnergyMul } from './nights.ts';
import { wearing } from './gear.ts';
// ============================== time, cost & injury engine ==============================
// v12 §6.1: ankle-specific multiplier table replaces the old blanket 1.5x - travel/wood are hammered
// (x3.5), most physical work is heavily taxed (x3.0), cooking/boiling stay near-normal (x1.1).
export function ankleMul(tags?){
  if (!S.injury || S.injury.type !== 'ankle') return 1;
  const A = TUNING.ankle;
  if (tags.includes('cook')) return A.cookBoilMul;
  if (tags.includes('t')) return A.travelMul;
  if (tags.includes('wood')) return A.woodMul;
  if (tags.includes('o') || tags.includes('w')) return A.physicalMul;
  return 1;
}
// v12 §4.1: Shivering - any cold/wet tag active multiplies time 1.5x and energy 2x, stacking
// multiplicatively with the ankle table above.
export function shiveringActive(){
  // coldFromRain: a cold takes energy and warmth, not half of every job for five days.
  return !!(S.soakedThrough || (!RULES.coldFromRain && S.conditions.aCold && S.conditions.aCold.active) || S.wet > 70);
}
export function eCost(base?, tags=''){
  let v = base;
  if (hasTrait('handy') && tags.includes('h')) v = Math.round(v*0.9);
  if (S.winter) v = Math.round(v * TUNING.postSnow.actionEnergyMultiplier);
  v = Math.round(v * ankleMul(tags));
  if (S.injury && S.injury.type === 'wrist' && tags.includes('h')) v = Math.round(v*1.5);
  if (shiveringActive() && (tags.includes('o')||tags.includes('w')||tags.includes('h'))) v = Math.round(v * TUNING.shivering.energyMul);
  const nm = nightEnergyMul(); if (nm !== 1) v = Math.round(v * nm);
  const gl = goodLightMul(tags); if (gl !== 1) v = Math.round(v * gl);
  return v;
}
export function eTime(base?, tags=''){
  let v = base;
  if (hasTrait('handy') && tags.includes('h')) v *= 0.9;
  if (hasTrait('restless') && tags.includes('t')) v *= 0.9;
  v *= ankleMul(tags);
  if (S.injury && S.injury.type === 'wrist' && tags.includes('h')) v *= 1.5;
  if (shiveringActive() && (tags.includes('o')||tags.includes('w')||tags.includes('h'))) v *= TUNING.shivering.timeMul;
  return v;
}
export function phaseOf(){ if (S.winter) return 'P3'; if (S.firstFrostHit) return 'P2'; return 'P1'; }
// thermometer (brief A7): tempFor is the day's high, so that is what noon reads. Night is nine degrees under it, and
// the hours between follow the sun. v12 put four degrees on top of the high all day long.
const NIGHT_DROP = 9;
/** What the sky does to it: a clear winter day is colder, a storm knocks a few degrees off, low cloud keeps some in. */
function skyC(){ return S.weather === 'storm' ? -3 : S.weather === 'cold' ? -1 : 0; }
function hourDrop(){
  const h = ((S.hour % 24) + 24) % 24;
  if (h >= 12 && h < 15) return 0;
  if (h >= 15) return Math.min(NIGHT_DROP, (h - 15) * 1.1);
  return h < 5 ? NIGHT_DROP : NIGHT_DROP * (12 - h) / 7;
}
/** The cold as the body feels it, on the scale the warmth numbers were measured on. */
const FELT = 4;
export function ambientTempC(forceNight?){
  const night = forceNight !== undefined ? forceNight : (S.hour>=21 || S.hour<6);
  if (RULES.thermometer) return Math.round(tempFor(S.day) + levelTempC() + skyC() - (forceNight === undefined ? hourDrop() : forceNight ? NIGHT_DROP : 0));
  let t2 = tempFor(S.day) + (night ? -5 : 4);
  if (S.weather==='storm') t2 -= 8;
  else if (S.weather==='clear') t2 -= 4;
  else if (S.weather==='rain') t2 += 3;
  t2 += levelTempC();
  return Math.round(t2);
}
export function effectiveInsulation(indoors?, fireActive?){
  let ins = 1 + S.structure*1.3 + S.insulation*1.0 + (S.dugout ? 2.2 : 0);
  if (indoors && S.bed) ins += 0.6;
  if (indoors && !hasKit('bag')) ins -= 1.2; // kit-draft: no sleeping bag is a real handicap until moss bed + shelter T2
  if (fireActive === undefined) fireActive = (S.fireH > 0 && S.loc==='camp');
  if (fireActive) ins += 3;
  if (fireActive && lateBuilt('reflector')) ins += LATE_UPGRADES.insulation.reflector;
  if (S.loc === 'camp' && lateBuilt('snowWall')) ins += LATE_UPGRADES.insulation.snowWall;
  if (hasKit('tarp')) ins += 0.8 + (RULES.tarpStages ? TARP_STAGE.perTier * (S.dugout ? 2 : S.structure) : 0);
  ins *= (1 - Math.min(0.6, S.wet/150));
  if (S.day <= 5) ins += TUNING.temperature.arrivalFitnessBuffer / 10;
  return ins;
}
export function warmthDrainRate(outdoor?, forceNight?){
  const t = ambientTempC(forceNight) + (RULES.thermometer ? FELT : 0);
  const feelsLike = t - (outdoor ? 3 : 0) - (S.weather==='storm' || S.weather==='rain' ? 3 : 0);
  const ins = effectiveInsulation(!outdoor);
  const deficit = Math.max(0, 17 - feelsLike);
  let rate = Math.max(0.4, deficit*0.5 - ins*1.0);
  if (S.wet > 50) rate *= 2;
  return rate;
}
export function kcalBurnRate(tags?){
  let rate = 150;
  if (tags.includes('t')) rate = 250;
  else if (tags.includes('w')) rate = 400;
  if (S.winter) rate *= 1.15;
  if (S.warmth < 40) rate += 60;
  return rate;
}
export function weightLossPct(){ return S.startWeight ? Math.max(0, (S.startWeight - S.weight) / S.startWeight) : 0; }
export function healthCeiling(){
  const kgLost = Math.max(0, S.startWeight - S.weight);
  const isolationToll = Math.max(0, S.day - 10) * 1.0; // compression: isolation toll onset/rate halved-and-doubled to land the same total by run's end
  return clamp(100 - kgLost*1.0 - isolationToll, 30, 100);
}


/** Proposed 2026-12-23 (warmBalance): where warmth settles right now. */
export function warmthLevel(outdoor: boolean, fire: boolean, night?: boolean){
  const W = TUNING.warm, t = ambientTempC(night) + (RULES.thermometer ? FELT : 0);
  const gale = S.weather === 'storm' ? W.gale * 2 : S.weather === 'rain' || S.weather === 'snow' ? W.gale : 0;
  let v;
  if (outdoor) v = W.outBase + t * W.outPerDegree - gale + (wearing('jacket') ? W.jacket : 0);
  else {
    const walls = S.dugout ? W.dugout : S.structure * W.perTier;
    v = W.base + t * W.perDegree + (fire ? W.fire + (S.stove ? W.stove : 0) + (lateBuilt('reflector') ? 4 : 0) : 0) + walls + S.insulation * W.perInsulation
      + (S.bed ? W.bed : 0) + (hasKit('tarp') ? W.tarp : 0) + (hasKit('bag') ? 0 : W.noBag) + (lateBuilt('snowWall') ? 4 : 0) - gale * (1 - Math.min(1, walls / 24));
  }
  v -= S.wet * W.wet + (RULES.coldFromRain && S.conditions.aCold.active ? TUNING.asks.coldWarmth : 0);
  return clamp(v, 0, S.soakedThrough ? TUNING.exposure.soakedWarmthCap : 100);
}
export function settleWarmth(from: number, level: number, h: number, k: number){ return clamp(level + (from - level) * Math.exp(-k * h)); }
