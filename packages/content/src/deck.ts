// The story deck (brief 11): sixty-five cards. Each one is a small thing that happens, and nothing in it is a chore.
// Every answer costs or gives something and leans him one way or another; none of them is the right one.
// DECK are our own, words and prices together. RETOLD are the cards whose rules are older than this file: only words.

import type { DeckCard, Retold } from '@tapout/core';

const CALM = ['clear', 'cold', 'overcast'] as const;
const FAIR = ['clear', 'cold'] as const;

export const DECK: readonly DeckCard[] = [
  // ---------------------------------------------------------------- the ten from the brief, as written there
  {
    id: 'wolves', title: 'The pack', at: ['night'], when: { from: 6 }, times: 9, rest: 12, weight: 3, heavy: true,
    text: 'Four of them, maybe five. You only ever see the eyes, and only when the fire jumps. Nobody out there is in a hurry.',
    choices: [
      { label: 'Feed the fire till dawn', lean: 'cautious', outcomes: [{ p: 1, text: 'You feed it one stick at a time and count what\'s left. Somewhere near five the eyes are just gone. You never heard them leave.', fx: { firewood: -4, energy: -8, stress: 6, will: 2 } }] },
      { label: 'Trust the walls', lean: 'humble', outcomes: [
        { p: 3, needs: ['solidRoof'], text: 'They go round you twice, like water round a stone. In the morning there are only the tracks.', fx: { stress: 8 } },
        { p: 1, needs: ['rack'], text: 'One of them tries the rack. You lie there and listen to wood being taken apart.', fx: { stress: 14, will: -6, does: ['rackTorn'] } },
        { p: 1, needs: ['meat'], not: ['rack'], text: 'One of them finds the meat. You lie there and listen to somebody else have dinner.', fx: { stress: 14, will: -6, meat: -3 } },
        { p: 1, not: ['rack', 'meat'], text: 'One of them puts its nose under the edge of {home} and breathes in, once. You lie there and are smelled.', fx: { stress: 14, will: -6 } },
      ] },
      { label: 'Go out banging the pot', lean: 'bold', needs: ['pot'], outcomes: [
        { p: 4, text: 'You come out of the dark like something that has lost its mind, which isn\'t far off. They go.', fx: { morale: 6, will: 4 } },
        { p: 1, text: 'They go. One stops at the trees and looks back, and that\'s the one you\'ll remember.', fx: { stress: 10, does: ['nightFright'] } },
      ] },
    ],
  },
  {
    id: 'hungTree', title: 'The hung tree', at: ['job'], after: ['wood', 'woodCamp'], when: { from: 3 }, heavy: true, weight: 4,
    text: 'The spruce goes over and doesn\'t come down. It hangs in its neighbour\'s arms with all its weight waiting for a reason.',
    choices: [
      { label: 'Walk away from it', lean: 'cautious', outcomes: [{ p: 1, text: 'A whole tree, and you leave it there. Your father would have nodded.', fx: { morale: 2 } }] },
      { label: 'Cut the one that\'s holding it', lean: 'bold', outcomes: [
        { p: 65, text: 'Both of them, at once, with a sound you feel in your teeth.', fx: { logs: 8 } },
        { p: 25, text: 'It comes down sideways, the way your father always said they do. Your hand was where the branch wanted to be.', fx: { hurt: 'wrist', stress: 10 } },
        { p: 10, needs: ['axe'], text: 'It lands where you were standing a second ago. So does the axe.', fx: { stress: 12, does: ['axeBreaks'] } },
      ] },
      { label: 'Lever it off with a pole', lean: 'practical', outcomes: [
        { p: 85, text: 'It takes an hour and most of your swearing.', fx: { hours: 1, logs: 4 } },
        { p: 15, text: 'An hour of leaning on a pole. The tree never notices you\'re there.', fx: { hours: 1, stress: 3 } },
      ] },
    ],
  },
  {
    id: 'smoke', title: 'The wrong kind of warm', at: ['night'], when: { has: ['snowedIn'] }, heavy: true, weight: 12,
    text: 'You wake with a headache and the wrong kind of warm. The smoke hole is under a foot of snow.',
    choices: [
      { label: 'Crawl out, now', lean: 'cautious', outcomes: [{ p: 1, text: 'You lie in the snow in your socks and breathe like it\'s food.', fx: { warmth: -25 } }] },
      { label: 'Put the fire out first', lean: 'practical', outcomes: [
        { p: 4, text: 'You kick snow over it and count to four hundred with your mouth at the crack of the door. Dark, cold, and yours to breathe.', fx: { warmth: -15, does: ['fireOut'] } },
        { p: 1, text: 'You remember the fire going out. You don\'t remember lying down.', fx: { health: -15, warmth: -15, does: ['fireOut'] } },
      ] },
      { label: 'Kick the roof through', lean: 'bold', outcomes: [{ p: 1, text: 'Cold and stars come in through the same hole. Best thing you\'ve ever broken.', fx: { warmth: -8, morale: 2, does: ['roofTorn'] } }] },
    ],
  },
  {
    id: 'mirror', title: 'What you weigh', at: ['wake', 'arrive', 'job'], when: { has: ['thin', 'openWater'], weather: CALM, loc: ['camp', 'shore'] }, now: true,
    text: 'The water is flat enough to show you. It takes a second to work out who that is.',
    choices: [
      { label: 'Look properly', lean: 'hard', outcomes: [{ p: 1, text: 'Collarbones. A beard that belongs to somebody\'s uncle. You look until it\'s you again.', fx: { will: 3, morale: -4 } }] },
      { label: 'Put your hand through it', lean: 'tender', outcomes: [{ p: 1, text: 'You fill the pot. You came for water.', fx: { stress: -4, water: 1 } }] },
      { label: '"You look terrible."', lean: 'humble', outcomes: [{ p: 1, text: 'The man in it agrees.', fx: { morale: 4 } }] },
    ],
  },
  {
    id: 'oneSmoke', title: 'One smoke fewer', at: ['wake', 'job', 'arrive'], when: { has: ['goneTonight', 'company'], weather: CALM }, times: 2, rest: 12, weight: 5,
    text: 'Yesterday there were {before} threads of smoke down the lake. You count them twice. {n}.',
    choices: [
      { label: 'Raise a hand to whoever it was', lean: 'tender', outcomes: [{ p: 1, text: 'It feels stupid for about a second.', fx: { will: 3, morale: -2 } }] },
      { label: '"Good."', lean: 'hard', outcomes: [{ p: 1, text: 'Good, you think. Then you have to stand there next to having thought it.', fx: { will: 2, morale: -3 } }] },
      { label: 'Count the ones still burning', lean: 'practical', outcomes: [{ p: 1, text: '{n} people who haven\'t quit either. It makes the lake feel lived in.', fx: { morale: 3 } }] },
    ],
  },
  {
    id: 'goodHour', title: 'The good hour', at: ['job', 'dusk', 'wake'], when: { from: 5, has: ['fed', 'warm'], weather: CALM, loc: ['camp'] }, stress: [0, 34], times: 9, rest: 12, weight: 5,
    text: 'Nothing is wrong. You go through the list twice, and nothing is wrong.',
    choices: [
      { label: 'Sit in it', lean: 'humble', outcomes: [{ p: 1, text: 'Boots off, back against the log. You let it be an afternoon.', fx: { hours: 1, morale: 10, will: 3, stress: -10 } }] },
      { label: 'Use it', lean: 'practical', outcomes: [{ p: 1, text: 'Good light, dry hands. You get two jobs out of one.', fx: { morale: 2, does: ['goodLight'] } }] },
      { label: 'Write it down', lean: 'tender', outcomes: [{ p: 1, text: 'Dear Mara. Today was good. I wanted somebody to know.', fx: { morale: 6 } }] },
    ],
  },
  {
    id: 'redLight', title: 'The red light', at: ['job', 'dusk', 'wake'], when: { from: 8, has: ['talksOften'], loc: ['camp'] }, weight: 4,
    text: 'The red light isn\'t on. You check. It hasn\'t been on since Tuesday.',
    choices: [
      { label: 'Laugh', lean: 'humble', outcomes: [{ p: 1, text: 'You laugh until it hurts somewhere, and it\'s a while before you stop.', fx: { morale: 8, stress: -6 } }] },
      { label: 'Say it all again', lean: 'tender', outcomes: [{ p: 1, text: 'It comes out shorter the second time. Truer, too.', fx: { hours: 1, will: 5 } }] },
      { label: 'Leave it off', lean: 'hard', outcomes: [{ p: 1, text: 'For two days nobody is watching. You\'re not sure who that was for.', fx: { stress: -4, does: ['cameraOff'] } }] },
    ],
  },
  {
    id: 'redOnes', title: 'The red ones', at: ['job', 'arrive'], after: ['forage', 'travel', 'firewood', 'tinder', 'moss'], when: { from: 2, to: 8, loc: ['woods', 'shore'], not: ['snowed'] }, weight: 7,
    text: 'They look like the ones in the book. Mostly.',
    choices: [
      { label: 'Eat a handful', lean: 'bold', outcomes: [
        { p: 7, text: 'Sour, then sweet. You wait to die. You don\'t.', fx: { food: 12, morale: 2 } },
        { p: 3, text: 'The book had a second page.', fx: { food: 4, sick: 1, stress: 6 } },
      ] },
      { label: 'Eat one and wait', lean: 'practical', outcomes: [{ p: 1, text: 'Nothing happens, slowly. Then you go back for the rest.', fx: { hours: 0.75, food: 8, does: ['berryEye'] } }] },
      { label: 'Leave them', lean: 'cautious', outcomes: [{ p: 1, text: 'You\'ll wonder about them on day nineteen.', fx: { stress: -2 } }] },
    ],
  },
  {
    id: 'birdBook', title: 'Something Mum said', at: ['wake', 'job', 'dusk'], when: { has: ['betty', 'wavering'], loc: ['camp'] }, now: true,
    text: 'Betty is on the woodpile with her head on one side. Mum\'s bird book says they remember faces. It doesn\'t say for how long.',
    choices: [
      { label: 'Give her the good piece', lean: 'tender', needs: ['meat'], outcomes: [{ p: 1, text: 'She takes it from your fingers, very politely, and wipes her beak on your sleeve.', fx: { meat: -1, will: 4 } }] },
      { label: 'Tell her how it\'s going', lean: 'humble', outcomes: [{ p: 1, text: 'She\'s a good listener. She\'s here for the meat, but so was everyone at your cousin\'s wedding.', fx: { stress: -8 } }] },
      { label: 'Not today', lean: 'practical', outcomes: [{ p: 1, text: 'She stays anyway. You pretend not to notice.', fx: { morale: 2 } }] },
    ],
  },
  {
    id: 'count', title: 'The count', at: ['dusk', 'job'], when: { has: ['snowed', 'lastFood'], loc: ['camp'] }, weight: 9, heavy: true,
    text: 'You lay it all out on the tarp. It doesn\'t take long.',
    choices: [
      { label: 'Eat properly tonight', lean: 'bold', outcomes: [{ p: 1, text: 'One night like a person. Tomorrow can look after itself.', fx: { meat: -2, food: 32, tomorrow: 8, will: 2 } }] },
      { label: 'Cut everything in half', lean: 'cautious', outcomes: [{ p: 1, text: 'Half of not much. You chew it for a long time.', fx: { stress: -2, does: ['halfRations'] } }] },
      { label: 'Set one piece aside', lean: 'spiritual', outcomes: [{ p: 1, text: 'You leave it on the flat stone by the trees. For what, you couldn\'t say. In the morning it\'s gone, and somehow that helps.', fx: { meat: -1, will: 4 } }] },
    ],
  },

  // ---------------------------------------------------------------- the nights
  {
    id: 'scratching', title: 'Scratching in the dark', at: ['night'], when: { from: 2 }, common: true,
    text: [
      { needs: ['meat'], text: 'Something small is at your food. You can hear it chewing. It has manners, at least: small bites.' },
      { text: 'Something is at the woodpile. Small, quick, and not even trying to be quiet.' },
    ],
    choices: [
      { label: 'Shout at it', lean: 'bold', outcomes: [
        { p: 3, text: 'It bolts. A marten, with a tail like a bottle brush. You lie back down and your heart carries on without you.', fx: { morale: 2, stress: 3 } },
        { p: 1, needs: ['meat'], text: 'It goes, and takes a piece with it for the road.', fx: { meat: -1, stress: 4 } },
        { p: 1, not: ['meat'], text: 'It looks at you until you feel rude. Then it goes.', fx: { stress: 2, morale: 1 } },
      ] },
      { label: 'Stay in the bag', lean: 'cautious', outcomes: [
        { p: 1, needs: ['meat'], text: 'You lie there and price it by ear. In the morning there are tracks no bigger than a coin, all over everything.', fx: { meat: -1, warmth: 3 } },
        { p: 1, not: ['meat'], text: 'It goes through everything you own, finds nothing it wants, and leaves. You\'re a little hurt.', fx: { warmth: 3 } },
      ] },
      { label: 'Get up and hang it higher', lean: 'practical', needs: ['meat'], outcomes: [{ p: 1, text: 'Numb fingers, a rope, a branch you pick by feel. Whatever it was sits and watches how you do it.', fx: { warmth: -8, stress: -4 } }] },
    ],
  },
  {
    id: 'phone', title: 'The green light', at: ['night'], when: { from: 5, will: [0, 62] }, times: 2, rest: 12, weight: 5, heavy: true,
    text: 'The light on the phone is green. It\'s always green. One press and a {vehicle} comes. Nobody would ever know whether you held it for a second or an hour.',
    choices: [
      { label: 'Put it back in the pouch', lean: 'hard', outcomes: [{ p: 1, text: 'You zip the pouch. It\'s a small noise, for what it is.', fx: { will: 2 } }] },
      { label: 'Hold it a while', lean: 'tender', outcomes: [{ p: 1, text: 'You hold it until it\'s warm. Then you\'ve held it, and you put it down.', fx: { morale: 3, stress: -4 } }] },
      { label: 'Turn it to face the ground', lean: 'practical', outcomes: [{ p: 1, text: 'It\'s still green under there. You know that. It\'s better, though.', fx: { stress: -6 } }] },
    ],
  },
  {
    id: 'snowAtNight', title: 'It lands', at: ['night'], when: { has: ['snowed'], weather: ['snow'] }, weight: 7,
    text: 'You can hear it land. You didn\'t know you could hear snow land.',
    choices: [
      { label: 'Feed the fire all night', lean: 'cautious', needs: ['someWood'], outcomes: [{ p: 1, text: 'You doze in pieces. Every time you wake there\'s a stick in your hand and a fire to put it in.', fx: { firewood: -2, warmth: 12, energy: -5 } }] },
      { label: 'Bank it and sleep', lean: 'practical', outcomes: [{ p: 1, text: 'You wake stiff, with frost on the bag where your breath was.', fx: { warmth: -8, energy: 4 } }] },
      { label: 'Go and stand in it', lean: 'spiritual', outcomes: [{ p: 1, text: 'You stand out there with your mouth open, like somebody aged five. Nobody sees. The camera\'s inside.', fx: { warmth: -6, morale: 7 } }] },
    ],
  },
  {
    id: 'aurora', title: 'Something overhead', at: ['night'], when: { from: 4, weather: FAIR }, weight: 3,
    text: 'The whole sky is moving. Green, and then for a second a colour you don\'t have a word for. It makes no sound at all, which seems wrong.',
    choices: [
      { label: 'Get up', lean: 'spiritual', outcomes: [{ p: 1, text: 'You stand there until you can\'t feel your feet. You\'d do it again. You do it again.', fx: { warmth: -8, morale: 9 } }] },
      { label: 'Look from where you are', lean: 'cautious', outcomes: [{ p: 1, text: 'You see a strip of it past the edge of {home}. It\'s a good strip.', fx: { morale: 4 } }] },
      { label: 'Wake up the camera', lean: 'tender', outcomes: [{ p: 1, text: 'You point it up and say nothing. It\'s the best thing you\'ve said all week.', fx: { warmth: -5, morale: 6 } }] },
    ],
  },
  {
    id: 'workshop', title: 'The workshop', at: ['night'], when: { from: 3 }, common: true,
    text: 'You dream of your father\'s workshop. The radio\'s on low. He\'s planing a board that is already flat.',
    choices: [
      { label: 'Take the other end', lean: 'tender', outcomes: [{ p: 1, text: 'You stand there and hold it for your father. Nobody says anything, and it\'s the best talk you\'ve had out here.', fx: { morale: 6 } }] },
      { label: 'Tell the camera about it', lean: 'humble', outcomes: [{ p: 1, text: 'You tell it about the plane, and the curls on the floor, and it takes longer than the dream did.', fx: { stress: -6, morale: 3 } }] },
      { label: 'Get up', lean: 'hard', outcomes: [{ p: 1, text: 'You get up before it can finish. Cold floor, cold boots, today.', fx: { energy: 4, stress: 2 } }] },
    ],
  },
  {
    id: 'kitchen', title: 'Kitchen light', at: ['night'], when: { from: 6 },
    text: 'Your mother\'s kitchen. The light over the stove, cardamom, somebody laughing in the next room. You know who, by the laugh.',
    choices: [
      { label: 'Keep your eyes shut', lean: 'tender', outcomes: [{ p: 1, text: 'You get four more minutes out of it. You count them as food.', fx: { morale: 6 } }] },
      { label: 'Get up and walk it off', lean: 'hard', outcomes: [{ p: 1, text: 'Cold air, hard ground, dark trees. By the second time round the fire ring you\'re back where you are.', fx: { warmth: -4, stress: -5 } }] },
    ],
  },
  {
    id: 'flare', title: 'A red light', at: ['night'], when: { has: ['goneTonight', 'company'], weather: CALM }, weight: 6,
    text: 'Far down the lake a red light climbs, hangs there, and comes down slower than it went up. Somebody\'s going home.',
    choices: [
      { label: 'Lift your cup to them', lean: 'tender', outcomes: [{ p: 1, text: 'Good luck, whoever you are. You mean it, which surprises you.', fx: { morale: 4 } }] },
      { label: 'Think: that could be me', lean: 'cautious', outcomes: [{ p: 1, text: 'You check every knot before you lie down again.', fx: { stress: 3, will: 2 } }] },
      { label: 'Turn over', lean: 'hard', outcomes: [{ p: 1, text: 'One fewer. The bag is colder on the other side.', fx: { energy: 4, morale: -1 } }] },
    ],
  },
  {
    id: 'mouse', title: 'In the pack', at: ['night'], when: { from: 3 },
    text: 'There\'s a mouse in your pack. It\'s making a bed out of a sock.',
    choices: [
      { label: 'Catch it', lean: 'practical', outcomes: [
        { p: 6, text: 'Quick hands. It\'s about a mouthful, and you\'d rather not say more than that.', fx: { food: 5 } },
        { p: 4, text: 'It turns out to be faster than you at everything.', fx: { warmth: -3, morale: 1 } },
      ] },
      { label: 'Let it have the sock', lean: 'tender', outcomes: [{ p: 1, text: 'It\'s the left one. You\'d been meaning to do something about the left one.', fx: { morale: 4 } }] },
    ],
  },
  {
    id: 'upTheTrail', title: 'Up the trail', at: ['night'], when: { has: ['snares'] }, weight: 1,
    text: 'Something is thrashing up the trail, where your snares are. It stops. It starts again.',
    choices: [
      { label: 'Go now, with the headlamp', lean: 'bold', outcomes: [
        { p: 55, text: 'A hare. You carry it home under your coat, and it\'s still warm when you get there.', fx: { warmth: -8, meat: 3, morale: 3 } },
        { p: 15, text: 'A root you\'ve stepped over twenty times. This time it steps back.', fx: { warmth: -8, hurt: 'ankle', stress: 8 } },
        { p: 30, text: 'An empty noose, pulled shut on nothing. Something out there is telling this story from the other side.', fx: { warmth: -8, stress: 3 } },
      ] },
      { label: 'Wait for light', lean: 'cautious', outcomes: [{ p: 1, text: 'You lie there and listen until it stops. You\'ll find out when you get there.', fx: { stress: 4 } }] },
    ],
  },
  {
    id: 'lakeBooms', title: 'The lake booms', at: ['night'], when: { has: ['lakeIce'] }, weight: 5,
    text: 'The ice is growing. It booms and groans, and now and then it rings, one long note, as if somebody had hit the whole lake with a hammer.',
    choices: [
      { label: 'Lie and listen', lean: 'spiritual', outcomes: [{ p: 1, text: 'By the fourth one you\'ve stopped holding your breath.', fx: { morale: 5 } }] },
      { label: 'Pull the hood tight', lean: 'practical', outcomes: [{ p: 1, text: 'You sleep, mostly, the way people sleep next to a railway.', fx: { energy: 4 } }] },
      { label: 'Go out and stand on it', lean: 'bold', outcomes: [
        { p: 85, text: 'It sings straight up through your boots. You stand there in the dark, on top of a thing that\'s busy.', fx: { warmth: -8, morale: 8 } },
        { p: 15, text: 'It cracks from one shore to the other, and the crack goes between your feet. You leave quite quickly.', fx: { warmth: -8, stress: 12 } },
      ] },
    ],
  },
  {
    id: 'owl', title: 'The owl', at: ['night'], when: { from: 3, weather: CALM },
    text: 'A great grey owl comes down on the end of the ridge pole and looks at the fire ring. Then, for longer, at you.',
    choices: [
      { label: 'Tell it about your day', lean: 'humble', outcomes: [{ p: 1, text: 'It listens to all of it. Owls have the face for that.', fx: { stress: -6, morale: 3 } }] },
      { label: 'Don\'t move', lean: 'spiritual', outcomes: [{ p: 1, text: 'You sit there being looked at. Then there\'s only the pole, moving a little.', fx: { morale: 6, warmth: -3 } }] },
      { label: 'Ask it to leave', lean: 'hard', outcomes: [{ p: 1, text: 'It goes, without a sound. You\'d half hoped for a sound.', fx: { stress: -2 } }] },
    ],
  },
  {
    id: 'overtime', title: 'Overtime', at: ['dusk', 'night'], when: { from: 4, loc: ['camp'] }, weight: 1, common: true,
    text: 'The little radio is for weather calls. Tonight, if you hold it by the aerial, it\'s also for hockey.',
    choices: [
      { label: 'Listen to the whole game', lean: 'tender', outcomes: [{ p: 1, text: 'Overtime. You cheer out loud, alone, in the dark, for a team you\'ve never liked.', fx: { warmth: -4, energy: -4, morale: 8 } }] },
      { label: 'Save the battery', lean: 'practical', outcomes: [{ p: 1, text: 'You switch it off, lie there, and play the last period yourself. You win.', fx: { stress: -4, morale: 1 } }] },
    ],
  },
  {
    id: 'chills', title: 'Chills', at: ['night'], when: { from: 7, below: 4 }, heavy: true,
    text: 'You wake up sweating and shaking at the same time, which seems greedy.',
    choices: [
      { label: 'Sit up with hot water', lean: 'practical', needs: ['pot', 'someWood'], outcomes: [{ p: 1, text: 'Mug after mug. By dawn it has got bored of you.', fx: { firewood: -2, health: 3, energy: -5 } }] },
      { label: 'Sleep it off', lean: 'hard', outcomes: [
        { p: 1, text: 'It goes in the night, without saying goodbye.', fx: { health: -2 } },
        { p: 1, text: 'It doesn\'t go. In the morning you feel like something that has been emptied out.', fx: { health: -8, sick: 1 } },
      ] },
    ],
  },
  {
    id: 'wolverineWood', title: 'Something low', at: ['night'], when: { from: 7, has: ['goodPile'] },
    text: 'Something low and wide is taking your woodpile apart. It grunts like somebody moving a sofa.',
    choices: [
      { label: 'Bang the pot at it', lean: 'bold', needs: ['pot'], outcomes: [
        { p: 3, text: 'A wolverine. It goes, slowly, as if it were doing you a favour.', fx: { stress: 4, morale: 2 } },
        { p: 1, text: 'It finishes what it was doing. Then it goes.', fx: { firewood: -2, stress: 6 } },
      ] },
      { label: 'Let it work', lean: 'humble', outcomes: [{ p: 1, text: 'In the morning two of your best pieces are twenty metres off in the trees. It didn\'t even want them.', fx: { firewood: -2, energy: 3 } }] },
    ],
  },
  {
    id: 'otherFire', title: 'Another fire', at: ['dusk', 'night'], when: { from: 3, has: ['company'], weather: CALM }, common: true,
    text: 'Right across the water there\'s an orange point the size of a match head. Somebody\'s still at it.',
    choices: [
      { label: 'Flash the headlamp', lean: 'tender', outcomes: [{ p: 1, text: 'Nothing, for a long minute. Then a small white light, on and off. On and off.', fx: { morale: 6 } }] },
      { label: 'Turn your back to it', lean: 'hard', outcomes: [{ p: 1, text: 'Not your fire. You sit down at yours.', fx: { will: 1, stress: -2 } }] },
      { label: 'Build yours up so they see it', lean: 'proud', needs: ['goodPile'], outcomes: [{ p: 1, text: 'You put on more than you can spare. If they\'re counting, let them count that.', fx: { firewood: -3, warmth: 6, morale: 4 } }] },
    ],
  },
  {
    id: 'lynx', title: 'At the edge of the light', at: ['night', 'dusk'], when: { from: 6, loc: ['camp'], weather: CALM },
    text: 'There\'s a lynx just past the light, sitting down, with its feet together. It has been there a while. You can tell by how comfortable it looks.',
    choices: [
      { label: 'Watch it back', lean: 'spiritual', outcomes: [{ p: 1, text: 'Neither of you moves for a long time. Then you blink, and that was the end of it.', fx: { warmth: -3, morale: 8 } }] },
      { label: 'Say good evening', lean: 'humble', outcomes: [{ p: 1, text: 'Its ears turn round at the word evening. The rest of it doesn\'t.', fx: { stress: -5, morale: 3 } }] },
      { label: 'Throw a stick', lean: 'cautious', outcomes: [{ p: 1, text: 'It looks at the stick, then at you, and leaves, disappointed in both.', fx: { stress: -2 } }] },
    ],
  },
  {
    id: 'plane', title: 'Ten thousand metres', at: ['night', 'dusk'], when: { from: 4, weather: FAIR },
    text: 'A plane goes over, very high, blinking red and white. Up there somebody is being offered coffee or tea.',
    choices: [
      { label: 'Flash the headlamp at it', lean: 'tender', outcomes: [{ p: 1, text: 'Nobody sees it. You\'d have been surprised. You do it till it\'s gone.', fx: { morale: 4 } }] },
      { label: '"Tea."', lean: 'humble', outcomes: [{ p: 1, text: '"Milk, please," you say. Then you say it again, because it\'s nice to be asked.', fx: { morale: 5 } }] },
      { label: 'Turn over', lean: 'hard', outcomes: [{ p: 1, text: 'The noise takes a long time to finish. Then it\'s only you again.', fx: { energy: 3 } }] },
    ],
  },
  {
    id: 'quiet', title: 'The quiet', at: ['night'], when: { from: 12, weather: CALM }, weight: 3,
    text: 'No wind, no ice, no birds. It\'s so quiet that you can hear your own ears.',
    choices: [
      { label: 'Sit in it', lean: 'spiritual', outcomes: [{ p: 1, text: 'After a while there\'s one sound. It\'s your heart. It\'s doing fine.', fx: { stress: -8, morale: 3 } }] },
      { label: 'Hum something', lean: 'tender', outcomes: [{ p: 1, text: 'One of your mother\'s. You only ever knew half the words. You do that half twice.', fx: { morale: 6 } }] },
    ],
  },

  // ---------------------------------------------------------------- waking
  {
    id: 'moose', title: 'Somebody in the lake', at: ['wake', 'arrive'], when: { from: 2, has: ['openWater'], loc: ['camp', 'shore'], weather: CALM }, weight: 2, common: true,
    text: 'There\'s somebody in the lake. Then she lifts her head, water running off it, with half the lake bed in her mouth. A moose.',
    choices: [
      { label: 'Stand there and watch', lean: 'tender', outcomes: [{ p: 1, text: 'She looks at you for the time it takes to chew. Then she walks out on the far side, dripping, in no hurry at all.', fx: { warmth: -4, morale: 8 } }] },
      { label: 'Think about the bow', lean: 'practical', needs: ['arrowsLeft'], outcomes: [{ p: 1, text: 'Four hundred kilos, sixty metres, and then a swim. You do the sum and let her eat.', fx: { morale: 3, stress: -2 } }] },
      { label: 'Keep out of sight', lean: 'cautious', outcomes: [{ p: 1, text: 'You sit down behind the bank and listen to her breakfast until it\'s gone.', fx: { stress: -5, morale: 2 } }] },
    ],
  },
  {
    id: 'boots', title: 'The boots', at: ['wake'], when: { from: 6, below: -1 }, weight: 4,
    text: 'Your boots have frozen in the shape of somebody walking. They stand there as if they were going without you.',
    choices: [
      { label: 'Thaw them against your belly', lean: 'hard', outcomes: [{ p: 1, text: 'Two cold fish, for an hour. They come round. So do you.', fx: { warmth: -6, morale: 3 } }] },
      { label: 'Thaw them over the fire', lean: 'practical', needs: ['someWood'], outcomes: [{ p: 1, text: 'They steam, and they stink, and by the time they bend the light\'s up.', fx: { firewood: -2, hours: 0.5, warmth: 4 } }] },
      { label: 'Put them on as they are', lean: 'proud', outcomes: [{ p: 1, text: 'You walk like furniture all morning. The boots win.', fx: { health: -3, stress: 3, will: 1 } }] },
    ],
  },
  {
    id: 'thaw', title: 'A warm wind', at: ['wake', 'arrive', 'job'], when: { from: 5, below: 8, above: -4, weather: ['clear', 'overcast'] }, weight: 1, common: true,
    text: 'The wind has gone round to the south, and it smells of ground.',
    choices: [
      { label: 'Hang everything out in it', lean: 'practical', outcomes: [{ p: 1, text: 'Socks, bag, gloves, you. You look like laundry.', fx: { warmth: 5, wet: -40, energy: -3 } }] },
      { label: 'Just stand there', lean: 'spiritual', outcomes: [{ p: 1, text: 'Your face had forgotten what it was for.', fx: { morale: 6 } }] },
      { label: 'Don\'t believe it', lean: 'cautious', outcomes: [{ p: 1, text: 'You bring wood in as if it were minus twenty. One day you\'ll be right.', fx: { firewood: 3, energy: -4, stress: -2 } }] },
    ],
  },
  {
    id: 'button', title: 'From Roger', at: ['wake', 'job'], when: { from: 6, has: ['roger'], loc: ['camp'] }, weight: 8,
    text: 'There\'s a button on the flat stone by the fire. Blue, four holes. It isn\'t yours. Roger is on his snag, looking at something else.',
    choices: [
      { label: 'Say thank you', lean: 'humble', outcomes: [{ p: 1, text: 'You say thank you. Roger says something back. It\'s hard to say what, but it was about the button.', fx: { morale: 6 } }] },
      { label: 'Leave Roger something', lean: 'tender', needs: ['meat'], outcomes: [{ p: 1, text: 'You leave Roger a strip on the same stone. Later it\'s gone, and there\'s nothing there instead. That\'s how presents work.', fx: { meat: -1, will: 3 } }] },
      { label: 'Sew it on', lean: 'practical', outcomes: [{ p: 1, text: 'It\'s the wrong size for everything you own. You sew it on anyway, and do it up, and undo it.', fx: { stress: -5, morale: 2 } }] },
    ],
  },

  // ---------------------------------------------------------------- by day
  {
    id: 'crate', title: 'The crate', at: ['dusk'], when: { from: 6, loc: ['camp'], weather: CALM }, heavy: true, weight: 6,
    text: 'The {vehicle} comes in with the last of the light, and it\'s Kerry, with a crate. Hot food, chocolate, dry socks. "Take it," she says. "And tomorrow the crew has you all morning."',
    choices: [
      { label: 'Take the crate', lean: 'humble', outcomes: [{ p: 1, text: 'You eat until you feel sick, and then the chocolate. In the morning there are four people in your camp asking you to do that again, but slower.', fx: { food: 35, stress: -4, will: -2, tomorrow: -25 } }] },
      { label: 'Say no, on camera', lean: 'proud', outcomes: [{ p: 1, text: '"No thanks." Kerry looks at you, then at the camera, then at you. "That\'s good," she says. "That\'s very good."', fx: { will: 3, morale: 3 } }] },
      { label: '"Just the socks."', lean: 'practical', outcomes: [{ p: 1, text: 'There\'s nothing in the rules about just the socks. Kerry checks.', fx: { warmth: 10, morale: 4 } }] },
    ],
  },
  {
    id: 'chocolate', title: 'Under the woodpile', at: ['job', 'wake'], when: { from: 8, loc: ['camp'], has: ['someWood'] }, weight: 2, common: true,
    text: 'Under the woodpile there\'s a bar of chocolate, in foil. It isn\'t yours. It must have fallen out of somebody from the crew.',
    choices: [
      { label: 'Eat it, slowly', lean: 'practical', outcomes: [{ p: 1, text: 'A square at a time, each one until it\'s completely gone. Then you lick the foil. You\'d do it on camera.', fx: { food: 12, morale: 5 } }] },
      { label: 'Keep it for a bad day', lean: 'cautious', outcomes: [{ p: 1, text: 'You put it at the bottom of the pack, and now there\'s chocolate in every bad day you can think of.', fx: { will: 3, stress: -3 } }] },
      { label: 'Leave it out for them, with a note', lean: 'proud', outcomes: [{ p: 1, text: 'In the evening there\'s only the note. It has been read, or chewed. It\'s hard to tell.', fx: { morale: 3, will: 2 } }] },
    ],
  },
  {
    id: 'pike', title: 'In the ice', at: ['arrive', 'job'], when: { has: ['lakeIce'], loc: ['shore'] }, weight: 6,
    text: 'There\'s a pike in the ice by the shore, as long as your arm, looking up through it as if through a window.',
    choices: [
      { label: 'Chop it out', lean: 'practical', needs: ['axe'], outcomes: [{ p: 1, text: 'Ten minutes with the axe. It never changes its expression.', fx: { warmth: -5, energy: -6, meat: 3 } }] },
      { label: 'Leave it there', lean: 'spiritual', outcomes: [{ p: 1, text: 'It looks as if it\'s waiting for spring. You leave it to it.', fx: { morale: 5 } }] },
      { label: 'Clear the snow off it', lean: 'tender', outcomes: [{ p: 1, text: 'You wipe the window with your sleeve, both sides being you. It\'s good to see a face.', fx: { warmth: -2, morale: 4, stress: -2 } }] },
    ],
  },
  {
    id: 'washedUp', title: 'Washed up', at: ['arrive', 'job'], when: { from: 2, has: ['openWater'], loc: ['shore'] }, weight: 2, common: true,
    text: 'Boards, a length of blue rope, half a crate with writing on it you can\'t read. The lake has had a clear-out.',
    choices: [
      { label: 'Haul it all up', lean: 'practical', outcomes: [{ p: 1, text: 'Dry boards, straight as anything. They burn blue at the edges, where the paint was.', fx: { firewood: 5, energy: -6 } }] },
      { label: 'Just take the rope', lean: 'cautious', outcomes: [{ p: 1, text: 'You don\'t need it. You wind it up anyway, the way your father does, over the elbow.', fx: { morale: 4 } }] },
      { label: 'Work out the writing', lean: 'spiritual', outcomes: [{ p: 1, text: 'It takes you a while. It\'s a phone number, in a country you\'ve never been to.', fx: { morale: 5, warmth: -2 } }] },
    ],
  },
  {
    id: 'tracks', title: 'Tracks', at: ['arrive', 'job'], when: { from: 5, loc: ['shore', 'woods'] }, weight: 1, common: true,
    text: 'Wolf, this morning\'s. You put your hand in one. There\'s room left over.',
    choices: [
      { label: 'Follow them a little way', lean: 'bold', outcomes: [
        { p: 6, text: 'Hair, and a few bones, clean as spoons. They\'ve eaten. That helps, somehow.', fx: { hours: 0.5, morale: 6 } },
        { p: 4, text: 'They go into thick spruce, and so do you, three steps. Then you come out again, backwards.', fx: { hours: 0.5, stress: 9 } },
      ] },
      { label: 'Walk the other way', lean: 'cautious', outcomes: [{ p: 1, text: 'You walk the other way, at the speed of somebody who isn\'t bothered.', fx: { stress: 2, will: 1 } }] },
      { label: 'Put your boot next to one', lean: 'proud', outcomes: [{ p: 1, text: 'One boot, beside the paw. You look at that for a bit. Two of you came this way today.', fx: { morale: 4 } }] },
    ],
  },
  {
    id: 'grouse', title: 'A grouse', at: ['arrive', 'job'], when: { from: 2, loc: ['woods'] }, weight: 2, common: true,
    text: 'There\'s a grouse on a low branch, three metres off, much too calm for its own good.',
    choices: [
      { label: 'Throw a stick', lean: 'practical', outcomes: [
        { p: 1, text: 'It works. You stand there for a moment with your arm still out.', fx: { meat: 2 } },
        { p: 1, text: 'You miss by a metre. It moves along the branch, to be fairer to you.', fx: { morale: 2 } },
      ] },
      { label: 'Leave it to its breakfast', lean: 'tender', outcomes: [{ p: 1, text: 'It goes on eating needles, one at a time, like somebody with a newspaper.', fx: { morale: 4 } }] },
    ],
  },
  {
    id: 'cabin', title: 'A roof in the trees', at: ['arrive', 'job'], when: { from: 4, loc: ['woods'] }, weight: 1, common: true,
    text: 'A roof, lying on the ground. Then you see there used to be a cabin under it. A trapper\'s, from before anybody you know.',
    choices: [
      { label: 'Dig about inside', lean: 'bold', outcomes: [
        { p: 55, text: 'A tin with no label. It\'s beans. They\'re older than you, and they\'re wonderful.', fx: { hours: 0.5, food: 15, morale: 4 } },
        { p: 45, text: 'Rusty traps, mouse nests, one boot. You look for the other one for longer than makes sense.', fx: { hours: 0.5, warmth: -4, morale: 1 } },
      ] },
      { label: 'Stand in the doorway', lean: 'tender', outcomes: [{ p: 1, text: 'There\'s a hook by the door, at the height of somebody shorter than you. You take your hat off. You couldn\'t say why.', fx: { morale: 5 } }] },
      { label: 'Take a board', lean: 'practical', outcomes: [{ p: 1, text: 'Somebody planed it by hand. It\'ll burn as well as any other. You\'d half hoped it wouldn\'t.', fx: { firewood: 4, energy: -4 } }] },
    ],
  },
  {
    id: 'birch', title: 'Paper', at: ['arrive', 'job'], when: { from: 3, loc: ['woods'] }, weight: 1, common: true,
    text: 'There\'s a birch with its bark coming off in sheets, white, thin and dry. It looks exactly like a pad of paper.',
    choices: [
      { label: 'Fill your pockets for the fire', lean: 'practical', outcomes: [{ p: 1, text: 'The best tinder there is. You rustle all the way home.', fx: { tinder: 3 } }] },
      { label: 'Write something on it', lean: 'tender', outcomes: [{ p: 1, text: 'Four lines, with a burnt stick. You leave them under a stone. It was never the paper that was the problem, it\'s the post.', fx: { morale: 6 } }] },
      { label: 'Leave its coat on', lean: 'humble', outcomes: [{ p: 1, text: 'It has more use for it than you. You pat it, and look round to see who saw.', fx: { stress: -4, morale: 1 } }] },
    ],
  },
  {
    id: 'drone', title: 'The drone', at: ['job'], when: { from: 3, loc: ['camp'], weather: CALM }, weight: 1, common: true,
    text: 'The camera drone comes in over the trees and hangs there, humming, at about head height. It looks at you. You look at it.',
    choices: [
      { label: 'Show it round', lean: 'humble', outcomes: [{ p: 1, text: 'You show it the woodpile, {home}, the view. It nods. It\'s only the wind, but it nods.', fx: { morale: 5 } }] },
      { label: 'Go on with what you were doing', lean: 'hard', outcomes: [{ p: 1, text: 'You work a bit better than usual, and a bit more from the left.', fx: { stress: -3, will: 1 } }] },
      { label: 'Throw a pine cone at it', lean: 'bold', outcomes: [
        { p: 3, text: 'You hit it. It wobbles off down the shore like a wasp with a cold. There\'ll be an email.', fx: { morale: 9 } },
        { p: 7, text: 'You miss. It goes up two metres and stays there. So that\'s how it is now.', fx: { morale: 3 } },
      ] },
    ],
  },
  {
    id: 'dadsTag', title: 'Keep it sharp', at: ['job', 'dusk'], when: { from: 5, has: ['axe'], loc: ['camp'] }, weight: 2, common: true,
    text: 'You\'re after something else in the lid of the pack, and there\'s the tag. KEEP IT SHARP. DON\'T BE A HERO. Your father\'s capitals lean to the right, as if they were walking into wind.',
    choices: [
      { label: 'See to the axe', lean: 'practical', outcomes: [{ p: 1, text: 'You do the edge slowly, the way your father does it. It didn\'t need it. You did.', fx: { stress: -6, morale: 2 } }] },
      { label: 'Hang it where you\'ll see it', lean: 'tender', outcomes: [{ p: 1, text: 'You hang it by your head. It turns in the draught. Sharp, hero, sharp, hero.', fx: { will: 3 } }] },
      { label: 'Turn it over', lean: 'proud', outcomes: [{ p: 1, text: 'There\'s nothing on the back. You hear it anyway.', fx: { morale: 3 } }] },
    ],
  },
  {
    id: 'eightNotes', title: 'Eight notes', at: ['job', 'arrive'], when: { from: 6 }, weight: 1, common: true,
    text: 'You\'ve been whistling the same eight notes since breakfast. You notice on the ninth.',
    choices: [
      { label: 'Find the rest of it', lean: 'spiritual', outcomes: [{ p: 1, text: 'It takes you most of an hour. It\'s from an advert for yoghurt.', fx: { morale: 5 } }] },
      { label: 'Stop', lean: 'hard', outcomes: [{ p: 1, text: 'You stop. The quiet has it too now, all eight, round and round.', fx: { stress: 2, will: 1 } }] },
      { label: 'Give it words', lean: 'humble', outcomes: [
        { p: 1, needs: ['marten'], text: 'They\'re about the marten. They\'re not kind, and they rhyme.', fx: { morale: 6, stress: -3 } },
        { p: 1, not: ['marten'], text: 'They\'re about soup. There are four verses, one for each kind.', fx: { morale: 6, stress: -3 } },
      ] },
    ],
  },
];

