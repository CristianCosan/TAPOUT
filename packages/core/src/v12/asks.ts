// What Sir asked for in July 2026 and never got, found on 2026-12-24 by checking every one of his notes
// against the code. Not in v12: each part sits behind its own rule flag and does nothing with the flag off.
import { rand } from './runtime.ts';
import { fireCap } from './camp.ts';
import { CARDS, landOutcome } from './cards.ts';
import { clamp, nowAbs, pick, pickNoRepeat } from './helpers.ts';
import { pushModifier, removeModifier } from './modifiers.ts';
import { takeSmoked } from './person.ts';
import { RULES } from './rules.ts';
import { hasKit } from './setup.ts';
import { S } from './state.ts';
import { hasVoice, page } from './voice.ts';
import { applyTagDeltas } from './tags.ts';
import { tagAxisValue } from './interior.ts';
import { tickHours } from './threads.ts';
import { GAME, TUNING } from './tuning.ts';
import { showScene } from './scene.ts';
import { showModal } from './ui.ts';
import { triggerBearDread } from './worry.ts';

// ============================== rivalDays ==============================
/** "re-roll so that other contestants start dropping from day 4 onwards, with the last 3 between day 20-30" (11 July). Nine rolls, as in v12. */
export function rollTapDays(){
  const days = [];
  for (let i=0;i<9;i++) days.push(i < 6 ? 4 + Math.floor(rand()*16) : 20 + Math.floor(rand()*11));
  return days.sort((a,b)=>a-b);
}

// ============================== bearTree ==============================
// "25% chance he sees nothing anywhere, gets option to 1) go back in and night ends 2) look around (25% chance death,
// 75% spray and scares bear) 3) shout HEY BEAR, to which the bear runs off" (11 July).
export function showBearDark(){
  S.stress = clamp(S.stress + 10);
  if (RULES.outcomeCards){
    showScene({ kind: 'card', id: 'bearDark', art: 'heyBear', title: 'Nothing there', lines: [{ text: page('mace.nothing', 'You stand outside with the mace up and the dark does nothing at all. No breath, no branch. It was here a second ago. It is still here.') }], choices: [
      { label: 'Go back in', onclick: "hideModal(); resolveBearDark('in')" }, { label: 'Look around for it', onclick: "hideModal(); resolveBearDark('look')" }, { label: 'Shout HEY BEAR', onclick: "hideModal(); resolveBearDark('shout')" }] });
    return;
  }
  showModal(`<h3>Nothing there</h3><div class="wsub">You stand outside with the mace up and the dark does nothing at all. No breath, no branch. It was here a second ago. It is still here.</div>
    <button class="mbtn ghost" onclick="hideModal(); resolveBearDark('in')">Go back in</button>
    <button class="mbtn" onclick="hideModal(); resolveBearDark('look')">Look around for it</button>
    <button class="mbtn" onclick="hideModal(); resolveBearDark('shout')">Shout HEY BEAR</button>`);
}
const BACK_IN: any = {
  text: 'You go back in the way you came out, facing it, whatever it is. You sit against the wall with the mace in your lap until the gaps in the logs go grey.',
  effects: () => { S.stress = clamp(S.stress + 6); triggerBearDread(); },
};
export function resolveBearDark(how?){
  const card = CARDS.heyBear, shout = card.choices[1].outcomes, mace = card.choices[2].outcomes;
  if (how === 'in'){ applyTagDeltas({cautious:1}); landOutcome(card, 'Went back in', BACK_IN); return; }
  applyTagDeltas({bold:1});
  if (how === 'look') landOutcome(card, 'Looked around for it', mace[rand() < 0.25 ? 0 : 1]);
  else landOutcome(card, 'Shouted HEY BEAR', shout[rand() < shout[0].p ? 0 : 1]);
}

