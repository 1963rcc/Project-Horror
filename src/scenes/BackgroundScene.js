import { getDisplay } from '../core/display.js?v=20261129092249';
import {
  BG_WIDTH, LOOP_SECONDS, LAYERS, BAT_FRAMES, PALETTE,
  paintSky, paintHills, paintMid, paintNear,
} from '../gfx/nightScene.js?v=20261129092249';

// The scrolling night scene behind Home and Level select. It runs as its
// own scene so it keeps scrolling while the menus change on top of it.
// It is put to sleep during levels and woken afterwards (it resumes where
// it left off).
export class BackgroundScene extends Phaser.Scene {
  constructor() {
    super('Background');
  }

  // Build the textures once (called from Splash so it's ready in advance).
  static buildTextures(scene) {
    if (scene.textures.exists('bg-sky')) return;
    const d = getDisplay();
    const h = Math.ceil(d.canvasH / (d.canvasW / BG_WIDTH));
    const nearest = (key) => scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    scene.textures.addCanvas('bg-sky', paintSky(h));
    const hills = paintHills(h);
    scene.textures.addCanvas('bg-hills', hills.canvas);
    scene.textures.addCanvas('bg-mid', paintMid(h));
    scene.textures.addCanvas('bg-near', paintNear(h));
    BAT_FRAMES.forEach((rows, i) => {
      const c = document.createElement('canvas');
      c.width = rows[0].length;
      c.height = rows.length;
      const ctx = c.getContext('2d');
      ctx.fillStyle = PALETTE.mid;
      rows.forEach((row, y) => [...row].forEach((ch, x) => ch === '#' && ctx.fillRect(x, y, 1, 1)));
      scene.textures.addCanvas(`bg-bat${i}`, c);
    });
    ['bg-sky', 'bg-hills', 'bg-mid', 'bg-near', 'bg-bat0', 'bg-bat1'].forEach(nearest);
  }

  create() {
    BackgroundScene.buildTextures(this);
    const d = getDisplay();
    const zoom = d.canvasW / BG_WIDTH;
    this.cameras.main.setOrigin(0, 0).setZoom(zoom).setBackgroundColor('#000000');
    const h = Math.ceil(d.canvasH / zoom);
    this.viewH = h;

    this.add.image(0, 0, 'bg-sky').setOrigin(0);
    this.layers = LAYERS.map((L) => ({
      sprite: this.add.tileSprite(0, 0, BG_WIDTH, h, L.key).setOrigin(0),
      width: L.width,
      speed: L.width / LOOP_SECONDS,
    }));
    // Bats go between the mid and near layers.
    this.bats = [0, 1, 2].map((i) => ({
      img: this.add.image(0, 0, 'bg-bat0').setOrigin(0.5).setDepth(1),
      phase: i * 2.1,
      speed: 14 + i * 5,
      x: BG_WIDTH * (0.3 + i * 0.45),
      y: h * (0.22 + i * 0.07),
    }));
    this.layers[2].sprite.setDepth(2);
    this.elapsed = this.registry.get('bgElapsed') || 0;
    this.update(0, 0);
  }

  update(time, delta) {
    const dt = Math.min(delta, 100) / 1000;
    this.elapsed = (this.elapsed + dt) % LOOP_SECONDS;
    this.registry.set('bgElapsed', this.elapsed);
    // Right-to-left: the texture offset increases over time.
    this.layers.forEach((L) => {
      L.sprite.tilePositionX = Math.floor((this.elapsed * L.speed) % L.width);
    });
    this.bats.forEach((b) => {
      b.phase += dt;
      b.x -= b.speed * dt;
      if (b.x < -10) {
        b.x = BG_WIDTH + 10 + Math.random() * 120;
        b.y = this.viewH * (0.15 + Math.random() * 0.3);
      }
      const frame = Math.floor(b.phase / 0.14) % 2;
      b.img.setTexture(`bg-bat${frame}`);
      b.img.setPosition(Math.round(b.x), Math.round(b.y + Math.sin(b.phase * 2.3) * 4));
    });
  }
}
