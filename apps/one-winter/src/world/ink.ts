// The hand that draws everything: six colours and their mixes, a darker edge, one soft shadow.

export type Rgb = readonly [number, number, number];
export type Pen = CanvasRenderingContext2D;
export type Pt = readonly [number, number];

export const SNOW: Rgb = [228, 231, 227];
export const GRASS: Rgb = [138, 143, 126];
export const PINE: Rgb = [47, 74, 67];
export const LAKE: Rgb = [60, 90, 107];
export const FIRE: Rgb = [208, 122, 44];
export const INK: Rgb = [28, 34, 38];

export const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const css = (c: Rgb, a = 1): string => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (t: number): number => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};

// Tones used again and again. Skin and red are fire mixed with snow and ink, so they belong.
export const WOOD = mix(GRASS, INK, 0.48);
export const WOOD2 = mix(mix(GRASS, FIRE, 0.18), INK, 0.4);
export const CUT = mix(FIRE, SNOW, 0.5);
export const STONE = mix(SNOW, INK, 0.42);
export const STEEL = mix(SNOW, INK, 0.45);
export const TARP = mix(LAKE, SNOW, 0.3);
export const FUR = mix(SNOW, GRASS, 0.3);
export const HARE = mix(GRASS, FIRE, 0.2);
export const RED: Rgb = [150, 62, 42];
export const SKIN: Rgb = [214, 176, 142];
export const HAIR: Rgb = [92, 63, 42];
export const CASE: Rgb = [217, 164, 58];

/** Seeded, so a place looks the same every time it is drawn. */
export function rng(a: number): () => number {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function path(g: Pen, pts: readonly Pt[], close = true): void {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (close) g.closePath();
}
/** A closed curve through the middles of its corners: soft, never quite round. */
export function soft(g: Pen, pts: readonly Pt[]): void {
  const n = pts.length;
  const mid = (i: number): Pt => {
    const a = pts[i % n]!, b = pts[(i + 1) % n]!;
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  g.beginPath();
  const s = mid(n - 1);
  g.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) {
    const p = pts[i]!, q = mid(i);
    g.quadraticCurveTo(p[0], p[1], q[0], q[1]);
  }
  g.closePath();
}
export function fillEdge(g: Pen, c: Rgb, edge = 0.55, w = 1.8): void {
  g.fillStyle = css(c);
  g.fill();
  if (edge > 0) {
    g.strokeStyle = css(INK, edge);
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.stroke();
  }
}
export function dot(g: Pen, x: number, y: number, rx: number, ry = rx, a = 0): void {
  g.beginPath();
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, Math.PI * 2);
}
/** The one soft shadow under a thing. */
export function shade(g: Pen, x: number, y: number, rx: number, ry: number, a = 0.24): void {
  g.fillStyle = css(INK, a);
  dot(g, x, y, rx, ry);
  g.fill();
}
/** A thick bent line with a darker edge: arms, legs, poles, branches. */
export function limb(g: Pen, pts: readonly Pt[], w: number, c: Rgb, edge = 0.6, e = 1.7): void {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  path(g, pts, false);
  if (edge > 0) {
    g.strokeStyle = css(mix(c, INK, edge));
    g.lineWidth = w + e * 2;
    g.stroke();
  }
  g.strokeStyle = css(c);
  g.lineWidth = w;
  g.stroke();
}
export function line(g: Pen, pts: readonly Pt[], w: number, c: string): void {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = c;
  g.lineWidth = w;
  path(g, pts, false);
  g.stroke();
}
/** A log lying across the picture, its cut end towards you. */
export function log(g: Pen, x: number, y: number, len: number, r: number, c: Rgb = WOOD, end = true): void {
  g.beginPath();
  g.roundRect(x, y - r, len, r * 2, r);
  fillEdge(g, c, 0.45, 1.3);
  g.strokeStyle = css(mix(c, SNOW, 0.2), 0.5);
  g.lineWidth = Math.max(1, r * 0.22);
  g.beginPath();
  g.moveTo(x + r, y - r * 0.45);
  g.lineTo(x + len - r * 1.4, y - r * 0.45);
  g.stroke();
  if (end) {
    dot(g, x + len - r * 0.35, y, r * 0.62, r);
    fillEdge(g, CUT, 0.5, 1.1);
    g.strokeStyle = css(mix(FIRE, INK, 0.4), 0.5);
    g.lineWidth = 0.9;
    dot(g, x + len - r * 0.35, y, r * 0.3, r * 0.5);
    g.stroke();
  }
}
