// The three places without him in them: hills, water, trees, ground. Drawn once per state of the land and kept.
import { FIRE, GRASS, INK, LAKE, PINE, SNOW, WOOD, clamp, css, dot, fillEdge, lerp, limb, line, mix, path, rng, shade, soft, type Pen, type Pt, type Rgb } from './ink.ts';
import { dawning, golden, night, type Look, type Site } from './look.ts';
import { LEAF, birch, bush, spruce, stump, tuft } from './trees.ts';

export const W = 1600, H = 900, HZ = 430;

/** Where things stand. Everything he uses lies between 270 and 1225, so no panel covers it on a wide screen. */
export const SPOT = {
  camp: {
    ground: 742, cache: [312, 742], pile: [402, 750], stump: [482, 782], shelter: [622, 730], pack: [716, 756], seat: [784, 762], fire: [884, 760], pot: [940, 768], refl: [972, 752],
    rack: [1062, 730], crate: [1172, 760], post: [1226, 734],
    /** A dead tree behind the shelter. The raven has the top branch. */
    snag: [506, 702],
  },
  shore: { ground: 748, bush: [360, 716], drift: [470, 792], lines: [[640, 742], [735, 762], [830, 784]], net: [930, 800], rock: [990, 768], hole: [1090, 726], landing: [780, 770] },
  woods: { ground: 742, deadfall: [600, 746], snag: [806, 740], snares: [[950, 756], [1052, 748], [1150, 758]], trail: [1090, 742] },
} as const satisfies Record<Site, Record<string, unknown>>;

export interface Tree { x: number; b: number; h: number; kind: 'spruce' | 'birch'; seed: number }
interface Plan { hills: Pt[][]; far: Tree[]; mid: Tree[]; near: Tree[]; front: Tree[]; fell: Tree[] }
const plans = new Map<string, Plan>();

/** Every run rolls its own woods. */
export function plan(site: Site, seed: number): Plan {
  const key = `${site}${seed}`;
  const had = plans.get(key);
  if (had) return had;
  const r = rng(9000 + seed * 7 + site.length * 131 + site.charCodeAt(0));
  const o: Plan = { hills: [[], []], far: [], mid: [], near: [], front: [], fell: [] };
  const tree = (x: number, b: number, h: number, birchOdds: number): Tree => ({ x, b, h, kind: r() < birchOdds ? 'birch' : 'spruce', seed: (r() * 1e6) | 0 });
  for (let k = 0; k < 2; k++) {
    let y = HZ - 60 + k * 26;
    for (let x = -60; x < W + 90; x += 46 + r() * 60) {
      y += (r() - 0.5) * 46;
      y = clamp(y, HZ - 104 + k * 34, HZ - 26 + k * 18);
      o.hills[k]!.push([x, y]);
    }
  }
  for (let i = 0; i < 120; i++) o.far.push(tree(r() * W, HZ + 17 + r() * 9, 24 + r() * 32, 0.12));
  const spread = (n: number, x0: number, x1: number, gap: number, taken: Tree[]): number[] => {
    const xs: number[] = [];
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 24; k++) {
        const x = x0 + r() * (x1 - x0);
        if (xs.every((q) => Math.abs(q - x) > gap) && taken.every((q) => Math.abs(q.x - x) > gap * 0.5)) {
          xs.push(x);
          break;
        }
      }
    }
    return xs;
  };
  if (site === 'camp') {
    // A gap in the trees shows the lake.
    const open = (x: number): boolean => x > 690 && x < 1010;
    spread(34, -20, W + 20, 26, []).filter((x) => !open(x)).forEach((x) => o.mid.push(tree(x, 592 + r() * 36, 170 + r() * 120, 0.24)));
    spread(16, -10, W + 10, 62, []).filter((x) => x < 300 || x > 1230 || (x > 420 && x < 560)).forEach((x) => o.near.push(tree(x, 640 + r() * 34, 260 + r() * 130, 0.22)));
    o.front = [{ x: 78, b: 965, h: 880, kind: 'spruce', seed: 1 }, { x: 1536, b: 965, h: 900, kind: 'spruce', seed: 3 }];
  } else if (site === 'shore') {
    spread(26, -30, 560, 18, []).forEach((x) => o.mid.push(tree(x, 556 + Math.max(0, x) * 0.16 + r() * 26, 160 + r() * 130, 0.3)));
    spread(7, -30, 330, 46, []).forEach((x) => o.near.push(tree(x, 660 + r() * 24, 260 + r() * 120, 0.34)));
    o.front = [{ x: 36, b: 975, h: 900, kind: 'spruce', seed: 5 }];
  } else {
    spread(46, -20, W + 20, 20, []).forEach((x) => o.mid.push(tree(x, 566 + r() * 34, 210 + r() * 150, 0.16)));
    const xs = spread(18, 120, 1500, 58, []).filter((x) => Math.abs(x - 806) > 60);
    xs.sort((a, b) => a - b).forEach((x) => o.fell.push({ x, b: 648 + r() * 46, h: 260 + r() * 110, kind: 'spruce', seed: (r() * 1e6) | 0 }));
    o.front = [{ x: 70, b: 970, h: 900, kind: 'spruce', seed: 7 }, { x: 1548, b: 970, h: 880, kind: 'spruce', seed: 9 }];
  }
  for (const k of ['far', 'mid', 'near', 'fell'] as const) o[k].sort((a, b) => a.b - b.b);
  if (plans.size > 8) plans.clear();
  plans.set(key, o);
  return o;
}

