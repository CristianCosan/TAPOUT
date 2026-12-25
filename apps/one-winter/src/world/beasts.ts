// Everything that lives out here, in the same hand as the man: flat shapes, a darker edge, one soft shadow.
// Each has a way to stand, a way to move and one habit of its own. Facing right, feet at (0,0).
import { CUT, FIRE, FUR, GRASS, HARE, INK, LAKE, PINE, SNOW, WOOD, clamp, css, dot, fillEdge, lerp, limb, line, mix, path, shade, smooth, soft, type Pen, type Pt, type Rgb } from './ink.ts';
import { bend } from './man.ts';

export type Beast =
  | 'marten' | 'raven' | 'jay' | 'wolverine' | 'fox' | 'hare' | 'grouse' | 'duck' | 'beaver' | 'squirrel' | 'deer' | 'moose' | 'wolves' | 'grizzly' | 'owl' | 'lynx';

export interface Act {
  /** Seconds, for breath, ears and tails. */
  t: number;
  /** 0 standing, 1 walking, 2 running (or flying, or swimming hard). */
  gait: number;
  /** How far it has come, in drawing units, so its feet never slide. */
  gone: number;
  /** 0..1 through its habit; 0 is not doing it. */
  habit: number;
  /** White winter coat, 0..1 (hare and grouse only). */
  white?: number;
  /** Lying dead: what is left of the meat, 0..1. */
  down?: number;
  /** An arrow in it. */
  shot?: boolean;
}
/** The rules' name for an animal, and the one that is drawn for it. */
export function beastOf(species: string | undefined): Beast | null {
  if (!species) return null;
  if (species === 'fatGrouse') return 'grouse';
  return species in ROOM ? (species as Beast) : null;
}
/** Half the width and the height each needs above its feet. */
export const ROOM: Record<Beast, readonly [number, number]> = {
  marten: [90, 80], raven: [90, 90], jay: [50, 60], wolverine: [110, 90], fox: [115, 90], hare: [70, 80], grouse: [70, 80], duck: [70, 60], beaver: [110, 70], squirrel: [50, 60],
  deer: [170, 230], moose: [260, 330], wolves: [330, 130], grizzly: [260, 230], owl: [90, 100], lynx: [110, 130],
};

const DEER = mix(mix(GRASS, FIRE, 0.4), INK, 0.2), MOOSE = mix(mix(WOOD, FIRE, 0.12), INK, 0.4), REDFOX = mix(FIRE, INK, 0.1), MARTEN = mix(mix(WOOD, FIRE, 0.3), INK, 0.1), WOLVERINE = mix(mix(WOOD, FIRE, 0.1), INK, 0.46);
const wave = (t: number, per: number, ph = 0): number => Math.sin((t / per + ph) * Math.PI * 2);
/** Now and then: 0 most of the time, up to 1 for `len` seconds every `per`. */
const now = (t: number, per: number, len: number, ph = 0): number => {
  const k = (((t + ph) % per) + per) % per;
  return k < len ? Math.sin((k / len) * Math.PI) : 0;
};

interface Legs { len: number; sh: number; hh: number; w: number; foot: number; c: Rgb; step: number; hoof: boolean }
/** One leg: from the body to a foot that is planted, then swings. Front knees bend forward, hind hocks back. */
function leg(g: Pen, q: Legs, front: boolean, ph: number, gait: number, far: boolean, lift = 1): void {
  const x0 = front ? q.len / 2 : -q.len / 2, top = front ? q.sh : q.hh, p = ((ph % 1) + 1) % 1, st = q.step * (gait > 1 ? 1.5 : 1);
  let fx = x0, fy = 0;
  if (gait > 0) {
    const hold = gait > 1 ? 0.4 : 0.62;
    if (p < hold) fx += lerp(st, -st, p / hold);
    else {
      const k = (p - hold) / (1 - hold);
      fx += lerp(-st, st, smooth(k));
      fy = -Math.sin(k * Math.PI) * top * 0.24 * lift;
    }
  }
  const c = far ? mix(q.c, INK, 0.3) : q.c, a: Pt = [x0, -top], up = top * 0.54, lo = top * 0.5;
  const { j, end } = bend(a, [fx, fy], up, lo, front ? 1 : -1);
  limb(g, [a, j], q.w * 1.5, c, 0.5, 1.2);
  limb(g, [j, [end[0], end[1] - q.foot * 0.4]], q.w, c, 0.5, 1.2);
  if (q.hoof) {
    path(g, [[end[0] - q.foot * 0.5, end[1]], [end[0] - q.foot * 0.35, end[1] - q.foot * 0.8], [end[0] + q.foot * 0.35, end[1] - q.foot * 0.8], [end[0] + q.foot * 0.75, end[1]]]);
    fillEdge(g, mix(c, INK, 0.6), 0.5, 1);
  } else {
    dot(g, end[0] + q.foot * 0.3, end[1] - q.foot * 0.3, q.foot * 0.75, q.foot * 0.4);
    fillEdge(g, c, 0.5, 1.1);
  }
}
/** All four, before the body is laid over them. */
function legs(g: Pen, q: Legs, ph: readonly [number, number, number, number], gait: number): void {
  leg(g, q, false, ph[2], gait, true);
  leg(g, q, true, ph[3], gait, true);
  leg(g, q, false, ph[0], gait, false);
  leg(g, q, true, ph[1], gait, false);
}
/** The round of a hip or a shoulder: one soft line, no more. */
function haunch(g: Pen, x: number, y: number, rx: number, ry: number): void {
  g.strokeStyle = css(INK, 0.24);
  g.lineWidth = 1.7;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, x < 0 ? -1.25 : 1.9, x < 0 ? 1.25 : 4.3);
  g.stroke();
}
/** From the shoulders to the back of the head, thick to thin. */
function neck(g: Pen, a: Pt, b: Pt, wa: number, wb: number, c: Rgb): void {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, m: Pt = [lerp(a[0], b[0], 0.45), lerp(a[1], b[1], 0.45)], wm = lerp(wa, wb, 0.62);
  soft(g, [[a[0] + nx * wa * 0.5, a[1] + ny * wa * 0.5], [m[0] + nx * wm * 0.5, m[1] + ny * wm * 0.5], [b[0] + nx * wb * 0.5, b[1] + ny * wb * 0.5], [b[0] - nx * wb * 0.5, b[1] - ny * wb * 0.5], [m[0] - nx * wm * 0.5, m[1] - ny * wm * 0.5], [a[0] - nx * wa * 0.5, a[1] - ny * wa * 0.5], [a[0] - (b[0] - a[0]) * 0.16, a[1] - (b[1] - a[1]) * 0.16]]);
  fillEdge(g, c, 0.55, 1.8);
}
/** Walking feet: near hind, near front, far hind, far front. Running: the front pair and the hind pair together. */
const phases = (gone: number, stride: number, gait: number): readonly [number, number, number, number] => {
  const k = gone / stride;
  return gait > 1 ? [k, k + 0.45, k + 0.08, k + 0.53] : [k, k + 0.25, k + 0.5, k + 0.75];
};
function eye(g: Pen, x: number, y: number, r: number): void {
  dot(g, x, y, r);
  g.fillStyle = css(INK);
  g.fill();
  dot(g, x + r * 0.3, y - r * 0.4, r * 0.36);
  g.fillStyle = css(SNOW, 0.95);
  g.fill();
}
/** A shape cut by its own outline: for pale bellies, rumps, stripes. */
function inside(g: Pen, draw: () => void): void {
  g.save();
  g.clip();
  draw();
  g.restore();
}
function arrow(g: Pen, x: number, y: number, a: number, len = 46): void {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  line(g, [[0, 0], [-len, 0]], 2.6, css(mix(CUT, SNOW, 0.2)));
  path(g, [[-len, 0], [-len + 5, -5], [-len + 15, -5], [-len + 10, 0], [-len + 15, 5], [-len + 5, 5]]);
  fillEdge(g, FIRE, 0.4, 0.8);
  g.restore();
}

