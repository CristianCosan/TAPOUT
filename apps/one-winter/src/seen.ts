// Turns the run into what there is to see. Everything in the picture comes through here, so a number and the
// thing it counts can never disagree.
import { T } from './run.ts';
import { G } from './state.ts';
import { BARE_CAMP, type Camp, type Hunt, type Kill, type Look, type Season, type Sky } from './world/look.ts';
import { FRESH, type Him } from './world/man.ts';
import { beastOf } from './world/beasts.ts';

const has = (k: string): boolean => !!G.V?.kit?.has?.(k);
/** How far the next step of a build has come, 0..1 within its tier. */
function progress(path: 'shelter' | 'dugout'): number {
  const p = T.upgradePath(path), tier = p.steps.filter((s) => s.tier === p.current + 1);
  if (!tier.length) return 0;
  const nx = p.steps.find((s) => s.state === 'next'), job = nx ? T.jobPlan(`${path}.${nx.step}`) : null;
  return (tier.filter((s) => s.state === 'built').length + (job ? job.done / job.of : 0)) / tier.length;
}

export function campNow(): Camp {
  const V = G.V;
  if (!V) return { ...BARE_CAMP, axe: true };
  const late: string[] = V.lateBuilt ?? [], raw = T.meatCount(), smokeOn = !!(V.smokingSession || V.hugeSmokingSession), dug = T.upgradePath('dugout');
  const dugK = progress('dugout'), noStore = V.cacheTier < 1 && raw > 12;
  return {
    structure: V.dugout ? 0 : Math.min(3, V.structure | 0),
    progress: V.dugout ? 0 : dug.done > 0 || (T.jobPlan('dugout.1')?.done ?? 0) > 0 ? dugK : progress('shelter'),
    dugout: V.dugout ? 3 : dug.done >= 2 ? 2 : dug.done > 0 || (T.jobPlan('dugout.1')?.done ?? 0) > 0 ? 1 : 0,
    tarp: has('tarp') || !(V.structure >= 1),
    moss: Math.min(1, (V.insulation | 0) / 3),
    bed: !!V.bed,
    chair: !!V.chair,
    table: !!V.table,
    flute: !!V.instrument,
    stove: !!V.stove,
    jug: !!V.jug,
    pit: Math.min(2, V.firepitTier | 0),
    rack: V.hugeRack ? 2 : Math.min(2, V.rackTier | 0),
    cache: Math.min(3, V.cacheTier | 0),
    torn: !!V.chains?.grizzlyRepair,
    roofTorn: !!V.chains?.roof,
    fire: Math.max(0, V.fireH || 0),
    embers: false,
    pot: has('pot'),
    logs: V.stock.wood | 0,
    firewood: V.stock.firewood | 0,
    rocks: V.stock.rocks | 0,
    mossPile: V.stock.moss | 0,
    clay: V.stock.clay | 0,
    raw: noStore ? 0 : raw,
    smoked: Math.floor(V.smoked || 0),
    smoking: smokeOn,
    hides: V.hide | 0,
    tally: V.acts?.treemark ?? 0,
    axe: has('axe') && V.gear?.axe > 0 && !V.chains?.axeHandle,
    saw: has('saw'),
    shovel: has('shovel'),
    reflector: late.includes('reflector'),
    shingles: late.includes('shingles'),
    snowWall: late.includes('snowWall'),
    snares: !!V.campSnares,
    loose: noStore ? raw : 0,
  };
}

export function himNow(): Him {
  const V = G.V;
  if (!V) return FRESH;
  const lost = Math.max(0, (V.startWeight - V.weight) / Math.max(1, V.startWeight));
  return {
    beard: Math.min(1, V.day / 38),
    loose: Math.min(1, lost / 0.2),
    jacket: T.wearing ? T.wearing('jacket') : true,
    shell: T.wearing ? T.wearing('shell') : false,
    hood: V.weather === 'storm' || (V.weather === 'snow' && V.warmth < 45),
    wet: V.soakedThrough ? 1 : Math.min(1, (V.wet || 0) / 80),
    snow: 0,
    morale: V.morale,
    leg: V.injury?.type === 'ankle' ? 'hurt' : 'fine',
    hand: V.injury?.type === 'wrist' ? 'hurt' : 'fine',
  };
}