type Three = readonly [Rgb, Rgb, Rgb];
const blend3 = (a: Three, b: Three, t: number): Three => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Top, middle and foot of the sky at this hour in this weather. */
export function skyColours(L: Look): Three {
  const pale = mix(SNOW, LAKE, 0.12);
  const day: Three = [mix(LAKE, SNOW, 0.3), mix(LAKE, SNOW, 0.66), mix(pale, FIRE, 0.06)];
  const dawn: Three = [mix(mix(LAKE, INK, 0.12), SNOW, 0.16), mix(mix(LAKE, SNOW, 0.5), FIRE, 0.16), mix(mix(SNOW, FIRE, 0.26), LAKE, 0.06)];
  const gold: Three = [mix(LAKE, INK, 0.08), mix(mix(LAKE, SNOW, 0.42), FIRE, 0.32), mix(FIRE, SNOW, 0.42)];
  const dark: Three = [mix(INK, LAKE, 0.1), mix(INK, LAKE, 0.32), mix(INK, LAKE, 0.62)];
  let c: Three = blend3(day, dawn, dawning(L));
  c = blend3(c, gold, golden(L));
  c = blend3(c, dark, night(L));
  const cover = L.sky === 'clear' || L.sky === 'cold' ? 0 : L.sky === 'storm' ? 0.92 : L.sky === 'rain' ? 0.82 : 0.74;
  if (cover > 0) {
    const g0 = L.sky === 'storm' ? 0.42 : 0.24;
    const grey: Three = [mix(mix(LAKE, GRASS, 0.42), INK, g0), mix(mix(LAKE, GRASS, 0.4), SNOW, 0.26 - g0 * 0.35), mix(mix(SNOW, LAKE, 0.3), INK, g0 * 0.42)];
    c = blend3(c, blend3(grey, dark, night(L) * 0.92), cover);
  }
  return c;
}

