// Everything around the picture: the day, the places, the bars, the conditions, what you own, the list, the last line.
import { BAR_TEXT, SCREEN_TEXT, type BarId } from '@tapout/content';
import { doHere, packCard, travel } from './actions.ts';
import { $, hud, logEl, modalEl, teller } from './dom.ts';
import { onShape, screen } from './layout.ts';
import { icon } from './icons.ts';
import { drawList, ghost } from './list.ts';
import { ensureScene } from './map.ts';
import { popDown, explains } from './pop.ts';
import { busy, hurry, seeAgain } from './scene.ts';
import { SES, T, vDusk } from './run.ts';
import { G } from './state.ts';
import { conditions, things } from './things.ts';
import { WXL, carryWords, hhmm, noEmo } from './words.ts';
import { clamp } from './world/ink.ts';

const BARS: BarId[] = ['energy', 'health', 'hunger', 'thirst', 'warmth', 'morale', 'stress'];
const SITES = ['camp', 'shore', 'woods'] as const;
/** Replaces a row only when what it shows has changed. */
const was = new Map<string, string>();
const fresh = (id: string, key: unknown): boolean => {
  const k = JSON.stringify(key);
  if (was.get(id) === k) return false;
  was.set(id, k);
  return true;
};
const text = (id: string): string => {
  const x = G.VW?.hud.get(id);
  return x ? noEmo(carryWords(String(x.html || (x.text ?? '')).replace(/<[^>]+>/g, ''))) : '';
};

$('phone').innerHTML = icon('phone');
$('optBtn').innerHTML = icon('menu');
$('phone').setAttribute('aria-label', SCREEN_TEXT.phone);
$('optBtn').setAttribute('aria-label', SCREEN_TEXT.menu);
$('phone').title = `${SCREEN_TEXT.phone} (P)`;
$('optBtn').title = `${SCREEN_TEXT.menu} (Esc)`;
export function takePhone(): void {
  if (!G.V || G.V.over || !modalEl.hidden || G.FLY || G.CINE) return;
  if (busy()) hurry();
  SES.click('confirmTapOut()');
}
$('phone').onclick = takePhone;

function bars(): void {
  if (!hud.childElementCount) {
    for (const k of BARS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bar';
      b.dataset.bar = k;
      b.innerHTML = `${icon(k)}<i class="track"><span></span><em></em></i><b></b>`;
      b.setAttribute('aria-label', BAR_TEXT[k].name);
      explains(b, () => ({ name: `${BAR_TEXT[k].name} ${Math.round(G.V[k])}`, words: BAR_TEXT[k].words, ...(k === 'energy' ? { extra: `Of ${Math.round(G.V.maxEnergy)} today.` } : {}) }));
      hud.append(b);
    }
  }
  for (const b of hud.querySelectorAll<HTMLElement>('.bar')) {
    const k = b.dataset.bar as BarId, v = clamp(k === 'energy' ? (G.V.energy / G.V.maxEnergy) * 100 : G.V[k], 0, 100);
    b.style.setProperty('--v', `${v}%`);
    b.classList.toggle('low', k === 'stress' ? v > 70 : v < 30);
    b.querySelector('b')!.textContent = String(Math.round(G.V[k]));
  }
  ghost(null);
}

function rows(): void {
  const cs = conditions();
  if (fresh('conds', cs)) {
    const box = $('conds') as HTMLElement, had = new Set((box.dataset.ids ?? '').split(' '));
    box.dataset.ids = cs.map((c) => c.id).join(' ');
    box.replaceChildren(...cs.map((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      // A new one says its name for a while, then only the picture stays.
      b.className = `cond ${c.good ? 'good' : 'bad'}${had.has(c.id) ? '' : ' new'}`;
      b.innerHTML = `${icon(c.icon)}<b>${c.name}</b>`;
      b.setAttribute('aria-label', c.name);
      explains(b, () => ({ name: c.name, words: c.words }));
      return b;
    }));
  }
  const ts = things();
  if (fresh('owned', [ts, G.V.over])) {
    $('owned').replaceChildren(...ts.map((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'own' + (t.low ? ' none' : '') + (t.extra && t.id !== 'carry' ? ' off' : '');
      b.dataset.thing = t.id;
      b.innerHTML = `${icon(t.icon)}<b>${t.n}</b>`;
      b.setAttribute('aria-label', `${t.name} ${t.n}`);
      explains(b, () => ({
        name: t.n && t.id !== 'fire' ? `${t.name}: ${t.n}` : t.name, words: t.words, ...(t.extra ? { extra: t.extra } : {}),
        ...(t.use ? { button: { text: t.use.text, off: G.V.over || !!t.low, go: () => useNow(t.use!.on) } } : {}),
      }));
      return b;
    }));
    fitOwned();
  }
}
/** Never two rows and never a scroll bar: what doesn't fit stands behind one last button, in the pack. */
function fitOwned(): void {
  const box = $('owned') as HTMLElement, all = [...box.querySelectorAll<HTMLElement>('.own:not(.rest)')];
  if (!all.length) return;
  let rest = box.querySelector<HTMLButtonElement>('.rest');
  all.forEach((b) => (b.hidden = false));
  if (rest) rest.hidden = true;
  const room = screen.shape === 'wide' ? innerWidth - ($('acts') as HTMLElement).offsetWidth - box.getBoundingClientRect().left - 24 : box.clientWidth;
  const need = (): number => all.reduce((a, b) => a + b.offsetWidth, rest && !rest.hidden ? rest.offsetWidth : 0) + 12;
  if (need() <= room) return;
  if (!rest) {
    rest = document.createElement('button');
    rest.type = 'button';
    rest.className = 'own rest';
    rest.onclick = packCard;
    box.append(rest);
  }
  rest.hidden = false;
  for (let i = all.length - 1, n = 1; i > 3; i--, n++) {
    all[i]!.hidden = true;
    rest.innerHTML = `<b>+${n}</b>`;
    rest.setAttribute('aria-label', `${n} more, in your pack`);
    if (need() <= room) break;
  }
}
onShape(fitOwned);
export function useNow(on: string): void {
  if (!G.V || G.V.over || !modalEl.hidden || G.FLY || G.CINE) return;
  if (busy()) hurry();
  doHere(on);
}

