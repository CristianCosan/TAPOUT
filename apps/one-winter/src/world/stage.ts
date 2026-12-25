// Puts the picture together. The land is drawn once per state and kept; only what moves is drawn every frame.
import { FIRE, INK, SNOW, clamp, css, dot, lerp, mix, smooth, type Pen, type Rgb } from './ink.ts';
import { drawCampProps, drawFire } from './camp.ts';
import { H, SPOT, W, drawFront, drawLand, drawSky } from './land.ts';
import { ambient, drawAurora, drawMoonAndStars, pool, tint, vignette } from './light.ts';
import { night, type Look } from './look.ts';
import { drawSign } from './sign.ts';
import { drawShoreProps, drawWoodsProps } from './wild.ts';
import { air, fogBanks, letGo, roofDrips, smoke, splashes, water } from './weather.ts';

export interface View { x: number; y: number; w: number; h: number; s: number }
/** Something that moves about in the picture: him, an animal, a boat. Drawn at its feet, sorted by them. */
export interface Actor {
  x: number;
  y: number;
  /** Half width and height above the feet that it needs, in world units. */
  r: number;
  h: number;
  draw(g: Pen, t: number, glow: number): void;
  /** Lit as if it stood by the fire even when it doesn't (never, for most). */
  unlit?: boolean;
}

const sheet = (w: number, h: number): { c: HTMLCanvasElement; g: Pen } => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return { c, g: c.getContext('2d')! };
};
type Sheet = ReturnType<typeof sheet>;
interface Layers { sky: Sheet; land: Sheet; lit: Sheet | null; front: Sheet; key: string; look: Look }

/** Where the light of a fire comes from, if there is one to see. */
export function firelight(L: Look): { x: number; y: number; size: number; k: number } | null {
  if (L.site !== 'camp' || L.arrived < 3 || (L.camp.fire <= 0 && !L.camp.embers)) return null;
  const f = L.camp.fire > 0 ? clamp(0.72 + L.camp.fire * 0.05, 0.72, 1.08) : 0.34;
  return { x: SPOT.camp.fire[0], y: SPOT.camp.fire[1] - 42, size: 425 * f, k: f };
}

