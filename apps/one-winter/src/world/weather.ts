// Things in the air. All of it is a function of time, so nothing piles up however long the game stays open.
import { FIRE, INK, LAKE, SNOW, clamp, css, dot, mix, rng, type Pen } from './ink.ts';
import { night, type Look } from './look.ts';
import { H, HZ, SPOT, W } from './land.ts';
import { LEAF } from './trees.ts';

const wrap = (v: number, m: number): number => ((v % m) + m) % m;
const seeds = Array.from({ length: 420 }, (_, i) => {
  const r = rng(i * 7919 + 3);
  return [r(), r(), r(), r()] as const;
});

/** One depth of falling snow, rain or leaves. depth 0 is far, 1 is near you. */
export function air(g: Pen, L: Look, t: number, depth: 0 | 1 | 2, calm: boolean): void {
  if (calm) t = 0;
  const n = night(L);
  if (L.sky === 'snow' || (L.sky === 'storm' && L.temp <= 1)) {
    const storm = L.sky === 'storm', many = (storm ? 130 : 70) - depth * 22, size = [1.3, 2.2, 3.9][depth]!, fall = [26, 48, 96][depth]! * (storm ? 1.9 : 1), push = L.wind * [120, 230, 420][depth]!;
    g.fillStyle = css(mix(SNOW, LAKE, n * 0.35), [0.55, 0.8, 0.85][depth]! * (1 - n * 0.35));
    for (let i = 0; i < many; i++) {
      const [a, b, c, d] = seeds[i + depth * 130]!;
      const y = wrap(b * H + t * fall * (0.7 + c * 0.6), H + 20) - 10, x = wrap(a * W + t * push * (0.8 + d * 0.4) + Math.sin(t * (0.5 + c) + d * 6) * (14 + depth * 8), W + 40) - 20;
      if (storm && depth > 0) {
        g.beginPath();
        g.ellipse(x, y, size * (0.8 + c * 0.6) * 2.2, size * 0.62, Math.atan2(fall, push), 0, 6.283);
      } else dot(g, x, y, size * (0.6 + c * 0.7));
      g.fill();
    }
    return;
  }
  if (L.sky === 'rain' || L.sky === 'storm') {
    const storm = L.sky === 'storm', many = storm ? 120 : 80, len = [15, 25, 42][depth]!, fall = [620, 900, 1350][depth]!, slant = L.wind * 0.55 + 0.05;
    g.strokeStyle = css(mix(SNOW, LAKE, 0.25), [0.2, 0.3, 0.32][depth]! * (1 - n * 0.4));
    g.lineWidth = [1, 1.4, 2][depth]!;
    g.beginPath();
    for (let i = 0; i < many; i++) {
      const [a, b, c] = seeds[i + depth * 130]!;
      const y = wrap(b * H + t * fall * (0.85 + c * 0.3), H + 60) - 40, x = wrap(a * W + y * slant + t * 20, W + 60) - 30;
      g.moveTo(x, y);
      g.lineTo(x + len * slant, y + len);
    }
    g.stroke();
    return;
  }
  if (depth === 1 && (L.season === 'autumn' || (L.season === 'late' && L.day % 2 === 0)) && L.snow <= 0) {
    // Leaves drift down: a handful, never a storm of them.
    const many = L.season === 'autumn' ? 13 : 5;
    for (let i = 0; i < many; i++) {
      const [a, b, c, d] = seeds[i + 40]!;
      const y = wrap(b * 640 + t * (19 + c * 16), 640) + 230, x = wrap(a * W + t * (9 + L.wind * 90) + Math.sin(t * 0.9 + d * 6) * 34, W);
      g.fillStyle = css(LEAF[i % 4]!, clamp((870 - y) / 60, 0, 1) * (0.9 - n * 0.6));
      g.beginPath();
      g.ellipse(x, y, 5.4, 2.4 + 1.8 * Math.sin(t * 2.2 + d * 9), Math.sin(t * 1.4 + c * 8) * 1.2, 0, 6.283);
      g.fill();
    }
  }
}

/** Rain on the lake, and off the roof. */
export function splashes(g: Pen, L: Look, t: number): void {
  if (L.sky !== 'rain' && !(L.sky === 'storm' && L.temp > 1)) return;
  const [x0, y0, x1, y1] = L.site === 'shore' ? [660, HZ + 30, 1600, 890] : L.site === 'camp' ? [700, HZ + 30, 1000, 592] : [300, 680, 1300, 880];
  if (L.ice > 0 && L.site !== 'woods') return;
  g.lineWidth = 1.2;
  for (let i = 0; i < 46; i++) {
    const [a, b, c] = seeds[i + 200]!, k = wrap(t * 1.5 + c * 3, 1), cell = Math.floor(t * 1.5 + c * 3);
    const px = x0! + wrap(a + cell * 0.377, 1) * (x1! - x0!), py = y0! + wrap(b + cell * 0.231, 1) * (y1! - y0!), s = 0.5 + ((py - HZ) / (H - HZ)) * 1.4;
    if (L.site === 'shore' && px < 640 + (py - 690) * 2.2) continue;
    g.strokeStyle = css(SNOW, 0.42 * (1 - k));
    g.beginPath();
    g.ellipse(px, py, 11 * k * s, 3.2 * k * s, 0, 0, 6.283);
    g.stroke();
  }
}

