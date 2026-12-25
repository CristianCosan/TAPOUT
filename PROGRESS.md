# PROGRESS

The plan is `docs/plan/TAP-OUT-MASTER-BRIEF.md`, section 16. One paragraph per stage: done, checked how, next.
Branch: `claude/upbeat-davinci-mjsbmw`. If you pick this up cold, read this file, then the brief, then carry on.

Permissions Sir gave on the first night: merge to `main` (which publishes 3.0.0) only if every box in section 17 is
honestly ticked, otherwise open a pull request and say what is missing; use helper agents where they help. Making
`main` the default branch was tried and refused by the connection used here, so it goes back to Sir at the end.

## Stage 1 · Set up · done 25 December 2026

Done: the zip's code is the same as `main` apart from five stray screenshots (deleted). The patch is on. The brief and
the checked list of asks are in `docs/plan/`, `look.cjs` is in `scripts/`. Checked: `npm run check` green with 193
tests; `npm run shape` gives 28 of 41 for the good player and 29 of 41 for the first-timer, the numbers in section 2.
Played: a full run to day 20 with real clicks at 1080 x 1920.

Ten things I would change as a player:

1. The morning is a wall of text. Day 15 had fourteen lines, and I had read eleven of them before.
2. *"The evenings have started to feel like the hardest part of the day."* came every single morning from day 3 to day 20.
3. I pressed "Call it. You've done enough." and nothing happened. The answer was in small print at the bottom.
4. Two cards in a row at dawn, from two different writers, and then nothing all day.
5. I did nothing but sleep from day 10. No food, no water, and I still outlasted six people and reached day 20.
6. Food said 0 for nine days and the man looked exactly as he did on day 1.
7. On Sir's screen two thirds of the window is black and the words are the size of a footnote.
8. I felled a tree, stacked logs, hauled a beaver, and the picture hardly changed.
9. The meat is in lbs, the man is in kg.
10. The ending told me about an antler I never had and arrows I had fired.

## Stage 2 · The broken moments (A1 to A10) · done 25 December 2026

Done: four new switches (`outcomeCards`, `trueEndings`, `thermometer`, `trueLines`). A win opens with first light, the
motor, Kerry and Mara, in their voices. A loss starts with the call, and the morning after is built from `facts.ts`, the
one place that knows what happened in a run. Every choice is answered on a card, and "Verdict:" is gone. One function
says boat or helicopter. The counter and the flyover never show the last one leaving. Day 1 reads 12 to 16 °C at noon,
and the land is autumn until the run says otherwise. Lines come from a book with conditions (`book.ts`, `body.ts`,
`farewell.ts`). The page around the game is gone. Checked: `broken-moments.test.ts` (one block per bug, 210 whole runs),
a thousand runs with `last-one.cli.ts`, parity 10 of 10, pictures in `docs/pictures/stage-2/`. A8, the screen that
doesn't fit, has its first fix (the numbers fit their box); the three shapes themselves are stage 5.

## Stage 3 · The page taken apart · done 25 December 2026

Done: the one 1,500-line page is now `apps/one-winter`, thirty small TypeScript files with the session, the saves, the
fonts and every recording beside them. One command, `npm run build`, makes a folder (for a web link and the Windows app)
and one file with the voice inside that opens with a double-click. The dead 3D version is deleted. Nothing looks
different yet. Checked: the ten pictures against the ones from stage 2 (only the weather and the random trees moved),
202 tests, parity 10 of 10, the single file opened from disk with the network off: start button after 0.9 seconds.

## Stage 4 · The man, the light, the seasons · done 25 December 2026

