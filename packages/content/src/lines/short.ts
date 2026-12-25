// Once a job has used up its lines it gets a word or two. Late in a winter you don't make speeches at a snare.
import type { Book } from '@tapout/core';
import { lines } from './make.ts';

const SHORT: Record<string, readonly string[]> = {
  'fire.lit': ['Lit.', 'There it is.'], 'fire.fail': ['No.', 'It won\'t take.'], 'fire.slow': ['Slowly.', 'It takes a while.'], 'fire.bow': ['Smoke. Then fire.'], 'fire.bowfail': ['No spark.'],
  'water.bad': ['It tastes wrong.'], 'food.racked': ['It goes on the rack.'], 'food.toss': ['Out it goes.'],
  'wood.last': ['That was the last of it.'], 'rocks.last': ['No more stones here.'],
  'forage.none': ['Nothing.', 'Nothing left here.', 'Picked clean.'], 'forage.winter': ['Nothing under the snow.'], 'forage.some': ['A few.', 'Some berries.'], 'forage.good': ['A good bush.'],
  'snare.set': ['Set.', 'One more wire.'], 'snare.empty': ['Empty.', 'Nothing.', 'Nothing in it.'], 'snare.hare': ['A hare.'], 'snare.grouse': ['A grouse.'], 'snare.late': ['Somebody ate it first.'], 'snare.move': ['Moved.'],
  'line.set': ['Set.', 'One more line.'], 'line.empty': ['Empty.', 'Nothing on it.', 'Only the hook.'], 'line.fish': ['A fish.'], 'line.small': ['A small one.'], 'line.big': ['A big one.'], 'line.move': ['Moved.'],
  'net.work': ['A bit more net.'], 'net.done': ['The net\'s in.'], 'net.empty': ['Weed.', 'Nothing.'], 'net.fish': ['Fish.'], 'net.fix': ['Mended.'], 'net.move': ['Moved.'],
  'hunt.none': ['Nothing.', 'No tracks.', 'Nobody about.'], 'hunt.wary': ['They know you now.'], 'hunt.tracks': ['Tracks.', 'Fresh ones.'], 'hunt.hot': ['It\'s close.'], 'hunt.still': ['Still on it.'], 'hunt.lost': ['You\'ve lost it.', 'The trail stops.'],
  'hunt.found': ['There it is.'], 'hunt.call': ['You call.'], 'hunt.called': ['It answers.'], 'hunt.noise': ['A stick breaks.'], 'hunt.gone': ['Gone.'], 'hunt.seen': ['It saw you.'],
  'carve': ['You cut it up.'], 'haul': ['One more load.'], 'haul.done': ['That\'s all of it.'],
  'dark.home': ['Home, by feel.'], 'soaked': ['Wet through.'], 'stumble': ['You trip.'], 'fell.in': ['In you go.'], 'fell.shore': ['One leg in.'], 'fell.ice': ['The ice gives.'],
  'sprain.ankle': ['Your ankle goes.'], 'sprain.wrist': ['Your wrist goes.'], 'toes': ['Your toes are white.'],
  'mend.boots': ['Stitched.'], 'mend.axe': ['Sharp again.'], 'mend.haft': ['A new handle.'], 'mend.roof': ['Patched.'], 'mend.moss': ['Stuffed again.'], 'poultice': ['Fresh willow, same smell.'],
  'raid.marten': ['The marten\'s been.'], 'raid.wolverine': ['The wolverine\'s been.'], 'raid.bear': ['The bear\'s been.'], 'raid.rack': ['The rack\'s lighter.'], 'raid.day': ['The marten\'s been.'], 'raid.again': ['Again.'],
};
export const SHORTS: Book = Object.fromEntries(Object.entries(SHORT).map(([k, v], i) => [`${k}.short`, lines(`zs${i}`, v)]));