function deer(g: Pen, a: Act): void {
  const run = a.gait > 1, bob = a.gait ? Math.abs(wave(a.gone, 92)) * (run ? 13 : 3) : 0, graze = a.gait ? 0 : a.habit > 0 ? 0 : smooth(clamp(wave(a.t, 13) * 2.2, 0, 1));
  const q: Legs = { len: 92, sh: 84, hh: 88, w: 7.5, foot: 8, c: mix(DEER, INK, 0.08), step: 20, hoof: true }, ph = phases(a.gone, run ? 190 : 104, a.gait);
  g.save();
  g.translate(0, -bob);
  if (run) g.rotate(wave(a.gone, 190) * 0.07);
  legs(g, q, ph, a.gait);
  // Tail: up like a flag when it goes.
  const flag = run || a.habit > 0.2;
  soft(g, flag ? [[-60, -106], [-74, -132], [-68, -142], [-54, -120]] : [[-60, -108], [-70, -100], [-70, -84], [-60, -90]]);
  fillEdge(g, flag ? SNOW : DEER, 0.45, 1.3);
  soft(g, [[-62, -112], [-40, -121], [0, -114], [36, -118], [58, -112], [62, -92], [50, -72], [20, -68], [-18, -74], [-46, -72], [-64, -88]]);
  fillEdge(g, DEER, 0.6, 1.9);
  inside(g, () => {
    g.fillStyle = css(mix(DEER, SNOW, 0.45));
    soft(g, [[-60, -64], [-20, -80], [30, -76], [70, -88], [70, -50], [-60, -50]]);
    g.fill();
    g.fillStyle = css(SNOW, 0.75);
    dot(g, -64, -98, 9, 15);
    g.fill();
    g.fillStyle = css(INK, 0.13);
    path(g, [[-70, -130], [70, -130], [66, -110], [0, -106], [-66, -106]]);
    g.fill();
  });
  haunch(g, -44, -92, 15, 20);
  haunch(g, 44, -92, 12, 18);
  // Neck and head: down in the grass, or up and listening.
  const up = lerp(1, 0, graze), hx = lerp(106, 86, up), hy = lerp(-18, -168, up);
  neck(g, [44, -102], [hx - 8, hy + 1], 34, 17, DEER);
  g.fillStyle = css(mix(DEER, SNOW, 0.45));
  dot(g, lerp(64, hx - 6, 0.6), lerp(-96, hy + 6, 0.55), 5, 11, lerp(-0.6, 0.35, up));
  g.fill();
  g.save();
  g.translate(hx - 6, hy);
  g.rotate(lerp(1.15, 0.12, up));
  const flick = now(a.t, 4.7, 0.5) * 0.5;
  for (const s of [0, 1]) {
    g.save();
    g.translate(-4 + s * 5, -7);
    g.rotate(-0.75 + s * 0.35 + flick * (s ? 1 : -0.3));
    soft(g, [[0, 2], [-3, -10], [0, -23], [6, -11], [5, 1]]);
    fillEdge(g, s ? DEER : mix(DEER, INK, 0.25), 0.5, 1.2);
    g.restore();
  }
  // Two short points a side: a young one.
  for (const s of [0, 1]) {
    g.strokeStyle = css(mix(s ? CUT : WOOD, INK, 0.18));
    g.lineWidth = 3.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(1 + s * 4, -8);
    g.quadraticCurveTo(-8 + s * 5, -30, 6 + s * 6, -44);
    g.moveTo(-3 + s * 5, -26);
    g.lineTo(-11 + s * 5, -37);
    g.stroke();
  }
  soft(g, [[-10, -8], [2, -13], [16, -8], [33, 0], [35, 7], [24, 10], [6, 10], [-9, 6]]);
  fillEdge(g, DEER, 0.6, 1.7);
  g.fillStyle = css(mix(DEER, SNOW, 0.55));
  dot(g, 24, 6.5, 9, 3.4, 0.1);
  g.fill();
  dot(g, 34, 2, 3.4, 3);
  g.fillStyle = css(INK);
  g.fill();
  eye(g, 8, -3, 2.8);
  g.restore();
  if (a.shot) arrow(g, -8, -92, 0.5);
  g.restore();
}

function moose(g: Pen, a: Act): void {
  const run = a.gait > 1, bob = a.gait ? Math.abs(wave(a.gone, 170)) * (run ? 11 : 4) : 0, turn = a.habit > 0 ? smooth(Math.min(1, a.habit * 4)) : 0;
  const q: Legs = { len: 132, sh: 146, hh: 138, w: 10, foot: 13, c: mix(MOOSE, CUT, 0.2), step: 33, hoof: true }, ph = phases(a.gone, run ? 300 : 176, a.gait);
  g.save();
  g.translate(0, -bob);
  legs(g, q, ph, a.gait);
  soft(g, [[-92, -188], [-66, -200], [-20, -194], [34, -222], [66, -214], [88, -184], [84, -142], [54, -118], [4, -124], [-44, -128], [-86, -142], [-100, -166]]);
  fillEdge(g, MOOSE, 0.65, 2.1);
  inside(g, () => {
    g.fillStyle = css(INK, 0.2);
    soft(g, [[-100, -150], [-40, -148], [20, -146], [90, -156], [90, -110], [-100, -110]]);
    g.fill();
    g.fillStyle = css(mix(MOOSE, SNOW, 0.12));
    soft(g, [[0, -200], [34, -226], [70, -218], [80, -196], [40, -196]]);
    g.fill();
  });
  haunch(g, -66, -156, 22, 28);
  haunch(g, 64, -158, 19, 28);
  // The head: long as a boot, a bell of hair under the chin.
  const nod = wave(a.t, 6) * 2 + now(a.t, 11, 2.6) * 34 * (a.gait || turn ? 0 : 1);
  g.save();
  g.translate(88, -196 + nod * 0.5);
  soft(g, [[-40, -18], [-6, -20], [20, -8], [14, 22], [-14, 34], [-44, 32]]);
  fillEdge(g, MOOSE, 0.55, 1.8);
  g.rotate((nod * Math.PI) / 260 + 0.16 - turn * 0.24);
  soft(g, [[8, 20], [18, 24], [20, 50], [12, 56], [8, 40]]);
  fillEdge(g, mix(MOOSE, INK, 0.15), 0.5, 1.4);
  // Antlers: two shovels held out to the sky.
  for (const s of [0, 1]) {
    g.save();
    g.translate(2 + s * 6, -16);
    g.scale(s ? 1 : -0.86, 1);
    path(g, [[0, 4], [14, -8], [34, -14], [64, -46], [58, -26], [76, -36], [68, -16], [82, -20], [66, -2], [40, 6], [16, 2], [4, 9]]);
    fillEdge(g, s ? mix(CUT, GRASS, 0.45) : mix(mix(CUT, GRASS, 0.45), INK, 0.25), 0.55, 1.6);
    g.restore();
  }
  soft(g, [[-4, -18], [-14, -30], [-4, -36], [8, -20]]);
  fillEdge(g, mix(MOOSE, INK, 0.12), 0.5, 1.4);
  soft(g, [[-14, -14], [12, -20], [40, -8], [66, 6], [72, 22], [60, 30], [42, 24], [14, 20], [-12, 16]]);
  fillEdge(g, MOOSE, 0.6, 2);
  g.fillStyle = css(mix(MOOSE, SNOW, 0.2));
  soft(g, [[48, 4], [66, 8], [70, 22], [58, 26], [46, 18]]);
  g.fill();
  dot(g, 62, 13, 3, 2);
  g.fillStyle = css(INK, 0.9);
  g.fill();
  eye(g, 16, -6, 2.8);
  g.restore();
  if (a.shot) arrow(g, 10, -170, 0.5);
  g.restore();
}

