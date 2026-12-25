import { BEACH, C, DEEP2, DRIFT, FUR, H, ICE, ICE2, W, WOOD, clamp, css, log2, mix, mulberry, sideStump, spruce } from './art.ts';
import { N } from './numbers.ts';
import { iceW, iced, land, wxNow } from './run.ts';
import { G } from './state.ts';

export function firePos() {
  const p = SP.camp;
  return G.S && G.S.shelter >= 3 ? [p.shelter[0] + 96, p.shelter[1] + 6] : p.fire;
}
export const HZ = 430;
export const SP = {
  camp: {
    ground: 728,
    fire: [872, 722],
    pot: [924, 728],
    refl: [968, 730],
    shelter: [600, 700],
    pile: [318, 722],
    cache: [196, 728],
    rack: [1070, 690],
    pack: [700, 726],
    stump: [408, 742],
    crate: [1110, 732],
    exits: [
      ['woods', 70, 718],
      ['shore', 1530, 724],
    ],
  },
  shore: {
    ground: 736,
    rock: [1010, 745],
    lines: [
      [700, 730],
      [840, 748],
    ],
    bush: [420, 690],
    drift: [465, 768],
    exits: [['camp', 70, 722]],
  },
  woods: {
    ground: 730,
    deadfall: [640, 726],
    snag: [880, 722],
    snares: [
      [1060, 738],
      [1170, 734],
      [1280, 740],
    ],
    exits: [['camp', 70, 720]],
  },
};
export const sideTrees = {};
export function sideScene(kind) {
  const ms = G.S ? G.S.mapSeed | 0 : 0;
  const key = kind + ms;
  if (sideTrees[key]) return sideTrees[key];
  const r = mulberry(9000 + ms * 7 + kind.length * 131),
    o = { kind, far: [], mid: [], front: [], fell: [], hills: [] };
  for (let x = -40; x < W + 60; x += 50 + r() * 40) o.hills.push([x, HZ - 30 - r() * 70]);
  for (let i = 0; i < 90; i++) o.far.push({ x: r() * W, b: HZ + 18 + r() * 14, h: 34 + r() * 34 });
  if (kind === 'camp') {
    for (let i = 0; i < 34; i++) {
      const x = r() * W;
      if (x > 930 && x < 1080) continue;
      o.mid.push({ x, b: 600 + r() * 40, h: 170 + r() * 120, click: true });
    }
    o.front = [
      { x: 120, b: 930, h: 860 },
      { x: 250, b: 960, h: 640 },
      { x: 1460, b: 950, h: 900 },
      { x: 1590, b: 930, h: 700 },
    ];
  } else if (kind === 'shore') {
    for (let i = 0; i < 24; i++) {
      const x = r() * 560;
      o.mid.push({ x, b: 560 + x * 0.15 + r() * 40, h: 150 + r() * 120, click: true });
    }
    o.front = [{ x: 40, b: 960, h: 880 }];
  } else {
    for (let i = 0; i < 40; i++) o.mid.push({ x: r() * W, b: 560 + r() * 40, h: 200 + r() * 140 });
    const xs = [];
    for (let i = 0; i < 16; i++) {
      let x;
      for (let k = 0; k < 30; k++) {
        x = 180 + r() * 1240;
        if (Math.abs(x - 640) > 170 && Math.abs(x - 1170) > 170 && xs.every((q) => Math.abs(q - x) > 62)) break;
      }
      xs.push(x);
    }
    xs.sort((a, b) => a - b).forEach((x) => o.fell.push({ x, b: 640 + r() * 60, h: 230 + r() * 90 }));
    o.fell.sort((a, b) => a.b - b.b);
    o.front = [
      { x: 90, b: 950, h: 900 },
      { x: 1520, b: 940, h: 860 },
    ];
  }
  o.mid.sort((a, b) => a.b - b.b);
  return (sideTrees[key] = o);
}
export const sideBg = {};
export function skyCols() {
  const w = wxNow();
  return w === 'clear' ? ['#20364a', '#6d8aa0', '#c9cfc8'] : w === 'storm' ? ['#2a3238', '#59656b', '#8e9894'] : ['#3e4b55', '#7c8a92', '#b9c0bc'];
}
export function drawSideBg(kind) {
  const day = G.S.day,
    sc = sideScene(kind),
    key = [kind, day, wxNow(), G.S.felled.length, G.S.mapSeed, land().season].join();
  if (sideBg[kind] && sideBg[kind].key === key) return sideBg[kind].cv;
  const cv = (sideBg[kind] && sideBg[kind].cv) || document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d'),
    rr = mulberry(day * 31 + kind.length);
  const dust = land().snow,
    sk = skyCols();
  const sky = g.createLinearGradient(0, 0, 0, HZ + 40);
  sky.addColorStop(0, sk[0]);
  sky.addColorStop(0.7, sk[1]);
  sky.addColorStop(1, sk[2]);
  g.fillStyle = sky;
  g.fillRect(0, 0, W, HZ + 60);
  g.fillStyle = css(mix(C.lake, C.ink, 0.25));
  g.beginPath();
  g.moveTo(0, HZ + 30);
  sc.hills.forEach(([x, y]) => g.lineTo(x, y));
  g.lineTo(W, HZ + 30);
  g.closePath();
  g.fill();
  g.fillStyle = css(C.snow, 0.35 * dust);
  g.beginPath();
  g.moveTo(0, HZ + 30);
  sc.hills.forEach(([x, y]) => g.lineTo(x, y + 4));
  g.lineTo(W, HZ + 30);
  g.closePath();
  g.fill();
  const iw = iceW();
  if (kind !== 'woods') {
    const top = kind === 'shore' ? HZ + 18 : HZ + 22;
    g.fillStyle = css(mix(C.lake, C.ink, 0.1));
    g.fillRect(0, top, W, H - top);
    g.fillStyle = css(mix(C.lake, C.snow, 0.25), 0.6);
    for (let i = 0; i < 40; i++) g.fillRect(rr() * W, top + rr() * (H - top), 40 + rr() * 90, 2);
    if (iw > 0) {
      const f = Math.min(1, iw / 0.16);
      g.fillStyle = css(ICE);
      g.fillRect(0, top, W, (H - top) * f);
      g.fillStyle = css(ICE2, 0.7);
      for (let i = 0; i < 30; i++) g.fillRect(rr() * W, top + rr() * (H - top) * f, 60 + rr() * 120, 3);
    }
  }
  sc.far.forEach((t) => spruce(g, t.x, t.b, t.h, mix(C.pine, C.lake, 0.55), true, dust, rr));
  const gnd = SP[kind].ground,
    snowC = dust <= 0 ? mix(C.grass, C.ink, land().season === 'autumn' ? 0.06 : 0.14) : mix(C.snow, C.grass, Math.max(0, 0.5 - dust * 0.7)),
    ground = g.createLinearGradient(0, 560, 0, H);
  ground.addColorStop(0, css(mix(snowC, C.lake, 0.12)));
  ground.addColorStop(1, css(snowC));
  g.fillStyle = ground;
  g.beginPath();
  if (kind === 'shore') {
    g.moveTo(0, 560);
    g.lineTo(560, 610);
    g.quadraticCurveTo(800, 700, 1060, 760);
    g.lineTo(1250, H);
    g.lineTo(0, H);
  } else {
    g.moveTo(0, 600);
    g.quadraticCurveTo(W * 0.5, 560, W, 600);
    g.lineTo(W, H);
    g.lineTo(0, H);
  }
  g.closePath();
  g.fill();
  if (kind === 'camp') {
    g.fillStyle = css(mix(C.lake, C.snow, iw > 0 ? 0.6 : 0.15));
    g.beginPath();
    g.moveTo(930, 585);
    g.quadraticCurveTo(1005, 575, 1080, 588);
    g.lineTo(1080, 600);
    g.lineTo(930, 600);
    g.fill();
  }
  sc.mid.forEach((t) => spruce(g, t.x, t.b, t.h, mix(C.pine, C.lake, 0.15), true, dust, rr));
  // ground in front of the trees, with drifts that grow
  g.fillStyle = ground;
  g.beginPath();
  if (kind === 'shore') {
    g.moveTo(0, 650);
    g.quadraticCurveTo(400, 660, 700, 700);
    g.quadraticCurveTo(900, 735, 1060, 770);
    g.lineTo(1250, H);
    g.lineTo(0, H);
  } else {
    g.moveTo(0, 660);
    g.quadraticCurveTo(W * 0.5, 640, W, 660);
    g.lineTo(W, H);
    g.lineTo(0, H);
  }
  g.closePath();
  g.fill();
  g.fillStyle = css(dust > 0 ? C.snow : mix(C.grass, C.snow, 0.35), dust > 0 ? 0.2 + dust * 0.4 : 0.35);
  for (let i = 0; i < 14; i++) {
    const x = rr() * W,
      y = gnd - 20 + rr() * 150;
    if (kind === 'shore' && x > 1000) continue;
    g.beginPath();
    g.ellipse(x, y, 60 + rr() * 120, 6 + rr() * 8, 0, 0, 6.283);
    g.fill();
  }
  if (dust < 0.5) {
    g.fillStyle = css(dust > 0 ? C.grass : mix(C.grass, C.pine, 0.45), 0.8 - dust);
    for (let i = 0; i < (dust > 0 ? 120 : 320); i++) {
      const x = rr() * W,
        y = gnd - 30 + rr() * 170;
      if (kind === 'shore' && x > 950) continue;
      g.fillRect(x, y, 2, -6 - rr() * 8);
    }
  }
  // paths out of each place
  g.strokeStyle = css(mix(snowC, C.ink, 0.18));
  g.lineWidth = 26;
  g.lineCap = 'round';
  SP[kind].exits.forEach(([, x, y]) => {
    g.beginPath();
    g.moveTo(x < W / 2 ? -20 : W + 20, y - 10);
    g.quadraticCurveTo(x < W / 2 ? x + 120 : x - 120, y + 10, x < W / 2 ? x + 260 : x - 260, y + 24);
    g.stroke();
  });
  if (kind === 'shore') {
    g.fillStyle = css(BEACH);
    g.beginPath();
    g.moveTo(600, 684);
    g.quadraticCurveTo(900, 738, 1060, 770);
    g.lineTo(1250, H);
    g.lineTo(1140, H);
    g.quadraticCurveTo(1000, 800, 820, 752);
    g.quadraticCurveTo(700, 722, 600, 700);
    g.closePath();
    g.fill();
  }
  if (kind === 'woods')
    sc.fell.forEach((t, i) => (G.S.felled.includes(i) ? sideStump(g, t.x, t.b, t.h / 300) : spruce(g, t.x, t.b, t.h, C.pine, true, dust, rr)));
  sideBg[kind] = { cv, key };
  return cv;
}
export function drawSideFront(g, kind) {
  const sc = sideScene(kind),
    rr = mulberry(5 + G.S.day),
    dust = land().snow;
  sc.front.forEach((t) => spruce(g, t.x, t.b, t.h, mix(C.pine, C.ink, 0.55), true, dust * 0.8, rr));
}
export function drawSideProps(g) {
  const k = G.S.site,
    p = SP[k];
  if (k === 'camp') {
    const stage = G.S.flags.introStage != null ? G.S.flags.introStage : 9,
      [sx, sy] = p.shelter;
    // the camera crate, under the spruce at the edge of camp
    if (stage >= 1) {
      const [cx, cy] = p.crate;
      g.fillStyle = css(C.ink, 0.25);
      g.beginPath();
      g.ellipse(cx + 6, cy + 2, 46, 8, 0, 0, 6.283);
      g.fill();
      g.fillStyle = '#d9a43a';
      g.fillRect(cx - 40, cy - 46, 80, 46);
      g.fillStyle = '#b8862a';
      g.fillRect(cx - 40, cy - 46, 80, 9);
      g.strokeStyle = css(C.ink, 0.8);
      g.lineWidth = 2;
      g.strokeRect(cx - 40, cy - 46, 80, 46);
      g.fillStyle = css(C.ink, 0.85);
      g.beginPath();
      g.arc(cx, cy - 20, 8, 0, 6.283);
      g.fill();
      g.fillStyle = css(mix(C.lake, C.snow, 0.3));
      g.beginPath();
      g.arc(cx, cy - 20, 3.5, 0, 6.283);
      g.fill();
      g.fillStyle = css(C.ink, 0.85);
      g.fillRect(cx - 14, cy - 54, 28, 8);
    }
    // shelter: a tarp lean-to, open toward the fire, that grows into a log hut
    if (stage >= 2) {
      g.fillStyle = css(C.ink, 0.22);
      g.beginPath();
      g.ellipse(sx, sy + 30, 190, 18, 0, 0, 6.283);
      g.fill();
      if (G.S.b && G.S.b.dug > 0) {
        // the earth dugout: a pit, then log walls, then a roof banked with soil
        const lx = sx - 170,
          rx = sx + 150,
          dg = G.S.b.dug;
        g.fillStyle = css(mix(C.ink, C.grass, 0.35));
        g.beginPath();
        g.ellipse(sx - 10, sy + 22, 180, 26, 0, 0, 6.283);
        g.fill();
        if (dg >= 2) for (let i = 0; i < 3; i++) log2(g, lx + 10, sy + 10 - i * 15, rx - lx - 20, 7.5, mix(WOOD, C.grass, i % 2 ? 0.1 : 0.25));
        if (dg >= 3) {
          g.fillStyle = css(mix(C.grass, C.ink, 0.45));
          g.beginPath();
          g.moveTo(lx - 10, sy + 24);
          g.quadraticCurveTo(sx - 10, sy - 120, rx + 10, sy + 24);
          g.closePath();
          g.fill();
          g.fillStyle = css(C.snow, clamp(land().snow, 0, 0.8));
          g.beginPath();
          g.moveTo(lx + 20, sy - 6);
          g.quadraticCurveTo(sx - 10, sy - 112, rx - 20, sy - 6);
          g.quadraticCurveTo(sx - 10, sy - 80, lx + 20, sy - 6);
          g.fill();
          g.fillStyle = css(G.S.fire > 0 ? mix(C.fire, C.ink, 0.3) : C.ink, 0.9);
          g.beginPath();
          g.roundRect(rx - 80, sy - 34, 44, 58, [6, 6, 0, 0]);
          g.fill();
        } else {
          g.fillStyle = css(mix(C.lake, C.snow, 0.3));
          g.beginPath();
          g.moveTo(lx + 10, sy + 6);
          g.lineTo(sx - 10, sy - 30);
          g.lineTo(rx - 10, sy + 6);
          g.closePath();
          g.fill();
          g.strokeStyle = css(WOOD);
          g.lineWidth = 5;
          [lx + 16, rx - 16].forEach((x) => {
            g.beginPath();
            g.moveTo(x, sy + 20);
            g.lineTo(x, sy - 6);
            g.stroke();
          });
        }
      } else if (G.S.b && G.S.b.st === 0) {
        // tarp on the ground: pegged low over the bag, a hand's height off the snow
        const lx = sx - 140,
          rx = sx + 110;
        g.fillStyle = css(mix(C.lake, C.snow, 0.3));
        g.beginPath();
        g.moveTo(lx, sy + 26);
        g.quadraticCurveTo(sx - 20, sy - 40, rx, sy + 26);
        g.closePath();
        g.fill();
        g.fillStyle = css(mix(C.lake, C.ink, 0.2), 0.85);
        g.beginPath();
        g.moveTo(rx - 60, sy + 26);
        g.quadraticCurveTo(rx - 30, sy - 6, rx, sy + 26);
        g.closePath();
        g.fill();
        if (land().snow > 0) {
          g.fillStyle = css(C.snow, clamp(land().snow, 0, 0.85));
          g.beginPath();
          g.moveTo(lx + 10, sy + 20);
          g.quadraticCurveTo(sx - 20, sy - 34, rx - 10, sy + 20);
          g.quadraticCurveTo(sx - 20, sy - 20, lx + 10, sy + 20);
          g.fill();
        }
        g.strokeStyle = css(C.ink, 0.6);
        g.lineWidth = 1.3;
        [
          [lx, sy + 26],
          [rx, sy + 26],
        ].forEach(([x, y]) => {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + (x < sx ? -24 : 24), y + 6);
          g.stroke();
        });
        if (stage >= 3) {
          const [px, py] = p.pack;
          g.fillStyle = css(mix(C.pine, C.grass, 0.3));
          g.beginPath();
          g.roundRect(px - 20, py - 48, 40, 50, 9);
          g.fill();
          g.strokeStyle = css(C.ink, 0.7);
          g.lineWidth = 1.6;
          g.stroke();
        }
      } else if (G.S.shelter < 3) {
        const top = sy - 118,
          lx = sx - 150,
          rx = sx + 120;
        if (G.S.b ? G.S.b.bed : G.S.shelter >= 1) {
          g.fillStyle = css(C.pine);
          for (let i = 0; i < 10; i++) {
            g.beginPath();
            g.ellipse(lx + 50 + i * 22, sy + 22, 16, 6, 0, 0, 6.283);
            g.fill();
          }
        }
        g.strokeStyle = css(WOOD);
        g.lineWidth = 8;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(rx, sy + 28);
        g.lineTo(rx, top - 14);
        g.moveTo(rx - 30, top - 6);
        g.lineTo(rx + 26, top - 6);
        g.stroke();
        g.fillStyle = css(mix(C.lake, C.snow, 0.3));
        g.beginPath();
        g.moveTo(lx, sy + 26);
        g.lineTo(rx, top);
        g.lineTo(rx, top + 16);
        g.lineTo(lx + 30, sy + 26);
        g.closePath();
        g.fill();
        g.fillStyle = css(mix(C.lake, C.ink, 0.2), 0.85);
        g.beginPath();
        g.moveTo(lx + 30, sy + 26);
        g.lineTo(rx, top + 16);
        g.lineTo(rx, sy + 26);
        g.closePath();
        g.fill();
        if (land().snow > 0) {
          g.fillStyle = css(C.snow, clamp(land().snow, 0, 0.85));
          g.beginPath();
          g.moveTo(lx + 4, sy + 22);
          g.lineTo(rx - 6, top + 2);
          g.lineTo(rx - 6, top + 9);
          g.lineTo(lx + 20, sy + 24);
          g.closePath();
          g.fill();
        }
        if (G.S.shelter >= 2)
          for (let i = 0; i < 3; i++) log2(g, lx + 40, sy + 18 - i * 17, rx - lx - 40, 8.5, mix(WOOD, C.grass, i % 2 ? 0.1 : 0.25));
        g.strokeStyle = css(C.ink, 0.6);
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(rx, top - 6);
        g.lineTo(rx + 60, sy + 30);
        g.stroke();
        if (stage >= 3) {
          const [px, py] = p.pack;
          g.fillStyle = css(mix(C.pine, C.grass, 0.3));
          g.beginPath();
          g.roundRect(px - 20, py - 48, 40, 50, 9);
          g.fill();
          g.strokeStyle = css(C.ink, 0.7);
          g.lineWidth = 1.6;
          g.stroke();
          g.fillStyle = css(mix(C.pine, C.ink, 0.25));
          g.beginPath();
          g.roundRect(px - 16, py - 46, 32, 16, 6);
          g.fill();
        }
      } else {
        // the hut: log walls, a snowy roof, a stone chimney, a door with firelight
        const lx = sx - 150,
          rx = sx + 140,
          top = sy - 96;
        for (let i = 0; i < 7; i++) log2(g, lx, sy + 18 - i * 16, rx - lx, 8.5, mix(WOOD, C.grass, i % 2 ? 0.1 : 0.25));
        g.fillStyle = css(land().snow > 0 ? mix(C.snow, C.ink, 0.12) : mix(C.grass, C.ink, 0.4));
        g.beginPath();
        g.moveTo(lx - 20, top + 4);
        g.lineTo(sx - 10, top - 58);
        g.lineTo(rx + 20, top + 4);
        g.closePath();
        g.fill();
        g.strokeStyle = css(C.ink, 0.55);
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = css(mix(C.snow, C.ink, 0.45));
        g.fillRect(rx - 58, top - 62, 30, 52);
        for (let i = 0; i < 4; i++) {
          g.strokeStyle = css(C.ink, 0.35);
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(rx - 58, top - 50 + i * 12);
          g.lineTo(rx - 28, top - 50 + i * 12);
          g.stroke();
        }
        g.fillStyle = css(G.S.fire > 0 ? mix(C.fire, C.ink, 0.25) : mix(C.ink, C.grass, 0.2));
        g.beginPath();
        g.roundRect(rx - 70, sy - 62, 46, 86, [6, 6, 0, 0]);
        g.fill();
        g.strokeStyle = css(C.ink, 0.8);
        g.lineWidth = 2;
        g.stroke();
      }
    }
    // fire pit (stays as a ring outside once the fire moves into the hut)
    if (stage >= 3 && G.S.b && !G.S.b.pit) {
      const [ox, oy] = p.fire;
      g.fillStyle = css(mix(C.ink, C.grass, 0.4));
      g.beginPath();
      g.ellipse(ox, oy + 4, 40, 9, 0, 0, 6.283);
      g.fill();
      if (G.S.shelter < 3)
        [[-0.35], [0.35]].forEach(([a]) => {
          g.save();
          g.translate(ox, oy - 2);
          g.rotate(a);
          g.fillStyle = css(WOOD);
          g.fillRect(-34, -5, 68, 10);
          g.restore();
        });
    } else if (stage >= 3) {
      const [ox, oy] = p.fire;
      if (G.S.b && G.S.b.pit >= 2) {
        g.fillStyle = css([150, 104, 72]);
        g.beginPath();
        g.ellipse(ox, oy + 4, 58, 14, 0, 0, 6.283);
        g.fill();
      }
      g.fillStyle = css(mix(C.ink, C.grass, 0.3));
      g.beginPath();
      g.ellipse(ox, oy + 4, 52, 12, 0, 0, 6.283);
      g.fill();
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        g.fillStyle = css(mix(C.snow, C.ink, 0.45 + (i % 2) * 0.1));
        g.beginPath();
        g.ellipse(ox + Math.cos(a) * 52, oy + 6 + Math.sin(a) * -6, 12, 8, 0, 0, 6.283);
        g.fill();
      }
      if (G.S.shelter < 3)
        [[-0.35], [0.35]].forEach(([a]) => {
          g.save();
          g.translate(ox, oy - 4);
          g.rotate(a);
          g.fillStyle = css(WOOD);
          g.fillRect(-38, -5, 76, 10);
          g.restore();
        });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI;
        g.fillStyle = css(mix(C.snow, C.ink, 0.35));
        g.beginPath();
        g.ellipse(ox + Math.cos(a) * 52, oy + 10 + Math.sin(a) * 8, 13, 8, 0, 0, 6.283);
        g.fill();
      }
    }
    // the reflector: a short log wall behind the fire that throws the heat back under the tarp
    if (G.S.b ? G.S.b.refl : G.S.shelter === 2) {
      const [qx, qy] = p.refl;
      g.fillStyle = css(C.ink, 0.22);
      g.beginPath();
      g.ellipse(qx + 8, qy + 4, 40, 7, 0, 0, 6.283);
      g.fill();
      for (let i = 0; i < 5; i++) {
        g.fillStyle = css(mix(WOOD, C.grass, i % 2 ? 0.1 : 0.25));
        g.beginPath();
        g.moveTo(qx - 14, qy - i * 17);
        g.lineTo(qx + 26, qy - 8 - i * 17);
        g.lineTo(qx + 26, qy - 24 - i * 17);
        g.lineTo(qx - 14, qy - 16 - i * 17);
        g.closePath();
        g.fill();
        g.fillStyle = css(mix(C.fire, C.snow, 0.5));
        g.beginPath();
        g.ellipse(qx - 14, qy - 8 - i * 17, 5, 8, 0, 0, 6.283);
        g.fill();
        g.strokeStyle = css(C.ink, 0.5);
        g.lineWidth = 1;
        g.stroke();
      }
      g.strokeStyle = css(WOOD);
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(qx - 20, qy + 6);
      g.lineTo(qx - 20, qy - 96);
      g.moveTo(qx + 32, qy - 2);
      g.lineTo(qx + 32, qy - 104);
      g.stroke();
    }
    if (stage < 4) return;
    // woodpile: as tall as your wood
    const n = Math.min(G.S.wood, 15);
    let c = 0;
    for (let r = 0; r < 5 && c < n; r++)
      for (let i = 0; i < 4 - (r >> 1) && c < n; i++, c++)
        log2(g, p.pile[0] - 60 + i * 8 + r * 6, p.pile[1] - r * 15, 95, 7.5, mix(WOOD, C.grass, (i + r) % 2 ? 0.1 : 0.25));
    // drying rack with fish and hares
    if (G.S.b && G.S.b.cache > 0) {
      const [qx, qy] = p.cache,
        up = G.S.b.cache >= 3 ? 60 : 0;
      if (up) {
        g.strokeStyle = css(WOOD);
        g.lineWidth = 7;
        [qx - 34, qx + 34].forEach((x) => {
          g.beginPath();
          g.moveTo(x, qy + 4);
          g.lineTo(x, qy - up);
          g.stroke();
        });
      }
      g.fillStyle = css(C.ink, 0.22);
      g.beginPath();
      g.ellipse(qx + 4, qy + 4, 52, 8, 0, 0, 6.283);
      g.fill();
      for (let i = 0; i < 3; i++) log2(g, qx - 46, qy - 8 - up - i * 14, 92, 7, mix(WOOD, C.grass, i % 2 ? 0.1 : 0.25));
      if (G.S.b.cache >= 2) {
        g.strokeStyle = css([150, 104, 72]);
        g.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          g.moveTo(qx - 44, qy - 1 - up - i * 14);
          g.lineTo(qx + 44, qy - 1 - up - i * 14);
          g.stroke();
        }
      }
      g.fillStyle = css(mix(C.snow, C.ink, 0.45));
      g.beginPath();
      g.ellipse(qx, qy - 50 - up, 48, 9, 0, 0, 6.283);
      g.fill();
    }
    if (!G.S.b || G.S.b.rack > 0) {
      const [rx, ry] = p.rack;
      g.strokeStyle = css(WOOD);
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(rx - 70, ry + 36);
      g.lineTo(rx - 55, ry - 60);
      g.moveTo(rx + 70, ry + 36);
      g.lineTo(rx + 55, ry - 60);
      g.moveTo(rx - 66, ry - 56);
      g.lineTo(rx + 66, ry - 56);
      g.stroke();
      for (let i = 0; i < Math.min(G.S.fish, 4); i++) {
        const x = rx - 45 + i * 28;
        g.strokeStyle = css(C.ink, 0.7);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, ry - 56);
        g.lineTo(x, ry - 44);
        g.stroke();
        g.fillStyle = css(mix(C.lake, C.snow, 0.55));
        g.beginPath();
        g.ellipse(x, ry - 24, 6, 20, 0, 0, 6.283);
        g.fill();
      }
      for (let i = 0; i < Math.min(G.S.hares, 2); i++) {
        const x = rx + 30 - i * 26;
        g.fillStyle = css(FUR);
        g.beginPath();
        g.ellipse(x, ry - 18, 9, 22, 0, 0, 6.283);
        g.fill();
        g.beginPath();
        g.ellipse(x - 4, ry - 46, 3, 9, -0.2, 0, 6.283);
        g.ellipse(x + 4, ry - 46, 3, 9, 0.2, 0, 6.283);
        g.fill();
      }
      if (G.S.b && G.S.b.rack >= 2) {
        g.fillStyle = css(mix(WOOD, C.ink, 0.2));
        g.beginPath();
        g.moveTo(rx - 86, ry - 62);
        g.lineTo(rx, ry - 96);
        g.lineTo(rx + 86, ry - 62);
        g.lineTo(rx + 80, ry - 56);
        g.lineTo(rx, ry - 86);
        g.lineTo(rx - 80, ry - 56);
        g.closePath();
        g.fill();
      }
    }
    // the pot on its stone, by the fire
    if (G.S.shelter < 3) {
      const [ox, oy] = p.pot;
      g.fillStyle = css(mix(C.snow, C.ink, 0.45));
      g.beginPath();
      g.ellipse(ox, oy + 2, 20, 8, 0, 0, 6.283);
      g.fill();
      g.fillStyle = css([52, 56, 58]);
      g.beginPath();
      g.moveTo(ox - 15, oy - 26);
      g.lineTo(ox + 15, oy - 26);
      g.lineTo(ox + 12, oy - 4);
      g.quadraticCurveTo(ox, oy + 1, ox - 12, oy - 4);
      g.closePath();
      g.fill();
      g.fillStyle = css([80, 86, 88]);
      g.fillRect(ox - 17, oy - 29, 34, 4);
      g.strokeStyle = css([40, 42, 44]);
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(ox, oy - 29, 13, Math.PI, 0);
      g.stroke();
    }
    // chopping stump with the axe
    const [kx, ky] = p.stump;
    sideStump(g, kx, ky, 1.4);
    g.strokeStyle = css(mix(C.grass, C.ink, 0.6));
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(kx - 4, ky - 31);
    g.lineTo(kx + 30, ky - 70);
    g.stroke();
    g.fillStyle = css(mix(C.snow, C.ink, 0.55));
    g.save();
    g.translate(kx - 2, ky - 33);
    g.rotate(-0.85);
    g.fillRect(-6, -14, 12, 24);
    g.restore();
  }
  if (k === 'shore') {
    // rose hips at the forest edge
    const [bx, by] = p.bush,
      br = mulberry(5),
      berries = Math.min(14, Math.ceil(G.S.hips * 2));
    for (let i = 0; i < 4; i++) {
      const x = bx - 60 + i * 40,
        y = by + br() * 10;
      g.fillStyle = css(mix(C.pine, C.grass, 0.45));
      g.beginPath();
      g.ellipse(x, y, 34, 24, 0, 0, 6.283);
      g.fill();
    }
    g.fillStyle = css(C.fire);
    for (let i = 0; i < berries; i++) {
      g.beginPath();
      g.arc(bx - 80 + br() * 170, by - 14 + br() * 28, 3.5, 0, 6.283);
      g.fill();
    }
    // driftwood
    log2(g, 380, 770, 170, 10, DRIFT);
    log2(g, 430, 752, 90, 7, DRIFT);
    // the rocky point and your rod
    const [rx, ry] = p.rock;
    [
      [-60, 6, 36],
      [0, -8, 46],
      [50, 10, 30],
    ].forEach(([dx, dy, r]) => {
      g.fillStyle = css(mix(C.snow, C.ink, 0.42));
      g.beginPath();
      g.ellipse(rx + dx, ry + dy, r * 1.2, r * 0.6, 0, 0, 6.283);
      g.fill();
      g.fillStyle = css(C.snow, 0.6);
      g.beginPath();
      g.ellipse(rx + dx - 6, ry + dy - r * 0.35, r * 0.7, r * 0.18, 0, 0, 6.283);
      g.fill();
    });
    g.strokeStyle = css(WOOD);
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(rx + 20, ry - 24);
    g.lineTo(rx + 150, ry - 160);
    g.stroke();
    g.strokeStyle = css(C.snow, 0.55);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(rx + 150, ry - 160);
    g.quadraticCurveTo(rx + 230, ry - 110, rx + 250, ry + 40);
    g.stroke();
    if (iced()) {
      g.fillStyle = css(DEEP2);
      g.beginPath();
      g.ellipse(rx + 250, ry + 46, 20, 6, 0, 0, 6.283);
      g.fill();
    }
    // night lines with their names
    G.S.lines.forEach((ln, i) => {
      const [x, y] = p.lines[i];
      g.textAlign = 'center';
      if (ln.set) {
        g.strokeStyle = css(WOOD);
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 30, y - 70);
        g.stroke();
        g.strokeStyle = css(C.snow, 0.55);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x + 30, y - 70);
        g.quadraticCurveTo(x + 120, y - 40, x + 170, y + 20);
        g.stroke();
        g.fillStyle = css(C.fire);
        g.fillRect(x + 30, y - 70, 22, 12);
        if (ln.fish) {
          g.fillStyle = css(C.snow);
          g.beginPath();
          g.arc(x + 170, y + 20, 6, 0, 6.283);
          g.fill();
        }
      } else {
        g.fillStyle = css(C.ink, 0.35);
        g.beginPath();
        g.ellipse(x, y, 8, 3, 0, 0, 6.283);
        g.fill();
      }
      g.font = '700 17px "Barlow Condensed",sans-serif';
      try {
        g.letterSpacing = '2px';
      } catch {
    // Private window or a full disk: play on without it.
  }
      g.fillStyle = css(C.ink, 0.8);
      g.fillText(ln.n.toUpperCase(), x, y + 26);
      try {
        g.letterSpacing = '0px';
      } catch {
    // Private window or a full disk: play on without it.
  }
      g.textAlign = 'left';
    });
  }
  if (k === 'woods') {
    // the deadfall, shorter with every cut
    const [dx, dy] = p.deadfall,
      len = Math.max(0, (300 * G.S.deadfall) / N.deadfall);
    if (len > 0) {
      g.fillStyle = css(C.ink, 0.22);
      g.beginPath();
      g.ellipse(dx + len / 2 - 150, dy + 14, len / 2 + 20, 10, 0, 0, 6.283);
      g.fill();
      log2(g, dx - 150, dy - 6, len, 16, mix(WOOD, C.grass, 0.18));
      g.strokeStyle = css(mix(WOOD, C.grass, 0.2));
      g.lineWidth = 5;
      for (let i = 0; i < 6; i++) {
        const x = dx - 140 + (i * len) / 6;
        g.beginPath();
        g.moveTo(x, dy - 16);
        g.lineTo(x + (i % 2 ? 18 : -14), dy - 44);
        g.stroke();
      }
    }
    for (let i = 0; i < N.deadfall - G.S.deadfall && i < 6; i++) sideStump(g, dx - 170 + i * 30, dy + 30, 0.6);
    // the old snag where the pitch runs
    {
      const [nx, ny] = p.snag;
      g.fillStyle = css(C.ink, 0.22);
      g.beginPath();
      g.ellipse(nx + 6, ny + 4, 30, 7, 0, 0, 6.283);
      g.fill();
      g.fillStyle = css(mix(WOOD, C.ink, 0.3));
      g.beginPath();
      g.moveTo(nx - 16, ny);
      g.lineTo(nx - 11, ny - 150);
      g.lineTo(nx - 2, ny - 138);
      g.lineTo(nx + 4, ny - 160);
      g.lineTo(nx + 11, ny - 146);
      g.lineTo(nx + 16, ny);
      g.closePath();
      g.fill();
      g.strokeStyle = css(mix(WOOD, C.ink, 0.3));
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(nx - 10, ny - 96);
      g.lineTo(nx - 34, ny - 116);
      g.moveTo(nx + 10, ny - 70);
      g.lineTo(nx + 30, ny - 84);
      g.stroke();
      g.fillStyle = css(mix(C.fire, C.snow, 0.15));
      const left = N.pitchMax - (G.S.pitch || 0) + 1;
      for (let i = 0; i < left; i++) {
        g.beginPath();
        g.ellipse(nx - 4 + (i % 2) * 8, ny - 60 - i * 18, 3, 6, 0, 0, 6.283);
        g.fill();
      }
      g.fillStyle = css(C.snow, 0.85);
      g.beginPath();
      g.moveTo(nx - 11, ny - 150);
      g.lineTo(nx - 2, ny - 138);
      g.lineTo(nx + 4, ny - 160);
      g.lineTo(nx + 2, ny - 150);
      g.lineTo(nx - 2, ny - 144);
      g.closePath();
      g.fill();
    }
    // snares on the game trail
    p.snares.forEach(([x, y], i) => {
      const set = i < G.S.snares;
      g.strokeStyle = css(C.ink, set ? 0.85 : 0.25);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x - 14, y);
      g.lineTo(x - 14, y - 34);
      g.moveTo(x + 14, y);
      g.lineTo(x + 14, y - 34);
      g.moveTo(x - 16, y - 32);
      g.lineTo(x + 16, y - 32);
      g.stroke();
      if (set) {
        g.strokeStyle = css(C.snow, 0.9);
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(x, y - 16, 9, 0, 6.283);
        g.stroke();
      }
      if (i < G.S.caught) {
        g.fillStyle = css(FUR);
        g.beginPath();
        g.ellipse(x + 30, y - 6, 18, 10, 0, 0, 6.283);
        g.fill();
        g.beginPath();
        g.ellipse(x + 44, y - 18, 3, 9, 0.5, 0, 6.283);
        g.fill();
      }
    });
    g.fillStyle = css(C.ink, 0.4);
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      g.ellipse(980 + i * 40, 742 + (i % 2) * 6, 4, 2.5, 0, 0, 6.283);
      g.fill();
    }
  }
  drawSideFront(g, k);
}
// spots for clicking, in side-view coordinates
export function sideSpot(name) {
  const p = SP[G.S.site];
  switch (name) {
    case 'pile':
      return [p.pile[0], p.pile[1] - 30, 70];
    case 'fire': {
      const f = firePos();
      return [f[0], f[1] - 20, G.S.shelter >= 3 ? 50 : 60];
    }
    case 'crate':
      return [p.crate[0], p.crate[1] - 26, 50];
    case 'rack':
      return [p.rack[0], p.rack[1] - 30, 70];
    case 'shelter':
      return [p.shelter[0] - 20, p.shelter[1] - 40, 110];
    case 'pack':
      return [p.pack[0], p.pack[1] - 24, 34];
    case 'stump':
      return [p.stump[0], p.stump[1] - 30, 40];
    case 'rock':
      return [p.rock[0], p.rock[1] - 20, 70];
    case 'bush':
      return [p.bush[0], p.bush[1], 80];
    case 'deadfall':
      return [p.deadfall[0], p.deadfall[1] - 10, 140];
    case 'snares':
      return [p.snares[1][0], p.snares[1][1] - 20, 150];
    case 'catch':
      return [p.snares[2][0], p.snares[2][1] - 20, 60];
    case 'pot': {
      if (G.S.shelter >= 3) {
        const f = firePos();
        return [f[0] - 30, f[1] - 10, 24];
      }
      return [p.pot[0], p.pot[1] - 14, 28];
    }
    case 'drift':
      return [p.drift[0], p.drift[1] - 6, 70];
    case 'snag':
      return [p.snag[0], p.snag[1] - 70, 46];
  }
  return null;
}
export const sideTreeOf = (i) => sideScene('woods').fell[i];
export function sideTreeAt(x, y) {
  const sc = sideScene(G.S.site);
  if (G.S.site === 'woods') {
    let best = null;
    sc.fell.forEach((t, i) => {
      if (G.S.felled.includes(i)) return;
      const w = (t.h * 0.3 * (y - (t.b - t.h))) / t.h;
      if (y > t.b - t.h && y < t.b && Math.abs(x - t.x) < Math.max(14, w) && (!best || t.b > best.b)) best = { i, b: t.b };
    });
    return best && best.i;
  }
  let best = null;
  sc.mid.forEach((t, i) => {
    if (!t.click) return;
    const w = (t.h * 0.3 * (y - (t.b - t.h))) / t.h;
    if (y > t.b - t.h && y < t.b - 10 && Math.abs(x - t.x) < Math.max(12, w)) best = { i, b: t.b };
  });
  return best && best.i;
}
export function exitAt(x, y) {
  const e = SP[G.S.site].exits.find(([, ex, ey]) => Math.hypot(x - ex, y - ey) < 70);
  return e && e[0];
}
