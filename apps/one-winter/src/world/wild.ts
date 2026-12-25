// What stands on the shore and in the woods: the rocks, the lines, the net, the deadfall, the old snag, the snares.
import { CUT, FIRE, GRASS, HARE, INK, LAKE, PINE, SNOW, STONE, WOOD, clamp, css, dot, fillEdge, limb, line, mix, path, rng, shade, soft, type Pen, type Pt } from './ink.ts';
import { SPOT } from './land.ts';
import type { Look } from './look.ts';
import { bush } from './trees.ts';

const rime = (g: Pen, x0: number, x1: number, y: number, L: Look, t = 6): void => {
  if (L.snow > 0.05) {
    soft(g, [[x0, y + 1], [x0 + (x1 - x0) * 0.2, y - t * L.snow - 1], [x0 + (x1 - x0) * 0.7, y - t * L.snow - 2], [x1, y], [(x0 + x1) / 2, y + 3]]);
    g.fillStyle = css(SNOW, 0.96);
    g.fill();
  } else if (L.frost > 0) line(g, [[x0 + 4, y], [x1 - 4, y]], 2.4, css(SNOW, 0.7 * L.frost));
};

function boulder(g: Pen, x: number, y: number, w: number, h: number, L: Look, r: () => number): void {
  soft(g, [[x - w, y + h * 0.35], [x - w * 0.82, y - h * 0.45], [x - w * 0.25, y - h], [x + w * 0.45, y - h * 0.86], [x + w * 0.95, y - h * 0.15], [x + w * 0.82, y + h * 0.45], [x, y + h * 0.6]]);
  fillEdge(g, mix(STONE, LAKE, r() * 0.18), 0.6, 1.9);
  g.fillStyle = css(SNOW, 0.2);
  soft(g, [[x - w * 0.68, y - h * 0.3], [x - w * 0.2, y - h * 0.84], [x + w * 0.3, y - h * 0.7], [x - w * 0.1, y - h * 0.35]]);
  g.fill();
  line(g, [[x + w * 0.2, y - h * 0.5], [x + w * 0.38, y - h * 0.08], [x + w * 0.24, y + h * 0.3]], 1.4, css(INK, 0.28));
  if (L.snow > 0.05) {
    soft(g, [[x - w * 0.8, y - h * 0.38], [x - w * 0.25, y - h * 1.06], [x + w * 0.45, y - h * 0.94], [x + w * 0.86, y - h * 0.3], [x + w * 0.4, y - h * (0.72 - L.snow * 0.2)], [x - w * 0.2, y - h * (0.7 - L.snow * 0.25)]]);
    g.fillStyle = css(SNOW, 0.96);
    g.fill();
  }
}

