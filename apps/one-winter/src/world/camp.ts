// Camp, and everything he owns. Each thing is drawn from what the run says he has, so by day twenty the whole run
// can be read by looking.
import { CASE, CUT, FIRE, FUR, GRASS, HARE, INK, LAKE, PINE, SNOW, STEEL, STONE, TARP, WOOD, WOOD2, clamp, css, dot, fillEdge, limb, line, log, mix, path, rng, shade, soft, type Pen, type Pt, type Rgb } from './ink.ts';
import { SPOT, groundColour } from './land.ts';
import type { Look } from './look.ts';
import { stump } from './trees.ts';

const S = SPOT.camp;
const CLAY: Rgb = mix(mix(FIRE, GRASS, 0.45), INK, 0.15);
const MEAT: Rgb = mix([140, 56, 44], SNOW, 0.08);

/** Snow lies on top edges, frost whitens them. */
function cap(g: Pen, pts: readonly Pt[], L: Look, thick = 9): void {
  if (L.snow > 0.05) {
    const t = 2 + thick * L.snow;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y - t * 0.6) : g.moveTo(x, y - t * 0.6)));
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i]![0], pts[i]![1] + t * 0.45 + (i % 2) * t * 0.35);
    g.closePath();
    g.fillStyle = css(mix(SNOW, LAKE, 0.03), 0.97);
    g.fill();
  } else if (L.frost > 0) line(g, pts, 2.6, css(SNOW, 0.75 * L.frost));
}

export function drawCampProps(g: Pen, L: Look): void {
  const c = L.camp, r = rng(L.seed + 11);
  snag(g, L);
  if (L.arrived >= 2) shelter(g, L, r);
  if (L.arrived >= 4) {
    cache(g, L);
    woodpile(g, L, r);
    rack(g, L, r);
    tallyPost(g, L);
    chopping(g, L);
    heaps(g, L, r);
  }
  if (L.arrived >= 1) crate(g, L);
  if (L.arrived >= 3) {
    firepit(g, L, r);
    if (c.reflector) reflector(g, L);
    seat(g, L);
    if (c.pot && L.arrived >= 4 && !(c.stove && c.structure >= 3)) pot(g, L);
  }
  if (L.arrived >= 3 && c.structure + c.dugout < 1) pack(g, S.pack[0], S.pack[1], L);
}

/** Bare, grey and a head taller than anything he will build. */
function snag(g: Pen, L: Look): void {
  const [x, y] = S.snag, bark = mix(mix(SNOW, GRASS, 0.5), INK, 0.34);
  shade(g, x + 4, y + 3, 30, 6);
  limb(g, [[x + 6, y - 150], [x + 34, y - 174], [x + 58, y - 178]], 5.5, bark, 0.55, 1.4);
  limb(g, [[x - 5, y - 104], [x - 28, y - 122], [x - 44, y - 123]], 5, bark, 0.55, 1.4);
  limb(g, [[x - 2, y - 178], [x - 22, y - 200]], 4, bark, 0.5, 1.2);
  path(g, [[x - 13, y + 3], [x - 9, y - 90], [x - 7, y - 196], [x - 2, y - 226], [x + 3, y - 208], [x + 6, y - 222], [x + 8, y - 150], [x + 11, y - 70], [x + 15, y + 3]]);
  fillEdge(g, bark, 0.6, 1.8);
  for (let i = 0; i < 5; i++) line(g, [[x - 6 + i * 3.4, y - 16 - i * 9], [x - 5 + i * 2.6, y - 84 - (i % 3) * 34]], 1.2, css(INK, 0.28));
  dot(g, x + 1, y - 128, 4, 7);
  fillEdge(g, INK, 0.9, 1);
  if (L.snow > 0.05) {
    g.fillStyle = css(SNOW, 0.95);
    soft(g, [[x + 22, y - 169], [x + 36, y - 178 - L.snow * 4], [x + 60, y - 181 - L.snow * 3], [x + 58, y - 179], [x + 36, y - 174]]);
    g.fill();
    soft(g, [[x - 24, y - 122], [x - 30, y - 126 - L.snow * 4], [x - 46, y - 126 - L.snow * 3], [x - 44, y - 124]]);
    g.fill();
  }
}

function logWall(g: Pen, x0: number, x1: number, base: number, rows: number, d: number, moss: number, r: () => number): void {
  for (let i = 0; i < rows; i++) log(g, x0 + (i % 2) * 3, base - i * d, x1 - x0 - (i % 2) * 3, d * 0.55, mix(WOOD2, GRASS, 0.05 + (i % 3) * 0.09));
  if (moss <= 0) return;
  // Moss pushed into the gaps: the more he has packed, the greener the wall.
  for (let i = 1; i < rows; i++) {
    for (let x = x0 + 8; x < x1 - 14; x += 12 + r() * 10) {
      if (r() > moss) continue;
      g.fillStyle = css(mix(mix(PINE, GRASS, 0.62), SNOW, r() * 0.12));
      dot(g, x, base - i * d + d * 0.5, 7 + r() * 4, 2.6);
      g.fill();
    }
  }
}

