// Every line the game says for itself, in one book. Core picks from it; nothing here decides anything.
import type { Book } from '@tapout/core';
import { BODY_BOOK } from './body.ts';
import { FAREWELL_BOOK } from './farewell.ts';

export const BOOK: Book = { ...BODY_BOOK, ...FAREWELL_BOOK };
