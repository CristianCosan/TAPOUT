// What the body has to say in the morning: less in the tank, more in the tank, up late (brief 10.2: eight each).
import type { Book } from '@tapout/core';

export const BODY_BOOK: Book = {
  'energy.down': [
    { id: 'en-dn-1', text: 'The first rush has gone out of you. What is left is what you brought.', when: { to: 5 } },
    { id: 'en-dn-2', text: 'Your shoulders have opinions about yesterday.', when: { to: 13 } },
    { id: 'en-dn-3', text: 'Muscles you had forgotten the names of are introducing themselves.', when: { to: 8 } },
    { id: 'en-dn-4', text: 'The axe has put on weight since Tuesday.', when: { from: 7, has: ['axe'] } },
    { id: 'en-dn-5', text: 'You stand up, and wait for the rest of you.', when: { from: 6 } },
    { id: 'en-dn-6', text: 'The path to the shore has got longer. You paced it out. It hasn\'t.', when: { from: 8 } },
    { id: 'en-dn-7', text: 'You put your belt on the last hole today. There is a nail for the next one.', when: { from: 10, has: ['thin'] } },
    { id: 'en-dn-8', text: 'Weeks of this now. Your hands start the work and you turn up later.', when: { from: 14 } },
    { id: 'en-dn-9', text: 'You sit down to lace a boot and stay down.', when: { from: 5, below: 6 } },
    { id: 'en-dn-10', text: 'The bucket was half this heavy last week. Same bucket.', when: { from: 9 } },
  ],
  'energy.up': [
    { id: 'en-up-1', text: 'Your legs were up before you were.', when: { has: ['fed'] } },
    { id: 'en-up-2', text: 'You carried the pot up from the shore and only noticed at the top.' },
    { id: 'en-up-3', text: 'Something you ate has got as far as your arms.', when: { has: ['fed'] } },
    { id: 'en-up-4', text: 'You slept. Properly, like a person in a bed.', when: { has: ['solidRoof'] } },
    { id: 'en-up-5', text: 'You split a whole armful without stopping to look at it.', when: { has: ['axe'], from: 5 } },
    { id: 'en-up-6', text: 'It is easier today. You don\'t ask it why.' },
    { id: 'en-up-7', text: 'You take the steps down to the water two at a time, and then look round to see if anyone saw.', when: { morale: [45, 100] } },
    { id: 'en-up-8', text: 'You catch yourself whistling on the way to the woodpile.', when: { morale: [60, 100] } },
  ],
  'late': [
    { id: 'late-1', text: 'You open your eyes and the sun is already on the wrong side of the tarp.', when: { weather: ['clear', 'cold'] } },
    { id: 'late-2', text: 'You sleep straight through the raven. The raven looks offended.', when: { has: ['roger'] } },
    { id: 'late-3', text: 'You decide to get up. Some time later you decide it again.' },
    { id: 'late-4', text: 'Half the morning went somewhere. You were there for it, lying down.' },
    { id: 'late-5', text: 'The fire is grey and so is the light. It is later than either of them will say.', when: { has: ['noFire', 'everFire'] } },
    { id: 'late-6', text: 'You wake up with your boots on, facing the wrong way.', when: { from: 5 } },
    { id: 'late-7', text: 'Nobody calls you. You had been waiting for somebody to call you.', when: { from: 6 } },
    { id: 'late-8', text: 'You sleep late, and wake up more tired than you lay down.', when: { from: 8 } },
  ],
};