function shelter(g: Pen, L: Look, r: () => number): void {
  const [sx, sy] = S.shelter, c = L.camp, base = sy + 24;
  shade(g, sx, base + 3, 178, 15, 0.22);
  if (c.dugout > 0) dugout(g, L, r, sx, base);
  else if (c.structure <= 0) bareTarp(g, L, sx, base);
  else if (c.structure === 1) leanTo(g, L, r, sx, base);
  else if (c.structure === 2) hut(g, L, r, sx, base);
  else timber(g, L, r, sx, base);
  if (L.snow > 0.6 && (c.structure > 0 || c.dugout > 0)) {
    // Drifts against the walls.
    soft(g, [[sx - 206, base + 8], [sx - 158, base - 26 * L.snow], [sx - 118, base - 13], [sx - 60, base + 1], [sx - 96, base + 11]]);
    g.fillStyle = css(mix(SNOW, LAKE, 0.07));
    g.fill();
    soft(g, [[sx + 124, base + 3], [sx + 152, base - 15 * L.snow], [sx + 184, base - 4], [sx + 204, base + 9], [sx + 150, base + 11]]);
    g.fill();
  }
  if (c.snowWall) {
    // Blocks of snow, shoulder high, on the side the wind comes from.
    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 4 - (i >> 1); k++) {
        g.beginPath();
        g.roundRect(sx - 208 + k * 29 + (i % 2) * 11, base - 20 - i * 21, 31, 22, 4);
        fillEdge(g, mix(SNOW, LAKE, 0.05 + ((i + k) % 3) * 0.05), 0.22, 1.2);
      }
    }
  }
}

function bareTarp(g: Pen, L: Look, sx: number, base: number): void {
  const x0 = sx - 118, x1 = sx + 122;
  // Slung low between two sticks, the sleeping bag under it.
  if (L.arrived >= 3) {
    soft(g, [[x0 + 60, base - 1], [x0 + 64, base - 17], [x0 + 150, base - 20], [x1 - 14, base - 13], [x1 - 8, base], [x0 + 140, base + 4]]);
    fillEdge(g, mix(PINE, LAKE, 0.4), 0.5, 1.5);
  }
  limb(g, [[x1 - 8, base + 2], [x1 - 14, base - 66]], 5, WOOD, 0.5, 1.2);
  limb(g, [[x0 + 26, base + 2], [x0 + 30, base - 34]], 5, WOOD, 0.5, 1.2);
  path(g, [[x0 - 6, base - 2], [x0 + 28, base - 36], [x1 - 14, base - 68], [x1 + 30, base - 26], [x1 - 40, base - 32], [x0 + 80, base - 14]]);
  fillEdge(g, L.camp.tarp ? TARP : mix(TARP, WOOD, 0.5), 0.6, 1.8);
  path(g, [[x0 + 28, base - 36], [x1 - 14, base - 68], [x1 - 40, base - 32], [x0 + 80, base - 14]]);
  g.fillStyle = css(INK, 0.16);
  g.fill();
  cap(g, [[x0 + 2, base - 9], [x0 + 28, base - 36], [sx + 10, base - 52], [x1 - 14, base - 68], [x1 + 14, base - 40]], L, 6);
  line(g, [[x1 + 30, base - 26], [x1 + 52, base + 4]], 1.4, css(INK, 0.6));
  line(g, [[x0 - 6, base - 2], [x0 - 24, base + 5]], 1.4, css(INK, 0.6));
}

function boughs(g: Pen, x0: number, x1: number, y: number, r: () => number): void {
  for (let x = x0; x < x1; x += 11) {
    line(g, [[x, y], [x + 17, y - 6 - r() * 5]], 5, css(mix(PINE, GRASS, r() * 0.35)));
  }
}

/** Inside a shelter: dark by day, warm when the fire throws light in. */
function inside(g: Pen, pts: readonly Pt[], warm: boolean): void {
  path(g, pts);
  g.fillStyle = css(warm ? mix(mix(FIRE, INK, 0.55), WOOD, 0.3) : mix(INK, PINE, 0.35), 0.96);
  g.fill();
}

function leanTo(g: Pen, L: Look, r: () => number, sx: number, base: number): void {
  const c = L.camp, x0 = sx - 142, x1 = sx + 128, top = base - 142;
  inside(g, [[x0 + 24, base], [x1 - 4, top + 10], [x1 - 4, base]], c.fire > 0);
  if (c.bed) boughs(g, x0 + 66, x1 - 26, base - 2, r);
  soft(g, [[x0 + 90, base - 3], [x0 + 96, base - 22], [x0 + 170, base - 25], [x1 - 34, base - 17], [x1 - 28, base - 3], [x0 + 150, base + 1]]);
  fillEdge(g, mix(PINE, LAKE, 0.4), 0.5, 1.4);
  // Poles leaning on a ridge, boughs over them, the tarp pulled tight on top.
  for (let i = 0; i < 6; i++) limb(g, [[x0 + i * 13, base + 2 - i], [x1 - 16 + i * 5, top + 3 - i * 2]], 6, mix(WOOD2, GRASS, (i % 3) * 0.1), 0.5, 1.2);
  for (let k = 0; k < 7; k++) for (let i = 0; i < 4; i++) {
    const t = (k + 0.4) / 7.6, x = x0 + 8 + t * (x1 - x0 - 20) + i * 7, y = base - 6 - t * 140 - i * 4;
    line(g, [[x, y], [x - 15, y + 13 + r() * 4]], 5.5, css(mix(PINE, GRASS, r() * 0.3)));
  }
  if (c.tarp) {
    path(g, [[x0 + 14, base - 10], [x1 + 2, top - 8], [x1 + 2, top + 10], [x0 + 44, base - 4]]);
    fillEdge(g, TARP, 0.6, 1.8);
    if (c.roofTorn) tear(g, sx - 6, base - 86);
  }
  moss(g, c.moss, [[x0 + 20, base - 14], [sx - 10, base - 80], [x1 - 30, top + 12]], r);
  limb(g, [[x1, base + 4], [x1, top - 16]], 8.5, WOOD2, 0.55, 1.6);
  limb(g, [[x1 - 26, top - 3], [x1 + 24, top - 9]], 7.5, WOOD2, 0.55, 1.5);
  cap(g, [[x0 + 8, base - 14], [sx - 20, base - 84], [x1 + 2, top - 8]], L);
  line(g, [[x1, top - 6], [x1 + 58, base + 6]], 1.5, css(INK, 0.55));
  steps(g, c.progress, x0 + 46, x1, base, r);
}

