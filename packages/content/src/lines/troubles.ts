// Every named trouble has a way in, a way of going on, a way of going on too long, and a way out (brief 10.2).
import type { Book } from '@tapout/core';
import { lines } from './make.ts';

export const TROUBLES: Book = {
  // Too much meat gone bad.
  'rot.on': lines('ro', [
    'You smell it before you see it. That was three days of walking.',
    'The flies found the meat before you got to it. They\'ve invited people.',
    'You cut the green bit off, and then there\'s only the green bit.',
    'You\'ve thrown away more this week than you\'ve eaten. The ravens speak well of you.',
  ]),
  'rot.long': lines('rl', [
    'It\'s in your clothes now, sweet and wrong. You wash your hands and smell them, and wash them.',
    'You open the meat with your head turned away, like a bill.',
  ]),
  'rot.end': lines('re', [
    'Nothing has turned in days. You breathe in through your nose, on purpose.',
    'The meat smells of meat. You\'d forgotten it could.',
  ]),
  // A bear has been.
  'bear.on': lines('bo', [
    'A twig goes, out in the trees. You wait for the second one with your whole back.',
    'You\'ve started sleeping with your boots on. For the walk, you\'d say, if anyone asked.',
    'You look over your shoulder at the same stump. It\'s still a stump.',
    'Everything black out there is the bear until it turns out to be a hole.',
  ]),
  'bear.long': lines('bl', [
    'Days of this now. You\'re tired of listening, and you can\'t find where it switches off.',
    'You check the trees before you sit, before you eat, before you check the trees.',
  ]),
  'bear.end': lines('be', [
    'You walked to the water this morning, and only at the water did you notice you hadn\'t looked round.',
    'A branch cracked in the night, and you turned over. Just that.',
  ]),
  // Something comes for the food, night after night.
  'siege.on': lines('so', [
    'Something came for the food again. You lay there and listened to it read the label.',
    'Claw marks on the lid, fresh ones, next to the ones from before.',
    'You sleep in halves now, one for you and one for the meat.',
    'It knows when you sleep. You\'ve stopped being sure that you do.',
  ]),
  'siege.long': lines('sl', [
    'Night after night. You feel less like the owner and more like the caterer.',
    'You\'ve begun to set aside, in your head, the part that\'s going anyway.',
  ]),
  'siege.end': lines('se', [
    'Nothing at the food. You check twice, almost disappointed.',
    'A whole night, and nobody tried the lid. It must have found somebody with better hours.',
    ['There\'s nothing left worth stealing, and it knows. That\'s one way to win.', { has: ['noFood'] }],
  ]),
  // The bed is wet.
  'bed.on': lines('eo', [
    'The bag is wet at the feet. You push your legs into it like into a pond.',
    'You wrung out your blanket before bed. That can\'t be right.',
    'Everything you own is damp, and it all ends up touching your neck.',
    'You turn the bag over. The other side is also that side.',
  ]),
  'bed.long': lines('el', [
    'You can\'t remember what dry felt like. You think it made a noise.',
    'Your sleeping bag has started to smell like a dog that isn\'t yours.',
  ]),
  // The dark.
  'dark.on': lines('ko', [
    'You went out for wood last night and came back with no wood.',
    'Past the firelight there\'s a second night, and you don\'t like the look of it.',
    'You talked louder than you needed to, all the way to the woodpile.',
    'You slept with your back against something. It took a while to find something.',
  ]),
  'dark.long': lines('kl', [
    'You\'ve begun doing your evenings in the afternoon.',
    'You know how many steps it is to the trees. You\'ve been counting them from here.',
  ]),
  'dark.end': lines('ke', [
    'You walked out past the light last night to have a pee, and thought about soup.',
    'It was only dark last night. You\'d forgotten it could be only dark.',
  ]),
  // Cold that won't leave.
  'snap.on': lines('no', [
    'You sat so close to the fire that your knees smell. Your back never heard about it.',
    'The cold got into the bag with you and took the good side.',
    'You did star jumps at four in the morning. The stars were better at it.',
    'Your teeth kept time all night. You couldn\'t place the song.',
  ]),
  'snap.long': lines('nl', [
    'It\'s been days since your bones were warm. They\'ve started doing things without you.',
    'You hold the pot after it\'s empty. You hold it until it\'s cold, and then a bit.',
  ]),
  'snap.end': lines('ne', [
    'You woke up because you were too hot. You lay there and had that for a while.',
    'Two warm nights. Your shoulders have come down from round your ears.',
  ]),
  // A cold.
  'cold.start': lines('gs', [
    'You wake up with your nose running and your bones a size too big. That was the rain.',
    'Your throat has a small stone in it this morning. You know that stone.',
    'You sneeze, and something out in the trees leaves in a hurry. So. A cold.',
  ]),
  'cold.on': lines('go', [
    'You blow your nose on a birch leaf. It isn\'t made for it, and neither are you.',
    'Your head is a bucket, and somebody is carrying it badly.',
    'You cough, and it echoes, and you both sound terrible.',
    'You\'ve got the kind of cold people ring in with.',
  ]),
  'cold.long': lines('gl', [
    'Still the cold. It\'s been here so long that it has a side of the bed.',
    'Your nose is raw, and it has dripped into every meal since you can\'t remember.',
  ]),
  'cold.end': lines('ge', [
    'You breathe in through your nose, and it works, both sides. You do it again.',
    'You smell the pine this morning. You smell yourself as well. It was better before.',
  ]),
  // Teeth.
  'teeth.on': lines('to', [
    'You chew on the left now. The right has put in a complaint.',
    'Cold water finds the tooth, every time, like a dog finds the one who\'s scared.',
    'Smoked meat again. You take it in small bites and speak to each one.',
    'Every bite of the hard stuff is a small negotiation.',
  ]),
  'teeth.long': lines('tl', [
    'You soak the meat, you suck the meat, you look at the meat.',
    'Your jaw aches before you\'ve started. It has read the menu.',
  ]),
  'teeth.end': lines('te', [
    'Something soft two days running. Your jaw has stopped making its own plans.',
    'You bit down without thinking, and nothing happened. You bit down again, for fun.',
  ]),
  'tooth.on': lines('uo', [
    'The tooth has its own pulse. It isn\'t the same as yours.',
    'Your tongue goes to the tooth. You call it back. It goes.',
    'All night the tooth told you about itself.',
    'You hold a cold stone against your cheek. It helps until the stone\'s warm.',
  ]),
  'tooth.long': lines('ul', [
    'You\'ve started to think of it as the tooth\'s head, and you\'re just staying in it.',
    'You\'d trade a toe for the tooth. You go through them and pick one.',
  ]),
  'tooth.end': lines('ue', [
    'The tooth has gone quiet. You keep your tongue off it anyway.',
    'You ate on that side by mistake, and only noticed at the end.',
  ]),
  // Sprains.
  'ankle.end': lines('ae', [
    'You were halfway to the trees before you remembered to limp.',
    'The ankle took your whole weight this morning and said nothing.',
  ]),
  'wrist.end': lines('we', [
    'You picked up the full pot with the bad hand. It came up.',
    'The wrist turns both ways again. You turn it both ways, for a while.',
  ]),
  // Thin walls.
  'walls.on': lines('wo', [
    'You can see daylight through the wall. In the night, that works both ways.',
    'You push the wall with one finger. It pushes back a bit less than you\'d like.',
    'You lay there building it better in your head. In your head there was a door.',
    'Between you and all of that out there is a thing you could fold.',
  ]),
  'walls.end': lines('wa', [
    'You leaned on the wall without testing it first.',
    'The wind came at the camp from the side, and you only heard about it.',
  ]),
  // Bad water, a bad cut, bad meat, a bite, a break.
  'ill.start': lines('is', [
    'You\'re ill, and you know what with. It isn\'t going to go away because you\'re busy.',
    'Something in you has gone wrong, and it\'s started making plans. Willow bark, and soon.',
    'You tell yourself it\'s nothing. Then you have to sit down to tell yourself again.',
  ]),
  'ill.on': lines('io', [
    'You sweat in the frost, and freeze by the fire.',
    'The way to the shore and back took two rests. It used to take none.',
    'You hold on to a tree for a bit. It\'s a good tree.',
    'You feel like a coat somebody left out.',
  ]),
  'ill.worse': lines('iw', [
    'It\'s worse this morning. You don\'t need a mirror for it.',
    'You got up, and then the ground got up.',
    'Your hands look like somebody else\'s. You watch them try.',
    'You did everything right with it, and it has got worse anyway. It hasn\'t read the same book.',
  ]),
  'ill.end': lines('ie', [
    'You wake up soaked and empty and clear. It broke in the night.',
    'You\'re hungry. It takes you a moment to see what that means.',
  ]),
  // The thing you said, and what came of it.
  'swore.end': lines('ve', [
    'The thing you swore over has turned round. You stand very still so it doesn\'t hear you.',
    'You said if, and it didn\'t. You let the day go by without mentioning it.',
  ]),
  'swore.kept': lines('vk', [
    'You held to what you said. Nobody saw. It still happened.',
    'You\'d said a thing out loud, and it stayed true. You walk a bit straighter on it.',
  ]),
  'swore.broke': lines('vb', [
    'You said what you\'d do if it happened. It\'s happened, and you\'re still lacing your boots.',
    'That was the line. You\'re standing on the other side of it, looking back at your own feet.',
  ]),
  'crack': lines('ck', [
    'Something in you has a hairline in it. You can feel the draught.',
    'You dropped the lid, and it was nearly the end of everything. A lid.',
    'Somebody has been saying "I can\'t" for a while now. You look round for them.',
  ]),
  'refuse': lines('rf', [
    'No. Not like this, and not today. You don\'t know who said it, but it was your mouth.',
    'You stood up to go and get the phone, and put a log on instead.',
  ]),
  'notToday': lines('nt', [
    'Not today. You say it to the tarp. The tarp has no objection.',
    'You turn over. Whatever it is can be late.',
    'You\'re not doing this today. By and by you\'re doing some of it.',
  ]),
  'phone': lines('ph', [
    'You\'ve been looking at the phone. You couldn\'t say since when.',
    'You took the phone out to check the battery. Then you checked it again.',
    'You wrap the phone in a sock. It\'s a thick sock. It\'s still a phone.',
    'You know how many bars it has. You didn\'t mean to know that.',
  ]),
  'evenings': lines('ev', [
    'Into the bag before dark again. The day is getting shorter from your end as well.',
    'You\'re going to bed to get away from the evening. It comes with you.',
  ]),
  // The body, one night at a time.
  'night.starving': lines('ns', [
    'You lay awake and listened to yourself being empty.',
    'Your stomach has stopped asking. It just sits there with its coat on.',
    'You got up in the night to look at the pot. It\'s a good pot.',
    'You chewed your collar in your sleep. It\'s wet, and slightly salty, and you go on for a bit.',
    'Your body has started on the furniture. You can feel your hips in the bag.',
  ]),
  'night.hungry': lines('nh', [
    'You went to bed hungry, and it got in with you.',
    'Supper was water, warm. You drank it with a spoon to make it last.',
    'You fell asleep on the sound of your own stomach, and woke up to it. Same conversation.',
    'You counted meals instead of sheep. It didn\'t take long.',
    'Something about last night was missing, and it was the food.',
    'You turned over all night, trying to lie on a full side.',
  ]),
  'night.dry': lines('nd', [
    'Your tongue is a piece of bark. The lake is right there.',
    'You licked the wet off the tarp in the night. It tasted of tarp.',
    'Your head is pounding, and it says one word.',
  ]),
  'night.freezing': lines('nf', [
    'You shook all night. By morning you\'d got quite good at it.',
    'You didn\'t sleep. You just stayed there, holding on to your own feet.',
    'You kept your eyes open, in case closing them was the thing.',
  ]),
  'night.cold': lines('nc', [
    'The cold came up out of the ground and had a feel of your back.',
    'You woke up every hour to put the same hand in the other armpit.',
    'You slept in the shape of a question mark, and it\'s taking a while to straighten out.',
    'A thin sort of night. You could feel the morning through it.',
  ]),
  'night.nofire': lines('nn', [
    'No fire last night. The cold walked in and sat down.',
    'With the fire out, there was nothing between you and the night but nylon.',
    'You lay there thinking about the matches. They were three metres away. Three metres.',
    'The ring of stones was the coldest thing in camp.',
    'Nothing in the fire ring but the idea.',
  ]),
  'night.stoke': lines('nk', [
    'At three you woke to the cold, fed the fire one log, and were asleep before it caught.',
    'You got up in the dark for the fire. It was the longest four steps of the week.',
    'You put a log on in your sleep. There\'s bark in the bed.',
    'The fire called you around three. You went.',
  ]),
  'night.wet': lines('nw', [
    'You went to bed in wet clothes and spent the night warming them up for nobody.',
    'You slept in soaked trousers. They\'ve dried in the shape of a man lying down.',
    'You steamed a little. It didn\'t help, but it was something to look at.',
  ]),
  'night.sick': lines('ni', [
    'Fever, and cramps, and four trips to the same bush.',
    'The stream has been getting its own back all night.',
    'You were hot, then cold, then outside.',
  ]),
  'night.roof': lines('nr', [
    'The roof is torn, and it dripped on you all night, on the one spot, like somebody asking.',
    'You put the pot under the tear. It played one note till dawn.',
    'Water came through the rip and found your ear.',
    'There\'s a hole in the roof with the sky in it.',
  ]),
  'night.away': lines('nq', [
    'The dark caught you out there. You came home by feel, one tree at a time.',
    'You walked back in the black with your arms out, and met everything.',
    'It got dark before you got back. The path had moved over.',
    'You found camp by walking into it.',
  ]),
  'night.overhang': lines('nv', [
    'You slept under a rock. It has stood there for ten thousand years and it still dripped.',
    'No way home in that dark. You tucked in under an overhang and let it be a roof.',
  ]),
  'night.stiff': lines('nx', [
    'The ground has been lying on you.',
    'You get up in stages, like something being assembled.',
    'There was one stone. You\'d moved it. There was one stone.',
    'You wake up as stiff as a plank, and with some of the same opinions.',
  ]),
  'night.lonely': lines('ny', [
    'You say goodnight to the camera. It\'s off.',
    'You asked the fire what it thought. You left it a decent pause.',
    'You moved up by the fire to make room. Then you moved back.',
    'You laughed at something and looked round for who else had.',
    'You heard voices in the wind, and for a second you were only annoyed that they were loud.',
    'You sat across from the empty side of the fire. It\'s a big side.',
  ]),
  'night.mara': lines('nm', [
    'You\'re keeping things to tell Mara. The loon. The noise the ice makes. You\'re running out of fingers.',
    'You wonder what Mara is doing. Telling somebody you\'re fine, probably. You\'d like to be the one who proves her right.',
    'You had half a talk with Mara last night, your half. She let you win one.',
    'You slept in the jumper that used to smell of home.',
  ]),
};