export class Stage {
  readonly view: View = { x: 0, y: 0, w: W, h: H, s: 1 };
  /** Less movement: nothing drifts, flickers or sways. */
  calm = false;
  /** The fire burns without flickering. */
  dim = false;
  private g: Pen;
  private pw = 0;
  private ph = 0;
  private now: Layers | null = null;
  private old: Layers | null = null;
  private fade = 1;
  private job: Generator<void, Layers> | null = null;
  private want: Look | null = null;
  private grain: Sheet | null = null;
  private edge: Sheet | null = null;
  private sprite = sheet(4, 4);
  private sprite2 = sheet(4, 4);
  private last = 0;
  /** Milliseconds the last frame took to draw, for the speed check. */
  cost = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.g = canvas.getContext('2d')!;
  }

  /** Fits the picture to its box: it always fills it, and never shows anything outside the drawing. */
  resize(cssW: number, cssH: number, dpr: number): void {
    const pw = Math.max(2, Math.round(cssW * dpr)), ph = Math.max(2, Math.round(cssH * dpr));
    if (pw === this.pw && ph === this.ph) return;
    this.pw = this.canvas.width = pw;
    this.ph = this.canvas.height = ph;
    const s = Math.max(pw / W, ph / H);
    Object.assign(this.view, { s, w: pw / s, h: ph / s });
    this.view.y = H - this.view.h;
    this.now = this.old = null;
    this.job = null;
    this.grain = this.edge = null;
  }

  /** From a point on the canvas (0..1 both ways) to the drawing. */
  toWorld(fx: number, fy: number): [number, number] {
    return [this.view.x + fx * this.view.w, this.view.y + fy * this.view.h];
  }

  show(L: Look): void {
    this.want = L;
  }

  /** Follows him, gently, when the picture is narrower than the place. mid: where the middle of what you can see is, 0..1. */
  follow(x: number, dt: number, snap = false, mid = 0.5): void {
    const max = W - this.view.w, to = clamp(x - this.view.w * mid, 0, max);
    this.view.x = snap || this.calm ? to : lerp(this.view.x, to, 1 - Math.exp(-dt * 2.6));
  }

  /** Everything ready at once: for a new place, a new size, a picture for the tests. */
  settle(): void {
    if (!this.want) return;
    if (this.now?.key === keyOf(this.want)) return;
    const it = this.build(this.want, keyOf(this.want));
    let r = it.next();
    while (!r.done) r = it.next();
    this.now = r.value;
    this.old = null;
    this.job = null;
    this.fade = 1;
  }

  private *build(L: Look, key: string): Generator<void, Layers> {
    const s = this.view.s, w = W * s, h = H * s;
    const mk = (): Sheet => {
      const q = sheet(w, h);
      q.g.scale(s, s);
      return q;
    };
    const sky = mk();
    drawSky(sky.g, L);
    yield;
    const raw = mk();
    drawLand(raw.g, L);
    yield;
    if (L.site === 'camp') drawCampProps(raw.g, L);
    else if (L.site === 'shore') drawShoreProps(raw.g, L);
    else drawWoodsProps(raw.g, L);
    drawSign(raw.g, L);
    yield;
    const land = sheet(w, h);
    land.g.drawImage(raw.c, 0, 0);
    tint(land.g, raw.c, ambient(L), w, h);
    yield;
    let lit: Sheet | null = null;
    const f = firelight(L), n = night(L);
    if (f && n > 0.05) {
      lit = sheet(w, h);
      pool(lit.g, raw.c, f.x, f.y, f.size, s, w, h);
      yield;
    }
    const fr = mk();
    drawFront(fr.g, L);
    const front = sheet(w, h);
    front.g.drawImage(fr.c, 0, 0);
    tint(front.g, fr.c, ambient(L), w, h);
    return { sky, land, lit, front, key, look: L };
  }

  private refresh(dt: number): void {
    const L = this.want;
    if (!L) return;
    const key = keyOf(L);
    if (!this.now || this.now.look.site !== L.site) {
      this.settle();
      return;
    }
    if (this.now.key !== key && !this.job) this.job = this.build(L, key);
    if (this.job) {
      const r = this.job.next();
      if (r.done) {
        this.job = null;
        this.old = this.now;
        this.now = r.value;
        this.fade = this.calm ? 1 : 0;
      }
    } else if (this.fade < 1) this.fade = Math.min(1, this.fade + dt / 0.55);
    if (this.fade >= 1) this.old = null;
  }

  private blit(c: HTMLCanvasElement, a = 1): void {
    if (a <= 0) return;
    const { x, y, w, h, s } = this.view, g = this.g;
    g.globalAlpha = a;
    g.drawImage(c, x * s, y * s, w * s, h * s, 0, 0, this.pw, this.ph);
    g.globalAlpha = 1;
  }

  /** One of the things that move, in the light it stands in. */
  private actor(a: Actor, L: Look, t: number): void {
    const s = this.view.s, n = night(L), f = firelight(L), w = Math.ceil(a.r * 2 * s), h = Math.ceil((a.h + 46) * s);
    for (const q of [this.sprite, this.sprite2]) if (q.c.width < w || q.c.height < h) {
      q.c.width = Math.max(q.c.width, w);
      q.c.height = Math.max(q.c.height, h);
    }
    const dx = f ? f.x - a.x : 0, near = f ? clamp(1 - Math.hypot(dx, (a.y - f.y - 40) * 1.4) / (f.size * 1.12), 0, 1) : 0, glow = near * n * (f?.k ?? 0);
    const paint = (q: Sheet, lit: boolean): void => {
      q.g.setTransform(1, 0, 0, 1, 0, 0);
      // A little wider than the sprite, so nothing of the last one shines through at its edge.
      q.g.clearRect(0, 0, w + 4, h + 4);
      q.g.setTransform(s, 0, 0, s, a.r * s, a.h * s);
      a.draw(q.g, t, lit ? glow : 0);
    };
    paint(this.sprite, true);
    // He and the animals stand out a little from the dark, so you never lose him.
    const am = mix(ambient(L), [150, 168, 190], n * 0.24);
    if (!a.unlit && (am[0] < 252 || am[2] < 240)) {
      paint(this.sprite2, true);
      const g = this.sprite.g;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'multiply';
      if (glow > 0.02) {
        // The side towards the fire is warm, the other keeps the night.
        const warm: Rgb = mix(am, [255, 214, 164], smooth(near) * 0.95), cool: Rgb = mix(am, [255, 200, 150], smooth(near) * 0.34);
        const k = g.createLinearGradient(0, 0, w, 0);
        k.addColorStop(0.18, css(dx > 0 ? cool : warm));
        k.addColorStop(0.82, css(dx > 0 ? warm : cool));
        g.fillStyle = k;
      } else g.fillStyle = css(am);
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(this.sprite2.c, 0, 0, w, h, 0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    }
    this.g.drawImage(this.sprite.c, 0, 0, w, h, a.x - a.r, a.y - a.h, w / s, h / s);
  }

  frame(ms: number, actors: readonly Actor[], over?: (g: Pen, t: number) => void, top?: (g: Pen, t: number) => void): void {
    const t0 = performance.now(), t = this.calm ? 40 : ms / 1000, dt = clamp((ms - this.last) / 1000, 0, 0.1);
    this.last = ms;
    this.refresh(dt);
    const N = this.now;
    if (!N) return;
    const { x, y, s } = this.view, g = this.g, L = N.look, k = smooth(this.fade);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (this.old) this.blit(this.old.sky.c);
    this.blit(N.sky.c, this.old ? k : 1);
    const world = (): void => g.setTransform(s, 0, 0, s, -x * s, -y * s);
    world();
    drawMoonAndStars(g, L, t);
    drawAurora(g, L, t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (this.old) this.blit(this.old.land.c);
    this.blit(N.land.c, this.old ? k : 1);
    world();
    water(g, L, t);
    splashes(g, L, t);
    if (!this.calm) {
      roofDrips(g, L, t);
      letGo(g, L, t);
    }
    fogBanks(g, L, t);
    air(g, L, t, 0, this.calm);
    const n = night(L), f = firelight(L), flick = this.calm || this.dim ? 0.92 : 0.86 + 0.09 * Math.sin(t * 9.3) + 0.05 * Math.sin(t * 23.7 + 1);
    if (N.lit && f) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      this.blit(N.lit.c, clamp(n * 1.15, 0, 1) * flick * (this.old ? k : 1));
      world();
    }
    if (f) {
      const R = 150 * f.k, h = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, R);
      h.addColorStop(0, css(FIRE, (0.2 + n * 0.3) * flick));
      h.addColorStop(1, css(FIRE, 0));
      g.fillStyle = h;
      g.fillRect(f.x - R, f.y - R, R * 2, R * 2);
    }
    const list = [...actors].sort((a, b) => a.y - b.y);
    const fireY = SPOT.camp.fire[1];
    const flames = (): void => {
      if (L.site !== 'camp' || L.arrived < 3) return;
      const c = L.camp, roofed = c.stove && c.structure >= 3;
      drawFire(g, L, t);
      if (c.fire > 0) smoke(g, L, t, SPOT.camp.fire[0], fireY - 70, 1);
      if (c.fire > 0 && roofed) smoke(g, L, t + 5, SPOT.camp.shelter[0] + 91, SPOT.camp.shelter[1] - 164, 1);
      if (c.smoking) smoke(g, L, t + 9, SPOT.camp.rack[0], SPOT.camp.rack[1] - 30, 1.5);
    };
    let done = false;
    for (const a of list) {
      if (!done && a.y >= fireY) {
        flames();
        done = true;
      }
      this.actor(a, L, t);
    }
    if (!done) flames();
    air(g, L, t, 1, this.calm);
    over?.(g, t);
    // The nearest trees sway in the wind.
    const sway = this.calm ? 0 : Math.sin(t * (0.7 + L.wind * 1.5)) * (0.0015 + L.wind * 0.011) + L.wind * 0.012;
    g.setTransform(s, 0, sway * s, s, -x * s - sway * s * H, -y * s);
    if (this.old && this.fade < 1) {
      g.drawImage(this.old.front.c, 0, 0, W, H);
      g.globalAlpha = k;
    }
    g.drawImage(N.front.c, 0, 0, W, H);
    g.globalAlpha = 1;
    world();
    air(g, L, t, 2, this.calm);
    top?.(g, t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    this.paper();
    this.cost = performance.now() - t0;
  }

  /** Grain over everything, darker corners. */
  private paper(): void {
    if (!this.edge) {
      this.edge = sheet(this.pw, this.ph);
      vignette(this.edge.g, this.pw, this.ph);
    }
    if (!this.grain) {
      this.grain = sheet(256, 256);
      const d = this.grain.g.createImageData(256, 256);
      let q = 12345;
      for (let i = 0; i < d.data.length; i += 4) {
        q = (Math.imul(q, 1103515245) + 12345) | 0;
        const v = ((q >>> 16) & 255) / 255;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 236 : 18;
        d.data[i + 3] = 2 + Math.abs(v - 0.5) * 17;
      }
      this.grain.g.putImageData(d, 0, 0);
    }
    const g = this.g;
    g.drawImage(this.edge.c, 0, 0);
    g.fillStyle = g.createPattern(this.grain.c, 'repeat')!;
    g.fillRect(0, 0, this.pw, this.ph);
  }
}