export function drawSky(g: Pen, L: Look): void {
  const c = skyColours(L);
  const s = g.createLinearGradient(0, 0, 0, HZ + 30);
  s.addColorStop(0, css(c[0]));
  s.addColorStop(0.62, css(c[1]));
  s.addColorStop(1, css(c[2]));
  g.fillStyle = s;
  g.fillRect(0, 0, W, H);
  const n = night(L), r = rng(L.day * 131 + 7), open = L.sky === 'clear' || L.sky === 'cold';
  if (open && n < 0.3) {
    // The sun, low and pale: it never climbs far up here.
    const k = clamp((L.hour - L.dawn) / Math.max(1, L.dusk - L.dawn), 0, 1), x = lerp(1390, 260, k), y = HZ + 6 - Math.sin(k * Math.PI) * 250;
    const low = Math.max(golden(L), dawning(L));
    const halo = g.createRadialGradient(x, y, 4, x, y, 260);
    halo.addColorStop(0, css(mix(SNOW, FIRE, 0.2 + low * 0.4), 0.75));
    halo.addColorStop(0.2, css(mix(SNOW, FIRE, 0.15 + low * 0.5), 0.26));
    halo.addColorStop(1, css(mix(SNOW, FIRE, low * 0.6), 0));
    g.fillStyle = halo;
    g.fillRect(x - 260, y - 260, 520, 520);
    g.fillStyle = css(mix(SNOW, FIRE, low * 0.45), 0.95);
    dot(g, x, y, 17);
    g.fill();
  }
  // Clouds: long flat ones. More of them, and lower, as it closes in.
  const many = L.sky === 'clear' ? 4 : L.sky === 'cold' ? 2 : 11;
  for (let i = 0; i < many; i++) {
    const x = r() * W, y = 40 + r() * (open ? 240 : 330), w = 150 + r() * 260, h = 12 + r() * (open ? 10 : 30);
    const cc = mix(mix(c[1], SNOW, open ? 0.35 : 0.12), i % 3 === 0 ? c[0] : c[2], 0.35);
    soft(g, [[x - w, y + h * 0.3], [x - w * 0.6, y - h * 0.5], [x - w * 0.1, y - h], [x + w * 0.45, y - h * 0.7], [x + w, y + h * 0.2], [x + w * 0.4, y + h * 0.7], [x - w * 0.5, y + h * 0.8]]);
    g.fillStyle = css(cc, open ? 0.35 : 0.5);
    g.fill();
  }
}

/** The colour of bare ground in this season, or of snow. */
export function groundColour(L: Look): Rgb {
  const dry = L.season === 'autumn' ? mix(mix(GRASS, FIRE, 0.24), SNOW, 0.16) : L.season === 'late' ? mix(mix(GRASS, FIRE, 0.15), INK, 0.04) : mix(mix(GRASS, FIRE, 0.06), INK, 0.1);
  const frosted = mix(dry, SNOW, 0.26 * L.frost);
  return L.snow <= 0 ? frosted : mix(frosted, mix(SNOW, LAKE, 0.04), clamp(0.42 + L.snow * 0.75, 0, 1));
}

function far(t: Tree, c: Rgb, L: Look): Rgb {
  void t;
  return L.sky === 'storm' || L.sky === 'snow' ? mix(c, mix(SNOW, LAKE, 0.45), 0.3) : c;
}
function grow(g: Pen, t: Tree, depth: number, L: Look): void {
  const r = rng(t.seed), bent = L.wind > 0.5 ? (L.wind - 0.5) * 0.14 : 0;
  g.save();
  if (bent && t.h > 100) g.transform(1, 0, bent, 1, -bent * t.b, 0);
  if (t.kind === 'birch') {
    const full = L.season === 'autumn' ? clamp(1 - (L.day - 1) * 0.06, 0.5, 1) : L.season === 'late' ? 0.08 : 0;
    birch(g, t.x, t.b, t.h * 0.92, full, L.snow, r, depth);
  } else spruce(g, t.x, t.b, t.h, far(t, mix(PINE, LAKE, depth), L), L.snow, L.frost, r);
  g.restore();
}

function lakeColours(L: Look): { near: Rgb; far: Rgb } {
  const c = skyColours(L);
  return { near: mix(mix(LAKE, INK, 0.16), c[1], 0.18), far: mix(mix(LAKE, INK, 0.04), c[2], 0.42) };
}

