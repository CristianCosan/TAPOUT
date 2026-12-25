// The rules' own words as the page prints them: no little pictures in the text.
export const noEmo = (s: unknown): string =>
  String(s == null ? '' : s)
    .replace(/(\d)\s*⚡/g, '$1 energy')
    .replace(/[\p{Extended_Pictographic}️‍]/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/^\s+|\s+$/g, '');
