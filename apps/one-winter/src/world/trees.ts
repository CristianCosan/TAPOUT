// Everything that grows.
import { CUT, FIRE, GRASS, INK, LAKE, PINE, SNOW, WOOD, clamp, css, dot, fillEdge, lerp, limb, line, mix, path, shade, soft, type Pen, type Pt, type Rgb } from './ink.ts';

/** Rust and gold: fire mixed into grass, 10 to 35 parts in a hundred for grass, more for a leaf that is about to fall. */
export const LEAF = [mix(GRASS, FIRE, 0.62), mix(GRASS, FIRE, 0.78), mix(mix(FIRE, SNOW, 0.25), GRASS, 0.18), mix(FIRE, INK, 0.12)] as const;

export function spruce(g: Pen, x: number, b: number, h: number, col: Rgb, snow: number, frost: number, rr: () => number): void {
  col = mix(col, SNOW, 0.13 * frost);
  const w = h * 0.29, tiers = h > 420 ? 9 : h > 90 ? 7 : 4;
  g.fillStyle = css(mix(WOOD, INK, 0.3));
  g.fillRect(x - h * 0.017, b - h * 0.13, h * 0.034, h * 0.13);
  const edge = h > 120;
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers, t1 = (i + 1) / tiers;
    const y0 = b - h + h * t0 * 0.9, y1 = b - h + h * t1 * 0.9 + h * 0.08;
    const jl = 0.92 + rr() * 0.16, jr = 0.92 + rr() * 0.16;
    const ww = w * (0.25 + t1 * 0.85), wl = ww * jl, wr = ww * jr, dl = (rr() - 0.5) * h * 0.012, dr = (rr() - 0.5) * h * 0.012;
    const c = mix(col, INK, i % 2 ? 0.09 : 0);
    g.beginPath();
    g.moveTo(x, y0);
    g.lineTo(x + wr, y1 + dr);
    if (edge) {
      g.lineTo(x + wr * 0.62, y1 - h * 0.016);
      g.lineTo(x + wr * 0.4, y1 - h * 0.004);
      g.lineTo(x, y1 - h * 0.03);
      g.lineTo(x - wl * 0.36, y1 - h * 0.002);
      g.lineTo(x - wl * 0.6, y1 - h * 0.018);
    } else g.quadraticCurveTo(x, y1 - h * 0.03, x - wl, y1);
    g.lineTo(x - wl, y1 + dl);
    g.closePath();
    g.fillStyle = css(c);
    g.fill();
    if (edge) {
      g.strokeStyle = css(mix(col, INK, 0.7), 0.35);
      g.lineWidth = 1;
      g.stroke();
    }
    g.fillStyle = css(INK, 0.15);
    path(g, [[x, y0], [x + wr, y1 + dr], [x + wr * 0.4, y1 - h * 0.006], [x, y1 - h * 0.03]]);
    g.fill();
    if (snow > 0 && rr() < 0.35 + snow * 0.75) {
      const load = 0.55 + snow * 0.75, yl = y0 + (y1 - y0) * 0.74, th = clamp(h * 0.017, 1.6, 7) * load;
      g.fillStyle = css(mix(SNOW, LAKE, 0.05), 0.92);
      path(g, [[x, y0 + 1], [x + wr * 0.76, yl + dr], [x + wr * 0.62, yl + th], [x + wr * 0.3, yl - (yl - y0) * 0.42 + th * 1.5], [x, y0 + th * 2.4], [x - wl * 0.34, yl - (yl - y0) * 0.4 + th * 1.5], [x - wl * 0.62, yl + th], [x - wl * 0.76, yl + dl]]);
      g.fill();
    } else if (frost > 0 && edge) {
      line(g, [[x - wl * 0.98, y1 + dl - 0.5], [x - wl * 0.72, y1 - (y1 - y0) * 0.24]], 1.8, css(SNOW, 0.42 * frost));
      line(g, [[x + wr * 0.98, y1 + dr - 0.5], [x + wr * 0.76, y1 - (y1 - y0) * 0.2]], 1.6, css(SNOW, 0.32 * frost));
    }
  }
}