export const RETOLD: Readonly<Record<string, Retold>> = {
  wolverineAtCache: {
    title: 'On your food', at: ['night'], heavy: true, weight: 3,
    text: [
      { needs: ['cache'], text: 'There\'s a wolverine standing on your cache with the lid off. It\'s the size of a dog, and it looks at you as if you were the one who\'d broken in.' },
      { text: 'There\'s a wolverine standing on your food. It\'s the size of a dog, and it looks at you as if you were the one who\'d broken in.' },
    ],
    choices: [
      { label: 'Go out and face it', says: [] },
      { label: 'Stay in', lean: 'cautious', says: ['It stops, stands there a while with its nose up, and goes. You\'ll never know what it didn\'t like.', 'You never see it again, only hear it, unhurried, like somebody going through a drawer. In the morning you count.'] },
    ],
  },
  fox: {
    title: 'The fox', at: ['arrive', 'job', 'dusk'], now: true, weight: 6,
    text: 'The fox walks round you in a half circle, stops, and sits down. It has seen people hesitate before.',
    choices: [
      { label: 'Shoo it off', says: ['It goes, tail up, as if it had been leaving anyway.'] },
      { label: 'Take the shot', needs: ['arrowsLeft'], says: ['Small, and far too easy. You don\'t look at the tail.', 'The arrow goes where the fox was. The fox is somewhere else, thinking about that.'] },
      { label: 'Let it be', says: ['You find it a scrap at the bottom of a pocket. It takes it without any fuss and trots off like somebody with a bus to catch.'] },
    ],
  },
  brokenTooth: {
    title: 'The tooth', at: ['wake', 'job', 'dusk', 'night'], heavy: true,
    text: 'The chipped tooth has stopped being in the background. It has a pulse of its own now.',
    choices: [
      { label: 'Pull it out', says: ['It takes two goes. Then it\'s in your hand, much smaller than it felt, and the quiet in your head is the best thing that has happened all week.'] },
      { label: 'Pack it and put up with it', says: ['Spruce gum and moss, pushed in with a thumb. It\'ll be days. You picked days.'] },
      { label: 'Leave it alone', lean: 'proud', says: ['You leave it alone. It doesn\'t return the favour.'] },
    ],
  },
  stormPush: {
    title: 'Caught out', at: ['arrive', 'job', 'dusk'], heavy: true, now: true, weight: 6,
    text: 'The storm has stopped being weather and become a place you\'re in. Camp is a long way off in it.',
    choices: [
      { label: 'Push for camp', says: ['You do the last of it on your hands and knees, soaked through, laughing at nothing. Camp.', 'You go down once on the way, hard, and lie there long enough to think about it. Then camp.'] },
      { label: 'Get in under a deadfall', says: ['You sit with your knees against your chin while it goes over you like a train. It\'s a long train.'] },
      { label: 'Finish what you came for', says: ['You finish it, on principle. You get home soaked, and right.', 'It wasn\'t worth it. You knew that two minutes in, and you finished it anyway.'] },
    ],
  },
  bloodTrailDusk: {
    title: 'Losing the light', at: ['arrive', 'job', 'dusk'], heavy: true, now: true, weight: 9,
    text: 'There\'s still blood on the ground in front of you, and about ten minutes of light to see it by.',
    choices: [
      { label: 'Follow it into the dark', says: ['The light goes just as you fall over it. It\'s down. It has been down a while.', 'The blood turns black, and then all of it is black. It takes you an hour to find yourself, never mind anything else.'] },
      { label: 'Mark it and wait for dawn', says: ['You break a branch over the last of the blood and walk away from it. Everything in you argues the whole way home.'] },
    ],
  },
  tripleTriage: {
    title: 'Three hours', at: ['wake', 'arrive', 'job', 'dusk'], now: true, weight: 9,
    text: 'The front is a wall on the far side of the lake. Three hours, maybe. There\'s more to tie down than you have hands.',
    choices: [
      { label: 'Brace the roof', says: ['You brace what you can, and lean on it to check. It leans back. It\'ll do.'] },
      { label: 'Lash the rack down', needs: ['rack'], says: ['You lash it down twice, and then once more for the look of it.'] },
      { label: 'Pull what\'s in the water', needs: ['lines'], says: ['You get in what you can reach before the water turns white.'] },
      { label: 'Watch it come', lean: 'spiritual', outcomes: [{ p: 1, text: 'You stand there with your arms hanging. It\'s coming anyway, and it\'s worth seeing.', fx: { stress: -4, morale: 3 } }] },
    ],
  },
  limpAtCheck: {
    title: 'The check', at: ['dusk', 'job'], now: true, weight: 6,
    text: 'The medics come tomorrow, and you\'re still walking like somebody on a boat. They\'ll see it. Unless they don\'t.',
    choices: [
      { label: 'Practise', says: ['You walk up and down in the dusk until it looks like walking. That ought to do it.', 'You walk up and down until it looks like walking. It doesn\'t look like yours. Somebody will write that down.'] },
      { label: 'Tell them straight', says: ['You decide to say it before they ask. Something in your shoulders comes down, and stays down.'] },
    ],
  },
  commitmentQuestion: {
    title: 'Why', at: ['wake', 'job', 'dusk', 'night'], heavy: true, weight: 6,
    text: 'You\'re doing nothing much when it arrives, quite politely. Why are you still here?',
    choices: [
      { label: 'For them, at home', says: ['You say it out loud, to nobody, and it holds. You lean on it a bit, to check.'] },
      { label: 'Because stopping would be worse', says: ['It isn\'t a warm answer. It\'s a true one, and you can stand on it.'] },
      { label: '"I don\'t know."', says: ['You sit there not knowing. After a while you\'re cold, so you get up.'] },
      { label: 'Ask the fire', needs: ['fire'], says: ['The fire says what it always says. You feel better for having asked.'] },
    ],
  },
  almostCantTakeIt: {
    title: 'The bottom', at: ['wake', 'job', 'dusk', 'night'], heavy: true, now: true, weight: 9,
    text: 'You can\'t do this any more. It isn\'t loud. It\'s just there, like the price on something.',
    choices: [
      { label: '"You\'ve done enough."', says: ['You nearly mean it. Your hand is already on the crate. Then it isn\'t.'] },
      { label: '"One more day."', says: ['You talk yourself down to the smallest size there is. One day. You can carry one.'] },
      { label: 'Tell the camera, properly', says: ['You tell it the real thing, not the one for later. It\'s shorter than you\'d have thought.'] },
      { label: 'Say nothing, and get up', says: ['You don\'t answer. You get up and do the next thing, and that turns out to be the answer.'] },
    ],
  },
  warningTremor: {
    title: 'Your hands', at: ['wake', 'job', 'dusk'], now: true, weight: 6,
    text: 'Your hands won\'t hold still. You watch them do it, which doesn\'t help.',
    choices: [
      { label: 'Count your breaths', says: ['In for four, out for six. By the tenth they\'re hands again, mostly.'] },
      { label: 'Work with them as they are', says: ['The knots come out ugly, and hold.'] },
      { label: 'Sit down until it passes', says: ['You put them between your knees and wait. It goes quicker when nobody\'s rushing it.'] },
    ],
  },
  heyBear: {
    title: 'The bear', at: ['night'], heavy: true, weight: 3,
    text: 'Something\'s moving at the edge of the light, heavy and in no hurry, on its way to the smell of your food. You know exactly what that sound is.',
    choices: [
      { label: 'Stay inside', says: ['You lie there and listen to it eat, five long minutes of it. You never see so much as an ear.', 'It walks round {home} once, breathing, and goes. You feel it in the ground as much as hear it.'] },
      { label: 'Yell HEY BEAR', says: [[
        'It stops. It looks at you for longer than you\'d like. Then it turns round as if that had been the plan.',
        'It takes two goes, and your voice cracks on the second. It sighs, you\'d swear it sighs, and walks off through the brush.',
        'It huffs once at the edge of the light, thinks about it, and decides you\'re not worth the noise.',
        'It goes hard and fast, and you can hear it going for a long time after.',
        'It backs off a step at a time, never quite turning its back on you, until there\'s only dark there.',
        'It has turned and gone before you\'ve finished the second shout. You finish it anyway.',
      ], 'It doesn\'t run. It clacks its teeth and takes one step the wrong way, and now you can see what\'s behind it. Two of them, small.'] },
      { label: 'Go out with the mace', needs: ['mace'], says: ['You get as far as the safety catch.', 'You give it the whole can from four metres. It makes a sound you didn\'t know they had, and then it\'s a noise going away through the trees. Your hands shake for an hour.', 'There\'s nothing there. You stand with the can up and your heart going.'] },
    ],
  },
  panicAttack: {
    title: 'Too much', at: ['wake', 'arrive', 'job', 'dusk', 'night'], heavy: true, now: true, weight: 9,
    text: 'Something in your chest has just gone over the edge of somewhere, and taken the air with it.',
    choices: [{ label: 'Hold on', says: [] }],
  },
  nightNoise: {
    title: 'Close', at: ['night'], common: true,
    text: 'Something big goes past in the dark. Branches give under it. Then it stops, and it has stopped close.',
    choices: [
      { label: 'Lie still', says: ['You lie like a plank until the light goes grey. Whatever it was left without a sound you heard.'] },
      { label: 'Bang the pot and shout', needs: ['pot'], says: ['A crash, hooves on rock, gone. A moose. Your heart takes an hour to come back.', 'Nothing answers. That\'s worse.'] },
      { label: 'Go out with the light', says: ['A cow moose, twenty metres off. She gives you one long look and walks on. You stand there grinning in the cold.', 'You see nothing, and find the woodpile on the way back, with your shin.'] },
    ],
  },
  farLight: {
    title: 'A light', at: ['night'], weight: 5,
    text: 'A light on the far shore. It moves a little, stops, moves again. Nobody is meant to be over there.',
    choices: [
      { label: 'Watch it until it goes', says: ['It goes out at first light. You never find out what it was.'] },
      { label: 'Wave your own back', says: ['It stops. Then, maybe, it waves. You\'ll think about that maybe for days.'] },
      { label: 'Roll over', says: ['Not your business. You sleep another hour.'] },
    ],
  },
  driftwood: {
    title: 'A gift', at: ['wake'], when: { has: ['openWater'] }, weight: 3,
    text: 'There\'s a whole bleached tree trunk on the stones below camp, dry right through. It wasn\'t there last night.',
    choices: [
      { label: 'Haul it up whole', says: ['It takes everything you have, and some you borrowed. Two good logs out of it.'] },
      { label: 'Break it up where it is', says: ['You stamp it into lengths. Dry wood, the best kind.'] },
      { label: 'Leave it to the lake', lean: 'spiritual', says: ['You leave it. By evening the lake has changed its mind and taken it back.'] },
    ],
  },
  raven: {
    title: 'The raven', at: ['wake', 'arrive'], weight: 1, common: true,
    text: 'There\'s a raven talking to you. When you look at it, it flies a little way into the trees and waits.',
    choices: [
      { label: 'Follow it', says: ['Half a kilometre in, a wolf kill, mostly eaten. There\'s still a shoulder worth taking.', 'It leads you round in a circle and laughs at you from a spruce.'] },
      { label: 'Throw it a scrap', says: ['It takes it and leaves. Somehow it feels as if you\'ve signed something.'] },
      { label: 'Get on with the day', lean: 'practical', says: ['It gives up on you eventually. You hear it telling somebody.'] },
    ],
  },
  lakeGlass: {
    title: 'Flat water', at: ['wake'], when: { has: ['openWater'] }, weight: 9,
    text: 'First light, and no wind at all. The lake is a sheet of glass, and very, very cold.',
    choices: [
      { label: 'Strip and go in', says: ['It hits like a wall, and you shout without meaning to. Then you\'re on the stones, pink and steaming and more awake than you\'ve been all autumn.'] },
      { label: 'Just wash your face', says: ['Enough to wake you. Enough.'] },
      { label: 'Stay where it\'s warm', lean: 'humble', says: ['You watch the mist come off it instead.'] },
    ],
  },
  deadTrout: {
    title: 'A trout', at: ['wake', 'arrive'], when: { has: ['openWater'], loc: ['camp', 'shore'] }, weight: 1, common: true,
    text: 'There\'s a trout lying at the edge of the water, dead but bright-eyed. Something dropped it, or it just stopped.',
    choices: [
      { label: 'Take it', says: ['Fresh. You look up, in case somebody wants it back.', 'It smelled fine. By evening your stomach has another opinion.'] },
      { label: 'Leave it for the birds', says: ['The gulls are on it before you\'ve gone ten steps.'] },
    ],
  },
  windRoof: {
    title: 'The roof', at: ['night'], weight: 5,
    text: 'The wind is getting its fingers under the roof. You hear the boughs lift and drop, lift and drop.',
    choices: [
      { label: 'Get up and weigh it down', says: ['Half an hour of hauling stones up onto it in the wet. It holds. You\'re soaked.'] },
      { label: 'Trust it', says: ['It holds. You knew it would. Mostly.', 'A gust takes a corner of it, and the weather finds you through the gap.'] },
    ],
  },
  sleepless: {
    title: 'Awake', at: ['night'], weight: 6,
    text: 'You can\'t sleep. The fire\'s down to coals, and your head has started on a list.',
    choices: [
      { label: 'Get up and sit by it', says: ['You feed it one stick at a time until the sky goes grey. It helps.'] },
      { label: 'Lie there and wait it out', says: ['You count your breaths. You lose count. You start again.'] },
    ],
  },
  birchSap: {
    title: 'Sap', at: ['wake'], weight: 4,
    text: 'The birch beside camp has split in the cold. It\'s dripping, clear, one drop at a time.',
    choices: [
      { label: 'Drink it from the bark', says: ['Like water that remembers sugar.'] },
      { label: 'Pack the split with moss', says: ['You pack it tight and tie it. It might live.'] },
    ],
  },
  stars: {
    title: 'Stars', at: ['night'], weight: 5,
    text: 'You wake long before dawn, and past the edge of {home} there are more stars than there is dark.',
    choices: [
      { label: 'Go out and look', says: ['You stand there until your feet go. Nobody told you there were this many.'] },
      { label: 'Stay in the warm', says: ['You look at the few you can see from where you lie. That\'s enough.'] },
    ],
  },
};