/** Hills, water, trees and ground, on a clear sheet so the sky shows behind it. */
export function drawLand(g: Pen, L: Look): void {
  const P = plan(L.site, L.seed), r = rng(L.seed * 31 + L.site.length), c = skyColours(L);
  const haze = L.sky === 'storm' || L.sky === 'snow' ? 0.5 : L.sky === 'rain' ? 0.35 : 0.12;
  const ridge = (pts: Pt[], col: Rgb): void => {
    g.beginPath();
    g.moveTo(-80, HZ + 40);
    pts.forEach(([x, y]) => g.lineTo(x, y));
    g.lineTo(W + 90, HZ + 40);
    g.closePath();
    g.fillStyle = css(col);
    g.fill();
  };
  ridge(P.hills[0]!, mix(mix(LAKE, SNOW, 0.24), c[2], 0.3 + haze * 0.6));
  if (L.snow > 0) {
    const top = P.hills[0]!;
    g.beginPath();
    top.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    for (let k = top.length - 1; k >= 0; k--) g.lineTo(top[k]![0], top[k]![1] + 9 + ((k * 7) % 5) * 4);
    g.closePath();
    g.fillStyle = css(SNOW, 0.42 * L.snow);
    g.fill();
  }
  ridge(P.hills[1]!, mix(mix(LAKE, PINE, 0.35), c[2], 0.12 + haze * 0.6));

  const lk = lakeColours(L), white = clamp((L.ice - 3) / 14, 0, 1);
  if (L.site !== 'woods') {
    const top = HZ + 20;
    const w = g.createLinearGradient(0, top, 0, L.site === 'shore' ? H : 640);
    w.addColorStop(0, css(mix(lk.far, SNOW, white * 0.55)));
    w.addColorStop(1, css(mix(lk.near, SNOW, white * 0.62)));
    g.fillStyle = w;
    g.fillRect(0, top, W, H - top);
    // The far shore, upside down in the water.
    if (white < 0.6 && L.wind < 0.6) {
      for (let i = 0; i < 60; i++) {
        const t = P.far[i]!;
        g.fillStyle = css(mix(PINE, LAKE, 0.5), 0.2 * (1 - white));
        path(g, [[t.x - t.h * 0.2, top + 2], [t.x + t.h * 0.2, top + 2], [t.x, top + 4 + t.h * 0.95]]);
        g.fill();
      }
    }
    for (let i = 0; i < 46; i++) {
      const y = top + 6 + Math.pow(r(), 1.6) * (H - top), k = (y - top) / (H - top);
      g.fillStyle = css(mix(lk.far, SNOW, 0.35), (0.14 + r() * 0.2) * (1 - white));
      g.fillRect(r() * W, y, (24 + r() * 80) * (0.5 + k * 1.4), 1.4 + k * 1.6);
    }
  }
  P.far.forEach((t) => grow(g, t, 0.55, L));
  if (L.site !== 'woods') {
    g.fillStyle = css(mix(mix(SNOW, GRASS, 0.5), LAKE, 0.3), 0.7);
    g.fillRect(0, HZ + 19, W, 2.4);
  }

  if (L.site === 'shore' && L.ice > 0) iceSheet(g, L, r);
  if (L.site === 'woods') {
    // Deep forest between the trunks: no sky down there.
    const f = g.createLinearGradient(0, HZ - 10, 0, 600);
    f.addColorStop(0, css(mix(mix(PINE, LAKE, 0.4), c[2], 0.2 + haze * 0.4)));
    f.addColorStop(1, css(mix(mix(PINE, INK, 0.25), LAKE, 0.2)));
    g.fillStyle = f;
    g.fillRect(-10, HZ + 6, W + 20, 200);
  }

  const gc = groundColour(L), backC = mix(gc, LAKE, 0.2), deep = mix(gc, LAKE, L.snow > 0.4 ? 0.1 : 0);
  const ground = g.createLinearGradient(0, 580, 0, H);
  ground.addColorStop(0, css(mix(gc, LAKE, 0.12)));
  ground.addColorStop(0.45, css(gc));
  ground.addColorStop(1, css(mix(deep, INK, 0.08)));
  const back = (): void => {
    g.beginPath();
    if (L.site === 'shore') {
      g.moveTo(-10, 552);
      g.lineTo(540, 612);
      g.quadraticCurveTo(700, 660, 780, 700);
    } else {
      g.moveTo(-10, 596);
      g.quadraticCurveTo(400, 572, 690, 598);
      g.quadraticCurveTo(850, 616, 1010, 596);
      g.quadraticCurveTo(1300, 572, W + 10, 598);
      g.lineTo(W + 10, H);
    }
    g.lineTo(L.site === 'shore' ? 700 : W + 10, H);
    g.lineTo(-10, H);
    g.closePath();
  };
  back();
  g.fillStyle = css(backC);
  g.fill();
  if (L.site === 'camp') {
    // The strip of shore in the gap: water, then stones.
    g.fillStyle = css(mix(gc, SNOW, 0.2), 0.9);
    path(g, [[690, 598], [850, 608], [1010, 597], [1010, 603], [850, 616], [690, 604]]);
    g.fill();
  }
  P.mid.forEach((t) => grow(g, t, 0.16, L));

  // The ground he walks on.
  g.beginPath();
  if (L.site === 'shore') {
    g.moveTo(-10, 648);
    g.quadraticCurveTo(360, 652, 600, 690);
    g.quadraticCurveTo(860, 734, 1010, 786);
    g.quadraticCurveTo(1090, 822, 1130, H);
  } else {
    g.moveTo(-10, 664);
    g.quadraticCurveTo(380, 640, 800, 652);
    g.quadraticCurveTo(1240, 640, W + 10, 666);
    g.lineTo(W + 10, H);
  }
  g.lineTo(-10, H);
  g.closePath();
  g.fillStyle = ground;
  g.fill();
  const onLand = (x: number, y: number): boolean => L.site !== 'shore' || x < 620 + (y - 690) * 3.1;
  // Big quiet shapes in the ground first.
  for (let i = 0; i < 16; i++) {
    const x = r() * W, y = 676 + r() * 200, w = 70 + r() * 150;
    if (!onLand(x + w, y)) continue;
    g.fillStyle = L.snow > 0.3 ? css(i % 2 ? SNOW : mix(SNOW, LAKE, 0.26), i % 2 ? 0.6 : 0.22 + L.snow * 0.14) : css(i % 2 ? mix(gc, SNOW, 0.2) : mix(gc, INK, 0.16), 0.4);
    dot(g, x, y, w, 7 + r() * 9);
    g.fill();
  }
  shadows(g, P, L);
  P.near.forEach((t) => {
    shade(g, t.x + 6, t.b, t.h * 0.17, 7, 0.2);
    grow(g, t, 0.04, L);
  });

  // The way out of each place, worn into the ground.
  const worn = (pts: Pt[]): void => {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = css(mix(gc, INK, L.snow > 0.3 ? 0.13 : 0.17), 0.75);
    g.lineWidth = 27;
    g.beginPath();
    g.moveTo(pts[0]![0], pts[0]![1]);
    for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i]![0], pts[i]![1], (pts[i]![0] + pts[i + 1]![0]) / 2, (pts[i]![1] + pts[i + 1]![1]) / 2);
    g.stroke();
    g.strokeStyle = css(mix(gc, INK, L.snow > 0.3 ? 0.22 : 0.26), 0.5);
    g.lineWidth = 8;
    g.stroke();
  };
  if (L.site === 'camp') {
    worn([[-20, 760], [140, 770], [300, 796], [560, 812], [700, 806]]);
    worn([[W + 20, 770], [1420, 778], [1240, 806], [1010, 822], [860, 812]]);
  } else worn([[-20, 762], [130, 776], [300, 800], [470, 806], [600, 800]]);

  if (L.site === 'shore') beach(g, L, r);
  if (L.site === 'woods') {
    P.fell.forEach((t, i) => {
      if (L.felled.includes(i)) stump(g, t.x, t.b, t.h / 260, L.snow);
      else {
        shade(g, t.x + 6, t.b, t.h * 0.16, 7, 0.2);
        grow(g, t, 0.02, L);
      }
    });
  }
  // Grass, sedge, fallen leaves; then only what stands out of the snow.
  const grassC = L.season === 'autumn' ? [mix(GRASS, FIRE, 0.18), mix(GRASS, FIRE, 0.35), mix(GRASS, PINE, 0.3)] : [mix(mix(GRASS, FIRE, 0.14), INK, 0.12), mix(GRASS, INK, 0.2), mix(GRASS, PINE, 0.35)];
  const stand = L.snow <= 0 ? 170 : L.snow < 0.6 ? 80 : 26;
  for (let i = 0; i < stand; i++) {
    const x = r() * W, y = 676 + Math.pow(r(), 0.8) * 214, h = 10 + r() * 15;
    const col = grassC[(r() * 3) | 0]!;
    if (!onLand(x + 26, y) || nearSpot(L.site, x, y)) continue;
    tuft(g, x, y, h * (y > 830 ? 1.5 : 1), col, L.wind, L.frost, r);
  }
  if (L.snow <= 0 && L.season !== 'frost') {
    for (let i = 0; i < 90; i++) {
      const x = r() * W, y = 680 + r() * 200;
      if (!onLand(x, y)) continue;
      g.fillStyle = css(LEAF[(r() * 4) | 0]!, 0.75);
      dot(g, x, y, 3.4, 1.7, r() * 3);
      g.fill();
    }
  }
  if (L.snow > 0.55) {
    // Drifts, with the blue in their shadow.
    for (let i = 0; i < 7; i++) {
      const x = r() * W, y = 700 + r() * 170, w = 90 + r() * 120;
      if (!onLand(x + w, y) || nearSpot(L.site, x, y)) continue;
      soft(g, [[x - w, y + 8], [x - w * 0.5, y - 9 * L.snow], [x + w * 0.2, y - 15 * L.snow], [x + w, y + 7], [x, y + 11]]);
      g.fillStyle = css(SNOW);
      g.fill();
      g.fillStyle = css(mix(LAKE, SNOW, 0.5), 0.32);
      soft(g, [[x - w * 0.1, y - 7 * L.snow], [x + w * 0.4, y - 7 * L.snow], [x + w, y + 7], [x + w * 0.1, y + 10]]);
      g.fill();
    }
  }
}

