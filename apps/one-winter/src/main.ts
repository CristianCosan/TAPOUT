import type { Loose } from './loose.ts';
import { ACTIONS, doAction, travel } from './actions.ts';
import { endFly } from './fly.ts';
import { frame } from './frame.ts';
import { refresh } from './hud.ts';
import { prefetch } from './map.ts';
import { syncS } from './run.ts';
import { intro, newRun } from './start.ts';
import { G } from './state.ts';

export function boot() {
  newRun();
  intro();
  requestAnimationFrame(frame);
  prefetch();
}
export const fontsReady =
  document.fonts && document.fonts.load
    ? Promise.race([document.fonts.load('700 24px "Barlow Condensed"'), new Promise((r) => setTimeout(r, 1500))])
    : Promise.resolve();
fontsReady.then(boot, boot);
(window as Loose).__ow = {
  sync: () => {
    syncS();
    refresh();
  },
  endFly: () => endFly(),
  get FLY() {
    return G.FLY;
  },
  get S() {
    return G.S;
  },
  doAction,
  travel,
  ACTIONS,
  get META() {
    return G.META;
  },
};