/** Work under way: the next wall, as far as it has come. */
function steps(g: Pen, k: number, x0: number, x1: number, base: number, r: () => number): void {
  const n = Math.round(k * 5);
  // Fresh-cut logs, paler than the old ones, going up from the ground.
  for (let i = 0; i < n; i++) log(g, x0 + (i % 2) * 5, base - 2 - i * 16, x1 - x0 - 12 - (i % 2) * 5, 8.6, mix(mix(WOOD, CUT, 0.3), GRASS, r() * 0.1));
}

function hut(g: Pen, L: Look, r: () => number, sx: number, base: number): void {
  const c = L.camp, x0 = sx - 138, x1 = sx + 130, eave = base - 86, ridge = base - 158;
  inside(g, [[x0 + 8, base], [x0 + 8, eave], [x1 - 6, eave], [x1 - 6, base]], c.fire > 0);
  logWall(g, x0, x1 - 74, base - 8, 5, 16, c.moss, r);
  // Framed: poles, a pitched roof of bark and boughs, an open door towards the fire.
  for (const x of [x0 + 2, x1 - 72, x1 - 4]) limb(g, [[x, base + 2], [x, eave - 4]], 8.5, WOOD2, 0.55, 1.6);
  if (c.bed) boughs(g, x1 - 66, x1 - 14, base - 3, r);
  path(g, [[x0 - 24, eave + 10], [sx - 12, ridge], [x1 + 22, eave + 10], [x1 + 8, eave + 13], [sx - 12, ridge + 24], [x0 - 10, eave + 13]]);
  fillEdge(g, WOOD2, 0.6, 1.8);
  path(g, [[x0 - 18, eave + 8], [sx - 12, ridge + 5], [x1 + 16, eave + 8]]);
  fillEdge(g, c.tarp ? mix(TARP, INK, 0.08) : mix(mix(PINE, GRASS, 0.4), INK, 0.15), 0.5, 1.7);
  if (c.shingles) shingles(g, x0 - 14, x1 + 12, sx - 12, ridge + 8, eave + 6);
  else for (let i = 0; i < 9; i++) line(g, [[sx - 12 + (i - 4) * 5, ridge + 8 + Math.abs(i - 4) * 5], [x0 + 4 + i * 32, eave + 5]], 1.3, css(INK, 0.22));
  if (c.roofTorn) tear(g, sx + 40, eave - 26);
  cap(g, [[x0 - 22, eave + 8], [sx - 70, eave - 30], [sx - 12, ridge], [sx + 58, eave - 32], [x1 + 20, eave + 8]], L, 12);
  steps(g, c.progress, x0 - 6, x1 - 74, base - 6, r);
}

function timber(g: Pen, L: Look, r: () => number, sx: number, base: number): void {
  const c = L.camp, x0 = sx - 152, x1 = sx + 138, eave = base - 98, ridge = base - 172;
  logWall(g, x0, x1, base - 9, 7, 15.4, c.moss, r);
  if (c.stove) {
    g.beginPath();
    g.rect(x1 - 62, ridge - 16, 30, 72);
    fillEdge(g, STONE, 0.55, 1.6);
    for (let i = 0; i < 5; i++) line(g, [[x1 - 62, ridge - 4 + i * 13], [x1 - 32, ridge - 4 + i * 13]], 1.1, css(INK, 0.35));
  }
  path(g, [[x0 - 26, eave + 8], [sx - 8, ridge], [x1 + 26, eave + 8]]);
  fillEdge(g, mix(mix(GRASS, INK, 0.36), PINE, 0.2), 0.6, 2);
  if (c.shingles) shingles(g, x0 - 18, x1 + 18, sx - 8, ridge + 8, eave + 5);
  else for (let i = 0; i < 11; i++) line(g, [[sx - 8 + (i - 5) * 4, ridge + 6 + Math.abs(i - 5) * 4], [x0 - 6 + i * 30, eave + 5]], 1.4, css(INK, 0.24));
  if (c.roofTorn) tear(g, sx + 44, eave - 28);
  cap(g, [[x0 - 26, eave + 8], [sx - 84, eave - 38], [sx - 8, ridge], [sx + 72, eave - 36], [x1 + 26, eave + 8]], L, 20);
  // The door, with whatever light there is behind it.
  g.beginPath();
  g.roundRect(x1 - 82, base - 80, 50, 80, [7, 7, 0, 0]);
  fillEdge(g, c.fire > 0 ? mix(FIRE, INK, 0.28) : mix(WOOD, INK, 0.4), 0.8, 2);
  for (let i = 1; i < 4; i++) line(g, [[x1 - 82 + i * 12.5, base - 78], [x1 - 82 + i * 12.5, base - 1]], 1.2, css(INK, 0.3));
  dot(g, x1 - 40, base - 40, 2.6);
  g.fillStyle = css(INK, 0.8);
  g.fill();
}