// ============================== goodDays ==============================
// "There's also positive modifiers as well for being on a roll with meat for example, getting a boost of energy (little)
// or finally building shelter after bear-scare" (11 July).
const ROLL_LINES: any = [
  'Three days running there has been meat. You catch yourself humming, and stop, and then start again.',
  'Something has gone right three days in a row. You are not going to say it out loud.',
  'Meat again yesterday. Your legs have noticed before you have.',
];
const WALLS_LINES: any = [
  'You slept with the mace out of reach. You only notice when you go to put it down and it is already there.',
  'Walls. Real ones. In the night something walked past, and you turned over.',
];
/** Counts days with meat coming in. Called at dawn, before v12 clears the day's catch. */
export function countMeatDay(){
  if (RULES.goodDays) S._meatRun = (S.anyCatchToday || S.lastKillDay === S.day - 1) ? (S._meatRun||0) + 1 : 0;
}
export function rollEnergy(){ return RULES.goodDays && S._meatRun >= TUNING.asks.rollDays ? TUNING.asks.rollEnergy : 0; }
export function goodDawn(notes?){
  if (!RULES.goodDays) return;
  const A = TUNING.asks;
  if (S._meatRun >= A.rollDays){
    if (!S._onRoll){
      S._onRoll = true;
      pushModifier('onARoll', 'On a roll', `Meat ${A.rollDays} days running. A little more in your legs every morning while it lasts.`, 'pos');
      notes.push(pickNoRepeat(ROLL_LINES, '_rollLine'));
    }
    S.morale = clamp(S.morale + A.rollMorale);
  } else if (S._onRoll){ S._onRoll = false; removeModifier('onARoll'); }

  const walls = S.dugout ? 4 : S.structure;
  if (walls >= 2 && walls > (S._wallsSeen||0) && S.bearDreadDay > 0 && S.day - S.bearDreadDay <= A.wallsAfterScareDays){
    removeModifier('wallsAtLast');
    pushModifier('wallsAtLast', 'Walls at last', 'After what came by in the dark, there is something solid between you and it. The nights weigh less.', 'pos', A.wallsDays);
    S.stress = clamp(S.stress - A.wallsRelief);
    notes.push(pickNoRepeat(WALLS_LINES, '_wallsLine'));
  }
  S._wallsSeen = walls;
  if (S.modifiers.some(m => m.id === 'wallsAtLast')){
    S.stress = clamp(S.stress - A.wallsStress); S.morale = clamp(S.morale + A.wallsMorale);
  }
}

// ============================== fearAtDusk ==============================
// "whenever night comes, a pop-up appears of his fright of the bear, internal dialogue ... But that goes away slowly in
// time if bears dont come for a few days" (11 July). It rides on Night Fright, which already fades.
export const DUSK_FEAR: any = [
  'The light goes and your ears open. It is probably nothing. It was probably nothing last time too.',
  'You plan it, the way you do now. It comes through the wall by your head, not your feet. You have the mace. In the plan you never get the pin out.',
  'There is a kind of man who is fine out here after dark. You were him, the first few days. He has not been around since the bear.',
  'You think about how long it would take them to find you. Then you put more wood on. All of it.',
  'Four hundred thousand dollars. You say it out loud at the trees. It sounds like a small number to be eaten for.',
  'Every stump between here and the water has been a bear at least once tonight.',
  'It is a competition, you tell yourself. A television show. Nobody has told whatever is out there.',
  'You sit with your back against the only wall you trust and count the sounds you can explain. Then you count the others.',
];
/** The line for tonight's dusk card, or '' when he isn't frightened. How hard it hits depends on who he has turned out to be. */
export function duskFear(){
  if (!RULES.fearAtDusk || !S.conditions.nightFright.active) return '';
  const soft = Math.max(0, tagAxisValue('tender') + tagAxisValue('cautious'));
  S.stress = clamp(S.stress + 2 + Math.min(4, Math.floor(soft/2)));
  return hasVoice() ? page('dark.fear', '') : pickNoRepeat(DUSK_FEAR, '_duskFearLine');
}