/** Rain running off the eave. */
export function roofDrips(g: Pen, L: Look, t: number): void {
  const c = L.camp;
  if (L.site !== 'camp' || L.arrived < 4 || (L.sky !== 'rain' && !(L.sky === 'storm' && L.temp > 1))) return;
  const [sx, sy] = SPOT.camp.shelter, base = sy + 24, big = c.dugout ? 0 : c.structure;
  const [x0, x1, y0] = big >= 2 ? [sx - 150, sx + 150, base - 84] : big === 1 ? [sx + 116, sx + 132, base - 134] : [sx - 60, sx + 130, base - 22];
  g.strokeStyle = css(mix(SNOW, LAKE, 0.15), 0.55);
  g.lineWidth = 1.7;
  g.beginPath();
  for (let i = 0; i < 26; i++) {
    const [a, , cc] = seeds[i + 100]!, k = wrap(t * 1.7 + cc * 5, 1), x = x0! + a * (x1! - x0!), y = y0! + k * k * (base - y0!);
    g.moveTo(x, y);
    g.lineTo(x, y + 5 + k * 9);
  }
  g.stroke();
}

/** Now and then a loaded bough lets its snow go. */
export function letGo(g: Pen, L: Look, t: number): void {
  if (L.snow < 0.7) return;
  const per = 11 - L.wind * 6, n = Math.floor(t / per), k = (t / per - n) * per, [a, b, c] = seeds[n % seeds.length]!;
  if (k > 1.9) return;
  const x = a < 0.5 ? 180 + a * 560 : 1040 + (a - 0.5) * 760, y = 470 + b * 70;
  for (let i = 0; i < 20; i++) {
    const [p, q, r] = seeds[(n * 13 + i) % seeds.length]!, late = k - p * 0.35;
    if (late < 0) continue;
    g.fillStyle = css(SNOW, 0.85 * Math.max(0, 1 - late / 1.5));
    dot(g, x + (q - 0.5) * 46 + L.wind * late * 60, y + 20 * late + 105 * late * late, 2 + r * 6 + c * 2, 1.6 + r * 4);
    g.fill();
  }
}

export function fogBanks(g: Pen, L: Look, t: number): void {
  if (L.fog <= 0) return;
  const c = mix(SNOW, LAKE, 0.22);
  for (let i = 0; i < 5; i++) {
    const [a, , cc] = seeds[i + 300]!, y = HZ + 36 + i * 58, h = 66 + cc * 40, x = wrap(a * W + t * (5 + i * 2.5), W + 900) - 450;
    for (const q of [x, x - W - 900, x + W + 900]) {
      const f = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      f.addColorStop(0, css(c, 0.4 * L.fog));
      f.addColorStop(1, css(c, 0));
      g.save();
      g.translate(q, y);
      g.scale(620, h);
      g.fillStyle = f;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    }
  }
}

/** The lake moving: slow bright threads, thicker in wind, warm in the last light. */
export function water(g: Pen, L: Look, t: number): void {
  if (L.site === 'woods' || L.ice >= 12) return;
  const n = night(L), gold = L.hour > L.dusk - 1.9 && L.hour < L.dusk ? 0.5 : 0, c = mix(mix(SNOW, LAKE, 0.25 + n * 0.35), FIRE, gold * 0.5);
  const left = (y: number): number => (L.site === 'shore' ? 620 + (y - 680) * 1.9 : 690);
  const yMax = L.site === 'shore' ? 880 : 590, limit = L.ice > 0 ? HZ + 80 : yMax;
  for (let i = 0; i < 54; i++) {
    const [a, b, cc, d] = seeds[i + 340 - 54 * (i > 53 ? 1 : 0)] ?? seeds[i]!;
    const y = HZ + 26 + Math.pow(b, 1.5) * (yMax - HZ - 26);
    if (y > limit) continue;
    const k = (y - HZ) / (H - HZ), x = wrap(a * W + t * (3 + L.wind * 34) * (0.4 + k), W), w = (16 + cc * 60) * (0.4 + k * 1.7), al = Math.max(0, Math.sin(t * (0.5 + d * 0.7) + d * 20)) * (0.34 + L.wind * 0.25);
    if (x < Math.max(0, left(y)) && L.site === 'shore') continue;
    if (L.site === 'camp' && (x < 690 || x + w > 1010)) continue;
    g.fillStyle = css(c, al);
    g.fillRect(x, y, w, 1.2 + k * 2.2);
  }
}

/** Smoke from the fire, the chimney, the rack. */
export function smoke(g: Pen, L: Look, t: number, x: number, y: number, thick: number): void {
  const n = night(L);
  for (let i = 0; i < 13; i++) {
    const k = wrap(t * 0.085 + i / 13, 1), [a, b] = seeds[i + 20]!;
    const px = x + k * (L.wind * 330 + 24) + Math.sin(t * 0.5 + a * 9 + k * 5) * 15 * k, py = y - k * (225 - L.wind * 95);
    g.fillStyle = css(mix(SNOW, INK, 0.12 + n * 0.45), thick * 0.24 * Math.min(1, k * 7) * (1 - k));
    dot(g, px, py, 7 + k * 36 + b * 7, 6 + k * 27 + b * 5);
    g.fill();
  }
}
