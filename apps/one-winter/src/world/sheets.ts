// Contact sheets for looking at the drawing: every pose, and each place in every season at four hours. Not part of the
// game. `node scripts/sheets.cjs <folder>` builds this, opens it and saves the pictures.
import { SNOW, GRASS, INK, css, mix, type Pen } from './ink.ts';
import { ROOM, beastShadow, carcass, drawBeast, type Act, type Beast } from './beasts.ts';
import { SPOT } from './land.ts';
import { BARE_CAMP, type Camp, type Look, type Season, type Site } from './look.ts';
import { FRESH, drawMan, manShadow, pose, type Him, type PoseName } from './man.ts';
import { Stage } from './stage.ts';

const BASE: Look = {
  site: 'camp', seed: 4242, day: 1, hour: 12, dawn: 7, dusk: 19, season: 'autumn', snow: 0, ice: 0, frost: 0, sky: 'clear', wind: 0.12, temp: 11, fog: 0, moon: 0.35, aurora: false,
  camp: BARE_CAMP, lines: 0, net: false, iceCache: false, holes: 0, snares: 0, felled: [], berries: 12, arrived: 4, hunt: null, kill: null, him: FRESH,
};
const CAMPS: Record<Season, Partial<Camp>> = {
  autumn: { firewood: 6, logs: 3, fire: 2, tally: 2 },
  late: { structure: 1, progress: 0.4, pit: 1, fire: 3, firewood: 11, logs: 6, rack: 1, raw: 3, tally: 6, bed: true, moss: 0.3, rocks: 4, mossPile: 8 },
  frost: { structure: 2, pit: 1, fire: 3, firewood: 17, logs: 9, rack: 1, raw: 2, smoked: 3, smoking: true, cache: 1, tally: 10, bed: true, moss: 0.6, chair: true, hides: 1, clay: 5 },
  snow: { structure: 2, progress: 0.6, pit: 2, fire: 4, firewood: 22, logs: 12, rack: 2, smoked: 5, cache: 2, tally: 14, bed: true, moss: 1, chair: true, flute: true, hides: 1 },
  deep: { structure: 3, pit: 2, fire: 5, firewood: 28, logs: 13, rack: 2, smoked: 8, cache: 3, tally: 24, bed: true, moss: 1, chair: true, table: true, flute: true, stove: true, reflector: true, snowWall: true, jug: true },
};
const AT: Record<Season, Partial<Look>> = {
  autumn: { day: 2, temp: 11 },
  late: { day: 7, temp: 4, dusk: 18.4, sky: 'overcast', berries: 7, wind: 0.2 },
  frost: { day: 10, temp: -2, dusk: 18, berries: 4 },
  snow: { day: 14, temp: -4, dusk: 17.5, snow: 0.55, ice: 6, sky: 'snow', wind: 0.35, berries: 2, moon: 0.62 },
  deep: { day: 24, temp: -14, dusk: 16.8, dawn: 7.8, snow: 0.95, ice: 28, berries: 0, moon: 0.5 },
};
const WHERE: Record<Site, readonly [number, number, PoseName]> = { camp: [SPOT.camp.seat[0], SPOT.camp.seat[1], 'sit'], shore: [990, 738, 'fish'], woods: [1012, 790, 'kneel'] };

function him(day: number, more: Partial<Him> = {}): Him {
  return { ...FRESH, beard: Math.min(1, day / 38), loose: Math.min(1, day / 40), ...more };
}
function scene(L: Look, at: readonly [number, number, PoseName], w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas'), st = new Stage(c);
  st.resize(w, h, 1);
  st.show(L);
  st.settle();
  st.follow(at[0], 0, true);
  st.frame(3000, [{ x: at[0], y: at[1], r: 200, h: 262, draw: (g, _t, glow) => {
    manShadow(g, 12, L.hour < 12.5 ? -1 : 1);
    drawMan(g, L.him, pose(at[2], 1.3, L.him), glow);
  } }]);
  return c;
}
function label(g: Pen, text: string, x: number, y: number): void {
  g.font = '700 17px "Barlow Condensed", sans-serif';
  g.fillStyle = css(INK);
  g.fillText(text, x, y);
}

export function places(site: Site): HTMLCanvasElement {
  const w = 640, h = 360, seasons = Object.keys(CAMPS) as Season[], all = document.createElement('canvas'), g = all.getContext('2d')!;
  all.width = w * 4;
  all.height = h * 5;
  seasons.forEach((season, j) => {
    const at = { ...BASE, ...AT[season], season };
    [at.dawn + 0.4, 12.5, at.dusk - 0.5, 22].forEach((hour, i) => {
      const frost = season === 'frost' ? (hour < 11 || hour > 21 ? 1 : 0.28) : 0, camp = { ...BARE_CAMP, ...CAMPS[season] };
      const L: Look = {
        ...at, site, hour, frost, camp, fog: season === 'late' && i === 0 ? 1 : 0, aurora: season === 'deep' && i === 3, lines: j < 1 ? 0 : 2, net: j === 2, iceCache: j === 4, holes: j > 2 ? 2 : 0,
        snares: Math.min(3, j), felled: j > 1 ? [0, 1] : [], him: him(at.day ?? 1, { morale: j === 4 ? 28 : 60 }),
      };
      const [x, y, p] = WHERE[site];
      const ps = site === 'shore' && L.ice > 0 ? (['jig', 1044, 752] as const) : null;
      g.drawImage(scene(L, ps ? [ps[1], ps[2], ps[0]] : [x, y, p], w, h), i * w, j * h);
    });
  });
  return all;
}