function dugout(g: Pen, L: Look, r: () => number, sx: number, base: number): void {
  const c = L.camp, x0 = sx - 158, x1 = sx + 146, gc = groundColour(L), soil = mix(mix(GRASS, FIRE, 0.18), INK, 0.52);
  // The spoil he has thrown up on both sides.
  soft(g, [[x0 - 24, base + 4], [x0 - 2, base - 18], [x0 + 34, base - 6], [x0 + 40, base + 6]]);
  fillEdge(g, soil, 0.4, 1.4);
  if (c.dugout < 3) {
    dot(g, sx - 6, base - 1, 150, 21);
    fillEdge(g, mix(soil, INK, 0.45), 0.5, 1.6);
    if (c.dugout >= 2) {
      logWall(g, x0 + 20, x1 - 24, base - 4, 2 + Math.round(c.progress * 2), 15, c.moss, r);
      limb(g, [[x0 + 26, base + 2], [x0 + 26, base - 60]], 7, WOOD2, 0.5, 1.4);
      limb(g, [[x1 - 28, base + 2], [x1 - 28, base - 60]], 7, WOOD2, 0.5, 1.4);
    } else line(g, [[sx + 60, base - 4], [sx + 88, base - 62]], 5, css(CUT));
    // The tarp stays over the bag while he digs.
    path(g, [[x0 + 14, base - 30], [sx - 10, base - 74], [x1 - 14, base - 34], [x1 - 40, base - 28], [sx - 10, base - 58], [x0 + 40, base - 24]]);
    fillEdge(g, TARP, 0.6, 1.6);
    cap(g, [[x0 + 14, base - 30], [sx - 10, base - 74], [x1 - 14, base - 34]], L);
    return;
  }
  // Roofed: a low hill with a door in it, and the lake shore growing on top.
  g.beginPath();
  g.moveTo(x0 - 34, base + 4);
  g.quadraticCurveTo(x0 + 30, base - 78, sx - 14, base - 104);
  g.quadraticCurveTo(x1 - 14, base - 98, x1 + 34, base + 4);
  g.closePath();
  fillEdge(g, L.snow > 0.3 ? mix(SNOW, LAKE, 0.05) : mix(gc, INK, 0.12), 0.45, 1.8);
  if (L.snow <= 0.3) for (let i = 0; i < 26; i++) {
    const k = r(), x = x0 + 10 + k * (x1 - x0 - 20), y = base - 14 - Math.sin(k * Math.PI) * (40 + r() * 44);
    line(g, [[x, y], [x + 2, y - 9]], 1.6, css(mix(GRASS, L.season === 'autumn' ? FIRE : INK, 0.25)));
  }
  g.beginPath();
  g.roundRect(x1 - 104, base - 66, 70, 68, [5, 5, 0, 0]);
  fillEdge(g, WOOD2, 0.6, 1.8);
  g.beginPath();
  g.roundRect(x1 - 95, base - 57, 52, 59, [4, 4, 0, 0]);
  fillEdge(g, c.fire > 0 ? mix(FIRE, INK, 0.3) : mix(INK, WOOD, 0.3), 0.8, 1.6);
  log(g, x1 - 112, base - 69, 88, 7, WOOD2);
  if (c.stove) {
    g.beginPath();
    g.rect(sx - 48, base - 128, 24, 34);
    fillEdge(g, STONE, 0.5, 1.5);
  }
  if (c.roofTorn) tear(g, sx - 40, base - 72);
}

function shingles(g: Pen, x0: number, x1: number, mx: number, y0: number, y1: number): void {
  for (let k = 0; k < 5; k++) {
    const t = (k + 0.8) / 5, a = mx + (x0 - mx) * t, b = mx + (x1 - mx) * t, y = y0 + (y1 - y0) * t;
    for (let x = a; x < b - 6; x += 19) {
      g.beginPath();
      g.rect(x + (k % 2) * 6, y - 13, 18, 13);
      fillEdge(g, mix(mix(SNOW, GRASS, 0.4), WOOD, ((x | 0) % 3) * 0.16), 0.4, 1);
    }
  }
}
function tear(g: Pen, x: number, y: number): void {
  path(g, [[x - 18, y - 6], [x - 3, y - 13], [x + 4, y - 3], [x + 20, y - 1], [x + 7, y + 9], [x - 4, y + 5]]);
  fillEdge(g, INK, 0.8, 1.4);
  line(g, [[x + 20, y - 1], [x + 30, y + 9], [x + 24, y + 18]], 2.4, css(TARP));
}
function moss(g: Pen, k: number, along: readonly Pt[], r: () => number): void {
  if (k <= 0) return;
  for (let i = 0; i < 40 * k; i++) {
    const t = r() * (along.length - 1), j = t | 0, p = along[j]!, q = along[Math.min(along.length - 1, j + 1)]!, f = t - j;
    g.fillStyle = css(mix(mix(PINE, GRASS, 0.6), SNOW, r() * 0.15));
    dot(g, p[0] + (q[0] - p[0]) * f + r() * 12, p[1] + (q[1] - p[1]) * f + 6 + r() * 16, 6 + r() * 5, 3.2);
    g.fill();
  }
}

function pack(g: Pen, x: number, y: number, L: Look): void {
  shade(g, x + 4, y + 2, 28, 6);
  g.beginPath();
  g.roundRect(x - 21, y - 52, 42, 53, 10);
  fillEdge(g, mix(PINE, GRASS, 0.28), 0.65, 1.8);
  g.beginPath();
  g.roundRect(x - 18, y - 50, 36, 18, 7);
  fillEdge(g, mix(PINE, INK, 0.2), 0.55, 1.4);
  g.beginPath();
  g.roundRect(x - 13, y - 24, 26, 18, 4);
  fillEdge(g, mix(PINE, GRASS, 0.18), 0.5, 1.2);
  g.beginPath();
  g.roundRect(x - 23, y - 63, 46, 13, 6);
  fillEdge(g, mix(LAKE, SNOW, 0.25), 0.6, 1.5);
  cap(g, [[x - 21, y - 61], [x + 21, y - 61]], L, 5);
}

