import type { Loose } from './loose.ts';
import { ACTIONS, doAction, travel } from './actions.ts';
import { endFly } from './fly.ts';
import { frame, him, hurry, over, stage, top } from './scene.ts';
import './sights.ts';
import './keys.ts';
import './pointer.ts';
import './layout.ts';
import './settings.ts';
import './tips.ts';
import { drawAim, aiming, drawBow, loose, lower } from './bow.ts';
import { drawFall } from './fall.ts';
import { popsFrom } from './floats.ts';
import { LIFE } from './life.ts';
import { TALK } from './talk.ts';
import { refresh } from './hud.ts';
import { prefetch } from './map.ts';
import { syncS } from './run.ts';
import { intro, newRun } from './start.ts';
import { G } from './state.ts';

popsFrom(() => [him.x, him.y - 262, Math.max(1, 0.62 / (stage.view.s / Math.min(2, window.devicePixelRatio || 1)))]);
over.push(drawAim);
top.push(drawFall);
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
  hurry,
  LIFE,
  TALK,
  bow: { aiming, drawBow, loose, lower },
  him,
  stage,
  ACTIONS,
  get META() {
    return G.META;
  },
};
