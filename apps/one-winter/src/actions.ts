import { btn, cardEl, closeModal, log, modalEl, openModal } from './dom.ts';
import { P, walkTo } from './figure.ts';
import { refresh } from './hud.ts';
import { hasKit } from './kit.ts';
import { SCENES } from './map.ts';
import { maybeEvent } from './nightcards.ts';
import { SP, sideScene, sideSpot, sideTreeAt, sideTreeOf } from './place.ts';
import { SES, T, saveX } from './run.ts';
import { sfx } from './sound.ts';
import { G } from './state.ts';
import { carryWords, clockStr, durStr, noEmo } from './words.ts';

export const ACTIONS = {};
export function standing() {
  const f = sideScene('woods').fell;
  return f
    .map((t, i) => i)
    .filter((i) => !G.S.felled.includes(i))
    .sort((a, b) => Math.abs(f[a].x - 640) - Math.abs(f[b].x - 640));
}
export function treeAt(x, y) {
  return sideTreeAt(x, y);
}
export const SECTIONS = {
  camp: [
    [
      'Fire & food',
      ['a-fire', 'a-friction', 'a-firenoferro', 'a-boil', 'a-cook', 'a-smoke', 'a-smokeHuge', 'a-woodCamp', 'a-wood', 'a-rocks', 'a-dropoff'],
    ],
    [
      'Build & craft',
      [
        'a-shelter',
        'a-dugout',
        'a-insulate',
        'a-firepit',
        'a-rack',
        'a-hugeRack',
        'a-cache',
        'a-jug',
        'a-picker',
        'a-campSnares',
        'a-stove',
        'a-reflector',
        'a-shingles',
        'a-snowWall',
      ],
    ],
    ['Gear & repairs', ['a-sharpenAxe', 'a-maintainFerro', 'a-haftAxe', 'a-repairBoots', 'a-patchRoof', 'a-poultice']],
    ['Comforts', ['a-flute', 'a-chair', 'a-table', 'a-bed', 'a-confess', 'a-treemark', 'a-feedjay', 'a-wash', 'a-letterPartner', 'a-letterParents']],
  ],
  shore: [
    ['Fishing', ['a-lines', 'a-iceLine', 'a-iceFish', 'a-checkIce', 'a-iceCache', 'a-moveLine', 'a-net', 'a-deploynet', 'a-checkShore']],
    ['Shoreline', ['a-fetch', 'a-rocks', 'a-clay', 'a-stream']],
  ],
  woods: [
    ['Food', ['a-forage', 'a-snare', 'a-moveSnare', 'a-checkTraps']],
    ['The hunt', ['a-scout']],
    ['Materials', ['a-wood', 'a-firewood', 'a-moss']],
  ],
  all: [
    ['Hunt chain', ['a-follow', 'a-shot', 'a-trail', 'a-carve', 'a-haul', 'a-invest']],
    ['Recover & call', ['a-tinder', 'a-call', 'a-music', 'a-rest', 'a-sitwatch', 'a-poultice']],
  ],
};
export const SPOTS = {
  camp: {
    fire: ['a-fire', 'a-friction', 'a-firenoferro', 'a-boil', 'a-cook', 'a-firepit', 'a-stove', 'a-reflector', 'a-jug'],
    pot: ['a-boil', 'a-cook'],
    shelter: ['a-shelter', 'a-dugout', 'a-insulate', 'a-bed', 'a-shingles', 'a-snowWall', 'a-patchRoof', 'sleep', 'early'],
    pile: ['a-woodCamp', 'a-wood', 'a-rocks', 'a-dropoff', 'a-sharpenAxe', 'a-haftAxe'],
    rack: ['a-rack', 'a-hugeRack', 'a-smoke', 'a-smokeHuge', 'a-campSnares'],
    cache: ['a-cache'],
    stump: ['a-chair', 'a-table', 'a-flute', 'a-picker', 'a-maintainFerro', 'a-repairBoots', 'a-poultice', 'a-music'],
    crate: ['a-confess', 'a-treemark', 'a-letterPartner', 'a-letterParents', 'a-feedjay', 'a-wash'],
    pack: ['pack'],
  },
  shore: {
    rock: ['a-rocks', 'a-clay', 'a-iceFish', 'a-checkIce', 'a-iceCache'],
    line: ['a-lines', 'a-iceLine', 'a-moveLine', 'a-net', 'a-deploynet', 'a-checkShore'],
    drift: ['a-fetch', 'a-stream'],
    bush: ['a-tinder'],
  },
  woods: {
    deadfall: ['a-firewood', 'a-wood'],
    snares: ['a-snare', 'a-moveSnare', 'a-checkTraps'],
    snag: ['a-forage', 'a-moss', 'a-tinder'],
    tree: ['a-wood'],
  },
};
export const SPOTNAME = {
  fire: 'The fire',
  pot: 'The pot',
  shelter: 'Your shelter',
  pile: 'Woodpile',
  rack: 'Smoking rack',
  cache: 'Food cache',
  stump: 'The stump',
  crate: 'Camera crate',
  pack: 'Your pack',
  rock: 'The rocks',
  line: 'Lines and net',
  drift: 'The water',
  bush: 'The bushes',
  deadfall: 'Deadfall',
  snares: 'Snare runs',
  snag: 'Old snag',
  tree: 'Spruce',
};
export const PATHS = { 'a-shelter': 'shelter', 'a-dugout': 'dugout', 'a-firepit': 'firepit', 'a-rack': 'rack', 'a-cache': 'cache' };
export const entryMap = () => {
  const m = new Map();
  (G.VW ? G.VW.panel : []).forEach((e) => m.set(e.id, e));
  const h = G.VW && G.VW.hud,
    ht = (id) => (h && h.get(id) ? noEmo(String(h.get(id).html || (h.get(id).text ?? '')).replace(/<[^>]+>/g, '')) : '');
  if (h) {
    m.set('sleep', {
      id: 'sleep',
      label: 'Sleep',
      onclick: 'actSleep()',
      loc: 'all',
      visible: true,
      enabled: !(h.get('sleepBtn') || {}).disabled && !G.V.over,
      detail: ht('sleep-sub'),
    });
    m.set('early', {
      id: 'early',
      label: ht('early-label') || 'Turn in early',
      onclick: 'actTurnInEarly()',
      loc: 'all',
      visible: !(h.get('earlyBtn') || {}).hidden,
      enabled: !G.V.over,
      detail: ht('early-sub'),
    });
    m.set('pack', {
      id: 'pack',
      label: 'Open your pack',
      onclick: '',
      loc: 'camp',
      visible: true,
      enabled: true,
      detail: 'What you carry, what you wear, food and water.',
    });
  }
  return m;
};
export function rebuildActions() {
  Object.keys(ACTIONS).forEach((k) => delete ACTIONS[k]);
  Object.entries(SPOTS).forEach(([site, spots]) =>
    Object.entries(spots).forEach(([spot, ids]) => {
      ACTIONS[site + ':' + spot] = { site, spot, ids, name: () => SPOTNAME[spot] || spot };
    }),
  );
}
rebuildActions();
export function avail(id) {
  const a = ACTIONS[id];
  if (!a || !G.V) return null;
  const m = entryMap(),
    es = a.ids.map((i) => m.get(i)).filter((e) => e && e.visible);
  if (!es.length) return null;
  return es.some((e) => e.enabled) ? true : noEmo(es[0].detail);
}
export function spotOf(id) {
  const a = ACTIONS[id];
  if (!a || !a.spot || !G.S || a.site !== G.S.site) return null;
  if (a.spot === 'tree') {
    if (G.S.site !== 'woods') return null;
    const i = G.S.target != null ? G.S.target : standing()[0];
    if (i == null) return null;
    const t = sideTreeOf(i);
    return [t.x, t.b - t.h * 0.35, Math.max(40, t.h * 0.25)];
  }
  if (a.spot === 'cache') {
    const c = SP.camp.cache;
    return [c[0], c[1] - 34, 62];
  }
  if (a.spot === 'line') {
    const l = SP.shore.lines;
    return [(l[0][0] + l[1][0]) / 2 + 40, (l[0][1] + l[1][1]) / 2 - 40, 110];
  }
  return sideSpot(a.spot);
}
export function doAction(id) {
  if (!G.S || !G.V || G.S.over || !modalEl.hidden || G.FLY || G.CINE) return;
  const a = ACTIONS[id];
  if (!a || a.site !== G.S.site) return;
  const s = spotOf(id);
  if (s) walkTo(s);
  spotCard(a);
}
export function travel(site) {
  if (!G.V || G.V.over || !modalEl.hidden || G.V.loc === site || G.FLY || G.CINE) return;
  const t = G.VW.hud.get('tab-' + site);
  if (t && t.disabled) return;
  sfx('step');
  SES.click(`goTo('${site}')`);
  if (G.V.loc === site && !G.VW.modal) setTimeout(maybeEvent, 900);
}
export function treeClick(i) {
  if (!G.S || !G.V || G.S.over || !modalEl.hidden || G.FLY || G.CINE) return;
  if (G.S.site === 'woods') {
    const e = entryMap().get('a-wood');
    if (!e || !e.visible) {
      log('The axe stays in the belt. Logs come later.');
      return;
    }
    G.S.target = i;
    if (!e.enabled) {
      log(noEmo(e.detail));
      return;
    }
    const t = sideTreeOf(i);
    if (t) {
      walkTo([t.x, t.b, 40]);
      P.work = 1.3;
    }
    const w0 = G.V.stock.wood + G.V.carry.wood;
    runEntry(e);
    if (G.VW && G.VW.state.stock.wood + G.VW.state.carry.wood > w0 && !G.OWX.felled.includes(i)) {
      G.OWX.felled.push(i);
      saveX();
      refresh();
    }
    return;
  }
  const t = sideScene(G.S.site).mid[i];
  if (t) walkTo([t.x, t.b, 40]);
  log(G.S.site === 'camp' ? 'You leave it standing. The trees around camp keep the wind off you.' : 'Spruce, too far from camp to drag.');
}
export function runEntry(e) {
  if (!e || !G.V || G.V.over) return;
  if (!e.enabled) {
    if (PATHS[e.id] && T.upgradePath(PATHS[e.id])) {
      buildCard(PATHS[e.id], e);
      return;
    }
    log(noEmo(e.detail));
    return;
  }
  if (e.id === 'pack') {
    packCard();
    return;
  }
  const path = PATHS[e.id],
    plan = path && T.upgradePath(path);
  if (plan && T.jobPlan) {
    const nx = plan.steps.find((s) => s.state === 'next');
    if (nx && T.jobPlan(`${path}.${nx.step}`)) {
      buildCard(path, e);
      return;
    }
  }
  if (e.id === 'a-insulate' && T.jobPlan(`a-insulate.${(G.V.insulation | 0) + 1}`)) {
    jobCard(`a-insulate.${(G.V.insulation | 0) + 1}`, noEmo(e.label), e);
    return;
  }
  if (T.jobPlan && T.jobPlan(e.id)) {
    jobCard(e.id, noEmo(e.label), e);
    return;
  }
  P.work = 1.3;
  sfx(/wood|fell|firewood/i.test(e.onclick) ? 'chop' : 'step');
  closeModal();
  SES.click(e.onclick);
}
export function entryBtn(e) {
  const b = btn(
    `<b>${noEmo(e.label)}</b>${e.detail ? `<small>${noEmo(e.detail)}</small>` : ''}`,
    () => {
      closeModal();
      runEntry(e);
    },
    'choice',
  );
  b.disabled = !e.enabled && !PATHS[e.id];
  if (!e.enabled && PATHS[e.id]) b.style.opacity = '.6';
  return b;
}
export function spotCard(a) {
  const m = entryMap(),
    es = a.ids.map((i) => m.get(i)).filter((e) => e && e.visible);
  if (!es.length) return;
  if (es.length === 1 && es[0].id !== 'pack' && !PATHS[es[0].id]) {
    runEntry(es[0]);
    return;
  }
  if (es[0].id === 'pack') {
    packCard();
    return;
  }
  cardEl.classList.remove('wide');
  cardEl.dataset.v = '';
  cardEl.innerHTML = `<p class="k">${SCENES[G.S.site].name} · ${clockStr()}</p><h2>${a.name()}</h2>`;
  es.forEach((e) => cardEl.appendChild(entryBtn(e)));
  cardEl.appendChild(btn('Back', closeModal, 'go'));
  openModal();
}
// Sir's builds (rc.4, rc.8): each step is a few small jobs, one click each, paid as you go.
export function buildCard(path, e) {
  const U = T.UPGRADE_TEXT,
    p = T.upgradePath(path),
    nx = p.steps.find((s) => s.state === 'next');
  cardEl.classList.remove('wide');
  cardEl.dataset.v = '';
  const names = U.names[path],
    steps = U.steps[path];
  cardEl.innerHTML = `<p class="k">${U.routes[path].title} · ${clockStr()}</p><h2>${names[p.current]}</h2><p>${U.about[path][p.current]}</p>
   <ol class="story">${p.steps
     .map(
       (s) =>
         `<li style="opacity:${s.state === 'built' ? 0.45 : s.state === 'next' ? 1 : 0.75}">${s.state === 'built' ? 'Done: ' : ''}${s.state === 'next' ? '<b>' : ''}${steps[s.step - 1] || ''}${s.state === 'next' ? '</b>' : ''} <span class="muted">· ${
           Object.entries(s.needs)
             .map(([m, n]) => `${n} ${m}`)
             .join(', ') || 'no materials'
         } · ${s.energy} energy · ${durStr(s.hours)}</span></li>`,
     )
     .join('')}</ol>
   ${nx ? '' : `<p>${U.done}</p>`}
   ${p.settling ? `<p class="muted">${U.settling}</p>` : ''}`;
  if (nx) {
    const key = `${path}.${nx.step}`;
    const b = btn(
      `<b>${(T.jobPlan(key) || {}).done > 0 ? U.resume(steps[nx.step - 1]) : U.go(steps[nx.step - 1])}</b>`,
      () => jobCard(key, steps[nx.step - 1], e),
      'choice',
    );
    b.disabled = !(T.jobPlan(key) || {}).open || !e.enabled;
    if (b.disabled && e.detail) b.innerHTML += `<small>${noEmo(e.detail)}</small>`;
    cardEl.appendChild(b);
  }
  cardEl.appendChild(btn('Back', closeModal, 'go'));
  openModal();
}
export function jobCard(key, name, e) {
  const spec = T.BUILD_TASKS[key],
    plan = T.jobPlan(key);
  if (!spec || !plan) {
    closeModal();
    SES.click(e.onclick);
    return;
  }
  const done = plan.done,
    job = plan.jobs[done];
  cardEl.classList.remove('wide');
  cardEl.dataset.v = '';
  cardEl.innerHTML = `<p class="k">${name} · ${clockStr()}</p><ol class="story">${spec.jobs
    .map(
      (j, i) =>
        `<li style="opacity:${i < done ? 0.45 : 1}">${i < done ? 'Done: ' : ''}${j}${
          i === done && job
            ? ` <span class="muted">· ${Object.entries(job.needs)
                .map(([m, n]) => `${n} ${m}`)
                .join(', ')}${Object.keys(job.needs).length ? ' · ' : ''}${job.energy} energy · ${durStr(job.hours)}</span>`
            : ''
        }</li>`,
    )
    .join('')}</ol>`;
  const go = btn(
    `<b>${spec.jobs[done]}</b>`,
    () => {
      const d0 = G.V.day,
        a0 = JSON.stringify(G.V.acts);
      P.work = 1.3;
      sfx(spec.motion === 'chop' ? 'chop' : 'step');
      SES.click(`actJob('${key}')`);
      if (G.VW.modal || G.VW.endScreen || G.V.day !== d0) return;
      const p2 = T.jobPlan(key);
      if (p2 && p2.done > done && p2.done < p2.of) jobCard(key, name, e);
      else if (JSON.stringify(G.V.acts) !== a0 || !p2) closeModal();
      else jobCard(key, name, e);
    },
    'choice',
  );
  go.disabled = !plan.open;
  cardEl.appendChild(go);
  cardEl.appendChild(btn('Stop for now', closeModal, 'go'));
  openModal();
}
export function packCard() {
  const h = G.VW.hud,
    ht = (id) => (h.get(id) ? noEmo(carryWords(String(h.get(id).html || (h.get(id).text ?? '')).replace(/<[^>]+>/g, ''))) : '');
  cardEl.classList.remove('wide');
  cardEl.dataset.v = '';
  cardEl.innerHTML = `<p class="k">Your pack · ${clockStr()}</p><h2>What you have</h2>
   <div class="stats"><span>Logs<b>${ht('inv-wood')}</b></span><span>Firewood<b>${ht('inv-firewood')}</b></span><span>Moss<b>${ht('inv-moss')}</b></span><span>Tinder<b>${ht('inv-tinder')}</b></span>
   <span>Rocks<b>${ht('inv-rocks')}</b></span><span>Clay<b>${ht('inv-clay')}</b></span><span>Meat<b>${ht('inv-meat')}</b></span><span>Arrows<b>${ht('inv-arrows')}</b></span></div>
   <p class="muted">Kit: ${T.KIT_POOL.filter((k) => hasKit(k.id))
     .map((k) => {
       const w = (G.V.gear || {})[k.id],
         I = T.INVENTORY_TEXT;
       return k.label + (w !== undefined && I ? ` (${I.condition(w)})` : '');
     })
     .join(', ')}</p>`;
  const eat = [
    ['eatBerriesBtn', 'eatBerries()', 'Eat berries'],
    ['eatCookedBtn', 'eatCooked()', 'Eat a cooked meal'],
    ['eatSmokedBtn', 'eatSmoked()', 'Eat smoked meat'],
    ['drinkBtn', 'actDrink()', 'Drink clean water'],
  ];
  eat.forEach(([id, on, t]) => {
    const x = h.get(id);
    if (!x || x.hidden) return;
    const b = btn(
      `<b>${t}</b><small>${ht(id)}</small>`,
      () => {
        closeModal();
        sfx('step');
        SES.click(on);
      },
      'choice',
    );
    b.disabled = x.disabled || G.V.over;
    cardEl.appendChild(b);
  });
  const r = T.rationsLeft ? T.rationsLeft() : 0;
  if (r > 0)
    cardEl.appendChild(
      btn(
        `<b>Eat a ration</b><small>${r} left · +20 food</small>`,
        () => {
          closeModal();
          SES.click('eatRation()');
        },
        'choice',
      ),
    );
  if (T.wearing)
    (['jacket', 'shell'] as const).forEach((g) => {
      const on = T.wearing(g);
      cardEl.appendChild(
        btn(
          `<b>${on ? 'Take off' : 'Put on'} the ${g === 'jacket' ? 'thick jacket' : 'rain shell'}</b><small>${on ? 'You have it on.' : 'In the pack.'} A minute.</small>`,
          () => {
            closeModal();
            SES.click(`wear('${g}')`);
          },
          'choice',
        ),
      );
    });
  cardEl.appendChild(btn('Close the pack', closeModal, 'go'));
  openModal();
}