export function drawShoreProps(g: Pen, L: Look): void {
  const s = SPOT.shore, r = rng(L.seed + 23), iced = L.ice > 0;
  bush(g, s.bush[0], s.bush[1], 1.12, { leaves: L.season === 'autumn' ? 1 : L.season === 'late' ? 0.35 : 0, snow: L.snow, berries: L.berries }, r);
  // Driftwood, silver from years in the water.
  const [dx, dy] = s.drift, silver = mix(mix(SNOW, GRASS, 0.52), INK, 0.12);
  shade(g, dx, dy + 8, 104, 9, 0.2);
  limb(g, [[dx - 92, dy + 3], [dx - 20, dy - 4], [dx + 88, dy + 1]], 17, silver, 0.55, 1.7);
  limb(g, [[dx + 34, dy - 6], [dx + 62, dy - 40], [dx + 58, dy - 58]], 8, silver, 0.55, 1.5);
  limb(g, [[dx - 40, dy - 6], [dx - 62, dy - 30]], 7, silver, 0.55, 1.5);
  line(g, [[dx - 80, dy + 1], [dx - 10, dy - 6], [dx + 70, dy - 2]], 1.4, css(INK, 0.3));
  rime(g, dx - 84, dx + 80, dy - 9, L, 8);

  const [rx, ry] = s.rock;
  shade(g, rx, ry + 16, 124, 13, 0.22);
  boulder(g, rx - 78, ry + 4, 48, 34, L, r);
  boulder(g, rx + 74, ry + 8, 44, 28, L, r);
  boulder(g, rx, ry + 4, 72, 48, L, r);
  if (!iced) {
    g.strokeStyle = css(SNOW, 0.5);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(rx + 20, ry + 32);
    g.quadraticCurveTo(rx + 90, ry + 36, rx + 126, ry + 16);
    g.stroke();
  }
  // The lines he has out: a stick each, a cord into the water, a scrap of orange so he can find it.
  for (let i = 0; i < Math.min(3, L.lines); i++) {
    const [x, y] = s.lines[i]!;
    shade(g, x + 3, y + 3, 10, 3);
    limb(g, [[x, y + 4], [x + 22, y - 62]], 4.6, WOOD, 0.55, 1.2);
    path(g, [[x + 22, y - 62], [x + 42, y - 58], [x + 24, y - 49]]);
    fillEdge(g, FIRE, 0.5, 1.1);
    const hx = x + 150, hy = y - 40 - i * 2;
    g.strokeStyle = css(SNOW, 0.7);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x + 22, y - 62);
    g.quadraticCurveTo(x + 86, y - 40, hx, hy);
    g.stroke();
    if (iced) hole(g, hx, hy, 17);
    else {
      g.strokeStyle = css(SNOW, 0.35);
      dot(g, hx, hy, 9, 2.6);
      g.stroke();
    }
  }
  if (iced) for (let i = 0; i < Math.min(2, L.holes); i++) hole(g, s.hole[0] + i * 96, s.hole[1] - i * 14, 24);
  if (L.net) {
    const [x, y] = s.net;
    limb(g, [[x, y + 4], [x + 6, y - 52]], 5, WOOD, 0.5, 1.2);
    limb(g, [[x + 262, y - 88], [x + 266, y - 128]], 4.4, WOOD, 0.5, 1.1);
    g.strokeStyle = css(SNOW, 0.45);
    g.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      const k = i / 17, px = x + 6 + k * 258, py = y - 40 - k * 78 + Math.sin(k * Math.PI) * 26;
      if (i % 2 === 0) {
        dot(g, px, py, 5, 3.4);
        fillEdge(g, CUT, 0.5, 1);
      }
      g.strokeStyle = css(SNOW, 0.4);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + 15, py + 16);
      g.moveTo(px + 15, py);
      g.lineTo(px, py + 16);
      g.stroke();
    }
  }
  if (L.iceCache) {
    const x = s.hole[0] + 60, y = s.hole[1] + 46;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.roundRect(x - 40 + (i % 2) * 40 + (i === 2 ? -18 : 0), y - (i === 2 ? 46 : 22), 40, 24, 3);
      fillEdge(g, mix(SNOW, LAKE, 0.24 + i * 0.05), 0.4, 1.4);
    }
  }
}
function hole(g: Pen, x: number, y: number, r: number): void {
  dot(g, x, y, r * 1.35, r * 0.5);
  g.fillStyle = css(SNOW, 0.95);
  g.fill();
  dot(g, x, y, r, r * 0.34);
  fillEdge(g, mix(LAKE, INK, 0.55), 0.5, 1.3);
}

