// The man. One body of joints; every pose says only where the hips, feet and hands are, and the rest bends to
// reach. Facing right, feet at (0,0), y up is negative, about 210 tall.
import { CASE, CUT, FIRE, FUR, GRASS, HAIR, INK, LAKE, PINE, RED, SKIN, SNOW, STEEL, STONE, WOOD, clamp, css, dot, fillEdge, lerp, limb, line, log, mix, path, shade, smooth, soft, type Pen, type Pt, type Rgb } from './ink.ts';

export interface Pose {
  /** Where the hips are, and how far the back leans forward (degrees). */
  hip: Pt;
  lean: number;
  /** Head: degrees down (+) or up (-). */
  head: number;
  /** Near and far foot: x, y of the ankle's ground point, and the toe's angle (+ is toes down). */
  fn: readonly [number, number, number];
  ff: readonly [number, number, number];
  /** Near and far hand. */
  hn: Pt;
  hf: Pt;
  /** Which way the elbows (-1 is back, as usual) and knees (1 is forward, as usual) bend. */
  en?: number;
  ef?: number;
  kn?: number;
  kf?: number;
  eyesShut?: boolean;
  mouth?: number;
}
export type Tool =
  | 'axe' | 'saw' | 'shovel' | 'rod' | 'jig' | 'bow' | 'mug' | 'pot' | 'letter' | 'flute' | 'phone' | 'logs' | 'packlogs' | 'rope' | 'stone' | 'cord'
  | 'moss' | 'crate' | 'bucket' | 'pole' | 'photo' | 'tag' | 'book' | 'stick';

/** What he looks like today. All of it comes from the run. */
export interface Him {
  /** 0 is day one's short beard, 1 is a month's. */
  beard: number;
  /** 0 fits, 1 hangs off him. */
  loose: number;
  jacket: boolean;
  shell: boolean;
  hood: boolean;
  wet: number;
  snow: number;
  /** 0..100 */
  morale: number;
  leg: 'fine' | 'hurt';
  hand: 'fine' | 'hurt';
}
export const FRESH: Him = { beard: 0, loose: 0, jacket: true, shell: false, hood: false, wet: 0, snow: 0, morale: 65, leg: 'fine', hand: 'fine' };

const THIGH = 45, SHIN = 45, UPPER = 33, FORE = 33;
const rad = (d: number): number => (d * Math.PI) / 180;

/** The middle joint of two bones reaching from a to b. */
export function bend(a: Pt, b: Pt, l1: number, l2: number, dir: number): { j: Pt; end: Pt } {
  let dx = b[0] - a[0], dy = b[1] - a[1];
  let d = Math.hypot(dx, dy) || 0.001;
  const max = (l1 + l2) * 0.995;
  let end = b;
  if (d > max) {
    dx *= max / d;
    dy *= max / d;
    d = max;
    end = [a[0] + dx, a[1] + dy];
  }
  const min = Math.abs(l1 - l2) + 6;
  const q = Math.max(d, min);
  const k = (l1 * l1 - l2 * l2 + q * q) / (2 * q);
  const h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const ux = dx / d, uy = dy / d;
  return { j: [a[0] + ux * k + uy * h * dir, a[1] + uy * k - ux * h * dir], end };
}

const wave = (t: number, per: number): number => Math.sin((t / per) * Math.PI * 2);
/** Out quickly, hold, back slowly: how a tool really moves. 0..1..0 over one period, fast part first. */
function stroke(t: number, per: number, up = 0.55): { up: number; hit: number } {
  const k = (((t % per) + per) % per) / per;
  return k < up ? { up: smooth(k / up), hit: 0 } : { up: 1 - smooth((k - up) / (0.16)), hit: k > up + 0.12 && k < up + 0.3 ? 1 : 0 };
}

const STAND: Pose = { hip: [0, -97], lean: 2, head: 0, fn: [7, 0, 0], ff: [-8, -2, 0], hn: [4, -88], hf: [-3, -88] };

/** Every pose, by name. `t` is seconds since it began; `him` lets low spirits show. */
export type PoseName =
  | 'stand' | 'walk' | 'carryLogs' | 'carryBack' | 'haul' | 'chop' | 'saw' | 'dig' | 'kneel' | 'stones' | 'fish' | 'jig' | 'bow' | 'drink' | 'eat' | 'sit'
  | 'write' | 'flute' | 'talk' | 'betty' | 'shiver' | 'headDown' | 'phone' | 'knees' | 'lie' | 'shout' | 'look' | 'bend' | 'reach' | 'wade';

export interface Drawn { pose: Pose; tool?: Tool; ang?: number; tool2?: Tool }

function gait(t: number, step: number, lift: number, pace: number, limp: number): { a: readonly [number, number, number]; b: readonly [number, number, number]; rise: number; sway: number } {
  const foot = (ph: number, short: number): readonly [number, number, number] => {
    const p = ((ph % 1) + 1) % 1;
    // Planted from heel to toe for 0..0.58, then swinging through.
    if (p < 0.58) {
      const k = p / 0.58;
      return [lerp(step, -step, k) * short, 0, k < 0.18 ? lerp(-20, 0, k / 0.18) : k > 0.68 ? lerp(0, 34, (k - 0.68) / 0.32) : 0];
    }
    const k = (p - 0.58) / 0.42;
    return [lerp(-step, step, smooth(k)) * short, -Math.sin(k * Math.PI) * lift * short, lerp(34, -20, smooth(k))];
  };
  const ph = t * pace;
  return { a: foot(ph, 1 - limp * 0.4), b: foot(ph + 0.5, 1), rise: Math.abs(Math.sin(ph * Math.PI * 2)) * 3.2 - limp * (((ph % 1) + 1) % 1 < 0.5 ? 5 : 0), sway: Math.sin(ph * Math.PI * 2) };
}