/** Small and long: marten, wolverine, fox share the bones; the rest is their own. */
function hunter(g: Pen, kind: 'marten' | 'wolverine' | 'fox', a: Act): void {
  const K = {
    marten: { len: 34, sh: 14, hh: 15, w: 4.4, foot: 6, step: 8, c: MARTEN, d: 8.5, neck: 15, tail: 34, stride: 60 },
    wolverine: { len: 58, sh: 25, hh: 28, w: 9, foot: 10, step: 12, c: WOLVERINE, d: 17, neck: 15, tail: 28, stride: 74 },
    fox: { len: 46, sh: 30, hh: 31, w: 5, foot: 6, step: 12, c: REDFOX, d: 10, neck: 18, tail: 50, stride: 62 },
  }[kind];
  const run = a.gait > 1, ph = phases(a.gone, run ? K.stride * 1.7 : K.stride, a.gait), hop = run ? Math.abs(wave(a.gone, K.stride * 1.7)) : 0, arch = kind === 'marten' ? 5 + hop * 13 : kind === 'wolverine' ? 7 + hop * 6 : hop * 5;
  const q: Legs = { len: K.len, sh: K.sh, hh: K.hh, w: K.w, foot: K.foot, c: kind === 'fox' ? mix(INK, REDFOX, 0.18) : mix(K.c, INK, 0.4), step: K.step, hoof: false };
  g.save();
  g.translate(0, -hop * (kind === 'marten' ? 11 : 6));
  const tail = wave(a.t, 2.4) * 4 + (kind === 'fox' && !a.gait ? now(a.t, 5.5, 1.2) * 10 : 0), hx = -K.len / 2, hy = -K.hh - K.d * 0.7;
  if (kind === 'fox') {
    soft(g, [[hx - 2, hy + 2], [hx - 18, hy - 6 + tail * 0.4], [hx - K.tail, hy + 8 - tail], [hx - K.tail - 11, hy + 16 - tail], [hx - K.tail + 4, hy + 20 - tail * 0.6], [hx - 12, hy + 14]]);
    fillEdge(g, K.c, 0.55, 1.5);
    inside(g, () => {
      dot(g, hx - K.tail - 3, hy + 14 - tail, 14, 11);
      g.fillStyle = css(SNOW, 0.95);
      g.fill();
    });
  } else {
    const wide = kind === 'marten' ? 5.6 : 8;
    soft(g, [[hx, hy], [hx - K.tail * 0.5, hy - wide + tail * 0.4], [hx - K.tail, hy + 2 - tail], [hx - K.tail - 4, hy + 8 - tail], [hx - K.tail * 0.5, hy + wide + 3], [hx, hy + 9]]);
    fillEdge(g, mix(K.c, INK, 0.3), 0.5, 1.4);
  }
  legs(g, q, ph, a.gait);
  const top = (x: number, y: number): Pt => [x, y - arch * Math.max(0, 1 - Math.abs(x) / (K.len * 0.75))];
  soft(g, [[hx - K.d * 0.8, -K.hh - K.d * 0.2], top(hx * 0.7, -K.hh - K.d * 0.95), top(0, -K.sh - K.d * 0.9), top(-hx * 0.8, -K.sh - K.d * 0.9), [-hx + K.d * 0.8, -K.sh - K.d * 0.4], [-hx + K.d * 0.5, -K.sh + K.d * 0.55], [0, -K.sh + K.d * 0.55 - arch * 0.4], [hx * 0.9, -K.hh + K.d * 0.6]]);
  fillEdge(g, K.c, 0.6, 1.7);
  inside(g, () => {
    if (kind === 'wolverine') {
      // The pale band from shoulder to tail.
      line(g, [[-hx + 4, -K.sh - 4], [0, -K.sh - 6 - arch * 0.7], [hx * 0.7, -K.hh - 3], [hx - 12, -K.hh - 7]], 8, css(mix(CUT, WOOD, 0.45), 0.9));
    } else {
      g.fillStyle = css(kind === 'fox' ? SNOW : mix(K.c, SNOW, 0.2), kind === 'fox' ? 0.85 : 0.6);
      dot(g, 4, -K.sh + K.d * 0.6, K.len * 0.7, K.d * 0.45);
      g.fill();
    }
  });
  // Neck and head, up on its toes when it looks at you.
  const alert = a.habit > 0 ? 1 : now(a.t, 6.3, 2.4), nx = -hx + K.d * 0.5, hup = K.sh + K.d * 0.6 + (kind === 'wolverine' ? 2 : 12) * alert + (kind === 'fox' ? 10 : 4), hxx = nx + K.neck * (1 - alert * 0.35);
  limb(g, [[nx - K.d * 0.5, -K.sh - K.d * 0.2], [hxx - 3, -hup]], kind === 'wolverine' ? 22 : kind === 'fox' ? 13 : 10, K.c, 0.5, 1.3);
  if (kind !== 'wolverine') {
    dot(g, lerp(nx, hxx, 0.45), -lerp(K.sh, hup, 0.42), kind === 'fox' ? 6 : 4.4, kind === 'fox' ? 9 : 7, -0.5);
    g.fillStyle = css(kind === 'fox' ? SNOW : mix(FIRE, SNOW, 0.45), 0.95);
    g.fill();
  }
  g.save();
  g.translate(hxx, -hup);
  g.rotate(a.habit > 0 ? wave(a.t, 1.1) * 0.12 : 0.08);
  const s = kind === 'marten' ? 0.62 : kind === 'wolverine' ? 1.06 : 0.86;
  g.scale(s, s);
  for (const e of [0, 1]) {
    if (kind === 'fox') path(g, [[-9 + e * 9, -8], [-7 + e * 9, -27], [4 + e * 7, -11]]);
    else dot(g, -5 + e * 9, -11, 5.5, 6);
    fillEdge(g, e ? K.c : mix(K.c, INK, 0.3), 0.5, 1.3);
  }
  if (kind === 'fox') soft(g, [[-13, -6], [-4, -14], [10, -10], [28, 2], [29, 6], [12, 10], [-6, 9], [-14, 3]]);
  else soft(g, [[-14, -4], [-6, -14], [10, -12], [22, -1], [22, 5], [8, 10], [-9, 9]]);
  fillEdge(g, K.c, 0.6, 1.6);
  if (kind === 'fox') {
    g.fillStyle = css(SNOW, 0.95);
    soft(g, [[-6, 4], [8, 3], [27, 5], [12, 10], [-4, 9]]);
    g.fill();
  } else if (kind === 'wolverine') {
    g.fillStyle = css(mix(CUT, WOOD, 0.45), 0.8);
    soft(g, [[-10, -8], [2, -13], [8, -9], [-2, -4], [-10, -2]]);
    g.fill();
  }
  dot(g, kind === 'fox' ? 28 : 21, 2.6, 3.2, 2.7);
  g.fillStyle = css(INK);
  g.fill();
  eye(g, 6, -3.4, 2.7);
  g.restore();
  if (a.shot) arrow(g, 0, -K.sh - 4, 0.5, 40);
  g.restore();
}

