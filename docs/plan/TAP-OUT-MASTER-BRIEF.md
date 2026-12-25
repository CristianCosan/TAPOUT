# TAP / OUT · One Winter

## Master brief: take the game from 3.0.0-ow.39 to finished

Written 23 and 24 December 2026. Every number marked *measured* was measured on the real code on those days. Nothing here is a guess dressed as a fact.

---

## For Sir (30 seconds)

1. Go to claude.ai/code.
2. Under the text box, open the repository menu and pick **CristianCosan/TAPOUT**. In the control next to it, change the branch to **main**.
3. Press **+**, then **Permission mode**, then **Auto**, so it doesn't stop to ask.
4. Press **+** again and attach `TAP-OUT-EVERYTHING.zip`. This file is inside it.
5. Paste this and press Enter:

```
Unzip TAP-OUT-EVERYTHING.zip and read TAP-OUT-MASTER-BRIEF.md from top to bottom before you touch anything. Then finish the game exactly as it says, stage by stage, without asking me questions. You are on the main branch of TAPOUT, which is the right code; the same code is in the zip's code/ folder. Keep a PROGRESS.md, commit and push after every stage, and do not stop until every box in section 17 is ticked. When you are done, give me the files and tell me in plain words what changed.
```

If it ever stops before the end, write: `Read PROGRESS.md and carry on from there.` Any other AI that can run code works too: give it the zip and the same text.

Section 19 lists the choices made for you. Change any line there before you hand it over. Everything after this line is written for the AI.

---

## 1. The job

You are finishing a game, not starting one. It has 155 commits, 39 releases of its current form, 169 passing tests and about 15,000 lines of code that matter. The simulation is deep and it works. The look is good. What is missing is the part a player feels: the mind that breaks, the big moments landing, a world that matches its own weather, a man worth looking at, and a screen that fits.

**The one sentence to test every decision against:** *ten people are dropped on a northern lake as autumn turns to a -20 °C winter, the last one left wins, and what beats you is mostly your own head.*

The game is called TAP / OUT. Today a careful player's run ends with the medics 96 times in 100, and he breaks and makes the call himself 0 times in 100 (*measured*). Fixing that is the heart of this job.

**You are done when** a stranger can open one file, understand it without help, play a 40-minute run, feel something at the end of it, and start another.

---

## 2. What you have

| In the zip | What it is |
|---|---|
| `TAP-OUT-MASTER-BRIEF.md` | This file. The plan and the law. |
| `code/` | The whole project at 3.0.0-ow.39, the same as `main` on GitHub (five stray screenshots removed). |
| `tested-balance-fixes.patch` | Nineteen fixes to the rules, already written, tested and measured. Not in the game yet. See 6.4. |
| `SIR-ASKS-CHECKED.md` | Every single thing Sir asked for since July, checked against the code: there, fixed in the patch, or still to do. |
| `look.cjs` | Takes pictures of the game at any day, hour, weather and screen size, so you can see what you are doing. |
| `CONTENT-BIBLE.md` | Every card, line, number, scene and recording name, pulled out by script. If you ever had to rebuild from nothing, that file and this one are enough. |
| `screens-now/` | Thirteen pictures of the game as it is today, including the broken bits. |
| `history/` | Sir's own notes in his own words, and every earlier brief. Use it to settle arguments. |

**Start like this**

```
# with the repository:  git fetch origin main && git checkout -b finish-3.0.0 origin/main
# without it:           cd code && git init && git add -A && git commit -m "3.0.0-ow.39 as received"
git apply ZIP/tested-balance-fixes.patch
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
npm run check                                       # must be green: 193 tests
npm run shape -- --persona skilled --seeds 150      # must end with: 28 of 41 inside
node apps/desktop/scripts/copy-renderer.cjs         # builds the page with the current rules. Run it after every change
node ZIP/look.cjs apps/desktop/renderer pictures    # the reference pictures, taken from your copy
```

(`ZIP` is wherever you unpacked this. Node 22 or newer.) If the two checks give those results, you have the right code and the patch is on.

Then **look before you build.** Open `apps/desktop/renderer/index.html?app`: that is the whole game, offline. Play ten minutes with real clicks. Open every picture in `screens-now/`. `look.cjs` can also show you any single moment, for example the woods at dusk on day 22 on Sir's screen; the first lines of the file explain how. In the browser console, `TAPOUT.session.getView().state` is the whole run.

**Two traps**
- The repository's *default* branch is an old one from October. The game is on `main`.
- `CLAUDE.md` on `main` is out of date: it still talks about four bars, few actions and an `N` object. The patch replaces it with a true one. `README.md` and `docs/STATUS.md` are partly out of date too. Where any file disagrees with this brief, the brief wins.

**Where things live**

| Path in `code/` | What |
|---|---|
| `packages/core/src/v12/` | The rules. Pure, seeded, no screen code. `tuning.ts` holds the numbers, `rules.ts` the switches. |
| `packages/content/src/` | The words: thoughts, intro, win scene, falls, hunting lines, the home thread, build jobs. |
| `packages/harness/` | Bots, the parity runner, the soak test, and `npm run shape`. |
| `apps/desktop/one-winter/game.html` | The game the player sees: drawing, sound, screen. `src/full.js` is spliced into it (after editing it, run `node apps/desktop/one-winter/src/splice.mjs`), `rules.js` is built from `packages/`. |
| `apps/desktop/` | The Windows app: saves to files, crash log. |
| `apps/game/` | The dead 3D version. Do not revive it. `session.ts`, `saves.ts` and `public/voice/` in it are still needed. |
| `legacy/tap-out-v12.html` | The original. Never edit it. The parity tests compare against it. |
| `docs/DECISIONS.md` | 138 dated decisions. The ones marked *Sir* are law. The newest wins. |

**If you cannot run code at all:** say so in your first line and stop. This is not a job for guessing.

---

## 3. House rules

Sir decided these over six months. Breaking one is a bug even if the result looks nice.

**The game**

1. The player is always "you", never "he". The one exception: Dan's spoken thoughts say "I".
2. Never a quest, a daily goal, "what matters now", a ranked suggestion, or a cost for ignoring a tip. The world pushes. The player decides.
3. Mara, his girlfriend, can never drain his will, start a promise or a vow, or be the reason he quits. Missing her can hurt a little. It never breaks him.
4. The kit is 10 out of 17. A first run gets the standard ten. The other seven are earned by how a run went, and each requirement is shown from the start.
5. The pine marten can never be hunted. Wolves and grizzlies can never be hunted. Wolverine and fox can.
6. News about snares, lines and nets reaches you only when you walk there. The first visit of the day opens with when you were last there and what you can see from a distance, which may mislead. Each snare and line is checked by itself.
7. Every shot ends in a pop-up that says what happened, arrow included.
8. A cost that has been changed always says why ("night +30% time").
9. An empty check costs 1 morale. Not 1, then 2, then 3.
10. Sleep is from bed to dawn. At midnight he drags himself home and wakes heavier. Work after dark is allowed and dearer.
11. The number of rivals left is always on screen.
12. One save per run. It saves by itself all the time. Dying or tapping out ends it for good.
13. Will is never shown as a number. It shows in his posture, his words, the phone and the music.