const POSES: ReadonlyArray<readonly [PoseName, string]> = [
  ['stand', 'stand'], ['walk', 'walk'], ['wade', 'through snow'], ['carryLogs', 'carry logs'], ['carryBack', 'carry on the back'], ['haul', 'haul'], ['chop', 'chop'], ['saw', 'saw'], ['dig', 'dig'],
  ['kneel', 'kneel and work'], ['stones', 'set stones'], ['bend', 'gather'], ['reach', 'build'], ['fish', 'fish from the rock'], ['jig', 'jig through the ice'], ['bow', 'draw the bow'], ['drink', 'drink'],
  ['eat', 'eat from the pot'], ['sit', 'sit by the fire'], ['write', 'write'], ['flute', 'play the flute'], ['talk', 'talk to the camera'], ['betty', 'a hand for Betty'], ['shiver', 'shiver'], ['headDown', 'head down'],
  ['phone', 'hold the phone'], ['knees', 'down on his knees'], ['look', 'look'], ['shout', 'shout'],
];
const LOOKS: ReadonlyArray<readonly [string, Partial<Him>, PoseName]> = [
  ['day 1', {}, 'stand'], ['day 20', { beard: 0.55, loose: 0.4 }, 'stand'], ['day 40, thin', { beard: 1, loose: 1 }, 'stand'], ['rain shell', { shell: true }, 'stand'], ['jacket off', { jacket: false }, 'stand'],
  ['soaked', { wet: 1 }, 'walk'], ['hood up, snow', { hood: true, snow: 1 }, 'walk'], ['morale under 30', { morale: 18 }, 'walk'], ['morale over 70', { morale: 90 }, 'walk'], ['ankle', { leg: 'hurt' }, 'walk'], ['wrist', { hand: 'hurt' }, 'stand'],
];
export function poses(): HTMLCanvasElement {
  const cw = 230, ch = 290, cols = 8, list = [...POSES.map(([p, n]) => [n, {}, p] as const), ...LOOKS], c = document.createElement('canvas');
  c.width = cw * cols;
  c.height = ch * Math.ceil(list.length / cols);
  const g = c.getContext('2d')!;
  g.fillStyle = css(mix(SNOW, GRASS, 0.25));
  g.fillRect(0, 0, c.width, c.height);
  list.forEach(([name, more, p], i) => {
    const x = (i % cols) * cw, y = Math.floor(i / cols) * ch, h = him(3, more);
    g.save();
    g.translate(x + 96, y + 246);
    manShadow(g, 10, 1);
    drawMan(g, h, pose(p, 1.3, h));
    g.restore();
    label(g, name, x + 10, y + 276);
  });
  return c;
}
/** Every animal: standing, moving, and doing the one thing only it does. */
export function beasts(): HTMLCanvasElement {
  const all = Object.keys(ROOM) as Beast[], c = document.createElement('canvas'), g = c.getContext('2d')!, acts: ReadonlyArray<readonly [string, Partial<Act>]> = [['stands', {}], ['walks', { gait: 1, gone: 40 }], ['runs', { gait: 2, gone: 70 }], ['its habit', { habit: 0.4 }]];
  const colW = 520, rowH = 190, tall: Partial<Record<Beast, number>> = { deer: 220, moose: 310, grizzly: 250 };
  c.width = colW * 4;
  c.height = all.reduce((n, b) => n + (tall[b] ?? rowH), 0) + 190;
  g.fillStyle = css(mix(SNOW, GRASS, 0.35));
  g.fillRect(0, 0, c.width, c.height);
  let y = 0;
  for (const b of all) {
    const h = tall[b] ?? rowH, k = ['deer', 'moose', 'grizzly', 'wolves'].includes(b) ? 1 : 1.9;
    if (b === 'wolves' || b === 'grizzly') {
      g.fillStyle = css(mix(INK, SNOW, 0.1));
      g.fillRect(0, y, c.width, h);
    }
    acts.forEach(([name, more], i) => {
      g.save();
      g.translate(i * colW + colW / 2, y + h - 26);
      g.scale(k, k);
      beastShadow(g, b);
      drawBeast(g, b, { t: 1.4, gait: 0, gone: 0, habit: 0, white: b === 'hare' && i === 3 ? 1 : 0, ...more });
      g.restore();
      label(g, `${b} ${name}`, i * colW + 10, y + 22);
    });
    y += h;
  }
  (['deer', 'moose', 'beaver'] as const).forEach((b, i) => {
    g.save();
    g.translate(i * 680 + 170, y + 150);
    carcass(g, b, 1, false);
    g.translate(300, 0);
    carcass(g, b, 0.6, true);
    g.restore();
  });
  return c;
}
Object.assign(window, { SHEETS: { poses, places, beasts } });
