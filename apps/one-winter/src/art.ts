import { G } from './state.ts';

export const W = 1600;
export const H = 900;
export const C = { snow: [228, 231, 227], grass: [138, 143, 126], pine: [47, 74, 67], lake: [60, 90, 107], fire: [208, 122, 44], ink: [28, 34, 38] };
export const mix = (a: readonly number[], b: readonly number[], t: number): number[] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
export const css = (c: readonly number[], a?: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a == null ? 1 : a})`;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export function mulberry(a: number): () => number {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function h2(x, y) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ G.SEED;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function vn(x, y) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    xf = x - xi,
    yf = y - yi,
    u = xf * xf * (3 - 2 * xf),
    v = yf * yf * (3 - 2 * yf);
  const a = h2(xi, yi),
    b = h2(xi + 1, yi),
    c = h2(xi, yi + 1),
    d = h2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, o) {
  let s = 0,
    a = 0.5,
    f = 1,
    n = 0;
  for (let i = 0; i < o; i++) {
    s += a * vn(x * f + i * 17.3, y * f - i * 9.1);
    n += a;
    a *= 0.5;
    f *= 2.03;
  }
  return s / n;
}
export function segD(px, py, ax, ay, bx, by) {
  const dx = bx - ax,
    dy = by - ay,
    t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
  const x = ax + t * dx - px,
    y = ay + t * dy - py;
  return Math.sqrt(x * x + y * y);
}
export function pathD(paths, x, y) {
  let m = 1e9;
  for (const p of paths)
    for (let i = 0; i < p.length - 1; i++) {
      const d = segD(x, y, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]);
      if (d < m) m = d;
    }
  return m;
}
export const DEEP2 = mix(C.lake, C.ink, 0.2);
export const SHALLOW = mix(C.lake, C.snow, 0.22);
export const FOAM = mix(C.lake, C.snow, 0.55);
export const BEACH = mix(C.grass, C.snow, 0.48);
export const PEB = mix(C.snow, C.ink, 0.38);
export const GRASS2 = mix(C.grass, C.pine, 0.22);
export const CLEAR = mix(C.grass, C.ink, 0.13);
export const PATH = mix(C.grass, C.ink, 0.22);
export const PATHSNOW = mix(C.snow, C.grass, 0.42);
export const SNOWMID = mix(C.snow, mix(C.snow, C.lake, 0.12), 0.6);
export const WOOD = mix(C.grass, C.ink, 0.48);
export const DRIFT = mix(C.snow, C.grass, 0.55);
export const DK = mix(C.pine, C.ink, 0.38);
export const LT = mix(C.pine, C.grass, 0.28);
export const TIP = mix(C.pine, C.snow, 0.22);
export const ICE = mix(C.snow, C.lake, 0.22);
export const ICE2 = mix(C.snow, C.lake, 0.1);
export const FUR = mix(C.snow, C.grass, 0.3);
export function blob(c, cx, cy, r, n, j, rr) {
  const pts = [];
  const rot = rr() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * 6.283,
      q = r * (1 - j / 2 + rr() * j);
    pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
  }
  c.beginPath();
  const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const s = m(pts[n - 1], pts[0]);
  c.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) {
    const p = pts[i],
      q = m(p, pts[(i + 1) % n]);
    c.quadraticCurveTo(p[0], p[1], q[0], q[1]);
  }
  c.closePath();
}
export function star(c, cx, cy, r, n, inner, rot) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i / (n * 2)) * 6.283,
      q = i % 2 ? r * inner : r;
    const x = cx + Math.cos(a) * q,
      y = cy + Math.sin(a) * q;
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.closePath();
}
export function capsule(c, x, y, len, w, ang, col, end = false) {
  const dx = (Math.cos(ang) * len) / 2,
    dy = (Math.sin(ang) * len) / 2;
  c.lineCap = 'round';
  c.strokeStyle = css(C.ink, 0.85);
  c.lineWidth = w + 3;
  c.beginPath();
  c.moveTo(x - dx, y - dy);
  c.lineTo(x + dx, y + dy);
  c.stroke();
  c.strokeStyle = css(col);
  c.lineWidth = w;
  c.stroke();
  c.strokeStyle = css(mix(col, C.snow, 0.18));
  c.lineWidth = Math.max(1.5, w * 0.28);
  c.beginPath();
  c.moveTo(x - dx - w * 0.12, y - dy - w * 0.22);
  c.lineTo(x + dx - w * 0.12, y + dy - w * 0.22);
  c.stroke();
  if (end) {
    c.fillStyle = css(mix(C.grass, C.snow, 0.45));
    c.beginPath();
    c.arc(x + dx, y + dy, w * 0.42, 0, 6.283);
    c.fill();
    c.strokeStyle = css(C.ink, 0.4);
    c.lineWidth = 1;
    c.stroke();
  }
}
export function capsuleShadow(g, x, y, len, w, a) {
  g.save();
  g.strokeStyle = css(C.ink, 0.25);
  g.lineWidth = w + 2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - (Math.cos(a) * len) / 2, y - (Math.sin(a) * len) / 2);
  g.lineTo(x + (Math.cos(a) * len) / 2, y + (Math.sin(a) * len) / 2);
  g.stroke();
  g.restore();
}
export function shadowBlob(g, cx, cy, r, rr) {
  g.fillStyle = css(C.ink, 0.26);
  blob(g, cx + (9 * r) / 26, cy + (11 * r) / 26, r * 1.02, 9, 0.25, rr);
  g.fill();
}
export function rock(g, x, y, r, rr) {
  shadowBlob(g, x, y, r * 0.9, rr);
  g.fillStyle = css(mix(C.snow, C.ink, 0.44));
  blob(g, x, y, r, 7, 0.35, rr);
  g.fill();
  g.strokeStyle = css(C.ink, 0.55);
  g.lineWidth = 1.5;
  g.stroke();
  g.fillStyle = css(mix(C.snow, C.ink, 0.2));
  blob(g, x - r * 0.22, y - r * 0.25, r * 0.55, 6, 0.3, rr);
  g.fill();
}
export function label(g, text, x, y, size, ground) {
  const col = ground === 'water' ? mix(C.lake, C.snow, 0.7) : ground === 'pine' ? C.snow : C.ink;
  const halo = ground === 'water' ? null : ground === 'pine' ? DK : ground === 'beach' ? BEACH : mix(C.grass, C.snow, 0.5);
  g.save();
  g.font = `700 ${size}px "Barlow Condensed","Arial Narrow",sans-serif`;
  try {
    g.letterSpacing = size * 0.28 + 'px';
  } catch {
    // Private window or a full disk: play on without it.
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (halo) {
    g.strokeStyle = css(halo, 0.8);
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.strokeText(text, x, y);
  }
  g.fillStyle = css(col);
  g.fillText(text, x, y);
  g.restore();
}
export function pine(g, t, dust) {
  const { x, y, r } = t;
  g.fillStyle = css(DK);
  star(g, x, y, r, t.pts, 0.74, t.rot);
  g.fill();
  g.strokeStyle = css(C.ink, 0.6);
  g.lineWidth = 1.4;
  g.stroke();
  g.fillStyle = css(C.pine);
  star(g, x - r * 0.06, y - r * 0.07, r * 0.76, t.pts, 0.72, t.rot + 0.3);
  g.fill();
  g.fillStyle = css(LT);
  star(g, x - r * 0.12, y - r * 0.14, r * 0.5, t.pts - 2, 0.7, t.rot + 0.6);
  g.fill();
  g.fillStyle = css(TIP);
  g.beginPath();
  g.arc(x - r * 0.16, y - r * 0.18, r * 0.16, 0, 6.283);
  g.fill();
  if (t.d < dust) {
    g.fillStyle = css(C.snow, 0.88);
    const dr = mulberry((x * 7 + y) | 0),
      n = 4 + Math.round(dust * 9);
    for (let i = 0; i < n; i++) {
      const a = 3.2 + dr() * 2,
        q = r * (0.3 + dr() * 0.55);
      g.beginPath();
      g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, 1.4 + dr() * 2.4, 0, 6.283);
      g.fill();
    }
  }
}
export function stump(g, x, y, r) {
  g.fillStyle = css(C.ink, 0.28);
  g.beginPath();
  g.arc(x + r * 0.4, y + r * 0.5, r * 1.05, 0, 6.283);
  g.fill();
  g.fillStyle = css(mix(C.fire, C.snow, 0.5));
  g.beginPath();
  g.arc(x, y, r, 0, 6.283);
  g.fill();
  g.strokeStyle = css(C.ink, 0.8);
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = css(mix(C.fire, C.ink, 0.45), 0.7);
  g.lineWidth = 1;
  [0.62, 0.3].forEach((k) => {
    g.beginPath();
    g.arc(x, y, r * k, 0, 6.283);
    g.stroke();
  });
  g.fillStyle = css(C.ink, 0.4);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26;
    g.fillRect(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.4, 4, 2);
  }
}
export function compass(g, x, y) {
  g.save();
  g.translate(x, y);
  const c = css(mix(C.lake, C.snow, 0.7));
  g.strokeStyle = c;
  g.fillStyle = c;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, 26);
  g.lineTo(0, -22);
  g.stroke();
  g.beginPath();
  g.moveTo(0, -30);
  g.lineTo(-7, -14);
  g.lineTo(7, -14);
  g.closePath();
  g.fill();
  g.font = '700 20px "Barlow Condensed",sans-serif';
  g.textAlign = 'center';
  g.fillText('N', 0, 46);
  g.restore();
}
export function spruce(g, x, b, h, col, snow, dust, rr) {
  const w = h * 0.3,
    tiers = 7;
  g.fillStyle = css(mix(col, C.ink, 0.35));
  g.fillRect(x - h * 0.018, b - h * 0.12, h * 0.036, h * 0.12);
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers,
      t1 = (i + 1) / tiers,
      y0 = b - h + h * t0 * 0.9,
      y1 = b - h + h * t1 * 0.9 + h * 0.08,
      ww = w * (0.25 + t1 * 0.85);
    g.fillStyle = css(mix(col, C.ink, i % 2 ? 0.08 : 0));
    g.beginPath();
    g.moveTo(x, y0);
    g.lineTo(x + ww, y1);
    g.quadraticCurveTo(x, y1 - h * 0.03, x - ww, y1);
    g.closePath();
    g.fill();
    g.fillStyle = css(C.ink, 0.16);
    g.beginPath();
    g.moveTo(x, y0);
    g.lineTo(x + ww, y1);
    g.quadraticCurveTo(x + ww * 0.5, y1 - h * 0.02, x, y1 - h * 0.03);
    g.closePath();
    g.fill();
    if (snow && rr() < dust) {
      const yl = y0 + (y1 - y0) * 0.72,
        th = clamp(h * 0.016, 2, 5);
      g.fillStyle = css(C.snow, 0.8);
      g.beginPath();
      g.moveTo(x, y0 + 1);
      g.lineTo(x + ww * 0.72, yl);
      g.lineTo(x + ww * 0.6, yl + th);
      g.lineTo(x, y0 + th * 2.2);
      g.lineTo(x - ww * 0.6, yl + th);
      g.lineTo(x - ww * 0.72, yl);
      g.closePath();
      g.fill();
    }
  }
}
export function sideStump(g, x, b, s) {
  g.fillStyle = css(C.ink, 0.25);
  g.beginPath();
  g.ellipse(x + 4, b + 2, 26 * s, 7 * s, 0, 0, 6.283);
  g.fill();
  g.fillStyle = css(WOOD);
  g.fillRect(x - 14 * s, b - 22 * s, 28 * s, 22 * s);
  g.fillStyle = css(mix(C.fire, C.snow, 0.45));
  g.beginPath();
  g.ellipse(x, b - 22 * s, 14 * s, 5 * s, 0, 0, 6.283);
  g.fill();
  g.strokeStyle = css(mix(C.fire, C.ink, 0.4), 0.7);
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(x, b - 22 * s, 7 * s, 2.5 * s, 0, 0, 6.283);
  g.stroke();
}
// the things in each place, drawn fresh on every change
export function log2(g, x, y, len, r, col = WOOD) {
  g.fillStyle = css(col || WOOD);
  g.beginPath();
  g.roundRect(x, y - r, len, r * 2, r);
  g.fill();
  g.fillStyle = css(mix(C.fire, C.snow, 0.5));
  g.beginPath();
  g.ellipse(x + len, y, r * 0.55, r, 0, 0, 6.283);
  g.fill();
  g.strokeStyle = css(C.ink, 0.5);
  g.lineWidth = 1;
  g.stroke();
}
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