**The look and the text**

14. Side view for the three places, top-down only for the morning flyover. No 3D, ever. Sir's words: "fuck the 3D, keep this look."
15. Six colours: snow `#E4E7E3`, grass `#8A8F7E`, pine `#2F4A43`, lake `#3C5A6B`, fire `#D07A2C`, ink `#1C2226`. Every other tone is a mix of these. Fire is the only warm one, so the eye always finds it.
16. No emojis anywhere on screen. No long dashes, only "-". Whole numbers: .3 and above rounds up.
17. Little text, more to do. Numbers that float up after an action show gains only.
18. It must play well on a tall vertical screen. That is what Sir uses.

**How you work**

19. **You may change numbers to reach the targets in section 7, and fix what section 6 lists. You may not add, remove or alter any other rule.** If you believe one should change, write it in `FOR-SIR.md` and leave the game alone. He has been burned by this before.
20. New rules go behind a switch in `rules.ts` with a test, so `V12_RULES` still matches the original. Parity must stay at 100%.
21. Everything is made in code or already in the repo. Nothing paid, no accounts, no asset with a licence you can't show.
22. Never overwrite an old release. Never publish to a store.
23. Do not ask Sir questions. Pick the option closest to this brief, note it in `FOR-SIR.md`, carry on.

---

## 4. The game in one page

You are Dan Brandt, 34, on a show called HOLDOUT. Ten people, ten stretches of the same lake shore, nobody in sight of anyone. Last one in wins $400,000. There is a camera crate, a sat phone, and medics who come by. Mara pushed you to apply. Your parents are getting old. You are afraid of failing.

**A minute.** Look at the picture. Click a thing in it (the fire, the woodpile, the rack, the water) or an action in the list. He walks there and does it. Time and energy go. Something is a bit better, or a bit worse.

**A day.** Dawn: a flyover of the land with the day, the weather, who quit in the night, then a short morning. Daylight: about ten to fifteen jobs, spread over Camp, Shore and Woods. Dusk: it gets dearer. Evening: fire, food, the flute, the camera. Night: something may come.

**A run.** 20 to 30 days, 35 to 50 minutes.

| Part | Days | How it should feel |
|---|---|---|
| Arrival | 1 to 5 | Capable. Rust and gold, warm noons. You build, you eat, you think you might be fine. |
| The crash | 6 to 11 | The body starts doing the maths. First frost. First raid. First bad night. |
| The turn | 12 to 17 | The big storm, then snow. The lake shuts. Everything you do costs more. |
| Winter | 18 to the end | A held breath. Few jobs, each one matters. His own head is the loudest thing out there. |

**How it ends.** He breaks and calls. You choose to call. The medics pull him. The North takes him (rare, and earned). Or a motor you didn't expect, and it's over, and you won.

---

## 5. What is already good. Do not rebuild it

- **The simulation.** Clock, weather, temperature, the body, wet clothes, food that rots, fire, 10 shelter steps and the dugout, traps, lines, net, ice, the whole hunt from tracks to hauling, raids, illness, injuries, seasons 2 to 6.
- **The jobs.** Every build is small jobs you click one at a time, stop, and come back to. All of Sir's own times for things.
- **The top-down map.** The flyover is the best-looking thing in the game. Every run rolls a new shore.
- **The winter scenes and the log shelter.** See `screens-now/06` and `07`.
- **The best of the writing.** *"Second morning on the ground. Your hip has an opinion about it now."* That is the voice. Match it.
- **The plumbing.** Seeded runs, saves with backups, crash log, the Windows build that makes itself.

---

## 6. What is broken, and exactly why

Work through all of it. **A** items are bugs a player hits in the first or last five minutes. **B** items made the middle of the game feel dead. **C** items are things Sir asked for, or already had, that are missing.

### 6.1 A: broken moments

**A1. You win, and nobody tells you.** You go to sleep and the first thing you see is a card called "Showing Them": *"There's a version of a tour in you, apparently."* (`screens-now/13`.) The real scene is written and recorded in `packages/content/src/winScene.ts`: Kerry says "You won", Mara runs up the stones and says "Hey, you. You look terrible." The rules skip the old "you won" cards because the 3D version played that scene. The current page never does.
*Do:* play it as a full scene before "Showing Them". See 12.1.
*Done when:* a won run shows the arrival, Kerry's line and Mara, with their recorded voices, before anything else.

**A2. The losing scenes are out of order, and lie.** "The Morning After the Call" plays before "The Call". It is one fixed paragraph that always mentions Betty's snag, tally marks, unused arrows and an antler, even in a run where none of those existed (`endingSequences.ts`, `showLossStep1`).
*Do:* the call first. Build the morning after from what really happened. See 12.2.
*Done when:* a test plays 200 endings and no line names a thing that isn't in that run's history.

**A3. The biggest choices end in a line of small print.** You face a bear, and the answer appears as text in the bottom log, starting with "Verdict:" (`screens-now/12`). `resolveCardChoice` in `cards.ts` only writes to the log.
*Do:* every card has a second face: what happened, what it cost or gave, a sound, one button. Take the word "Verdict:" out of all 19 lines in `cards.ts`, and out of the epilogue that quotes them.
*Done when:* no choice in the game resolves without its outcome on a card.

**A4. Boats cross a frozen lake.** 37 of 51 medical endings (*measured*). The losing scene picks boat or helicopter by how sick you are, not by the ice, and the end card for a win talks about a chopper after a scene with a boat.
*Do:* one function decides: open water means boat, any ice means helicopter. Every text and drawing uses it.

**A5. The screen contradicts itself.** The corner says "3 rivals left". The phone card says "Nobody tells you who is still out there" and "You cannot know how many" (`confirmTapOut` in `endings.ts`, and the end screen). The number is law (rule 11), so fix the words everywhere.

**A6. Lines come on the wrong day.** On day 2 of every single run: *"The toll of the weeks shows - max energy has slipped to 166."* Also on days 2 to 4: *"20°C. Almost forgot what that used to feel like normal."* (`screens-now/11`.)
*Do:* every line gets conditions for when it can be true. See 10.3.

**A7. It snows at 23 °C.** On day 1 the trees and the ground are white (`screens-now/03`). The page paints snow from the day number: `dust = .25 + (day-1)*.06` in `drawSideBg` and `drawSideFront`, and `snowThr`, `iceW` for the map.
*Do:* paint from the run: temperature, first frost, first snow, days since. See 8.2. Also, day 1 shows 16 to 23 °C at noon where the design says 12 to 16: the plus 4 for daytime is added on top of the daily high. Make the design's numbers the ones on the thermometer.

**A8. The screen doesn't fit.** "180/180" spills out of its box at normal size. On a vertical screen the game uses the middle third and the text is tiny. On a phone the labels sit on top of the bars (`screens-now/09`, `10`). See section 9.

