# SEVEN LIES — every picture hides 7 lies

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/on1r1public/seven-lies-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/on1r1public/seven-lies-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

**Click a lie before the clock dies.** Two near-identical pictures stand side
by side; the right one tells exactly seven lies — a cat vanished, a lantern
changed colour, a clock lost its hands. Ring each difference on either
picture before the countdown ends.

## How it plays

- **6 scenes, 42 lies**: Lantern Market, The Clockmaker, Harbor at Dawn,
  Corner Bakery, Moon Garden, Star Observatory — 7 lies per picture,
  easy to expert, clocks from 150s down to 105s.
- **Combo table**: finds in a row pay x1/x2/x3/x4 (100–400 pts).
- **Priced hints**: WHISPER names the zone (50 pts), PULSE rings the area
  (120 pts), REVEAL marks the lie (300 pts). Pay points, buy certainty.
- **Mistakes cost**: a wrong click burns 5 seconds and breaks the combo;
  three strikes lose a heart. Clearing a scene banks a 5 pts/second time bonus.
- **Find log + ledger**: every find is logged with its points; the final
  ledger accounts for all 42 lies, accuracy, hints and hearts.
- Mouse or keyboard (arrows + Enter, Tab switches picture, H whispers, P pauses).
  Original canvas art and WebAudio blips; no assets, no network.

## Run it

Serve `game/` with any static server and open `index.html`, or open the file
directly in desktop Chrome. `?shot=play|levels|harbor|end` stages the four
screenshots; `?test=1` runs the in-browser self-test.

## Entry layout

- `main.ts` — Node 22 hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `game/` — the playable game (`index.html`, `src/main.js`, `src/scenes.js`,
  `src/levels.js`), static files only.
- `screenshots/` — four real renders of the game at 1280×720.
- `vendor/makefun-game.ts` — the kit library, unchanged.
- MIT licensed (see `LICENSE`).

Entered in make.fun's
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
