import { CONTROLS } from '../config.js';
import { TileMap } from '../world/TileMap.js';
import { Player } from '../entities/Player.js';
import { TouchControls } from '../input/TouchControls.js';
import { createTextures } from '../gfx/textures.js';
import { level1 } from '../maps/level1.js';

// Draw order. Leave gaps so lighting, objects etc. can slot in later.
const DEPTH = { walls: 0, objects: 100, player: 200, lighting: 500, panel: 1000 };

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    const width = this.scale.width;
    const height = this.scale.height;
    const zoneHeight = Math.round(height * CONTROLS.zoneFraction);
    this.view = {
      width,
      height,
      zoneHeight,
      fadeHeight: CONTROLS.fadeHeight,
      playHeight: height - zoneHeight, // visible part above the controls
    };

    createTextures(this, this.view);

    this.map = new TileMap(level1);
    this.map.draw(this).setDepth(DEPTH.walls);

    this.player = new Player(this, this.map, this.map.start.x, this.map.start.y);
    this.player.sprite.setDepth(DEPTH.player);

    // Control panel: black, fixed to the screen, fading in at its top edge.
    this.add
      .image(0, height - zoneHeight - this.view.fadeHeight, 'panel')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.panel);

    this.controls = new TouchControls(this, this.view);

    this.updateCamera();
  }

  update(time, delta) {
    // Cap the step so a hitch doesn't teleport him through anything.
    const dt = Math.min(delta, 50) / 1000;
    this.player.update(this.controls.direction, this.controls.strength, dt);
    this.updateCamera();
  }

  // Keep the player centred in the visible play area (above the panel).
  updateCamera() {
    const cam = this.cameras.main;
    cam.scrollX = Math.round(this.player.x) - Math.floor(this.view.width / 2);
    cam.scrollY = Math.round(this.player.y) - Math.floor(this.view.playHeight / 2);
  }
}
