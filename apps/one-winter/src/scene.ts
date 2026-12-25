// The moving picture on the page: Dan, what he is doing, the hints round things, and the frame loop.
import { ACTIONS, avail, spotOf } from './actions.ts';
import { tickCine } from './cine.ts';
import { doingOf, type Doing } from './doing.ts';
import { $, modalEl } from './dom.ts';
import { drawFly } from './fly.ts';
import { covered } from './layout.ts';
import { drawPops } from './floats.ts';
import { treeOf } from './places.ts';
import { lookNow } from './seen.ts';
import { footstep, sfx } from './sound.ts';
import { G } from './state.ts';
import { FIRE, SNOW, clamp, css, lerp, smooth, type Pen } from './world/ink.ts';
import { SPOT } from './world/land.ts';
import { night, type Look } from './world/look.ts';
import { between, drawMan, manShadow, pose, type Drawn, type PoseName } from './world/man.ts';
import { Stage, hint, type Actor } from './world/stage.ts';

export const live = $('live') as HTMLCanvasElement;
export const stage = new Stage(live);

/** Dan, in the picture. */
export const him = {
  x: 760, y: 790, tx: 760, ty: 790, face: 1 as 1 | -1, site: '', walked: 0,
  pose: 'stand' as PoseName, since: 0, was: null as Drawn | null, last: null as Drawn | null, blend: 1,
  job: null as null | { d: Doing; left: number; done: () => void; began: boolean },
  /** Out of the picture: in the bag, or gone with the boat. */
  gone: false,
  /** Held by something outside: the bow at full draw. */
  hold: null as PoseName | null,
  /** Where the picture looks instead of at him. */
  eye: null as number | null,
  /** Seconds since he last did anything. */
  rest: 0,
};
export const calm = (): boolean => !!G.PREFS.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOME: Record<string, readonly [number, number, 1 | -1]> = { camp: [776, 792, 1], shore: [560, 804, 1], woods: [470, 800, 1] };
let look: Look | null = null;
/** The middle of the part of the picture that nothing stands in front of. */
const middle = (): number => {
  const c = covered();
  return (c.left + innerWidth - c.right) / 2 / innerWidth;
};

/** After every change in the run: what there is to see now. */
export function seeAgain(): void {
  // While he is in the water the picture stays where he went in.
  if (G.FALL && look) return;
  look = lookNow();
  stage.show(look);
  if (him.site !== look.site) {
    const from = him.site, h = HOME[look.site]!;
    him.site = look.site;
    // He comes in from the side he left by.
    const left = look.site === 'camp' ? from === 'woods' : true;
    him.x = from ? (left ? -30 : 1630) : h[0];
    him.y = h[1];
    him.tx = h[0];
    him.ty = h[1];
    him.face = him.tx >= him.x ? 1 : -1;
    him.job = null;
    if (calm() || !from) him.x = him.tx;
    stage.follow(him.x, 0, true, middle());
    stage.settle();
  }
}
export const lookShown = (): Look | null => look;
export const busy = (): boolean => !!him.job || !!G.SOON;

export function walkTo(x: number, y?: number): void {
  if (him.job) return;
  him.tx = clamp(x, 40, 1560);
  him.ty = clamp(y ?? him.y, 764, 846);
}
/** Goes there, does it, and only then does it count. A second click hurries him along. */
export function perform(d: Doing | null, done: () => void): void {
  if (him.job) {
    hurry();
    return;
  }
  if (!d || calm() || G.PREFS.fast) {
    if (d) {
      him.x = him.tx = d.at[0];
      him.y = him.ty = d.at[1];
      him.face = d.face;
    }
    done();
    return;
  }
  him.tx = d.at[0];
  him.ty = d.at[1];
  him.job = { d, left: d.secs, done, began: false };
}
export function performId(id: string, done: () => void): void {
  perform(doingOf(G.S.site, id), done);
}
export function hurry(): void {
  const j = him.job;
  if (!j) return;
  him.job = null;
  him.x = him.tx;
  him.y = him.ty;
  j.done();
}
/** Off to another place: he walks out of the picture first. */
export function leave(to: string, done: () => void): void {
  if (calm() || G.PREFS.fast) {
    done();
    return;
  }
  const right = G.S.site === 'camp' && to === 'shore';
  him.job = { d: { at: [right ? 1660 : -60, him.y], face: right ? 1 : -1, pose: 'walk', secs: 0, sound: 'step' }, left: 0, done, began: false };
  him.tx = right ? 1660 : -60;
}

/** What he does when nobody asks anything of him. */
function idle(L: Look): PoseName {
  const V = G.V;
  if (!V || G.CINE) return 'stand';
  const bySeat = L.site === 'camp' && Math.abs(him.x - SPOT.camp.seat[0]) < 6;
  if (!bySeat && (V.warmth < 32 || V.shivering)) return 'shiver';
  if (bySeat) him.face = 1;
  if (bySeat) return V.morale < 30 ? 'headDown' : 'sit';
  return 'stand';
}

