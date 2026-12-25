// Where things are in the picture, for clicking on them.
import { G } from './state.ts';
import { SPOT, plan, type Tree } from './world/land.ts';

type Spot = readonly [number, number, number];
const SPOTS: Record<string, Record<string, (() => Spot) | Spot>> = {
  camp: {
    fire: [SPOT.camp.fire[0], SPOT.camp.fire[1] - 26, 58],
    pot: [SPOT.camp.pot[0], SPOT.camp.pot[1] - 18, 32],
    shelter: [SPOT.camp.shelter[0] - 6, SPOT.camp.shelter[1] - 44, 108],
    pile: [SPOT.camp.pile[0] - 6, SPOT.camp.pile[1] - 8, 62],
    stump: [SPOT.camp.stump[0], SPOT.camp.stump[1] - 26, 42],
    rack: [SPOT.camp.rack[0], SPOT.camp.rack[1] - 26, 74],
    crate: [SPOT.camp.crate[0], SPOT.camp.crate[1] - 30, 50],
    pack: [SPOT.camp.pack[0] - 4, SPOT.camp.pack[1] - 28, 30],
    cache: () => [SPOT.camp.cache[0], SPOT.camp.cache[1] - (G.V?.cacheTier >= 3 ? 140 : 34), 58],
  },
  shore: {
    rock: [SPOT.shore.rock[0], SPOT.shore.rock[1] - 8, 74],
    line: [752, 722, 96],
    drift: [SPOT.shore.drift[0], SPOT.shore.drift[1] - 12, 70],
    bush: [SPOT.shore.bush[0], SPOT.shore.bush[1] - 26, 62],
  },
  woods: {
    deadfall: [SPOT.woods.deadfall[0], SPOT.woods.deadfall[1] - 8, 118],
    snares: [SPOT.woods.snares[1][0], SPOT.woods.snares[1][1] - 22, 122],
    snag: [SPOT.woods.snag[0], SPOT.woods.snag[1] - 92, 60],
  },
};
export function placeOf(name: string): Spot | null {
  const s = SPOTS[G.S.site]?.[name];
  return s ? (typeof s === 'function' ? s() : s) : null;
}
const trees = (): Tree[] => {
  const p = plan(G.S.site, G.OWX?.mapSeed ?? 1);
  return G.S.site === 'woods' ? p.fell : [];
};
export const treeOf = (i: number): Tree | null => trees()[i] ?? null;
/** The tree under a point, nearest first. */
export function treeAt(x: number, y: number): number | null {
  let best: { i: number; b: number } | null = null;
  trees().forEach((t, i) => {
    if (G.S.felled.includes(i)) return;
    const k = (y - (t.b - t.h)) / t.h;
    if (k > 0 && k < 1 && Math.abs(x - t.x) < Math.max(13, t.h * 0.29 * k) && (!best || t.b > best.b)) best = { i, b: t.b };
  });
  return best ? (best as { i: number }).i : null;
}
/** The nearest tree still standing, for "fell a tree" when none was pointed at. */
export function nextTree(): number | null {
  const t = trees().map((q, i) => ({ q, i })).filter(({ i }) => !G.S.felled.includes(i)).sort((a, b) => Math.abs(a.q.x - 470) - Math.abs(b.q.x - 470));
  return t[0]?.i ?? null;
}
/** The edges of the picture lead to the next place. */
export function exitAt(x: number, y: number): string | null {
  if (y < 560) return null;
  if (G.S.site === 'camp') return x < 130 ? 'woods' : x > 1470 ? 'shore' : null;
  return x < 130 ? 'camp' : null;
}