export function pose(name: PoseName, t: number, him: Him = FRESH): Drawn {
  const low = clamp((34 - him.morale) / 20, 0, 1), high = clamp((him.morale - 68) / 15, 0, 1);
  const breath = wave(t, 3.6) * 1.1;
  const hd = low * 20 - high * 8, ln = low * 7 - high * 1.5;
  switch (name) {
    case 'stand':
      return { pose: { ...STAND, hip: [0, -97 + breath * 0.3], lean: STAND.lean + ln, head: hd, hn: [5 + low * 5, -89 + breath], hf: [-3 + low * 5, -89 + breath] } };
    case 'look': {
      const s = smooth(clamp(t / 0.6, 0, 1));
      return { pose: { ...STAND, lean: -2 * s, head: -14 * s, hn: [6, -90 + breath], hf: [lerp(-3, 21, s), lerp(-88, -184, s)], ef: 1 } };
    }
    case 'walk':
    case 'wade': {
      const pace = low > 0.4 ? 0.82 : 1.02, limp = him.leg === 'hurt' ? 1 : 0;
      const w = gait(t, low > 0.4 ? 21 : 26, 13, pace, limp);
      return { pose: { hip: [0, -95 + w.rise * 0.6], lean: 5 + ln, head: hd * 0.8 - 2, fn: w.a, ff: w.b, hn: [6 - w.sway * 21, -92 + Math.abs(w.sway) * -5], hf: [6 + w.sway * 21, -92 + Math.abs(w.sway) * -5] } };
    }
    case 'carryLogs': {
      const w = gait(t, 20, 9, 0.86, him.leg === 'hurt' ? 1 : 0);
      return { pose: { hip: [0, -93 + w.rise * 0.5], lean: -5, head: 2 + hd * 0.6, fn: w.a, ff: w.b, hn: [26, -112 + w.rise * 0.5], hf: [32, -110 + w.rise * 0.5] }, tool: 'logs' };
    }
    case 'carryBack': {
      const w = gait(t, 19, 8, 0.8, him.leg === 'hurt' ? 1 : 0);
      return { pose: { hip: [-4, -90 + w.rise * 0.5], lean: 24, head: 6, fn: w.a, ff: w.b, hn: [26, -132], hf: [28, -128] }, tool: 'packlogs' };
    }
    case 'haul': {
      const w = gait(t, 19, 7, 0.7, him.leg === 'hurt' ? 1 : 0);
      return { pose: { hip: [2, -86 + w.rise * 0.4], lean: 34, head: 10, fn: w.a, ff: w.b, hn: [2, -118], hf: [8, -112] }, tool: 'rope' };
    }
    case 'chop': {
      const s = stroke(t, 1.15);
      const a = lerp(38, -128, s.up);
      const hx = lerp(40, 4, s.up), hy = lerp(-78, -190, s.up);
      return { pose: { hip: [-4, lerp(-84, -97, s.up)], lean: lerp(26, -7, s.up), head: lerp(12, -8, s.up), fn: [18, 0, 0], ff: [-20, 0, 0], hn: [hx, hy], hf: [hx + Math.cos(rad(a)) * 13, hy + Math.sin(rad(a)) * 13], en: s.up > 0.5 ? 1 : -1, ef: s.up > 0.5 ? 1 : -1 }, tool: 'axe', ang: a };
    }
    case 'saw': {
      const k = wave(t, 0.9);
      return { pose: { hip: [-8, -82], lean: 34 + k * 4, head: 8, fn: [16, 0, 0], ff: [-24, 0, 0], hn: [38 + k * 13, -72 - k * 1], hf: [44, -56] }, tool: 'saw', ang: 6 };
    }
    case 'dig': {
      const s = stroke(t, 1.9, 0.6);
      const a = lerp(62, 12, s.up);
      const hx = lerp(26, 22, s.up), hy = lerp(-74, -92, s.up);
      return { pose: { hip: [-6, lerp(-80, -92, s.up)], lean: lerp(30, 8, s.up), head: 10, fn: [18, 0, 0], ff: [-18, 0, 0], hn: [hx, hy], hf: [hx + Math.cos(rad(a)) * 30, hy + Math.sin(rad(a)) * 30] }, tool: 'shovel', ang: a };
    }
    case 'kneel': {
      const k = wave(t, 1.4), q = wave(t + 0.4, 1.1);
      return { pose: { hip: [-10, -50], lean: 32, head: 14, fn: [18, 0, 0], ff: [-34, -11, 62], hn: [36 + k * 5, -28 + q * 3], hf: [42 - k * 4, -24 - q * 3], kn: 1, kf: 1 }, tool: 'cord' };
    }
    case 'stones': {
      const k = (((t % 2.2) + 2.2) % 2.2) / 2.2, down = smooth(k < 0.5 ? k * 2 : 2 - k * 2);
      return { pose: { hip: [-10, lerp(-66, -52, down)], lean: lerp(18, 46, down), head: 14, fn: [16, 0, 0], ff: [-22, -1, 24], hn: [lerp(28, 44, down), lerp(-66, -14, down)], hf: [lerp(34, 50, down), lerp(-64, -12, down)] }, tool: 'stone' };
    }
    case 'bend': {
      const k = wave(t, 1.6);
      return { pose: { hip: [-10, -80], lean: 58, head: 6, fn: [12, 0, 0], ff: [-14, 0, 0], hn: [40 + k * 4, -34 + k * 6], hf: [34 - k * 4, -30 - k * 6] }, tool: 'moss' };
    }
    case 'reach': {
      const k = wave(t, 1.8);
      return { pose: { ...STAND, lean: 6, head: -10, fn: [12, 0, 0], ff: [-14, -1, 14], hn: [48 + k * 3, -186 + k * 4], hf: [54 - k * 3, -178 - k * 4] } };
    }
    case 'fish': {
      const k = wave(t, 3.1) * 2, tw = Math.max(0, wave(t, 5.3) - 0.93) * 60;
      return { pose: { hip: [-6, -46], lean: 6, head: 4 + hd * 0.5, fn: [30, 0, 0], ff: [22, 0, 0], hn: [26, -82 - k * 0.4], hf: [36, -86 - k * 0.6] }, tool: 'rod', ang: -28 - k - tw };
    }
    case 'jig': {
      const k = Math.max(0, wave(t, 1.3));
      return { pose: { hip: [-8, -44], lean: 18, head: 18, fn: [26, 0, 0], ff: [16, 0, 0], hn: [40, -56 - k * 16], hf: [18, -52] }, tool: 'jig' };
    }
    case 'bow': {
      const pull = smooth(clamp(t / 1.1, 0, 1));
      return { pose: { hip: [0, -94], lean: -3, head: -1, fn: [20, 0, 0], ff: [-18, 0, 0], hf: [58, -153], hn: [lerp(48, 3, pull), lerp(-150, -160, pull)], en: 1 }, tool: 'bow', ang: pull };
    }
    case 'drink': {
      const k = smooth(clamp(Math.sin(t * 1.1) * 1.4, 0, 1));
      return { pose: { ...STAND, lean: lerp(0, -5, k), head: lerp(4, -20, k), hn: [lerp(24, 20, k), lerp(-128, -172, k)], hf: [-2, -88] }, tool: 'mug', ang: lerp(0, -62, k) };
    }
    case 'eat': {
      const k = smooth(clamp(Math.sin(t * 2.1) * 1.3, 0, 1));
      return { pose: { hip: [-14, -30], lean: 14, head: lerp(18, 4, k), fn: [32, 0, 0], ff: [22, 0, 0], hn: [lerp(24, 12, k), lerp(-66, -112, k)], hf: [30, -52] }, tool: 'pot' };
    }
    case 'sit':
      return { pose: { hip: [-14, -30], lean: 14 + low * 14, head: 2 + hd, fn: [32, 0, 0], ff: [20, 0, 0], hn: [24, -56 + breath * 0.5], hf: [30, -58 + breath * 0.5] } };
    case 'write': {
      const k = wave(t, 0.7);
      return { pose: { hip: [-14, -30], lean: 26, head: 20, fn: [32, 0, 0], ff: [20, 0, 0], hn: [20 + k * 5, -62 + wave(t, 0.31) * 1.5], hf: [30, -56] }, tool: 'letter' };
    }
    case 'flute': {
      const k = wave(t, 2.6);
      return { pose: { hip: [-14, -30], lean: 7 + k * 2.5, head: 3 + k * 3, fn: [32, 0, 0], ff: [20, 0, 0], hn: [22, -103 + k], hf: [34, -91 + k * 1.4] }, tool: 'flute', ang: 42 };
    }
    case 'talk': {
      const k = wave(t, 1.7), q = wave(t, 2.9);
      return { pose: { hip: [-14, -32], lean: 9, head: -3 + q * 2 + hd * 0.4, fn: [30, 0, 0], ff: [18, 0, 0], hn: [28 + k * 5, -84 + q * 8], hf: [24, -52], mouth: 0.5 + 0.5 * wave(t, 0.38) } };
    }
    case 'betty':
      return { pose: { ...STAND, lean: 1, head: -4, hn: [59, -146 + breath * 0.6], hf: [-2, -88] }, tool: undefined };
    case 'shiver': {
      const s = wave(t, 0.11) * 1.3;
      return { pose: { hip: [0, -92], lean: 14, head: 16, fn: [7, 0, 0], ff: [-6, 0, 0], hn: [22 + s * 0.4, -126 + s * 0.4], hf: [10 + s * 0.4, -120], eyesShut: Math.sin(t * 0.9) > 0.4 } };
    }
    case 'headDown':
      return { pose: { hip: [-16, -28], lean: 44, head: 44, fn: [28, 0, 0], ff: [18, 0, 0], hn: [32, -76 + breath * 0.5], hf: [24, -78 + breath * 0.5], eyesShut: true } };
    case 'phone':
      return { pose: { ...STAND, lean: 4 + ln, head: 16, hn: [27, -126 + breath * 0.5], hf: [-2, -88] }, tool: 'phone' };
    case 'knees': {
      const s = smooth(clamp(t / 0.9, 0, 1));
      return { pose: { hip: [lerp(0, -10, s), lerp(-97, -52, s)], lean: lerp(4, 22, s), head: lerp(6, 34, s), fn: [lerp(7, -36, s), lerp(0, -10, s), lerp(0, 64, s)], ff: [lerp(-8, -42, s), lerp(-2, -12, s), lerp(0, 64, s)], hn: [lerp(5, 26, s), lerp(-88, -46, s)], hf: [lerp(-3, 20, s), lerp(-88, -44, s)] } };
    }
    case 'shout': {
      const s = smooth(clamp(t / 0.3, 0, 1)), k = wave(t, 0.4) * 2;
      return { pose: { hip: [0, -97], lean: 4, head: -10, fn: [18, 0, 0], ff: [-16, 0, 0], hn: [lerp(6, 24, s), lerp(-90, -206, s) + k], hf: [lerp(-3, -20, s), lerp(-90, -204, s) - k], ef: 1, mouth: 1 }, tool: 'axe', ang: -78 };
    }
    case 'lie':
      return { pose: { ...STAND } };
  }
}

const mixPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** Part-way between two poses, so he never jumps from one to the next. */
export function between(a: Pose, b: Pose, k: number): Pose {
  if (k >= 1) return b;
  const f = (p: Pose['fn'], q: Pose['fn']): Pose['fn'] => [lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)];
  return { ...b, hip: mixPt(a.hip, b.hip, k), lean: lerp(a.lean, b.lean, k), head: lerp(a.head, b.head, k), fn: f(a.fn, b.fn), ff: f(a.ff, b.ff), hn: mixPt(a.hn, b.hn, k), hf: mixPt(a.hf, b.hf, k) };
}

const BOOT: Rgb = [66, 48, 36];
const TROUSER: Rgb = [66, 72, 74];
const HAT: Rgb = mix(PINE, LAKE, 0.45);
const SHELLC: Rgb = mix(LAKE, INK, 0.12);
const WOOL: Rgb = mix(GRASS, SNOW, 0.32);
const GLOVE: Rgb = mix(WOOD, INK, 0.25);

function boot(g: Pen, a: Pt, ang: number, c: Rgb): void {
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(rad(ang));
  soft(g, [[-9, -17], [8, -17], [9, -9], [22, -7], [25, 0], [24, 3], [-9, 3], [-11, -4]]);
  fillEdge(g, c, 0.75, 1.8);
  g.fillStyle = css(mix(c, INK, 0.55));
  g.fillRect(-9, 0.5, 32, 3);
  g.strokeStyle = css(mix(c, SNOW, 0.35), 0.8);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(3, -13);
  g.lineTo(9, -12);
  g.moveTo(4, -9.5);
  g.lineTo(10, -9);
  g.stroke();
  g.restore();
}