/** What is under his boots. */
function ground(L: Look): 'snow' | 'stones' | 'leaves' | 'moss' {
  if (L.snow > 0.25) return 'snow';
  if (L.site === 'shore') return him.x > 610 ? 'stones' : 'moss';
  return L.season === 'autumn' || L.season === 'late' ? 'leaves' : 'moss';
}
function setPose(p: PoseName, t: number): void {
  if (him.pose === p) return;
  him.was = him.last;
  him.pose = p;
  him.since = t;
  him.blend = 0;
}

function moveHim(L: Look, t: number, dt: number): void {
  const dx = him.tx - him.x, dy = him.ty - him.y, left = Math.hypot(dx, dy);
  if (left > 1.5) {
    const slow = L.him.leg === 'hurt' ? 0.72 : L.snow > 0.6 ? 0.88 : 1, far = Math.max(1, left / 420), v = Math.min(left, dt * 235 * slow * Math.min(2.1, far));
    him.x += (dx / left) * v;
    him.y += (dy / left) * v;
    const foot = Math.floor(him.walked / 79);
    him.walked += v;
    if (Math.floor(him.walked / 79) !== foot) footstep(ground(L), him.site === L.site ? 1 : 0.5);
    if (Math.abs(dx) > 1) him.face = dx > 0 ? 1 : -1;
    const V = G.V, load = V ? (V.carry?.wood ?? 0) : 0;
    setPose(load > 0 ? (load > 3 ? 'carryBack' : 'carryLogs') : L.snow > 0.6 ? 'wade' : 'walk', t);
    return;
  }
  him.x = him.tx;
  him.y = him.ty;
  const j = him.job;
  if (j) {
    if (!j.began) {
      j.began = true;
      him.face = j.d.face;
      if (j.d.sound !== 'none') sfx(j.d.sound);
    }
    him.rest = 0;
    setPose(j.d.pose, t);
    j.left -= dt;
    if (j.left <= 0) {
      him.job = null;
      j.done();
    }
    return;
  }
  if (him.hold) {
    him.rest = 0;
    setPose(him.hold, t);
    return;
  }
  setPose(idle(L), t);
  // Left alone at camp, with a fire or in the dark, he goes and sits down by it.
  him.rest += dt;
  const seat = SPOT.camp.seat;
  if (him.rest > 6 && !G.CINE && L.site === 'camp' && L.arrived >= 4 && (L.camp.fire > 0 || night(L) > 0.3) && Math.abs(him.x - seat[0]) > 6) {
    him.rest = 0;
    him.tx = seat[0];
    him.ty = seat[1];
  }
}

function drawHim(g: Pen, L: Look, t: number, glow: number): void {
  const walking = him.pose === 'walk' || him.pose === 'wade' || him.pose === 'carryLogs' || him.pose === 'carryBack';
  // The stride follows the ground he covers, so his feet never slide.
  const now = pose(him.pose, walking ? him.walked / 158 : t - him.since, L.him);
  him.blend = Math.min(1, him.blend + 0.09);
  const p = him.was && him.blend < 1 ? { ...now, pose: between(him.was.pose, now.pose, smooth(him.blend)) } : now;
  him.last = p;
  const n = night(L), noon = clamp(1 - Math.abs(L.hour - 12.5) / 6, 0, 1);
  g.save();
  g.scale(him.face, 1);
  manShadow(g, lerp(26, 9, noon) * (1 - n * 0.6), (L.hour < 12.5 ? -1 : 1) * him.face);
  if (L.snow > 0.3) {
    // In deep snow he stands in it, not on it.
    g.beginPath();
    g.rect(-190, -400, 380, 400 - (L.snow > 0.8 ? 7 : 4));
    g.clip();
  }
  drawMan(g, { ...L.him, snow: L.sky === 'snow' || (L.sky === 'storm' && L.temp <= 0) ? 1 : 0 }, p, glow);
  if (L.temp <= 1 && !walking && t % 3.6 < 1.4) {
    const a = (t % 3.6) / 1.4;
    g.fillStyle = css(SNOW, 0.34 * (1 - a));
    g.beginPath();
    g.arc(26 + a * 26, -176 - a * 9, 5 + a * 10, 0, 6.283);
    g.fill();
  }
  g.restore();
}

/** Others in the picture. Each module that has some adds a source here. */
export const cast: Array<(L: Look, t: number) => Actor[]> = [];
/** Drawn over everything but the nearest trees: the bow's ring. */
export const over: Array<(g: Pen, t: number) => void> = [];
/** Drawn over all of it, trees and weather too: the water he fell into. */
export const top: Array<(g: Pen, t: number) => void> = [];

