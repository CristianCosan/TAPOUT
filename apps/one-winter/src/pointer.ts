import { ACTIONS, avail, doAction, spotOf, travel, treeClick } from './actions.ts';
import { LIFE_TEXT, SCREEN_TEXT } from '@tapout/content';
import { aiming, loose } from './bow.ts';
import { say } from './hud.ts';
import { beastAt, lookAt } from './life.ts';
import { talking } from './talk.ts';
import { lookingAt } from './think.ts';
import { modalEl, tip } from './dom.ts';
import { light } from './list.ts';
import { exitAt, treeAt, treeOf } from './places.ts';
import { busy, hurry, live, stage, walkTo } from './scene.ts';
import { G } from './state.ts';

/** What a place is called in his thoughts. */
const LOOK: Record<string, string> = { 'camp:crate': 'camera', 'camp:fire': 'fire', 'camp:shelter': 'shelter', 'shore:rock': 'water', 'shore:line': 'point', 'woods:snag': 'ridge' };

export function toCanvas(e) {
  const r = live.getBoundingClientRect();
  return stage.toWorld((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
}
/** Puts the little label at a point of the drawing. */
function tipAt(x: number, y: number) {
  const v = stage.view;
  tip.style.left = ((x - v.x) / v.w) * 100 + '%';
  tip.style.top = ((y - v.y) / v.h) * 100 + '%';
}
export function hitTest(x, y) {
  let best = null;
  if (!G.S) return null;
  Object.keys(ACTIONS).forEach((id) => {
    const a = ACTIONS[id];
    if (a.site !== G.S.site || !a.spot || a.spot === 'tree' || avail(id) === null) return;
    const s = spotOf(id);
    if (!s) return;
    const d = Math.hypot(x - s[0], y - s[1]);
    if (d < s[2] && (!best || d < best.d)) best = { id, d };
  });
  return best && best.id;
}
live.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  if (!modalEl.hidden || !G.S || aiming() || G.FALL) {
    tip.hidden = true;
    return;
  }
  const [x, y] = toCanvas(e),
    id = hitTest(x, y);
  G.hover = id;
  G.hoverTree = id ? null : treeAt(x, y);
  light(id ?? (G.hoverTree != null ? 'tree' : null), id ? ACTIONS[id].ids : ['a-wood']);
  live.style.cursor = id ? (ACTIONS[id].open || avail(id) === true ? 'pointer' : 'not-allowed') : G.hoverTree != null ? 'pointer' : 'default';
  if (id) {
    const s = spotOf(id);
    tip.hidden = false;
    tip.textContent = ACTIONS[id].name();
    tipAt(s[0], s[1] - s[2] * 0.6);
  } else if (G.hoverTree != null) {
    const t = treeOf(G.hoverTree);
    tip.hidden = !t;
    tip.textContent = 'Fell this spruce';
    if (t) tipAt(t.x, t.b - t.h + 60);
  } else {
    const near = beastAt(x, y), ex = exitAt(x, y);
    if (near) {
      tip.hidden = false;
      tip.textContent = LIFE_TEXT[near.who].name;
      tipAt(near.x, near.y - 6);
      live.style.cursor = 'pointer';
    } else if (ex) {
      tip.hidden = false;
      tip.textContent = `To the ${SCREEN_TEXT.places[ex].toLowerCase()}`;
      tipAt(x, y);
      live.style.cursor = 'pointer';
    } else tip.hidden = true;
  }
});
live.addEventListener('pointerleave', () => {
  light(null);
  G.hover = null;
  G.hoverTree = null;
  tip.hidden = true;
});
live.addEventListener('click', (e) => {
  if (!G.S || G.FLY || G.CINE || G.FALL) return;
  if (aiming()) {
    loose();
    return;
  }
  if (busy()) {
    hurry();
    return;
  }
  const [x, y] = toCanvas(e),
    id = hitTest(x, y);
  if (id) {
    lookingAt(LOOK[id] ?? id);
    doAction(id);
    return;
  }
  const near = beastAt(x, y);
  if (near) {
    lookingAt(near.who === 'roger' ? 'raven' : near.who === 'betty' ? 'jay' : near.who);
    if (!talking()) say(lookAt(near.who));
    return;
  }
  const ex = exitAt(x, y);
  if (ex) {
    travel(ex);
    return;
  }
  const tr = treeAt(x, y);
  if (tr != null) {
    treeClick(tr);
    return;
  }
  if (modalEl.hidden && !G.S.over) walkTo(x, y);
});
