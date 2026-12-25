// The neighbours: what they are called, and what goes through your head when you look at one.
export const LIFE_TEXT = {
  raven: { name: 'A raven', lines: ['The raven looks at you, then at the pot, then at you.', 'It has been here longer than you. It would like that noted.', 'It says one word, low in the throat. You don\'t have the word.'] },
  roger: { name: 'Roger', lines: ['Roger tilts his head. He has seen people build things before.', 'Same branch, same time. You could set a watch by Roger, if you had a watch.', 'You say good morning. Roger thinks about it.'] },
  jay: { name: 'A gray jay', lines: ['A gray jay, round as a fist. It is looking at your hands, not at you.', 'It moves a branch closer when it thinks you are busy.'] },
  betty: { name: 'Betty', lines: ['Betty checks both your pockets from where she sits.', 'She has one shoulder of yours that she likes. You keep it free.', 'You tell her about the fish. She was there for the fish.'] },
  marten: { name: 'The marten', lines: ['He looks over the edge like a man in a sauna. Then he is not there.', 'He does two steps of something, sideways, and leaves before the applause.', 'You have the feeling he has counted your food, and has notes.'] },
  hare: { name: 'A hare', lines: ['It has decided that if it does not move, it is a stone.'] },
  squirrel: { name: 'A squirrel', lines: ['It tells the whole wood about you, in detail.'] },
  grouse: { name: 'A grouse', lines: ['It walks like somebody crossing a hotel lobby in a towel.'] },
  duck: { name: 'A duck', lines: ['It goes under with no fuss at all, and comes up somewhere else.'] },
  beaver: { name: 'A beaver', lines: ['It draws one straight line across the lake, and you watch it to the end.'] },
  fox: { name: 'A fox', lines: ['It stops, looks through you, and has somewhere to be.'] },
} as const;
export type Neighbour = keyof typeof LIFE_TEXT;
