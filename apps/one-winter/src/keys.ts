// Everything works from the keyboard too. The list of keys is in the settings.
import { packCard, travel } from './actions.ts';
import { aiming, loose, lower } from './bow.ts';
import { endCine, nextCine } from './cine.ts';
import { keyBtns, modalEl } from './dom.ts';
import { endFall } from './fall.ts';
import { endFly } from './fly.ts';
import { takePhone } from './hud.ts';
import { listKeys } from './list.ts';
import { popDown } from './pop.ts';
import { SES } from './run.ts';
import { busy, hurry } from './scene.ts';
import { closeOpts, isFull, openOpts, optsM, setFull } from './settings.ts';
import { setSound } from './sound.ts';
import { G } from './state.ts';

const SITE: Record<string, string> = { c: 'camp', s: 'shore', w: 'woods' };
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const on = e.target as HTMLElement, key = e.key.toLowerCase(), typing = /INPUT|TEXTAREA|SELECT/.test(on.tagName);
  const done = (f: () => void): void => {
    e.preventDefault();
    f();
  };
  if (key === 'f' || key === 'f11') return done(() => setFull(!isFull()));
  if (!optsM.hidden) {
    if (key === 'escape') done(closeOpts);
    return;
  }
  if (typing) return;
  if (aiming()) {
    if (key === ' ' || key === 'enter') done(loose);
    else if (key === 'escape') done(lower);
    return;
  }
  if (G.FALL) return done(endFall);
  if (G.FLY) return done(endFly);
  if (G.CINE) {
    if (G.CINE.locked) return;
    if (key === 'escape') done(endCine);
    else if (key === ' ' || key === 'enter') done(nextCine);
    return;
  }
  if (key === 'm') return done(() => setSound(!G.PREFS.sound));
  popDown();
  const n = /^[1-9]$/.test(key) ? +key : 0;
  if (!modalEl.hidden) {
    if (key === 'escape') {
      const back = [...modalEl.querySelectorAll<HTMLButtonElement>('button.back:not(:disabled)')].pop();
      if (back) done(() => back.click());
      else done(openOpts);
    } else if (n) {
      const b = keyBtns()[n - 1];
      if (b && !b.disabled) done(() => b.click());
    }
    return;
  }
  if (key === 'escape') return done(openOpts);
  // On a button, space and enter press that button. Anywhere else they hurry him along.
  if (key === ' ' && busy() && on.tagName !== 'BUTTON') return done(hurry);
  if (n) {
    const b = listKeys()[n - 1];
    if (b) done(() => b.click());
  } else if (key === 'arrowdown' || key === 'arrowup') {
    const all = listKeys(), i = all.indexOf(document.activeElement as HTMLButtonElement);
    if (all.length) done(() => all[(i + (key === 'arrowdown' ? 1 : -1) + all.length + (i < 0 && key === 'arrowup' ? 1 : 0)) % all.length]!.focus());
  } else if (key === 'i') {
    const V = SES.getView()?.state;
    if (V && !V.over) done(packCard);
  } else if (key === 'p') done(takePhone);
  else if (SITE[key]) done(() => {
    if (busy()) hurry();
    travel(SITE[key]!);
  });
});
