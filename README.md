# Spot the Difference — Meadow to Starlight

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/djaferoskaida445-collab/makefun-spot-the-difference-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/djaferoskaida445-collab/makefun-spot-the-difference-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A complete spot-the-difference game that plays offline in a desktop browser
from its own static files. Five procedurally drawn scenes — meadow morning,
village noon, harbor afternoon, forest dusk, starlight ridge — each with a
seeded set of well-separated differences: an element removed, recolored,
resized, moved, or the house windows lit/unlit. No external assets, no
network calls, no dependencies; all art is canvas code and all sound is
WebAudio chimes.

Entry for the [make.fun](https://make.fun) bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

## Run it

```bash
node serve.ts
# open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

## How to play

- Compare the **Original** and **Changed** pictures side by side and click
  (or tap) each difference on either picture. Found differences are ringed
  in green on both, and the big **Remaining** counter shows how many are
  still unfound.
- Keyboard: focus a picture, move the crosshair with arrow keys, press
  Enter to mark.
- **Hint** rings one unfound difference for 2.5 seconds, costing 75 points.
- Wrong clicks cost 25 points and one heart. Run out of hearts or time and
  the level fails; retry keeps your score.

| Level | Scene | Differences | Time | Hearts |
|------:|-------|------------:|-----:|-------:|
| 1 | Meadow Morning | 5 | 2:00 | 5 |
| 2 | Village Noon | 6 | 1:50 | 5 |
| 3 | Harbor Afternoon | 7 | 1:40 | 4 |
| 4 | Forest Dusk | 8 | 1:35 | 4 |
| 5 | Starlight Ridge | 9 | 1:30 | 3 |

Each find scores `100 + 25 × (level − 1) + 5 × floor(seconds left / 10)`;
finishing a level adds 5 points per second remaining.

## Layout

- `game/index.html`, `game/style.css` — the page and HUD shell.
- `game/src/logic.js` — seeded scene generation, difference placement,
  hit testing, scoring (DOM-free, tested by Node).
- `game/src/render.js` — canvas art for both pictures and the markers.
- `game/src/main.js` — levels, timer, hearts, hints, input, sound.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=meadow` …).
- `main.ts` + `vendor/makefun-game.ts` — hands `game/` and `screenshots/`
  in with a dossier, as the bounty kit prescribes.
- `screenshots/` — real browser captures, mid-level, markers showing.

## Test

```bash
node test.mjs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT — see `LICENSE`.