/** Two looks with the same key are the same picture of the land. */
export function keyOf(L: Look): string {
  const { him: _him, wind, temp: _temp, hour, camp, ...rest } = L;
  const c = { ...camp, fire: camp.fire > 0 ? Math.min(8, Math.ceil(camp.fire)) : 0 };
  return JSON.stringify([rest, Math.round(wind * 4), Math.round(hour * 4), c]);
}

/** A thing you can use: a small light breathing above it. Pointed at, a ring round it. */
export function hint(g: Pen, x: number, y: number, r: number, t: number, strong: boolean): void {
  g.save();
  if (strong) {
    g.setLineDash([9, 8]);
    g.lineDashOffset = -t * 20;
    g.strokeStyle = css(SNOW, 0.95);
    g.lineWidth = 2.6;
    dot(g, x, y, r);
    g.stroke();
  } else {
    const k = 0.5 + 0.5 * Math.sin(t * 2.1 + x * 0.01), hy = y - r * 0.92 - 14 - k * 3;
    g.fillStyle = css(SNOW, 0.14 + 0.1 * k);
    dot(g, x, hy, 11);
    g.fill();
    g.fillStyle = css(SNOW, 0.72 + 0.2 * k);
    dot(g, x, hy, 4.2);
    g.fill();
  }
  g.restore();
}
export const SHADOW = INK;
