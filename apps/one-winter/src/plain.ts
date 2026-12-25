// The rules' own words as the page prints them: no little pictures in the text, and v12's labels in plain words.
import { tidy } from '@tapout/content';

export const noEmo = (s: unknown): string =>
  String(s == null ? '' : s)
    .replace(/(\d)\s*⚡/g, '$1 energy')
    .replace(/[\p{Extended_Pictographic}️‍]/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/^\s+|\s+$/g, '');
/** A label or a reason of v12's: no pictures, no dashes, plain words. */
export const plain = (s: unknown): string => tidy(noEmo(s));
