// The shot, drawn and loosed by hand. The bow sways with his breath and is stillest when he has breathed out.
// When you let go is yours; whether it lands is the rules' (D-097), so the words never promise more.
import { HUNT_TEXT } from '@tapout/content';
import { $, modalEl } from './dom.ts';
import { target } from './life.ts';
import { calm, him } from './scene.ts';
import { sfx } from './sound.ts';
import { G } from './state.ts';
import { CUT, FIRE, SNOW, css, dot, line, mix, smooth, type Pen } from './world/ink.ts';

const low = $('lower') as HTMLButtonElement, box = $('aim') as HTMLElement;
$('aimT').textContent = HUNT_TEXT.aimHint;
low.textContent = HUNT_TEXT.aimCancel;
interface Aim { t0: number; to: { x: number; y: number }; done: () => void; fly: number; from: { x: number; y: number }; at: { x: number; y: number } }
let aim: Aim | null = null;
export const aiming = (): boolean => !!aim;
const BREATH = 4.4;
/** 1 with his lungs full, 0 when he has let it all out and holds. */
const breath = (t: number): number => {
  const k = (t % BREATH) / BREATH;
  return k < 0.3 ? smooth(k / 0.3) : k < 0.62 ? 1 - smooth((k - 0.3) / 0.32) : 0;
};
/** Draws the bow. Straight on, with no hand in it, where he asked for calm or speed. */
export function drawBow(done: () => void): void {
  const to = target();
  if (!to || calm() || G.PREFS.fast) {
    done();
    return;
  }
  him.face = to.x >= him.x ? 1 : -1;
  him.tx = him.x;
  him.ty = him.y;
  him.hold = 'bow';
  him.eye = (him.x + to.x) / 2;
  aim = { t0: performance.now() / 1000, to, done, fly: 0, from: { x: him.x + 74 * him.face, y: him.y - 150 }, at: { x: to.x, y: to.y } };
  box.hidden = false;
  $('game').classList.add('cine-on');
  sfx('draw');
}
export function lower(): void {
  if (!aim) return;
  aim = null;
  him.hold = null;
  box.hidden = true;
  $('game').classList.remove('cine-on');
}
/** Lets go. The arrow has to get there before anything is known. */
export function loose(): void {
  if (!aim || aim.fly || performance.now() / 1000 - aim.t0 < 0.5) return;
  aim.fly = performance.now() / 1000;
  box.hidden = true;
  sfx('loose');
}
low.onclick = (e) => {
  e.stopPropagation();
  lower();
};
export function drawAim(g: Pen): void {
  if (!aim) return;
  if (!modalEl.hidden || !G.V || G.V.over) return lower();
  const t = performance.now() / 1000, k = t - aim.t0, full = breath(k);
  if (aim.fly) {
    const f = Math.min(1, (t - aim.fly) / 0.26), x = aim.from.x + (aim.at.x - aim.from.x) * f, y = aim.from.y + (aim.at.y - aim.from.y) * f - Math.sin(f * Math.PI) * 16, dx = him.face;
    line(g, [[x - 46 * dx, y + 2], [x, y]], 2.8, css(mix(CUT, SNOW, 0.3)));
    dot(g, x - 44 * dx, y + 2, 5, 3);
    g.fillStyle = css(FIRE);
    g.fill();
    if (f >= 1) {
      const go = aim.done;
      lower();
      go();
    }
    return;
  }
  const sway = 5 + 34 * full, x = aim.to.x + Math.sin(k * 1.9) * sway, y = aim.to.y + Math.sin(k * 2.7 + 1) * sway * 0.7, r = 15 + 21 * full, a = Math.min(1, k * 2);
  aim.at = { x, y };
  g.save();
  g.strokeStyle = css([28, 34, 38], 0.5 * a);
  g.lineWidth = 6;
  dot(g, x, y, r);
  g.stroke();
  g.strokeStyle = css(full < 0.06 ? FIRE : SNOW, 0.95 * a);
  g.lineWidth = 3;
  dot(g, x, y, r);
  g.stroke();
  dot(g, x, y, 2.6);
  g.fillStyle = css(SNOW, a);
  g.fill();
  g.restore();
}
