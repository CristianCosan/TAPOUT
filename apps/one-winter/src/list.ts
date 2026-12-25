// The list of what you can do here and now. What you can't do is folded away, with the reason next to it.
import { SCREEN_TEXT } from '@tapout/content';
import { PATHS, entryMap, runEntry } from './actions.ts';
import { $, acts, modalEl } from './dom.ts';
import { ACTION_ICON, icon } from './icons.ts';
import { busy, hurry } from './scene.ts';
import { G } from './state.ts';
import { noEmo } from './words.ts';

const X = SCREEN_TEXT, N = X.groups;
/** Which action stands under which heading, in the order you read them. */
const GROUPS: Record<string, Array<[string, string[]]>> = {
  camp: [
    [N.eat, ['eatRation', 'eatSmoked', 'eatCooked', 'eatBerries', 'drink']],
    [N.fire, ['a-fire', 'a-friction', 'a-firenoferro', 'a-boil', 'a-cook', 'a-smoke', 'a-smokeHuge', 'a-woodCamp', 'a-wood', 'a-tinder', 'a-dropoff']],
    [N.build, ['a-shelter', 'a-dugout', 'a-insulate', 'a-firepit', 'a-rack', 'a-hugeRack', 'a-cache', 'a-stove', 'a-reflector', 'a-shingles', 'a-snowWall', 'a-campSnares', 'a-rocks']],
    [N.repair, ['a-poultice', 'a-patchRoof', 'a-repairBoots', 'a-haftAxe', 'a-sharpenAxe', 'a-maintainFerro']],
    [N.comfort, ['a-music', 'a-confess', 'a-treemark', 'a-feedjay', 'a-wash', 'a-letterPartner', 'a-letterParents', 'a-flute', 'a-chair', 'a-table', 'a-bed', 'a-jug', 'a-picker']],
  ],
  shore: [
    [N.eat, ['eatRation', 'eatSmoked', 'eatCooked', 'eatBerries', 'drink']],
    [N.fish, ['a-checkShore', 'a-iceFish', 'a-lines', 'a-iceLine', 'a-checkIce', 'a-moveLine', 'a-net', 'a-deploynet', 'a-iceCache']],
    [N.shore, ['a-fetch', 'a-stream', 'a-rocks', 'a-clay', 'a-tinder']],
    [N.comfort, ['a-music', 'a-poultice']],
  ],
  woods: [
    [N.eat, ['eatRation', 'eatSmoked', 'eatCooked', 'eatBerries', 'drink']],
    [N.snares, ['a-checkTraps', 'a-snare', 'a-moveSnare', 'a-forage']],
    [N.track, ['a-scout']],
    [N.wood, ['a-wood', 'a-firewood', 'a-moss', 'a-tinder']],
    [N.comfort, ['a-music', 'a-poultice']],
  ],
};
const HUNT = ['a-shot', 'a-follow', 'a-trail', 'a-carve', 'a-haul', 'a-invest'];
const LAST = ['a-rest', 'a-sitwatch', 'a-call'];

export interface Cost { energy: number; time: string; rest: string; /** What makes it dearer than usual: night, snow, shivering. */ why: Array<keyof typeof X.dearer> }
/** "−5 energy · 30min · 3-5 firewood" taken apart, so every action can show the same things in the same places. */
export function costOf(detail: string): Cost {
  const c: Cost = { energy: 0, time: '', rest: '', why: [] }, rest: string[] = [];
  for (const p of noEmo(detail).split(' · ').map((q) => q.trim()).filter(Boolean)) {
    const e = /^[−-](\d+) energy$/.exec(p), t = /^(?:(\d+)h)?\s*(?:([\d-]+)\s*m(?:in)?)?$/.exec(p);
    if (e) c.energy = +e[1]!;
    else if (/^night \+/.test(p)) c.why.push('night');
    else if (/^post-snow/.test(p)) c.why.push('snow');
    else if (/^Shivering/.test(p)) c.why.push('shiver');
    else if (/^\d+%$|^free$|^pick a spot$/.test(p)) continue;
    else if (t && (t[1] || t[2]) && !c.time) c.time = [t[1] ? `${t[1]} h` : '', t[2] ? `${t[2]} min` : ''].filter(Boolean).join(' ');
    else rest.push(p);
  }
  c.rest = rest.join(' · ').replace(/(\d)min\b/g, '$1 min').replace(/(\d)h\b/g, '$1 h').replace(/ to camp stock| left here/g, (t) => (t.includes('left') ? ' left' : '')).replace(/ \([^)]*%[^)]*\)/g, '');
  return c;
}
export const costLine = (c: Cost, withRest = true): string => [c.time, c.energy ? `${c.energy} energy` : '', withRest ? c.rest : ''].filter(Boolean).join(' · ');