/** The great grey: a barrel with a face like a dish, and it only ever turns the face. */
function owl(g: Pen, a: Act): void {
  const c = mix(STONEGREY, WOOD, 0.22), pale = mix(c, SNOW, 0.55), fly = a.gait > 0, turn = fly ? 0 : a.habit > 0 ? wave(a.habit, 1) * 0.9 : wave(a.t, 11) * 0.55, blink = now(a.t, 6.5, 0.24);
  if (fly) {
    soft(g, [[-30, -10], [-12, -20], [12, -20], [20, -12], [8, -4], [-16, -4]]);
    fillEdge(g, c, 0.6, 1.4);
    wings(g, -2, -14, 52, 36, c, a.t, 0.9);
    dot(g, 18, -15, 9, 9);
    fillEdge(g, pale, 0.5, 1.2);
    return;
  }
  path(g, [[-9, -10], [-13, 14], [-3, 16], [3, -6]]);
  fillEdge(g, mix(c, INK, 0.22), 0.55, 1.3);
  soft(g, [[-19, -8], [-21, -34], [-13, -54], [4, -58], [17, -48], [19, -24], [13, -5], [-4, 0]]);
  fillEdge(g, c, 0.6, 1.6);
  inside(g, () => {
    for (let i = 0; i < 16; i++) line(g, [[-15 + (i % 5) * 7.5, -44 + Math.floor(i / 5) * 13], [-14 + (i % 5) * 7.5, -36 + Math.floor(i / 5) * 13]], 1.8, css(INK, 0.3));
  });
  const x = 1 + turn * 9, w = 19 - Math.abs(turn) * 5;
  dot(g, x, -62, w, 18);
  fillEdge(g, mix(c, SNOW, 0.18), 0.6, 1.6);
  for (const [r, k] of [[15, 0.3], [11, 0.24], [7, 0.2]] as const) for (const s of [-1, 1]) {
    g.strokeStyle = css(INK, k);
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(x + s * w * 0.42 + turn * 2, -62, r * 0.52, r * 0.72, 0, 0, 6.283);
    g.stroke();
  }
  for (const s of [-1, 1]) {
    const ex = x + s * w * 0.4 + turn * 3;
    dot(g, ex, -64, 3.7, 3.7 * (1 - blink * 0.92));
    g.fillStyle = css(mix(FIRE, SNOW, 0.45));
    g.fill();
    dot(g, ex + turn, -64, 1.8, 1.8 * (1 - blink * 0.92));
    g.fillStyle = css(INK);
    g.fill();
  }
  path(g, [[x + turn * 4 - 2.4, -59], [x + turn * 4 + 2.4, -59], [x + turn * 4, -52]]);
  fillEdge(g, mix(FIRE, SNOW, 0.35), 0.5, 0.9);
  // The white bow tie.
  for (const s of [-1, 1]) line(g, [[x + turn * 3, -49], [x + turn * 3 + s * 7, -47]], 3, css(SNOW, 0.9));
  for (const s of [-5, 5]) line(g, [[s, -3], [s, 2]], 3.4, css(mix(INK, c, 0.4)));
}
/** Sitting with its feet together: all legs, ruff and ear tufts. */
function lynx(g: Pen, a: Act): void {
  const c = mix(mix(mix(WOOD, GRASS, 0.55), INK, 0.12), SNOW, (a.white ?? 0) * 0.2), dark = mix(c, INK, 0.3), blink = now(a.t, 5.2, 0.22), ear = now(a.t, 3.7, 0.3) * 0.35, gait = a.gait;
  if (gait) legs(g, { len: 62, sh: 58, hh: 62, w: 9, foot: 11, c, step: 21, hoof: false }, phases(a.gone, 74, gait), gait);
  const up = gait ? 0 : 1;
  if (up) {
    path(g, [[-33, -13], [-48, -15], [-49, -7], [-33, -5]]);
    fillEdge(g, dark, 0.55, 1.2);
    soft(g, [[-38, 0], [-41, -24], [-29, -45], [-8, -49], [6, -26], [2, 0]]);
    fillEdge(g, c, 0.6, 1.6);
    haunch(g, -20, -17, 17, 18);
    soft(g, [[-22, -36], [-10, -64], [8, -80], [23, -74], [25, -48], [21, -24], [6, -16], [-12, -20]]);
    fillEdge(g, c, 0.6, 1.6);
    for (const k of [0, 1]) {
      limb(g, [[12 + k * 9, -42], [13 + k * 9, -20], [14 + k * 9, -4]], 10, k ? c : mix(c, INK, 0.2), 0.5, 1.3);
      dot(g, 18 + k * 9, -4, 8, 4.6);
      fillEdge(g, k ? c : mix(c, INK, 0.2), 0.5, 1.2);
    }
    dot(g, -4, -4, 13, 4.8);
    fillEdge(g, c, 0.5, 1.2);
  } else {
    soft(g, [[-42, -58], [-34, -78], [0, -76], [32, -82], [42, -64], [34, -48], [0, -44], [-34, -46]]);
    fillEdge(g, c, 0.6, 1.6);
    path(g, [[-40, -68], [-56, -66], [-54, -58], [-40, -58]]);
    fillEdge(g, dark, 0.55, 1.2);
  }
  const spots: Pt[] = up ? [[-29, -30], [-20, -38], [-12, -28], [-27, -16], [-4, -54], [4, -62], [-2, -40], [8, -46]] : [[-30, -66], [-18, -60], [-6, -68], [8, -60], [20, -68], [-24, -54], [2, -54]];
  for (const [x, y] of spots) {
    dot(g, x, y, 2.2, 1.7);
    g.fillStyle = css(INK, 0.24);
    g.fill();
  }
  const hx = up ? 20 : 48, hy = up ? -90 : -86;
  for (const s of [-1, 1]) {
    g.save();
    g.translate(hx - 1 + s * 9, hy - 11);
    g.rotate(s * (0.2 + (s > 0 ? ear : 0)));
    path(g, [[-6, 3], [-1, -15], [6, 3]]);
    fillEdge(g, s > 0 ? c : dark, 0.55, 1.2);
    line(g, [[-1, -13], [-1.6, -25]], 2, css(INK, 0.9));
    g.restore();
  }
  // The ruff, then the face in it.
  soft(g, [[hx - 17, hy - 8], [hx - 4, hy - 16], [hx + 13, hy - 12], [hx + 19, hy], [hx + 15, hy + 15], [hx + 5, hy + 12], [hx - 6, hy + 18], [hx - 17, hy + 11]]);
  fillEdge(g, mix(c, SNOW, 0.2), 0.55, 1.6);
  for (const s of [-1, 1]) line(g, [[hx + 2 + s * 13, hy + 4], [hx + 1 + s * 11, hy + 13]], 2.2, css(INK, 0.6));
  soft(g, [[hx - 6, hy + 2], [hx + 3, hy - 2], [hx + 12, hy + 2], [hx + 11, hy + 9], [hx + 3, hy + 11], [hx - 5, hy + 9]]);
  g.fillStyle = css(SNOW, 0.9);
  g.fill();
  for (const s of [-1, 1]) {
    dot(g, hx + 3 + s * 6.4, hy - 3, 3, 2.7 * (1 - blink * 0.9));
    g.fillStyle = css(mix(FIRE, SNOW, 0.42));
    g.fill();
    dot(g, hx + 3.6 + s * 6.4, hy - 3, 1.2, 2.3 * (1 - blink * 0.9));
    g.fillStyle = css(INK);
    g.fill();
  }
  path(g, [[hx + 0.6, hy + 2.4], [hx + 6, hy + 2.4], [hx + 3.4, hy + 5.6]]);
  fillEdge(g, mix(FIRE, INK, 0.4), 0.5, 0.8);
}