**A9. Leftovers a player should never see.** "Pick 10 of the 16 things", "Outside work stops at dark" (both untrue now), and "reply in the chat with the one thing that bugged you most". Remove the whole page around the game: the game fills the window. Three ending cards have a long dash as their title. The last phone card says "There's only one button on the screen this time". And the letter in the kitchen says "ten lakes" while the rest of the game says ten stretches of one shore: it is **one lake**.

**A10. You can outlast all nine and still lose.** When the last rival leaves, the game runs on for one to three days so that the win can arrive as a surprise. In that gap the corner says "0 rivals left", which gives it away. Worse, if he calls or the medics pull him in that gap, it counts as a loss. In 91 runs that got that far, it happened 28 times (*measured*).
*Do:* the rule is in the patch (`lastOneStanding`): a call or a pull with nobody left is a win. The screen is yours: neither the counter nor the morning flyover may show the last one leaving. It stays at 1 until Kerry says it. And use it. He thinks he has just quit, the boat comes, and Kerry says "You won."
*Done when:* "0 rivals" never appears, and in a thousand runs not one ends in a call or a pull with nobody left.

### 6.2 B: why the middle feels dead

These were found by playing hundreds of runs with test players and looking for what wore him down. **The patch (6.4) fixes all of them.** They are listed so you understand the switches and don't undo them.

| | What was wrong | Why |
|---|---|---|
| B1 | **Checking your snares killed your morale.** About 16 a day, more than hunger, cold and bears together. | `registerEmptyCheck` multiplied inside one walk: four empty snares cost 1+2+3+4. Sir asked for 1 each. |
| B2 | **The energy Sir set never arrived.** About 38 by day 16 instead of 100 to 120. His words: "Past day 16 I have no energy to do nothing". | An older table, `ENERGY_SCHEDULE`, overrode `baselineFromD8: 120`. |
| B3 | **Late on 13 of 19 mornings.** | The test was "ate less than 60% of what you burned", which is every normal day. |
| B4 | **Warmth was 100 or 0.** 46 of 54 medical pulls happened at zero. Sir has complained that it never leaves 100 since version 5. | Any fire filled it to 100, however cold, and one winter night emptied it. |
| B5 | **He couldn't break.** Will stayed at 95 while morale sat at 2 for two weeks. | Comforts gave back up to 11 a day. Misery took almost nothing. |
| B6 | **A cracked tooth was for life.** It hit up to 46% of runs and cost 8 morale a night, every night. | The only cure was a card that could come on its first morning, about one time in ten. |
| B7 | **The raider siege cost morale every night, raid or no raid,** until the food was gone. | Nothing ended it but an ice cache or an empty camp. |
| B8 | **Rot Streak was on for half of all days.** | Two spoiled scraps in three days started it, one more kept it going. |
| B9 | **He had a sprain on half of all days.** | The risk was rolled per click. When Sir's jobs got shorter, he rolled it three times as often. |

Two more, not in the patch. They are yours:

**B10. The story only happens at dawn.** `cardSchedulerTick` is called once, from the night. So "caught out in the storm" (`stormPush`), "blood trail at dusk" (`bloodTrailDusk`) and the fox never appeared once in 80 runs. A run deals about one choice every two days. The plan Sir approved says one to three a day.

**B11. You read the same lines over and over.** More than half of the lines in a run are repeats (54 to 58%, *measured*). See section 10.

### 6.3 C: asked for or built, and missing

`SIR-ASKS-CHECKED.md` goes through every single thing Sir asked for since July and says where it stands. Read it once. This is what it leaves for you.

**Built, approved, then lost** when the game moved to its current look on 19 November, when Sir asked for "everything back fully":

| Lost | What it is | Where it still is |
|---|---|---|
| **Dan's voice** | 355 recordings: 90 thoughts, the camera talks, build lines, hunting lines, Kerry, Mum, Mara. The current game plays none. Sir picked this voice himself. | `apps/game/public/voice/*.ogg`, texts in `CONTENT-BIBLE.md` 10 to 14 |
| **The thoughts** | *"Snow. It's actually snowing. Mum would love this. From inside, with tea."* | `packages/content/src/thoughts.ts` |
| **The hunt you can see** | Hoof prints leading to the animal, darker when fresh, blood when it's hit. The animal standing there. You draw and let go yourself. The current page never draws a hunted animal. | Decision D-097, `hunt.ts` |
| **Falling in** | A short scene for the wet rocks and the thin ice: the crack, the plunge, the blue. | `fall.ts` |
| **Three things from home** | The photo of Mara, Dad's axe tag, Mum's bird book. Click one for a moment. No effect on numbers. | `intro.ts`, `KEEPSAKES` |
| **Condition icons with words** | Icons, good and bad, that explain themselves when you point at them or tap them, a hurt leg or hand in red. The page flattens them to a line of grey text. | `modifiers.ts` has names and explanations |

