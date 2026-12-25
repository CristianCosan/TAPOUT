import { C, H, W, clamp, css } from './art.ts';
import { $, tip } from './dom.ts';
import { FIRE, dayCanvas, drawCampProps, drawShoreProps, drawWoodsProps, ensureScene } from './map.ts';
import { wxNow } from './run.ts';
import { G, R } from './state.ts';

const flakes = Array.from({ length: 90 }, () => ({ x: R() * W, y: R() * H, s: 0.4 + R() * 0.8, r: 1 + R() * 2.2 }));
export const flyEl = $('fly');
export const fgx = flyEl.getContext('2d');
export function topShot(kind) {
  const sc = ensureScene(kind),
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.drawImage(dayCanvas(sc, G.S.day), 0, 0);
  if (kind === 'camp') drawCampProps(g);
  else if (kind === 'woods') drawWoodsProps(g);
  else drawShoreProps(g, sc);
  if (kind === 'camp' && G.S.fire > 0) {
    const gr = g.createRadialGradient(FIRE.x, FIRE.y, 4, FIRE.x, FIRE.y, 140);
    gr.addColorStop(0, css(C.fire, 0.45));
    gr.addColorStop(1, css(C.fire, 0));
    g.fillStyle = gr;
    g.fillRect(FIRE.x - 150, FIRE.y - 150, 300, 300);
  }
  return c;
}
export function flyover(lines, done?: () => void) {
  if (G.FLY) return;
  const shots = ['camp', 'shore', 'woods'].map(topShot);
  G.FLY = { b: performance.now() / 1000, shots, lines, done, dur: Math.max(8, lines.length * 2.4 + 1.6) };
  flyEl.hidden = false;
  $('game').classList.add('flying');
  tip.hidden = true;
}
export function endFly() {
  if (!G.FLY) return;
  const d = G.FLY.done;
  G.FLY = null;
  flyEl.hidden = true;
  $('game').classList.remove('flying');
  if (d) d();
}
flyEl.addEventListener('click', endFly);
export function drawFly() {
  const t = performance.now() / 1000 - G.FLY.b,
    { dur, shots, lines } = G.FLY;
  if (t > dur) {
    endFly();
    return;
  }
  const per = dur / 3,
    w = wxNow(),
    g = fgx,
    // The land fills whatever shape the box has; the words keep their size on the screen.
    dpr = Math.min(2, devicePixelRatio || 1),
    cw = flyEl.clientWidth,
    ch = flyEl.clientHeight,
    sc = Math.max((cw * dpr) / W, (ch * dpr) / H);
  if (flyEl.width !== Math.round(cw * dpr) || flyEl.height !== Math.round(ch * dpr)) {
    flyEl.width = Math.round(cw * dpr);
    flyEl.height = Math.round(ch * dpr);
  }
  g.setTransform(sc, 0, 0, sc, (cw * dpr - W * sc) / 2, (ch * dpr - H * sc) / 2);
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) {
    const a = t - i * per;
    if (a < -0.8 || a > per + 0.8) continue;
    const k = clamp(a / per, 0, 1),
      z = 1.32 - 0.16 * k,
      ox = [-90, 80, -60][i] * (k - 0.5) * 2,
      oy = [50, -40, 30][i] * (k - 0.5) * 2;
    g.globalAlpha = clamp(Math.min((a + 0.8) / 0.8, (per + 0.8 - a) / 0.8), 0, 1);
    g.save();
    g.translate(W / 2 + ox, H / 2 + oy);
    g.scale(z, z);
    g.drawImage(shots[i], -W / 2, -H / 2);
    g.restore();
  }
  g.globalAlpha = 1;
  if (w === 'snow' || w === 'storm') {
    const n = w === 'storm' ? 160 : 80;
    for (let i = 0; i < n; i++) {
      const f = flakes[i % flakes.length],
        x = (((f.x * 1.7 + t * (w === 'storm' ? 320 : 60) * f.s) % W) + W) % W,
        y = (((f.y * 1.3 + t * 90 * f.s) % H) + H) % H;
      g.fillStyle = css(C.snow, 0.75);
      g.beginPath();
      g.arc(x, y, f.r * 1.4, 0, 6.283);
      g.fill();
    }
  }
  if (w === 'wind' || w === 'storm') {
    g.strokeStyle = css(C.snow, 0.18);
    g.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const f = flakes[i],
        x = ((f.x + t * 700 * f.s) % (W + 300)) - 150,
        y = f.y;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 120, y + 8);
      g.stroke();
    }
  }
  if (w !== 'clear') {
    const sh = t * 30;
    g.fillStyle = css(C.ink, w === 'storm' ? 0.22 : 0.1);
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.ellipse(((i * 520 + sh) % (W + 600)) - 300, 200 + i * 180, 320, 140, 0, 0, 6.283);
      g.fill();
    }
    g.fillStyle = css(C.lake, w === 'storm' ? 0.25 : 0.1);
    g.fillRect(0, 0, W, H);
  }
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 1.05);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  // the words: one at a time in the middle
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const u = Math.max(0.52, Math.min(1.5, Math.min(cw / 1100, ch / 700)));
  const seg = (dur - 1) / lines.length;
  lines.forEach((ln, i) => {
    const a = t - 0.5 - i * seg;
    if (a < 0 || a > seg) return;
    const al = Math.min(1, a / 0.5, (seg - a) / 0.5);
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,.6)';
    g.shadowBlur = 18;
    g.fillStyle = css(C.snow, al);
    const [big, small] = Array.isArray(ln) ? ln : [ln, ''];
    g.font = `700 ${(i === 0 ? 92 : 64) * u}px "Barlow Condensed",sans-serif`;
    try {
      g.letterSpacing = (i === 0 ? 5 : 2) * u + 'px';
    } catch {
    // Private window or a full disk: play on without it.
  }
    g.fillText(big, cw / 2, ch / 2 - (small ? 26 * u : 0));
    if (small) {
      g.font = `500 ${Math.max(18, 36 * u)}px "Barlow Condensed",sans-serif`;
      try {
        g.letterSpacing = 1.5 * u + 'px';
      } catch {
    // Private window or a full disk: play on without it.
  }
      g.fillStyle = css(C.snow, al * 0.85);
      g.fillText(small, cw / 2, ch / 2 + 46 * u);
    }
    g.restore();
  });
}