/** A strip of blanket, wound round what hurts. */
function wrap(g: Pen, a: Pt, b: Pt, w: number): void {
  g.lineCap = 'butt';
  for (let i = 0; i < 4; i++) {
    const p = mixPt(a, b, i / 4), q = mixPt(a, b, (i + 1) / 4);
    g.strokeStyle = css(mix(FUR, INK, i % 2 ? 0.16 : 0.04));
    g.lineWidth = w;
    path(g, [p, q], false);
    g.stroke();
  }
}

/** Draws him with his feet at (0,0). `night` puts the fire's light on the side he turns to it. */
export function drawMan(g: Pen, him: Him, d: Drawn, glow = 0): void {
  const p = d.pose;
  const a = rad(p.lean), up: Pt = [Math.sin(a), -Math.cos(a)], fwd: Pt = [Math.cos(a), Math.sin(a)];
  const at = (h: number, f: number): Pt => [p.hip[0] + up[0] * h + fwd[0] * f, p.hip[1] + up[1] * h + fwd[1] * f];
  const wetK = clamp(him.wet, 0, 1) * 0.3;
  const wetC = (c: Rgb): Rgb => mix(c, INK, wetK);
  const coat = wetC(him.shell ? SHELLC : him.jacket ? RED : WOOL), coatFar = mix(coat, INK, 0.32);
  const pants = wetC(TROUSER), pantsFar = mix(pants, INK, 0.34);
  const thick = him.jacket ? 1 : 0.84;
  const shoulderN = at(55, 1), shoulderF = at(55, 5);
  const hipN = at(1, -3), hipF = at(1, 4);
  const leg = (h: Pt, f: readonly [number, number, number], k: number): { j: Pt; end: Pt } => bend(h, [f[0] - Math.sin(rad(f[2])) * 9, f[1] - Math.cos(rad(f[2])) * 11], THIGH, SHIN, k);
  const far = leg(hipF, p.ff, p.kf ?? 1), near = leg(hipN, p.fn, p.kn ?? 1);
  const armF = bend(shoulderF, p.hf, UPPER, FORE, p.ef ?? -1), armN = bend(shoulderN, p.hn, UPPER, FORE, p.en ?? -1);
  const arm = (s: Pt, e: { j: Pt; end: Pt }, c: Rgb): void => {
    limb(g, [s, e.j, mixPt(e.j, e.end, 0.9)], 16.5 * thick, c);
    line(g, [mixPt(e.j, e.end, 0.8), mixPt(e.j, e.end, 0.9)], 16.5 * thick, css(mix(c, INK, 0.2)));
    // The hand, in a wool glove, comes out of the sleeve.
    dot(g, e.end[0], e.end[1], 6.4);
    fillEdge(g, him.jacket || him.shell ? GLOVE : SKIN, 0.6, 1.5);
  };

  // Behind him: what he carries on his back.
  if (d.tool === 'packlogs') {
    const c = at(34, -30);
    g.save();
    g.translate(c[0], c[1]);
    g.rotate(a - 0.1);
    for (let i = 0; i < 6; i++) log(g, -36 + (i % 2) * 5, 26 - Math.floor(i / 2) * 15 + (i % 2) * 7, 66, 7.5, mix(WOOD, GRASS, i % 2 ? 0.12 : 0.28));
    line(g, [[-10, 36], [-14, -14]], 2.6, css(CUT, 0.8));
    line(g, [[14, 36], [12, -14]], 2.6, css(CUT, 0.8));
    g.restore();
  }

  arm(shoulderF, armF, coatFar);
    boot(g, [far.end[0] + Math.sin(rad(p.ff[2])) * 9, far.end[1] + Math.cos(rad(p.ff[2])) * 11 - 2], p.ff[2], mix(BOOT, INK, 0.35));
  limb(g, [hipF, far.j, mixPt(far.j, far.end, 0.93)], 17, pantsFar);
  if (d.tool && BEHIND.has(d.tool)) held(g, d, armN.end, armF.end);

  boot(g, [near.end[0] + Math.sin(rad(p.fn[2])) * 9, near.end[1] + Math.cos(rad(p.fn[2])) * 11 - 2], p.fn[2], BOOT);
  limb(g, [hipN, near.j, mixPt(near.j, near.end, 0.93)], 18.5, pants);
  if (him.leg === 'hurt') wrap(g, mixPt(near.j, near.end, 0.42), mixPt(near.j, near.end, 0.78), 20);

  // The coat: loose as the weight goes, longer for the parka, short for wool.
  const w = lerp(1, 1.1, him.loose) * thick, hem = him.jacket || him.shell ? -15 - him.loose * 5 : -4;
  const back = [at(60, -9), at(56, -19 * thick), at(40, -21 * w), at(20, -17 * w), at(3, -18.5 * w), at(hem, -23 * w)];
  const front = [at(hem - 1, 23 * w), at(5, 18.5 * w), at(24, 17 * w), at(42, 20 * w), at(56, 17 * thick), at(61, 9)];
  soft(g, [...back, at(hem - 2, 0), ...front, at(62, 0)]);
  fillEdge(g, coat, 0.6, 2);
  g.save();
  g.clip();
  // One plane of shade down his back, folds where it hangs loose, a hem.
  g.fillStyle = css(INK, 0.17);
  path(g, [at(66, -26), at(66, -7), at(20, -5 * w), at(hem - 6, -7 * w), at(hem - 6, -34)]);
  g.fill();
  if (him.jacket || him.shell) {
    line(g, [at(56, 7), at(30, 8.5), at(hem, 8)], 1.6, css(INK, 0.5));
    g.fillStyle = css(mix(coat, INK, 0.25));
    path(g, [at(17, -9), at(17, 2), at(5, 2), at(5, -9)]);
    fillEdge(g, mix(coat, INK, 0.14), 0.4, 1.3);
    line(g, [at(21, -24), at(20, 26)], 3.4, css(INK, 0.55));
  } else {
    for (let i = 0; i < 5; i++) line(g, [at(48 - i * 11, -20), at(47 - i * 11, 20)], 1.4, css(INK, 0.16));
  }
  if (him.loose > 0.25) for (let i = 0; i < 3; i++) line(g, [at(40 - i * 14, -14 + i * 5), at(29 - i * 13, -8 + i * 7)], 1.8, css(INK, 0.28 * him.loose + 0.08));
  g.restore();
  if (him.snow > 0) {
    g.fillStyle = css(SNOW, clamp(him.snow * 1.2, 0, 0.95));
    soft(g, [at(58, -17), at(65, -9), at(66, 4), at(64, 14), at(59, 10), at(59, -4), at(54, -15)]);
    g.fill();
  }
  if (glow > 0) line(g, [at(54, 15), at(30, 17 * w), at(6, 18 * w)], 3, css(FIRE, 0.5 * glow));

  head(g, him, p, at(64, 2), p.lean * 0.55 + p.head, coat, glow);
  if (d.tool && !BEHIND.has(d.tool)) held(g, d, armN.end, armF.end);
  arm(shoulderN, armN, coat);
  if (him.hand === 'hurt') wrap(g, mixPt(armN.j, armN.end, 0.62), mixPt(armN.j, armN.end, 1), 15);
  if (d.tool && ONTOP.has(d.tool)) held(g, d, armN.end, armF.end, true);
}

