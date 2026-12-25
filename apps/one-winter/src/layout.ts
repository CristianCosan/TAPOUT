// One screen, three shapes. This says which one it is and how big a word has to be; style.css does the rest.
import { $ } from './dom.ts';
import { screenOf, type Screen } from './shape.ts';

export const screen: Screen = { shape: 'wide', low: false, u: 1 };
const watching: Array<() => void> = [];
/** Called whenever the panels have moved or changed size. */
export const onShape = (f: () => void): void => void watching.push(f);

export function measure(): void {
  const s = screenOf(innerWidth, innerHeight);
  Object.assign(screen, s);
  const root = document.documentElement;
  root.dataset['shape'] = s.shape;
  root.classList.toggle('low', s.low);
  root.style.setProperty('--u', String(s.u));
}
measure();
addEventListener('resize', measure);

/** How much of the picture's sides is behind something, so he is kept in the part you can see. */
const side = { left: 0, right: 0 };
export const covered = (): typeof side => side;

// The panels say how big they are, so the ones next to them know where to begin.
const box = (id: string): HTMLElement => $(id) as HTMLElement;
function panels(): void {
  const root = document.documentElement.style, wide = screen.shape === 'wide', size = (id: string) => box(id).getBoundingClientRect();
  const clock = size('clock'), bars = size('hud'), own = size('owned'), acts = size('acts');
  root.setProperty('--clockh', `${Math.round(clock.height)}px`);
  root.setProperty('--condw', `${Math.round(size('conds').width ? size('conds').width + 6 : 0)}px`);
  if (wide) {
    root.setProperty('--barsh', `${Math.round(bars.height)}px`);
    root.setProperty('--ownw', `${Math.round(own.width)}px`);
    root.setProperty('--leftw', `${Math.round(bars.right || 0)}px`);
    root.setProperty('--rightw', `${Math.round(acts.width ? innerWidth - acts.left : 0)}px`);
  }
  side.left = wide && bars.width ? bars.right : 0;
  side.right = wide && acts.width ? innerWidth - acts.left : 0;
  watching.forEach((f) => f());
}
const eye = new ResizeObserver(panels);
for (const id of ['clock', 'hud', 'conds', 'owned', 'acts', 'game']) eye.observe(box(id));
