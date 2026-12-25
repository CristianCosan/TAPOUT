import { desktop } from './desktop.ts';
import { packCard, travel } from './actions.ts';
import { endCine, nextCine } from './cine.ts';
import { acts, keyBtns, modalEl } from './dom.ts';
import { endFly } from './fly.ts';
import { SES } from './run.ts';
import { closeOpts, openOpts, optsM } from './settings.ts';
import { sndBtn } from './sound.ts';
import { G } from './state.ts';

const fs = { on: false };
{
  document.body.classList.add('app');
  addEventListener('keydown', (e) => {
    if ((e.key === 'F11' || e.key === 'f') && desktop) {
      e.preventDefault();
      desktop.fullscreen(!document.fullscreenElement && !fs.on);
      fs.on = !fs.on;
    }
  });
}
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return;
  const key = e.key.toLowerCase();
  if (G.FLY) {
    e.preventDefault();
    endFly();
    return;
  }
  if (G.CINE) {
    if (key === ' ' || key === 'enter' || key === 'escape') {
      e.preventDefault();
      if (key === 'escape') endCine();
      else nextCine();
    }
    return;
  }
  if (!optsM.hidden) {
    if (key === 'escape' || key === 'o') {
      e.preventDefault();
      closeOpts();
    }
    return;
  }
  if (key === 'o' || (key === 'escape' && modalEl.hidden)) {
    e.preventDefault();
    openOpts();
    return;
  }
  if (key === 'm') {
    sndBtn.onclick();
    return;
  }
  const n = /^[1-9]$/.test(key) ? +key : 0;
  if (!modalEl.hidden) {
    if (key === 'escape') {
      const bk = [...modalEl.querySelectorAll<HTMLButtonElement>('button:not([disabled])')].find((b) =>
        /^\s*(back|close|close the pack|done)\s*$/i.test(b.innerText.replace(/\d+\s*$/, '')),
      );
      if (bk) {
        e.preventDefault();
        bk.click();
      }
      return;
    }
    if (n) {
      const b = keyBtns()[n - 1];
      if (b && !b.disabled) {
        e.preventDefault();
        b.click();
      }
    }
    return;
  }
  if (n) {
    const b = [...acts.querySelectorAll<HTMLButtonElement>('.act')][n - 1];
    if (b && !b.disabled) {
      e.preventDefault();
      b.click();
    }
    return;
  }
  if (key === 'arrowdown' || key === 'arrowup') {
    const hs = [...acts.querySelectorAll<HTMLButtonElement>('.sec')];
    if (!hs.length) return;
    e.preventDefault();
    const i = hs.findIndex((h) => h.classList.contains('on'));
    const j = i < 0 ? (key === 'arrowdown' ? 0 : hs.length - 1) : (i + (key === 'arrowdown' ? 1 : -1) + hs.length) % hs.length;
    hs[j].click();
    return;
  }
  if (key === 'i') {
    const V = SES.getView() && SES.getView().state;
    if (V && !V.over && V.loc === 'camp' && typeof packCard === 'function') {
      e.preventDefault();
      packCard();
    }
    return;
  }
  const site = { c: 'camp', s: 'shore', w: 'woods' }[key];
  if (site) {
    e.preventDefault();
    travel(site);
  }
});
