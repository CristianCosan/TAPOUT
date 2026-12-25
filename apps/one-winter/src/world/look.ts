// Everything the picture needs to know, in one plain object. The page fills it from the run; the drawing only reads it.
import type { Beast } from './beasts.ts';
import type { Him } from './man.ts';

export type Site = 'camp' | 'shore' | 'woods';
export type Season = 'autumn' | 'late' | 'frost' | 'snow' | 'deep';
export type Sky = 'clear' | 'overcast' | 'rain' | 'cold' | 'snow' | 'storm';

export interface Camp {
  /** 0 a tarp on the ground, 1 lean-to, 2 framed hut, 3 timber. */
  structure: number;
  /** 0..1 of the way to the next step up. */
  progress: number;
  /** 0 none, 1 the hole, 2 walls, 3 roof. */
  dugout: number;
  tarp: boolean;
  moss: number;
  bed: boolean;
  chair: boolean;
  table: boolean;
  flute: boolean;
  stove: boolean;
  jug: boolean;
  pit: number;
  rack: number;
  cache: number;
  torn: boolean;
  roofTorn: boolean;
  fire: number;
  embers: boolean;
  pot: boolean;
  logs: number;
  firewood: number;
  rocks: number;
  mossPile: number;
  clay: number;
  raw: number;
  smoked: number;
  smoking: boolean;
  hides: number;
  tally: number;
  axe: boolean;
  saw: boolean;
  shovel: boolean;
  reflector: boolean;
  shingles: boolean;
  snowWall: boolean;
  snares: boolean;
  /** Meat lying on the ground because nothing holds it. */
  loose: number;
}
/** A hunt under way: prints on the ground, an animal standing there, or a blood trail. */
export interface Hunt { state: 'tracks' | 'hot' | 'spotted' | 'trailing'; beast: Beast | null; wounded: boolean }
/** What he brought down, where it lies, and how much is left of it. */
export interface Kill { beast: Beast; left: number; carved: boolean }
export interface Look {
  site: Site;
  seed: number;
  day: number;
  hour: number;
  dawn: number;
  dusk: number;
  season: Season;
  /** 0 bare ground .. 1 snow to the logs. */
  snow: number;
  /** Centimetres; 0 is open water. */
  ice: number;
  /** White edges on everything until mid-morning. */
  frost: number;
  sky: Sky;
  /** 0 still .. 1 storm. */
  wind: number;
  temp: number;
  fog: number;
  /** 0 new .. 0.5 full .. 1 new. */
  moon: number;
  aurora: boolean;
  camp: Camp;
  /** What is set on the shore: how many lines, whether the net is out, the ice cache. */
  lines: number;
  net: boolean;
  iceCache: boolean;
  holes: number;
  /** In the woods. */
  snares: number;
  felled: readonly number[];
  berries: number;
  /** The walk-in: 0 nothing here yet .. 4 all of it. */
  arrived: number;
  hunt: Hunt | null;
  kill: Kill | null;
  him: Him;
}

export const BARE_CAMP: Camp = {
  structure: 0, progress: 0, dugout: 0, tarp: true, moss: 0, bed: false, chair: false, table: false, flute: false, stove: false, jug: false, pit: 0, rack: 0, cache: 0,
  torn: false, roofTorn: false, fire: 0, embers: false, pot: true, logs: 2, firewood: 3, rocks: 0, mossPile: 0, clay: 0, raw: 0, smoked: 0, smoking: false, hides: 0, tally: 0,
  axe: true, saw: true, shovel: false, reflector: false, shingles: false, snowWall: false, snares: false, loose: 0,
};

/** How dark it is: 0 broad day, 1 night. */
export function night(L: Pick<Look, 'hour' | 'dawn' | 'dusk'>): number {
  const h = L.hour;
  if (h >= L.dusk) return Math.min(1, 0.45 + (h - L.dusk) / 1.6);
  if (h >= L.dusk - 0.8) return ((h - (L.dusk - 0.8)) / 0.8) * 0.45;
  if (h < L.dawn - 1) return 1;
  if (h < L.dawn + 0.4) return Math.max(0, 1 - (h - (L.dawn - 1)) / 1.4) * 0.8;
  return 0;
}
/** The last hour and a half before dark, and the first after dawn: 0..1. */
export function golden(L: Pick<Look, 'hour' | 'dawn' | 'dusk'>): number {
  const k = L.hour - (L.dusk - 1.9);
  return k < 0 || L.hour > L.dusk + 0.3 ? 0 : Math.min(1, k / 0.9) * (L.hour > L.dusk - 0.3 ? Math.max(0, (L.dusk + 0.3 - L.hour) / 0.6) : 1);
}
export function dawning(L: Pick<Look, 'hour' | 'dawn' | 'dusk'>): number {
  const k = L.hour - L.dawn;
  return k < -0.6 || k > 2.2 ? 0 : k < 0.2 ? (k + 0.6) / 0.8 : 1 - (k - 0.2) / 2;
}
