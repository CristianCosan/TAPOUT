// The one menu: sound, what you see, the keys, the credits.
import { SETTINGS_TEXT as X } from '@tapout/content';
import { desktop } from './desktop.ts';
import { $, backBtn } from './dom.ts';
import { saveMeta, savePrefs } from './prefs.ts';
import { setSound, setVolumes } from './sound.ts';
import { G } from './state.ts';
import { hideHint } from './tips.ts';

export const optsM = $('optsM') as HTMLElement;
const optsC = $('optsC') as HTMLElement;

/** What the settings change on the page itself. */
export function applyPrefs(): void {
  const c = document.documentElement.classList;
  c.toggle('big', G.PREFS.big);
  c.toggle('calm', G.PREFS.calm);
}
applyPrefs();

const FULL = { on: false };
export const isFull = (): boolean => (desktop ? FULL.on : !!document.fullscreenElement);
export function setFull(on: boolean): void {
  if (desktop) {
    desktop.fullscreen(on);
    FULL.on = on;
  } else if (on) void document.documentElement.requestFullscreen?.().catch(() => {});
  else if (document.fullscreenElement) void document.exitFullscreen();
}

function slider(name: string, key: 'music' | 'amb' | 'voice'): HTMLElement {
  const l = document.createElement('label'), b = document.createElement('b'), r = document.createElement('input');
  l.className = 'set';
  b.textContent = name;
  r.type = 'range';
  r.min = '0';
  r.max = '100';
  r.value = String(G.PREFS[key]);
  r.oninput = () => {
    G.PREFS[key] = +r.value;
    setVolumes();
  };
  l.append(b, r);
  return l;
}
function toggle([name, words]: readonly [string, string], on: boolean, set: (on: boolean) => void): HTMLElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'set' + (on ? ' on' : '');
  b.setAttribute('aria-pressed', String(on));
  b.innerHTML = `<b>${name}</b><small>${words}</small><i>${on ? X.on : X.off}</i>`;
  b.onclick = () => {
    const at = optsC.scrollTop;
    set(!on);
    openOpts();
    optsC.scrollTop = at;
  };
  return b;
}
const pref = (t: readonly [string, string], k: 'big' | 'subs' | 'calm' | 'dim'): HTMLElement =>
  toggle(t, G.PREFS[k], (on) => {
    G.PREFS[k] = on;
    savePrefs(G.PREFS);
    applyPrefs();
  });

export function openOpts(): void {
  const h = document.createElement('h2');
  h.textContent = X.title;
  const set = document.createElement('div');
  set.className = 'rowset';
  set.append(
    toggle(X.sound, G.PREFS.sound, setSound), slider(X.music, 'music'), slider(X.camp, 'amb'), slider(X.voice, 'voice'),
    pref(X.subs, 'subs'), pref(X.big, 'big'), pref(X.calm, 'calm'), pref(X.dim, 'dim'),
    toggle(X.tips, !G.META.tipsOff, (on) => {
      G.META.tipsOff = !on;
      if (on) G.META.tipsSeen = [];
      else hideHint();
      saveMeta(G.META);
    }),
  );
  if (desktop || document.documentElement.requestFullscreen !== undefined) set.append(toggle(X.full, isFull(), setFull));
  if (desktop?.store?.openFolder) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'set';
    b.innerHTML = `<b>${X.saves[0]}</b><small>${X.saves[1]}</small>`;
    b.onclick = () => desktop.store.openFolder();
    set.append(b);
  }
  const keys = document.createElement('details');
  keys.className = 'past';
  keys.innerHTML = `<summary>${X.keys}</summary><div class="keys">${X.keyList.map(([k, t]) => `<b>${k}</b><span>${t}</span>`).join('')}</div>`;
  const made = document.createElement('details');
  made.className = 'past';
  made.innerHTML = `<summary>${X.credits}</summary><p>${X.creditText}</p>`;
  const back = backBtn(X.back, closeOpts);
  back.classList.remove('back');
  optsC.replaceChildren(h, set, keys, made, back);
  const first = optsM.hidden;
  optsM.hidden = false;
  if (first) back.focus({ preventScroll: true });
}
export function closeOpts(): void {
  optsM.hidden = true;
}
optsM.addEventListener('click', (e) => {
  if (e.target === optsM) closeOpts();
});
$('optBtn').onclick = openOpts;