function hare(g: Pen, a: Act): void {
  const c = mix(HARE, SNOW, (a.white ?? 0) * 0.94), run = a.gait > 1, k = ((a.gone / 96) % 1 + 1) % 1, air = run ? Math.sin(k * Math.PI) : 0, low = a.gait || a.habit > 0 ? 0 : now(a.t, 7, 3);
  g.save();
  g.translate(0, -air * 24);
  g.rotate(run ? lerp(-0.26, 0.24, k) : 0);
  // The long hind foot, folded under it or thrown out behind.
  limb(g, run ? [[-12, -14], [-26 - air * 16, -8], [-34 - air * 18, -3]] : [[-10, -12], [-20, -4], [2, -2]], 7, mix(c, INK, 0.14), 0.45, 1.2);
  limb(g, run ? [[14, -14], [28 + air * 12, -4]] : [[14, -14], [15, -2]], 5, mix(c, INK, 0.14), 0.45, 1.1);
  dot(g, -27, -17, 6.5, 5.5);
  fillEdge(g, SNOW, 0.35, 1.2);
  soft(g, [[-28, -14], [-24, -32], [-8, -37], [10, -31], [20, -22], [17, -8], [0, -4], [-20, -4]]);
  fillEdge(g, c, 0.55, 1.6);
  const hx = lerp(19, 24, low), hy = lerp(-34, -18, low), ear = run ? 1.0 : 0.18 + now(a.t, 3.4, 0.4) * 0.3;
  for (const e of [0, 1]) {
    g.save();
    g.translate(hx - 4 + e * 3, hy - 6);
    g.rotate(-ear - (e ? 0 : 0.22));
    soft(g, [[-3, 1], [-4, -13], [0, -27], [4, -13], [3, 1]]);
    fillEdge(g, e ? c : mix(c, INK, 0.2), 0.5, 1.2);
    dot(g, 0, -23, 2, 3.4);
    g.fillStyle = css(INK, 0.75);
    g.fill();
    g.restore();
  }
  soft(g, [[hx - 10, hy + 2], [hx - 5, hy - 9], [hx + 6, hy - 7], [hx + 12, hy + 1], [hx + 5, hy + 8], [hx - 6, hy + 8]]);
  fillEdge(g, c, 0.55, 1.5);
  eye(g, hx + 2.6, hy - 1.6, 2.5);
  dot(g, hx + 11, hy + 0.4, 1.5);
  g.fillStyle = css(mix(FIRE, INK, 0.3));
  g.fill();
  g.restore();
}

function squirrel(g: Pen, a: Act): void {
  const c = mix(FIRE, WOOD, 0.45), run = a.gait > 0, hop = run ? Math.abs(wave(a.gone, 44)) : 0, tw = wave(a.t, 0.9) * 2 + now(a.t, 2.6, 0.5) * 6;
  g.save();
  g.translate(0, -hop * 7);
  soft(g, run ? [[-9, -9], [-22, -16], [-36, -12 + tw * 0.4], [-38, -5], [-22, -5]] : [[-7, -5], [-17, -12], [-19 - tw * 0.4, -28], [-9 - tw, -37], [-5, -26], [-6, -12]]);
  fillEdge(g, mix(c, SNOW, 0.12), 0.5, 1.3);
  const sit = run ? 0 : 1;
  soft(g, sit ? [[-8, 0], [-9, -12], [-2, -21], [6, -18], [7, -6], [4, 0]] : [[-11, -4], [-8, -12], [4, -13], [11, -9], [9, -3]]);
  fillEdge(g, c, 0.55, 1.4);
  g.fillStyle = css(SNOW, 0.85);
  dot(g, sit ? 4 : 2, sit ? -10 : -4.4, sit ? 2.6 : 7, sit ? 6 : 1.8);
  g.fill();
  const hx = sit ? 5 : 13, hy = sit ? -24 : -12;
  for (const e of [0, 1]) line(g, [[hx - 4 + e * 3, hy - 4], [hx - 5 + e * 3, hy - 10]], 2.4, css(mix(c, INK, 0.3)));
  soft(g, [[hx - 6, hy], [hx - 2, hy - 6], [hx + 5, hy - 3], [hx + 8, hy + 1], [hx + 2, hy + 4], [hx - 4, hy + 4]]);
  fillEdge(g, c, 0.55, 1.3);
  eye(g, hx + 1.6, hy - 1.2, 1.7);
  limb(g, sit ? [[3, -14], [9, -16 + wave(a.t, 0.35) * (a.habit > 0 ? 2 : 0)]] : [[8, -5], [11, 0]], 2.6, c, 0.45, 0.9);
  limb(g, sit ? [[-4, -3], [5, -1]] : [[-7, -4], [-10, 0]], 3.6, c, 0.45, 0.9);
  g.restore();
}

