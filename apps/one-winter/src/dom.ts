import type { Loose } from './loose.ts';
import { noEmo } from './words.ts';

export function btn(html: string, fn: () => void, cls = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls || 'choice';
  b.innerHTML = html.startsWith('<') ? html : `<b>${html}</b>`;
  if (cls === 'go') b.innerHTML = html;
  b.onclick = fn;
  return b;
}
export const $ = (id: string) => document.getElementById(id) as Loose;
export const modalEl = $('modal') as HTMLElement;
export const cardEl = $('card') as HTMLElement;
export const hud = $('hud') as HTMLElement;
export const acts = $('acts') as HTMLElement;
export const logEl = $('log');
export const tip = $('tip');
/** What must happen whenever a card opens (the tip steps aside). */
export const onOpen: Array<() => void> = [];
export function openModal() {
  modalEl.hidden = false;
  onOpen.forEach((f) => f());
  keyNumbers();
}
export function keyNumbers() {
  keyBtns().forEach((b, i) => (b.dataset.k = String(i + 1)));
}
export function keyBtns() {
  return [...cardEl.querySelectorAll<HTMLButtonElement>('.choice,.go')].filter((b) => !b.closest('.seasons')).slice(0, 9);
}
export function closeModal() {
  modalEl.hidden = true;
  cardEl.classList.remove('wide');
}
export function log(t) {
  logEl.innerHTML = `<p>${noEmo(t)}</p>`;
}
