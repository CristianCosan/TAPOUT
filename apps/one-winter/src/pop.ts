// The small box that tells you what a thing on the screen is: point at it or tap it.
import { $, onOpen } from './dom.ts';

export interface Popped { name: string; words?: string; extra?: string; button?: { text: string; go: () => void; off?: boolean } }
const box = $('pop') as HTMLElement;
const SHOWN: { from: HTMLElement | null; held: boolean } = { from: null, held: false };

function place(from: HTMLElement): void {
  const r = from.getBoundingClientRect(), b = box.getBoundingClientRect(), gap = 8, W = innerWidth, H = innerHeight;
  let x = r.left + r.width / 2 - b.width / 2, y = r.top - b.height - gap;
  // Beside it when it stands at the left edge and there is room, else above, else below.
  if (r.right + gap + b.width < W * 0.6 && r.left < 40 && r.width > 90) {
    x = r.right + gap;
    y = r.top + r.height / 2 - b.height / 2;
  } else if (y < gap) y = r.bottom + gap;
  box.style.left = `${Math.max(gap, Math.min(W - b.width - gap, x))}px`;
  box.style.top = `${Math.max(gap, Math.min(H - b.height - gap, y))}px`;
}
export function popUp(from: HTMLElement, p: Popped, held: boolean): void {
  box.replaceChildren();
  const h = document.createElement('b');
  h.textContent = p.name;
  box.append(h);
  for (const [t, c] of [[p.words, ''], [p.extra, 'more']] as const) if (t) {
    const q = document.createElement('p');
    q.textContent = t;
    if (c) q.className = c;
    box.append(q);
  }
  if (p.button && held) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.button.text;
    b.disabled = !!p.button.off;
    b.onclick = () => {
      popDown();
      p.button!.go();
    };
    box.append(b);
  }
  box.hidden = false;
  box.classList.toggle('held', held);
  Object.assign(SHOWN, { from, held });
  place(from);
}
export function popDown(): void {
  box.hidden = true;
  Object.assign(SHOWN, { from: null, held: false });
}
/** Makes a button on the screen explain itself: a mouse shows it, a tap or a click holds it open. */
export function explains(el: HTMLElement, what: () => Popped): void {
  el.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse' && !SHOWN.held) popUp(el, what(), false);
  });
  el.addEventListener('pointerleave', () => {
    if (!SHOWN.held && SHOWN.from === el) popDown();
  });
  el.addEventListener('focus', () => {
    if (el.matches(':focus-visible') && !SHOWN.held) popUp(el, what(), false);
  });
  el.addEventListener('blur', () => {
    if (!SHOWN.held && SHOWN.from === el) popDown();
  });
  el.addEventListener('click', () => {
    if (SHOWN.held && SHOWN.from === el) popDown();
    else popUp(el, what(), true);
  });
}
addEventListener('pointerdown', (e) => {
  if (SHOWN.held && !box.contains(e.target as Node) && !SHOWN.from?.contains(e.target as Node)) popDown();
});
addEventListener('resize', popDown);
onOpen.push(popDown);
