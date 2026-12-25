// What a hunt leaves on the ground: prints to follow, darker when they are fresh, and blood when there is any.
import { FIRE, GRASS, INK, SNOW, css, dot, mix, rng, soft, type Pen, type Pt } from './ink.ts';
import type { Look, Site } from './look.ts';

/** The way it went, and where it stands when you find it. The kill lies where he can kneel by it. */
export const TRAIL: Record<Site, { way: readonly [Pt, Pt, Pt]; stand: Pt; small: Pt; kill: Pt }> = {
  woods: { way: [[700, 812], [980, 836], [1540, 772]], stand: [1196, 752], small: [1120, 762], kill: [1084, 806] },
  shore: { way: [[620, 806], [380, 846], [60, 790]], stand: [300, 756], small: [1140, 742], kill: [690, 836] },
  camp: { way: [[960, 838], [1240, 850], [1580, 786]], stand: [1330, 744], small: [1290, 768], kill: [1120, 838] },
};
const at = (w: readonly [Pt, Pt, Pt], k: number): Pt => {
  const a = (1 - k) * (1 - k), b = 2 * k * (1 - k), c = k * k;
  return [w[0][0] * a + w[1][0] * b + w[2][0] * c, w[0][1] * a + w[1][1] * b + w[2][1] * c];
};
export function drawSign(g: Pen, L: Look): void {
  const h = L.hunt;
  if (!h || (h.state === 'spotted' && h.beast !== 'deer' && h.beast !== 'moose')) return;
  const w = TRAIL[L.site].way, r = rng(L.seed + L.day * 7), fresh = h.state !== 'tracks', run = h.state === 'trailing', n = run ? 18 : 26;
  const ink = L.snow > 0.2 ? mix(INK, SNOW, 0.35) : INK, deep = fresh ? 0.62 : 0.34, big = h.beast === 'moose' ? 1.3 : 1;
  if (h.state === 'hot') {
    // Where it lay: the grass is still flat.
    const [x, y] = at(w, 0.16);
    dot(g, x, y - 4, 62, 13);
    g.fillStyle = css(mix(GRASS, L.snow > 0.2 ? SNOW : INK, 0.3), 0.6);
    g.fill();
    g.strokeStyle = css(INK, 0.22);
    g.lineWidth = 1.3;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 48, y - 4 + Math.sin(a) * 9);
      g.lineTo(x + Math.cos(a + 0.2) * 74, y - 4 + Math.sin(a + 0.2) * 15);
      g.stroke();
    }
  }
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), [x, y] = at(w, k), [x2, y2] = at(w, Math.min(1, k + 0.02)), a = Math.atan2(y2 - y, x2 - x), side = (i % 2 ? 1 : -1) * 6.5, s = (4.8 + (y - 740) * 0.018) * big;
    g.save();
    g.translate(x + r() * 5, y + side + r() * 3);
    g.rotate(a);
    g.scale(1, 0.62);
    // Two toes, side by side, points forward.
    for (const q of [-1, 1]) {
      soft(g, [[-s * 1.1, q * s * 0.62], [0, q * s * 0.95], [s * 1.35, q * s * 0.28], [-s * 0.2, q * s * 0.14]]);
      g.fillStyle = css(ink, deep);
      g.fill();
    }
    g.restore();
  }
  if (!run) return;
  const blood = mix(mix(FIRE, INK, 0.3), [150, 40, 30], 0.75);
  for (let i = 0; i < (h.wounded ? 15 : 26); i++) {
    const k = Math.pow(r(), h.wounded ? 0.8 : 1), [x, y] = at(w, k), s = 1.8 + r() * (h.wounded ? 2.6 : 4.6);
    dot(g, x + (r() - 0.5) * 24, y + (r() - 0.5) * 13, s * 1.5, s * 0.72, r() * 0.8);
    g.fillStyle = css(blood, 0.86);
    g.fill();
  }
}