/** A bird in the air: two wings that beat, seen from the side. */
function wings(g: Pen, x: number, y: number, len: number, w: number, c: Rgb, t: number, rate: number): void {
  const k = Math.sin(t * rate * Math.PI * 2);
  for (const far of [1, 0]) {
    const up = (k - far * 0.18) * len, col = far ? mix(c, INK, 0.35) : c;
    path(g, [[x - w * 0.5, y], [x - w * 0.9, y - up * 0.6], [x - w * 0.55, y - up], [x + w * 0.05, y - up * 0.86], [x + w * 0.5, y - 1]]);
    fillEdge(g, col, 0.5, 1.3);
  }
}
function raven(g: Pen, a: Act): void {
  const c = mix(INK, LAKE, 0.16), fly = a.gait > 0, tilt = a.habit > 0 ? Math.sin(clamp(a.habit * 1.6, 0, 1) * Math.PI) * 0.62 : now(a.t, 9, 1.8) * 0.3, croak = now(a.t, 13, 0.9);
  if (fly) {
    soft(g, [[-34, -8], [-18, -15], [8, -16], [22, -10], [10, -4], [-16, -5]]);
    fillEdge(g, c, 0.75, 1.4);
    path(g, [[-28, -11], [-50, -14], [-48, -7], [-28, -6]]);
    fillEdge(g, c, 0.75, 1.3);
    soft(g, [[14, -16], [26, -17], [32, -11], [26, -6], [14, -6]]);
    fillEdge(g, c, 0.75, 1.3);
    path(g, [[30, -14], [44, -10], [30, -8]]);
    fillEdge(g, mix(INK, SNOW, 0.12), 0.7, 1);
    eye(g, 26, -12.4, 1.5);
    wings(g, -2, -12, 44, 30, c, a.t, 1.7);
    return;
  }
  for (const s of [-3, 4]) line(g, [[s, -9], [s + 1, 0]], 2.2, css(mix(INK, SNOW, 0.2)));
  path(g, [[-14, -16], [-38, 2], [-31, 7], [-8, -8]]);
  fillEdge(g, c, 0.75, 1.3);
  soft(g, [[-18, -12], [-13, -27], [0, -36], [13, -33], [14, -20], [4, -9], [-8, -7]]);
  fillEdge(g, c, 0.75, 1.6);
  soft(g, [[-20, -8], [-14, -25], [0, -29], [2, -18], [-9, -9], [-24, 0]]);
  fillEdge(g, mix(c, INK, 0.35), 0.5, 1.2);
  line(g, [[-10, -24], [-2, -26]], 1.6, css(SNOW, 0.22));
  g.save();
  g.translate(9, -38);
  g.rotate(tilt - croak * 0.3);
  soft(g, [[-10, 6], [-9, -6], [1, -12], [11, -7], [11, 2], [2, 8]]);
  fillEdge(g, c, 0.75, 1.5);
  path(g, [[9, -7], [27, -1 - croak * 4], [10, 1 - croak]]);
  fillEdge(g, mix(INK, SNOW, 0.14), 0.7, 1.1);
  if (croak > 0.1) {
    path(g, [[9, 1], [23, 3 + croak * 5], [8, 4]]);
    fillEdge(g, mix(INK, SNOW, 0.14), 0.7, 1);
  }
  eye(g, 3.6, -3.6, 2.1);
  // The shaggy throat.
  for (let i = 0; i < 3; i++) line(g, [[2 + i * 3, 5], [3 + i * 3, 11 + croak * 3]], 1.6, css(c));
  g.restore();
}
function jay(g: Pen, a: Act): void {
  const c = mix(STONEGREY, LAKE, 0.12), pale = mix(SNOW, GRASS, 0.12), fly = a.gait > 0;
  if (fly) {
    path(g, [[-9, -8], [-26, -10], [-26, -5], [-9, -4]]);
    fillEdge(g, mix(c, INK, 0.2), 0.55, 1.1);
    soft(g, [[-13, -7], [-3, -12], [8, -11], [13, -7], [4, -3], [-8, -3]]);
    fillEdge(g, pale, 0.5, 1.2);
    path(g, [[13, -9], [19, -7], [13, -5.4]]);
    fillEdge(g, INK, 0.5, 0.8);
    eye(g, 9, -8.4, 1.3);
    wings(g, 0, -8, 21, 15, c, a.t, 3.2);
    return;
  }
  const hop = now(a.t, 3.1, 0.35) * 4, tip = now(a.t, 5.3, 0.8) * 0.4 + (a.habit > 0 ? wave(a.t, 0.8) * 0.18 : 0);
  g.save();
  g.translate(0, -hop);
  for (const s of [-1, 3]) line(g, [[s, -5], [s + 1, hop]], 1.4, css(INK));
  path(g, [[-7, -11], [-25, -4], [-23, 1], [-5, -6]]);
  fillEdge(g, mix(c, INK, 0.28), 0.55, 1.1);
  soft(g, [[-10, -8], [-7, -16], [2, -21], [9, -17], [9, -9], [2, -4], [-6, -4]]);
  fillEdge(g, pale, 0.55, 1.3);
  soft(g, [[-12, -6], [-8, -16], [1, -17], [2, -10], [-6, -4]]);
  fillEdge(g, c, 0.5, 1.1);
  g.save();
  g.translate(6, -21);
  g.rotate(tip);
  soft(g, [[-7, 3], [-6, -5], [1, -8], [7, -4], [6, 3], [0, 6]]);
  fillEdge(g, pale, 0.55, 1.3);
  soft(g, [[-7, 3], [-7, -4], [-1, -8], [0, -3], [-3, 3]]);
  fillEdge(g, mix(INK, c, 0.3), 0.4, 1);
  path(g, [[6, -3], [12, -0.6], [6, 1.4]]);
  fillEdge(g, INK, 0.5, 0.8);
  eye(g, 2.6, -1.6, 1.5);
  g.restore();
  g.restore();
}
const STONEGREY = mix(SNOW, INK, 0.42);

function grouse(g: Pen, a: Act): void {
  const c = mix(mix(WOOD, GRASS, 0.4), SNOW, (a.white ?? 0) * 0.1), fly = a.gait > 1, fan = a.habit > 0 ? smooth(Math.min(1, a.habit * 5)) : 0, step = a.gait === 1;
  g.save();
  if (fly) g.rotate(-0.25);
  else for (const s of [0, 1]) {
    const k = step ? wave(a.gone, 26, s * 0.5) * 5 : 0;
    line(g, [[-2 + s * 5, -9], [-1 + s * 5 + k, 0]], 2, css(mix(WOOD, INK, 0.4)));
  }
  // The tail: folded, or a fan he is very proud of.
  for (let i = -3; i <= 3; i++) {
    g.save();
    g.translate(-14, -15);
    g.rotate(-0.12 + fan * 0.95 + i * (0.05 + fan * 0.22));
    path(g, [[2, -3], [-24, -5], [-27, 0], [-24, 5], [2, 3]]);
    fillEdge(g, i % 2 ? c : mix(c, INK, 0.2), 0.45, 1);
    line(g, [[-22, -4], [-22, 4]], 2.4, css(INK, 0.6));
    g.restore();
  }
  soft(g, [[-18, -12], [-14, -26], [2, -30], [15, -24], [16, -13], [4, -6], [-10, -6]]);
  fillEdge(g, c, 0.55, 1.5);
  inside(g, () => {
    for (let i = 0; i < 9; i++) {
      dot(g, -12 + (i % 5) * 6, -22 + Math.floor(i / 5) * 8, 2, 1.4);
      g.fillStyle = css(SNOW, 0.6);
      g.fill();
    }
  });
  if (fly) wings(g, 0, -22, 30, 24, mix(c, INK, 0.12), a.t, 6);
  const bob = step ? wave(a.gone, 13) * 2 : 0, hx = 16 + bob, hy = -36 - fan * 3;
  limb(g, [[9, -22], [hx, hy]], 8, c, 0.5, 1.2);
  soft(g, [[hx - 6, hy + 3], [hx - 4, hy - 7], [hx + 3, hy - 7], [hx + 7, hy - 1], [hx + 1, hy + 5]]);
  fillEdge(g, c, 0.55, 1.3);
  path(g, [[hx + 6, hy - 3], [hx + 12, hy], [hx + 5, hy + 1.6]]);
  fillEdge(g, mix(INK, SNOW, 0.2), 0.5, 0.8);
  line(g, [[hx - 1, hy - 5], [hx + 3, hy - 4.6]], 2, css(FIRE));
  eye(g, hx + 2, hy - 1.8, 1.6);
  g.restore();
}

