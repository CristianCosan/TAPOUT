// What you own and what state you are in, read from the run for the two small rows of pictures.
import { CONDITION_TEXT, STATE_TEXT, THING_TEXT, vowName, type ThingId } from '@tapout/content';
import { CONDITION_ICON } from './icons.ts';
import { hasKit } from './kit.ts';
import { T } from './run.ts';
import { G } from './state.ts';
import { carryWords, noEmo } from './words.ts';

export interface Thing { id: ThingId; icon: string; n: string; name: string; words: string; extra?: string; use?: { text: string; on: string }; low?: boolean }
const hud = (id: string): string => {
  const x = G.VW?.hud.get(id);
  return x ? String(x.html || (x.text ?? '')).replace(/<[^>]+>/g, '') : '';
};
const turning = (id: string): boolean => hud(id).includes('⚠');

export function things(): Thing[] {
  const V = G.V, out: Thing[] = [];
  if (!V) return out;
  const put = (id: ThingId, icon: string, n: string | number, o: Partial<Thing> = {}): void => {
    const t = THING_TEXT[id] as { name: string; words?: string; use?: string };
    out.push({ id, icon, n: String(n), name: t.name, words: t.words ?? '', ...o, ...(o.use && t.use ? { use: { text: t.use, on: o.use.on } } : {}) });
  };
  const eat = (on: string) => ({ use: { text: '', on } });
  const h = V.fireH || 0, berries = parseInt(hud('eatBerriesBtn').replace(/^\D+/, ''), 10) || 0, meat = T.meatCount(), rations = T.rationsLeft?.() ?? 0;
  put('fire', 'fire', h > 0 ? `${Math.ceil(h)} h` : '-', { words: h > 0 ? THING_TEXT.fire.lit(Math.ceil(h)) : THING_TEXT.fire.out });
  put('water', 'water', V.water, { ...eat('actDrink()'), low: V.water <= 0 });
  if (V.rawWater > 0) put('raw', 'lakewater', V.rawWater);
  if (berries > 0) put('berries', 'berries', berries, { ...eat('eatBerries()'), ...(turning('eatBerriesBtn') ? { extra: 'Going soft.' } : {}) });
  if (V.cookedMeal) put('meal', 'meal', 1, { ...eat('eatCooked()'), ...(turning('eatCookedBtn') ? { extra: 'It has turned.' } : {}) });
  if (V.smoked > 0) put('smoked', 'smoked', V.smoked, eat('eatSmoked()'));
  if (meat > 0) put('meat', 'meat', meat, turning('inv-meat') ? { extra: 'The oldest of it has turned.' } : {});
  if (rations > 0) put('ration', 'ration', rations, eat('eatRation()'));
  put('firewood', 'sticks', V.stock.firewood, { low: V.stock.firewood < 2 });
  if (V.tinder > 0) put('tinder', 'tinder', V.tinder);
  if (V.stock.wood > 0) put('logs', 'logs', V.stock.wood);
  if (V.stock.rocks > 0) put('rocks', 'rocks', V.stock.rocks);
  if (V.stock.moss > 0) put('moss', 'moss', V.stock.moss);
  if (V.stock.clay > 0) put('clay', 'clay', V.stock.clay);
  if (hasKit('bow')) put('arrows', 'arrows', V.arrows);
  if (hasKit('line') && V.lineStock <= 20) put('line', 'hook', V.lineStock);
  if (hasKit('wire') && V.wireStock <= 20) put('wire', 'snare', V.wireStock);
  const load = noEmo(carryWords(String(G.VW.hud.get('carryChips')?.html || '').replace(/<span class="chip warn">.*$/, '').replace(/<[^>]+>/g, '').replace(/^.*?carrying:\s*/, '')));
  if (load) put('carry', 'pack', '', { extra: load });
  return out;
}

export interface Condition { id: string; icon: string; name: string; words: string; good: boolean }
export function conditions(): Condition[] {
  const V = G.V, out: Condition[] = [];
  if (!V) return out;
  const add = (id: string, name: string, words: string, good = false, icon?: string): void => {
    if (!out.some((c) => c.id === id)) out.push({ id, icon: icon ?? CONDITION_ICON[id] ?? 'eye', name: noEmo(name), words: noEmo(words), good });
  };
  for (const m of [...V.modifiers, ...T.liveModifiers()]) {
    const own = STATE_TEXT[m.id];
    if (m.id === 'vow') add(m.id, vowName, String(m.desc).replace(/ \((\d+) days? left\)$/, (_, n) => ` ${n === '1' ? 'One more day.' : `${n} more days.`}`), false);
    else add(m.id, own?.name ?? m.label, own?.words ?? m.desc, m.cls === 'pos');
  }
  const c = V.conditions, X = CONDITION_TEXT;
  if (c.wetBedding.active) add('wetBedding', X.wetBedding.name, X.wetBedding.words);
  if (c.coldSnap.active) add('coldSnap', X.coldSnap.name, X.coldSnap.words);
  if (V.medicalArc?.stage) add('medical', V.medicalArc.label || X.medical.name, X.medical.words, false, /tooth/i.test(V.medicalArc.label || '') ? 'tooth' : 'bandage');
  if (V.injury) {
    const k = V.injury.type === 'ankle' ? (V.injury.broken ? 'brokenAnkle' : 'ankle') : 'wrist';
    add(k === 'wrist' ? 'wrist' : 'ankle', X[k].name, X[k].words + (V.injury.broken || !V.injury.days ? '' : ` ${X.days(V.injury.days)}`));
  }
  if (V.wet > 25 && !out.some((x) => x.id === 'soakedThrough')) add('wet', V.wet > 60 ? X.soaked.name : X.damp.name, V.wet > 60 ? X.soaked.words : X.damp.words);
  if (V.predatorNearby) add('wolf', X.wolf.name, X.wolf.words);
  // Bad news first: that is what you look for.
  return out.sort((a, b) => Number(a.good) - Number(b.good));
}
