// Light. The land is drawn once in flat daylight; this makes the hour out of it, and the fire's pool of light.
import { FIRE, INK, LAKE, SNOW, clamp, css, dot, mix, rng, type Pen, type Rgb } from './ink.ts';
import { dawning, golden, night, type Look } from './look.ts';
import { H, HZ, W } from './land.ts';

/** What the hour multiplies every colour by. */
export function ambient(L: Look): Rgb {
  let c: Rgb = L.sky === 'storm' ? [196, 202, 208] : L.sky === 'rain' ? [214, 219, 222] : L.sky === 'overcast' || L.sky === 'snow' ? [232, 235, 236] : [255, 254, 250];
  const clear = L.sky === 'clear' || L.sky === 'cold' ? 1 : 0.45;
  c = mix(c, [232, 204, 202], dawning(L) * 0.75 * clear);
  c = mix(c, [255, 206, 158], golden(L) * 0.85 * clear);
  const moonlit = clear === 1 ? 1 - Math.abs(L.moon - 0.5) * 2 : 0;
  const dark: Rgb = mix([38, 48, 66], [78, 96, 124], clamp(moonlit * 0.55 + L.snow * 0.32, 0, 1));
  return mix(c, dark, night(L));
}

/** Tints a whole sheet, keeping its holes. */
export function tint(g: Pen, raw: CanvasImageSource, c: Rgb, w: number, h: number): void {
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = css(c);
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(raw, 0, 0);
  g.restore();
}

/** Firelight on the land: the daylight picture, warmed, cut to a pool about four metres wide. */
export function pool(g: Pen, raw: CanvasImageSource, x: number, y: number, size: number, scale: number, w: number, h: number): void {
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);
  g.drawImage(raw, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = css(mix([255, 208, 150], FIRE, 0.12));
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  g.translate(x * scale, y * scale);
  g.scale(1, 0.74);
  const R = size * scale, m = g.createRadialGradient(0, 0, R * 0.05, 0, 0, R);
  m.addColorStop(0, 'rgba(0,0,0,1)');
  m.addColorStop(0.3, 'rgba(0,0,0,.86)');
  m.addColorStop(0.62, 'rgba(0,0,0,.36)');
  m.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = m;
  g.fillRect(-R, -R, R * 2, R * 2);
  // Anything beyond the circle goes too.
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = m;
  g.fillRect(-w * 4, -h * 4, w * 8, h * 8);
  g.restore();
}

export function drawMoonAndStars(g: Pen, L: Look, t: number): void {
  const n = night(L);
  if (n < 0.25 || (L.sky !== 'clear' && L.sky !== 'cold')) return;
  const r = rng(L.seed + 5), a = (n - 0.25) / 0.75;
  for (let i = 0; i < 150; i++) {
    const x = r() * W, y = Math.pow(r(), 1.25) * (HZ - 40), s = 0.5 + r() * 1.3, q = r() * 6.28;
    g.fillStyle = css(SNOW, a * (0.35 + 0.45 * r()) * (0.75 + 0.25 * Math.sin(t * 1.3 + q)));
    dot(g, x, y, s);
    g.fill();
  }
  const lit = 1 - Math.abs(L.moon - 0.5) * 2;
  if (lit < 0.06) return;
  const k = clamp(((L.hour - L.dusk + 24) % 24) / 12, 0, 1), x = 1210 - k * 500, y = 172 - Math.sin(k * Math.PI) * 82, R = 27;
  const halo = g.createRadialGradient(x, y, R * 0.6, x, y, 190);
  halo.addColorStop(0, css(mix(SNOW, LAKE, 0.1), 0.34 * a * lit));
  halo.addColorStop(1, css(SNOW, 0));
  g.fillStyle = halo;
  g.fillRect(x - 190, y - 190, 380, 380);
  // The lit side is a half disc and an ellipse: waxing on the right, waning on the left.
  const wax = L.moon < 0.5, e = (lit - 0.5) * 2;
  g.save();
  g.translate(x, y);
  if (!wax) g.scale(-1, 1);
  g.fillStyle = css(mix(INK, LAKE, 0.55), 0.55 * a);
  dot(g, 0, 0, R);
  g.fill();
  g.fillStyle = css(mix(SNOW, FIRE, 0.05), a);
  g.beginPath();
  g.arc(0, 0, R, -Math.PI / 2, Math.PI / 2);
  g.ellipse(0, 0, Math.abs(e) * R, R, 0, Math.PI / 2, (Math.PI * 3) / 2, e < 0);
  g.fill();
  g.fillStyle = css(LAKE, 0.16 * a);
  dot(g, 7, -7, 6, 5);
  g.fill();
  dot(g, 12, 8, 4, 3);
  g.fill();
  g.restore();
}

/** Northern lights: slow curtains, pine and lake with a little fire at the foot. */
export function drawAurora(g: Pen, L: Look, t: number): void {
  if (!L.aurora || night(L) < 0.6) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let b = 0; b < 3; b++) {
    const base = 330 - b * 60, n = 96;
    for (let i = 0; i < n; i++) {
      const k = i / n, x = Math.round(-80 + k * (W + 160)), nx = Math.round(-80 + ((i + 1) / n) * (W + 160));
      const y = base + Math.sin(k * 5 + t * 0.12 + b * 1.8) * 46 + Math.sin(k * 11 - t * 0.09 + b) * 18;
      const h = 130 + 90 * Math.sin(k * 7 + t * 0.21 + b * 2.2), a = 0.05 + 0.13 * Math.max(0, Math.sin(k * 9 - t * 0.33 + b * 1.3));
      const s = g.createLinearGradient(0, y - h, 0, y);
      const c = mix(mix(PINE_GLOW, LAKE, b * 0.25), SNOW, 0.1);
      s.addColorStop(0, css(c, 0));
      s.addColorStop(0.75, css(c, a));
      s.addColorStop(1, css(mix(c, FIRE, 0.25), 0));
      g.fillStyle = s;
      g.fillRect(x, y - h, nx - x, h);
    }
  }
  g.restore();
}
const PINE_GLOW: Rgb = [70, 170, 120];

/** Darker at the corners, so the eye stays in the middle. */
export function vignette(g: Pen, w: number, h: number, a = 0.3): void {
  const v = g.createRadialGradient(w / 2, h * 0.52, Math.min(w, h) * 0.45, w / 2, h * 0.52, Math.hypot(w, h) * 0.6);
  v.addColorStop(0, css(INK, 0));
  v.addColorStop(1, css(INK, a));
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
}
export { H };
