# Haunted House

A dark, 8-bit-style maze game built with Phaser 3, made for a phone held
vertically.

Play: https://1963rcc.github.io/Project-Horror/
(once GitHub Pages is turned on for this repo)

## Controls

The bottom quarter of the screen is the control zone. Put a finger down
anywhere in it and drag in any direction to walk that way. The further you
drag (up to the teardrop's limit), the faster he walks. Lift to stop.

## Run locally

No build step. Serve the folder with any static server:

```
python3 -m http.server 8000
```

then open http://localhost:8000.

## Code layout

| File | What it does |
| --- | --- |
| `index.html` | Page shell. Loads Phaser, then `src/main.js` |
| `lib/phaser.min.js` | Phaser 3.90.0, bundled (MIT license in `lib/PHASER-LICENSE.md`) |
| `src/main.js` | Creates the game; sizes it to the phone's screen |
| `src/config.js` | Tunable numbers: colours, speed, camera, controls, indicator look |
| `src/scenes/GameScene.js` | Puts everything together; camera; draw order |
| `src/maps/level1.js` | The maze, drawn as text (`#` wall, `.` floor, `S` start) |
| `src/world/TileMap.js` | Wall collision checks and wall-outline drawing |
| `src/entities/Player.js` | Player movement (acceleration, glide, bob, lean) and collision |
| `src/input/TouchControls.js` | Drag-to-walk control zone |
| `src/input/DropletIndicator.js` | The droplet-shaped touch indicator (screen-space overlay) |
| `src/world/FloatCamera.js` | Smoothly follows the player |
| `src/util/smooth.js` | Frame-rate-independent easing helpers |
| `src/gfx/textures.js` | Builds the player sprite and control panel at startup |

## Adding things later

- **New areas:** draw a new grid in `src/maps/` and load it in `GameScene`.
- **Objects:** add classes in `src/entities/` and use `DEPTH.objects` in `GameScene`.
- **Lighting:** `DEPTH.lighting` sits between the player and the control panel.
- **Sound:** load audio in a `preload()` method on `GameScene`.
