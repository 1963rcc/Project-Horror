import { VIEW_WIDTH } from './config.js';
import { GameScene } from './scenes/GameScene.js';

// Match the game's shape to the screen so it fills a portrait phone with
// no bars. Clamped so desktop/landscape still gets a tall view.
const aspect = window.innerHeight / window.innerWidth;
const viewHeight = Math.round(VIEW_WIDTH * Phaser.Math.Clamp(aspect, 1.5, 2.4));

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#000000',
  width: VIEW_WIDTH,
  height: viewHeight,
  pixelArt: true, // nearest-neighbour scaling: crisp pixels, no blur
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: { activePointers: 2 },
  // Run at the display's refresh rate (60, 90, 120 Hz...). No frame cap.
  fps: { limit: 0, smoothStep: true },
  scene: [GameScene],
});