function head(g: Pen, him: Him, p: Pose, neck: Pt, tilt: number, coat: Rgb, glow: number): void {
  g.save();
  g.translate(neck[0], neck[1]);
  g.rotate(rad(tilt));
  const hoodUp = him.hood && (him.jacket || him.shell);
  // The hood: down it lies round his neck, up it closes round his face. Pale fur either way.
  if (hoodUp) {
    soft(g, [[-20, 6], [-24, -14], [-18, -36], [0, -44], [14, -38], [15, -18], [12, 4], [-4, 10]]);
    fillEdge(g, mix(coat, INK, 0.08), 0.6, 2);
  } else if (him.jacket || him.shell) {
    soft(g, [[-21, 4], [-24, -7], [-17, -15], [-5, -12], [4, 4], [-6, 10]]);
    fillEdge(g, mix(coat, INK, 0.16), 0.6, 1.8);
  }
  // Fur trim: a collar behind the beard, or a ruff round the face when the hood is up.
  const hx = 3, hy = -23;
  const furC = mix(FUR, INK, wetK(him) * 0.6);
  const ruff = (): void => {
    for (let i = 0; i < 9; i++) {
      const q = -2.2 + i * 0.41;
      dot(g, hx + 1 + Math.cos(q) * 17.5, hy + 1 + Math.sin(q) * 24, 5, 6);
      fillEdge(g, i % 2 ? furC : mix(furC, SNOW, 0.35), 0.22, 1);
    }
  };
  // Neck and skull.
  limb(g, [[0, 2], [2, -12]], 13, mix(SKIN, INK, 0.14), 0.5);
  if (!hoodUp && him.jacket && !him.shell) {
    for (let i = 0; i < 6; i++) {
      dot(g, -17 + i * 6.4, -3 + Math.sin(i * 1.1) * 1.6 + (i > 3 ? (i - 3) * 2.2 : 0), 6.2, 5.4);
      fillEdge(g, i % 2 ? furC : mix(furC, SNOW, 0.3), 0.25, 1);
    }
  } else if (!hoodUp) {
    soft(g, [[-13, 6], [-14, -4], [0, -7], [13, -4], [13, 5], [0, 9]]);
    fillEdge(g, him.shell ? mix(coat, INK, 0.18) : mix(HAT, INK, 0.1), 0.5, 1.4);
  }

  soft(g, [[hx - 15, hy + 2], [hx - 14, hy - 12], [hx - 2, hy - 18], [hx + 11, hy - 14], [hx + 14.5, hy - 5], [hx + 14, hy + 6], [hx + 10, hy + 15], [hx - 1, hy + 17], [hx - 11, hy + 12]]);
  fillEdge(g, SKIN, 0.55, 1.8);
  // Nose: a straight, slightly large one. He looks where he's going.
  soft(g, [[hx + 10, hy - 6], [hx + 15, hy - 5], [hx + 21, hy + 3], [hx + 19, hy + 6], [hx + 11, hy + 6]]);
  fillEdge(g, mix(SKIN, FIRE, 0.1), 0.45, 1.3);
  g.fillStyle = css(SKIN);
  dot(g, hx + 9, hy, 5, 6.5);
  g.fill();
  // The cheek goes hollow as the weight does.
  if (him.loose > 0.2) {
    g.fillStyle = css(INK, 0.14 * him.loose);
    dot(g, hx + 4, hy + 5, 5, 4);
    g.fill();
  }
  // Beard: from day one a short one; by the end it reaches the collar.
  const L = lerp(0, 15, him.beard), T = lerp(0, 3, him.beard);
  soft(g, [[hx - 11, hy - 1], [hx - 5, hy + 3], [hx + 3, hy + 8 - T], [hx + 13, hy + 7], [hx + 17 + T, hy + 10], [hx + 14 + T, hy + 17 + L * 0.7], [hx + 6, hy + 21 + L], [hx - 5, hy + 18 + L * 0.5], [hx - 13 - T * 0.5, hy + 9]]);
  fillEdge(g, HAIR, 0.55, 1.4);
  g.strokeStyle = css(mix(HAIR, INK, 0.45), 0.7);
  g.lineWidth = 1.1;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(hx - 4 + i * 6, hy + 12);
    g.lineTo(hx - 2 + i * 6, hy + 17 + L * 0.75);
    g.stroke();
  }
  if (p.mouth) {
    g.fillStyle = css(mix(HAIR, INK, 0.75));
    dot(g, hx + 13, hy + 11.5, 3.2, 1 + p.mouth * 2.8);
    g.fill();
  }
  // Eye and brow. The brow says how it's going.
  const sad = clamp((45 - him.morale) / 40, 0, 1);
  if (p.eyesShut) line(g, [[hx + 6, hy - 2], [hx + 11, hy - 1]], 1.8, css(INK, 0.9));
  else {
    g.fillStyle = css(SNOW, 0.95);
    dot(g, hx + 9.6, hy - 2.4, 3.1, 1.9);
    g.fill();
    g.fillStyle = css(INK);
    dot(g, hx + 10.4, hy - 2.4, 1.7, 1.9);
    g.fill();
    line(g, [[hx + 6, hy - 3.6], [hx + 9.6, hy - 4.8], [hx + 13, hy - 3.8]], 1.3, css(INK, 0.75));
  }
  line(g, [[hx + 4, hy - 7 + sad * 2.5], [hx + 13, hy - 8 + (1 - sad) * 1.2 - sad * 1.5]], 2.6, css(mix(HAIR, INK, 0.25)));
  // Ear, unless the hat has it.
  dot(g, hx - 7, hy + 1, 3, 4.6, 0.2);
  fillEdge(g, mix(SKIN, INK, 0.1), 0.45, 1.2);
  // Beanie with a turned-up edge.
  soft(g, [[hx - 16.5, hy - 6], [hx - 16, hy - 19], [hx - 5, hy - 29], [hx + 8, hy - 26], [hx + 14, hy - 15], [hx + 14, hy - 8], [hx, hy - 8]]);
  fillEdge(g, mix(HAT, INK, wetK(him)), 0.6, 1.8);
  soft(g, [[hx - 18, hy - 3], [hx - 18, hy - 11], [hx, hy - 14], [hx + 16, hy - 14], [hx + 17, hy - 7.5], [hx, hy - 6.5]]);
  fillEdge(g, mix(HAT, INK, 0.28 + wetK(him)), 0.6, 1.5);
  if (him.snow > 0.15) {
    g.fillStyle = css(SNOW, clamp(him.snow * 1.2, 0, 0.95));
    soft(g, [[hx - 14, hy - 20], [hx - 5, hy - 30.5], [hx + 8, hy - 28], [hx + 13, hy - 19], [hx + 3, hy - 22]]);
    g.fill();
  }
  if (glow > 0) {
    g.strokeStyle = css(FIRE, 0.55 * glow);
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(hx + 13, hy - 12);
    g.lineTo(hx + 15, hy - 5);
    g.lineTo(hx + 20, hy + 3);
    g.stroke();
  }
  if (hoodUp) ruff();
  g.restore();
}
const wetK = (him: Him): number => clamp(him.wet, 0, 1) * 0.28;

