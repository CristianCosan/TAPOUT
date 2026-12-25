// What each action looks like: where he goes, what he does there and with what, and for how long.
import type { PoseName } from './world/man.ts';

export interface Doing {
  /** Where he stands, in the drawing. */
  at: readonly [number, number];
  /** Which way he faces: 1 right, -1 left. */
  face: 1 | -1;
  pose: PoseName;
  /** Seconds of work. */
  secs: number;
  sound: 'chop' | 'step' | 'none';
}
const d = (x: number, y: number, face: 1 | -1, pose: PoseName, secs = 1.5, sound: Doing['sound'] = 'step'): Doing => ({ at: [x, y], face, pose, secs, sound });

const CAMP: Record<string, Doing> = {
  'a-fire': d(826, 772, 1, 'kneel'),
  'a-friction': d(826, 772, 1, 'kneel', 2),
  'a-firenoferro': d(826, 772, 1, 'kneel', 2),
  'a-boil': d(990, 782, -1, 'bend', 1.3),
  'a-cook': d(990, 782, -1, 'bend', 1.6),
  'a-smoke': d(1006, 776, 1, 'reach'),
  'a-smokeHuge': d(1006, 776, 1, 'reach'),
  'a-woodCamp': d(330, 800, 1, 'bend', 1.4),
  'a-wood': d(438, 798, 1, 'chop', 2, 'chop'),
  'a-firewood': d(438, 798, 1, 'chop', 2, 'chop'),
  'a-rocks': d(470, 812, 1, 'stones', 1.5),
  'a-dropoff': d(400, 800, 1, 'stones', 1.2),
  'a-shelter': d(700, 772, -1, 'reach', 1.8, 'chop'),
  'a-dugout': d(676, 776, -1, 'dig', 2),
  'a-insulate': d(640, 772, -1, 'reach', 1.8),
  'a-firepit': d(826, 780, 1, 'stones', 1.8),
  'a-rack': d(1002, 776, 1, 'reach', 1.8, 'chop'),
  'a-hugeRack': d(1002, 776, 1, 'reach', 2, 'chop'),
  'a-cache': d(360, 786, -1, 'stones', 1.8, 'chop'),
  'a-jug': d(826, 778, 1, 'kneel', 1.8),
  'a-picker': d(784, 762, 1, 'write', 1.8),
  'a-campSnares': d(1010, 800, 1, 'kneel', 1.6),
  'a-stove': d(690, 776, -1, 'stones', 2),
  'a-reflector': d(1024, 782, -1, 'reach', 1.8, 'chop'),
  'a-shingles': d(690, 776, -1, 'reach', 1.8, 'chop'),
  'a-snowWall': d(540, 784, -1, 'dig', 2),
  'a-sharpenAxe': d(430, 798, 1, 'kneel', 1.6),
  'a-haftAxe': d(430, 798, 1, 'kneel', 1.8),
  'a-maintainFerro': d(784, 762, 1, 'write', 1.4),
  'a-repairBoots': d(784, 762, 1, 'write', 1.8),
  'a-patchRoof': d(690, 774, -1, 'reach', 1.8),
  'a-poultice': d(784, 762, 1, 'eat', 1.6),
  'a-flute': d(784, 762, 1, 'write', 1.8),
  'a-chair': d(760, 788, 1, 'kneel', 1.8, 'chop'),
  'a-table': d(700, 794, 1, 'kneel', 1.8, 'chop'),
  'a-bed': d(706, 778, -1, 'stones', 1.6),
  'a-confess': d(1096, 790, 1, 'talk', 1.6, 'none'),
  'a-treemark': d(1192, 790, 1, 'reach', 1.4, 'chop'),
  'a-feedjay': d(760, 800, 1, 'betty', 1.6, 'none'),
  'a-wash': d(990, 782, -1, 'bend', 1.8),
  'a-letterPartner': d(784, 762, 1, 'write', 1.8, 'none'),
  'a-letterParents': d(784, 762, 1, 'write', 1.8, 'none'),
  'a-music': d(784, 762, 1, 'flute', 2, 'none'),
  'a-rest': d(784, 762, 1, 'sit', 1.6, 'none'),
  'a-sitwatch': d(784, 762, 1, 'sit', 1.8, 'none'),
  'a-tinder': d(440, 806, 1, 'bend', 1.3),
  'a-invest': d(1130, 800, 1, 'kneel'),
};
const SHORE: Record<string, Doing> = {
  'a-lines': d(796, 800, 1, 'kneel', 1.6),
  'a-iceLine': d(1040, 752, 1, 'jig', 1.8),
  'a-iceFish': d(1044, 752, 1, 'jig', 2),
  'a-checkIce': d(960, 792, 1, 'bend', 1.4),
  'a-iceCache': d(1096, 780, 1, 'dig', 1.8),
  'a-moveLine': d(796, 800, 1, 'kneel', 1.6),
  'a-net': d(900, 812, 1, 'kneel', 1.8),
  'a-deploynet': d(900, 812, 1, 'kneel', 1.8),
  'a-checkShore': d(790, 798, 1, 'bend', 1.6),
  'a-fetch': d(870, 806, 1, 'bend', 1.4),
  'a-rocks': d(850, 806, 1, 'stones', 1.6),
  'a-clay': d(720, 806, 1, 'dig', 1.6),
  'a-stream': d(560, 800, 1, 'bend', 1.4),
  'a-tinder': d(420, 772, -1, 'bend', 1.3),
  'a-sitwatch': d(478, 794, 1, 'sit', 1.8, 'none'),
  'a-rest': d(478, 794, 1, 'sit', 1.6, 'none'),
  'a-music': d(478, 794, 1, 'flute', 2, 'none'),
};
const WOODS: Record<string, Doing> = {
  'a-forage': d(780, 780, -1, 'bend', 1.7),
  'a-snare': d(1002, 790, 1, 'kneel', 1.7),
  'a-moveSnare': d(1002, 790, 1, 'kneel', 1.7),
  'a-checkTraps': d(1012, 790, 1, 'bend', 1.6),
  'a-scout': d(900, 790, 1, 'look', 1.6, 'none'),
  'a-wood': d(420, 790, 1, 'chop', 2, 'chop'),
  'a-firewood': d(480, 800, 1, 'saw', 1.8, 'chop'),
  'a-moss': d(620, 800, -1, 'bend', 1.6),
  'a-tinder': d(764, 788, 1, 'reach', 1.4),
  'a-shot': d(860, 792, 1, 'bow', 1.5, 'none'),
  'a-carve': d(980, 800, 1, 'kneel', 2),
  'a-sitwatch': d(700, 786, 1, 'sit', 1.8, 'none'),
  'a-rest': d(700, 786, 1, 'sit', 1.6, 'none'),
  'a-music': d(700, 786, 1, 'flute', 2, 'none'),
};
const ANY: Record<string, Doing> = {
  'a-follow': d(1180, 796, 1, 'look', 1.2),
  'a-shot': d(860, 800, 1, 'bow', 1.5, 'none'),
  'a-trail': d(1180, 796, 1, 'bend', 1.4),
  'a-carve': d(980, 800, 1, 'kneel', 2),
  'a-haul': d(900, 800, -1, 'haul', 1.6),
  'a-invest': d(980, 800, 1, 'bend', 1.4),
  'a-call': d(900, 800, 1, 'phone', 1.6, 'none'),
  'a-poultice': d(780, 800, 1, 'kneel', 1.5),
};

/** Where he goes for this, or null when it needs no walking (eating, drinking, clothes: he does it where he is). */
export function doingOf(site: string, id: string): Doing | null {
  return (site === 'camp' ? CAMP : site === 'shore' ? SHORE : WOODS)[id] ?? ANY[id] ?? null;
}
/** Things done on the spot. */
export const ON_THE_SPOT: Record<string, { pose: PoseName; secs: number }> = {
  'eatBerries()': { pose: 'drink', secs: 0.9 },
  'eatCooked()': { pose: 'eat', secs: 1.1 },
  'eatSmoked()': { pose: 'eat', secs: 1 },
  'eatRation()': { pose: 'eat', secs: 1 },
  'actDrink()': { pose: 'drink', secs: 1.1 },
};
