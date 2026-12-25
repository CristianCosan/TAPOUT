import { C, W, clamp, css, mix, reduce } from './art.ts';
import { SP } from './place.ts';
import { lc } from './pointer.ts';
import { temp } from './run.ts';
import { G } from './state.ts';

export const P = { x: 705, y: 560, tx: 705, ty: 560, site: '', a: -1.2, steps: [], face: 1, work: 0 };
export function walkTo(s) {
  sideWalk(s);
}
export function drawSidePerson(t) {
  const k = G.S.site;
  if (P.site !== k) {
    P.site = k;
    P.x = k === 'camp' ? 800 : k === 'shore' ? 470 : 470;
    P.y = SP[k].ground;
    P.tx = P.x;
    P.ty = P.y;
    P.face = 1;
  }
  const dx = P.tx - P.x,
    dy = P.ty - P.y,
    d = Math.hypot(dx, dy),
    moving = d > 2;
  if (moving) {
    const v = Math.min(d, reduce ? d : 5.5);
    P.x += (dx / d) * v;
    P.y += (dy / d) * v;
    if (Math.abs(dx) > 1) P.face = dx > 0 ? 1 : -1;
  }
  const s = 0.9 + (P.y - 680) / 260,
    ph = moving ? t * 9 : 0,
    leg = Math.sin(ph) * 16 * (moving ? 1 : 0),
    bob = moving ? Math.abs(Math.sin(ph)) * -3 : Math.sin(t * 1.6) * 1.2;
  lc.save();
  lc.translate(P.x, P.y);
  lc.scale(s * P.face, s);
  lc.fillStyle = css(C.ink, 0.28);
  lc.beginPath();
  lc.ellipse(0, 2, 34, 7, 0, 0, 6.283);
  lc.fill();
  const coat = [150, 62, 42],
    coatD = mix(coat, C.ink, 0.35),
    pants = [58, 64, 66],
    boot = [66, 46, 34],
    skin = [214, 176, 142],
    hat = [46, 86, 88];
  const legDraw = (sw, shade) => {
    lc.save();
    lc.translate(sw > 0 ? 6 : -6, -62 + bob);
    lc.rotate(sw / 60);
    lc.fillStyle = css(mix(pants, C.ink, shade));
    lc.beginPath();
    lc.roundRect(-7, 0, 14, 52, 5);
    lc.fill();
    lc.fillStyle = css(mix(boot, C.ink, shade));
    lc.beginPath();
    lc.roundRect(-8, 46, 22, 14, 5);
    lc.fill();
    lc.restore();
  };
  const ist = G.S.flags.introStage;
  if (ist != null && ist < 3) {
    lc.fillStyle = css(mix(C.pine, C.grass, 0.3));
    lc.beginPath();
    lc.roundRect(-52, -178 + bob, 40, 118, 12);
    lc.fill();
    lc.strokeStyle = css(C.ink, 0.7);
    lc.lineWidth = 2;
    lc.stroke();
    lc.fillStyle = css(mix(C.lake, C.snow, 0.3));
    lc.beginPath();
    lc.roundRect(-56, -190 + bob, 46, 22, 8);
    lc.fill();
    lc.fillStyle = css(mix(C.pine, C.ink, 0.3));
    lc.fillRect(-48, -120 + bob, 32, 18);
  }
  legDraw(-leg, 0.25);
  lc.save();
  lc.translate(0, -128 + bob);
  lc.rotate(leg / 90);
  lc.fillStyle = css(coatD);
  lc.beginPath();
  lc.roundRect(-7, 0, 13, 52, 6);
  lc.fill();
  lc.fillStyle = css([60, 60, 58]);
  lc.beginPath();
  lc.arc(0, 54, 7, 0, 6.283);
  lc.fill();
  lc.restore();
  legDraw(leg, 0);
  lc.fillStyle = css(coat);
  lc.beginPath();
  lc.moveTo(-20, -62 + bob);
  lc.lineTo(-22, -128 + bob);
  lc.quadraticCurveTo(0, -142 + bob, 22, -128 + bob);
  lc.lineTo(21, -62 + bob);
  lc.closePath();
  lc.fill();
  lc.fillStyle = css(coatD);
  lc.fillRect(-21, -70 + bob, 42, 8);
  lc.fillStyle = css(mix(coat, C.snow, 0.12));
  lc.fillRect(2, -126 + bob, 3, 60);
  lc.fillStyle = css([30, 30, 30]);
  lc.fillRect(-21, -90 + bob, 42, 5);
  lc.fillStyle = css(skin);
  lc.beginPath();
  lc.arc(4, -152 + bob, 14, 0, 6.283);
  lc.fill();
  lc.fillStyle = css(skin);
  lc.beginPath();
  lc.moveTo(16, -156 + bob);
  lc.lineTo(22, -150 + bob);
  lc.lineTo(16, -148 + bob);
  lc.fill();
  lc.fillStyle = css([96, 66, 44]);
  lc.beginPath();
  lc.arc(4, -152 + bob, 14.5, 0.15, Math.PI * 0.95);
  lc.quadraticCurveTo(4, -147 + bob, 17, -148 + bob);
  lc.closePath();
  lc.fill();
  lc.fillStyle = css(C.ink);
  lc.beginPath();
  lc.arc(12, -157 + bob, 1.8, 0, 6.283);
  lc.fill();
  lc.fillStyle = css(mix(skin, C.ink, 0.25));
  lc.beginPath();
  lc.arc(-4, -153 + bob, 3, 0, 6.283);
  lc.fill();
  lc.fillStyle = css(hat);
  lc.beginPath();
  lc.arc(3, -160 + bob, 15, Math.PI, 0);
  lc.fill();
  lc.fillStyle = css(mix(hat, C.ink, 0.3));
  lc.fillRect(-12, -162 + bob, 30, 6);
  lc.fillStyle = css(mix(C.snow, [200, 180, 150], 0.4));
  lc.beginPath();
  lc.ellipse(0, -134 + bob, 20, 7, 0, 0, 6.283);
  lc.fill();
  const working = P.work > 0 && !moving;
  if (working) P.work -= reduce ? 2 : 0.033;
  lc.save();
  lc.translate(0, -126 + bob);
  lc.rotate(working ? -1.5 + Math.sin(t * 11) * 0.85 : -leg / 90);
  lc.fillStyle = css(coat);
  lc.beginPath();
  lc.roundRect(-7, 0, 14, 54, 6);
  lc.fill();
  lc.fillStyle = css([70, 70, 66]);
  lc.beginPath();
  lc.arc(0, 56, 7.5, 0, 6.283);
  lc.fill();
  lc.restore();
  if (ist != null && ist < 1) {
    lc.fillStyle = '#d9a43a';
    lc.fillRect(10, -104 + bob, 46, 32);
    lc.strokeStyle = css(C.ink, 0.8);
    lc.lineWidth = 1.6;
    lc.strokeRect(10, -104 + bob, 46, 32);
    lc.fillStyle = css(C.ink, 0.85);
    lc.beginPath();
    lc.arc(33, -88 + bob, 5, 0, 6.283);
    lc.fill();
  }
  lc.restore();
  if (temp() <= 0 && !moving && t % 3.2 < 1.2) {
    const a = (t % 3.2) / 1.2;
    lc.fillStyle = css(C.snow, 0.35 * (1 - a));
    lc.beginPath();
    lc.arc(P.x + P.face * (24 + a * 26) * s, P.y - 150 * s - a * 10, (6 + a * 10) * s, 0, 6.283);
    lc.fill();
  }
}
export function sideWalk(s) {
  if (!s) return;
  P.face = s[0] > P.x ? 1 : -1;
  P.tx = clamp(s[0] + (s[0] > P.x ? -1 : 1) * Math.min(70, s[2] * 0.6), 60, W - 60);
  P.ty = clamp(Math.max(SP[G.S.site].ground - 10, Math.min(s[1] + 30, SP[G.S.site].ground + 40)), 600, 860);
}