// ============================== killSiteGuests ==============================
// "If waiting hours, there can be predator encounters there, wolves, grizzlies, wolverines, martens. Wolves and bears will
// just cause heavy stress gain and morale loss and will be auto-retreat. Others can be arrowed." (10 July)
export function killSiteGuest(){
  const site = S.killSite, A = TUNING.asks;
  if (!RULES.killSiteGuests || !site || site.meatRemaining <= 0 || site.predatorEvents >= A.guestMax) return false;
  const hours = nowAbs() - site.spawnAbs;
  if (rand() >= Math.min(A.guestCap, A.guestBase + hours*A.guestPerHour)) return false;
  site.predatorEvents++;
  const r = rand();
  const kind = r < 0.15 && !S.winter ? 'bear' : r < 0.45 ? 'wolves' : r < 0.70 ? 'wolverine' : 'marten';
  const eats = (lo, spread) => { const n = Math.min(site.meatRemaining, lo + Math.floor(rand()*spread)); site.meatRemaining -= n; return n; };
  if (kind === 'bear' || kind === 'wolves'){
    const bear = kind === 'bear', n = bear ? eats(12, 11) : eats(8, 9);
    S.stress = clamp(S.stress + (bear ? 22 : 16)); S.morale = clamp(S.morale - (bear ? 7 : 5)); S.tot.predators++;
    triggerBearDread();
    S.loc = 'camp';
    tickHours(TUNING.costs.haulUnloadedMin/60, true, 'ot');
    const left = site.meatRemaining;
    if (left <= 0) S.killSite = null;
    showModal(`<h3>${bear ? 'Not yours any more' : 'They got here first'}</h3><div class="wsub">${bear
      ? page('site.bear', 'A grizzly is lying on the carcass the way a dog lies on a bone. It lifts its head. You are already walking backwards.')
      : page('site.wolves', 'Four wolves, and they do not run. One of them steps over the ribs so that it is between you and the meat. You go back the way you came without turning round.')}</div><div class="wsub">${left > 0 ? page('site.some', `By the look of it, ${n} meat is gone. There may be some left tomorrow.`, { n }) : page('site.none', 'There will be nothing to come back for.')}</div><button class="mbtn" onclick="hideModal()">Back to camp</button>`);
    return true;
  }
  const n = kind === 'wolverine' ? eats(3, 4) : eats(1, 2);
  if (site.meatRemaining <= 0) S.killSite = null;
  if (kind === 'wolverine'){
    S.stress = clamp(S.stress + 8);
    const shot = hasKit('bow') && S.arrows > 0 && S.hunt.state === 'none';
    if (shot) S.hunt = {state:'spotted', day:S.day, species:'wolverine'};
    showModal(`<h3>Company</h3><div class="wsub">${page('site.wolverine', `A wolverine has its whole head inside the ribs. It looks up, decides you are not worth stopping for, and goes back in. ${n} meat gone.`, { n })}${shot ? ` ${page('site.shot', 'It is a clear shot, if you want it.')}` : ''}</div><button class="mbtn" onclick="hideModal()">Continue</button>`);
  } else {
    const beast = GAME[site.species].label.replace(/^an? /, '');
    showModal(`<h3>Company</h3><div class="wsub">${page('site.marten', `The pine marten is sitting on your ${beast} as if it had shot it. It leaves with ${n === 1 ? 'a piece' : 'two pieces'}, unhurried, and stops once to make sure you saw.`, { plain: beast, n: n === 1 ? 'a piece' : 'two pieces' })}</div><button class="mbtn" onclick="hideModal()">Continue</button>`);
  }
  return true;
}