function nearSpot(site: Site, x: number, y: number): boolean {
  for (const v of Object.values(SPOT[site])) {
    if (!Array.isArray(v)) continue;
    const list = (Array.isArray(v[0]) ? v : [v]) as unknown as Pt[];
    if (list.some((q) => Math.abs(q[0] - x) < 58 && Math.abs(q[1] - y) < 24)) return true;
  }
  return false;
}

/** Tree shadows: long at dawn and in the last hour, gone under cloud. */
function shadows(g: Pen, P: Plan, L: Look): void {
  if (L.sky !== 'clear' && L.sky !== 'cold') return;
  const k = clamp((L.hour - L.dawn) / Math.max(1, L.dusk - L.dawn), 0, 1), n = night(L);
  if (n > 0.7) return;
  const len = 0.35 + Math.pow(Math.abs(k - 0.5) * 2, 2.2) * 1.5, dir = k < 0.5 ? -1 : 1;
  g.fillStyle = css(L.snow > 0.3 ? mix(LAKE, INK, 0.2) : INK, (L.snow > 0.3 ? 0.19 : 0.13) * (1 - n));
  [...P.mid, ...P.near, ...P.fell].forEach((t, i) => {
    if ((i % 2 && t.h < 250) || (L.site === 'shore' && t.x > 420) || (t.x > 690 && t.x < 1010 && L.site === 'camp') || L.felled.includes(P.fell.indexOf(t))) return;
    const b = Math.max(t.b, 668), l = t.h * len * 0.6;
    path(g, [[t.x - t.h * 0.05, b], [t.x + t.h * 0.05, b], [t.x + dir * l + 6, b + l * 0.3], [t.x + dir * l * 0.96 - 5, b + l * 0.3]]);
    g.fill();
  });
}