const OPEN = { notNow: false };
/** Shows on the energy bar what an action would leave. */
export function ghost(energy: number | null): void {
  const bar = document.querySelector<HTMLElement>('.bar[data-bar=energy]');
  if (!bar || !G.V) return;
  const left = energy == null ? null : Math.max(0, G.V.energy - energy);
  bar.classList.toggle('ghosted', energy != null && energy > 0);
  bar.style.setProperty('--left', left == null ? '' : `${(left / G.V.maxEnergy) * 100}%`);
  const n = bar.querySelector('b')!;
  n.textContent = String(Math.round(left != null && energy! > 0 ? left : G.V.energy));
}

const free = (): boolean => modalEl.hidden && !G.FLY && !G.CINE;
function row(e, off: boolean): HTMLButtonElement {
  const b = document.createElement('button'), c = costOf(e.detail || ''), plan = off && !!PATHS[e.id];
  b.type = 'button';
  b.className = 'act' + (off ? ' off' : c.why.length ? ' dear' : '') + (plan ? ' plan' : '');
  b.dataset.id = e.id;
  const small = off ? c.rest || costLine(c) : costLine(c);
  b.innerHTML = `${icon(ACTION_ICON[e.id] ?? 'eye')}<b>${noEmo(e.label)}</b>${small ? `<small>${small}</small>` : ''}`;
  b.disabled = (off && !plan) || G.V.over;
  if (!off) {
    b.addEventListener('pointerenter', () => ghost(c.energy));
    b.addEventListener('pointerleave', () => ghost(null));
    b.addEventListener('focus', () => ghost(c.energy));
    b.addEventListener('blur', () => ghost(null));
  }
  b.onclick = () => {
    if (!free()) return;
    if (busy()) hurry();
    runEntry(e);
  };
  return b;
}

/** What the list was built from: it is only rebuilt when something in it changed, so it never jumps under your finger. */
const SEEN = { key: '' };
export function drawList(): void {
  if (!G.V) {
    acts.replaceChildren();
    SEEN.key = '';
    return;
  }
  const m = entryMap(), loc: string = G.V.loc, used = new Set<string>();
  const take = (ids: string[]) => ids.map((i) => m.get(i)).filter((e) => e && e.visible && !used.has(e.id) && (used.add(e.id), true));
  const groups: Array<[string, ReturnType<typeof take>]> = [[N.hunt, take(HUNT)], ...(GROUPS[loc] ?? []).map(([t, ids]) => [t, take(ids)] as [string, ReturnType<typeof take>]), [N.rest, take(LAST)]];
  const night = take(['sleep', 'early']);
  const tired = night.find((e) => e.id === 'sleep')?.enabled;
  const off = groups.flatMap(([, es]) => es.filter((e) => !e.enabled));
  const key = JSON.stringify([loc, OPEN.notNow, G.V.over, groups.map(([t, es]) => [t, es.map((e) => [e.id, e.label, e.detail, e.enabled])]), tired]);
  if (key === SEEN.key) return;
  const moved = !SEEN.key.startsWith(`["${loc}"`), top = acts.querySelector('.scroll')?.scrollTop ?? 0;
  SEEN.key = key;
  const box = document.createElement('div');
  box.className = 'scroll';
  // A cost that has changed always says why: once, above the list, and in colour on everything it touches.
  const why = new Set(groups.flatMap(([, es]) => es.filter((e) => e.enabled).flatMap((e) => costOf(e.detail || '').why)));
  if (why.size) {
    const w = document.createElement('p');
    w.className = 'why';
    w.textContent = [...why].map((k) => X.dearer[k]).join(' ');
    box.append(w);
  }
  for (const [t, es] of groups) {
    const on = es.filter((e) => e.enabled);
    if (!on.length) continue;
    const h = document.createElement('h3');
    h.textContent = t;
    box.append(h, ...on.map((e) => row(e, false)));
  }
  if (off.length) {
    const f = document.createElement('button');
    f.type = 'button';
    f.className = 'fold' + (OPEN.notNow ? ' open' : '');
    f.setAttribute('aria-expanded', String(OPEN.notNow));
    f.textContent = X.notNow(off.length);
    f.onclick = () => {
      OPEN.notNow = !OPEN.notNow;
      drawList();
      if (OPEN.notNow) acts.querySelector('.fold')?.scrollIntoView({ block: 'start' });
    };
    box.append(f);
    if (OPEN.notNow) box.append(...off.map((e) => row(e, true)));
  }
  const bed = document.createElement('div');
  bed.className = 'bed';
  bed.append(...night.filter((e) => (tired ? e.id === 'sleep' : e.id === 'early')).map((e) => row(e, false)));
  acts.replaceChildren(box, bed);
  [...acts.querySelectorAll<HTMLElement>('.act:not(.off)')].slice(0, 9).forEach((b, i) => (b.dataset.k = String(i + 1)));
  if (!moved) box.scrollTop = top;
  ghost(null);
}
/** The picture and the list point at each other. */
export function light(id: string | null, ids: readonly string[] = []): void {
  acts.querySelectorAll<HTMLElement>('.act').forEach((b) => b.classList.toggle('hl', !!id && ids.includes(b.dataset.id!)));
}
export const listKeys = (): HTMLButtonElement[] => [...acts.querySelectorAll<HTMLButtonElement>('.act:not(.off)')];
export const phoneBtn = $('phone') as HTMLButtonElement;
