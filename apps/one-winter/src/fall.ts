// Through the ice, or off a wet rock: a few seconds of it, and then whatever the run has to say (D-105).
import { FALL_SCENE } from '@tapout/content';
import { $, modalEl } from './dom.ts';
import { calm, him, stage } from './scene.ts';
import { duck, sfx } from './sound.ts';
import { G } from './state.ts';
import { SPOT } from './world/land.ts';
import { INK, LAKE, SNOW, clamp, css, dot, line, mix, rng, smooth, type Pen } from './world/ink.ts';

let seen = 0;
const LEN = 5.2;
/** Set when a run is opened, so an old fall is not played again. */
export const forgetFalls = (): void => {
  seen = G.V?.fell?.n ?? 0;
};
/** True when he has just gone in: the page waits, and `then` runs when he is out. */
export function justFell(then: () => void): boolean {
  const f = G.V?.fell;
  if (!f || f.n <= seen) return false;
  seen = f.n;
  if (G.PREFS.fast) return false;
  const kind = f.kind as keyof typeof FALL_SCENE;
  // The ice goes under him, not the bank.
  if (kind === 'ice') [him.x, him.y] = [Math.max(him.x, SPOT.shore.hole[0] - 60), SPOT.shore.hole[1] + 6];
  him.tx = him.x;
  him.ty = him.y;
  G.FALL = { t0: performance.now() / 1000, kind, then, wet: 0, x: him.x, y: him.y };
  modalEl.hidden = true;
  $('cineK').textContent = FALL_SCENE[kind].title;
  $('cineT').textContent = FALL_SCENE[kind].line;
  $('cine').hidden = false;
  $('cineSkip').hidden = true;
  $('game').classList.add('cine-on');
  sfx(kind === 'ice' ? 'crack' : 'step');
  return true;
}
export function endFall(): void {
  const f = G.FALL;
  if (!f) return;
  G.FALL = null;
  duck(false);
  $('cine').hidden = true;
  $('game').classList.remove('cine-on');
  f.then();
}
/** Drawn over the whole picture. */
export function drawFall(g: Pen): void {
  const f = G.FALL;
  if (!f) return;
  const t = performance.now() / 1000 - f.t0, v = stage.view, r = rng(7);
  if (t < 0.8 && f.kind === 'ice') {
    const k = smooth(clamp(t / 0.35, 0, 1));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + r() * 0.5, n = 4, pts: Array<[number, number]> = [[f.x, f.y]];
      for (let j = 1; j <= n; j++) pts.push([f.x + Math.cos(a + (r() - 0.5) * 0.7) * j * 56 * k, f.y + Math.sin(a + (r() - 0.5) * 0.7) * j * 15 * k]);
      line(g, pts, 4.5 - (i % 3), css(INK, 0.75));
      line(g, pts.map(([x, y]) => [x, y - 2] as const), 1.4, css(SNOW, 0.9));
    }
  }
  const under = f.kind === 'ice' ? 0.75 : 0.45;
  if (t > under && !f.wet) {
    f.wet = 1;
    sfx('plunge');
    duck(true);
  }
  if (t > under) {
    const k = clamp((t - under) / 0.22, 0, 1), sink = smooth(clamp((t - under) / 2.6, 0, 1)), out = clamp((LEN - t) / 0.7, 0, 1), cx = v.x + v.w / 2, still = calm();
    g.save();
    g.globalAlpha = k * out;
    const w = g.createLinearGradient(0, v.y, 0, v.y + v.h);
    w.addColorStop(0, css(mix(LAKE, SNOW, 0.22)));
    w.addColorStop(0.35, css(mix(LAKE, INK, 0.25)));
    w.addColorStop(1, css(mix(LAKE, INK, 0.82)));
    g.fillStyle = w;
    g.fillRect(v.x, v.y, v.w, v.h);
    // The light he fell in by, getting smaller.
    const hy = v.y + 70 - sink * 30, hr = 150 - sink * 74, l = g.createRadialGradient(cx, hy, 4, cx, hy + 40, hr * 3.2);
    l.addColorStop(0, css(SNOW, 0.95));
    l.addColorStop(0.16, css(SNOW, 0.6));
    l.addColorStop(1, css(SNOW, 0));
    g.fillStyle = l;
    g.fillRect(v.x, v.y, v.w, v.h);
    dot(g, cx, hy, hr, hr * 0.3);
    g.fillStyle = css(SNOW, 0.8);
    g.fill();
    // Him, dark against it, arms up.
    const y = v.y + v.h * (0.4 + sink * 0.2), sway = still ? 0 : Math.sin(t * 2.4) * 9;
    g.save();
    g.translate(cx, y);
    g.rotate(0.16 + (still ? 0 : Math.sin(t * 1.3) * 0.09));
    const c = css(mix(INK, LAKE, 0.22));
    for (const [pts, wd] of [[[[-8, -40], [-46, -86], [-34 + sway, -132]], 21], [[[14, -40], [50, -78], [62 - sway, -126]], 21], [[[-10, 42], [-26, 92], [-14 - sway, 142]], 25], [[[12, 42], [30, 88], [44 + sway, 130]], 25]] as const) line(g, pts as never, wd, c);
    dot(g, 2, 2, 37, 56);
    g.fillStyle = c;
    g.fill();
    dot(g, 6, -74, 23, 25);
    g.fill();
    g.restore();
    for (let i = 0; i < 46; i++) {
      const s = 2 + r() * 8, p = still ? r() : (r() + t * (0.26 + r() * 0.4)) % 1, bx = cx + (r() - 0.5) * 210 + (still ? 0 : Math.sin(t * 3 + i) * 7);
      dot(g, bx, y + 90 - p * (y + 90 - hy), s, s);
      g.strokeStyle = css(SNOW, 0.6 * (1 - p * 0.6));
      g.lineWidth = 1.6;
      g.stroke();
    }
    g.restore();
  }
  if (t > LEN - 1.7 && $('cineT').textContent !== FALL_SCENE[f.kind as 'ice'].after) $('cineT').textContent = FALL_SCENE[f.kind as 'ice'].after;
  if (t > LEN) endFall();
}
