// What a card is about, when it is not an animal: a light on the far shore, something crossing the sky, the drone.
import { cast, framed, him, over } from './scene.ts';
import { onCardAt } from './life.ts';
import { G } from './state.ts';
import { FIRE, INK, SNOW, clamp, css, dot, fillEdge, line, mix, path, type Pen } from './world/ink.ts';
import { HZ } from './world/land.ts';

const about = (): string => (G.VW?.scene && !G.V?.over ? String(G.VW.scene.art ?? G.VW.scene.id) : '');
const since = { id: '', t: 0 };
const age = (id: string, t: number): number => {
  if (since.id !== id) Object.assign(since, { id, t });
  return t - since.t;
};

function glow(g: Pen, x: number, y: number, r: number, c: readonly [number, number, number], k: number): void {
  const q = g.createRadialGradient(x, y, 0, x, y, r * 9);
  q.addColorStop(0, css(c, 0.5 * k));
  q.addColorStop(1, css(c, 0));
  g.fillStyle = q;
  g.fillRect(x - r * 9, y - r * 9, r * 18, r * 18);
  dot(g, x, y, r, r);
  g.fillStyle = css(mix(c, SNOW, 0.45), k);
  g.fill();
}
/** Where the far shore is, as he sees it. */
const FAR = (): readonly [number, number] => [clamp(him.x + 250, 700, 1180), HZ + 20];

const WIDE: Record<string, readonly [w: number, top: number]> = { otherFire: [820, 392], farLight: [820, 392], flare: [900, 236], plane: [860, 40], aurora: [1080, 130], stars: [1080, 130] };
framed.now = () => {
  const w = WIDE[about()];
  if (w) return { x: (him.x + FAR()[0]) / 2, w: w[0], top: w[1] };
  const q = about() === 'drone' ? { x: him.x + 150, y: him.y - 190, w: 50, h: 40 } : onCardAt();
  return q ? { l: q.x - q.w, r: q.x + q.w, t: q.y - q.h - 10, b: q.y + 16 } : null;
};
over.push((g, t) => {
  const id = about();
  if (!['flare', 'plane', 'otherFire', 'farLight'].includes(id)) return;
  const a = age(id, t), [x, y] = FAR();
  if (id === 'otherFire') glow(g, x, y, 2.6, FIRE, 0.85 + Math.sin(t * 7) * 0.08 + Math.sin(t * 11.3) * 0.07);
  else if (id === 'farLight') {
    // It moves a little, stops, moves again.
    const k = Math.floor(a / 4) + Math.min(1, ((a % 4) / 4) * 3);
    glow(g, x - 60 + ((k * 23) % 120), y - 3, 2.2, SNOW, 0.9);
  } else if (id === 'plane') {
    const px = x - 420 + ((a * 26) % 900), py = 150 - (px - x) * 0.05, on = a % 1.4 < 0.2;
    glow(g, px, py, 1.7, SNOW, on ? 1 : 0.4);
    if (a % 1.4 > 0.7 && a % 1.4 < 0.9) glow(g, px - 7, py + 1, 2, [220, 70, 50], 1);
  } else {
    // Up fast, down slowly, and round again while the card is open.
    const k = a % 14, up = clamp(k / 1.6, 0, 1), fy = y - 190 * (1 - (1 - up) ** 2) + Math.max(0, k - 1.6) * 9, lit = clamp((13 - k) / 3, 0, 1);
    if (k < 1.8) line(g, [[x, y], [x + (fy - y) * 0.03, fy]], 1.6, css(FIRE, 0.4));
    glow(g, x + (fy - y) * 0.03 + Math.sin(t * 1.3) * 3, fy, 3.4, [224, 62, 44], lit);
  }
});

function drone(g: Pen, t: number): void {
  const c = mix(INK, SNOW, 0.24), tilt = Math.sin(t * 1.1) * 0.08;
  g.rotate(tilt);
  for (const s of [-1, 1]) {
    line(g, [[s * 8, -4], [s * 30, -10]], 4, css(c));
    line(g, [[s * 30, -10], [s * 30, -17]], 3, css(INK));
    // The blades, as a blur.
    dot(g, s * 30, -18, 19 + Math.sin(t * 40 + s) * 3, 1.6);
    g.fillStyle = css(INK, 0.35);
    g.fill();
    line(g, [[s * 7, 5], [s * 13, 13]], 2, css(INK));
  }
  path(g, [[-15, -8], [13, -10], [18, -2], [12, 6], [-13, 6], [-18, -1]]);
  fillEdge(g, c, 0.6, 1.5);
  dot(g, -12, 5, 6, 5.4);
  fillEdge(g, INK, 0.5, 1);
  dot(g, -13.4, 4, 1.8, 1.8);
  g.fillStyle = css(SNOW, 0.8);
  g.fill();
  if (t % 1.2 < 0.6) {
    dot(g, 11, -4, 1.9, 1.9);
    g.fillStyle = css([224, 62, 44]);
    g.fill();
  }
}
cast.push((_L, t) => {
  if (about() !== 'drone') return [];
  const x = him.x + 150, y = him.y - 196 + Math.sin(t * 1.7) * 6;
  return [{ x, y, r: 70, h: 60, draw: (g: Pen) => drone(g, t) }];
});