export function drawWoodsProps(g: Pen, L: Look): void {
  const s = SPOT.woods, r = rng(L.seed + 41), bark = mix(WOOD, GRASS, 0.16);
  // The game trail: a thin line of trodden ground, with prints in it.
  g.strokeStyle = css(mix(INK, GRASS, 0.3), 0.18);
  g.lineWidth = 15;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(870, 772);
  g.quadraticCurveTo(1050, 740, 1230, 776);
  g.quadraticCurveTo(1350, 800, 1480, 776);
  g.stroke();
  g.fillStyle = css(INK, L.snow > 0.2 ? 0.34 : 0.24);
  for (let i = 0; i < 24; i++) {
    const k = i / 23, x = 880 + k * 560, y = 768 - Math.sin(k * 2.6) * 18 + (i % 2) * 8;
    dot(g, x, y, 3.4, 2.1, 0.3);
    g.fill();
  }
  // Deadfall: an old spruce that came down years ago.
  const [dx, dy] = s.deadfall;
  shade(g, dx, dy + 18, 186, 12, 0.22);
  limb(g, [[dx - 172, dy + 2], [dx - 30, dy - 4], [dx + 158, dy - 10]], 31, bark, 0.55, 1.9);
  dot(g, dx + 164, dy - 10, 9.5, 16);
  fillEdge(g, CUT, 0.55, 1.5);
  line(g, [[dx - 160, dy + 6], [dx - 20, dy], [dx + 140, dy - 5]], 1.6, css(INK, 0.28));
  line(g, [[dx - 150, dy - 4], [dx - 40, dy - 10], [dx + 60, dy - 12]], 1.4, css(INK, 0.22));
  for (let i = 0; i < 7; i++) {
    const x = dx - 142 + i * 42, up = 24 + r() * 26;
    limb(g, [[x, dy - 13], [x + (i % 2 ? 17 : -13), dy - 16 - up]], 5, bark, 0.5, 1.2);
  }
  g.fillStyle = css(mix(PINE, GRASS, 0.55), 0.9);
  if (L.snow < 0.4) for (let i = 0; i < 14; i++) {
    dot(g, dx - 150 + r() * 280, dy - 13 + r() * 5, 9 + r() * 9, 3.4);
    g.fill();
  }
  rime(g, dx - 166, dx + 146, dy - 17, L, 11);
  // The old snag, and the pitch that runs from it.
  const [nx, ny] = s.snag;
  shade(g, nx + 5, ny + 4, 36, 8);
  path(g, [[nx - 21, ny + 4], [nx - 15, ny - 116], [nx - 13, ny - 190], [nx - 4, ny - 176], [nx + 3, ny - 208], [nx + 10, ny - 184], [nx + 14, ny - 110], [nx + 21, ny + 4]]);
  fillEdge(g, mix(WOOD, INK, 0.22), 0.65, 1.9);
  limb(g, [[nx - 12, ny - 118], [nx - 42, ny - 146], [nx - 46, ny - 168]], 6, mix(WOOD, INK, 0.22), 0.55, 1.4);
  limb(g, [[nx + 13, ny - 84], [nx + 42, ny - 102]], 6, mix(WOOD, INK, 0.22), 0.55, 1.4);
  for (let i = 0; i < 6; i++) line(g, [[nx - 9 + i * 4, ny - 12 - r() * 20], [nx - 8 + i * 3.4, ny - 80 - r() * 70]], 1.2, css(INK, 0.3));
  dot(g, nx + 2, ny - 134, 6, 9);
  fillEdge(g, INK, 0.9, 1.2);
  for (let i = 0; i < 4; i++) {
    dot(g, nx - 6 + (i % 2) * 9, ny - 44 - i * 17, 2.8, 6);
    fillEdge(g, mix(FIRE, SNOW, 0.15), 0.4, 0.9);
  }
  if (L.snow > 0.05) {
    path(g, [[nx - 13, ny - 190], [nx - 4, ny - 176], [nx + 3, ny - 208], [nx + 6, ny - 196], [nx - 3, ny - 166], [nx - 13, ny - 178]]);
    g.fillStyle = css(SNOW, 0.95);
    g.fill();
  }
  // Brush by the snag, with the berries that are left.
  bush(g, nx - 78, ny + 8, 0.7, { leaves: L.season === 'autumn' ? 0.9 : L.season === 'late' ? 0.3 : 0, snow: L.snow, berries: Math.round(L.berries * 0.7) }, r);
  // Snares: a bent sapling, a peg and a loop on the run.
  for (let i = 0; i < Math.min(3, L.snares); i++) {
    const [x, y] = s.snares[i]!;
    g.strokeStyle = css(mix(WOOD, INK, 0.25));
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 30, y + 4);
    g.quadraticCurveTo(x - 32, y - 62, x + 2, y - 54);
    g.stroke();
    limb(g, [[x - 11, y + 4], [x - 9, y - 24]], 4, WOOD, 0.5, 1);
    limb(g, [[x + 13, y + 4], [x + 11, y - 24]], 4, WOOD, 0.5, 1);
    limb(g, [[x - 13, y - 24], [x + 15, y - 24]], 3.6, WOOD, 0.5, 1);
    line(g, [[x + 2, y - 54], [x + 2, y - 22]], 1.4, css(CUT));
    g.strokeStyle = css(mix(CUT, SNOW, 0.35));
    g.lineWidth = 1.8;
    dot(g, x + 1, y - 13, 8, 9);
    g.stroke();
  }
}

export function clampLook(v: number): number {
  return clamp(v, 0, 1);
}
export type { Pt };
export const HARE_TONE = HARE;
