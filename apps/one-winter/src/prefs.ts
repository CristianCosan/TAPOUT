export const BASE_KIT = [
  'net',
  'blanket',
  'letter',
  'wire',
  'socks',
  'saw',
  'harmonica',
  'pemmican',
  'firstaid',
  'thermos',
  'auger',
  'tarp',
  'spices',
  'snowshoes',
  'photo',
  'knife',
];

export function loadMeta() {
  let m = null;
  try {
    m = JSON.parse(localStorage.getItem('oneWinter.meta') || 'null');
  } catch {
    // Private window or a full disk: play on without it.
  }
  if (!m) {
    m = { maxSeason: 1, unlocked: BASE_KIT.slice(), best: null };
    try {
      m.best = JSON.parse(localStorage.getItem('oneWinter.best') || 'null');
    } catch {
    // Private window or a full disk: play on without it.
  }
  }
  if (!Array.isArray(m.unlocked)) m.unlocked = [];
  BASE_KIT.forEach((id) => {
    if (!m.unlocked.includes(id)) m.unlocked.push(id);
  });
  return m;
}
export function saveMeta(m) {
  try {
    localStorage.setItem('oneWinter.meta', JSON.stringify(m));
  } catch {
    // Private window or a full disk: play on without it.
  }
}

/** What the player has set. Kept in this browser, apart from any run. */
export interface Prefs {
  music: number;
  amb: number;
  voice: number;
  sound: boolean;
  big: boolean;
  subs: boolean;
  /** No walking, no drifting, no camera moves. */
  calm: boolean;
  /** No lightning, no flicker. */
  dim: boolean;
  /** Tests only: work takes no time on the screen. */
  fast?: boolean;
}
const FIRST: Prefs = { music: 70, amb: 55, voice: 90, sound: true, big: false, subs: false, calm: false, dim: false };
export function loadPrefs(): Prefs {
  try {
    return { ...FIRST, ...(JSON.parse(localStorage.getItem('oneWinter.prefs') || '{}') as Partial<Prefs>) };
  } catch {
    return { ...FIRST };
  }
}
export function savePrefs(p: Prefs): void {
  try {
    localStorage.setItem('oneWinter.prefs', JSON.stringify(p));
  } catch {
    // Private window or a full disk: play on without it.
  }
}