function beach(g: Pen, L: Look, r: () => number): void {
  const sand = L.snow > 0.3 ? mix(SNOW, GRASS, 0.22) : mix(mix(GRASS, SNOW, 0.46), FIRE, 0.05);
  g.beginPath();
  g.moveTo(560, 688);
  g.quadraticCurveTo(860, 732, 1010, 786);
  g.quadraticCurveTo(1090, 822, 1130, H);
  g.lineTo(980, H);
  g.quadraticCurveTo(900, 826, 760, 776);
  g.quadraticCurveTo(640, 734, 540, 704);
  g.closePath();
  g.fillStyle = css(sand);
  g.fill();
  for (let i = 0; i < 90; i++) {
    const k = r(), x = lerp(590, 1080, k) + (r() - 0.5) * 60, y = lerp(706, 860, k * k * 0.9 + k * 0.1) + (r() - 0.4) * 34, q = 2 + r() * 6;
    dot(g, x, y, q * 1.4, q * 0.8);
    fillEdge(g, mix(mix(SNOW, INK, 0.3 + r() * 0.25), LAKE, 0.12), 0.35, 0.9);
    if (L.snow > 0.3 || L.frost > 0.4) {
      g.fillStyle = css(SNOW, Math.max(L.snow, L.frost * 0.7));
      dot(g, x - q * 0.2, y - q * 0.35, q, q * 0.4);
      g.fill();
    }
  }
  // Where the water ends.
  if (L.ice <= 0) {
    g.strokeStyle = css(SNOW, 0.6);
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(566, 680);
    g.quadraticCurveTo(860, 724, 1014, 780);
    g.quadraticCurveTo(1096, 816, 1138, H);
    g.stroke();
  }
  if (L.season === 'frost' && L.ice <= 0) {
    // A thin skin in the shallows.
    g.beginPath();
    g.moveTo(560, 676);
    g.quadraticCurveTo(860, 720, 1020, 776);
    g.quadraticCurveTo(1100, 812, 1142, H);
    g.lineTo(1290, H);
    g.quadraticCurveTo(1220, 800, 1080, 742);
    g.quadraticCurveTo(860, 676, 560, 652);
    g.closePath();
    g.fillStyle = css(mix(SNOW, LAKE, 0.3), 0.3);
    g.fill();
    g.strokeStyle = css(SNOW, 0.45);
    g.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) {
      const x = 760 + i * 55, y = 706 + i * 13;
      path(g, [[x, y], [x + 30, y - 9], [x + 58, y + 2], [x + 92, y - 5]], false);
      g.stroke();
    }
  }
  // Sedge along the edge.
  if (L.snow < 0.7) for (let i = 0; i < 22; i++) {
    const k = r(), x = lerp(470, 830, k), y = lerp(690, 742, k) + (r() - 0.5) * 12;
    tuft(g, x, y, 26 + r() * 18, L.season === 'autumn' ? mix(GRASS, FIRE, 0.3) : mix(GRASS, INK, 0.12), L.wind, Math.max(L.frost, L.snow * 0.6), r);
  }
}