function woodpile(g: Pen, L: Look, r: () => number): void {
  const [x, y] = S.pile, c = L.camp;
  if (c.logs + c.firewood > 0) shade(g, x, y + 3, 74, 9);
  // Logs lie at the back, split wood is stacked in front, each stick one you own.
  const logs = Math.min(14, Math.ceil(c.logs / 1.4)), sticks = Math.min(33, c.firewood);
  let k = 0;
  for (let row = 0; row < 4 && k < logs; row++) for (let i = 0; i < 4 - row && k < logs; i++, k++) log(g, x - 66 + i * 4 + row * 9, y - 8 - row * 14 - i * 1.5, 104, 7.6, mix(WOOD, GRASS, ((i + row) % 3) * 0.12));
  if (logs > 0) cap(g, [[x - 58, y - 12 - Math.min(3, (logs / 4) | 0) * 14], [x + 32, y - 12 - Math.min(3, (logs / 4) | 0) * 14]], L, 7);
  k = 0;
  for (let row = 0; row < 5 && k < sticks; row++) for (let i = 0; i < 8 - (row % 2) && k < sticks; i++, k++) {
    const px = x - 40 + i * 13 + (row % 2) * 6, py = y + 14 - row * 10.5, a = (r() - 0.5) * 0.5;
    g.save();
    g.translate(px, py);
    g.rotate(a);
    path(g, [[-7, 5], [6.5, 5.5], [1, -6]]);
    fillEdge(g, k % 4 === 0 ? CUT : mix(CUT, WOOD, 0.25 + r() * 0.2), 0.6, 1.2);
    g.restore();
  }
}

function heaps(g: Pen, L: Look, r: () => number): void {
  const c = L.camp, [px, py] = S.pile;
  // Rocks, clay and moss in small heaps next to the pile.
  for (let i = 0; i < Math.min(9, Math.ceil(c.rocks / 1.5)); i++) {
    const x = px + 62 + (i % 4) * 14 - (i > 3 ? 6 : 0), y = py + 24 - Math.floor(i / 4) * 9;
    soft(g, [[x - 9, y], [x - 6, y - 8], [x + 4, y - 9], [x + 10, y - 2], [x + 6, y + 5], [x - 6, y + 5]]);
    fillEdge(g, mix(STONE, SNOW, r() * 0.2), 0.5, 1.2);
  }
  const heap = (x: number, y: number, n: number, col: Rgb): void => {
    if (n <= 0) return;
    const s = Math.min(1.5, 0.55 + n * 0.06);
    soft(g, [[x - 24 * s, y + 4], [x - 15 * s, y - 9 * s], [x + 2 * s, y - 16 * s], [x + 18 * s, y - 7 * s], [x + 25 * s, y + 4], [x, y + 7]]);
    fillEdge(g, col, 0.45, 1.3);
  };
  heap(px - 78, py + 26, c.mossPile, mix(PINE, GRASS, 0.6));
  heap(px - 24, py + 38, c.clay, CLAY);
  if (c.jug) {
    soft(g, [[px + 128, py + 16], [px + 118, py - 2], [px + 125, py - 14], [px + 124, py - 22], [px + 138, py - 22], [px + 137, py - 14], [px + 145, py - 2], [px + 136, py + 16]]);
    fillEdge(g, CLAY, 0.6, 1.5);
  }
}

function chopping(g: Pen, L: Look): void {
  const [x, y] = S.stump, c = L.camp;
  stump(g, x, y, 1.42, L.snow);
  if (c.axe) {
    limb(g, [[x - 2, y - 33], [x + 34, y - 74]], 5, mix(CUT, WOOD, 0.45), 0.55, 1.3);
    path(g, [[x - 12, y - 44], [x - 1, y - 33], [x + 5, y - 28], [x + 11, y - 39], [x + 2, y - 47]]);
    fillEdge(g, STEEL, 0.7, 1.5);
  }
  if (c.saw) {
    line(g, [[x + 34, y + 2], [x + 28, y - 48], [x + 41, y - 50], [x + 47, y]], 3.6, css(mix(CUT, WOOD, 0.4)));
    line(g, [[x + 34, y + 2], [x + 47, y]], 2.4, css(STEEL));
  }
  if (c.shovel) {
    limb(g, [[x - 36, y + 4], [x - 30, y - 70]], 4.6, mix(CUT, WOOD, 0.45), 0.5, 1.2);
    soft(g, [[x - 45, y - 14], [x - 28, y - 13], [x - 28, y + 5], [x - 36, y + 13], [x - 45, y + 5]]);
    fillEdge(g, STEEL, 0.6, 1.4);
  }
}

function seat(g: Pen, L: Look): void {
  const [x, y] = S.seat, c = L.camp;
  if (c.chair) {
    // A camp chair of poles and cord: the best thing he owns.
    shade(g, x - 6, y + 3, 34, 6);
    limb(g, [[x + 18, y + 2], [x - 34, y - 78]], 5, WOOD2, 0.55, 1.3);
    limb(g, [[x - 34, y + 2], [x + 14, y - 34]], 5, WOOD2, 0.55, 1.3);
    path(g, [[x - 32, y - 74], [x - 25, y - 76], [x - 6, y - 36], [x + 15, y - 34], [x + 13, y - 28], [x - 12, y - 30]]);
    fillEdge(g, mix(HARE, FUR, 0.35), 0.55, 1.5);
  } else {
    log(g, x - 40, y - 13, 60, 13, mix(WOOD2, GRASS, 0.12));
    cap(g, [[x - 34, y - 26], [x + 8, y - 26]], L, 5);
  }
  if (c.table) {
    const tx = x - 88, ty = y + 14;
    limb(g, [[tx - 26, ty + 2], [tx - 18, ty - 34]], 5, WOOD2, 0.5, 1.2);
    limb(g, [[tx + 26, ty + 2], [tx + 18, ty - 34]], 5, WOOD2, 0.5, 1.2);
    g.beginPath();
    g.roundRect(tx - 36, ty - 42, 72, 9, 3);
    fillEdge(g, mix(CUT, WOOD, 0.4), 0.6, 1.5);
    g.beginPath();
    g.roundRect(tx + 8, ty - 55, 13, 13, 2);
    fillEdge(g, STEEL, 0.55, 1.2);
    if (c.flute) limb(g, [[tx - 26, ty - 45], [tx - 1, ty - 47]], 4, CUT, 0.55, 1.1);
  } else if (c.flute) limb(g, [[x - 34, y - 28], [x - 9, y - 30]], 4.4, CUT, 0.55, 1.1);
}

