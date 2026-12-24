# Emberfall Vale — Open World Adventure

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/m1651/makefun-best-open-world-game-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/m1651/makefun-best-open-world-game-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

A complete top-down open-world browser game, written from scratch in plain
JavaScript + Canvas. No libraries, no network, no assets — every tree, house,
castle, boat and note of music is drawn or synthesized in code.

Explore a valley several times larger than the screen: Emberfall Village,
Thornkeep Castle, Grainwind Mill, the Standing Stones, Whisperwood Forest,
Emberdeep Mine, Mirror Lake, Lantern Harbor, the Beacon Lighthouse, Sunwheat
Fields, the Glassdune Desert and the Crystal Shrine — connected by roads, a
river bridge, a horse cart and a sail boat.

## How to play

The Vale is dimming. Elder Mara asks you to:

1. **Speak with Elder Mara** in Emberfall Village.
2. **Collect 3 Sun Shards** (Grainwind Mill, Standing Stones, Sunwheat Fields).
3. **Light 2 beacons** (Thornkeep Castle and the Beacon Lighthouse).
4. **Wake the Crystal Shrine** across the river bridge to restore the dawn.

A golden dotted route, quest tracker, minimap and full map always show where
to go next. The whole quest takes about 5–10 minutes.

## Controls

| Key | Action |
| --- | --- |
| WASD / Arrow keys | Walk |
| Shift | Sprint (uses stamina) |
| E | Talk to NPCs · ride horse cart · sail boat · light beacons · wake shrine |
| M | Full map with landmarks and route |
| P / Esc | Pause |
| R | Restart |
| N | Toggle procedural music / sound |
| Mouse | Click to start, close the map, play again after victory |

## Features

- Large scrolling world (3600×2400) with meadow, forest, river, lake, beach,
  harbor, mountains, snow, desert and wheat-field biomes
- 12 labelled landmarks, road network, wooden bridge, collision for water,
  buildings and trees
- Animated hero and 5 named wandering NPCs with dialogue
- Horse cart for fast road travel and a sail boat for crossing Mirror Lake
- Multi-step main quest with objective marker, route line and progress HUD
- Minimap + full map overlay, location banners, day/night cycle, particles,
  cloud shadows, stamina/energy bars, title / pause / victory screens
- Procedural WebAudio music and chimes (starts on first input)

## Run locally

```sh
node serve.ts        # then open http://localhost:8080
node main.ts         # package game/ + screenshots/ + dossier.json into /output
                     # (or set MAKEFUN_OUTPUT_DIR)
```

Screenshot scenes: `?shot=cover`, `?shot=quest`, `?shot=map`, `?shot=victory`.