Voice plays rarely (every 4 to 5 days, 2 to 3 when he's low, plus moments), never on top of a card, with its own volume and subtitles that can be turned on.

**Asked for and never built** (the rest of these are done, in the patch):

- **More than 12 meat needs a food cache** (8 July). Without one, whatever is over 12 lies on the ground: it's the first thing any visitor takes, and it spoils in half the time. Say so on the drop-off, once.
- **A card for wolves,** like the bear's. It is written: section 11, number 1. The fox's card is written too and never dealt (B10).
- **The sound of his steps in snow** (section 14), **more marten jokes** (section 10), **an opening a stranger understands** (section 13).

### 6.4 The patch: what it does and what it proves

`tested-balance-fixes.patch` adds nineteen switches to `rules.ts` (all on in the game, all off for parity), their numbers in `tuning.ts`, one new file (`asks.ts`), 24 tests, a better test player (`skilled`), `npm run shape`, and a `CLAUDE.md` that is true.

| Switch | What it does |
|---|---|
| `emptyByDay` | An empty check costs 1, at most 3 a day, 4 after days with nothing at all. |
| `energyTargets` | 120 from day 8. After that only weight, hunger and mood pull it down. |
| `rareLateRise` | A late morning needs real debt or an almost empty day, and comes about twice a run. |
| `warmBalance` | Warmth settles at a level set by the cold, the walls, the fire, clothes, wet and wind, and moves there by the hour. |
| `willToStay` | Low morale, hunger, cold, stress and time alone wear at will every night, and time alone weighs more as the weeks go. Routine comforts give back at most 2 a day. |
| `toothCure` | The tooth card always comes. Pull it, or the poultice works in five days. Leave it, and he asks again. |
| `siegeEnds` | A quiet night costs nothing. Two of them, or a finished cache, end the siege. |
| `rotNeedsReal` | A day only counts towards Rot Streak when 4 meat or more is thrown out. |
| `slipByHour` | The risk of a fall goes by the time spent outside, not by the click. |
| `lastOneStanding` | With all nine rivals gone, a call or a medical pull is the win it should be (A10). |
| `rivalDays` | *Sir, 11 July.* They leave from day 4 on, the last three between day 20 and 30. |
| `bearTree` | *Sir, 11 July.* Out with the mace and nothing there: back in, look for it, or shout. His odds. |
| `goodDays` | *Sir, 11 July.* Good conditions: On a roll (meat three days running), Walls at last (real shelter after a scare). |
| `fearAtDusk` | *Sir, 11 July.* While Night Fright lasts, nightfall brings his fear in words. |
| `killSiteGuests` | *Sir, 10 July.* Something may be at the kill when you walk back. Bears and wolves send you home. |
| `zeroMorale` | *Sir, 11 July.* Two days at nothing, and he stops in the middle of the day and does something else. |
| `coldFromRain` | *Sir, 11 July.* Hours in the rain: a shivering night, a little weight, perhaps a cold for 4 or 5 days. |
| `gearWears` | Boots and the axe handle can give out inside a 25-day run. Without hide, snare wire and a strip of tarp will mend a boot. |
| `smallAsks` | He counts his line and wire after a loss, big tracks don't suggest a snare, racks say what they hold, ice fishing ends in a card. |

`npm run shape` plays 150 runs, prints them day by day, and ends in a **report card**: every target from section 7, what was measured, and `ok` or `OFF`. *Measured*, same seeds:

| | First-timer before | with patch | Good player before | with patch |
|---|---|---|---|---|
| **Targets met** | **8 of 36** | **29 of 41** | **6 of 36** | **28 of 41** |
| Medics end it | 96% | 32% | 90% | 41% |
| He breaks and calls | 0% | 37% | 0% | 19% |
| Another tap-out | 3% | 8% | 5% | 5% |
| Wins | 1% | 23% | 5% | 35% |
| Ever wavers | 1% | 87% | 0% | 87% |
| Morale, day 8 / 16 | 2 / 2 | 65 / 34 | 12 / 0 | 81 / 55 |
| Most energy, day 12 | 53 | 99 | 52 | 98 |
| Warmth, middle of day 16 | 9 | 64 | 4 | 68 |
| Late mornings in a run | 13.0 | 2.0 | 13.4 | 2.1 |
| Days with a sprain | 26% | 17% | 30% | 21% |

(First-timer is `--persona competent`, good player is `--persona skilled`, "before" is `--before`. A second set of seeds, `--prefix two`, gives 27 and 30 of 41. The patched rules pass 193 tests, still match the original game move for move in v12 mode, and ran 100 long runs without getting stuck.)

**What it does not fix.** Winning is still too easy for a first-timer. His morale still sinks too low after day 18, and a good player's is still a little too high before day 14. Text, cards and the screen haven't changed. That is stages 2 to 8, and because new cards move every number, the last tuning comes after them, in stage 9.

---

## 7. The targets

These come from the curves Sir approved in July, adjusted to a 20 to 30 day run. They are built into `npm run shape`: tune until the report card says `ok` for both players on two sets of seeds. If you change a target, change it in both places and say why in `FOR-SIR.md`.

| | First-timer | Good player |
|---|---|---|
| Wins | 5 to 10% | 20 to 30% |
| He breaks and calls, share of losses | 30 to 45% | 25 to 40% |
| Medics, share of losses | 40 to 55% | 40 to 55% |
| Middle end day | 14 to 19 | 20 to 25 |

| Middle value on day | 4 | 8 | 12 | 16 | 20 | 24 |
|---|---|---|---|---|---|---|
| Most energy | 165+ | 100 to 118 | 92 to 110 | 84 to 102 | 76 to 95 | 70 to 90 |
| Morale | 70 to 90 | 55 to 75 | 45 to 65 | 35 to 60 | 30 to 55 | 25 to 55 |
| Warmth | 80 to 98 | 70 to 90 | 55 to 80 | 42 to 66 | 38 to 62 | 35 to 60 |
| Will (hidden) | 78 to 92 | 75 to 92 | 65 to 88 | 50 to 75 | 35 to 62 | 20 to 55 |
| Weight lost | 2 to 4% | 5 to 8% | 7 to 11% | 9 to 13% | 11 to 16% | 13 to 18% |

| Also in the report card | Target |
|---|---|
| Story choices | 1 to 2 a day, never more than 3 |
| Repeated lines in a run | under 15% |
| Late mornings in a run | 2 or fewer |
| Days with a sprain | 8 to 20% |
| Runs with an illness or injury story | 35 to 50%, a third of those can't be saved |
| Runs that take medium or big game | 35 to 50% |
| Lost with nobody left | never |

| Check these yourself | Target |
|---|---|
| Every card in the deck | seen in at least 5% of runs |
| Will under 20 | never without two warnings first |
| Killed by the North (bear, ice) | 3 to 12% of losses for a player who takes risks. The test players never go out to the bear, so they show none |
| Animals from lines, snares and net | about 1 a day before snow. That is Sir's number and it's right today. Leave it |
| Each earned kit item | moves wins by no more than a quarter either way |
| Season 6, good player | wins 3 to 8% |

**How to get there.** One family at a time, in this order: food, then warmth, then energy, then morale, then will. Set plain numbers, never a multiplier on a multiplier: that is how this game broke twice. After each change run both players and write one line in `docs/BALANCE.md`: what, from, to, what moved. Before you turn a number, look for a rule that never ends, never starts, or runs once per click. Almost every problem found in December was one of those three, not a wrong number.

**The mind, as it should be felt.** Will has four states and the player never sees a number:

| State | Will | What the player notices |
|---|---|---|
| Steady | 60+ | Nothing. He hums at the woodpile. |
| Wavering | 35 to 59 | Shoulders drop. Thoughts turn home. The phone's green light is on, on the crate. First promise: *"If I'm still meatless by day 14, that's it."* |
| Cracking | 15 to 34 | He stops mid-job and stands there. The camera sits closer. The music loses its melody. The light blinks. He may refuse one job. |
| Breaking | under 15 | The phone is in his hand at night. You can put it down. Once, something in him refuses: "Not like this. Not today." |
| Zero | 0 | He calls. You didn't press anything. |

---

## 8. The look

### 8.1 The bar

A hand-inked field map that came alive. Flat shapes, a darker edge, one soft shadow, paper grain over everything. Calm. If a stranger pauses the game at any moment, the picture should be worth keeping.

### 8.2 The world shows its own weather

Five states, driven by the run, never by the day number. Blend over a day.

| State | Starts when | What you see |
|---|---|---|
| Autumn | day 1 | No snow at all. Dry grass, sedge and birch in rust and gold (mix fire into grass, 10 to 35%). Leaves drift. Berries bright on the bushes. |
| Late autumn | noon at 6 °C or less | Bare birches, brown grass, low fog at dawn. |
| Frost | first noon or night at 0 °C or less | White edges on grass, tarp and logs until mid-morning. His breath shows. A thin skin of ice in the shallows. |
| First snow | the run's `winter` switches on | A scene of its own. Then white ground, boughs dusted, the lake grey and closing from the shore. |
| Deep winter | 5 days after | Snow to the logs, loaded boughs that let go now and then, the lake white, drifts against the walls, blue shadows. |

**Light by the hour.** Dawn: low, pink-grey, long shadows. Noon: flat and pale. The last hour: the warmest light in the game. Night: properly dark. The fire is what you see by: a flickering pool about 4 metres wide, light on his face, on the logs, on the underside of the boughs. Moon by its phase. Stars when clear. Northern lights on the awe night and now and then.

**Weather.** Rain you can see hitting the lake and running off the roof. Wind in the treetops, by strength. Fog. A storm that bends things. Snow falling at three depths.

### 8.3 The man

He is the weakest thing in the game: a red box on one leg with no arms (`screens-now/08`). Everything else is drawn better than the person you are supposed to care about. **Redraw him from nothing.** Same flat inked style, about 210 px tall on the 1600 x 900 stage, seen from the side and three-quarters.

- Boots, wool trousers, red parka with a pale fur hood, dark beanie, brown beard. Two legs, two arms, hands that hold things. A face with a nose, an eye, a brow. He looks where he's going.
- Built as joints (hips, knees, ankles, shoulders, elbows, neck), so every pose comes from one body. A real walk: heel, toe, arms, a small rise and fall. Slower and leaning when he carries. A limp when he's hurt.
- **Poses:** stand, walk, carry logs, carry on the back, haul, chop, saw, dig, kneel and work (snares, fire, moss), set stones, fish from the rock, jig through the ice, draw a bow, drink, eat from the pot, sit by the fire, write, play the flute, talk to the camera crate, hold out a hand to Betty, wrap arms and shiver, sit with his head down, hold the phone, go down on his knees.
- **He changes.** The beard grows from day 4. The parka hangs looser as the weight goes. The jacket or the rain shell is on or off as you chose. Wet looks darker. Snow sits on his shoulders. Under morale 30 his head is down and he walks slower. Above 70 he looks up.
- He walks to what you click, does it with the right tool for 1 to 2 seconds, and what he made is there afterwards.

### 8.4 The rest of the cast

Draw them all in the same hand, each with an idle, a move and one habit: **the marten** (peeks, half dances, vanishes), **Roger** (same snag every morning, tilts his head), **Betty** (treeline, then the woodpile, then his hand), wolverine, fox, hare (freezes, then bolts), grouse, duck, beaver, squirrel, deer, moose, wolves (eyes at the edge of the light, no more), the grizzly (a shape bigger than the firelight). Also Kerry, a medic, Mara, the boat and the helicopter.

### 8.5 Camp tells the story

Everything you own is in the picture and matches the numbers: how high the woodpile is, meat on the rack, smoke while it smokes, the cache whole or torn open, moss in the walls, the tally post with real marks, tools on the stump, the chair, the flute, hides drying. Something broken in the night is broken in the picture. By day 20 you can read the whole run by looking.

### 8.6 Ten moments that must land

Each gets its own picture, its own sound and its own line. No panels on screen while it plays, 4 to 12 seconds, skippable, once a run.

1. The boat leaves and the quiet arrives.
2. The first fire catches.
3. The first night on the bare tarp.
4. The first fish, or the first hare.
5. First frost on the tarp.
6. HEY BEAR.
7. Betty lands on his hand.
8. First snow. The sound drops out of the world.
9. The night he picks up the phone and puts it down.
10. The motor.

---

## 9. The screen

One layout engine, three shapes. The picture is always the biggest thing. No panel ever covers him, the fire or what he's working on. Nothing scrolls except the action list.

**Wide (16:9, the Windows app).** The stage fills the window.
- Top left: day and hour, large. Under it weather and temperature, and a thin line of daylight with dusk marked.
- Top middle: Camp, Shore, Woods, with the walking time.
- Top right: rivals left, the phone, one menu button (sound, settings, keys and credits all inside it).
- Left: seven slim bars, each an icon and a line. The number shows when you point at it or when it's low. "180/180" becomes "180". Under them, the condition icons.
- Right: what you can do here and now. **Things you can't do are folded away** under "Not now (6)", with the reason next to each. Half of today's list is grey.
- Bottom middle: the last line of the story. It fades after a few seconds.
- One row of small pictures with counts for what you own. Point or tap for the name and what it's for.

**Tall (Sir's screen, 1080 x 1920).** The whole height is used, nothing under 18 px.
- Top 52%: the picture, cropped to about 4:3.8 and following him, day and rivals over it.
- Then the bars in two rows, the condition icons, what you own.
- Bottom 32%: actions in two columns, buttons at least 64 px high, places as three wide tabs.
- Cards open over the lower half, so the picture stays visible above them.

**Phone (390 x 844).** The tall layout in one column, text 16 px or more, buttons at least 44 px, no hover needed for anything. Sideways, the wide layout with bigger type.

**Always**
- An action shows its picture, its name, its time and its energy. Point at it and the energy bar shows what would be left.
- Icons are drawn, never emoji. A condition's words come from `modifiers.ts`. Good ones (On a roll, Walls at last, Betty's visits) look different from bad ones.
- Cards: a small picture at the top drawn from the scene, then the text, then 2 to 4 answers. Never the odds. A cost only when it's certain ("1 arrow").
- Every button answers within a tenth of a second. Everything works with mouse, touch or keys.
- Settings: music, camp sounds, voice, bigger text, subtitles for the voice, less motion, less flashing, tips on or off, full screen.

---

## 10. The writing

### 10.1 The voice

Dry, exact, close. Second person, present tense, short. One true detail beats three pretty ones. It never explains the feeling, it shows the thing that caused it. It is funny about once every four days, mostly thanks to the marten. No long dashes, no emojis, no "you feel a sense of".

| Not this | This |
|---|---|
| The toll of the weeks shows - max energy has slipped to 97. | The axe has put on weight since Tuesday. |
| Rot Streak - too much has gone bad too fast. | You smell it before you see it. That was three days of walking. |
| You are very lonely tonight. | You say goodnight to the camera. It's off. |
| It is genuinely hard to see the point this morning. | You lace one boot and sit there with the other in your hand. |
| Verdict: it works. | It stops. It looks at you for longer than you'd like. Then it turns round as if that had been the plan. |
| First time back here in 3 days. | Three days since you stood here. Your own tracks have filled in. |

### 10.2 How much

| Pool | Now | Need |
|---|---|---|
| Morning thoughts (by part of the run, by will, by what happened yesterday) | 54 | 160 |
| Dreams | 37 | 70 |
| Places, by weather, hour and season | 59 | 140 |
| Sit and watch | 40 | 70 |
| The marten and dry jokes | 10 | 35 |
| Each named trouble (Rot Streak, Bear Dread, Raider Siege, Wet Bedding, Night Fright and the rest) | 1 each | 6 each: starting, going on, going on too long, ending |
| Energy going down, waking late, a good stretch | 1 each | 8 each |
| Empty snare, empty line, empty net, caught hare, caught fish | 1 or 2 each | 10 each |
| Spoken thoughts | 90, recorded | keep |
| Story cards | 22 in the main deck, 33 in the page | 65 in one deck |

### 10.3 The rules a machine can check

- Every line carries when it may be used: days, season, weather, temperature, will, what has and hasn't happened. A line about weeks needs day 14. A line about Betty needs Betty.
- No line twice within 12 days. No opening word three mornings running.
- A morning is at most 60 words: one line about yesterday or the night, one about him, one about the day. Losses and gains are small icons under it, not sentences. Today's average is 170.
- One test plays 200 runs and fails on: a repeat inside 12 days, "he" or "his" meaning the player, an emoji, a long dash, a fact that isn't true in that run, a number with a decimal.

---

## 11. The story deck

One engine, one deck: merge the 22 core cards with the page's 33. Deal on waking, on arriving somewhere, after a job, at dusk and in the night. At most 3 a day, at least 3 hours apart, never two heavy ones in a day. A chore never becomes a card. Every choice nudges who he turns out to be (proud or humble, bold or careful, hard or tender, practical or spiritual), and the ending names it.

**The model for all of them is Sir's own bear.** Keep it exactly: stay inside and do nothing, or yell HEY BEAR, or go out with the mace. Yelling nearly always works, except now and then it's a hungry mother with cubs. Going out: a quarter of the time it kills him before he sees it, half the time the mace works, a quarter he sees nothing and has to choose again: back inside, look around, or shout. The odds feel like folk knowledge, the coward's choice costs something inside, and death is really on the table. (The patch has the whole tree: `bearTree`.)

Fix the three that never appear: `stormPush`, `bloodTrailDusk`, `fox`. Then add these ten as written, and write the rest to the same standard. Effects are a starting point for the tuning in section 7.

**1. The pack.** *Night, day 6 on, once in 8 days.*
> Four of them, maybe five. You only ever see the eyes, and only when the fire jumps. Nobody out there is in a hurry.

- **Feed the fire till dawn** (careful). 4 firewood, short night, stress +6, will +2. *You feed it one stick at a time and count what's left. Somewhere near five the eyes are just gone. You never heard them leave.*
- **Trust the walls** (humble). With a hut or better, 75%: stress +8. *They go round you twice, like water round a stone. In the morning there are only the tracks.* Otherwise the rack is torn or 3 meat is gone, stress +14, will -6. *One of them tries the rack. You lie there and listen to wood being taken apart.*
- **Go out banging the pot** (bold). 80%: morale +6, will +4. *You come out of the dark like something that has lost its mind, which isn't far off. They go.* 20%: stress +10, Night Fright. *They go. One stops at the trees and looks back, and that's the one you'll remember.*

**2. The hung tree.** *Woods, while felling, day 3 on, once.*
> The spruce goes over and doesn't come down. It hangs in its neighbour's arms with all its weight waiting for a reason.

- **Walk away from it** (careful). *A whole tree, and you leave it there. Your father would have nodded.* Morale +2.
- **Cut the one that's holding it** (bold). 65%: +8 logs. *Both of them, at once, with a sound you feel in your teeth.* 25%: a hurt wrist. 10%: the axe handle breaks. *It lands where you were standing a second ago. So does the axe.*
- **Lever it off with a pole** (practical). One hour. 85%: +4 logs. *It takes an hour and most of your swearing.* 15%: nothing.

**3. Smoke in the hut.** *Winter night, fire inside, new snow, once.*
> You wake with a headache and the wrong kind of warm. The smoke hole is under a foot of snow.

- **Crawl out, now** (careful). Warmth -25. *You lie in the snow in your socks and breathe like it's food.*
- **Put the fire out first** (practical). 80%: fire out, warmth -15. 20%: health -15. *You remember the fire going out. You don't remember lying down.*
- **Kick the roof through** (bold). Roof torn, safe. *Cold and stars come in through the same hole. Best thing you've ever broken.*

**4. What you weigh.** *First still water after losing a tenth of your weight, once.*
> The water is flat enough to show you. It takes a second to work out who that is.

- **Look properly** (hard). Will +3, morale -4. *Collarbones. A beard that belongs to somebody's uncle. You look until it's you again.*
- **Put your hand through it** (tender). *You fill the pot. You came for water.*
- **"You look terrible."** (humour). Morale +4. *He agrees.*

**5. One smoke fewer.** *Clear morning after a rival leaves, up to twice.*
> Yesterday there were {n+1} threads of smoke down the lake. You count them twice. {n}.

- **Raise a hand to whoever it was** (tender). Will +3, morale -2. *It feels stupid for about a second.*
- **Good** (hard). Will +2, morale -3. *Good, you think. Then you have to stand there next to having thought it.*
- **Count the ones still burning** (practical). Morale +3. *{n} people who haven't quit either. It makes the lake feel lived in.*

**6. The good hour.** *Fed, warm, stress under 35, calm weather, day 5 on, once in 8 days.*
> Nothing is wrong. You go through the list twice, and nothing is wrong.

- **Sit in it** (humble). One hour. Morale +10, will +3, stress -10. *Boots off, back against the log. You let it be an afternoon.*
- **Use it** (practical). The next outdoor job costs half. *Good light, dry hands. You get two jobs out of one.*
- **Write it down** (tender). Morale +6. *Dear Mara. Today was good. I wanted somebody to know.*

**7. The red light.** *After three or more talks to the camera, day 8 on, once.*
> The red light isn't on. You check. It hasn't been on since Tuesday.

- **Laugh** (humour). Morale +8, stress -6. *You laugh until it hurts somewhere, and it's a while before you stop.*
- **Say it all again** (tender). One hour. Will +5. *It comes out shorter the second time. Truer, too.*
- **Leave it off** (hard). Stress -4, no camera for two days. *For two days nobody is watching. You're not sure who that was for.*

**8. The red ones.** *Foraging, days 2 to 8, once.*
> They look like the ones in the book. Mostly.

- **Eat a handful** (bold). 70%: food +12. *Sour, then sweet. You wait to die. You don't.* 30%: a sick day. *The book had a second page.*
- **Eat one and wait** (practical). 45 minutes, food +8 and better foraging from now on. *Nothing happens, slowly. Then you go back for the rest.*
- **Leave them** (careful). *You'll wonder about them on day nineteen.*

**9. Something Mum said.** *Betty is tame, will wavering, once.*
> Betty is on the woodpile with her head on one side. Mum's bird book says they remember faces. It doesn't say for how long.

- **Give her the good piece** (tender). 1 meat, will +4. *She takes it from your fingers, very politely, and wipes her beak on your sleeve.*
- **Tell her how it's going** (humble). Stress -8. *She's a good listener. She's here for the meat, but so was everyone at your cousin's wedding.*
- **Not today** (practical). *She stays anyway. You pretend not to notice.*

**10. The count.** *Winter, food for two days or less, once.*
> You lay it all out on the tarp. It doesn't take long.

- **Eat properly tonight** (bold). Uses 2 meals, energy up tomorrow, will +2. *One night like a person. Tomorrow can look after itself.*
- **Cut everything in half** (careful). Food lasts twice as long, most energy -10 for 3 days. *Half of not much. You chew it for a long time.*
- **Set one piece aside** (spiritual). 1 meat, will +4. *You leave it on the flat stone by the trees. For what, you couldn't say. In the morning it's gone, and somehow that helps.*

---

## 12. The endings

These are what people will talk about. Full scenes with the panels gone, drawn in the same hand, slow. Text appears a line at a time and a click finishes the line. Boat on open water, helicopter over ice (A4).

### 12.1 You won

1. **First light.** The camp as you built it, him asleep. Far off, a motor (or rotors). He sits up. *"The medics. They come every week or so."*
2. **The check.** The medic walks up. *"Morning, Dan. Sit down for me."* Kerry steps off behind him, in a red parka. Her recorded lines: *"This one is not a check, Dan. Well, it is. You pass."* Then: *"The last of the others went home a few days ago. You are the only one left out here. You won."* He doesn't move for three full seconds. Nothing plays.
   **If he had called, or was being pulled (A10):** he is packed and sitting by the cold fire when the boat comes. He starts to say sorry. Kerry goes straight to her second line. This is the best ending in the game. Give it the most care.
3. **Mara.** Out of the boat before it stops, or running bent under the rotors, in a float coat far too big for her. *"Hey, you. You look terrible."* Then: *"I said come home skinny and rich. You did both."* They hold on. The music comes back here, the first time in the run it plays its whole melody.
4. **Showing them.** Pick what to show her first: only things that exist in this camp. Each has its own small scene and line.
5. **The last look**, then leaving. The lake from above, the flyover one last time, your camp a dot. *"Every one of them home."*

### 12.2 You called, or he did

1. **The call.** Night or dawn, the phone's light on his face. If he broke, you never pressed anything: the camera drifts in, his thumb is already moving, and the words name what broke him (the cold, the hunger, the ankle, the marten, the quiet). Never Mara.
2. **The morning after.** The longest one. He walks through his own camp and touches three or four things that are really there, picked by what mattered in this run: the wall he finished in the storm, the tally post and how many marks, the arrow he never fired, Betty's perch, the empty rack. One line each. If it fits him, a long breath, or tears. Sir asked for both.
3. **The motor.** Wait at the shore, wait by the fire, or walk the trapline one last time. Three different short scenes, not one.
4. **"Why?"** They ask kindly. The answers come from this run. "Nothing" is one of them.
5. **The last look.** Choose from what's there. A real sentence for each.
6. **Pulling away.** If others are still in: *"A thread of smoke, maybe two, a long way down the shore."*
7. **The call home.** Mara picks up. Your parents, if you wrote to them.

### 12.3 The medics, and the North

- **Pulled:** they find him by the fire. Someone puts a hand on his shoulder. Then from 12.2, step 2.
- **An illness that can't be saved:** Sir's own ritual. He picks up the phone and puts it down. Another day, again. The third time he goes down crying, and there is one thing left to press. The rule is there. The words and the picture aren't.
- **Collapsed:** the world goes in pieces, then nothing, then a hospital ceiling and somebody asking his name. The text exists. Draw it, and end on the call home.
- **Killed:** eight seconds. White, silence. Then days later, the crew walking into a camp where everything is where you left it, and Betty on the woodpile, waiting.

### 12.4 The end card

One picture of your camp on its last evening, the day in big numbers, one sentence about who he turned out to be (*"He was a careful man, and it nearly worked."* This is the one place "he" is right). Then the six-months-later text, every fact in it true, then the run told in up to eight moments, then the numbers folded away. Buttons: **Again**, and **Save this picture**, which makes a shareable image.

---

## 13. The first ten minutes

- Opening the game: the lake at dusk, wind, the title, three words: *Begin*, *Continue*, *Settings*. Nothing else. From the second run, *Begin* opens the pack: the standard ten, and what you have earned. After a win it also offers the season.
- First run only, 40 seconds, skippable: **the night before.** The ten things on the kitchen table. Mum's voice on the answering machine and Mara's note, both already written and recorded. Then the walk-in as it is now, redrawn: the boat leaving, the pack the size of a fridge, why he picks the spot.
- A stranger must learn four things without a tutorial: you click things in the picture, everything costs time and energy, the bars fall, the phone ends it. Four short tips do that today. Keep them, one at a time, each only when it's true.
- By minute 3 he has a fire. By minute 6 he has caught something or built something. By minute 10 night has fallen once.

---

## 14. Sound

- **Music.** The slow guitar and the drone the game already makes in code. It thins as the cold grows and as he does: full in autumn, no melody when he's cracking, almost nothing in deep winter. It rises only for the ten moments and the end.
- **Places.** Water on stones, wind in needles, the fire by its size. Rain on a tarp is not rain on logs.
- **His steps.** Stones, moss, wet leaves, and above all snow. Sir asked for it in July: "In the soothing sound accompinying him at each step while pushing down snow".
- **Silence is an instrument.** Birds stop before a storm or a predator. After the first snow everything drops for a day.
- **Signature sounds:** the loon at dusk (once every few days, or it stops being special), the ice singing at night, wolves far off, the axe, the ferro rod, the phone's two rings.
- **Voice** over everything, music dips 6 dB under it. Volume steps even across places. Nothing clips. Nothing plays before the first click.
- Every action has a sound that starts with the movement, not after it.

---

## 15. Under the hood

- **Keep the core.** Rules in `packages/core`, words in `packages/content`, screen in the page. The screen never decides anything.
- **Take the page apart.** `game.html` is 1,536 lines with the leftovers of two older versions in it. Move it to `apps/one-winter/src/` in TypeScript: scene, figure, animals, weather, light, screen, sound, story, endings. Reuse the good drawing code. Bring over `session.ts`, `saves.ts` and the voice files, then delete `apps/game`. It lives on in tag `v1.0.0-rc.8`.
- **Three builds from one source.** One HTML file with everything inside it, voice included, that runs by double-clicking, offline. A page for a browser link. The Windows `.exe`, which GitHub already makes on every push to `main`.
- **Fast.** Playable within 2 seconds. 60 frames a second at 1920 x 1080 on a five-year-old laptop, 30 on a mid phone. Drawing the ground happens once per state, not per frame. No pause over a tenth of a second when a day turns.
- **Safe.** Old saves load, or say plainly that they can't. A run survives closing the window at any moment, mid-card and mid-scene included. An error never leaves a blank screen.
- **Clean.** Delete `aud.png` and `bed1.png` to `bed4.png` if they're there: they are old screenshots, 8 MB. Update `README.md`, `CLAUDE.md`, `docs/STATUS.md`, and add your decisions to `docs/DECISIONS.md` in the same style.
- **Version 3.0.0.** No more "-ow".

---

## 16. The order of work

Commit after each stage and write one paragraph in `PROGRESS.md`: done, checked how, next. If your memory runs out, start again from that file. Do not begin a stage while the one before it is red.

| Stage | What | Done when |
|---|---|---|
| 1 | Set up. Patch on, tests green, numbers match section 2, this brief copied to `docs/plan/`. Play it. | You have written down ten things you would change as a player. |
| 2 | Every A bug (6.1). | A test for each, and pictures before and after. |
| 3 | Take the page apart (15). Nothing looks different yet. | Same pictures as before, same behaviour, all tests green. |
| 4 | The man, the light, the seasons (8.2, 8.3). | A picture of every pose, and of each place in all five seasons at four hours. You have looked at every one. |
| 5 | The screen in three shapes (9). | Pictures at 1600x900, 1366x768, 1080x1920, 390x844 and 844x390 with nothing overlapping, cut off or too small. |
| 6 | The lost things back (6.3) and the animals (8.4). | Each seen working in a real run. |
| 7 | One deck, dealt all day, 65 cards, outcomes on cards (11). | Every card seen, every outcome seen, nothing stuck. |
| 8 | The writing (10). | The text test passes on 200 runs. Then read one whole run aloud and rewrite what sounds like a machine. |
| 9 | The numbers (7). | The report card says `ok` on at least 38 of 41 rows, the four about endings included, for both players, on two sets of seeds. |
| 10 | The ten moments, the endings, the opening (8.6, 12, 13). | All five kinds of ending recorded start to finish. |
| 11 | Sound (14). | Each place, weather and moment checked. No clipping, no gaps, no pile-up after an hour. |
| 12 | Polish. Three full runs by hand with real clicks, on wide, tall and phone. | You fixed everything you winced at. |
| 13 | Ship (18). | Section 17 is all ticks. |

**If you must cut, cut from the bottom of this list, never the top:** 1. the A bugs, 2. the numbers and the mind, 3. the man, 4. the tall screen, 5. the endings, 6. cards and text, 7. voice, 8. seasons, 9. animals, 10. everything else. A smaller game that is finished beats a bigger one that isn't. Say plainly in `FOR-SIR.md` what was cut.

---

## 17. Finished means all of this

**It works**
- [ ] `npm run check` green. Parity 100% on 40 survivor and 12 competent runs.
- [ ] 200 runs through the real screen with real clicks: no errors, no stuck card, no blank picture.
- [ ] Close it and reopen it at 50 random moments. The run is exactly where it was.
- [ ] The single HTML file opens by double-click with the internet off.

**It plays**
- [ ] The report card: at least 38 of 41, the four about endings included, both players, two sets of seeds.
- [ ] He makes the call himself in real runs, and never without two warnings.
- [ ] Days 8 to 20 have at least one thing a day that isn't a chore.
- [ ] All 17 kit items, both shelter routes, all six seasons, all four winters played through.

**It looks and sounds finished**
- [ ] No snow before snow. No boat on ice. Nothing mentioned that didn't happen.
- [ ] The man has two legs, two arms, a face, and all his poses.
- [ ] Wide, tall and phone: nothing overlaps, nothing is cut off, everything can be read.
- [ ] The ten moments land. You would show number 8 to a friend.
- [ ] Dan's voice, Kerry, Mum and Mara are heard.

**It reads like one person wrote it**
- [ ] Under 15% repeats. No emoji, no long dash, no "Verdict:".
- [ ] A whole run read aloud, start to end, without wincing.

**A stranger gets it**
- [ ] No text about Sir, chats, versions or tests anywhere in the game.
- [ ] Someone who has never heard of the show knows after one minute what they are doing and how they could lose.

---

## 18. Hand over

1. `TAP-OUT-3.0.0.html`, the whole game in one file.
2. The Windows `TAP-OUT-3.0.0.exe`. Work on a branch. Merge to `main` only when section 17 is all ticks: GitHub then builds the exe and puts it on the project's release page, as with every version so far. Never push an old version number to `main`: that would overwrite its release. If your session can push but not merge, open the pull request and tell Sir the one button to press. If you can't push at all, say so plainly and hand over the single HTML file.
3. `docs/store/`: a new page text, ten new pictures from the finished game (the ones there show the old 3D version), a cover, and a 40 second film made from the ten moments. Prepared, not published.
4. `FOR-SIR.md`: what you decided for him, what you'd change if he says yes, what you cut.
5. One request for Sir in that message: make `main` the default branch on GitHub (Settings, General, Default branch), so nobody opens the old game by mistake again.
6. A message to Sir. He reads short, plain messages. No jargon, no version numbers beyond the one, under 120 words: what's new that he'll notice, what isn't perfect, and the one thing to click.

---

## 19. Decided for you, Sir. Change any line

1. **Name on screen:** TAP / OUT, with "One Winter" under it, as now.
2. **The base is the November game**, not a rewrite from zero. A new AI starting blind would lose six months of your decisions.
3. **Winning is rare:** about 1 in 15 for a new player, 1 in 4 once you're good.
4. **He can call it himself.** You asked for this on 8 July. It is the point of the game.
5. **Wolves are seen only as eyes.** Never fought, never hunted.
6. **The fox can be hunted.** Your notes said both. The game says yes today, so it stays yes.
7. **The first run opens with the short kitchen scene**, once, skippable.
8. **English only** for 3.0.
9. **No store.** Pictures and text get made, nothing gets published.
10. **If everyone else has gone home, you can't lose any more.** Even if you had just pressed the button.
11. **Ten new story cards** are written out in section 11. Strike any you don't like.
12. **The end card can be saved as a picture,** to send to someone.
13. **The numbers behind your July asks are Claude's:** how much a good streak gives, how often something is at the kill, how likely a cold is. They sit together in `TUNING.asks`, so they're easy to change.
14. **Over 12 meat without a cache isn't forbidden, it's risky:** the rest lies on the ground, spoils faster and gets taken first.

**Parked. Do not build:** a second character, a Steam version, controller support, other languages, a log of all past men across runs, any online feature.

---

## 20. Sir's own words

When the brief is silent, these decide.

- "take out pop-ups informing player of stuff he cant know!!!!!!!"
- "These are all in the idea that events can cascade so unfortunately that the character reaches a certain point where you as a player just see him tap out without you the player choosing to."
- "To truly capture the essence of alone."
- "I want this to be a journey on each playthrough. Not just lots of stuff to read, but an actual landscape to explore, interact with and go through this persons story. Not just game the spreadsheet."
- "for these big events to be special, make a nice pop-up, saying about the animal, thanking its sacrifice if killed"
- "Especially regarding the pine marten, a few funny lines like these, rare but present go a very long way for the atmosphere."
- "And make the temperatura more liniar."
- "Being out in the rain more than 3-4 hours a day should lead to shivering at night"
- "my morale has been at 0 for over a week, but I see no consequences of it."
- "It is way too boring doing this from day 16 to day 50."
- "Not boring, not redundant, and experience. Choice. Consequence. Conquer."
- "Have character do more personal monologues about the days, what happened, the temperature of the day, how it feels, how his stomach does, his mind, all of it. Not all at once, but a bit each day. Set the setting through him very strongly."
- "Our strength is this personal alone dialogue and mood. Touch on it more."
- "I want beautiful cards to give a final definitation to the character, the longest ones."
- "3 or 4 actions and the day was done, unacceptable"
- "fuck the 3D, keep this look"
- "I want everything back fully"

---

## Appendix: if all you have is this file

First try `git clone https://github.com/CristianCosan/TAPOUT`. It is public. If that fails, ask for the zip once, then build from this brief and `CONTENT-BIBLE.md` in this order: the clock, weather and temperature; the body (energy, health, food, water, warmth, wet, weight); fire, water and food that rots; the three places and their jobs; builds as jobs; traps, lines, net; the hunt; the night, raids and predators; morale, stress and will with section 7's targets; the deck; illness and injury; endings; then sections 8 to 14. One seeded random source, rules apart from the screen, a bot from day one. The same section 17 applies.
