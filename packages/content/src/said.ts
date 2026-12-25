// The rules' older labels, reasons and tooltips, as the player reads them. The rules keep v12's wording for the parity
// tests; everything on the screen goes through here. Short, plain, no dashes, no decimals.

export const KIT_TEXT: Readonly<Record<string, { name: string; does: string }>> = {
  axe: { name: 'Axe', does: 'Fells trees and splits logs. Your father says to keep it sharp.' },
  saw: { name: 'Saw', does: 'Cuts logs to length. With the axe, all wood goes a fifth quicker.' },
  pot: { name: 'Cooking pot', does: 'Boils water and cooks meals.' },
  bag: { name: 'Sleeping bag', does: 'Makes the first nights bearable, before there are walls.' },
  ferro: { name: 'Ferro rod', does: 'A fire in minutes, in most weathers.' },
  bow: { name: 'Bow and nine arrows', does: 'The only way to anything bigger than a hare.' },
  line: { name: 'Fishing line', does: 'Twelve lines to set and leave.' },
  wire: { name: 'Snare wire', does: 'Forty snares. Hares, now and then a grouse.' },
  mace: { name: 'Bear mace', does: 'One more answer when something big comes close.' },
  multitool: { name: 'Multi-tool', does: 'For lines, traps and mending. Without it those take longer.' },
  net: { name: 'Gill net', does: 'Goes in the water on the first day. No ten hours of weaving.' },
  knife: { name: 'Hunting knife', does: 'Carving, cooking and smoking go a quarter quicker.' },
  shovel: { name: 'Shovel', does: 'Digs a shelter into the bank. Works as a poor sort of axe.' },
  rations: { name: 'Rations', does: 'Eight small meals. Dry, salty, yours.' },
  salt: { name: 'Salt', does: 'Smoked meat keeps three times as long, and your teeth last better.' },
  tarp: { name: 'Second tarp', does: 'Less wind and rain gets in. A storm hits the tarp first.' },
  soap: { name: 'Bar of soap', does: 'A wash lifts the day. Bites and cuts turn bad less often.' },
};
export const KIT_EARN: Readonly<Record<string, string>> = {
  rations: 'Reach day 6.', tarp: 'Finish the framed hut.', net: 'Land six fish in one run.', knife: 'Bring down something big with the bow.', salt: 'Smoke meat twice in one run.', shovel: 'Finish the timber shelter.', soap: 'Reach day 15.',
};

/** The conditions v12 names itself. */
export const STATE_TEXT: Readonly<Record<string, { name: string; words: string }>> = {
  nightFright: { name: 'Afraid of the dark', words: 'Something came close, and you haven\'t put it down yet. A few quiet nights in a row will do it.' },
  soakedThrough: { name: 'Soaked through', words: 'Everything you do takes half as long again and costs double. A few hours by a lit fire dries you.' },
  shiveringTip: { name: 'Shivering', words: 'Everything you do takes half as long again and costs double. A lit fire at camp stops it.' },
  energyDebtTip: { name: 'Borrowed strength', words: 'You went on after you were empty. It comes off tomorrow.' },
  rotStreakTip: { name: 'Meat keeps turning', words: 'Raw meat lasts a day in this weather, or two in the frost. Smoked, it lasts a good deal longer.' },
  moldyStock: { name: 'Mould on the smoked food', words: 'The oldest of it won\'t last another two days. Eat that first.' },
  salvageClock: { name: 'Two days', words: 'You gave yourself two days to put it right.' },
  salvageClockTip: { name: 'Two days', words: 'You gave yourself two days to put it right.' },
  wolverineFreeNights: { name: 'No wolverine', words: 'It won\'t be back for a few days.' },
  betty: { name: 'Betty', words: 'A gray jay who lands on your hand. Everything weighs a little less.' },
  thoughtsOfHome: { name: 'Thoughts of home', words: 'The form you signed, and two people getting older while you\'re not there. It wears on you at night. Talking to the camera helps, and so does sitting still.' },
};
/** A promise he made himself keeps its own words. */
export const vowName = 'What you said';

