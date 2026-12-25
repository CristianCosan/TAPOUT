// Which of the three shapes a window is, and how big one unit of size is in it.
export type Shape = 'wide' | 'tall' | 'phone';
export interface Screen { shape: Shape; /** Sideways phone, or a very low window. */ low: boolean; /** One unit of size: 1 on a 1600 x 900 or a 1080 x 1920 screen. */ u: number }

/** Wider than high: the picture fills the window. Higher than wide: picture on top, everything else below it. */
export function screenOf(w: number, h: number): Screen {
  if (w >= h * 1.12) return { shape: 'wide', low: h < 520, u: Math.min(1.7, Math.max(0.8, Math.min(w / 1600, h / 900))) };
  if (w < 600) return { shape: 'phone', low: h < 620, u: 1 };
  return { shape: 'tall', low: false, u: Math.min(1.8, Math.max(0.66, Math.min(w / 1080, h / 1920))) };
}
