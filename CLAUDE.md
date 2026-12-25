# TAP / OUT · One Winter

A run-based survival game for Windows and the browser. You are Dan Brandt, one of ten people dropped on
a northern lake as autumn turns to a -20 °C winter. Last one in wins. What beats you is mostly your own head.

**The plan is `TAP-OUT-MASTER-BRIEF.md`**, in the kit this came with. Copy it to `docs/plan/` if it isn't
there yet. Its house rules are law. Where an older file in this repository disagrees with it, the brief wins.
Every decision is dated in `docs/DECISIONS.md`, and the newest wins. Where the work stands is in `PROGRESS.md`.

## Hard rules

- Never edit `legacy/` or `docs/reference/`. A test pins the v12 file's hash.
- Rules live in `packages/core`, words in `packages/content`, and the page only draws. It never decides anything.
- The core is pure: no DOM, no `Math.random`, no `Date.now`, no timers. Lint enforces it.
- A change to a rule goes behind a switch in `packages/core/src/v12/rules.ts`, with a test. With every switch
  off the game must match `legacy/tap-out-v12.html` move for move (`npm run parity`).
- Don't change a rule the brief doesn't list. Write the idea in `FOR-SIR.md` and leave the game alone.
- Never add a quest, a daily goal, a ranked suggestion, or a cost for ignoring a tip.
- Mara can never drain his will, start a promise or a vow, or be the reason he quits.
- The player is "you". No emojis, no long dashes. Six colours. Side view. No 3D.
- Sir plays on a tall 1080 x 1920 screen. Look at every change there first.
- Every push to `main` builds a release named after the version in `package.json`. Never push an old number.

## Commands

```
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
npm run check        # lint, types, tests. Before every commit
npm run parity       # the port against the original game
npm run shape        # plays 150 runs, prints the shape of a run and a report card against the targets
npm run soak         # long random runs, looking for crashes and dead ends
npm run dev          # the page at http://localhost:5173, rebuilt on every change
npm run build        # apps/one-winter/dist: page/ (web and Windows) and TAP-OUT-<version>.html (one file, offline)
npm run shapes       # the built page in five sizes: nothing may overlap, be cut off or be too small
node scripts/play.cjs apps/one-winter/dist/page   # whole runs through the real screen, clicking what a player could click
node scripts/look.cjs apps/one-winter/dist/page <folder>   # ten pictures; look.cjs explains how to set any moment
npm run package:win  # the Windows .exe (GitHub does this on every push to main)
```

## Layout

```
legacy/                     v12, read-only
packages/core               the rules: v12's code, plus our switches (src/v12/rules.ts, tuning.ts, asks.ts)
packages/content            the words, the cast, the build jobs
packages/harness            test players, parity, soak, npm run shape
apps/one-winter             the game the player sees: small TypeScript files, style.css, fonts, recordings
apps/desktop                the Windows app around that page
docs/                       decisions, status, plan, store page
```
