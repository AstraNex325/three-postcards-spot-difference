# Three Postcards — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/AstraNex325/three-postcards-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/AstraNex325/three-postcards-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Entered in the [make.fun bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![No dependencies](https://img.shields.io/badge/dependencies-none-blue)
![Canvas](https://img.shields.io/badge/rendering-canvas%202d-orange)
![Offline](https://img.shields.io/badge/plays-offline-purple)

Three places, two copies of each postcard, and a handful of sneaky
changes hiding in the right-hand picture. Circle them all before the
timer bar drains.

## The three postcards

1. **Alpine Village at Dawn** — 8 bold differences among chalets, pines,
   a clock tower, a hot-air balloon and a snowman.
2. **Night Market under Lanterns** — 11 differences among glowing
   stalls, bunting, bulb strings, browsing cats and crowds.
3. **Desert Oasis at Noon** — 14 subtle differences: nearby colours,
   small resizes, one coconut more or less, a flipped rug pattern.

Difficulty rises by subtlety, not just count. Difference kinds include
vanishing and appearing objects, colour changes, small shifts, resizes,
count changes (windows, apples, stall goods, coconuts…) and pattern
flips. Every scene is drawn procedurally on canvas from an element
list, layered background / midground / foreground, with 60+ small
elements per postcard to hide changes in. A seeded RNG makes every
puzzle reproducible.

## How to play

- Click or tap **either** picture to circle a change; found rings appear
  on both panels with a chime and a streak bonus.
- A wrong click costs **5 seconds**, shakes the postcards and breaks
  your streak.
- The **Hint** button rings the neighbourhood of one remaining change
  for 10 seconds (limited per postcard).
- Keyboard: arrow keys move the crosshair, **Tab** switches panel,
  **Enter**/**Space** marks. Shift slows the crosshair for fine aim.
- Each postcard ends with a stamp card (time, accuracy, time bonus,
  score); finish all three for the final tally. Run out of time and you
  may retry the same puzzle or reshuffle from the start.

Sound is synthesized with WebAudio — no audio files, no images, no
fonts, no network requests. The whole game is plain ES modules.

## Run it

Open `game/index.html` in any modern browser, or serve the folder:

```sh
python3 -m http.server 8080
# then visit localhost:8080/game/
```

Screenshot presets (deterministic): `game/index.html?shot=1` … `?shot=4`
with `&seed=postcards-1216`.

## Layout

```
game/index.html            shell + HUD
game/src/main.js           boot, level flow, state machine
game/src/scene-alpine.js   postcard 1 element list (picture as data)
game/src/scene-market.js   postcard 2 element list
game/src/scene-oasis.js    postcard 3 element list
game/src/paint.js          canvas painting of every element kind
game/src/differences.js    mutation kinds, fair picking, hit testing
game/src/input.js          mouse/touch + keyboard crosshair
game/src/hud.js            counter, timer bar, progress dots, banners
game/src/audio.js          WebAudio chimes, thuds, jingles
game/src/rng.js            seeded random
main.ts                    copies game/ + screenshots/, writes dossier.json
vendor/makefun-game.ts     vendored make.fun dossier library
screenshots/               1-alpine-dawn … 4-all-stamped
```

Verify the hand-in bundle locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
