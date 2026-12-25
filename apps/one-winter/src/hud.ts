import { PATHS, SECTIONS, entryMap, runEntry, travel } from './actions.ts';
import { clamp } from './art.ts';
import { $, acts, hud, logEl, modalEl } from './dom.ts';
import { SCENES, ensureScene } from './map.ts';
import { drawSideBg, drawSideProps } from './place.ts';
import { SES, T, vDusk } from './run.ts';
import { sfx } from './sound.ts';
import { G } from './state.ts';
import { WXL, carryWords, hhmm, noEmo } from './words.ts';

export const ICONS = {
  wood: '<rect x="3" y="12" width="17" height="6" rx="3" fill="#7a5532"/><rect x="5" y="6" width="17" height="6" rx="3" fill="#8a6038"/><circle cx="6" cy="15" r="3" fill="#d9b483" stroke="#7a5532"/><circle cx="8" cy="9" r="3" fill="#e2bf8e" stroke="#8a6038"/><circle cx="8" cy="9" r="1" fill="#b08858"/>',
  fish: '<path d="M2 12c3-5 11-6 15 0-4 6-12 5-15 0z" fill="#8fa7b0"/><path d="M4 12c3 2 9 3 13 0" stroke="#c9d6da" stroke-width="1.4" fill="none"/><path d="M17 12l5-4v8z" fill="#6f8a94"/><circle cx="6" cy="10.8" r="1" fill="#22303a"/>',
  hare: '<ellipse cx="13" cy="16" rx="7" ry="5" fill="#e6e2d6"/><circle cx="7" cy="13" r="3.4" fill="#ece8dc"/><ellipse cx="6" cy="6.5" rx="1.6" ry="4.6" fill="#ece8dc" transform="rotate(-12 6 6.5)"/><ellipse cx="9" cy="6.8" rx="1.6" ry="4.6" fill="#ddd8ca" transform="rotate(10 9 6.8)"/><circle cx="6" cy="12.5" r=".8" fill="#22303a"/><circle cx="20" cy="15" r="1.6" fill="#fff"/>',
  fire: '<path d="M12 3c2 3 5 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z" fill="#f0a040"/><path d="M12 8c1 2 2 3 2 5a2 2 0 0 1-4 0c0-1 1-2 2-5z" fill="#ffd27a"/><rect x="3" y="17" width="18" height="3" rx="1.5" fill="#7a5532" transform="rotate(-12 12 18.5)"/><rect x="3" y="17" width="18" height="3" rx="1.5" fill="#8a6038" transform="rotate(12 12 18.5)"/>',
  pitch:
    '<rect x="6" y="9" width="12" height="11" rx="2" fill="#8a9294"/><rect x="5" y="7" width="14" height="3" rx="1" fill="#a9b0b2"/><path d="M9 12c1 3 0 5 3 6 3-1 2-3 3-6z" fill="#e0a040"/><circle cx="12" cy="5" r="1.6" fill="#e0a040"/>',
  ankle:
    '<path d="M8 3h6v10l5 4v3H7l1-7z" fill="#5a4a3e"/><rect x="7" y="8" width="8" height="5" rx="1" fill="#e8e2d2"/><path d="M8 10.5h6" stroke="#c9a" stroke-width="1"/>',
};
export const OPEN = {};
export const BARS = [
  ['energy', 'Energy', '#E0B050'],
  ['health', 'Health', '#7F9DAD'],
  ['hunger', 'Food', '#A7AC98'],
  ['thirst', 'Water', '#6F9FC0'],
  ['warmth', 'Warmth', '#D07A2C'],
  ['morale', 'Morale', '#E4E7E3'],
  ['stress', 'Stress', '#9C6B8E'],
];
export function refresh() {
  if (!G.S) return;
  G.current = ensureScene(G.S.site);
  const gctx = $('ground').getContext('2d');
  gctx.drawImage(drawSideBg(G.S.site), 0, 0);
  drawSideProps(gctx);
  if (!G.V) {
    $('cDay').textContent = 'DAY 1 · 6:00';
    $('cWx').textContent = '';
    $('cFc').textContent = '';
    $('rivals').innerHTML = '';
    hud.innerHTML = '';
    $('gear').innerHTML = '';
    acts.innerHTML = '';
    $('map').innerHTML = '';
    return;
  }
  const h = G.VW.hud,
    ht = (id) => (h.get(id) ? noEmo(carryWords(String(h.get(id).html || (h.get(id).text ?? '')).replace(/<[^>]+>/g, ''))) : '');
  $('cDay').textContent = `DAY ${G.V.day} · ${hhmm(G.V.hour)}`;
  $('cWx').textContent = WXL();
  $('cFc').textContent = ht('chip-wet') + ' · ' + ht('pillWeight');
  {
    const a = T.dawnHour(),
      b = vDusk() + 1.5,
      el = $('cSlots');
    el.innerHTML = `<b style="width:${clamp((G.V.hour - a) / (b - a), 0, 1) * 100}%"></b><u style="left:${((vDusk() - a) / (b - a)) * 100}%"></u>`;
  }
  $('rivals').innerHTML = `<b>${T.rivalsShown()}</b> ${T.rivalsShown() === 1 ? 'rival' : 'rivals'} left`;
  $('rivals').hidden = false; // Sir 11-19: "show"
  const mp = $('map');
  mp.innerHTML = '';
  ['camp', 'shore', 'woods'].forEach((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = SCENES[k].name;
    if (k === G.V.loc) b.className = 'here';
    const tb = h.get('tab-' + k);
    b.disabled = k === G.V.loc || !!(tb && tb.disabled) || G.V.over;
    b.title = ht('tt-' + k) + ` (${k[0].toUpperCase()})`;
    b.onclick = () => travel(k);
    mp.appendChild(b);
  });
  const bar = (k, n, c) => {
    const v = k === 'energy' ? (G.V.energy / G.V.maxEnergy) * 100 : G.V[k],
      val = k === 'energy' ? ht('val-energy') : Math.round(G.V[k]),
      low = k === 'stress' ? v > 75 : v < 25;
    return `<div class="row${low ? ' low' : ''}"><span>${n}</span><div class="bar"><span style="width:${clamp(v, 0, 100)}%;--c:${c}"></span></div><b>${val}</b></div>`;
  };
  const chips = [
    ht('chip-fire'),
    ht('chip-shelter'),
    !(h.get('chip-injury') || {}).hidden ? ht('chip-injury') : '',
    !(h.get('chip-wolf') || {}).hidden ? ht('chip-wolf') : '',
    ht('conditionChips'),
    ht('carryChips'),
    ht('gearChips'),
  ].filter(Boolean);
  hud.innerHTML = BARS.map(([k, n, c]) => bar(k, n, c)).join('') + `<p class="chips">${chips.join(' · ')}</p>`;
  const ic = (k, n, title, off) =>
    `<span class="${off ? 'off' : ''}" title="${title}"><svg viewBox="0 0 24 24">${ICONS[k]}</svg>${n ? `<i>${n}</i>` : ''}</span>`;
  const food = [
    ['eatBerriesBtn', 'eatBerries()', 'Berries'],
    ['eatCookedBtn', 'eatCooked()', 'Meal'],
    ['eatSmokedBtn', 'eatSmoked()', 'Smoked'],
    ['drinkBtn', 'actDrink()', 'Water'],
  ];
  $('gear').innerHTML =
    `<div class="inv">${ic('wood', G.V.stock.wood, 'Logs: ' + G.V.stock.wood, !G.V.stock.wood)}${ic('fire', G.S.fire > 0 ? Math.ceil(G.S.fire) + 'h' : 0, G.S.fire > 0 ? `Fire: about ${Math.ceil(G.S.fire)} more hours` : 'Fire: out', !(G.S.fire > 0))}</div>
    <div class="eat">${food
      .map(([id, on, t]) => {
        const x = h.get(id);
        if (!x || x.hidden) return '';
        return `<button type="button" data-on="${on}" ${x.disabled || G.V.over ? 'disabled' : ''} title="${ht(id)}">${t} <b>${(ht(id).match(/\d+(\/\d+)?/) || [''])[0]}</b></button>`;
      })
      .join('')}</div>`;
  $('gear')
    .querySelectorAll('button[data-on]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          if (!modalEl.hidden || G.FLY || G.CINE) return;
          sfx('step');
          SES.click(b.dataset.on);
        }),
    );
  // the actions: Sir's sections, one open at a time
  const m = entryMap(),
    loc = G.V.loc,
    secs = [...(SECTIONS[loc] || []), ...SECTIONS.all]
      .map(([t, ids]) => [t, ids.map((i) => m.get(i)).filter((e) => e && e.visible)])
      .filter(([, es]) => es.length);
  const hunt = secs.find(([t]) => t === 'Hunt chain');
  if (hunt) OPEN[loc] = 'Hunt chain';
  if (!secs.some(([t]) => t === OPEN[loc])) OPEN[loc] = (secs.find(([, es]) => es.some((e) => e.enabled)) || secs[0] || [''])[0];
  acts.innerHTML = `<h3>${SCENES[loc].name} · ${hhmm(G.V.hour)}</h3>${ht('signsLine') && loc !== 'camp' ? `<p class="signs">${ht('signsLine')}</p>` : ''}`;
  secs.forEach(([t, es]) => {
    const hd = document.createElement('button');
    hd.type = 'button';
    hd.className = 'sec' + (OPEN[loc] === t ? ' on' : '');
    hd.innerHTML = `${t}<span>${es.filter((e) => e.enabled).length}/${es.length}</span>`;
    hd.onclick = () => {
      OPEN[loc] = OPEN[loc] === t ? '' : t;
      refresh();
    };
    acts.appendChild(hd);
    if (OPEN[loc] !== t) return;
    es.forEach((e) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'act';
      b.dataset.id = e.id;
      b.innerHTML = `<b>${noEmo(e.label)}</b>${e.detail ? `<small>${noEmo(e.detail)}</small>` : ''}`;
      b.disabled = (!e.enabled && !PATHS[e.id]) || G.V.over;
      if (!e.enabled && PATHS[e.id]) b.style.opacity = '.6';
      b.onclick = () => {
        if (!modalEl.hidden || G.FLY || G.CINE) return;
        runEntry(e);
      };
      acts.appendChild(b);
    });
  });
  const night = document.createElement('div');
  night.className = 'night';
  [
    ['sleep', 'Sleep'],
    ['early', 'Turn in early'],
  ].forEach(([id, t]) => {
    const e = m.get(id);
    if (!e || !e.visible) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'act';
    b.innerHTML = `<b>${t}</b><small>${noEmo(e.detail)}</small>`;
    b.disabled = !e.enabled;
    b.onclick = () => {
      if (!modalEl.hidden || G.FLY || G.CINE) return;
      runEntry(e);
    };
    night.appendChild(b);
  });
  const tp = document.createElement('button');
  tp.type = 'button';
  tp.className = 'act phone';
  tp.innerHTML = '<b>Sat phone</b>';
  tp.disabled = !!(h.get('tapBtn') || {}).disabled || G.V.over;
  tp.onclick = () => {
    if (!modalEl.hidden || G.FLY || G.CINE) return;
    SES.click('confirmTapOut()');
  };
  night.appendChild(tp);
  acts.appendChild(night);
  [...acts.querySelectorAll<HTMLElement>('.act')].slice(0, 9).forEach((b, i) => (b.dataset.k = String(i + 1)));
  logEl.innerHTML = G.S.log.map((l) => `<p>${l}</p>`).join('');
}