function firepit(g: Pen, L: Look, r: () => number): void {
  const [x, y] = S.fire, c = L.camp;
  if (c.pit >= 2) {
    dot(g, x, y + 5, 66, 17);
    fillEdge(g, CLAY, 0.4, 1.4);
  }
  dot(g, x, y + 4, c.pit ? 54 : 44, c.pit ? 14 : 10);
  g.fillStyle = css(mix(INK, GRASS, 0.24), 0.92);
  g.fill();
  if (L.snow > 0.2) {
    g.strokeStyle = css(mix(groundColour(L), GRASS, 0.5), 0.8);
    g.lineWidth = 7;
    dot(g, x, y + 5, c.pit ? 72 : 58, c.pit ? 21 : 16);
    g.stroke();
  }
  const stone = (a: number): void => {
    const px = x + Math.cos(a) * 54, py = y + 5 + Math.sin(a) * 13, q = 11 + r() * 4;
    soft(g, [[px - q, py + 3], [px - q * 0.7, py - q * 0.7], [px + q * 0.4, py - q * 0.8], [px + q, py], [px + q * 0.6, py + q * 0.55], [px - q * 0.5, py + q * 0.6]]);
    fillEdge(g, mix(STONE, c.pit >= 2 ? CLAY : SNOW, 0.12 + r() * 0.16), 0.55, 1.4);
  };
  if (c.pit) for (let i = 0; i < 8; i++) stone(Math.PI + 0.2 + (i / 7) * (Math.PI - 0.4));
  // Wood laid, or what is left of it.
  if (c.fire > 0 || c.embers) {
    for (const a of [-0.42, 0.38, -0.08]) {
      g.save();
      g.translate(x, y - 3);
      g.rotate(a);
      log(g, -37, 0, 74, 5.6, mix(INK, WOOD, c.fire > 0 ? 0.6 : 0.25), c.fire > 0);
      g.restore();
    }
  } else for (let i = 0; i < 7; i++) {
    g.fillStyle = css(i % 2 ? INK : mix(SNOW, INK, 0.45), 0.8);
    dot(g, x - 26 + r() * 52, y + r() * 8, 5 + r() * 6, 2.6);
    g.fill();
  }
  if (c.pit) for (let i = 0; i < 9; i++) stone(0.1 + (i / 8) * (Math.PI - 0.2));
}

function pot(g: Pen, L: Look): void {
  const [x, y] = S.pot;
  shade(g, x + 2, y + 3, 24, 6);
  soft(g, [[x - 19, y + 3], [x - 17, y - 5], [x + 14, y - 6], [x + 20, y + 2], [x, y + 8]]);
  fillEdge(g, STONE, 0.5, 1.3);
  g.beginPath();
  g.moveTo(x - 17, y - 32);
  g.lineTo(x + 17, y - 32);
  g.quadraticCurveTo(x + 17, y - 3, x, y - 3);
  g.quadraticCurveTo(x - 17, y - 3, x - 17, y - 32);
  fillEdge(g, mix(INK, STEEL, 0.34), 0.75, 1.7);
  g.beginPath();
  g.roundRect(x - 20, y - 36, 40, 5.5, 2.5);
  fillEdge(g, mix(INK, STEEL, 0.6), 0.6, 1.3);
  g.strokeStyle = css(mix(INK, STEEL, 0.25));
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, y - 36, 15, Math.PI * 1.02, -0.05);
  g.stroke();
  cap(g, [[x - 16, y - 36], [x + 16, y - 36]], { ...L, snow: L.camp.fire > 0 ? 0 : L.snow * 0.6 }, 5);
}

function reflector(g: Pen, L: Look): void {
  const [x, y] = S.refl;
  shade(g, x + 12, y + 4, 44, 7);
  limb(g, [[x - 12, y + 4], [x - 10, y - 96]], 5.5, WOOD2, 0.5, 1.3);
  limb(g, [[x + 36, y - 2], [x + 38, y - 104]], 5.5, WOOD2, 0.5, 1.3);
  for (let i = 0; i < 6; i++) {
    path(g, [[x - 9, y - i * 15], [x + 37, y - 7 - i * 15], [x + 37, y - 21 - i * 15], [x - 9, y - 14 - i * 15]]);
    fillEdge(g, mix(WOOD2, GRASS, (i % 3) * 0.1), 0.55, 1.3);
    dot(g, x - 9, y - 7 - i * 15, 4.4, 7);
    fillEdge(g, CUT, 0.5, 1.1);
  }
  cap(g, [[x - 11, y - 90], [x + 37, y - 97]], L, 7);
}

