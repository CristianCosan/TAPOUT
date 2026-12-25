// The Windows app's bridge (apps/desktop/preload.cjs). In a browser there is none.
export interface Desktop {
  fullscreen(on: boolean): boolean;
  logError?(text: string): boolean;
  store?: { openFolder?(): boolean };
}
export const desktop = (window as { tapoutDesktop?: Desktop }).tapoutDesktop;
