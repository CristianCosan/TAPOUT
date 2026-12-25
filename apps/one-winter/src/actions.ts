import { backBtn, btn, cardEl, closeModal, log, modalEl, onClose, openModal } from './dom.ts';
import { PACK_TEXT, SCREEN_TEXT } from '@tapout/content';
import type { UpgradeId } from '@tapout/core';
import { refresh } from './hud.ts';
import { things } from './things.ts';
import { icon } from './icons.ts';
import { hasKit, kitIcon, kitName } from './kit.ts';
import { SCENES } from './map.ts';
import { nextTree, placeOf, treeOf } from './places.ts';
import { SES, T, saveX } from './run.ts';
import { busy, him, leave, perform, performId, walkTo } from './scene.ts';
import { ON_THE_SPOT, doingOf, type Doing } from './doing.ts';
import { target } from './life.ts';
import { drawBow } from './bow.ts';
import { keepsakeRow } from './keepsakes.ts';
import { buildingAloud } from './think.ts';
import { clamp } from './world/ink.ts';
import { G } from './state.ts';
import { clockStr, durStr, noEmo } from './words.ts';

export const ACTIONS = {};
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
export const PATHS: Record<string, UpgradeId> = { 'a-shelter': 'shelter', 'a-dugout': 'dugout', 'a-firepit': 'firepit', 'a-rack': 'rack', 'a-cache': 'cache' };
export const entryMap = () => {
  const m = new Map();
  (G.VW ? G.VW.panel : []).forEach((e) => m.set(e.id, e));
  const h = G.VW && G.VW.hud;
  if (h) {
    m.set('sleep', {
      id: 'sleep',
      label: SCREEN_TEXT.sleep.name,
      onclick: 'actSleep()',
      loc: 'all',
      visible: true,
      enabled: !(h.get('sleepBtn') || {}).disabled && !G.V.over,
      detail: G.V.loc === 'camp' ? SCREEN_TEXT.sleep.words : SCREEN_TEXT.sleep.walk,
    });
    m.set('early', {
      id: 'early',
      label: G.V.loc === 'camp' ? SCREEN_TEXT.early.name : SCREEN_TEXT.early.walk,
      onclick: 'actTurnInEarly()',
      loc: 'all',
      visible: !(h.get('earlyBtn') || {}).hidden,
      enabled: !G.V.over,
      detail: SCREEN_TEXT.early.words,
    });
    for (const t of things()) if (t.use)
      m.set(t.id === 'water' ? 'drink' : `eat${{ berries: 'Berries', meal: 'Cooked', smoked: 'Smoked', ration: 'Ration' }[t.id as string]}`, {
        id: t.id, label: t.id === 'water' ? 'Drink' : `Eat ${{ berries: 'berries', meal: 'the hot meal', smoked: 'smoked food', ration: 'a ration' }[t.id as string]}`,
        onclick: t.use.on, loc: 'all', visible: !t.low, enabled: !G.V.over, detail: `${t.n} left`,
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
    const i = G.S.target ?? nextTree(), t = i == null ? null : treeOf(i);
    return t ? [t.x, t.b - t.h * 0.35, Math.max(40, t.h * 0.25)] : null;
  }
  return placeOf(a.spot);
}
export function doAction(id) {
  if (!G.S || !G.V || G.S.over || !modalEl.hidden || G.FLY || G.CINE || busy()) return;
  const a = ACTIONS[id];
  if (!a || a.site !== G.S.site) return;
  const s = spotOf(id);
  if (s) walkTo(s[0] + (him.x < s[0] ? -1 : 1) * Math.min(76, s[2]));
  spotCard(a);
}
export function travel(site) {
  if (!G.V || G.V.over || !modalEl.hidden || G.V.loc === site || G.FLY || G.CINE || busy()) return;
  const t = G.VW.hud.get('tab-' + site);
  if (t && t.disabled) return;
  leave(site, () => SES.click(`goTo('${site}')`));
}
export function treeClick(i) {
  if (!G.S || !G.V || G.S.over || !modalEl.hidden || G.FLY || G.CINE || busy()) return;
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
    const t = treeOf(i), w0 = G.V.stock.wood + G.V.carry.wood;
    runEntry(e, t ? { at: [t.x + (t.x > 900 ? 58 : -58), Math.max(776, t.b + 40)], face: t.x > 900 ? -1 : 1, pose: 'chop', secs: 2, sound: 'chop' } : undefined, () => {
      if (G.VW && G.VW.state.stock.wood + G.VW.state.carry.wood > w0 && !G.OWX.felled.includes(i)) {
        G.OWX.felled.push(i);
        saveX();
        refresh();
      }
    });
    return;
  }
  const t = treeOf(i);
  if (t) walkTo(t.x);
}
export function runEntry(e, how?: Doing, after?: () => void) {
  if (!e || !G.V || G.V.over || busy()) return;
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
  if (ON_THE_SPOT[e.onclick]) {
    closeModal();
    doHere(e.onclick);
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
  closeModal();
  const go = () => {
    SES.click(e.onclick);
    after?.();
  };
  if (e.id === 'a-shot') {
    const to = target(), dir = to && to.x < him.x ? -1 : 1, asks = !G.V.hunt.small && T.ambientTempC(false) > 0 && !G.V._introspectedShot;
    perform(to ? { at: [clamp(to.x - dir * 330, 300, 1200), 800], face: dir, pose: 'look', secs: 0.2, sound: 'none' } : null, asks ? go : () => drawBow(go));
    return;
  }
  if (how) perform(how, go);
  else if (e.id === 'a-wood' && G.S.site === 'woods' && nextTree() != null) treeClick(nextTree());
  else performId(e.id, go);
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
  cardEl.appendChild(backBtn('Back', closeModal));
  openModal();
}
/** The window he has open is remembered with the run, so closing the game in the middle of it loses nothing. */
function leftOpen(...what: string[]): void {
  if (!G.OWX) return;
  G.OWX.open = what;
  saveX();
}
onClose.push(() => {
  if (!G.OWX?.open) return;
  delete G.OWX.open;
  saveX();
});
export function openAgain(): void {
  const [kind, what, id, name] = (G.OWX?.open ?? []) as string[], e = id ? entryMap().get(id) : null;
  if (kind === 'pack') packCard();
  else if (kind === 'build' && e) buildCard(what, e);
  else if (kind === 'job' && e) jobCard(what, name, e);
}
const needs = (n: Record<string, number>): string => {
  const t = Object.entries(n).map(([m, k]) => `${k} ${m}`).join(', ');
  return t ? t + ' · ' : '';
};
// Sir's builds (rc.4, rc.8): each step is a few small jobs, one click each, paid as you go.
export function buildCard(path, e) {
  leftOpen('build', path, e.id);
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
         `<li class="${s.state === 'built' ? 'done' : s.state === 'next' ? 'now' : ''}">${s.state === 'built' ? 'Done: ' : ''}${steps[s.step - 1] || ''}${s.state === 'built' ? '' : ` <span class="muted">${needs(s.needs)}${s.energy} energy · ${durStr(s.hours)}</span>`}</li>`,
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
  cardEl.appendChild(backBtn('Back', closeModal));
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
  leftOpen('job', key, e.id, name);
  cardEl.classList.remove('wide');
  cardEl.dataset.v = '';
  cardEl.innerHTML = `<p class="k">${name} · ${clockStr()}</p><ol class="story">${spec.jobs
    .map(
      (j, i) =>
        `<li class="${i < done ? 'done' : i === done ? 'now' : ''}">${i < done ? 'Done: ' : ''}${j}${
          i === done && job ? ` <span class="muted">${needs(job.needs)}${job.energy} energy · ${durStr(job.hours)}</span>` : ''
        }</li>`,
    )
    .join('')}</ol>`;
  const go = btn(
    `<b>${spec.jobs[done]}</b>`,
    () => {
      const d0 = G.V.day,
        a0 = JSON.stringify(G.V.acts);
      const id = key.startsWith('a-') ? key.split('.')[0] : 'a-' + key.split('.')[0];
      closeModal();
      perform(doingOf(G.S.site, id), () => {
      SES.click(`actJob('${key}')`);
      if (G.VW.modal || G.VW.endScreen || G.V.day !== d0) return;
      const p2 = T.jobPlan(key);
      if (p2 && p2.done > done && p2.done < p2.of) jobCard(key, name, e);
      else if (JSON.stringify(G.V.acts) !== a0 || !p2) closeModal();
      else jobCard(key, name, e);
      buildingAloud(key, done + 1);
      });
    },
    'choice',
  );
  go.disabled = !plan.open;
  cardEl.appendChild(go);
  cardEl.appendChild(backBtn('Stop for now', closeModal));
  openModal();
}
/** Eating and drinking: he does it where he stands. */
export function doHere(on) {
  const w = ON_THE_SPOT[on];
  perform(w ? { at: [him.x, him.y], face: him.face, pose: w.pose, secs: w.secs, sound: 'none' } : null, () => SES.click(on));
}
/** The pack: what lies at camp, what you brought and how worn it is, what you wear. */
export function packCard() {
  leftOpen('pack');
  cardEl.classList.remove('wide');
  cardEl.dataset.v = '';
  const X = PACK_TEXT, ts = things().filter((t) => t.id !== 'fire' && t.id !== 'carry' && !t.low),
    kit = T.KIT_POOL.filter((k) => hasKit(k.id)).map((k) => {
      const w = (G.V.gear || {})[k.id];
      return `<span>${kitIcon(k.id)}${kitName(k)}${w !== undefined && w < 70 ? `<i>${T.INVENTORY_TEXT.condition(w)}</i>` : ''}</span>`;
    });
  cardEl.innerHTML = `<h2>${X.title}</h2><div class="haves">${ts.map((t) => `<span>${icon(t.icon)}${t.name}<b>${t.n}</b></span>`).join('')}</div>
   <h3>${X.brought}</h3><div class="haves">${kit.join('')}</div><h3>${X.home}</h3>`;
  cardEl.appendChild(keepsakeRow(packCard));
  for (const t of ts) if (t.use)
    cardEl.appendChild(btn(`<b>${t.use.text === 'Drink' ? X.drink : X.eat(t.name)}</b><small>${t.words}</small>`, () => {
      closeModal();
      doHere(t.use!.on);
    }, 'choice'));
  for (const g of ['jacket', 'shell'] as const) {
    const on = T.wearing(g), w = X.wear[g];
    cardEl.appendChild(btn(`<b>${on ? w.off : w.on}</b><small>${on ? w.worn : w.packed}</small>`, () => {
      closeModal();
      SES.click(`wear('${g}')`);
    }, 'choice'));
  }
  cardEl.appendChild(backBtn(X.close, closeModal));
  openModal();
}