// ============================== zeroMorale ==============================
// "Morale should have other things like pop-ups if staying at 0 for 2 days, like interrupting suddenly whatever was going on
// and going to camp to take a nap ... And random small chaotic things a zero morale character would do" (11 July).
export const ZERO_MOMENTS: any = [
  { id:'nap', title:'You stop', text:"You put down whatever was in your hands. You don't decide to. Your feet take you back to camp and you lie down in your boots, facing the wall.",
    run: () => { S.loc = 'camp'; tickHours(2, false); S.energy = clamp(S.energy + 8, 0, S.maxEnergy); } },
  { id:'sit', title:'You sit down', text:'Between one thing and the next you sit down on the ground. When you look up, the light has moved.',
    run: () => { tickHours(1, true, 'o'); } },
  { id:'fire', title:'The fire', text:'You feed the fire. Then you feed it again. You are not even cold. It just keeps looking at you.',
    when: () => S.loc === 'camp' && S.fireH > 0 && S.stock.firewood >= 3,
    run: () => { S.stock.firewood -= 3; S.fireH = Math.min(fireCap(), S.fireH + 3); } },
  { id:'eat', title:'Gone', text:"You had put a piece aside for tomorrow. You notice that your jaw is moving. You don't remember starting.",
    when: () => S.smoked >= 1,
    run: () => { takeSmoked(1); S.hunger = clamp(S.hunger + 10); } },
  { id:'throw', title:'Into the trees', text:"You throw it. You don't know why. It takes most of an hour to find, on your knees, in the moss.",
    run: () => { tickHours(0.75, true, 'o'); S.stress = clamp(S.stress - 3); } },
  { id:'laugh', title:'A sound', text:'Somebody is laughing. It takes you a moment to find out who.',
    run: () => { S.stress = clamp(S.stress - 4); } },
];
/** After an action: at most one such moment a day, once morale has been at nothing for two days. Shown when nothing else is on screen. */
export function rollZeroMoment(){
  if (!RULES.zeroMorale || S.over || (S.moraleZeroDays||0) < 2 || S.morale > 5 || S._zeroDay === S.day) return;
  if (rand() < TUNING.asks.zeroChance){ S._zeroDay = S.day; S._zeroPending = true; }
}
export function showZeroMoment(){
  if (!S._zeroPending || S.over) return false;
  S._zeroPending = false;
  const pool = ZERO_MOMENTS.filter(m => m.id !== S._lastZero && (!m.when || m.when()));
  const m = pick(pool);
  S._lastZero = m.id;
  m.run();
  showModal(`<h3>${m.title}</h3><div class="wsub">${page(`zero.${m.id}`, m.text)}</div><button class="mbtn" onclick="hideModal()">Continue</button>`);
  return true;
}

// ============================== smallAsks ==============================
// His own count of what is left: "damn, I have fishing line just for 8 more lines" + stress, - morale (10 July). It comes on
// the first walk to the place after the loss, never in the morning, because he cannot know before (11 July).
export function stockCountLine(loc?){
  const p = S._kitCountPending;
  if (!RULES.smallAsks || !p) return '';
  const line = loc === 'shore' && p.line, wire = loc === 'woods' && p.wire;
  if (!line && !wire) return '';
  if (line) p.line = false; else p.wire = false;
  S.stress = clamp(S.stress + 2); S.morale = clamp(S.morale - 1);
  const n = line ? S.lineStock : S.wireStock;
  if (hasVoice()) return n <= 0 ? page(line ? 'stock.line.last' : 'stock.wire.last', '') : page(line ? 'stock.line' : 'stock.wire', '', { n });
  if (n <= 0) return line ? 'That was the last of the line. You turn the empty spool over, as if there might be some on the back.' : 'That was the last of the wire. What is out there now is all there will ever be.';
  return pickNoRepeat(line ? [
    `Damn. Line for ${n} more. You count it again, slower. Still ${n}.`,
    `Line for ${n} more, if you are careful. You were careful.`,
    `You lay the line out on a flat stone. ${n} more. It looked like so much at the kitchen table.`,
  ] : [
    `Damn. Wire for ${n} more. You count it again, slower. Still ${n}.`,
    `Wire for ${n} more snares. It was forty. You remember thinking forty was a lot.`,
    `${n} lengths of wire left. You wind them back up tighter than they were.`,
  ], line ? '_lineCountLine' : '_wireCountLine');
}

