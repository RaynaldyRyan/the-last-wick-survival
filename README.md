# The Last Wick

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/RaynaldyRyan/the-last-wick-survival/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/RaynaldyRyan/the-last-wick-survival/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

A lantern-keeper survives in a flooded bioluminescent marsh. By day, gather reeds, resin and berries; craft ward-lanterns and a reed shelter, and cook berry stew. By night the antlered Mirehart stalks the marsh and recoils from ward-lantern light — burn scarce resin to flare the light, or save it. Watch your health and hunger, and count the nights you survive.

Played with keyboard and mouse in a desktop browser. The game is static files under `game/` and runs fully offline with no build step.

## How to play

- Move: WASD, arrow keys, or hold the mouse
- E: gather reeds, resin or berries
- Q: build a ward-lantern (4 reed + 2 resin)
- F: build a reed shelter (8 reed)
- C: cook berry stew (3 berries)
- R: eat
- B: burn 1 resin to flare lantern light

## Run it

Serve the game folder with any static file server and open `game/index.html`, or build the entry output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
