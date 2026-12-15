# Pasar Pagi — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/wompkun/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/wompkun/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**5 scenes · 50 differences.** One dawn-to-dusk walk through a Nusantara
market town, drawn as dense layered SVG pictures. Every scene hides exactly
ten fair differences — something vanishes, changes colour, shifts, flips, or
appears — and each one has a name you will read in the found log:
*"the market cat slipped away · the bananas went back to green · …"*

| Scene | Where | Differences to watch for |
|---|---|---|
| 1 · Pasar Pagi | morning market stalls | the cat, the scales, the rooster, a hatching chick |
| 2 · Warung Kopi | coffee stall interior | the clock, the menu price, the radio antenna |
| 3 · Stasiun Kecil | little station, one train a day | the signal, the passenger, the porter cap |
| 4 · Pelabuhan Ikan | fish harbour at dawn | the sail, the gull, the leaping fish |
| 5 · Sawah Senja | rice terraces at dusk | the sinking sun, the buffalo bell, fireflies |

## How to play

- Click a difference in **either** picture. Found differences get a gold
  ring and a green check on **both** panels.
- The big counter shows how many are left; the timer bar drains as the
  scene clock runs. Later scenes give you less time in trickier light.
- Wrong click: **−5 seconds** and your streak resets. Streaks build a
  combo multiplier up to ×4; finishing early earns a time bonus.
- **Hint (H)** — three per scene, pulses a ring around one hiding place.
- Hover for a 2× **magnifier**. Keyboard: arrow keys move the lens,
  **Tab** switches picture, **Enter** guesses, **P** pause, **R** restart.
- Level chips 1–5 jump between scenes; the log names everything found.

## Run it

No build step, no network, no dependencies. Open `game/index.html` in a
desktop browser, or serve the folder:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand the entry in (copies `game/` + `screenshots/` to the output directory
and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Tests for the difference data and the scoring rules:

```sh
node --test tests/game.test.mjs
```

## Layout

- `game/src/scenes.js` — the five scenes and their fifty named differences
- `game/src/render.js` — each scene drawn as layered SVG from named objects;
  the right panel applies exactly the ten differences, nothing else
- `game/src/game.js` — pure rules: guesses, streaks, hints, timer, scoring
- `game/src/input.js` — click, magnifier, keyboard lens
- `game/src/shots.js` — deterministic `?shot=` states for screenshots
- `game/src/main.js` — HUD, markers, overlay, bootstrap
- `tools/shots.mjs` — headless-Chromium screenshot renderer
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in

Screenshots are real headless-Chromium renders of this game
(`?shot=cover|warung|sawah|win`), never edited.

---

---

<sub>Entered on [make.fun](https://make.fun/?ref=jk303ka9&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
