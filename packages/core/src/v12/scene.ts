// A scene is a moment the page draws with every panel gone: who speaks, what is seen, what can be chosen.
// It travels as a normal modal (so saving, resuming and the test players all work) with its parts in one
// attribute. Not in v12.

import { showModal } from './ui.ts';

export interface SceneLine { who?: string; text: string; clip?: string; /** Seconds of nothing before the next line. */ hold?: number }
export interface SceneChoice { label: string; onclick: string }
export interface Scene {
  kind: 'scene' | 'card' | 'outcome' | 'end' | 'morning';
  id: string;
  /** Which picture. */
  art?: string;
  title?: string;
  lines: SceneLine[];
  choices: SceneChoice[];
  /** What changed, for the outcome of a card: icon name and signed whole number. */
  changes?: Array<{ what: string; n: number }>;
  /** What is broken or gone now, in a word or two each. */
  marks?: string[];
  data?: Record<string, unknown>;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unesc = (s: string): string => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

export function sceneHtml(s: Scene): string {
  const body = s.lines.map((l) => `<div class="wsub">${l.who ? `${l.who}: "${l.text}"` : l.text}</div>`).join('');
  const btns = s.choices.map((c, i) => `<button class="mbtn${i ? ' ghost' : ''}" onclick="${esc(c.onclick)}">${c.label}</button>`).join('');
  return `<div class="scene" data-scene="${esc(JSON.stringify(s))}"></div><h3>${s.title ?? ''}</h3>${body}${btns}`;
}
export function showScene(s: Scene): void { showModal(sceneHtml(s)); }

/** The scene inside a modal, or null for one of v12's own. */
export function readScene(html: string | null | undefined): Scene | null {
  const m = html?.match(/data-scene="([^"]*)"/);
  return m ? (JSON.parse(unesc(m[1]!)) as Scene) : null;
}
