// What an action costs, taken out of the rules' own words.
import { SCREEN_TEXT, tidy } from '@tapout/content';
import { noEmo } from './plain.ts';

export interface Cost { energy: number; time: string; rest: string; /** What makes it dearer than usual: night, snow, shivering. */ why: Array<keyof typeof SCREEN_TEXT.dearer> }
/** "−5 energy · 30min · 3-5 firewood" taken apart, so every action can show the same things in the same places. */
export function costOf(detail: string): Cost {
  const c: Cost = { energy: 0, time: '', rest: '', why: [] }, rest: string[] = [];
  for (const p of noEmo(detail).split(' · ').map((q) => q.trim()).filter(Boolean)) {
    const e = /^[−-](\d+) energy$/.exec(p), t = /^(?:(\d+)h)?\s*(?:([\d-]+)\s*m(?:in)?)?$/.exec(p);
    if (e) c.energy = +e[1]!;
    else if (/^night \+/.test(p)) c.why.push('night');
    else if (/^post-snow/.test(p)) c.why.push('snow');
    else if (/^Shivering/.test(p)) c.why.push('shiver');
    else if (/^\d+%$|^free$|^pick a spot$/.test(p)) continue;
    else if (t && (t[1] || t[2]) && !c.time) c.time = [t[1] ? `${t[1]} h` : '', t[2] ? `${t[2]} min` : ''].filter(Boolean).join(' ');
    else rest.push(p);
  }
  c.rest = tidy(rest.join(' · ')).replace(/(\d)min\b/g, '$1 min').replace(/(\d)h\b/g, '$1 h').replace(/ to camp stock| left here/g, (t) => (t.includes('left') ? ' left' : '')).replace(/ \([^)]*%[^)]*\)/g, '');
  return c;
}
export const costLine = (c: Cost, withRest = true): string => [c.time, c.energy ? `${c.energy} energy` : '', withRest ? c.rest : ''].filter(Boolean).join(' · ');
