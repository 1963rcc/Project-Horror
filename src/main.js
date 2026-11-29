import { measureDisplay, fitContainer, requestRelayout } from './core/display.js?v=20261129192932';
import { SplashScene } from './scenes/SplashScene.js?v=20261129192932';
import { BackgroundScene } from './scenes/BackgroundScene.js?v=20261129192932';
import { HomeScene } from './scenes/HomeScene.js?v=20261129192932';
import { LevelSelectScene } from './scenes/LevelSelectScene.js?v=20261129192932';
import { Sound } from './audio/Sound.js?v=20261129192932';
import { LEVEL_SCENES } from './levels/index.js?v=20261129192932';

// Flow: Splash -> Home <-> Level select -> Level N -> Level select.
// To add a level: make a LevelScene subclass and list it in
// src/levels/index.js.
const scenes = [SplashScene, BackgroundScene, HomeScene, LevelSelectScene, ...Object.values(LEVEL_SCENES)];

async function start() {
  // Wait (briefly) for the menu font so text never renders in a fallback.
  try {
    await Promise.race([
      document.fonts.load('32px "IM Fell English"'),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch {
    /* fall back to Georgia */
  }

  const container = document.getElementById('game');
  fitContainer(container);
  const d = measureDisplay();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#000000',
    width: d.canvasW,
    height: d.canvasH,
    // Smooth text and logo; pixel-art textures opt in to nearest-neighbour.
    antialias: true,
    antialiasGL: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    input: { activePointers: 3 },
    // Run at the display's refresh rate (60, 90, 120 Hz...). No frame cap.
    fps: { limit: 0, smoothStep: true },
    scene: scenes,
  });
  window.__game = game; // handy for debugging in the console
  window.__kq = { Sound }; // lets automated playtests log sounds

  // Keep the game pinned to the visible area as Safari's toolbars
  // collapse/expand or the phone rotates.
  let timer = null;
  const onChange = () => {
    fitContainer(container);
    clearTimeout(timer);
    timer = setTimeout(() => {
      fitContainer(container);
      game.scale.refresh();
      requestRelayout(game);
    }, 250);
  };
  window.addEventListener('resize', onChange);
  window.addEventListener('orientationchange', onChange);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onChange);
    window.visualViewport.addEventListener('scroll', onChange);
  }
}

start();
