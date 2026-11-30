import { getDisplay, useDesignUnits, DESIGN_WIDTH } from '../core/display.js?v=20261129235954';
import { BackgroundScene } from './BackgroundScene.js?v=20261129235954';
import { Sound } from '../audio/Sound.js?v=20261129235954';

// Studio logo on black. Plays once per launch:
// 0.3s black -> logo fades in (0.8s) -> holds (1.0s) -> logo and black
// fade out together (0.7s) while Home is already running underneath.
// Tap anywhere to skip straight to the crossfade.
const T = { black: 300, fadeIn: 800, hold: 1000, crossfade: 700 };

export class SplashScene extends Phaser.Scene {
  constructor() {
    super('Splash');
  }

  preload() {
    const d = getDisplay();
    // Rasterise the SVG at the exact on-screen size: crisp, no scaling.
    this.logoPx = Math.round(d.canvasW * 0.7);
    this.load.svg('logo', 'assets/sandbox-games-logo.svg', {
      width: this.logoPx,
      height: Math.round(this.logoPx * (94 / 804.7)),
    });
  }

  create() {
    const d = getDisplay();
    useDesignUnits(this.cameras.main);
    const W = DESIGN_WIDTH;
    const H = d.designH;

    // Preload Home's assets now: the background art is generated here.
    BackgroundScene.buildTextures(this);

    this.black = this.add.rectangle(0, 0, W, H, 0x000000).setOrigin(0);
    this.logo = this.add.image(W / 2, H / 2, 'logo').setScale(1 / d.ui).setAlpha(0);

    this.done = false;
    this.time.delayedCall(T.black, () => {
      this.tweens.add({ targets: this.logo, alpha: 1, duration: T.fadeIn, ease: 'Cubic.easeOut' });
    });
    this.timer = this.time.delayedCall(T.black + T.fadeIn + T.hold, () => this.crossfade());

    this.input.once('pointerdown', () => {
      Sound.unlock();
      this.crossfade();
    });
  }

  crossfade() {
    if (this.done) return;
    this.done = true;
    this.timer.remove(false);
    // Start Home (and its background) underneath, then fade the splash
    // away on top of it: one smooth crossfade, no flash.
    this.scene.launch('Background');
    this.scene.launch('Home', { fromSplash: true });
    this.scene.bringToTop();
    this.tweens.killTweensOf(this.logo);
    this.tweens.add({
      targets: [this.logo, this.black],
      alpha: 0,
      duration: T.crossfade,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.textures.remove('logo'); // the logo lives only here
        this.scene.stop();
      },
    });
  }
}