/** leaves: 1 full gold .. 0 bare. */
export function birch(g: Pen, x: number, b: number, h: number, leaves: number, snow: number, rr: () => number, far = 0): void {
  const bark = mix(mix(SNOW, GRASS, 0.12), LAKE, far * 0.35), lean = (rr() - 0.5) * h * 0.12, w = Math.max(2.4, h * 0.03);
  const top: Pt = [x + lean, b - h], midp: Pt = [x + lean * 0.25, b - h * 0.5];
  const twig = mix(mix(WOOD, INK, 0.35), LAKE, far * 0.4);
  const arms: { a: Pt; e: Pt }[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const k = 0.34 + (i / n) * 0.62, s = i % 2 ? 1 : -1, len = h * (0.27 - k * 0.13) * (0.8 + rr() * 0.5);
    const a: Pt = [lerp(x, top[0], k), b - h * k];
    arms.push({ a, e: [a[0] + s * len * 0.8, a[1] - len * (0.5 + rr() * 0.4)] });
  }
  for (const { a, e } of arms) {
    line(g, [a, [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2 + h * 0.012], e], Math.max(1, w * 0.32), css(twig));
    if (leaves < 0.7) {
      const dx = e[0] - a[0], dy = e[1] - a[1];
      line(g, [[a[0] + dx * 0.55, a[1] + dy * 0.55], [e[0] + dx * 0.05, e[1] - h * 0.05]], 1, css(twig, 0.8));
      line(g, [e, [e[0] + dx * 0.22, e[1] + dy * 0.05]], 1, css(twig, 0.8));
    }
    if (snow > 0.2) line(g, [[a[0], a[1] - 2], [e[0], e[1] - 2]], Math.max(1, w * 0.26), css(SNOW, 0.8));
  }
  limb(g, [[x, b], midp, top], w, bark, 0.45, far ? 0.7 : 1.3);
  g.strokeStyle = css(INK, 0.7 - far * 0.3);
  for (let i = 0; i < 9; i++) {
    const k = 0.06 + i * 0.1 + rr() * 0.04, cx = lerp(x, top[0], k * 0.75), s = i % 2 ? 1 : -1;
    g.lineWidth = 1 + rr() * 1.4;
    g.beginPath();
    g.moveTo(cx - (s * w) / 2, b - h * k);
    g.lineTo(cx + s * w * (0.05 + rr() * 0.25), b - h * k + 1);
    g.stroke();
  }
  if (leaves > 0.05) {
    const spots: Pt[] = [...arms.map((q) => q.e), ...arms.map((q): Pt => [(q.a[0] + q.e[0]) / 2, (q.a[1] + q.e[1]) / 2]), top];
    spots.forEach((s, i) => {
      if (rr() > leaves + 0.15) return;
      const r = h * (0.055 + rr() * 0.05) * (0.5 + leaves * 0.6), c = LEAF[(i + Math.abs((x * 7) | 0)) % LEAF.length]!;
      const pts: Pt[] = [];
      for (let k = 0; k < 7; k++) {
        const an = (k / 7) * 6.283, q = r * (0.72 + rr() * 0.5);
        pts.push([s[0] + Math.cos(an) * q * 1.12, s[1] + Math.sin(an) * q * 0.85]);
      }
      soft(g, pts);
      fillEdge(g, mix(c, LAKE, far * 0.35), far ? 0.12 : 0.3, 1);
      g.fillStyle = css(mix(c, SNOW, 0.28), 0.65 - far * 0.4);
      dot(g, s[0] - r * 0.25, s[1] - r * 0.3, r * 0.4, r * 0.24);
      g.fill();
    });
  }
}