/** On the water: everything under the line is water, so it is only drawn down to it. */
function duck(g: Pen, a: Act): void {
  const c = mix(WOOD, GRASS, 0.3), fly = a.gait > 1, dive = a.habit > 0.1 && a.habit < 0.9, bob = wave(a.t, 2.6) * 1.2;
  if (fly) {
    soft(g, [[-22, -9], [-6, -15], [12, -13], [20, -9], [8, -4], [-10, -4]]);
    fillEdge(g, c, 0.55, 1.4);
    limb(g, [[14, -10], [30, -12]], 5.5, mix(PINE, INK, 0.2), 0.5, 1);
    soft(g, [[27, -9], [28, -16], [36, -17], [41, -12], [36, -8]]);
    fillEdge(g, mix(PINE, INK, 0.1), 0.55, 1.2);
    path(g, [[40, -14], [49, -11], [40, -9]]);
    fillEdge(g, mix(CUT, FIRE, 0.5), 0.5, 0.9);
    wings(g, -2, -10, 30, 22, mix(c, SNOW, 0.12), a.t, 4.5);
    return;
  }
  g.save();
  g.beginPath();
  g.rect(-70, -70, 140, 70);
  g.clip();
  g.translate(0, bob);
  if (dive) {
    path(g, [[-12, 4], [-8, -14], [0, -22], [6, -14], [12, 4]]);
    fillEdge(g, c, 0.55, 1.4);
    path(g, [[-3, -16], [1, -29], [6, -15]]);
    fillEdge(g, SNOW, 0.5, 1.1);
  } else {
    path(g, [[-22, -8], [-34, -16], [-24, -2]]);
    fillEdge(g, SNOW, 0.5, 1.2);
    soft(g, [[-27, 2], [-26, -10], [-8, -16], [14, -13], [22, -4], [18, 5], [-14, 6]]);
    fillEdge(g, c, 0.55, 1.5);
    soft(g, [[-20, -4], [-16, -12], [2, -13], [9, -7], [-2, -2]]);
    fillEdge(g, mix(c, INK, 0.25), 0.45, 1.1);
    line(g, [[-6, -5], [3, -6]], 3, css(mix(LAKE, SNOW, 0.5)));
    limb(g, [[15, -8], [18, -20]], 7, mix(PINE, INK, 0.2), 0.5, 1.1);
    line(g, [[13, -12], [20, -13]], 2, css(SNOW));
    soft(g, [[12, -19], [14, -28], [22, -29], [28, -23], [24, -17], [16, -16]]);
    fillEdge(g, mix(PINE, INK, 0.1), 0.55, 1.3);
    path(g, [[26, -25], [36, -21], [26, -18.6]]);
    fillEdge(g, mix(CUT, FIRE, 0.5), 0.5, 1);
    eye(g, 22, -24, 1.6);
  }
  g.restore();
  g.strokeStyle = css(SNOW, 0.5);
  g.lineWidth = 1.6;
  dot(g, 0, 1, dive ? 20 + wave(a.t, 1) * 4 : 32, 3.6);
  g.stroke();
}
function beaver(g: Pen, a: Act): void {
  const c = mix(WOOD, FIRE, 0.12);
  if (a.gait === 0 && a.habit <= 0 && a.down === undefined) {
    // On the bank, upright over something it is chewing.
    path(g, [[-14, -4], [-44, -1], [-47, 5], [-12, 4]]);
    fillEdge(g, mix(c, INK, 0.45), 0.5, 1.3);
    soft(g, [[-20, 2], [-22, -22], [-8, -42], [10, -40], [18, -20], [14, 2]]);
    fillEdge(g, c, 0.55, 1.7);
    soft(g, [[2, -38], [8, -54], [22, -54], [32, -42], [22, -34], [8, -32]]);
    fillEdge(g, c, 0.55, 1.6);
    dot(g, 10, -53, 3.6);
    fillEdge(g, mix(c, INK, 0.3), 0.4, 1);
    eye(g, 20, -47, 2);
    dot(g, 31, -43, 3.2, 2.7);
    g.fillStyle = css(INK);
    g.fill();
    const n = wave(a.t, 0.32) * 1.6;
    line(g, [[4, -26], [40, -34 + n]], 5, css(mix(WOOD, CUT, 0.4)));
    limb(g, [[8, -26], [24, -29 + n]], 5.5, mix(c, INK, 0.2), 0.45, 1.1);
    return;
  }
  // In the water: a brown log that has somewhere to be. Its habit is one slap of the tail.
  g.save();
  g.beginPath();
  g.rect(-110, -70, 220, 71);
  g.clip();
  const slap = a.habit > 0 ? Math.sin(clamp(a.habit * 3, 0, 1) * Math.PI) : 0;
  if (slap > 0) {
    path(g, [[-44, 0], [-66, -26 * slap], [-84, -30 * slap], [-86, -18 * slap], [-56, 3]]);
    fillEdge(g, mix(c, INK, 0.45), 0.5, 1.4);
  }
  soft(g, [[-52, 4], [-44, -5], [-14, -9], [18, -7], [30, 2], [0, 6]]);
  fillEdge(g, mix(c, INK, 0.2), 0.55, 1.5);
  soft(g, [[20, 3], [24, -11], [40, -14], [54, -5], [52, 4]]);
  fillEdge(g, mix(c, INK, 0.1), 0.55, 1.5);
  dot(g, 27, -11.6, 3.4);
  fillEdge(g, mix(c, INK, 0.35), 0.4, 1);
  eye(g, 39, -8.4, 1.9);
  g.restore();
  g.strokeStyle = css(SNOW, 0.45);
  g.lineWidth = 1.7;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(54, 0);
    g.quadraticCurveTo(0, s * 5 + 2, -92, s * 11 + 3);
    g.stroke();
  }
  if (slap > 0.2) for (let i = 0; i < 7; i++) {
    dot(g, -74 + i * 6 - 12, -10 - Math.sin(i * 1.9) * 16 * slap - slap * 16, 2.4, 3);
    g.fillStyle = css(SNOW, 0.7 * slap);
    g.fill();
  }
}

