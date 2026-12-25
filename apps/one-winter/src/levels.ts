import { btn } from './dom.ts';
import { saveMeta } from './prefs.ts';
import { G } from './state.ts';

export const LV_SEASONS = [
  { t: 'Season 1', d: 'A normal winter.', m: {} },
  { t: 'Season 2 · Early winter', d: 'Every day is 3 °C colder.', m: { temp: -3 } },
  { t: 'Season 3 · Lean shore', d: 'Also: fish bite less on lines and the net.', m: { temp: -3, fish: -0.08 } },
  { t: 'Season 4 · Hungry woods', d: 'Also: snares catch less.', m: { temp: -3, fish: -0.08, snare: -0.06 } },
  { t: 'Season 5 · The long dark', d: 'Also: every night costs 2 morale.', m: { temp: -3, fish: -0.08, snare: -0.06, nightMorale: 2 } },
  {
    t: 'Season 6 · The North',
    d: 'Also: 5 °C colder in all, and every night costs 3 morale.',
    m: { temp: -5, fish: -0.08, snare: -0.06, nightMorale: 3 },
  },
];
export const LV_WINTERS = [
  { id: 'plain', t: 'An ordinary winter', d: 'Cold, then colder.', m: {} },
  { id: 'mild', t: 'A slow start', d: 'The first week is 4 °C milder. From day 12 it is 3 °C colder.', m: { mild: true } },
  { id: 'snowy', t: 'A snowy winter', d: 'Hare tracks are easy to read, so snares catch more.', m: { snare: 0.06 } },
  { id: 'windy', t: 'A windy winter', d: 'Chop on the lake, so fish bite more.', m: { fish: 0.05 } },
];
export function levelPick() {
  const mx = Math.max(1, Math.min(6, G.META.maxSeason | 0 || 1)),
    p = G.META.level || {};
  return { season: Math.max(1, Math.min(mx, p.season | 0 || 1)), winter: LV_WINTERS.some((w) => w.id === p.winter) && mx > 1 ? p.winter : 'plain' };
}
export function levelOf(season, winter) {
  const a = (LV_SEASONS[season - 1] || LV_SEASONS[0]).m,
    b = (LV_WINTERS.find((w) => w.id === winter) || LV_WINTERS[0]).m;
  if (season <= 1 && winter === 'plain') return null;
  const m: Record<string, unknown> = { season, winter };
  ['temp', 'fish', 'snare', 'nightMorale'].forEach((k) => {
    const v = (a[k] || 0) + (b[k] || 0);
    if (v) m[k] = Math.round(v * 100) / 100;
  });
  if (b.mild) m.mild = true;
  return m;
}
export const levelName = () => {
  const L = G.V && G.V.level;
  if (!L) return '';
  const w = LV_WINTERS.find((x) => x.id === L.winter);
  return (LV_SEASONS[L.season - 1] || LV_SEASONS[0]).t.split(' · ')[0] + (w && w.id !== 'plain' ? ' · ' + w.t.toLowerCase() : '');
};
export function levelRows() {
  const mx = Math.max(1, Math.min(6, G.META.maxSeason | 0 || 1));
  if (mx < 2) return null;
  const p = levelPick();
  const box = document.createElement('div');
  box.className = 'levels';
  const row = (label, items, cur, set) => {
    const h = document.createElement('p');
    h.innerHTML = `<b>${label}</b>`;
    box.appendChild(h);
    const g = document.createElement('div');
    g.className = 'kit';
    box.appendChild(g);
    items.forEach((it) => {
      const b = btn(
        `<b>${it.t}</b><small>${it.d}</small>`,
        () => {
          set(it);
          g.querySelectorAll('button').forEach((x) => x.classList.remove('on'));
          b.classList.add('on');
        },
        'choice' + (it.key === cur ? ' on' : ''),
      );
      g.appendChild(b);
    });
  };
  row(
    'Season',
    LV_SEASONS.slice(0, mx).map((x, i) => ({ ...x, key: i + 1 })),
    p.season,
    (it) => {
      G.META.level = { ...levelPick(), season: it.key };
      saveMeta(G.META);
    },
  );
  row(
    'Kind of winter',
    LV_WINTERS.map((x) => ({ ...x, key: x.id })),
    p.winter,
    (it) => {
      G.META.level = { ...levelPick(), winter: it.key };
      saveMeta(G.META);
    },
  );
  return box;
}
