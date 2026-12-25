import { ACTIONS, avail, spotOf } from './actions.ts';
import { C, H, W, clamp, css, mulberry, reduce } from './art.ts';
import { tickCine } from './cine.ts';
import { modalEl } from './dom.ts';
import { drawSidePerson } from './figure.ts';
import { drawFly } from './fly.ts';
import { drawLife, drawPops, drawSideLive, flakes, smoke } from './life.ts';
import { sideScene, sideTreeOf } from './place.ts';
import { lc } from './pointer.ts';
import { wxNow } from './run.ts';
import { G, R } from './state.ts';
import { dusk } from './words.ts';

export const grain = document.createElement('canvas');
grain.width = W;
grain.height = H;
(function () {
  const gc = grain.getContext('2d'),
    d = gc.createImageData(W, H),
    p = d.data,
    gr = mulberry(99);
  for (let i = 0; i < p.length; i += 4) {
    const v = gr();
    p[i] = p[i + 1] = p[i + 2] = v > 0.5 ? 235 : 20;
    p[i + 3] = gr() * 34;
  }
  gc.putImageData(d, 0, 0);
})();
for (let i = 0; i < 90; i++) flakes.push({ x: R() * W, y: R() * H, s: 0.4 + R() * 0.8, r: 1 + R() * 2.2, p: R() * 6 });
export function frame(ms) {
  const t = reduce ? 0 : ms / 1000;
  lc.clearRect(0, 0, W, H);
  if (G.FLY) drawFly();
  tickCine();
  if (G.current && G.S) {
    drawSideLive(t);
    const w = wxNow(),
      wind = w === 'storm' ? 3 : w === 'wind' ? 1.8 : 1;
    for (let i = smoke.length - 1; i >= 0; i--) {
      const s = smoke[i],
        age = t - s.b;
      if (age > 9 || G.S.site !== 'camp') {
        smoke.splice(i, 1);
        continue;
      }
      const k = age / 9,
        x = s.x + age * 26 * wind + Math.sin(age * 0.8 + s.w) * 8,
        y = s.y - age * 17;
      lc.fillStyle = css(C.snow, (s.big ? 0.2 : 0.08) * (1 - k) * (age < 0.6 ? age / 0.6 : 1));
      lc.beginPath();
      lc.arc(x, y, 6 + age * 4.2, 0, 6.283);
      lc.fill();
    }
    if (w === 'snow' || w === 'storm') {
      const n = w === 'storm' ? 90 : 45;
      for (let i = 0; i < n; i++) {
        const f = flakes[i],
          y = (f.y + t * 28 * f.s * (w === 'storm' ? 1.8 : 1)) % H,
          x = (((f.x + Math.sin(t * 0.5 + f.p) * 14 + t * 8 * wind * (w === 'storm' ? 6 : 1)) % W) + W) % W;
        lc.fillStyle = css(C.snow, 0.8);
        lc.beginPath();
        lc.arc(x, y, f.r, 0, 6.283);
        lc.fill();
      }
    }
    // everything you can do here breathes softly, so you can find it without a list
    if (modalEl.hidden && !G.FLY && !G.CINE && !G.META.glowOff) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
      Object.keys(ACTIONS).forEach((id) => {
        const A2 = ACTIONS[id];
        if (id === G.hover || !A2.spot || A2.spot === 'tree' || A2.site !== G.S.site) return;
        if (!A2.open && avail(id) !== true) return;
        const s = spotOf(id);
        if (!s) return;
        lc.strokeStyle = css(C.snow, 0.16 + 0.22 * pulse);
        lc.lineWidth = 2;
        lc.beginPath();
        lc.arc(s[0], s[1], s[2] * (0.92 + 0.06 * pulse), 0, 6.283);
        lc.stroke();
      });
    }
    if (G.hover && modalEl.hidden) {
      const s = spotOf(G.hover);
      if (s && ACTIONS[G.hover].site === G.S.site) {
        lc.save();
        lc.setLineDash([8, 7]);
        lc.lineDashOffset = -t * 20;
        lc.strokeStyle = css(C.snow, 0.95);
        lc.lineWidth = 2.5;
        lc.beginPath();
        lc.arc(s[0], s[1], s[2], 0, 6.283);
        lc.stroke();
        lc.restore();
      }
    }
    if (G.hoverTree != null && modalEl.hidden) {
      const tr = G.S.site === 'woods' ? sideTreeOf(G.hoverTree) : sideScene(G.S.site).mid[G.hoverTree];
      if (tr) {
        lc.save();
        lc.setLineDash([8, 7]);
        lc.lineDashOffset = -t * 20;
        lc.strokeStyle = css(C.snow, 0.95);
        lc.lineWidth = 2.5;
        lc.beginPath();
        lc.moveTo(tr.x, tr.b - tr.h - 8);
        lc.lineTo(tr.x + tr.h * 0.36, tr.b + 4);
        lc.lineTo(tr.x - tr.h * 0.36, tr.b + 4);
        lc.closePath();
        lc.stroke();
        lc.restore();
      }
    }
    drawSidePerson(t);
    drawLife(t);
    drawPops();
    const nightCard = !modalEl.hidden && (G.S.phase === 'night' || G.S.phase === 'slept' || G.S.over),
      dk = dusk(),
      hr = G.S.hour,
      tod = nightCard || hr >= dk ? 3 : hr >= dk - 1.6 ? 2 : hr < 9 ? 0 : 1;
    const dim = nightCard
      ? 0.55
      : hr >= dk
        ? clamp(0.34 + (hr - dk) * 0.05, 0.34, 0.58)
        : hr >= dk - 1.6
          ? ((hr - (dk - 1.6)) / 1.6) * 0.22
          : hr < 9
            ? (0.12 * (9 - hr)) / 2
            : 0;
    if (dim > 0) {
      lc.fillStyle = css(tod === 0 ? C.lake : C.ink, dim);
      lc.fillRect(0, 0, W, H);
    }
    if (tod === 2) {
      const g = lc.createLinearGradient(W, 0, 0, H);
      g.addColorStop(0, css(C.fire, 0.16));
      g.addColorStop(1, css(C.fire, 0));
      lc.fillStyle = g;
      lc.fillRect(0, 0, W, H);
    }
    if (w === 'storm' || w === 'over' || w === 'snow') {
      lc.fillStyle = css(C.lake, w === 'storm' ? 0.16 : 0.06);
      lc.fillRect(0, 0, W, H);
    }
  }
  const v = lc.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  v.addColorStop(0, css(C.ink, 0));
  v.addColorStop(1, css(C.ink, 0.42));
  lc.fillStyle = v;
  lc.fillRect(0, 0, W, H);
  lc.globalAlpha = 0.5;
  lc.drawImage(grain, 0, 0);
  lc.globalAlpha = 1;
  setTimeout(() => requestAnimationFrame(frame), reduce ? 500 : 33);
}
