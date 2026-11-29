# Haunted House

A small Phaser 3 web game, sized for a phone held vertically.
Tap anywhere and the square moves there.

## Play

Once GitHub Pages is on, the game is at:
https://1963rcc.github.io/Project-Horror/

## Run locally

No build step. Serve the folder with any static server, e.g.:

```
python3 -m http.server 8000
```

then open http://localhost:8000.

## Files

- `index.html` – page shell
- `lib/phaser.min.js` – Phaser 3.90.0, bundled so the game needs no CDN (MIT license in `lib/PHASER-LICENSE.md`)
- `src/main.js` – the game scene