/** You never see them. You see their eyes, and only when the fire jumps. */
function wolves(g: Pen, a: Act): void {
  const pack: ReadonlyArray<readonly [number, number, number]> = [[-112, -46, 0], [26, -60, 1.7], [138, -42, 3.1], [-236, -64, 4.4], [252, -50, 5.9]];
  pack.forEach(([x, y, p], i) => {
    const t = a.t + p, jump = clamp(0.5 + wave(t, 5.3) * 0.7 + wave(t, 2.1) * 0.35, 0, 1), blink = (t % 4.7) < 0.16 ? 0 : 1, dx = wave(t, 17 + i) * 24, k = jump * blink * (i < 3 + a.habit * 2 ? 1 : 0.0);
    if (k < 0.05) return;
    for (const s of [-1, 1]) {
      dot(g, x + dx + s * 6.4, y, 7, 5);
      g.fillStyle = css(FIRE, 0.16 * k);
      g.fill();
      dot(g, x + dx + s * 6.4, y, 2.7, 2.1, s * 0.3);
      g.fillStyle = css(mix(FIRE, SNOW, 0.55), 0.95 * k);
      g.fill();
    }
  });
}
/** A shape that is bigger than the firelight: mostly dark, one lit edge, one eye. */
function grizzly(g: Pen, a: Act): void {
  const c = mix(mix(WOOD, FIRE, 0.14), INK, 0.42), ph = phases(a.gone, 190, a.gait), up = a.habit > 0 ? smooth(clamp(Math.sin(a.habit * Math.PI) * 1.8, 0, 1)) : 0, sway = wave(a.t, 4.2) * 3;
  const q: Legs = { len: 128, sh: 92, hh: 88, w: 25, foot: 23, c: mix(c, INK, 0.25), step: 28, hoof: false };
  g.save();
  g.translate(0, a.gait ? -Math.abs(wave(a.gone, 95)) * 4 : 0);
  leg(g, q, false, ph[2], a.gait, true, 0.6);
  if (up < 0.3) leg(g, q, true, ph[3], a.gait, true, 0.6);
  leg(g, q, false, ph[0], a.gait, false, 0.6);
  if (up < 0.3) leg(g, q, true, ph[1], a.gait, false, 0.6);
  g.save();
  g.translate(-60, -80);
  g.rotate(-up * 0.95);
  g.translate(60, 80);
  soft(g, [[-104, -96], [-90, -142], [-40, -160], [18, -158], [48, -182], [86, -162], [98, -118], [80, -72], [30, -62], [-40, -58], [-92, -62]]);
  fillEdge(g, c, 0.7, 2.4);
  inside(g, () => {
    g.fillStyle = css(INK, 0.32);
    soft(g, [[-110, -100], [-40, -96], [40, -90], [110, -104], [110, -50], [-110, -50]]);
    g.fill();
    for (let i = 0; i < 15; i++) line(g, [[-92 + i * 13, -128 - (i % 3) * 9], [-98 + i * 13, -112 - (i % 3) * 9]], 2.4, css(mix(c, CUT, 0.4), 0.5));
  });
  if (up >= 0.3) for (const s of [0, 1]) limb(g, [[66 - s * 16, -92], [88 - s * 18, -58], [104 - s * 20, -44 + sway]], 23, mix(c, INK, 0.15 + s * 0.2), 0.5, 1.8);
  // The head, low, swinging. Round ears, a dished face.
  g.translate(106, -128 + sway + (a.gait ? 6 : 0));
  g.rotate(up * 0.7 + 0.12);
  for (const e of [0, 1]) {
    dot(g, -12 + e * 20, -29, 9.5, 10);
    fillEdge(g, e ? c : mix(c, INK, 0.3), 0.6, 1.7);
  }
  soft(g, [[-34, -10], [-22, -34], [8, -34], [26, -16], [52, -6], [56, 8], [38, 18], [2, 24], [-28, 20]]);
  fillEdge(g, c, 0.7, 2.2);
  soft(g, [[24, -10], [50, -6], [56, 7], [40, 15], [24, 12]]);
  fillEdge(g, mix(c, CUT, 0.32), 0.3, 1.2);
  dot(g, 53, -1, 6, 4.6);
  g.fillStyle = css(INK);
  g.fill();
  dot(g, 12, -10, 3.1, 2.9);
  g.fillStyle = css(mix(FIRE, SNOW, 0.5));
  g.fill();
  g.restore();
  g.restore();
}

/** On its side, and less of it each time he comes back. */
export function carcass(g: Pen, b: Beast, left: number, carved: boolean): void {
  const big = b === 'moose' ? 1.5 : b === 'deer' ? 1 : 0.5, c = b === 'moose' ? MOOSE : b === 'deer' ? DEER : b === 'wolverine' ? WOLVERINE : mix(WOOD, FIRE, 0.12);
  g.save();
  g.scale(big, big);
  shade(g, 4, 4, 92, 11, 0.26);
  if (!carved) {
    for (const [x, y, s] of [[-46, -4, 1], [-30, 4, 1], [36, -4, 1], [52, 4, 1]] as const) limb(g, [[x, -14], [x + 22 * s, -4 + y], [x + 50 * s, y + 2]], 6, mix(c, INK, 0.12), 0.5, 1.2);
    soft(g, [[-72, -8], [-64, -34], [-20, -42], [30, -40], [58, -26], [56, -4], [10, 4], [-50, 5]]);
    fillEdge(g, c, 0.6, 1.9);
    inside(g, () => {
      dot(g, -4, 2, 66, 14);
      g.fillStyle = css(mix(c, SNOW, 0.42));
      g.fill();
    });
    soft(g, [[46, -26], [78, -22], [100, -10], [98, 0], [70, 2], [48, -4]]);
    fillEdge(g, c, 0.6, 1.7);
    line(g, [[78, -12], [84, -11]], 1.9, css(INK));
    if (b === 'deer' || b === 'moose') line(g, [[66, -20], [62, -40], [72, -52]], 3.4, css(mix(CUT, GRASS, 0.4)));
    arrow(g, -4, -26, 1.1, 40);
  } else {
    // Ribs, a folded hide, and the quarters that are still to carry.
    g.strokeStyle = css(mix(SNOW, CUT, 0.2));
    g.lineWidth = 3.6;
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(-54 + i * 13, 0);
      g.quadraticCurveTo(-60 + i * 13, -30 + Math.abs(i - 2.5) * 3, -40 + i * 12, -34 + Math.abs(i - 2.5) * 4);
      g.stroke();
    }
    line(g, [[-58, -1], [26, -3]], 5, css(mix(SNOW, CUT, 0.25)));
    const n = Math.ceil(left * 5);
    for (let i = 0; i < n; i++) {
      soft(g, [[38 + i * 13, 3], [36 + i * 13, -14], [48 + i * 13, -20], [57 + i * 13, -7], [53 + i * 13, 4]]);
      fillEdge(g, mix(mix(FIRE, INK, 0.42), [150, 62, 42], 0.5), 0.55, 1.4);
      dot(g, 47 + i * 13, -16, 3.4, 2.4);
      fillEdge(g, SNOW, 0.3, 0.9);
    }
  }
  g.restore();
}

/** Whoever it is, on the ground, in the air or on the water. */
export function drawBeast(g: Pen, b: Beast, a: Act): void {
  switch (b) {
    case 'deer': return deer(g, a);
    case 'moose': return moose(g, a);
    case 'marten': case 'wolverine': case 'fox': return hunter(g, b, a);
    case 'hare': return hare(g, a);
    case 'squirrel': return squirrel(g, a);
    case 'raven': return raven(g, a);
    case 'jay': return jay(g, a);
    case 'grouse': return grouse(g, a);
    case 'duck': return duck(g, a);
    case 'beaver': return beaver(g, a);
    case 'wolves': return wolves(g, a);
    case 'grizzly': return grizzly(g, a);
    case 'owl': return owl(g, a);
    case 'lynx': return lynx(g, a);
  }
}
export const beastShadow = (g: Pen, b: Beast): void => {
  const r = { marten: 30, raven: 16, jay: 9, wolverine: 44, fox: 38, hare: 25, grouse: 18, duck: 0, beaver: 0, squirrel: 13, deer: 66, moose: 104, wolves: 0, grizzly: 118, owl: 0, lynx: 40 }[b];
  if (r) shade(g, 0, 2, r, Math.max(3, r * 0.12), 0.22);
};
export const FURS = { DEER, MOOSE, REDFOX, MARTEN, WOLVERINE, FUR };