function tabs(): void {
  const list = SITES.map((k) => {
    const t = G.VW.hud.get('tab-' + k), way = text('tt-' + k), walk = /walk (.+?)(?: · .*)?$/.exec(way)?.[1] ?? '';
    return { k, here: k === G.V.loc, off: k !== G.V.loc && (!!t?.disabled || G.V.over), walk: walk.replace(/(\d)min/, '$1 min').replace(/(\d)h/, '$1 h '), way };
  });
  if (!fresh('map', list)) return;
  $('map').replaceChildren(...list.map((q) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = q.here ? 'here' : '';
    b.innerHTML = `<b>${SCREEN_TEXT.places[q.k]}</b><small>${q.here ? '' : q.walk}</small>`;
    b.disabled = q.here || q.off;
    b.title = q.here ? SCREEN_TEXT.here : `${q.way.replace(/(\d)min/, '$1 min')} (${q.k[0]!.toUpperCase()})`;
    b.setAttribute('aria-current', String(q.here));
    b.onclick = () => {
      if (busy()) hurry();
      travel(q.k);
    };
    return b;
  }));
}

/** The last line of the story. It stays a few seconds, longer when it is longer, and then lets the picture be. */
const SAY = { t: 0 as ReturnType<typeof setTimeout> | 0, last: '' };
export function say(line: string, secs?: number): void {
  const t = noEmo(line);
  if (!t) return;
  SAY.last = t;
  clearTimeout(SAY.t);
  logEl.textContent = t;
  logEl.classList.add('on');
  SAY.t = setTimeout(() => logEl.classList.remove('on'), (secs ?? 3.2 + t.length * 0.055) * 1000);
}
teller.say = say;
export const hush = (): void => logEl.classList.remove('on');

export function refresh(): void {
  if (!G.S) return;
  G.current = ensureScene(G.S.site);
  seeAgain();
  const game = $('game') as HTMLElement;
  game.classList.toggle('idle', !G.V);
  if (!G.V) {
    was.clear();
    for (const id of ['hud', 'conds', 'owned', 'map']) $(id).replaceChildren();
    drawList();
    popDown();
    return;
  }
  $('cDay').innerHTML = `<b>Day ${G.V.day}</b> ${hhmm(G.V.cardHour ?? G.V.hour)}`;
  $('cWx').textContent = WXL();
  // One thin line for the daylight: how much is gone, and where dusk is.
  const a = T.dawnHour(), b = vDusk() + 1.5, sun = $('cSun') as HTMLElement;
  sun.style.setProperty('--gone', `${clamp((G.V.hour - a) / (b - a), 0, 1) * 100}%`);
  sun.style.setProperty('--dusk', `${((vDusk() - a) / (b - a)) * 100}%`);
  $('rivals').textContent = SCREEN_TEXT.rivals(T.rivalsShown());
  const ph = $('phone') as HTMLButtonElement, tap = G.VW.hud.get('tapBtn');
  ph.disabled = !!tap?.disabled || G.V.over;
  ph.classList.toggle('warm', !!tap?.classes.includes('phoneWarm'));
  ph.classList.toggle('pulse', !!tap?.classes.includes('phonePulse'));
  tabs();
  bars();
  rows();
  drawList();
  const line = G.S.log[G.S.log.length - 1], n = (G.V.log || []).length;
  if (line && fresh('say', [n, line])) say(line);
}