function cache(g: Pen, L: Look): void {
  const [x, y] = S.cache, c = L.camp;
  if (c.cache <= 0) return;
  const up = c.cache >= 3 ? 108 : 0;
  shade(g, x + 3, y + 3, 56, 8);
  if (up) {
    for (const [a, b] of [[-36, -30], [36, 30]] as const) limb(g, [[x + a, y + 3], [x + b, y - up + 4]], 7.5, WOOD2, 0.55, 1.5);
    limb(g, [[x + 48, y + 2], [x + 40, y - up + 6]], 4, WOOD, 0.5, 1.1);
    for (let i = 0; i < 6; i++) line(g, [[x + 38, y - 8 - i * 17], [x + 53, y - 9 - i * 17]], 3, css(WOOD));
  }
  const b = y - up;
  for (let i = 0; i < 4; i++) log(g, x - 48 + (i % 2) * 3, b - 8 - i * 13.4, 96 - (i % 2) * 5, 7, mix(WOOD2, GRASS, (i % 3) * 0.1));
  if (c.cache >= 2) for (let i = 0; i < 4; i++) line(g, [[x - 44, b - 14.5 - i * 13.4], [x + 42, b - 14.5 - i * 13.4]], 3, css(CLAY));
  if (c.torn) {
    path(g, [[x - 12, b - 2], [x - 20, b - 24], [x - 4, b - 44], [x + 16, b - 38], [x + 24, b - 16], [x + 12, b]]);
    fillEdge(g, INK, 0.9, 1.6);
    log(g, x + 30, y + 10, 46, 6, WOOD2);
    log(g, x - 78, y + 16, 40, 6, WOOD2);
  } else {
    soft(g, [[x - 54, b - 50], [x - 40, b - 63], [x, b - 69], [x + 42, b - 63], [x + 54, b - 50], [x, b - 46]]);
    fillEdge(g, c.cache >= 2 ? STONE : mix(WOOD, PINE, 0.3), 0.55, 1.6);
    if (c.cache >= 2) for (let i = 0; i < 4; i++) {
      soft(g, [[x - 42 + i * 24, b - 60], [x - 34 + i * 24, b - 73], [x - 20 + i * 24, b - 70], [x - 18 + i * 24, b - 58], [x - 30 + i * 24, b - 54]]);
      fillEdge(g, mix(STONE, SNOW, (i % 2) * 0.15), 0.5, 1.3);
    }
  }
  cap(g, [[x - 48, b - 60], [x, b - 72], [x + 48, b - 60]], L, 12);
}

/** One strip or fish per piece he has: fish smoke pale, meat dark. */
function rack(g: Pen, L: Look, r: () => number): void {
  const [x, y] = S.rack, c = L.camp;
  if (c.loose > 0) {
    // Nothing to keep it in: it lies there for anyone.
    for (let i = 0; i < Math.min(7, c.loose); i++) {
      dot(g, x - 60 + i * 15, y + 40 + (i % 2) * 6, 10, 5, r());
      fillEdge(g, MEAT, 0.55, 1.2);
    }
  }
  if (c.hides > 0) hide(g, x + 118, y - 4);
  if (c.rack <= 0) {
    // Before there is a rack, a line between two sticks.
    if (c.raw > 0) {
      limb(g, [[x - 50, y + 26], [x - 46, y - 52]], 4.6, WOOD, 0.5, 1.2);
      limb(g, [[x + 50, y + 26], [x + 46, y - 52]], 4.6, WOOD, 0.5, 1.2);
      line(g, [[x - 46, y - 50], [x, y - 44], [x + 46, y - 50]], 1.6, css(CUT));
      hang(g, x - 36, y - 46, 72, Math.min(6, c.raw), MEAT);
    }
    return;
  }
  shade(g, x + 4, y + 32, 86, 9);
  limb(g, [[x - 74, y + 30], [x - 56, y - 74]], 6.4, WOOD2, 0.55, 1.4);
  limb(g, [[x + 74, y + 30], [x + 56, y - 74]], 6.4, WOOD2, 0.55, 1.4);
  if (c.smoking) for (let i = 0; i < 5; i++) {
    g.fillStyle = css(i % 2 ? FIRE : INK, 0.75);
    dot(g, x - 20 + i * 10, y + 30, 7, 3);
    g.fill();
  }
  for (const h of [-70, -34]) limb(g, [[x - 66 + (h > -50 ? -6 : 0), y + h], [x + 66 + (h > -50 ? 6 : 0), y + h]], 4.4, WOOD, 0.5, 1.1);
  const cured: Rgb = mix(MEAT, INK, 0.35);
  hang(g, x - 54, y - 68, 108, Math.min(9, c.smoked), cured);
  hang(g, x - 58, y - 32, 116, Math.min(9, c.raw + (c.smoking ? 4 : 0)), c.smoking ? mix(MEAT, INK, 0.18) : MEAT);
  if (c.rack >= 2) {
    path(g, [[x - 92, y - 78], [x, y - 116], [x + 92, y - 78], [x + 84, y - 72], [x, y - 104], [x - 84, y - 72]]);
    fillEdge(g, mix(WOOD2, INK, 0.12), 0.6, 1.7);
    cap(g, [[x - 90, y - 79], [x, y - 116], [x + 90, y - 79]], L, 9);
  } else cap(g, [[x - 60, y - 74], [x + 60, y - 74]], L, 4);
}
function hang(g: Pen, x: number, y: number, w: number, n: number, col: Rgb): void {
  for (let i = 0; i < n; i++) {
    const px = x + ((i + 0.5) / Math.max(5, n)) * w;
    line(g, [[px, y - 3], [px, y + 4]], 1.2, css(CUT));
    soft(g, [[px - 4, y + 3], [px + 4, y + 3], [px + 5.4, y + 15], [px + 2, y + 27], [px - 3, y + 26], [px - 5.4, y + 14]]);
    fillEdge(g, i % 3 === 2 ? mix(col, SNOW, 0.14) : col, 0.55, 1.1);
  }
}
function hide(g: Pen, x: number, y: number): void {
  limb(g, [[x - 26, y + 30], [x - 22, y - 62]], 4.4, WOOD, 0.5, 1.1);
  limb(g, [[x + 26, y + 30], [x + 22, y - 62]], 4.4, WOOD, 0.5, 1.1);
  limb(g, [[x - 28, y - 58], [x + 28, y - 58]], 4.4, WOOD, 0.5, 1.1);
  soft(g, [[x - 17, y - 54], [x + 17, y - 54], [x + 13, y - 30], [x + 20, y - 4], [x + 8, y + 6], [x, y - 2], [x - 9, y + 7], [x - 20, y - 3], [x - 13, y - 30]]);
  fillEdge(g, mix(HARE, FIRE, 0.16), 0.55, 1.6);
}

