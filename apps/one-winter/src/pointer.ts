import { ACTIONS, avail, doAction, spotOf, travel, treeAt, treeClick } from './actions.ts';
import { H, W } from './art.ts';
import { $, acts, modalEl, tip } from './dom.ts';
import { walkTo } from './figure.ts';
import { SCENES } from './map.ts';
import { exitAt, sideScene, sideTreeOf } from './place.ts';
import { G } from './state.ts';

export const live = $('live');
export const lc = live.getContext('2d');
export function toCanvas(e) {
  const r = live.getBoundingClientRect();
  return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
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
live.addEventListener('mousemove', (e) => {
  if (!modalEl.hidden || !G.S) {
    tip.hidden = true;
    return;
  }
  const [x, y] = toCanvas(e),
    id = hitTest(x, y);
  G.hover = id;
  G.hoverTree = id ? null : treeAt(x, y);
  [...acts.querySelectorAll<HTMLElement>('.act')].forEach((b) =>
    b.classList.toggle('hl', b.dataset.id === id || (G.hoverTree != null && b.dataset.id === 'fell')),
  );
  live.style.cursor = id ? (ACTIONS[id].open || avail(id) === true ? 'pointer' : 'not-allowed') : G.hoverTree != null ? 'pointer' : 'default';
  if (id) {
    const s = spotOf(id);
    tip.hidden = false;
    tip.textContent = ACTIONS[id].name();
    tip.style.left = (s[0] / W) * 100 + '%';
    tip.style.top = ((s[1] - s[2] * 0.6) / H) * 100 + '%';
  } else if (G.hoverTree != null) {
    const t = G.S.site === 'woods' ? sideTreeOf(G.hoverTree) : sideScene(G.S.site).mid[G.hoverTree];
    tip.hidden = false;
    tip.textContent = G.S.site === 'woods' ? 'Fell this spruce' : G.S.site === 'camp' ? 'Spruce, shelter from the wind' : 'Spruce';
    tip.style.left = (t.x / W) * 100 + '%';
    tip.style.top = ((t.b - t.h) / H) * 100 + 6 + '%';
  } else {
    const ex = exitAt(x, y);
    if (ex) {
      tip.hidden = false;
      tip.textContent = 'To the ' + SCENES[ex].name.toLowerCase();
      tip.style.left = (x / W) * 100 + '%';
      tip.style.top = (y / H) * 100 + '%';
      live.style.cursor = 'pointer';
    } else tip.hidden = true;
  }
});
live.addEventListener('mouseleave', () => {
  G.hover = null;
  G.hoverTree = null;
  tip.hidden = true;
});
live.addEventListener('click', (e) => {
  if (!G.S || G.FLY || G.CINE) return;
  const [x, y] = toCanvas(e),
    id = hitTest(x, y);
  if (id) {
    doAction(id);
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
  if (modalEl.hidden && !G.S.over) walkTo([x, y, 0]);
});
