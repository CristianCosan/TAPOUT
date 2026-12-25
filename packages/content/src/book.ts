// Every line the game says for itself, in one book. Core picks from it; nothing here decides anything.
import type { Book } from '@tapout/core';
import { BODY_BOOK } from './body.ts';
import { FAREWELL_BOOK } from './farewell.ts';
import { HOME_THREAD } from './home.ts';
import { lines } from './lines/make.ts';
import { DREAMS } from './lines/dreams.ts';
import { MORNINGS } from './lines/mornings.ts';
import { PAGES } from './lines/pages.ts';
import { PLACES } from './lines/places.ts';
import { SHORTS } from './lines/short.ts';
import { SITTING } from './lines/sit.ts';
import { TROUBLES } from './lines/troubles.ts';
import { NEWS, WILD } from './lines/wild.ts';
import { WORK } from './lines/work.ts';

/** The thread about home speaks for itself; it is only listed here so that nobody retells it. */
const HOME: Book = { 'home.thread': lines('hth', Object.values(HOME_THREAD.lines).flat().filter((t): t is string => typeof t === 'string')) };

/** Every line is known by its pool and its place in it, so that no two are ever taken for the same one. */
const named = (book: Book): Book => Object.fromEntries(Object.entries(book).map(([pool, all]) => [pool, all.map((l, i) => ({ ...l, id: `${pool}#${i + 1}` }))]));

export const BOOK: Book = { ...BODY_BOOK, ...named({ ...MORNINGS, ...DREAMS, ...PLACES, ...TROUBLES, ...WORK, ...SITTING, ...SHORTS, ...WILD, ...NEWS, ...PAGES, ...HOME }), ...FAREWELL_BOOK };