const BEHIND = new Set<Tool>(['rope']);
const ONTOP = new Set<Tool>(['bow']);

/** The thing in his hands. n is the near hand, f the far one. */
function held(g: Pen, d: Drawn, n: Pt, f: Pt, top = false): void {
  const ang = rad(d.ang ?? 0);
  const at = (o: Pt, r: number, fn: () => void): void => {
    g.save();
    g.translate(o[0], o[1]);
    g.rotate(r);
    fn();
    g.restore();
  };
  if (top && d.tool !== 'bow') return;
  switch (d.tool) {
    case 'axe':
      at(n, ang, () => {
        limb(g, [[-14, 0], [62, 0]], 5, mix(CUT, WOOD, 0.45), 0.55, 1.4);
        path(g, [[53, -8], [65, -8], [66, 5], [77, 25], [46, 25], [54, 5]]);
        fillEdge(g, STEEL, 0.75, 1.6);
        line(g, [[47, 24], [61.5, 26.5], [76, 24]], 2.6, css(SNOW, 0.9));
      });
      break;
    case 'saw':
      at(n, ang, () => {
        line(g, [[0, 0], [2, -16], [62, -14], [66, 6]], 4.5, css(mix(CUT, WOOD, 0.4)));
        g.fillStyle = css(STEEL);
        path(g, [[2, 1], [66, 3], [66, 8], [2, 6]]);
        g.fill();
        line(g, [[2, 7], [66, 9]], 1.4, css(INK, 0.6));
      });
      break;
    case 'shovel':
      at(n, ang, () => {
        limb(g, [[-34, 0], [52, 0]], 5, mix(CUT, WOOD, 0.45), 0.55, 1.3);
        limb(g, [[-36, -6], [-36, 6]], 4, WOOD, 0.5, 1);
        soft(g, [[48, -11], [72, -11], [86, 0], [72, 11], [48, 11]]);
        fillEdge(g, STEEL, 0.7, 1.6);
      });
      break;
    case 'rod':
      at(n, ang, () => {
        limb(g, [[-16, 0], [60, -1]], 4, WOOD, 0.5, 1);
        line(g, [[60, -1], [178, -7]], 2.2, css(WOOD));
      });
      break;
    case 'jig':
      limb(g, [[n[0] - 14, n[1] - 4], [n[0] + 14, n[1] + 2]], 4.4, CUT, 0.5, 1.2);
      line(g, [[n[0] + 12, n[1] + 2], [n[0] + 13, 0]], 1.1, css(SNOW, 0.8));
      break;
    case 'bow': {
      const pull = d.ang ?? 1;
      if (!top) {
        // Limbs of the bow at the far hand, string back to the near one.
        const [bx, by] = f;
        g.strokeStyle = css(mix(WOOD, INK, 0.45));
        g.lineCap = 'round';
        g.lineWidth = 6.5;
        const tip = 9 + pull * 11;
        g.beginPath();
        g.moveTo(bx - tip, by - 62);
        g.quadraticCurveTo(bx + 15, by - 30, bx + 1, by);
        g.quadraticCurveTo(bx + 15, by + 30, bx - tip, by + 62);
        g.stroke();
        g.strokeStyle = css(mix(CUT, WOOD, 0.35));
        g.lineWidth = 3.8;
        g.stroke();
        line(g, [[bx - tip, by - 62], [n[0], n[1]], [bx - tip, by + 62]], 1.1, css(SNOW, 0.85));
      } else {
        line(g, [[n[0] - 2, n[1]], [f[0] + 22, f[1] - 1]], 2.4, css(mix(CUT, SNOW, 0.2)));
        path(g, [[f[0] + 20, f[1] - 4.5], [f[0] + 31, f[1] - 1], [f[0] + 20, f[1] + 2.5]]);
        fillEdge(g, STEEL, 0.6, 1);
        path(g, [[n[0] - 1, n[1]], [n[0] + 5, n[1] - 5], [n[0] + 14, n[1] - 5], [n[0] + 9, n[1]]]);
        fillEdge(g, FIRE, 0.4, 0.8);
      }
      break;
    }
    case 'mug':
      at(n, ang, () => {
        g.beginPath();
        g.roundRect(-2, -11, 17, 17, 3);
        fillEdge(g, STEEL, 0.6, 1.4);
        line(g, [[-2, -7], [-8, -3], [-2, 1]], 2.2, css(mix(STEEL, INK, 0.3)));
      });
      break;
    case 'pot':
      g.beginPath();
      g.moveTo(f[0] - 16, f[1] - 13);
      g.lineTo(f[0] + 16, f[1] - 13);
      g.quadraticCurveTo(f[0] + 15, f[1] + 8, f[0], f[1] + 8);
      g.quadraticCurveTo(f[0] - 15, f[1] + 8, f[0] - 16, f[1] - 13);
      fillEdge(g, mix(INK, STEEL, 0.32), 0.7, 1.6);
      line(g, [[n[0], n[1]], [n[0] + 11, n[1] + 9]], 2.4, css(CUT));
      dot(g, n[0] + 12, n[1] + 10, 4, 3, 0.7);
      fillEdge(g, CUT, 0.5, 1);
      break;
    case 'letter':
      path(g, [[f[0] - 20, f[1] - 8], [f[0] + 5, f[1] - 15], [f[0] + 13, f[1] + 1], [f[0] - 12, f[1] + 8]]);
      fillEdge(g, SNOW, 0.5, 1.3);
      for (let i = 0; i < 3; i++) line(g, [[f[0] - 14 + i * 2.6, f[1] - 5 + i * 4], [f[0] + 2 + i * 2.6, f[1] - 10 + i * 4]], 1, css(INK, 0.45));
      line(g, [[n[0], n[1] + 3], [n[0] + 5, n[1] - 9]], 2.2, css(FIRE));
      break;
    case 'flute':
      at([(n[0] + f[0]) / 2 - 4, (n[1] + f[1]) / 2 - 3], ang, () => {
        limb(g, [[-27, 0], [30, 0]], 5.4, mix(CUT, WOOD, 0.3), 0.55, 1.2);
        g.fillStyle = css(INK, 0.8);
        for (let i = 0; i < 5; i++) {
          dot(g, -4 + i * 7, -1, 1.2);
          g.fill();
        }
      });
      break;
    case 'phone':
      at(n, 0.35, () => {
        g.beginPath();
        g.roundRect(-1, -20, 13, 27, 3);
        fillEdge(g, mix(INK, STEEL, 0.2), 0.8, 1.4);
        line(g, [[9, -20], [9, -34]], 3.4, css(INK));
        g.fillStyle = css(mix(LAKE, SNOW, 0.6));
        g.fillRect(2, -16, 7, 8);
      });
      break;
    case 'logs':
      for (let i = 0; i < 4; i++) log(g, n[0] - 34 + (i % 2) * 6, n[1] - 7 - i * 11 + (i === 1 ? 2 : 0), 74, 7, mix(WOOD, GRASS, i % 2 ? 0.1 : 0.28));
      break;
    case 'rope':
      line(g, [f, n, [-26, -104], [-62, -58], [-120, -12]], 3.4, css(mix(CUT, WOOD, 0.4)));
      break;
    case 'stone':
      soft(g, [[f[0] - 18, f[1] + 2], [f[0] - 12, f[1] - 13], [f[0] + 6, f[1] - 14], [f[0] + 15, f[1] - 2], [f[0] + 9, f[1] + 10], [f[0] - 10, f[1] + 11]]);
      fillEdge(g, STONE, 0.55, 1.6);
      break;
    case 'cord':
      line(g, [n, [(n[0] + f[0]) / 2, n[1] + 9], f, [f[0] + 9, f[1] + 12]], 1.8, css(mix(CUT, SNOW, 0.3)));
      break;
    case 'moss':
      soft(g, [[f[0] - 9, f[1]], [f[0] - 3, f[1] - 9], [f[0] + 12, f[1] - 8], [f[0] + 14, f[1] + 5], [f[0], f[1] + 9]]);
      fillEdge(g, mix(PINE, GRASS, 0.5), 0.4, 1.3);
      break;
    case 'crate':
      g.beginPath();
      g.rect(n[0] - 16, n[1] - 36, 52, 38);
      fillEdge(g, CASE, 0.7, 1.8);
      break;
    case 'photo':
      at(n, 0.2, () => {
        g.beginPath();
        g.rect(0, -20, 18, 20);
        fillEdge(g, SNOW, 0.5, 1.2);
        g.fillStyle = css(mix(LAKE, FIRE, 0.4));
        g.fillRect(2.5, -17.5, 13, 12);
      });
      break;
    case 'tag':
      line(g, [[n[0], n[1]], [n[0] + 4, n[1] + 10]], 1.2, css(CUT));
      dot(g, n[0] + 5, n[1] + 14, 5.5);
      fillEdge(g, mix(CASE, INK, 0.2), 0.6, 1.2);
      break;
    case 'book':
      path(g, [[n[0] - 6, n[1] - 5], [n[0] + 14, n[1] - 12], [n[0] + 20, n[1] + 1], [n[0], n[1] + 7]]);
      fillEdge(g, mix(LAKE, INK, 0.2), 0.6, 1.4);
      break;
    case 'stick':
      line(g, [[n[0] - 4, n[1] - 6], [n[0] + 40, n[1] + 16]], 3, css(WOOD));
      break;
    default:
      break;
  }
}

/** His shadow: long and thin when the sun is low. */
export function manShadow(g: Pen, len: number, dir: number, a = 0.26): void {
  shade(g, dir * len * 0.5, 3, 26 + len * 0.55, 7.5, a);
}
