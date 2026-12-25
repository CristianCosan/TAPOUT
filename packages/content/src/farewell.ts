// The endings (brief 12). Each line says when it may be used; core picks only what is true in the run.
// {day} {marksWord} {arrows} {snares} {letters} {animal} {killDay} {lost} {outlasted} come from the run.

import type { Book } from '@tapout/core';

export const FAREWELL_BOOK: Book = {
  // ---- You called.
  'end.chose.open': [
    { id: 'chose-open-1', text: 'You take the phone out of its orange box. Its little green light is the brightest thing for twenty kilometres.', when: { hours: [19, 7] } },
    { id: 'chose-open-2', text: 'You take the phone out of its orange box and wipe the screen with your thumb. It needs no wiping.' },
  ],
  'end.chose.why': [
    { id: 'chose-why-ankle', text: 'You look at the ankle once more, in case it has changed its mind.', when: { has: ['whyAnkle'] } },
    { id: 'chose-why-cold', text: 'It takes three goes. Your fingers keep missing the button.', when: { has: ['whyCold'] } },
    { id: 'chose-why-hunger', text: 'You think about eating something first, so your voice will hold. There is nothing to eat first.', when: { has: ['whyHunger', 'noFood'] } },
    { id: 'chose-why-1', text: 'It rings twice. You had hoped for longer.' },
    { id: 'chose-why-2', text: 'It rings twice. A woman says your name and then waits, the way you wait for someone on stairs.' },
  ],
  'end.chose.close': [
    { id: 'chose-close-1', text: '"I\'m done," you say. "Come and get me." She says okay. She says it kindly, and that is the hard part.' },
    { id: 'chose-close-2', text: '"I\'m done," you say. "Come and get me." You had a longer one ready. It turns out that was all of it.' },
  ],
  // ---- He broke. You never pressed anything.
  'end.broke.open': [
    { id: 'broke-open-1', text: 'You don\'t remember opening the box. The phone is in your hand and your thumb is already moving.' },
    { id: 'broke-open-2', text: 'The phone is warm. So you have been holding it for a while.' },
  ],
  'end.broke.why': [
    { id: 'broke-cold', text: 'It is the cold. It was always going to be the cold. It never got angry, it just never once went home.', when: { has: ['whyCold'] } },
    { id: 'broke-hunger', text: 'You were thinking about bread. Not a meal, only bread. Then something was ringing.', when: { has: ['whyHunger'] } },
    { id: 'broke-ankle', text: 'The ankle has done the talking for days. Now it has the phone.', when: { has: ['whyAnkle'] } },
    { id: 'broke-ill', text: 'You are ill, and you have been polite about it for days. You are done being polite about it.', when: { has: ['whyIll'] } },
    { id: 'broke-marten', text: 'It is the marten, in the end. It came every night and never once looked sorry.', when: { has: ['whyRaids', 'marten'] }, weight: 2 },
    { id: 'broke-raids', text: 'Something took the last good food in the night, again. You had nothing left to say to it, so you are saying it to the phone.', when: { has: ['whyRaids'] } },
    { id: 'broke-bear', text: 'Every twig has been the bear since the bear. You are so tired of listening.', when: { has: ['whyBear'] } },
    { id: 'broke-home', text: 'It is a landline in a hallway, and a form that says nobody may ring you. You ticked that box yourself.', when: { has: ['whyHome'] } },
    { id: 'broke-quiet', text: 'It is the quiet. You could have held out against almost anything with a voice.', when: { has: ['whyWorn', 'longEnough'] } },
    { id: 'broke-worn', text: 'Nothing happened. That is the strange part. You put down a stick of firewood and did not pick up the next one.', when: { has: ['whyWorn'] } },
  ],
  'end.broke.close': [
    { id: 'broke-close-1', text: '"Come and get me," somebody says, and it\'s you. What you feel, once the line is dead, is relief. Nobody warns you about that.' },
    { id: 'broke-close-2', text: '"Come and get me," you hear. A good steady voice. You wonder who it is for as long as you can.' },
  ],
  // ---- The medics stopped it.
  'end.pulled.open': [
    { id: 'pulled-open-fire', text: 'They find you by the fire. You say good morning. It takes you two goes.', when: { has: ['fire'] } },
    { id: 'pulled-open-cold', text: 'They find you by the fire pit, holding your hands out to it. It has been out for hours.', when: { has: ['noFire', 'everFire'] } },
    { id: 'pulled-open-1', text: 'You hear boots on the stones, more than one pair, and somebody saying your name in the voice people use for horses.' },
  ],
  'end.pulled.why': [
    { id: 'pulled-weight', text: 'The medic puts a finger and thumb round your wrist. They meet with room to spare.', when: { has: ['whyWeight'] } },
    { id: 'pulled-hunger', text: 'The medic asks when you last ate. You start to answer, and then you count, and then you stop.', when: { has: ['whyHunger'] } },
    { id: 'pulled-cold', text: 'The medic says your name three times before you notice that it\'s yours.', when: { has: ['whyCold'] } },
    { id: 'pulled-ice', text: 'Your clothes have frozen into the shape of you. They cut them off with big blunt scissors and nobody jokes about it.', when: { has: ['whyIce'] } },
    { id: 'pulled-thirst', text: 'The medic pinches the back of your hand. The skin stays where it was put.', when: { has: ['whyThirst'] } },
    { id: 'pulled-ankle', text: 'The medic takes the boot off, looks, and very gently puts the boot down.', when: { has: ['brokenAnkle'] } },
    { id: 'pulled-ill', text: 'The medic looks at it for one second and stops being cheerful.', when: { has: ['whyIll'] } },
    { id: 'pulled-worn', text: 'The medic shines a light in one eye, then the other, then the first one again. Then he switches it off.', when: { has: ['whyWorn'] } },
  ],
  'end.pulled.close': [
    { id: 'pulled-close-1', text: 'A hand comes down on your shoulder and stays there. "That\'s enough, Dan," the medic says. "You did enough."' },
    { id: 'pulled-close-2', text: 'A hand comes down on your shoulder and stays there. It is the first one in {day} days. "That\'s it, Dan," the medic says. "That\'s all of it."' },
  ],
  // ---- The morning after. The longest one.
  'end.morning.open': [
    { id: 'morning-open-1', text: 'First light. There is nothing you have to do today. You keep starting to do it anyway.' },
    { id: 'morning-open-2', text: 'First light. You walk round your own camp like somebody who might buy it.' },
  ],
  'end.touch': [
    { id: 'timber', weight: 9, when: { has: ['timber'] }, text: 'You put your hand flat on the wall. Every log in it was a morning.' },
    { id: 'hut', weight: 7, when: { has: ['hut'] }, text: 'Three walls and a roof of boughs. You knock on it once, the way you knock on wood.' },
    { id: 'leanto', weight: 4, when: { has: ['leanTo'] }, text: 'The lean-to. It kept most of the weather off. Most.' },
    { id: 'dugout', weight: 9, when: { has: ['dugout'] }, text: 'You look down into the hole you lived in. Warmest place on the lake. It still looks like a hole.' },
    { id: 'tarp', weight: 3, when: { has: ['bareTarp'] }, text: 'A tarp, some rope, four stakes. You slept under that for {day} nights.' },
    { id: 'tally', weight: 8, when: { has: ['tallyLong'] }, text: 'The tally post, {marksWord} in it. You run your thumb down them and lose count, and start again.' },
    { id: 'tally-few', weight: 5, when: { has: ['tally'], not: ['tallyLong'] }, text: 'The tally post, {marksWord} in it. You had meant to do that every day.' },
    { id: 'nevershot', weight: 8, when: { has: ['neverShot'] }, text: 'Nine arrows in the quiver, every one of them straight. You never found out.' },
    { id: 'arrows', weight: 4, when: { has: ['arrowsLeft', 'bigKill'], not: ['neverShot'] }, text: '{arrows} left in the quiver. You know where all the others went.' },
    { id: 'betty', weight: 10, when: { has: ['betty'] }, text: 'The corner of the woodpile where Betty sits. She is not there yet. She has never had to get up early for you before.' },
    { id: 'bettyfood', weight: 10, when: { has: ['betty', 'food'] }, text: 'You leave a scrap on the woodpile for Betty, and then another one, for the winter.' },
    { id: 'roger', weight: 7, when: { has: ['roger'] }, text: 'The snag, and Roger on it, head on one side, same as ever. He gives nothing away.' },
    { id: 'rackempty', weight: 6, when: { has: ['rackEmpty', 'everSmoked'] }, text: 'The rack, with nothing on it. It still smells of the good week.' },
    { id: 'rackunused', weight: 6, when: { has: ['rackUnused'] }, text: 'The rack you built and never filled. It is a very good rack.' },
    { id: 'cachemarten', weight: 8, when: { has: ['cache', 'marten'] }, text: 'The cache, and the claw marks round the lid. You put your fingers in them. They are so small.' },
    { id: 'cache', weight: 4, when: { has: ['cache'], not: ['marten'] }, text: 'The cache. You lift the lid and let it down again. It always did shut nicely.' },
    { id: 'chair', weight: 8, when: { has: ['chair'] }, text: 'The chair. You made a chair. You sit in it one more time, so that somebody has.' },
    { id: 'table', weight: 5, when: { has: ['table'] }, text: 'The table. One leg never did reach the ground. You take the folded bark out from under it, and it rocks, and you put the bark back.' },
    { id: 'flute', weight: 7, when: { has: ['flute', 'played'] }, text: 'The flute goes in your pocket. Nobody needs to know how bad it was.' },
    { id: 'firepit', weight: 4, when: { has: ['firepit'] }, text: 'You kick a stone out of the fire ring, because that is what you do when you leave. Then you put it back.' },
    { id: 'fire', weight: 3, when: { has: ['everFire'], not: ['firepit'] }, text: 'The black patch where the fire was. It is smaller than you would have said.' },
    { id: 'kill', weight: 7, when: { has: ['bigKill'], not: ['snowed'] }, text: 'You stand for a bit where you cut up the {animal}. You did say thank you. You say it again.' },
    { id: 'axe', weight: 5, when: { has: ['axe'] }, text: 'Dad\'s axe. You wipe it down and try the edge on your thumbnail. He\'ll ask.' },
    { id: 'axebroken', weight: 7, when: { has: ['axeBroken'] }, text: 'The head of Dad\'s axe, without its handle. You wrap it in a sock and work out what you are going to say.' },
    { id: 'letters', weight: 6, when: { has: ['letterMara'] }, text: '{letters} that nobody will get, folded small. You put them in the lid of the pack, with the photo.' },
    { id: 'camera', weight: 5, when: { has: ['camera'] }, text: 'The crate with the camera on it. The red light is on. You look into it for a while and say nothing. That will be the bit they use.' },
    { id: 'vow', weight: 7, when: { has: ['vow'] }, text: 'There is a thing you swore to yourself out here. You look at it, and then you look at something else.' },
    { id: 'roof', weight: 7, when: { has: ['roofTorn'] }, text: 'The seam in the roof where the storm came in. You meant to get to that.' },
    { id: 'woodhigh', weight: 5, when: { has: ['woodHigh'] }, text: 'A week of firewood, split and stacked. It is the best pile you ever made. Naturally.' },
    { id: 'woodlow', weight: 4, when: { has: ['woodLow'] }, text: 'Two or three sticks where the woodpile was. You would have been cold tonight.' },
    { id: 'snares', weight: 4, when: { has: ['snares'] }, text: '{snares} still set up the trail. Somebody will have to go and tell them.' },
    { id: 'jug', weight: 4, when: { has: ['jug'] }, text: 'The clay jug. It leans. You turn it so the good side is out.' },
  ],
  'end.morning.close': [
    { id: 'morning-close-tears', text: 'And then, with nobody looking, you cry. It does not last long. It is like being sick: horrible, and then better.', when: { has: ['isTender'] } },
    { id: 'morning-close-tears2', text: 'You sit down on the pack to do up a boot. The boot is fine. You put your face in your hands and let it come.', when: { will: [0, 35] } },
    { id: 'morning-close-breath', text: 'You stand in the middle of it and breathe out until there is nothing left to breathe out.' },
    { id: 'morning-close-breath2', text: 'You look at all of it once, in order, the way you check a room. You did this. It is smaller than it felt.' },
  ],
  // ---- The motor.
  'end.motor.open': [
    { id: 'motor-boat-1', when: { has: ['boat'] }, text: 'You hear it before you see it. A small ordinary sound, getting bigger.' },
    { id: 'motor-heli-1', when: { has: ['helicopter'] }, text: 'You feel it before you hear it, a flutter low in the chest. Then the whole sky is doing it.' },
  ],
  'end.motor': [
    { id: 'shore', label: 'Wait at the shore', text: 'You sit on your rock with the pack between your feet. From here it looks just like the first morning, as long as you don\'t look at your hands.' },
    { id: 'fire', label: 'Wait by the fire', when: { has: ['everFire'] }, text: 'You build the fire up as if you were staying. It catches at once. It never caught at once.' },
    { id: 'trap', label: 'Walk the trapline once more', when: { has: ['snares', 'caughtHare'], not: ['brokenAnkle'] }, text: 'You walk it one more time and take the wire down as you go. There is a hare in the last one. You sit with it for a minute. You don\'t need it now, and it doesn\'t know that.' },
    { id: 'trapempty', label: 'Walk the trapline once more', when: { has: ['snares'], not: ['caughtHare', 'brokenAnkle'] }, text: 'You walk it one more time and take the wire down as you go. Empty, every one of them, right to the end. You have to respect it.' },
  ],
  // ---- "Why?"
  'end.why.open': [
    { id: 'why-open-1', text: 'Somebody puts a blanket round you. They ask it kindly, the way you\'d ask after a friend. "Why now?"' },
    { id: 'why-open-2', text: 'They give you something hot in a tin cup and let you hold it for a while before they ask. "Why now, Dan?"' },
  ],
  'end.why': [
    { id: 'why-cold', weight: 6, label: 'The cold', when: { has: ['cold'] }, text: 'They nod. They are wearing two hats.' },
    { id: 'why-winter', weight: 4, label: 'The cold', when: { has: ['snowed'], not: ['cold'] }, text: 'They look at the snow, and at you, and at the snow. "Yeah," they say.' },
    { id: 'why-food', weight: 6, label: 'I ran out of food', when: { has: ['noFood'] }, text: 'Somebody finds you a biscuit. You hold it for a while first. You want to remember this one.' },
    { id: 'why-hungry', weight: 5, label: 'I was hungry all the time', when: { has: ['hungry', 'food'] }, text: 'Somebody finds you a biscuit. It is gone before you have finished saying thank you.' },
    { id: 'why-body', weight: 7, label: 'It wasn\'t me that stopped', when: { has: ['pulled'] }, text: '"No," they say. "It wasn\'t." They write that down.' },
    { id: 'why-ankle', weight: 8, label: 'The ankle', when: { has: ['ankle'] }, text: 'They look at the ankle. "You walked on that?" You did. You are not going to say how far.' },
    { id: 'why-ill', weight: 7, label: 'I got ill', when: { has: ['ill'], not: ['ankle'] }, text: '"That happens to people with houses," they say, and tuck the blanket in.' },
    { id: 'why-bear', weight: 6, label: 'A bear', when: { has: ['bear'] }, text: 'They look at the treeline when you say it. Everybody looks at the treeline when you say it.' },
    { id: 'why-marten', weight: 7, label: 'A marten, mostly', when: { has: ['martenOften'] }, text: 'They laugh. Then they see your face and stop, and then you laugh, and that is worse.' },
    { id: 'why-quiet', weight: 5, label: 'The quiet', when: { has: ['longEnough'] }, text: 'Nobody says anything for a bit. Then somebody starts talking about football, and keeps it up the whole way, bless them.' },
    { id: 'why-parents', weight: 6, label: 'My parents couldn\'t have rung me', when: { has: ['homesick'] }, text: '"You can ring them from the shore," they say. "You can ring them now."' },
    { id: 'why-enough', weight: 3, label: 'I\'d had enough', when: { has: ['called'] }, text: '"That\'s allowed," they say. It had not crossed your mind that it was.' },
  ],
  'end.why.nothing': [
    { id: 'why-nothing', label: 'Nothing', text: 'You shake your head. They don\'t ask again. That is good training, or a good heart.' },
  ],
  // ---- The last look.
  'end.look.open': [
    { id: 'look-open-1', text: 'One more look before you go. You get to pick what at.' },
  ],
  'end.look': [
    { id: 'home', weight: 9, label: 'What you built', when: { has: ['solidRoof'] }, text: 'It is a crooked, heavy, ugly thing, and it did not fall down. You would know it anywhere.' },
    { id: 'tarp', weight: 6, label: 'The camp', when: { not: ['solidRoof'] }, text: 'From here it is some sticks and a flat place. You could walk past it. Other people will.' },
    { id: 'water', weight: 8, label: 'The water', when: { has: ['boat'] }, text: 'Flat, grey, not sorry. It was here before you and it did not notice.' },
    { id: 'ice', weight: 8, label: 'The ice', when: { has: ['helicopter'] }, text: 'White to the far shore. Somewhere under it is the lake you drank for {day} days.' },
    { id: 'tally', weight: 7, label: 'The tally post', when: { has: ['tally'] }, text: '{marksWord}, and room for more. You do not cut one for today.' },
    { id: 'betty', weight: 10, label: 'Betty', when: { has: ['betty'] }, text: 'She comes down to the woodpile after all, and looks at the strangers, and looks at you. You hold out your hand. There is nothing in it. She lands anyway.' },
    { id: 'snag', weight: 7, label: 'Roger\'s snag', when: { has: ['roger'] }, text: 'Roger is up there. He watches you all the way out, and you will never know what he made of it.' },
    { id: 'trees', weight: 5, label: 'The treeline', text: 'You look for whatever has been looking at you. It has the manners to stay where it is.' },
    { id: 'chair', weight: 6, label: 'The chair', when: { has: ['chair'] }, text: 'It is facing the lake. You left it like that on purpose, and you are not going to say why.' },
    { id: 'fire', weight: 6, label: 'The fire', when: { has: ['fire'] }, text: 'You leave it burning. There is no one to be careful for. A thread of smoke, straight up.' },
  ],
  // ---- Pulling away.
  'end.away': [
    { id: 'away-boat', when: { has: ['boat'] }, text: 'The bow comes up and the whole place fits in one look. It was never big. It was just all there was.' },
    { id: 'away-heli', when: { has: ['helicopter'] }, text: 'The ground lets go. Your camp is a smudge, then a dot, then you are guessing.' },
  ],
  'end.away.others': [
    { id: 'away-some', when: { has: ['others'], not: ['lastOther'] }, text: 'A thread of smoke, maybe two, a long way down the shore. Nobody under them looks up. Why would they.' },
    { id: 'away-one', when: { has: ['lastOther'] }, text: 'One thread of smoke, a long way down the shore. Whoever it is does not know yet.' },
  ],
  // ---- Collapsed.
  'end.collapse': [
    { id: 'collapse-1', text: 'The world has started to arrive in pieces. A boot. The sky. Some of the fire pit. You can\'t get them to join up.' },
  ],
  'end.dark': [
    { id: 'dark-1', text: 'Then nothing, for a while. Only a gap, where the next thing should be.' },
  ],
  'end.ceiling': [
    { id: 'ceiling-1', text: 'A ceiling, very white. Somebody is asking your name as if it were a hard one. You get it right.' },
  ],
  // ---- Killed.
  'end.after.crew': [
    { id: 'after-boat', when: { has: ['boat'] }, text: 'The boat comes in on the day it was always going to. Two of them walk up, talking, and then they stop talking.' },
    { id: 'after-heli', when: { has: ['helicopter'] }, text: 'The helicopter comes in on the day it was always going to. Two of them walk up through the snow. There is only one set of tracks, and it is old.' },
  ],
  'end.after.camp': [
    { id: 'after-fire', weight: 3, when: { has: ['everFire'] }, text: 'The fire is long cold. The pot is beside it, right way up.' },
    { id: 'after-tally', weight: 7, when: { has: ['tally'] }, text: 'There is a post with {marksWord} in it, and the knife still standing in the last one.' },
    { id: 'after-chair', weight: 6, when: { has: ['chair'] }, text: 'There is a chair, turned to the lake.' },
    { id: 'after-letters', weight: 6, when: { has: ['letterMara'] }, text: 'There are letters in the lid of the pack. They do not read them. They take them with great care.' },
    { id: 'after-wall', weight: 4, when: { has: ['solidRoof'] }, text: 'The walls are sound. The bed is made.' },
    { id: 'after-pack', weight: 2, text: 'Everything is where you left it, which is how they know.' },
  ],
  'end.after.close': [
    { id: 'after-betty', when: { has: ['betty'] }, text: 'There is a gray jay on the woodpile. It looks at each of their hands in turn, and waits.' },
    { id: 'after-lake', when: { not: ['betty'] }, text: 'One of the men takes his hat off. The other one turns the camera to face the lake.' },
  ],

  // ---- You won.
  'win.first': [
    { id: 'win-first-1', text: 'First light. You are asleep in the thing you built.', when: { has: ['solidRoof'] } },
    { id: 'win-first-2', text: 'First light. You are asleep, more or less.' },
  ],
  'win.motor': [
    { id: 'win-motor-boat', when: { has: ['boat'] }, text: 'A long way off, an outboard motor.' },
    { id: 'win-motor-heli', when: { has: ['helicopter'] }, text: 'A long way off, rotors.' },
  ],
  'win.check': [
    { id: 'win-check-1', text: 'The medic comes up the stones with his bag. Same boots, same walk. You sit up and look for your hat.' },
  ],
  'win.kerry': [
    { id: 'win-kerry-seen', text: 'Somebody steps off behind him. A red parka. Kerry, who has not been here since the first morning.' },
  ],
  'win.packed': [
    { id: 'win-packed-tap', when: { has: ['called'] }, text: 'You are packed. You were packed before it was light. You sit by the cold fire with the bag between your feet, like someone waiting for a bus.' },
    { id: 'win-packed-med', when: { has: ['pulled'] }, text: 'They have done up your bag for you. You sit by the cold fire with it between your feet, and a blanket on that isn\'t yours.' },
  ],
  'win.sorry': [
    { id: 'win-sorry-1', text: 'The one who comes up the stones is Kerry. "Sorry," you say. You have been working on it all night. "I\'m sorry. I got as far as I" and then the rest of it isn\'t there.' },
  ],
  'win.still': [
    { id: 'win-still-1', text: 'You look at her. You look at the lake. You are waiting for the second half of the sentence.' },
  ],
  'win.stillPacked': [
    { id: 'win-still-packed', text: 'You quit. You were there, you heard yourself do it. You look down at the bag, all packed, and back up at her, and she nods, and goes on nodding.' },
  ],
  'win.mara': [
    { id: 'win-mara-boat', when: { has: ['boat'] }, text: 'There is a third person in the boat, in a float coat far too big for her. She is over the side before it stops.' },
    { id: 'win-mara-heli', when: { has: ['helicopter'] }, text: 'There is a third person, bent double under the rotors, in a float coat far too big for her. She is running.' },
  ],
  'win.hold': [
    { id: 'win-hold-1', text: 'She holds on. She smells of soap and somebody\'s car. The camera is still running. You let it.' },
  ],
  'win.show.open': [
    { id: 'win-show-open', text: '"Go on, then," says Mara. "Show me."' },
  ],
  'win.show': [
    { id: 'timber', weight: 9, label: 'The house', when: { has: ['timber'] }, text: 'She ducks in, lies down on the boughs and looks up at the roof. "You built a house," she says. It isn\'t a question, so you don\'t answer it.' },
    { id: 'hut', weight: 8, label: 'The hut', when: { has: ['hut'] }, text: 'She puts her head in, then all of her. "It\'s warm," she says, and she sounds almost cross about it.' },
    { id: 'dugout', weight: 9, label: 'The hole', when: { has: ['dugout'] }, text: '"You live in a hole," says Mara. You do. You show her where the shelf is. You are very proud of the shelf.' },
    { id: 'camp', weight: 6, label: 'Where you slept', when: { not: ['solidRoof'] }, text: '"This?" says Mara. She lifts one corner, looks at the ground you slept on, and puts it down again very gently.' },
    { id: 'rack', weight: 6, label: 'The smoking rack', when: { has: ['rack', 'everSmoked'] }, text: 'You explain the rack. You hear yourself explain the rack. She lets you get right to the end of it.' },
    { id: 'tally', weight: 7, label: 'The tally post', when: { has: ['tallyLong'] }, text: 'She counts them. All {marksWord}. It takes a while and nobody hurries her.' },
    { id: 'betty', weight: 10, label: 'Betty', when: { has: ['betty'] }, text: 'You hold out your hand and wait, feeling stupid. Then Betty comes down and stands on it. Mara puts both hands over her mouth.' },
    { id: 'roger', weight: 7, label: 'Roger', when: { has: ['roger'] }, text: '"That\'s Roger," you say. Mara looks at the raven. The raven looks at Mara. "He\'s exactly like you said," she says. You never said anything.' },
    { id: 'chair', weight: 8, label: 'The chair', when: { has: ['chair'] }, text: '"You made a chair." She sits in it. It holds. You have never been so proud of anything in your life.' },
    { id: 'marten', weight: 7, label: 'The claw marks', when: { has: ['cache', 'marten'] }, text: 'You show her the claw marks round the lid. "And you never caught it?" No. "Good," says Mara.' },
    { id: 'rock', weight: 5, label: 'The rock you fished from', text: 'She stands on it and looks at the water. When she comes back she takes hold of your sleeve, and keeps it.' },
  ],
  'win.leave': [
    { id: 'win-leave-boat', when: { has: ['boat'] }, text: 'The boat swings out and the lake opens up behind you. Ten little camps along one shore, and nine of them dark for days.' },
    { id: 'win-leave-heli', when: { has: ['helicopter'] }, text: 'The ground lets go, and there is the whole lake, white from end to end. Ten little camps along one shore, and nine of them dark for days.' },
  ],

  // ---- The end card.
  'end.who': [
    { id: 'who-careful-won', when: { has: ['isCareful', 'won'] }, text: 'He was a careful man, and it worked.' },
    { id: 'who-careful', when: { has: ['isCareful'], not: ['won'] }, text: 'He was a careful man, and it nearly worked.' },
    { id: 'who-bold-won', when: { has: ['isBold', 'won'] }, text: 'He went towards the noise every time, and got away with it.' },
    { id: 'who-bold', when: { has: ['isBold'], not: ['won'] }, text: 'He went towards the noise every time.' },
    { id: 'who-proud-won', when: { has: ['isProud', 'won'] }, text: 'He was too proud to stop, and nobody told him he should have.' },
    { id: 'who-proud', when: { has: ['isProud'], not: ['won'] }, text: 'He was a proud man, and it got him this far.' },
    { id: 'who-humble-won', when: { has: ['isHumble', 'won'] }, text: 'He never thought it would be him.' },
    { id: 'who-humble', when: { has: ['isHumble'], not: ['won'] }, text: 'He knew what he was worth out here, and he was nearly right.' },
    { id: 'who-hard-won', when: { has: ['isHard', 'won'] }, text: 'He was hard when it was hard, and it let go first.' },
    { id: 'who-hard', when: { has: ['isHard'], not: ['won'] }, text: 'He was hard on himself, and the winter agreed.' },
    { id: 'who-tender-won', when: { has: ['isTender', 'won'] }, text: 'He was kind to everything out here, and some of it noticed.' },
    { id: 'who-tender', when: { has: ['isTender'], not: ['won'] }, text: 'He was kind to everything out here, and it cost him what that costs.' },
    { id: 'who-practical-won', when: { has: ['isPractical', 'won'] }, text: 'He did the next thing, {day} days in a row.' },
    { id: 'who-practical', when: { has: ['isPractical'], not: ['won'] }, text: 'He did the next thing, until there wasn\'t one.' },
    { id: 'who-spirit-won', when: { has: ['isSpiritual', 'won'] }, text: 'He talked to the lake all the way through, and he won anyway.' },
    { id: 'who-spirit', when: { has: ['isSpiritual'], not: ['won'] }, text: 'He talked to the lake. It never said go home. It never said stay.' },
    { id: 'who-plain-won', when: { has: ['won', 'noLeaning'] }, text: 'He was an ordinary man, and he stayed the longest.' },
    { id: 'who-plain', when: { has: ['noLeaning'], not: ['won'] }, text: 'He was an ordinary man, and he lasted {day} days.' },
  ],
  'later.open': [
    { id: 'later-open-won', when: { has: ['won'], not: ['called', 'pulled'] }, text: 'Six months later you still wake at first light and reach for a boot that isn\'t there.' },
    { id: 'later-open-quitwon', when: { has: ['won', 'calledIt'] }, text: 'Six months later you are the only winner in the history of the show who rang up to quit. People like you for it. You are getting used to that.' },
    { id: 'later-open-tap', when: { has: ['called'], not: ['won', 'broke'] }, text: 'Six months later you still know exactly how much that phone weighs.' },
    { id: 'later-open-broke', when: { has: ['called', 'broke'], not: ['won'] }, text: 'Six months later you still can\'t remember picking up the phone. You have watched the tape. You look very calm.' },
    { id: 'later-open-med', when: { has: ['pulled'], not: ['won'] }, text: 'Six months later the medic\'s form is in the kitchen drawer with the batteries. Day {day}, it says. Unfit to continue. You were, too.' },
    { id: 'later-open-dead', when: { has: ['collapsed'] }, text: 'Six months later the file says "evacuated". It does not say how close that ran, and nor do you.' },
    { id: 'later-open-killed', when: { has: ['killed'] }, text: 'Six months later there is a new sign at the landing, about bears.' },
  ],
  'later.food': [
    { id: 'later-kill', when: { has: ['bigKill'], not: ['killed'] }, text: 'You think about the {animal} from day {killDay} more than you say. You ate every bit of it. You would like it to know that.' },
    { id: 'later-nokill-fish', when: { has: ['noKill', 'caughtFish'], not: ['killed'] }, text: 'You never brought down anything bigger than your own boot. Fish kept you going. You have not ordered it since.' },
    { id: 'later-hare', when: { has: ['noKill', 'caughtHare', 'noFish'], not: ['killed'] }, text: 'It was hares, in the end, one thin hare at a time. There is a joke about it at work.' },
    { id: 'later-nothing', when: { has: ['noKill', 'noFish'], not: ['caughtHare', 'killed'] }, text: 'You read somewhere that the lake is full of fish. You have kept the page.' },
    { id: 'later-lost', when: { has: ['lostOne'], not: ['killed'] }, text: 'One got away with your arrow in it. That is the one you see when you can\'t sleep.' },
  ],
  'later.beasts': [
    { id: 'later-betty', when: { has: ['betty'] }, text: 'A gray jay landed on your hand once, and stood there. You have tried to tell people what that was like. You usually just hold out the hand.' },
    { id: 'later-marten', when: { has: ['marten'], not: ['betty', 'killed'] }, text: 'Somebody sent you a calendar with a pine marten on it. It looks delighted with itself in every month.' },
    { id: 'later-roger', when: { has: ['roger'], not: ['betty', 'killed'] }, text: 'You say good morning to crows now. In the street. Out loud.' },
    { id: 'later-bear', when: { has: ['bear'], not: ['betty', 'killed'] }, text: 'There was a bear. You tell that one well by now. You leave out how long your hands shook.' },
    { id: 'later-quietcamp', when: { not: ['raided', 'betty', 'roger', 'bear', 'killed'] }, text: 'Nothing ever came for your food. You used to lie there listening for it. You have never told anyone you were a bit let down.' },
  ],
  'later.body': [
    { id: 'later-weight', when: { has: ['thin'], not: ['killed'] }, text: 'You left {lost} kilos on that lake. You went back for most of them the first week.' },
    { id: 'later-ice', when: { has: ['fellIce'], not: ['killed'] }, text: 'You don\'t put ice in things any more.' },
    { id: 'later-ankle', when: { has: ['ankle'], not: ['killed'] }, text: 'The ankle tells you when it\'s going to rain. It is right more often than the radio.' },
    { id: 'later-chair', when: { has: ['chair'], not: ['killed'] }, text: 'You looked at chairs in a shop last week. You turned one over to see how it was done.' },
    { id: 'later-storm', when: { has: ['bigStorm'], not: ['killed'] }, text: 'When the wind gets up at night you go and stand at the window. You are not worried. You just like to see it stay out there.' },
  ],
  'later.look': [
    { id: 'later-home', text: 'The last thing you looked at was the place you built. Somebody flew over in spring and sent a picture. It is still up.' },
    { id: 'later-tarp', text: 'The last thing you looked at was the camp. By now there will be grass on it.' },
    { id: 'later-water', text: 'The last thing you looked at was the water. You have a photo of it on the wall. People ask what it\'s a photo of.' },
    { id: 'later-ice', text: 'The last thing you looked at was the ice. It will have gone out in May, with a noise, and nobody there.' },
    { id: 'later-tally', text: 'The last thing you looked at was the tally post. {marksWord}. You could draw it.' },
    { id: 'later-betty', text: 'The last thing you looked at was Betty. You hope somebody has something in their pockets.' },
    { id: 'later-snag', text: 'The last thing you looked at was Roger, on his snag, having the last word.' },
    { id: 'later-trees', text: 'The last thing you looked at was the treeline. Nothing came out of it. It never did have to.' },
    { id: 'later-chair', text: 'The last thing you looked at was the chair, facing the lake. It gets a good view.' },
    { id: 'later-fire', text: 'The last thing you looked at was your own smoke. You left it lit, and you are glad.' },
  ],
  'later.close': [
    { id: 'later-close-killed', when: { has: ['killed'] }, text: 'Mara keeps the axe tag on her keys. KEEP IT SHARP. DON\'T BE A HERO.' },
    { id: 'later-close-1', when: { not: ['killed'] }, text: 'Mara stood in the door the day you got back and did not say a word about how you looked. Then she did. Then there was a plate.' },
    { id: 'later-close-2', when: { not: ['killed'] }, text: 'They are casting for next year. The form is on the table. Nobody in the house has mentioned it.' },
  ],
  'later.close.won': [
    { id: 'later-close-won', text: 'The money came in March. You paid some things off. Then you bought your dad a new knee, and he complained about it for a week.' },
  ],
};