export function bush(g: Pen, x: number, y: number, s: number, L: { leaves: number; snow: number; berries: number }, rr: () => number): void {
  shade(g, x + 4 * s, y + 3 * s, 74 * s, 9 * s, 0.2);
  for (let i = 0; i < 13; i++) {
    const a = -2.75 + (i / 12) * 2.36, l = (50 + rr() * 26) * s;
    line(g, [[x + (i - 6) * 3 * s, y], [x + (i - 6) * 5 * s + Math.cos(a) * l * 0.5, y - l * 0.42], [x + (i - 6) * 4 * s + Math.cos(a) * l * 0.95, y + Math.sin(a) * l]], 2 * s, css(mix(WOOD, INK, 0.3)));
  }
  if (L.leaves > 0) {
    for (let i = 0; i < 20 * L.leaves; i++) {
      const px = x + (rr() - 0.5) * 118 * s, py = y - (8 + rr() * 52) * s, r = (9 + rr() * 9) * s;
      soft(g, [[px - r, py], [px - r * 0.3, py - r * 0.8], [px + r * 0.8, py - r * 0.5], [px + r, py + r * 0.4], [px, py + r * 0.7]]);
      fillEdge(g, mix(mix(PINE, GRASS, 0.55), FIRE, rr() * 0.4), 0.3, 1);
    }
  }
  if (L.snow > 0.1) {
    g.fillStyle = css(SNOW, 0.85);
    for (let i = 0; i < 9; i++) {
      dot(g, x + (rr() - 0.5) * 100 * s, y - (24 + rr() * 34) * s, (9 + rr() * 9) * s, (3 + rr() * 3) * s);
      g.fill();
    }
  }
  for (let i = 0; i < L.berries; i++) {
    dot(g, x + (rr() - 0.5) * 112 * s, y - (10 + rr() * 46) * s, 3.6 * s);
    fillEdge(g, mix(FIRE, [150, 40, 30], 0.35), 0.5, 1);
    g.fillStyle = css(SNOW, 0.8);
  }
}

export function stump(g: Pen, x: number, b: number, s: number, snow = 0): void {
  shade(g, x + 4 * s, b + 1, 27 * s, 7 * s);
  path(g, [[x - 13 * s, b - 22 * s], [x + 13 * s, b - 22 * s], [x + 17 * s, b + 2 * s], [x - 17 * s, b + 2 * s]]);
  fillEdge(g, WOOD, 0.6, 1.6);
  line(g, [[x - 6 * s, b - 14 * s], [x - 8 * s, b - 1 * s]], 1.2, css(INK, 0.35));
  line(g, [[x + 5 * s, b - 15 * s], [x + 7 * s, b - 3 * s]], 1.2, css(INK, 0.35));
  dot(g, x, b - 22 * s, 13.4 * s, 4.8 * s);
  fillEdge(g, snow > 0.3 ? SNOW : CUT, 0.6, 1.4);
  if (snow <= 0.3) {
    g.strokeStyle = css(mix(FIRE, INK, 0.4), 0.7);
    g.lineWidth = 1;
    dot(g, x, b - 22 * s, 6.6 * s, 2.4 * s);
    g.stroke();
  }
}

/** Grass: standing blades, bent by the wind, rimed at dawn, drowned by snow. */
export function tuft(g: Pen, x: number, y: number, h: number, c: Rgb, wind: number, frost: number, rr: () => number): void {
  const n = 4 + ((rr() * 3) | 0);
  for (let i = 0; i < n; i++) {
    const a = (i - n / 2) * 2.6 + (rr() - 0.5) * 3, q = h * (0.6 + rr() * 0.6), bend = a * 0.9 + wind * q * 0.5;
    g.strokeStyle = css(mix(c, INK, rr() * 0.22));
    g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(x + a * 0.6, y);
    g.quadraticCurveTo(x + a * 0.8, y - q * 0.6, x + a + bend, y - q);
    g.stroke();
    if (frost > 0) {
      g.strokeStyle = css(SNOW, 0.8 * frost);
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x + a * 0.8 + bend * 0.4, y - q * 0.62);
      g.lineTo(x + a + bend, y - q);
      g.stroke();
    }
  }
}
