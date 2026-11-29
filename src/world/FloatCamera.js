import { CAMERA } from '../config.js?v=20261129095300';
import { lerpFactor } from '../util/smooth.js?v=20261129095300';

// Follows a target with gentle lag so the world drifts around him.
// Tracks a fractional position; the Phaser camera gets whole pixels.
export class FloatCamera {
  constructor(camera, view) {
    this.camera = camera;
    this.offsetX = view.width / 2;      // where the target sits on screen
    this.offsetY = view.playHeight / 2;
    this.x = 0;
    this.y = 0;
  }

  snapTo(target) {
    this.x = target.x - this.offsetX;
    this.y = target.y - this.offsetY;
    this.apply();
  }

  update(target, dt) {
    const k = lerpFactor(CAMERA.lerp, dt);
    this.x += (target.x - this.offsetX - this.x) * k;
    this.y += (target.y - this.offsetY - this.y) * k;
    this.apply();
  }

  apply() {
    this.camera.scrollX = Math.round(this.x);
    this.camera.scrollY = Math.round(this.y);
  }
}
