// Where a recording lives: a file next to the page, or inside the page itself in the one-file build.
declare global {
  interface Window {
    TAPOUT_VOICE?: Record<string, string>;
  }
}

export function clipUrl(id: string): string {
  const inside = typeof window === 'undefined' ? undefined : window.TAPOUT_VOICE?.[id];
  return inside ? `data:audio/ogg;base64,${inside}` : `voice/${id}.ogg`;
}

/** The words without the recording marks (a pause, a breath), for subtitles. */
export function plainWords(say: string): string {
  return say
    .replace(/~\s*/g, '')
    .replace(/\s\/\/?\s/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