function tallyPost(g: Pen, L: Look): void {
  const n = L.camp.tally;
  if (n <= 0) return;
  const [x, y] = S.post;
  shade(g, x + 3, y + 3, 20, 5);
  path(g, [[x - 10, y + 3], [x - 9, y - 88], [x + 1, y - 95], [x + 10, y - 86], [x + 11, y + 3]]);
  fillEdge(g, mix(CUT, WOOD, 0.42), 0.6, 1.7);
  // Real marks: fours with a line through them.
  for (let i = 0; i < Math.min(n, 40); i++) {
    const five = Math.floor(i / 5), k = i % 5, ox = x - 7 + (five % 2) * 8, oy = y - 78 + Math.floor(five / 2) * 13;
    if (k < 4) line(g, [[ox + k * 1.8, oy], [ox + k * 1.8, oy + 8]], 1.1, css(INK, 0.9));
    else line(g, [[ox - 1, oy + 7], [ox + 6.6, oy + 1]], 1.1, css(INK, 0.9));
  }
  cap(g, [[x - 9, y - 90], [x + 1, y - 96], [x + 10, y - 88]], L, 6);
}

function crate(g: Pen, L: Look): void {
  const [x, y] = S.crate;
  shade(g, x + 4, y + 3, 50, 8);
  g.beginPath();
  g.roundRect(x - 42, y - 48, 84, 50, 4);
  fillEdge(g, CASE, 0.75, 2);
  g.fillStyle = css(mix(CASE, INK, 0.2));
  g.fillRect(x - 41, y - 47, 82, 9);
  g.fillStyle = css(INK, 0.14);
  g.fillRect(x + 20, y - 38, 21, 39);
  for (const q of [-30, 24]) {
    g.beginPath();
    g.rect(x + q, y - 42, 8, 10);
    fillEdge(g, STEEL, 0.6, 1.1);
  }
  // The camera sits on top and looks at him.
  g.beginPath();
  g.roundRect(x - 20, y - 70, 34, 21, 4);
  fillEdge(g, mix(INK, LAKE, 0.15), 0.8, 1.6);
  dot(g, x - 23, y - 60, 7, 8);
  fillEdge(g, mix(INK, STEEL, 0.25), 0.9, 1.5);
  dot(g, x - 25, y - 60, 3.4, 4.4);
  g.fillStyle = css(mix(LAKE, SNOW, 0.5));
  g.fill();
  dot(g, x + 9, y - 65, 1.8);
  g.fillStyle = css(FIRE);
  g.fill();
  cap(g, [[x - 40, y - 49], [x - 22, y - 49]], L, 6);
  cap(g, [[x + 16, y - 49], [x + 40, y - 49]], L, 6);
}

/** The flames, alive. Bigger with more wood on. */
export function drawFire(g: Pen, L: Look, t: number): void {
  const c = L.camp;
  if (c.fire <= 0 && !c.embers) return;
  const [x, y] = S.fire;
  if (c.fire <= 0) {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = css(FIRE, 0.4 + 0.35 * Math.sin(t * 1.4 + i * 2));
      dot(g, x - 24 + i * 7, y - 1 + (i % 3) * 2, 3.4, 2);
      g.fill();
    }
    return;
  }
  const s = clamp(0.62 + c.fire * 0.075, 0.62, 1.32);
  const flame = (dx: number, h: number, w: number, col: string, ph: number): void => {
    const q = Math.sin(t * 7.3 + ph) * 0.5 + Math.sin(t * 11.9 + ph * 2.3) * 0.5, lean = (L.wind * 13 + q * 7) * s, hh = h * s * (1 + 0.13 * Math.sin(t * 9.1 + ph * 1.7));
    g.beginPath();
    g.moveTo(x + dx - w * s, y - 3);
    g.quadraticCurveTo(x + dx - w * s * 1.25, y - hh * 0.42, x + dx + lean * 0.45, y - hh * 0.72);
    g.quadraticCurveTo(x + dx + lean * 0.9, y - hh * 0.9, x + dx + lean * 1.25, y - hh);
    g.quadraticCurveTo(x + dx + lean * 0.7 + w * s * 0.9, y - hh * 0.6, x + dx + w * s * 1.1, y - hh * 0.3);
    g.quadraticCurveTo(x + dx + w * s * 1.15, y - 8, x + dx + w * s * 0.8, y - 3);
    g.closePath();
    g.fillStyle = col;
    g.fill();
  };
  flame(-16, 44, 13, css(mix(FIRE, INK, 0.16)), 1);
  flame(17, 48, 13, css(mix(FIRE, INK, 0.12)), 4);
  flame(0, 74, 19, css(FIRE), 0);
  flame(-6, 50, 12, css(mix(FIRE, SNOW, 0.34)), 2);
  flame(6, 34, 9, css(mix(mix(FIRE, SNOW, 0.7), CASE, 0.4)), 3);
  g.fillStyle = css(mix(FIRE, SNOW, 0.5), 0.95);
  for (let i = 0; i < 7; i++) {
    const k = (t * 0.55 + i * 0.37) % 1;
    dot(g, x + Math.sin(i * 7.7 + t * 1.7) * 16 + L.wind * k * 60, y - 30 - k * 120 * s, 1.7 * (1 - k));
    g.fill();
  }
}
export const HIDE_COLOUR = HARE;