// ============================== toothCure ==============================
// v12's cracked tooth takes 2 morale a night, then 4, 6 and 8, "until it's dealt with". The card that deals with it needed a
// tooth no worse than its first morning and then won about one draw in ten, so nine men in ten lost 8 morale a night for good.
/** The card is owed: from the second night on, and again every few days while he leaves it. */
export function toothDue(){
  const t = S.chains.tooth;
  return RULES.toothCure && !!t && !t.mendDay && t.severity >= 2 && S.day - (t.asked ?? -99) >= TUNING.asks.toothAskEvery;
}
/** "Poultice and endure" is days of the ache, not all of them. */
export function toothPoultice(){ if (RULES.toothCure && S.chains.tooth) S.chains.tooth.mendDay = S.day + TUNING.asks.toothMendDays; }
/** One night of a tooth that is on the mend. False when v12's own night applies. */
export function toothMends(notes?){
  const t = S.chains.tooth;
  if (!RULES.toothCure || !t || !t.mendDay) return false;
  if (S.day >= t.mendDay){
    S.chains.tooth = null;
    notes.push('🦷 The tooth has gone quiet. You keep your tongue off it anyway.');
  } else {
    t.severity = Math.max(1, t.severity - 1);
    S.morale = clamp(S.morale - t.severity);
  }
  return true;
}

// ============================== coldFromRain ==============================
// "Being out in the rain more than 3-4 hours a day should lead to shivering at night, losing a bit of weight because of that,
// perhaps catching a bit of a cold (which can be a modifier icon as well) for 4-5 days, increasing need for warmth, lowering
// energy" (11 July). v12 has the cold's numbers and its daily line, but nothing ever starts it.
const COLD_LINES: any = [
  'You wake up with your nose running and your bones a size too big. That was the rain.',
  'You sneeze and something out in the trees leaves in a hurry. So. A cold.',
];
/** Called at bedtime, before the day's exposure is cleared. */
export function noteWetDay(){
  if (RULES.coldFromRain) S._wetDay = !!S.soakedThrough || (S.exposureToday||0) >= TUNING.exposure.soakedThreshold;
}
/** At dawn: the shivering night, its weight, and perhaps the cold. */
export function wetNight(notes?){
  if (!RULES.coldFromRain) return;
  const cold = S.conditions.aCold;
  if (S._wetDay){
    S.weight = +(S.weight - TUNING.asks.shiverKg).toFixed(2);
    if (!cold.active && rand() < TUNING.asks.coldChance){
      const [lo, hi] = TUNING.exposure.coldDurationDays;
      cold.active = true; cold.daysLeft = lo + Math.floor(rand()*(hi-lo+1));
      pushModifier('aCold', 'A cold', 'You got it out in the rain. For a few days you wake with less in you, and it takes more fire to feel warm.', 'neg');
      notes.push(pickNoRepeat(COLD_LINES, '_coldLine'));
    }
  }
  if (cold.active) S.maxEnergy = Math.max(20, S.maxEnergy - TUNING.asks.coldEnergy);
}
// How much more fire it takes while he has it is in warmthLevel (cost.ts).

// ============================== siegeEnds, rotNeedsReal ==============================
// Sir, 9 July: a worry is something he can resolve, not something he reads. These two could not be resolved.
/** At dawn: a night with nothing at the food takes a step off the siege, and a finished cache ends it. True when the night was quiet. */
export function siegeEbbs(notes?){
  const c = S.conditions.raiderSiege;
  if (!RULES.siegeEnds || S._lastRaidDay >= S.day - 1) return false;
  c.stacks--;
  if (S.cacheTier >= 3 || c.stacks <= 0){
    c.active = false; c.stacks = 0;
    notes.push(S.cacheTier >= 3 ? '🦡 Claw marks on two legs of the cache, none on the third. It went home hungry.' : '🦡 Nothing at the food last night, or the night before. Either it has given up or it is making a point.');
  }
  return true;
}
/** Before the day's waste is cleared: a day counts towards Rot Streak when this much was thrown out. */
export function countWaste(){
  if (!RULES.rotNeedsReal || (S.wasteDiscardToday||0) < TUNING.asks.rotMeat) return;
  S.spoilageDays.push(S.day - 1); S.lastSpoilageDay = S.day - 1;
}
