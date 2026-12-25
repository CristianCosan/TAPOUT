import type { Loose } from './loose.ts';
import { C, W, css, mix, reduce } from './art.ts';
import { P } from './figure.ts';
import { HZ, SP, firePos } from './place.ts';
import { lc } from './pointer.ts';
import { iced } from './run.ts';
import { G, R } from './state.ts';

export const pops = [];
export function drawPops() {
  const now = performance.now() / 1000;
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i],
      age = now - p.b;
    if (age > 2.2) {
      pops.splice(i, 1);
      continue;
    }
    if (age < 0) continue;
    const a = age < 0.2 ? age / 0.2 : 1 - Math.max(0, age - 1.4) / 0.8;
    lc.save();
    lc.font = '700 30px "Barlow Condensed",sans-serif';
    lc.textAlign = 'center';
    lc.lineJoin = 'round';
    lc.lineWidth = 5;
    lc.strokeStyle = css(C.ink, 0.7 * a);
    lc.strokeText(p.t.toUpperCase(), p.x, p.y - age * 26);
    lc.fillStyle = p.good ? css(C.snow, a) : css(mix(C.fire, C.snow, 0.25), a);
    lc.fillText(p.t.toUpperCase(), p.x, p.y - age * 26);
    lc.restore();
  }
}
export function drawSideLive(t) {
  const k = G.S.site;
  if (k === 'camp' && G.S.shelter >= 3 && G.S.flags.introStage == null) {
    const [fx, fy] = firePos(),
      lit = G.S.fire > 0,
      fl = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1),
      cx = SP.camp.shelter[0] + 97,
      cy = SP.camp.shelter[1] - 158;
    const gr = lc.createRadialGradient(fx, fy - 20, 6, fx, fy - 20, (lit ? 200 : 40) * fl);
    gr.addColorStop(0, css(C.fire, lit ? 0.3 : 0.1));
    gr.addColorStop(1, css(C.fire, 0));
    lc.fillStyle = gr;
    lc.fillRect(fx - 220, fy - 240, 440, 360);
    if (t - G.lastPuff > (lit ? 0.3 : 1.4)) {
      G.lastPuff = t;
      smoke.push({ x: cx, y: cy, b: t, w: R() * 6.28, big: lit });
    }
  } else if (k === 'camp' && (G.S.flags.introStage == null || G.S.flags.introStage >= 3)) {
    const [fx, fy] = firePos(),
      lit = G.S.fire > 0,
      fl = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1);
    const gr = lc.createRadialGradient(fx, fy - 20, 6, fx, fy - 20, (lit ? 320 : 70) * fl);
    gr.addColorStop(0, css(C.fire, lit ? 0.38 : 0.15));
    gr.addColorStop(0.4, css(C.fire, lit ? 0.12 : 0.04));
    gr.addColorStop(1, css(C.fire, 0));
    lc.fillStyle = gr;
    lc.fillRect(fx - 340, fy - 360, 680, 560);
    if (lit) {
      const fh = (62 + Math.sin(t * 5) * 8) * fl;
      [
        [C.fire, 1, 28],
        [mix(C.fire, C.snow, 0.45), 0.6, 16],
        [mix(C.fire, C.snow, 0.8), 0.3, 7],
      ].forEach(([c, hs, w]: Loose, j) => {
        lc.fillStyle = css(c);
        lc.beginPath();
        lc.moveTo(fx - w, fy - 6);
        lc.quadraticCurveTo(fx - w * 0.6 + Math.sin(t * 8 + j) * 4, fy - fh * hs * 0.6, fx + Math.sin(t * 6 + j) * 6, fy - fh * hs);
        lc.quadraticCurveTo(fx + w * 0.6, fy - fh * hs * 0.5, fx + w, fy - 6);
        lc.closePath();
        lc.fill();
      });
    } else
      for (let i = 0; i < 5; i++) {
        lc.fillStyle = css(C.fire, 0.35 + 0.25 * Math.sin(t * 2 + i));
        lc.beginPath();
        lc.arc(fx - 14 + i * 7, fy - 6 + (i % 2) * 3, 3, 0, 6.283);
        lc.fill();
      }
    if (t - G.lastPuff > (lit ? 0.3 : 1.2)) {
      G.lastPuff = t;
      smoke.push({ x: fx, y: fy - 40, b: t, w: R() * 6.28, big: lit });
    }
  }
  // the loon on open water, far out
  if (k !== 'woods' && !iced()) {
    const x = ((t * 14) % (W + 200)) - 100,
      y = k === 'shore' ? 560 : HZ + 40,
      dive = t % 40 > 34;
    if (!dive) {
      lc.fillStyle = css(C.ink, 0.8);
      lc.beginPath();
      lc.ellipse(x, y, 14, 4, 0, 0, 6.283);
      lc.fill();
      lc.beginPath();
      lc.arc(x + 12, y - 6, 4, 0, 6.283);
      lc.fill();
      lc.fillRect(x + 10, y - 6, 3, 6);
    }
  }
  // a fox crossing the woods
  if (k === 'woods') {
    const per = 95,
      a = (t % per) / per;
    if (a < 0.35) {
      const x = -60 + (a / 0.35) * (W + 120),
        y = 760,
        b = Math.sin(t * 14) * 2;
      lc.save();
      lc.translate(x, y + b);
      const fur = mix(C.fire, C.ink, 0.15);
      lc.fillStyle = css(C.ink, 0.2);
      lc.beginPath();
      lc.ellipse(0, 18, 40, 6, 0, 0, 6.283);
      lc.fill();
      lc.fillStyle = css(fur);
      lc.beginPath();
      lc.ellipse(0, 0, 30, 12, 0, 0, 6.283);
      lc.fill();
      lc.beginPath();
      lc.moveTo(-28, -2);
      lc.quadraticCurveTo(-60, -14, -66, 2);
      lc.quadraticCurveTo(-50, 6, -28, 4);
      lc.fill();
      lc.fillStyle = css(C.snow);
      lc.beginPath();
      lc.arc(-64, 0, 4, 0, 6.283);
      lc.fill();
      lc.fillStyle = css(fur);
      lc.beginPath();
      lc.moveTo(24, -6);
      lc.lineTo(48, -2);
      lc.lineTo(30, 8);
      lc.closePath();
      lc.fill();
      lc.beginPath();
      lc.moveTo(26, -8);
      lc.lineTo(30, -22);
      lc.lineTo(36, -8);
      lc.fill();
      lc.strokeStyle = css(C.ink, 0.8);
      lc.lineWidth = 4;
      const sw = Math.sin(t * 14) * 8;
      [
        [-16, sw],
        [-8, -sw],
        [14, -sw],
        [22, sw],
      ].forEach(([lx, o]) => {
        lc.beginPath();
        lc.moveTo(lx, 6);
        lc.lineTo(lx + o * 0.5, 18);
        lc.stroke();
      });
      lc.restore();
    }
  }
}
export const smoke = [];
export const flakes = [];
export const life: Loose = { birds: null, nextBird: 6, loon: null, fox: null, nextFox: 8, scene: null };
export function drawLife(t) {
  if (reduce) return;
  const sc = G.current;
  if (life.scene !== sc) {
    life.scene = sc;
    life.loon = null;
    life.fox = null;
  }
  // ravens crossing, with their shadows on the ground
  if (!life.birds && t > life.nextBird) {
    const n = 1 + ((R() * 3) | 0),
      y = 120 + R() * 600,
      left = R() < 0.5;
    life.birds = {
      b: t,
      y,
      dir: left ? 1 : -1,
      vy: (R() - 0.5) * 40,
      n,
      off: [...Array(n)].map((_, i) => [i * -46 + (R() - 0.5) * 20, (R() - 0.5) * 60, R() * 6]),
    };
  }
  if (life.birds) {
    const B = life.birds,
      age = t - B.b,
      x0 = B.dir > 0 ? -80 + age * 150 : W + 80 - age * 150,
      y0 = B.y + age * B.vy;
    if (x0 < -160 || x0 > W + 160) {
      life.birds = null;
      life.nextBird = t + 25 + R() * 45;
    } else
      B.off.forEach(([dx, dy, p]) => {
        const x = x0 + dx * B.dir,
          y = y0 + dy,
          f = Math.sin(t * 7 + p) * 10;
        [[x, y, css(C.ink, 0.9), 2.2]].forEach(([bx, by, col, lw]) => {
          lc.strokeStyle = col;
          lc.lineWidth = lw;
          lc.lineCap = 'round';
          lc.beginPath();
          lc.moveTo(bx - 20, by - f);
          lc.quadraticCurveTo(bx - 9, by - 6 - f * 0.3, bx, by);
          lc.quadraticCurveTo(bx + 9, by - 6 - f * 0.3, bx + 20, by - f);
          lc.stroke();
        });
      });
  }
}
export const STORENAME = { wood: 'logs', raw: 'raw water', water: 'clean water' };
export const POPBARS = { energy: 'energy', health: 'health', hunger: 'food', thirst: 'water', warmth: 'warmth', morale: 'morale', stress: 'stress' };
export function popResult(r) {
  const at = [P.x, P.y - 210],
    parts = [];
  Object.entries((r.bars || {}) as Record<string, number>).forEach(([k, d]) => {
    d = Math.round(d);
    if (d && POPBARS[k]) parts.push({ t: `${d > 0 ? '+' : '−'}${Math.abs(d)} ${POPBARS[k]}`, good: k === 'stress' ? d < 0 : d > 0 });
  });
  Object.entries((r.stores || {}) as Record<string, number>).forEach(([k, d]) => {
    d = Math.round(d);
    k = k.replace(/^inv-/, '');
    k = STORENAME[k] || k;
    if (d) parts.push({ t: `${d > 0 ? '+' : '−'}${Math.abs(d)} ${k}`, good: d > 0 });
  });
  parts
    .filter((p) => p.good)
    .slice(0, 5)
    .forEach((p, i) => pops.push({ x: at[0], y: at[1] - i * 38, t: p.t, b: performance.now() / 1000 + i * 0.12, good: p.good }));
}
