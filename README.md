# Keep Quiet

An episodic 8-bit horror game for phones held upright, built with Phaser 3.
By Sandbox Games.

Play: https://1963rcc.github.io/Project-Horror/
(once GitHub Pages is turned on for this repo: Settings → Pages → deploy from
the branch, root folder)

## Flow

Splash (studio logo) → Home → Level select → Episode N → "To be continued..." → Level select

Ten episodes; each unlocks when the previous one is finished (Settings → Dev mode unlocks all and
skips the story). The story is in `STORY.md`; design choices in `CREATIVE_NOTES.md`.

## Controls

The bottom quarter of the screen is the control zone: put a finger down and
drag in any direction to walk. Tap things near you to inspect them. Tap the
letter at the top-left to reread it.

## Run locally

No build step:

```
python3 -m http.server 8000
```

then open http://localhost:8000.

## Releasing

Before each push, run:

```
python3 tools/release.py
```

It stamps a new version on every code file (so phones never run a stale
cached copy) and updates `version.json`. On launch the page checks
`version.json` and reloads itself if it's out of date.

## Code layout

| Path | What it does |
| --- | --- |
| `index.html` | Page shell, title, IM Fell English font |
| `lib/phaser.min.js` | Phaser 3.90.0, bundled (MIT) |
| `assets/sandbox-games-logo.svg` | Studio logo (splash only) |
| `src/main.js` | Creates the game; lists the scenes |
| `src/config.js` | Tunable numbers: movement, camera, controls, indicator |
| `src/core/` | Screen sizing (`display.js`), saves (`storage.js`), haptics |
| `src/audio/Sound.js` | All sound, synthesised with Web Audio; mute |
| `src/ui/` | Buttons, icons, panels (`widgets.js`), typewriter `TextBox.js` |
| `src/scenes/` | Splash, Background (parallax night), Home, LevelSelect |
| `src/gfx/` | Generated art: night scene, props, player, panel |
| `src/levels/LevelScene.js` | Shared level machinery: flashlight, props, triggers, pause, ending |
| `src/levels/mechanics.js` | The Listener, noise, hiding, throwing, knocking, battery, followers |
| `src/levels/index.js` | The list of episodes |
| `src/levels/levelN/` | Each episode's map and story (1-10) |
| `src/entities/`, `src/input/`, `src/world/`, `src/util/` | Movement, touch controls, droplet indicator, camera, maze |

## Adding an episode

1. Copy an existing `src/levels/levelN/` folder; draw a new map and write `buildLevel()`.
2. Add it to `src/levels/index.js` (and raise `LEVEL_COUNT` if needed).
3. Run `python3 tools/release.py` before pushing.

See `CREATIVE_NOTES.md` for Level 1's story and design choices.