/** Where he is with an animal. Only shown where he could act on it: the same places the buttons are. */
function huntNow(): Hunt | null {
  const h = G.V.hunt;
  if (!h || h.state === 'none' || !(G.VW?.panel ?? []).some((e) => ['a-follow', 'a-shot', 'a-trail'].includes(e.id) && e.visible && (e.loc === 'all' || String(e.loc).includes(G.V.loc)))) return null;
  return { state: h.state, beast: beastOf(h.species), wounded: !!h.wounded };
}
function killNow(site: string): Kill | null {
  const k = G.V.killSite, beast = k ? beastOf(k.species) : null;
  return k && beast && k.loc === site ? { beast, left: Math.round((k.meatRemaining / Math.max(1, k.meatTotal)) * 10) / 10, carved: !!k.carved } : null;
}

const SKIES: Record<string, Sky> = { clear: 'clear', cold: 'clear', overcast: 'overcast', rain: 'rain', snow: 'snow', storm: 'storm' };

export function lookNow(): Look {
  const V = G.V, seed = G.OWX?.mapSeed ?? 1, stage = G.S?.flags?.introStage;
  if (!V) {
    return {
      site: 'camp', seed, day: 1, hour: 6.6, dawn: 6.5, dusk: 19, season: 'autumn', snow: 0, ice: 0, frost: 0, sky: 'clear', wind: 0.12, temp: 10, fog: 0.6, moon: 0.3, aurora: false,
      camp: BARE_CAMP, lines: 0, net: false, iceCache: false, holes: 0, snares: 0, felled: [], berries: 12, arrived: stage ?? 0, hunt: null, kill: null, him: FRESH,
    };
  }
  const season = T.seasonNow() as Season, since = Math.max(0, V.day - (V.iceFrom ?? V.zeroCrossDay ?? V.day)), dawn = T.dawnHour(), dusk = T.duskHour();
  // While the land goes white the run says how deep; the picture follows it, never a day ahead.
  const snow = season === 'snow' ? since < 1 ? 0.16 + 0.34 * Math.min(1, Math.max(0, (V.hour - dawn) / (dusk - dawn))) : Math.min(0.78, 0.5 + since * 0.07) : season === 'deep' ? 0.95 : 0;
  const hash = ((V.day * 2654435761) ^ (seed * 97)) >>> 0, foggy = V.weather !== 'storm' && V.weather !== 'rain' && V.hour < dawn + 3 && (season === 'late' || hash % 6 === 0);
  const site = (G.S?.site ?? V.loc) as Look['site'];
  return {
    site,
    seed,
    day: V.day,
    // A card in the night happens in the night, whatever the clock already says.
    hour: V.cardHour ?? V.hour,
    dawn,
    dusk,
    season,
    snow,
    ice: T.iceOnLake() ? Math.max(1, T.iceCm()) : 0,
    frost: season === 'frost' || (season !== 'autumn' && snow <= 0 && T.ambientTempC(false) <= 1) ? (V.hour < dawn + 3.6 || V.hour > dusk + 2 ? 1 : 0.28) : 0,
    sky: SKIES[V.weather] ?? 'overcast',
    wind: V.weather === 'storm' ? 1 : V.weather === 'rain' || V.weather === 'snow' ? 0.42 : 0.08 + (hash % 100) / 420,
    temp: T.ambientTempC(false),
    fog: foggy ? 1 : 0,
    moon: (((V.day + (seed % 29)) % 29.5) + 29.5) % 29.5 / 29.5,
    aurora: G.VW?.scene?.id === 'aurora' || V.weather === 'clear' && V.aweLastDay > 0 && V.day - V.aweLastDay <= 1 && (V.aweSeen ?? []).at?.(-1) === 'aurora',
    camp: campNow(),
    lines: (V.lineList ?? []).length,
    net: !!V.net?.built,
    iceCache: !!V.iceCache,
    holes: T.iceOnLake() ? ((V.acts?.iceFish ?? 0) > 0 ? 2 : (V.lineList ?? []).length ? 1 : 0) : 0,
    snares: (V.snareList ?? []).length,
    felled: G.OWX?.felled ?? [],
    berries: season === 'autumn' ? 12 : season === 'late' ? 7 : season === 'frost' ? 4 : season === 'snow' ? 2 : 0,
    arrived: stage ?? 4,
    hunt: huntNow(),
    kill: killNow(site),
    him: himNow(),
  };
}
