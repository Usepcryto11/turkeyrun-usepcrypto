# turkeyrun-usepcrypto

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Usepcryto11/turkeyrun-usepcrypto/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Usepcryto11/turkeyrun-usepcrypto/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Run** — an original turkey escape game. You are the turkey, and Thanksgiving is coming.
The farmer is chasing you with his net. Dodge the hay bales, the fences, the hot oven and the
swinging carving knife, grab corn to slow the farmer down, and run 1,500 metres from the
farmyard, through the barn and the kitchen, to the safety of the forest.

## How to play

- **Space / Up / click** — jump
- **Down** — duck under the carving knife
- **P** — pause, **M** — mute, **R** — restart
- 3 lives. Every hit lets the farmer close in; lose all 3 lives (or let him catch you) and you
  are Thanksgiving dinner. Reach the forest and you are free.

## Run it

```sh
npx serve game
```

Then open http://localhost:8080 in a desktop browser. No build step, no network: every file
the game loads lives under `game/`, and all art is drawn on canvas and all sound is
synthesized with WebAudio.

## Files

- `game/index.html` — the page, one canvas
- `game/src/config.js` — every tuning number and colour
- `game/src/world.js` — the rules: the turkey, the farmer, the obstacles, the stages
- `game/src/sprites.js` — all the art, drawn with canvas paths
- `game/src/render.js` — the title, play, paused, caught and escaped screens and the HUD
- `game/src/audio.js` — synthesized sound effects and music
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — the staged scenes behind `?shot=title|play|caught|escaped`
- `game/src/main.js` — boot and the game loop
- `screenshots/` — four real renders of the game

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
