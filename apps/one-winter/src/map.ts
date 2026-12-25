import type { Loose } from './loose.ts';
import { BEACH, C, CLEAR, DEEP2, DRIFT, FOAM, FUR, GRASS2, H, ICE, ICE2, PATH, PATHSNOW, PEB, SHALLOW, SNOWMID, W, WOOD, blob, capsule, capsuleShadow, clamp, compass, css, fbm, h2, label, mix, mulberry, pathD, pine, rock, shadowBlob, star, stump, vn } from './art.ts';
import { N } from './numbers.ts';
import { firePos } from './place.ts';
import { iceW, land, snowThr } from './run.ts';
import { G } from './state.ts';

export const CAMP = { x: 650, y: 470 };
export const FIRE = { x: 672, y: 500 };
export const GLADE = { x: 760, y: 500 };
export const SNARES = [
  [1010, 372],
  [1150, 300],
  [1310, 236],
];
export const SCENES = {
  camp: {
    name: 'Camp',
    seed: 20261029,
    L: (x, y) => x / W + (0.25 * y) / H + 0.22 * (fbm(x / 240, y / 240, 3) - 0.5),
    deep: 0.835,
    deep2: 0.95,
    shallow: 0.8,
    beach: 0.772,
    treeL: 0.755,
    clear: (x, y) => Math.hypot(x - CAMP.x, (y - CAMP.y) * 1.1) + (fbm(x / 60, y / 60, 2) - 0.5) * 80,
    paths: [
      [
        [700, 520],
        [800, 578],
        [900, 612],
        [992, 652],
      ],
      [
        [610, 340],
        [585, 240],
        [548, 130],
        [528, -10],
      ],
      [
        [515, 505],
        [380, 545],
        [230, 520],
        [-10, 566],
      ],
    ],
    dens: (x, y, L) => {
      const dc = Math.hypot(x - CAMP.x, (y - CAMP.y) * 1.1);
      if (dc < 235) return 0;
      return 0.82 * clamp((dc - 230) / 240, 0, 1) * clamp((0.755 - L) / 0.07, 0, 1);
    },
    extraTrees: [
      [480, 330, 30],
      [830, 360, 26],
      [505, 640, 24],
    ],
    labels: [
      ['CAMP', 650, 628, 24, 'grass'],
      ['THE WOODS', 260, 230, 24, 'pine'],
      ['NORTH LAKE', 1330, 300, 30, 'water'],
    ],
  },
  shore: {
    name: 'Shore',
    seed: 7741,
    L: (x, y) => x / W + (0.406 * y) / H + 0.2 * (fbm(x / 260, y / 260, 3) - 0.5),
    deep: 0.67,
    deep2: 0.82,
    shallow: 0.625,
    beach: 0.53,
    treeL: 0.5,
    clear: null,
    paths: [
      [
        [-10, 170],
        [190, 250],
        [370, 330],
        [560, 420],
      ],
    ],
    dens: (x, y, L) => 0.9 * clamp((0.5 - L) / 0.12, 0, 1),
    extraTrees: [],
    labels: [
      ['THE SHORE', 540, 200, 24, 'beach'],
      ['NORTH LAKE', 1150, 300, 30, 'water'],
    ],
  },
  woods: {
    name: 'Woods',
    seed: 3319,
    L: () => 0,
    deep: 9,
    deep2: 9,
    shallow: 9,
    beach: 9,
    treeL: 1,
    clear: (x, y) => Math.hypot(x - GLADE.x, (y - GLADE.y) * 1.25) + (fbm(x / 60, y / 60, 2) - 0.5) * 70,
    paths: [
      [
        [-10, 720],
        [220, 690],
        [430, 620],
        [640, 540],
      ],
      [
        [860, 450],
        [1010, 372],
        [1150, 300],
        [1310, 236],
        [1610, 170],
      ],
    ],
    dens: (x, y) => {
      const dc = Math.hypot(x - GLADE.x, (y - GLADE.y) * 1.25);
      return clamp((dc - 185) / 120, 0, 1);
    },
    extraTrees: [],
    labels: [
      ['THE WOODS', 760, 660, 24, 'grass'],
      ['GAME TRAIL', 1440, 300, 18, 'pine'],
    ],
  },
};
export const LAKES = ['NORTH LAKE', 'GREY LAKE', 'LOON LAKE', 'BIRCH LAKE', 'LONG LAKE', 'TAMARACK LAKE', 'STILL LAKE', 'CARIBOU LAKE'];
// a new map each run: the same three places, a different shore, lake, forest and rocks
export function buildScene(kind, ms) {
  const cfg = SCENES[kind];
  ms = ms | 0;
  G.SEED = cfg.seed + ms;
  let paths = cfg.paths,
    campDock = null;
  if (kind === 'camp') {
    const n = [0.91, 0.4];
    let x = 800,
      y = 578;
    for (let i = 0; i < 700 && cfg.L(x, y) < cfg.beach + 0.008; i++) {
      x += n[0];
      y += n[1];
    }
    campDock = [x, y];
    paths = [
      [
        [700, 520],
        [800, 578],
        [Math.min(900, x - 20), Math.min(612, y - 8)],
        [x, y],
      ],
      ...cfg.paths.slice(1),
    ];
  }
  const L = new Float32Array(W * H),
    SN = new Float32Array(W * H),
    B = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        l = cfg.L(x, y);
      L[i] = l;
      let k;
      if (l > cfg.deep) k = 0;
      else if (l > cfg.shallow) k = 1;
      else if (l > cfg.beach) k = 2;
      else {
        const dc = cfg.clear ? cfg.clear(x, y) : 1e9;
        if (dc < 150) k = dc > 118 ? 9 : 6;
        else {
          const pd = pathD(paths, x, y) + (vn(x / 25, y / 25) - 0.5) * 8;
          k = pd < 9 ? 7 : fbm(x / 150 + 40, y / 150, 2) > 0.56 ? 4 : 3;
        }
        SN[i] = fbm(x / 110 + 20, y / 110 + 7, 3) - 0.11 * (y / H);
      }
      B[i] = k;
    }
  const sc: Loose = { kind, cfg, L, SN, B, ms, seed: G.SEED, paths, campDock };
  const kAt = (x, y) => B[clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)];
  sc.LAt = (x, y) => L[clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)];
  const rnd = mulberry(G.SEED + 1),
    trees = [];
  for (let n = 0; n < 12000 && trees.length < 300; n++) {
    const x = -40 + rnd() * (W + 80),
      y = -40 + rnd() * (H + 80),
      k = kAt(x, y);
    if (k !== 3 && k !== 4) continue;
    const l = sc.LAt(x, y);
    if (l > cfg.treeL) continue;
    if (pathD(paths, x, y) < 34) continue;
    const d = cfg.dens(x, y, l) * (0.35 + 0.9 * fbm(x / 230, y / 230, 2));
    if (rnd() > d) continue;
    const r = 22 + rnd() * 20;
    if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < (t.r + r) * 0.66)) continue;
    trees.push({ x, y, r, rot: rnd() * 6.28, pts: 9 + ((rnd() * 4) | 0), d: rnd() });
  }
  cfg.extraTrees.forEach(([x, y, r]) => trees.push({ x, y, r, rot: rnd() * 6.28, pts: 10, d: rnd() }));
  trees.sort((a, b) => a.y - b.y);
  sc.trees = trees;
  const rocks = [];
  for (let n = 0; n < 5000 && rocks.length < 34; n++) {
    const x = rnd() * W,
      y = rnd() * H,
      l = sc.LAt(x, y),
      k = kAt(x, y);
    if (l > cfg.beach + 0.003 && l < cfg.shallow + 0.015 && rnd() < 0.5) rocks.push([x, y, 5 + rnd() * 11]);
    else if ((k === 3 || k === 4) && rnd() < 0.04 && (!cfg.clear || cfg.clear(x, y) > 200) && pathD(paths, x, y) > 20)
      rocks.push([x, y, 8 + rnd() * 12]);
  }
  sc.rocks = rocks;
  sc.ripples = [];
  for (let n = 0; n < 2000 && sc.ripples.length < 46; n++) {
    const x = rnd() * W,
      y = rnd() * H,
      l = sc.LAt(x, y);
    if (l > cfg.deep + 0.02 && l < 5) sc.ripples.push({ x, y, L: l, l: 14 + rnd() * 30, p: rnd() * 6.28, s: 0.3 + rnd() * 0.5 });
  }
  if (kind === 'shore') {
    const n = [0.81, 0.585];
    sc.dock = (function () {
      let x = 520,
        y = 380;
      for (let i = 0; i < 900; i++) {
        if (sc.LAt(x, y) > cfg.shallow) return [x, y];
        x += n[0];
        y += n[1];
      }
      return [x, y];
    })();
    sc.dockAng = Math.atan2(n[1], n[0]);
    sc.dockEnd = [sc.dock[0] + n[0] * 40, sc.dock[1] + n[1] * 40];
    const edge = (x, y) => {
      for (let i = 0; i < 900; i++) {
        if (sc.LAt(x, y) > cfg.shallow - 0.004) return [x - n[0] * 14, y - n[1] * 14];
        x += n[0];
        y += n[1];
      }
      return [x, y];
    };
    sc.lineSpots = [edge(200, 40), edge(100, 660)];
    sc.drift = [];
    for (let m = 0; m < 600 && sc.drift.length < 4; m++) {
      const x = 200 + rnd() * 1100,
        y = rnd() * H,
        l = sc.LAt(x, y);
      if (l > 0.55 && l < 0.6 && Math.hypot(x - sc.dock[0], y - sc.dock[1]) > 140 && sc.drift.every((d) => Math.hypot(d[0] - x, d[1] - y) > 150))
        sc.drift.push([x, y, rnd() * 3]);
    }
    sc.bush = (function () {
      let x = 250,
        y = 760;
      for (let i = 0; i < 900; i++) {
        if (sc.LAt(x, y) > 0.475) return [x, y];
        x += n[0];
        y += n[1];
      }
      return [x, y];
    })();
  }
  // the lake's name sits on open water, wherever the water is this time
  const lake = LAKES[ms % LAKES.length];
  // The flyover shows these maps zoomed up to 1.32x and panned, so a label must sit in the middle of the frame
  // to stay whole: keep its centre at least half its width (about half a letter per letter) inside x 300..W-300.
  const keep = (t, x, sz) => {
    const hw = String(t).length * sz * 0.5 + 10;
    return clamp(x, Math.min(W / 2, 300 + hw), Math.max(W / 2, W - 300 - hw));
  };
  sc.labels = cfg.labels.map((l) => {
    if (l[4] !== 'water') return [l[0], keep(l[0], l[1], l[3]), clamp(l[2], 190, H - 190), l[3], l[4]];
    let bx = l[1],
      by = l[2],
      bd = -1;
    for (let j = 0; j < 60; j++) {
      const a = j * 2.4,
        q = j * 14,
        x = keep(lake, l[1] + Math.cos(a) * q, l[3]),
        y = clamp(l[2] + Math.sin(a) * q * 0.6, 190, H - 190),
        v = Math.min(sc.LAt(x - 130, y), sc.LAt(x + 130, y), sc.LAt(x, y));
      if (v > cfg.deep + 0.03) {
        bx = x;
        by = y;
        break;
      }
      if (v > bd) {
        bd = v;
        bx = x;
        by = y;
      }
    }
    return [lake, bx, by, l[3], l[4]];
  });
  return sc;
}
export const felled = (sc, i) => {
  if (sc.kind !== 'woods' || !G.S || !G.S.felled || !G.S.felled.length) return false;
  if (G.S.topFell) return G.S.felled.includes(i);
  if (!sc.fellRank) {
    const T = sc.trees,
      ord = T.map((t, j) => j)
        .filter((j) => T[j].x > 30 && T[j].x < W - 30 && T[j].y > 30 && T[j].y < H - 30)
        .sort((a, b) => Math.hypot(T[a].x - GLADE.x, T[a].y - GLADE.y) - Math.hypot(T[b].x - GLADE.x, T[b].y - GLADE.y));
    sc.fellRank = new Map(ord.map((j, r) => [j, r]));
  }
  const r = sc.fellRank.get(i);
  return r != null && r < G.S.felled.length;
};
export function dayCanvas(sc, day) {
  const key =
    day +
    '-' +
    land().season +
    '-' +
    (sc.kind === 'shore' && G.S ? G.S.hips : '') +
    '-' +
    (sc.kind === 'woods' && G.S && G.S.felled ? G.S.felled.length : '');
  if (sc.cv && sc.cvDay === key) return sc.cv;
  const cfg = sc.cfg,
    thr = snowThr(),
    iw = iceW(),
    cv = sc.cv || document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  G.SEED = sc.seed;
  const img = g.createImageData(W, H),
    px = img.data,
    cls = new Uint8Array(W * H),
    { L, SN, B } = sc;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        k = B[i],
        l = L[i];
      let col,
        c = k;
      if (k <= 1 && iw > 0 && l < cfg.shallow + iw) {
        c = 10;
        col = h2(x, y) > 0.985 ? ICE2 : SN[i] > thr + 0.05 || l < cfg.shallow + 0.01 ? ICE2 : ICE;
      } else if (k === 0) col = l > cfg.deep2 ? DEEP2 : C.lake;
      else if (k === 1) col = l < cfg.shallow + 0.007 ? FOAM : SHALLOW;
      else if (k === 2) col = SN[i] > thr + 0.04 ? C.snow : h2(x, y) > 0.94 ? PEB : BEACH;
      else {
        const snowy = SN[i] > thr;
        if (k === 6) col = snowy ? PATHSNOW : CLEAR;
        else if (k === 9) {
          col = snowy ? PATHSNOW : CLEAR;
          c = 6;
        } else if (k === 7) col = snowy ? PATHSNOW : PATH;
        else if (snowy) {
          c = 5;
          col = SN[i] > thr + 0.12 ? C.snow : SNOWMID;
        } else col = k === 4 ? GRASS2 : C.grass;
      }
      cls[i] = c;
      const o = i * 4;
      px[o] = col[0];
      px[o + 1] = col[1];
      px[o + 2] = col[2];
      px[o + 3] = 255;
    }
  const ink = (i, a) => {
    const o = i * 4;
    px[o] += (C.ink[0] - px[o]) * a;
    px[o + 1] += (C.ink[1] - px[o + 1]) * a;
    px[o + 2] += (C.ink[2] - px[o + 2]) * a;
  };
  for (let y = 0; y < H - 1; y++)
    for (let x = 0; x < W - 1; x++) {
      const i = y * W + x,
        a = cls[i];
      for (const j of [i + 1, i + W]) {
        const b = cls[j];
        if (a === b) continue;
        if (a <= 1 !== b <= 1) {
          ink(i, 0.7);
          ink(j, 0.7);
        } else if (a === 0 || b === 0) ink(a === 1 ? i : j, 0.25);
        else if ((a === 5) !== (b === 5)) ink(i, 0.16);
        else ink(i, 0.1);
      }
    }
  g.putImageData(img, 0, 0);
  const tr = mulberry(7);
  sc.trees.forEach((t, i) => {
    if (!felled(sc, i)) shadowBlob(g, t.x, t.y, t.r, tr);
  });
  const rr = mulberry(11);
  sc.rocks.forEach(([x, y, r]) => rock(g, x, y, r, rr));
  if (sc.kind === 'shore') drawShoreStatic(g, sc, day);
  else if (sc.kind === 'woods') drawWoodsStatic(g);
  const dust = land().snow;
  sc.trees.forEach((t, i) => (felled(sc, i) ? stump(g, t.x, t.y, t.r * 0.42) : pine(g, t, dust)));
  sc.labels.forEach((l) => label(g, l[0], l[1], l[2], l[3], l[4]));
  if (sc.kind !== 'woods') compass(g, 1500, 96);
  sc.cv = cv;
  sc.cvDay = key;
  return cv;
}
export function drawShoreStatic(g, sc, _day) {
  const pr = mulberry(13);
  [
    [-30, 18, 17],
    [8, -22, 14],
    [-6, 4, 21],
  ].forEach(([dx, dy, r]) => rock(g, sc.dock[0] + dx, sc.dock[1] + dy, r, pr));
  sc.drift.forEach(([x, y, a]) => {
    capsuleShadow(g, x + 8, y + 10, 90, 14, a);
    capsule(g, x, y, 90, 14, a, DRIFT, true);
    capsule(g, x + 18, y + 12, 50, 9, a + 0.5, DRIFT, true);
  });
  const [bx, by] = sc.bush,
    br = mulberry(5);
  for (let i = 0; i < 4; i++) {
    const x = bx + (br() - 0.5) * 90,
      y = by + (br() - 0.5) * 60,
      r = 16 + br() * 8;
    shadowBlob(g, x, y, r, br);
    g.fillStyle = css(mix(C.pine, C.grass, 0.45));
    blob(g, x, y, r, 9, 0.4, br);
    g.fill();
    g.strokeStyle = css(C.ink, 0.55);
    g.lineWidth = 1.3;
    g.stroke();
    g.fillStyle = css(mix(C.pine, C.grass, 0.7));
    blob(g, x - 3, y - 4, r * 0.55, 7, 0.4, br);
    g.fill();
    const berries = G.S ? Math.min(6, Math.ceil(G.S.hips / 1.6)) : 6;
    g.fillStyle = css(C.fire);
    for (let j = 0; j < 6; j++) {
      const bx2 = x + (br() - 0.5) * r * 1.4,
        by2 = y + (br() - 0.5) * r * 1.4;
      if (j < berries) {
        g.beginPath();
        g.arc(bx2, by2, 2.6, 0, 6.283);
        g.fill();
      }
    }
  }
  const [ex, ey] = sc.dockEnd,
    iced = iceW() > 0;
  if (iced) {
    g.fillStyle = css(DEEP2);
    g.beginPath();
    g.ellipse(ex + 70, ey + 20, 14, 10, 0, 0, 6.283);
    g.fill();
    g.strokeStyle = css(C.ink, 0.8);
    g.lineWidth = 2;
    g.stroke();
  }
  g.strokeStyle = css(C.ink, 0.9);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(ex - 40, ey - 6);
  g.lineTo(ex + 30, ey - 40);
  g.stroke();
  g.strokeStyle = css(C.snow, 0.6);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(ex + 30, ey - 40);
  g.quadraticCurveTo(ex + 70, ey - 20, ex + 72, ey + 18);
  g.stroke();
}
// night lines: a stake, a line into the water and a little flag with its name
export function drawShoreProps(g, sc) {
  sc = sc || G.current;
  if (!sc.lineSpots) return;
  G.S.lines.forEach((ln, i) => {
    const [x, y] = sc.lineSpots[i],
      a = sc.dockAng;
    if (ln.set) {
      g.strokeStyle = css(C.ink, 0.3);
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x + 4, y + 6);
      g.lineTo(x + Math.cos(a) * 36 + 4, y + Math.sin(a) * 36 - 14);
      g.stroke();
      g.strokeStyle = css(WOOD);
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 36, y + Math.sin(a) * 36 - 20);
      g.stroke();
      g.strokeStyle = css(C.snow, 0.65);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 36, y + Math.sin(a) * 36 - 20);
      g.quadraticCurveTo(x + Math.cos(a) * 80, y + Math.sin(a) * 80 - 6, x + Math.cos(a) * 96, y + Math.sin(a) * 96 + 8);
      g.stroke();
      g.fillStyle = css(C.fire);
      g.fillRect(x - 2, y - 22, 18, 10);
      if (ln.fish) {
        g.fillStyle = css(C.snow);
        g.beginPath();
        g.arc(x + Math.cos(a) * 96, y + Math.sin(a) * 96 + 8, 5, 0, 6.283);
        g.fill();
      }
    } else {
      g.fillStyle = css(C.ink, 0.35);
      g.beginPath();
      g.arc(x, y, 4, 0, 6.283);
      g.fill();
    }
    label(g, ln.n.toUpperCase(), x - 6, y - 36, 15, 'beach');
  });
}
export function drawWoodsStatic(g) {
  // the big deadfall
  const x = 700,
    y = 470,
    a = -0.45;
  capsuleShadow(g, x + 12, y + 14, 200, 26, a);
  const br = mulberry(9);
  for (let i = 0; i < 7; i++) {
    const t = -0.4 + i * 0.13,
      bx = x + Math.cos(a) * 200 * t,
      by = y + Math.sin(a) * 200 * t,
      s = i % 2 ? 1 : -1;
    g.strokeStyle = css(mix(WOOD, C.grass, 0.2));
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(bx + Math.cos(a + s * 1.2) * (30 + br() * 25), by + Math.sin(a + s * 1.2) * (30 + br() * 25));
    g.stroke();
  }
  capsule(g, x, y, 200, 26, a, mix(WOOD, C.grass, 0.18), true);
  g.save();
  g.translate(x + Math.cos(a) * 100, y + Math.sin(a) * 100);
  g.fillStyle = css(mix(C.pine, C.ink, 0.2));
  star(g, 0, 0, 30, 8, 0.6, 1);
  g.fill();
  g.strokeStyle = css(C.ink, 0.6);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  // stumps
  [
    [830, 600],
    [700, 640],
    [900, 420],
  ].forEach(([sx, sy], _i) => {
    g.fillStyle = css(C.ink, 0.28);
    g.beginPath();
    g.arc(sx + 5, sy + 6, 12, 0, 6.283);
    g.fill();
    g.fillStyle = css(mix(C.grass, C.snow, 0.38));
    g.beginPath();
    g.arc(sx, sy, 11, 0, 6.283);
    g.fill();
    g.strokeStyle = css(C.ink, 0.8);
    g.lineWidth = 2;
    g.stroke();
    g.strokeStyle = css(C.ink, 0.3);
    g.lineWidth = 1;
    g.beginPath();
    g.arc(sx, sy, 6, 0, 6.283);
    g.stroke();
  });
  // hare tracks on the trail
  g.fillStyle = css(C.ink, 0.55);
  for (let i = 0; i < 14; i++) {
    const t = i / 14,
      px = 880 + t * 560,
      py = 440 - t * 240;
    g.beginPath();
    g.ellipse(px + (i % 2) * 8, py + (i % 2) * 5, 3, 5, 1, 0, 6.283);
    g.fill();
  }
}
export const LEAN = { x: 735, y: 462, w: 84, h: 132 };
export function drawCampProps(g) {
  const lv = G.S ? G.S.shelter : 0,
    [fx, fy] = firePos(),
    fr = mulberry(3),
    bb = mulberry(21),
    stage = G.S && G.S.flags.introStage != null ? G.S.flags.introStage : 9;
  const log = (x, y, len, a, c) => capsule(g, x, y, len, 10, a, c || WOOD, true);
  // fire ring (outside; it stays as a cold ring once the fire moves into the hut)
  if (stage >= 3) {
    const [ox, oy] = [628, 462];
    g.fillStyle = css(mix(C.ink, C.grass, 0.3));
    g.beginPath();
    g.arc(ox, oy, 19, 0, 6.283);
    g.fill();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.283;
      rock(g, ox + Math.cos(a) * 23, oy + Math.sin(a) * 23, 6, fr);
    }
  }
  // reflector wall behind the fire, then side walls
  if (lv >= 2) {
    for (let i = 0; i < 3; i++) log(584 - i * 9, 462, 104, 1.57, mix(WOOD, C.grass, i % 2 ? 0.08 : 0.2));
    g.fillStyle = css(C.ink, 0.8);
    [
      [590, 406],
      [590, 518],
      [570, 406],
      [570, 518],
    ].forEach(([x, y]) => {
      g.beginPath();
      g.arc(x, y, 3, 0, 6.283);
      g.fill();
    });
  }
  // woodpile, by the trees north-west of the fire
  if (stage >= 4) {
    const n = Math.min(G.S.wood, 12);
    let k = 0;
    for (let r = 0; r < 3 && k < n; r++)
      for (let i = 0; i < 5 - r && k < n; i++, k++)
        capsule(g, 566 + i * 9 + r * 4, 386 + r * -7 + i * 1.5, 48, 8.5, 0.08, mix(WOOD, C.grass, (i + r) % 2 ? 0.1 : 0.25), true);
    if (!n) {
      g.fillStyle = css(mix(C.grass, C.ink, 0.25));
      g.beginPath();
      g.ellipse(590, 388, 30, 12, 0.08, 0, 6.283);
      g.fill();
    }
  }
  // chopping stump with the axe in it
  if (stage >= 4) {
    const x = 566,
      y = 548;
    g.fillStyle = css(C.ink, 0.28);
    g.beginPath();
    g.arc(x + 5, y + 6, 14, 0, 6.283);
    g.fill();
    g.fillStyle = css(mix(C.grass, C.snow, 0.38));
    g.beginPath();
    g.arc(x, y, 13, 0, 6.283);
    g.fill();
    g.strokeStyle = css(C.ink, 0.8);
    g.lineWidth = 2;
    g.stroke();
    g.strokeStyle = css(C.ink, 0.3);
    g.lineWidth = 1;
    [8, 4].forEach((r) => {
      g.beginPath();
      g.arc(x, y, r, 0, 6.283);
      g.stroke();
    });
    g.strokeStyle = css(mix(C.grass, C.ink, 0.6));
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x + 2, y - 2);
    g.lineTo(x + 30, y - 18);
    g.stroke();
    g.fillStyle = css(mix(C.snow, C.ink, 0.55));
    g.save();
    g.translate(x + 1, y - 1);
    g.rotate(-0.52);
    g.fillRect(-4, -9, 8, 16);
    g.restore();
  }
  // drying rack south of the fire, with whatever you caught
  if (stage >= 4) {
    g.strokeStyle = css(C.ink, 0.3);
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(612, 538);
    g.lineTo(676, 538);
    g.stroke();
    g.strokeStyle = css(mix(C.grass, C.ink, 0.65));
    g.lineWidth = 3.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(606, 532);
    g.lineTo(670, 532);
    g.stroke();
    g.fillStyle = css(C.ink);
    [
      [606, 532],
      [670, 532],
    ].forEach(([p, q]) => {
      g.beginPath();
      g.arc(p, q, 4.5, 0, 6.283);
      g.fill();
    });
    for (let i = 0; i < Math.min(G.S.fish, 3); i++) {
      g.save();
      g.translate(620 + i * 20, 544);
      g.rotate(1.57);
      g.fillStyle = css(mix(C.lake, C.snow, 0.5));
      g.beginPath();
      g.ellipse(0, 0, 12, 5, 0, 0, 6.283);
      g.fill();
      g.strokeStyle = css(C.ink, 0.7);
      g.lineWidth = 1.2;
      g.stroke();
      g.beginPath();
      g.moveTo(11, 0);
      g.lineTo(17, -5);
      g.lineTo(17, 5);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }
    for (let i = 0; i < Math.min(G.S.hares, 2); i++) hare(g, 682 + i * 6, 552 + i * 18, 1.57);
  }
  // the pot by the fire
  if (stage >= 4) {
    g.fillStyle = css(C.ink, 0.3);
    g.beginPath();
    g.arc(fx + 32, fy + 30, 10, 0, 6.283);
    g.fill();
    g.fillStyle = css(mix(C.snow, C.ink, 0.6));
    g.beginPath();
    g.arc(fx + 30, fy + 28, 9, 0, 6.283);
    g.fill();
    g.strokeStyle = css(C.ink, 0.9);
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = css(mix(C.lake, C.ink, 0.3));
    g.beginPath();
    g.arc(fx + 30, fy + 28, 6, 0, 6.283);
    g.fill();
  }
  // the shelter
  const { x, y, w, h } = LEAN,
    x0 = x - w / 2,
    y0 = y - h / 2;
  if (stage >= 2 && lv < 3) {
    if (lv >= 1) {
      for (let i = 0; i < 7; i++) {
        const yy = y0 + 8 + i * 19;
        g.fillStyle = css(C.pine);
        star(g, x0 - 4, yy, 11, 7, 0.5, bb() * 6);
        g.fill();
        g.strokeStyle = css(C.ink, 0.5);
        g.lineWidth = 1;
        g.stroke();
      }
    }
    if (lv >= 2) {
      for (let i = 0; i < 2; i++) {
        log(x + 2, y0 - 8 - i * 9, w + 10, 0, mix(WOOD, C.grass, i ? 0.1 : 0.22));
        log(x + 2, y0 + h + 8 + i * 9, w + 10, 0, mix(WOOD, C.grass, i ? 0.22 : 0.1));
      }
    }
    g.fillStyle = css(C.ink, 0.28);
    g.beginPath();
    g.moveTo(x0 + 10, y0 + 10);
    g.lineTo(x0 + w + 14, y0 + 16);
    g.lineTo(x0 + w + 14, y0 + h + 16);
    g.lineTo(x0 + 10, y0 + h + 10);
    g.fill();
    const gr = g.createLinearGradient(x0, 0, x0 + w, 0);
    gr.addColorStop(0, css(mix(C.lake, C.snow, 0.38)));
    gr.addColorStop(1, css(mix(C.lake, C.ink, 0.12)));
    g.fillStyle = gr;
    g.fillRect(x0, y0, w, h);
    g.strokeStyle = css(C.ink, 0.8);
    g.lineWidth = 2.2;
    g.strokeRect(x0, y0, w, h);
    g.strokeStyle = css(C.ink, 0.16);
    g.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(x0 + 4, y0 + (i * h) / 4);
      g.lineTo(x0 + w - 4, y0 + (i * h) / 4 + 3);
      g.stroke();
    }
    if (G.S.day >= 4) {
      g.fillStyle = css(C.snow, clamp((G.S.day - 3) * 0.12, 0, 0.7));
      g.fillRect(x0 + w * 0.45, y0 + 3, w * 0.5, h - 6);
    }
    log(x0, y, h + 40, 1.57, mix(WOOD, C.ink, 0.15));
    g.strokeStyle = css(C.ink, 0.55);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x0, y0 - 20);
    g.lineTo(x0 - 26, y0 - 46);
    g.moveTo(x0, y0 + h + 20);
    g.lineTo(x0 - 26, y0 + h + 46);
    g.moveTo(x0 + w, y0);
    g.lineTo(x0 + w + 22, y0 - 12);
    g.moveTo(x0 + w, y0 + h);
    g.lineTo(x0 + w + 22, y0 + h + 12);
    g.stroke();
    g.fillStyle = css(C.ink, 0.9);
    [
      [x0 - 26, y0 - 46],
      [x0 - 26, y0 + h + 46],
      [x0 + w + 22, y0 - 12],
      [x0 + w + 22, y0 + h + 12],
    ].forEach(([p, q]) => {
      g.beginPath();
      g.arc(p, q, 3, 0, 6.283);
      g.fill();
    });
    if (stage >= 3) {
      g.save();
      g.translate(x0 + 14, y + 40);
      g.rotate(0.3);
      g.fillStyle = css(C.ink, 0.28);
      g.fillRect(-6, -7, 24, 30);
      g.fillStyle = css(mix(C.pine, C.grass, 0.35));
      g.beginPath();
      g.roundRect(-12, -15, 24, 30, 6);
      g.fill();
      g.strokeStyle = css(C.ink, 0.8);
      g.lineWidth = 1.6;
      g.stroke();
      g.fillStyle = css(mix(C.pine, C.ink, 0.25));
      g.beginPath();
      g.roundRect(-9, -13, 18, 9, 4);
      g.fill();
      g.restore();
    }
  }
  if (lv >= 3) {
    // the hut: log walls all round, a snowy roof, a stone chimney over the hearth inside
    g.fillStyle = css(C.ink, 0.3);
    g.fillRect(x0 - 6, y0 - 2, w + 30, h + 24);
    for (let i = 0; i < 2; i++) {
      log(x, y0 - 14 + i * 9, w + 28, 0, mix(WOOD, C.grass, i ? 0.1 : 0.22));
      log(x, y0 + h + 6 + i * 9, w + 28, 0, mix(WOOD, C.grass, i ? 0.22 : 0.1));
      log(x0 - 12 + i * 9, y, h + 28, 1.57, mix(WOOD, C.grass, i ? 0.1 : 0.22));
      log(x0 + w + 4 + i * 9, y, h + 28, 1.57, mix(WOOD, C.grass, i ? 0.22 : 0.1));
    }
    const rg = g.createLinearGradient(x0, 0, x0 + w, 0);
    rg.addColorStop(0, css(mix(C.snow, C.lake, 0.12)));
    rg.addColorStop(1, css(mix(C.snow, C.ink, 0.2)));
    g.fillStyle = rg;
    g.fillRect(x0, y0, w, h);
    g.strokeStyle = css(C.ink, 0.7);
    g.lineWidth = 2;
    g.strokeRect(x0, y0, w, h);
    g.beginPath();
    g.moveTo(x, y0);
    g.lineTo(x, y0 + h);
    g.stroke();
    g.fillStyle = css(mix(C.snow, C.ink, 0.5));
    g.beginPath();
    g.roundRect(fx - 11, fy - 11, 22, 22, 4);
    g.fill();
    g.strokeStyle = css(C.ink, 0.9);
    g.lineWidth = 1.8;
    g.stroke();
    g.fillStyle = css(C.ink, 0.9);
    g.beginPath();
    g.arc(fx, fy, 6, 0, 6.283);
    g.fill();
    g.fillStyle = css(WOOD);
    g.fillRect(x0 - 14, y - 14, 10, 28);
  }
  // the camera crate, under the spruce north of the shelter
  if (stage >= 1) {
    const cx = 742,
      cy = 338;
    g.fillStyle = css(C.ink, 0.3);
    g.fillRect(cx - 14, cy - 8, 34, 24);
    g.fillStyle = '#d9a43a';
    g.fillRect(cx - 18, cy - 12, 34, 24);
    g.strokeStyle = css(C.ink, 0.85);
    g.lineWidth = 1.8;
    g.strokeRect(cx - 18, cy - 12, 34, 24);
    g.fillStyle = '#b8862a';
    g.fillRect(cx - 18, cy - 12, 34, 6);
    g.fillStyle = css(C.ink, 0.85);
    g.beginPath();
    g.arc(cx - 1, cy + 3, 4, 0, 6.283);
    g.fill();
  }
}
export function hare(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = css(C.ink, 0.25);
  g.beginPath();
  g.ellipse(4, 5, 15, 9, 0, 0, 6.283);
  g.fill();
  g.fillStyle = css(FUR);
  g.beginPath();
  g.ellipse(0, 0, 14, 8, 0, 0, 6.283);
  g.fill();
  g.strokeStyle = css(C.ink, 0.7);
  g.lineWidth = 1.2;
  g.stroke();
  g.beginPath();
  g.ellipse(-13, -4, 4, 7, 0.6, 0, 6.283);
  g.ellipse(-12, 4, 4, 7, -0.6, 0, 6.283);
  g.fill();
  g.stroke();
  g.restore();
}
export function drawWoodsProps(g) {
  {
    const x = 862,
      y = 566;
    g.fillStyle = css(C.ink, 0.25);
    g.beginPath();
    g.ellipse(x + 14, y + 10, 30, 9, 0.5, 0, 6.283);
    g.fill();
    g.strokeStyle = css(mix(C.snow, C.grass, 0.45));
    g.lineWidth = 3;
    g.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283 + 0.3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * (16 + (i % 3) * 6), y + Math.sin(a) * (16 + (i % 3) * 6));
      g.stroke();
    }
    g.fillStyle = css(mix(C.snow, C.grass, 0.35));
    g.beginPath();
    g.arc(x, y, 9, 0, 6.283);
    g.fill();
    g.strokeStyle = css(C.ink, 0.8);
    g.lineWidth = 1.6;
    g.stroke();
    if ((G.S.pitch || 0) < N.pitchMax) {
      g.fillStyle = css(C.fire, 0.9);
      g.beginPath();
      g.arc(x + 3, y - 2, 2.6, 0, 6.283);
      g.fill();
    }
  }
  SNARES.forEach(([x, y], i) => {
    const set = i < G.S.snares;
    g.strokeStyle = css(C.ink, set ? 0.9 : 0.25);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x - 8, y - 10);
    g.lineTo(x - 8, y + 10);
    g.moveTo(x + 8, y - 10);
    g.lineTo(x + 8, y + 10);
    g.stroke();
    if (set) {
      g.strokeStyle = css(C.snow, 0.9);
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(x, y, 7, 0, 6.283);
      g.stroke();
    }
    if (i < G.S.caught) hare(g, x + 4, y + 16, 0.3);
  });
}
export function ensureScene(k) {
  const ms = G.S ? G.S.mapSeed | 0 : 0;
  if (!scenes[k] || scenes[k].ms !== ms) scenes[k] = buildScene(k, ms);
  return scenes[k];
}
export function prefetch() {
  setTimeout(() => {
    ensureScene('shore');
    setTimeout(() => ensureScene('woods'), 60);
  }, 60);
}
export const scenes = {};
