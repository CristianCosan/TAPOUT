// The cards the brief adds to the deck (section 11), told and paid for the way the brief writes them. Not in v12:
// with the oneDeck switch off none of them can turn up.

import { CARDS, showCard } from './cards.ts';
import { meatCount, takeMeat } from './food.ts';
import { clamp } from './helpers.ts';
import { pushModifier } from './modifiers.ts';
import { resolveDelta } from './resolve.ts';
import { RULES } from './rules.ts';
import { S } from './state.ts';

/** Fear of the dark outside, by itself: v12 only ever gave it together with the bear. */
export function nightFright(){
  S.conditions.nightFright.active = true;
  S.conditions.nightFright.quietDays = 0;
  pushModifier('nightFright', '🌑 Night Fright', 'The dark outside camp doesn\'t feel neutral anymore. It fades after a run of quiet nights.', 'neg');
}
const solid = () => S.structure >= 2 || !!S.dugout;
/** Something at the edge of camp got at the rack, or the meat when there is no rack. */
function tornInTheNight(){
  if (S.rackTier > 0) S.rackTier = 0;
  else if (meatCount() > 0) takeMeat(3);
}

export const DECK: any = {
  wolves: {
    id: 'wolves', title: 'The pack', weight: 3, cooldown: 8,
    trigger: () => RULES.oneDeck && !S.over && S.loc === 'camp' && S.day >= 6,
    scene: 'Four of them, maybe five. You only ever see the eyes, and only when the fire jumps. Nobody out there is in a hurry.',
    choices: [
      { label: 'Feed the fire till dawn', tagDeltas: { cautious: 1 }, outcomes: [{ p: 1, text: 'You feed it one stick at a time and count what\'s left. Somewhere near five the eyes are just gone. You never heard them leave.',
        effects: () => { S.stock.firewood = Math.max(0, S.stock.firewood - 4); S.energy = Math.max(0, S.energy - 8); S.stress = clamp(S.stress + 6); resolveDelta(2); } }] },
      { label: 'Trust the walls', tagDeltas: { humble: 1 }, outcomes: () => {
        const held = { p: solid() ? 0.75 : 0, text: 'They go round you twice, like water round a stone. In the morning there are only the tracks.', effects: () => { S.stress = clamp(S.stress + 8); } };
        const torn = S.rackTier > 0
          ? 'One of them tries the rack. You lie there and listen to wood being taken apart.'
          : meatCount() > 0 ? 'One of them finds the meat. You lie there and listen to somebody else have dinner.' : 'One of them puts its nose under the edge of the tarp and breathes in, once. You lie there and are smelled.';
        return [held, { p: solid() ? 0.25 : 1, text: torn, effects: () => { tornInTheNight(); S.stress = clamp(S.stress + 14); resolveDelta(-6); } }];
      } },
      { label: 'Go out banging the pot', tagDeltas: { bold: 1 }, outcomes: [
        { p: 0.8, text: 'You come out of the dark like something that has lost its mind, which isn\'t far off. They go.', effects: () => { S.morale = clamp(S.morale + 6); resolveDelta(4); } },
        { p: 0.2, text: 'They go. One stops at the trees and looks back, and that\'s the one you\'ll remember.', effects: () => { S.stress = clamp(S.stress + 10); nightFright(); } },
      ] },
    ],
  },
};
Object.assign(CARDS, DECK);
export const deckCard = (id: string) => CARDS[id];
/** Puts one card on the table, whatever the day: for the tests and the pictures. */
export function dealCard(id: string){ if (CARDS[id] && !S.over) showCard(CARDS[id]); }