const TIDY: ReadonlyArray<readonly [RegExp, string]> = [
  [/too exhausted - you don't have the energy for that right now/g, 'you haven\'t got the strength for it'],
  [/too late - you'd be finishing that in the dark past any sense/g, 'too late in the day to start'],
  [/worked on today - it needs a night to settle/g, 'needs a night to settle'],
  [/running on empty - borrows energy/g, 'borrowed from tomorrow'], [/ - running on fumes/g, ', and you need it'],
  [/hands full of (\w+) - drop off at camp first/g, 'your hands are full of $1'], [/pack full - drop off at camp/g, 'your pack is full'],
  [/free - unload your pack/g, 'free'], [/picked clean - try the woods/g, 'picked clean'], [/need raw water - fetch some at the shore/g, 'no water to boil'],
  [/handle's broken - haft a new one/g, 'the handle is broken'], [/built - [^·<]*/g, 'built'], [/carved - [^·<]*/g, 'carved'], [/played today - the quiet holds/g, 'played today'], [/already loaded - walking it in/g, 'on your back'],
  [/smoking - ready in/g, 'smoking, ready in'], [/need to survive a raid first/g, 'nothing has come for the food yet'], [/a chance the stillness pays off/g, 'you might see something'], [/ · just quiet now/g, ''],
  [/absolutely critter-proof when done/g, 'nothing gets into it'], [/runs independently of the regular rack/g, 'beside the other one'], [/ × (\d+) sessions \((\d+)h total, labor only\) - the first big specialization commitment/g, ' each time, $1 times. $2 hours of knots in all.'], [/, hand-gathered/g, ''],
  [/post-snow \+(\d+)% energy/g, 'snow: $1% more energy'], [/night \+(\d+)% time, \+stress/g, 'dark: $1% longer'], [/Shivering: 1\.5x time, 2x energy/g, 'shivering: slower, and twice the energy'],
  [/Check each - /g, 'Each one: '], [/Check each snare - /g, 'Each one: '], [/Cut a hole and jig actively for 2 hours - better odds than a line, no return trip needed\./g, 'You sit over the hole yourself. Better odds than a line, and you needn\'t come back for it.'],
  [/^Fell & buck logs$/g, 'Fell a tree'], [/^Fell &amp; buck logs$/g, 'Fell a tree'], [/^Haft a new axe handle$/g, 'Carve a new axe handle'], [/^Smoke meat - rack$/g, 'Smoke meat'], [/^Smoke meat - huge rack$/g, 'Smoke meat, big rack'], [/^Maintain ferro rod$/g, 'Clean the ferro rod'],
  [/^Fish the hole actively$/g, 'Fish through the ice'], [/^Friction fire attempt$/g, 'Bow-drill a fire'], [/^Craft a willow poultice$/g, 'Make a willow poultice'], [/^Deploy gill net$/g, 'Set the gill net'],
  [/You didn't draft any - [^<]*/g, 'You didn\'t bring any.'], [/ is used up\. Setting \w+ is finished for this run\./g, ' is used up.'],
  [/Power through\. Not like this\./g, 'Not like this'], [/Admit it\. This might be it\./g, 'This might be it'], [/Let it happen\. You need this\./g, 'Let it have the morning'], [/Coax yourself through it/g, 'Talk yourself up'], [/Push through anyway/g, 'Get up anyway'],
  [/The reasoning/g, 'The sum'], [/How the hell/g, 'One leg'], [/Stay still and hope/g, 'Lie still'],
  [/(\d+)\/(\d+) sessions done · continuing at (.+?)\. /g, '$1 of $2 done, at $3. '], [/(\d+) sessions/g, '$1 times'], [/ to relocate/g, ''],
  [/, set 0h ago/g, ', you only just set it'], [/, set 1h ago/g, ', an hour in'], [/, set (\d+)h ago/g, ', $1 hours in'],
  [/ - 1h soaked/g, ', an hour in'], [/: ?[✗✓]? ?- /g, ': '], [/[✓✗] ?/g, ''], [/(^|\S)· (\d)\/(\d)/g, '$1 · $2 of $3'], [/Reset here/g, 'Set it here'], [/(\d+) line left/g, '$1 lines left'], [/(\d+) wire left/g, '$1 wires left'],
  [/(\d)h(\d+)m\b/g, '$1 h $2 min'], [/(\d)h\b/g, '$1 h'], [/(\d)min\b/g, '$1 min'],
  [/(\d) - (\d)/g, '$1-$2'], [/ - /g, ', '],
];
/** v12's wording made plain. Lines of our own go through untouched: none of this is in them. */
export const tidy = (s: string): string => TIDY.reduce((t, [was, is]) => t.replace(was, is), s);
