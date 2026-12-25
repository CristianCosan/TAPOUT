import { T } from './engine.ts';
import { N, WINTERS, seasonMods } from './numbers.ts';
import { G, R, shuffle } from './state.ts';
import { noEmo } from './words.ts';

export const land = () => (G.S && G.S.land) || { season: 'autumn', snow: 0, ice: 0 };
export const snowThr = () => (land().snow <= 0 ? 9 : 0.72 - land().snow * 0.38);
export const iceDay = () => (land().ice > 0 ? 1 : 999);
export const iceW = () => (land().ice <= 0 ? 0 : Math.min(0.22, 0.05 + land().ice * 0.012));
export const temp = () => G.S.temps[G.S.day - 1];
export const wxNow = () => G.S.wx[G.S.day - 1];
export const iced = () => G.S.day >= iceDay();
export { T } from './engine.ts';
export const SES = T.session;
// One Winter's own things kept next to the run: the map, felled trees, the walk-in, seasons and winters.
export function loadX() {
  try {
    return JSON.parse(localStorage.getItem('oneWinter.x') || 'null');
  } catch {
    return null;
  }
}
export function saveX() {
  try {
    localStorage.setItem('oneWinter.x', JSON.stringify(G.OWX));
  } catch {
    // Private window or a full disk: play on without it.
  }
}
export const WXMAP = { clear: 'clear', overcast: 'over', rain: 'over', cold: 'clear', snow: 'snow', storm: 'storm' };
export function blankS() {
  return {
    day: 1,
    hour: 6,
    site: 'camp',
    shelter: 0,
    fire: 0,
    wood: 0,
    fish: 0,
    hares: 0,
    hips: 4,
    snares: 0,
    caught: 0,
    lines: [
      { n: '', set: false, fish: 0 },
      { n: '', set: false, fish: 0 },
    ],
    deadfall: N.deadfall,
    pitch: 0,
    felled: G.OWX ? G.OWX.felled : [],
    flags: G.OWX ? G.OWX.flags : {},
    mapSeed: G.OWX ? G.OWX.mapSeed : 1,
    rivals: new Array(9).fill(''),
    wx: ['over'],
    temps: [10],
    iceDay: 999,
    phase: 'day',
    over: false,
    log: [],
    story: [],
    items: [],
    turn: 0,
    season: G.OWX ? G.OWX.season : 1,
    winter: G.OWX ? G.OWX.winter : WINTERS[0].id,
    mods: seasonMods(G.OWX ? G.OWX.season : 1),
    offer: [],
  };
}
export function shelterLevel() {
  return G.V.dugout ? 1 : Math.max(0, Math.min(3, G.V.structure | 0));
}
export function syncS() {
  G.VW = SES.getView();
  G.V = G.VW ? G.VW.state : null;
  if (!G.S) G.S = blankS();
  if (!G.V) return;
  const d = G.V.day;
  G.S.day = d;
  G.S.hour = G.V.hour;
  G.S.site = G.V.loc;
  G.S.over = !!G.V.over;
  G.S.shelter = shelterLevel();
  const late = G.V.lateBuilt || [];
  G.S.b = {
    st: G.V.structure | 0,
    dug: G.V.dugout | 0,
    pit: G.V.firepitTier | 0,
    rack: G.V.rackTier | 0,
    cache: G.V.cacheTier | 0,
    bed: !!G.V.bed,
    refl: late.includes('reflector'),
  };
  G.S.fire = G.V.fireH || 0;
  G.S.wood = Math.round((G.V.stock.wood || 0) + (G.V.stock.firewood || 0));
  G.S.fish = Math.min(4, G.V.smoked | 0);
  G.S.hares = 0;
  G.S.hips = 4;
  G.S.snares = Math.min(3, (G.V.snareList || []).length);
  G.S.caught = 0;
  const ls = (G.V.lineList || []).slice(0, 2).map((l) => ({ n: String(l.spotId || 'line'), set: true, fish: 0 }));
  while (ls.length < 2) ls.push({ n: '', set: false, fish: 0 });
  G.S.lines = ls;
  G.S.wx = [];
  G.S.temps = [];
  G.S.wx[d - 1] = WXMAP[G.V.weather] || 'over';
  G.S.temps[d - 1] = Math.round(T.ambientTempC());
  {
    const q = T.seasonNow(),
      since = Math.max(0, d - (G.V.iceFrom ?? G.V.zeroCrossDay ?? d));
    G.S.land = {
      season: q,
      snow: q === 'frost' ? 0.14 : q === 'snow' ? Math.min(0.72, 0.5 + since * 0.05) : q === 'deep' ? 0.92 : 0,
      ice: T.iceOnLake() ? T.iceCm() : 0,
    };
  }
  G.S.iceDay = G.S.land.ice > 0 ? 1 : 999;
  G.S.rivals = new Array(T.rivalsShown()).fill('');
  if (!G.OWX.deck) {
    G.OWX.deck = owDeck();
    G.OWX.used = [];
    G.OWX.events = [];
  }
  G.S.deck = G.OWX.deck;
  G.S.used = G.OWX.used;
  G.S.events = G.OWX.events;
  G.S.felled = G.OWX.felled;
  G.S.flags = G.OWX.flags;
  G.S.mapSeed = G.OWX.mapSeed;
  G.S.season = G.OWX.season;
  G.S.winter = G.OWX.winter;
  G.S.phase = 'day';
  G.S.log = (G.V.log || [])
    .slice(0, 2)
    .reverse()
    .map((l) => noEmo(l.msg));
}
export const vDusk = () => (G.V ? T.duskHour() : N.dusk0);
export function save() {
  if (G.OWX) {
    if (G.V) G.OWX.day = G.V.day;
    saveX();
  }
}
export function owDeck() {
  return shuffle([
    'cache',
    'wolves',
    'moose',
    'aurora',
    'boots',
    'kerry',
    'dream',
    'flare',
    'mouse',
    'snareNight',
    'ice',
    'dream2',
    'owl',
    'radio',
    'fever',
    'stars',
    'wolverine',
    'fire2',
    'thaw',
    ...['lynx', 'plane', 'chocolate', 'silence'].filter(() => R() < 0.35),
  ]);
}
