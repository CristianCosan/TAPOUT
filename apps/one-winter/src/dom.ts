import type { Loose } from './loose.ts';

/** The button that closes a card without doing anything. */
export const backBtn = (text: string, fn: () => void): HTMLButtonElement => btn(text, fn, 'go back');
export function btn(html: string, fn: () => void, cls = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls || 'choice';
  b.innerHTML = html.startsWith('<') ? html : `<b>${html}</b>`;
  if (cls.startsWith('go')) b.innerHTML = html;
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
/** What must happen whenever one closes. */
export const onClose: Array<() => void> = [];
export function closeModal() {
  onClose.forEach((f) => f());
  modalEl.hidden = true;
  cardEl.classList.remove('wide');
  cardEl.scrollTop = 0;
}
/** Puts a line under the picture. hud.ts says how. */
export const teller = { say: (_t: string, _secs?: number): void => {} };
export function log(t: string): void {
  teller.say(t);
}