/** The lake closing: from the shore outwards, then white all over. */
function iceSheet(g: Pen, L: Look, r: () => number): void {
  const k = clamp(L.ice / 14, 0.3, 1), whole = L.ice >= 12;
  g.beginPath();
  if (whole) g.rect(-10, HZ + 21, W + 20, H);
  else {
    const y0 = lerp(700, HZ + 21, k);
    g.moveTo(-10, y0 - 40);
    for (let i = 0; i <= 8; i++) g.lineTo((i / 8) * W, y0 + (r() - 0.5) * 34 + (i / 8) * 46);
    g.lineTo(W, H);
    g.lineTo(-10, H);
  }
  g.closePath();
  const s = g.createLinearGradient(0, HZ, 0, H);
  s.addColorStop(0, css(mix(SNOW, LAKE, whole ? 0.16 : 0.36)));
  s.addColorStop(1, css(mix(SNOW, LAKE, whole ? 0.06 : 0.3)));
  g.fillStyle = s;
  g.fill();
  g.strokeStyle = css(LAKE, whole ? 0.2 : 0.4);
  for (let i = 0; i < 12; i++) {
    let x = 500 + r() * 1050, y = 500 + r() * 340;
    g.lineWidth = 0.8 + r() * 1.2;
    g.beginPath();
    g.moveTo(x, y);
    for (let j = 0; j < 4; j++) {
      x += 28 + r() * 54;
      y += (r() - 0.5) * 22;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  if (whole) for (let i = 0; i < 16; i++) {
    g.fillStyle = css(SNOW, 0.55);
    dot(g, 420 + r() * 1200, 480 + r() * 380, 50 + r() * 130, 3 + r() * 6);
    g.fill();
  }
}

/** The big dark trees that frame the picture, nearest to you. */
export function drawFront(g: Pen, L: Look): void {
  const P = plan(L.site, L.seed);
  P.front.forEach((t) => {
    const r = rng(t.seed + L.seed);
    spruce(g, t.x, t.b, t.h, mix(PINE, INK, 0.5), L.snow * 0.85, L.frost * 0.6, r);
  });
  const r = rng(L.seed + 77);
  for (let i = 0; i < 16; i++) {
    const x = i % 2 ? r() * 330 : W - r() * 330;
    if (L.site === 'shore' && x > 800) continue;
    tuft(g, x, 904, 44 + r() * 44, mix(L.season === 'autumn' ? mix(GRASS, FIRE, 0.3) : GRASS, INK, 0.45), L.wind, Math.max(L.frost * 0.6, L.snow * 0.8), r);
  }
}

export { bush, stump, limb, line, WOOD };
