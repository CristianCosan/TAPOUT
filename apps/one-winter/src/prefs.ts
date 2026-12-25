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