Done: Dan is drawn from nothing, on joints, with a face, two legs, two arms and 29 poses. He walks to what you click,
works a second or two with the right tool, and what he made is there afterwards. Left alone he goes and sits by the fire.
His beard grows, the parka hangs looser, wet is darker, snow lies on his shoulders, a bad ankle limps. The three places
are drawn new in five seasons that follow the run (`seen.ts` turns the state into the picture, so a number and the thing
it counts can't disagree), with light by the hour, a real dark, a fire that lights what is near it, moon, stars, northern
lights, rain, fog, storm and three depths of snow. The old drawing code is deleted. Checked: every pose and all three
places in five seasons at four hours, looked at one by one (`docs/pictures/stage-4/`, made by `scripts/sheets.cjs`);
real clicks in the page, no errors; one frame takes 3 to 4 milliseconds, a change of season 23.

## Stage 5 · One screen in three shapes · done 25 December 2026

Done: the whole screen is new (`index.html`, `style.css`, `layout.ts`, `hud.ts`, `list.ts`, `pop.ts`, `things.ts`,
`icons.ts`). Wide, the picture fills the window. Tall, it takes the top half and everything else stands under it. On a
phone, one column. Seven bars as lines, the number only when it is low or pointed at. Conditions and things you own as
drawn pictures that say what they are when you point or tap. What you can't do now is folded away with the reason next
to it. A cost that changed says why once, above the list. Cards show the scene behind them, still moving. One menu holds
sound, voices, subtitles, bigger text, less motion, less flashing, tips, full screen, the keys and the credits. All
words are in `packages/content/src/screen.ts`. The test-mode buttons and the build number are gone from the game.
Found on the way and fixed: the phone glowed from day 1, because a "no" was read as a "yes" (`panel.ts`). Checked by
`npm run shapes`: ten moments in five sizes, nothing overlaps, sticks out, is cut off or is too small, and nothing
covers him or the fire. Keys, mouse and touch tried in three shapes.

## Stage 6 · The lost things, and the animals · done 25 December 2026

Done: Dan speaks again: thoughts every four or five days and at moments, lines while building and hunting, the camera
talks, with subtitles if you want them, never over a card, and everything else goes quieter while he does (`talk.ts`,
`think.ts`). The hunt can be seen: tracks, darker when fresh, the animal standing there, you draw and let go yourself,
blood, the kill, the bones (`life.ts`, `bow.ts`, `world/sign.ts`). Fourteen animals are drawn, each with a habit
(`world/beasts.ts`): Roger on the same snag every morning, Betty closer every week, a marten that peeks out of your
woodpile, wolves that are only eyes. Whoever a card is about stands in the picture. Going through the ice and off the wet
rock are scenes (`fall.ts`). The photo, the axe tag and the bird book are in the pack. His steps sound like what he
walks on. A hurt leg or hand is a red picture. New rules: more than 12 meat needs a cache (`meatNeedsCache`), and the
wolves' card (`deck.ts`). Found on the way and fixed: a card that was open when you closed the game did not come back
when you opened it again; a card said "+1 will", and will is never a number. New tool: `scripts/play.cjs` plays whole
runs through the real screen. The slowest test file is now four that run side by side: 81 seconds became 36.
Checked: 251 tests, parity 10 of 10 and 6 of 6, eight whole runs through the real screen in three shapes with nothing
wrong, voices heard in three runs, pictures in `docs/pictures/stage-6/`.

## Stage 7 · One deck, sixty-five cards · done 25 December 2026

Done: the two separate card systems are one (`packages/core/src/v12/deck.ts`, words and prices in
`packages/content/src/deck.ts`). A card can come when you wake, when you arrive somewhere, after a job, at dusk and in the
night. At most three a day, three hours apart, never two heavy ones in a day, and never for opening and closing things. A
night card comes before the morning, at a night hour, with the night in the picture, and the morning waits behind it.
Ten cards are the brief's, to the letter. The 22 old ones have new words, the page's own were rewritten, three are new
(Roger's button, your father's tag, eight notes on the flute). Two were the same story twice and are gone. Every answer
leans him one way, every answer has its own page, and an answer you can't give (no mace, no pot) isn't shown. Each run
leaves some of the everyday ones out, so no card is in every run. `stormPush`, `bloodTrailDusk` and `fox` can come now.
After a job you first see what it gave, then the card. An owl, a lynx, the drone, a flare, a plane and the light across the
lake are drawn, so whatever a card is about can be seen. Cards are saved with the run, so the dead button is gone.
Found on the way and fixed: "Continue" rolled new woods and could change your winter, and played a morning you already
had; and a building window you had open now comes back too.
Checked: 17 new tests, parity unchanged, about 1.5 cards a day, 3 to 5% of the days 8 to 20 without one, and whole runs
through the real screen, closed and opened again on the way.

## Stage 8 · The writing · done 25 December 2026

Done: every sentence the old game wrote for itself now goes through one place (`packages/core/src/v12/voice.ts`, rule
`oneVoice`). It matches the old sentence to a pool of new lines and picks one that is true today and hasn't been said for
twelve days, or stays silent. The book now holds about 2,100 lines, most of them new, in `packages/content/src/lines/`: 178 morning thoughts, 80 dreams, 146
places by weather, hour and season, 81 for sitting still, 46 for the marten and the dry ones, six or more for every
trouble with a beginning, a middle, a too-long and an end, ten for every empty snare. Each carries when it may be said.
A morning is one short page of at most 60 words: the night, you, the day, with the gains and losses as small pictures.
Coming to a place, a job done, a shot, a letter, a sickness, the first snow: all new. A card that comes twice comes in
other words. The kit, the conditions, the prices and the job windows lost their old shorthand (`said.ts`).
Found on the way and fixed: dreams were chosen every night and never shown; the marten's lines could read as if they
were about you; twelve dry lines had no way into the game.
Checked: `text.test.ts` plays 200 runs and fails on a line repeated inside twelve days, "he" for the player, an emoji, a
long dash, a decimal, something that isn't there in that run, or three mornings that start the same way. Repeated lines
in a run went from 70% to 2%. One whole run read from start to finish, and half of two more. `npm run words` shows what a run says.

Next: stage 9, the numbers.
