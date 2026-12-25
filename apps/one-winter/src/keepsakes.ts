// The three things that are no use at all: Mara's photo, Dad's tag, Mum's bird book. In the pack from the first day.
import { KEEPSAKES, PACK_TEXT } from '@tapout/content';
import { backBtn, cardEl, openModal } from './dom.ts';
import { aboutKeepsake } from './think.ts';
import { CASE, FIRE, FUR, GRASS, HAIR, INK, LAKE, PINE, RED, SKIN, SNOW, WOOD, css, mix, type Rgb } from './world/ink.ts';

const c = (r: Rgb): string => css(r), PAPER = c(mix(SNOW, CASE, 0.16)), PAPER2 = c(mix(SNOW, CASE, 0.34)), K = c(INK);
type Keep = keyof typeof KEEPSAKES;
const CLIP: Record<Keep, string> = { photo: 'pack-1', axeNote: 'pack-2', book: 'pack-3' };

/** Each drawn once, at 320 x 220. The small ones in the pack are the same drawings. */
const DRAWN: Record<Keep, string> = {
  photo: `<g transform="rotate(-3 160 110)"><path d="M72 14h172c3 0 5 2 5 5l2 176c0 3-3 6-6 6H76c-4 0-6-2-6-5L67 19c0-3 2-5 5-5z" fill="${PAPER}"/><path d="M80 24h158v136H80z" fill="${c(mix(LAKE, SNOW, 0.42))}"/>
   <path d="M80 118c30-14 60-6 84-10s50-12 74-2v54H80z" fill="${c(mix(GRASS, CASE, 0.3))}"/><circle cx="212" cy="48" r="14" fill="${c(mix(CASE, SNOW, 0.55))}"/>
   <path d="M112 160c0-28 16-40 44-40s46 12 46 40z" fill="${c(mix(CASE, FIRE, 0.35))}"/><path d="M146 104h24v22c0 8-24 8-24 0z" fill="${c(mix(SKIN, WOOD, 0.14))}"/>
   <path d="M116 126C108 70 124 40 158 40s46 26 42 60c-2 14 2 20 6 28-14 6-22-2-22-14l-2-24-52-8c-4 18 4 36-14 44z" fill="${c(mix(HAIR, INK, 0.18))}"/>
   <path d="M132 84c0-24 12-32 28-32s27 10 27 32-12 40-27 40-28-18-28-40z" fill="${c(SKIN)}"/><path d="M130 82c2-24 20-34 42-22 8 4 14 12 15 24-14-2-26-8-32-16-6 8-14 12-25 14z" fill="${c(mix(HAIR, INK, 0.1))}"/>
   <path d="M146 86c3-4 8-4 11 0M168 84c3-4 8-4 11 0" stroke="${K}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M146 98c8 4 24 3 32-2-1 12-8 17-15 17s-15-5-17-15z" fill="${c(mix(RED, INK, 0.25))}"/><path d="M148 99c8 3 20 2 28-1l-1 4c-8 3-18 3-26 1z" fill="${c(SNOW)}"/>
   <path d="M165 88c2 4 3 6 0 8" stroke="${c(mix(SKIN, WOOD, 0.4))}" stroke-width="1.8" fill="none"/><path d="M137 98c3 2 5 2 7 1M180 95c2 1 3 1 5 0" stroke="${c(mix(SKIN, RED, 0.3))}" stroke-width="3" stroke-linecap="round" opacity=".6"/>
   <path d="M67 40V19c0-3 2-5 5-5h22zM249 176l1 19c0 3-2 6-5 6h-20z" fill="${PAPER2}"/></g>`,
  axeNote: `<path d="M34 74C10 40 60 6 96 52" fill="none" stroke="${c(mix(CASE, WOOD, 0.4))}" stroke-width="3.5"/><g transform="rotate(4 170 116)"><path d="M92 60h176c5 0 8 3 8 8v96c0 5-3 8-8 8H92L62 128V104z" fill="${c(mix(CASE, SNOW, 0.42))}"/><path d="M92 60h176c5 0 8 3 8 8v96c0 5-3 8-8 8H92L62 128V104z" fill="none" stroke="${c(WOOD)}" stroke-width="2" opacity=".5"/>
   <circle cx="84" cy="116" r="9" fill="${c(mix(INK, SNOW, 0.08))}"/><circle cx="84" cy="116" r="12" fill="none" stroke="${c(mix(WOOD, FIRE, 0.4))}" stroke-width="4"/>
   <g font-family="'Barlow Condensed',sans-serif" font-weight="700" fill="${c(mix(INK, LAKE, 0.4))}" transform="skewX(-9)"><text x="122" y="106" font-size="30" textLength="148" lengthAdjust="spacingAndGlyphs">KEEP IT SHARP.</text><text x="128" y="144" font-size="25" textLength="148" lengthAdjust="spacingAndGlyphs">DON'T BE A HERO.</text></g><path d="M236 164l22-4M150 66l12-2" stroke="${c(WOOD)}" stroke-width="5" opacity=".22" stroke-linecap="round"/></g>`,
  book: `<path d="M22 178c40-18 98-20 138 0 40-20 98-18 138 0V34C258 16 200 18 160 36 120 18 62 16 22 34z" fill="${c(mix(PINE, INK, 0.15))}"/><path d="M30 170c40-14 92-16 130 2V40C122 22 70 24 30 36z" fill="${PAPER}"/><path d="M290 170c-40-14-92-16-130 2V40c38-18 90-16 130-4z" fill="${PAPER}"/><path d="M160 40v132" stroke="${c(WOOD)}" stroke-width="2" opacity=".45"/>
   <path d="M48 150c30-8 60-8 92 0" stroke="${c(mix(WOOD, INK, 0.2))}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M66 118c-14 10-26 22-30 34 14 0 28-8 40-20z" fill="${c(mix(INK, GRASS, 0.42))}"/><path d="M62 120c4-24 24-36 44-34 16 2 24 14 20 30-4 18-20 28-38 26-16-2-28-10-26-22z" fill="${c(FUR)}"/><path d="M66 116c8-20 26-28 42-24-6 18-14 30-34 40-8-2-10-8-8-16z" fill="${c(mix(INK, GRASS, 0.4))}"/>
   <circle cx="114" cy="78" r="18" fill="${c(SNOW)}"/><path d="M97 74c4-14 18-18 30-8-8 2-16 6-22 18-6-2-9-4-8-10z" fill="${c(mix(INK, GRASS, 0.22))}"/><circle cx="119" cy="78" r="3" fill="${K}"/><path d="M130 77l12 4-12 3z" fill="${K}"/><path d="M92 142v10M102 142v10" stroke="${K}" stroke-width="2.6"/>
   <g font-family="'Barlow Condensed',sans-serif" fill="${K}"><text x="180" y="68" font-size="21" font-weight="700">GRAY JAY</text><g font-size="13"><text x="180" y="92">Bold and curious. Will take</text><text x="180" y="108">food from the hand.</text></g></g><path d="M180 124h86M180 136h92M180 148h64" stroke="${c(GRASS)}" stroke-width="3" opacity=".5"/>
   <path d="M256 58l7 9 15-23" stroke="${c(mix(INK, LAKE, 0.3))}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M206 26l18-1v44l-9-9-9 9z" fill="${c(RED)}"/>`,
};
const svg = (k: Keep, cls: string): string => `<svg class="${cls}" viewBox="0 0 320 220" role="img" aria-label="${KEEPSAKES[k].title}">${DRAWN[k]}</svg>`;

/** The row in the pack. */
export function keepsakeRow(back: () => void): HTMLElement {
  const row = document.createElement('div');
  row.className = 'keeps';
  for (const k of Object.keys(KEEPSAKES) as Keep[]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'keep';
    b.innerHTML = `${svg(k, 'ks')}<b>${KEEPSAKES[k].title}</b>`;
    b.onclick = () => holdIt(k, back);
    row.append(b);
  }
  return row;
}
/** One of them, in his hands, for as long as you like. No number moves. */
function holdIt(k: Keep, back: () => void): void {
  cardEl.classList.remove('wide');
  cardEl.innerHTML = `${svg(k, 'kbig')}<h2>${KEEPSAKES[k].title}</h2><p>${KEEPSAKES[k].text}</p>`;
  cardEl.append(backBtn(PACK_TEXT.putBack, () => {
    back();
    aboutKeepsake(CLIP[k]);
  }));
  openModal();
}