let last = 0;
export function frame(ms: number): void {
  requestAnimationFrame(frame);
  const still = calm();
  if (still && ms - last < 90) return;
  const dt = clamp((ms - last) / 1000, 0, 0.08), t = ms / 1000;
  last = ms;
  stage.calm = still;
  stage.dim = G.PREFS.dim;
  fit();
  if (G.FLY) {
    drawFly();
    return;
  }
  tickCine();
  if (!look || !G.S) return;
  moveHim(look, t, dt);
  stage.follow(him.eye ?? him.x, dt, false, him.eye === null ? middle() : 0.5);
  const L = look, actors: Actor[] = cast.flatMap((f) => f(L, t));
  if (!him.gone) actors.push({ x: him.x, y: him.y, r: 200, h: 262, draw: (g, _t, glow) => drawHim(g, L, still ? 1.2 : t, glow) });
  stage.frame(ms, actors, (g) => {
    if (modalEl.hidden && !G.CINE && !G.FALL && !him.job && !him.hold) hints(g, t);
    drawPops(g);
    for (const f of over) f(g, t);
  }, (g) => {
    for (const f of top) f(g, t);
  });
  cardPicture(ms);
}

/** A card about something far off or high up asks for a wider picture. */
export const framed: { now: null | (() => { x: number; top: number; w: number } | { l: number; r: number; t: number; b: number } | null) } = { now: null };

/** The small picture on top of a card: the scene behind it, cut close round him and whoever it is about, still moving. */
const PIC = { c: null as HTMLCanvasElement | null, at: 0 };
export function pictureFor(card: HTMLElement): void {
  const c = document.createElement('canvas');
  c.className = 'cpic';
  c.setAttribute('aria-hidden', 'true');
  card.prepend(c);
  Object.assign(PIC, { c, at: 0 });
}
function cardPicture(ms: number): void {
  const c = PIC.c;
  if (!c || ms - PIC.at < 66) return;
  if (!c.isConnected) {
    PIC.c = null;
    return;
  }
  const w = c.clientWidth, h = c.clientHeight, { s, x, y } = stage.view;
  if (w < 2) return;
  PIC.at = ms;
  const d = Math.min(2, devicePixelRatio || 1);
  if (c.width !== Math.round(w * d)) {
    c.width = Math.round(w * d);
    c.height = Math.round(h * d);
  }
  // His whole length always, then whatever the card is about, then a little air.
  const f = framed.now?.() ?? null, k = w / h, far = f && 'w' in f ? f : null, q = f && 'l' in f ? f : null;
  const b = { l: Math.min(him.x - 60, q?.l ?? 1e9), r: Math.max(him.x + 60, q?.r ?? 0), t: Math.min(him.y - 206, q?.t ?? 1e9), b: Math.max(him.y + 20, q?.b ?? 0) };
  const ww = Math.min(stage.view.w, stage.view.h * k, far ? far.w : Math.max(620, b.r - b.l + 80, (b.b - b.t) * k)), wh = ww / k;
  const wx = clamp((far ? far.x : (b.l + b.r) / 2) - ww / 2, x, x + stage.view.w - ww), wy = clamp(far ? far.top : b.b - wh, y, y + stage.view.h - wh);
  c.getContext('2d')!.drawImage(live, (wx - x) * s, (wy - y) * s, ww * s, wh * s, 0, 0, c.width, c.height);
}

/** Everything you can do here breathes softly, so you can find it without a list. */
function hints(g: Pen, t: number): void {
  for (const id of Object.keys(ACTIONS)) {
    const a = ACTIONS[id];
    if (!a.spot || a.spot === 'tree' || a.site !== G.S.site) continue;
    const s = spotOf(id);
    if (!s) continue;
    if (id === G.hover) hint(g, s[0], s[1], s[2], t, true);
    else if (!G.META.glowOff && avail(id) === true) hint(g, s[0], s[1], s[2], t, false);
  }
  const tr = G.hoverTree != null ? treeOf(G.hoverTree) : null;
  if (tr) {
    g.save();
    g.setLineDash([9, 8]);
    g.lineDashOffset = -t * 20;
    g.strokeStyle = css(SNOW, 0.95);
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(tr.x, tr.b - tr.h - 10);
    g.lineTo(tr.x + tr.h * 0.34, tr.b + 4);
    g.lineTo(tr.x - tr.h * 0.34, tr.b + 4);
    g.closePath();
    g.stroke();
    g.restore();
  }
}

/** The canvas always has as many dots as its box on the screen, up to a sensible limit. */
export function fit(): void {
  const w = live.clientWidth, h = live.clientHeight;
  if (w < 2 || h < 2) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), most = Math.min(1, Math.sqrt((1920 * 1200) / (w * h * dpr * dpr)));
  const before = stage.view.s;
  stage.resize(w, h, dpr * most);
  if (stage.view.s !== before) {
    stage.follow(him.x, 0, true, middle());
    stage.settle();
  }
}
export const WARM = FIRE;
