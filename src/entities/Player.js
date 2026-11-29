import { PLAYER } from '../config.js?v=20261129090107';
import { easeToward } from '../util/smooth.js?v=20261129090107';

// The player. Position and velocity are kept as fractional (sub-pixel)
// numbers; they're only rounded when drawn (see draw()).
export class Player {
  constructor(scene, map, x, y) {
    this.map = map;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.lean = 0;     // radians
    this.bobTime = 0;  // seconds, drives the floating bob
    this.sprite = scene.add.image(x, y, 'player');
  }

  // target: desired velocity as a fraction of top speed, {x, y}, length 0..1.
  update(target, dt) {
    const tx = target.x * PLAYER.speed;
    const ty = target.y * PLAYER.speed;
    // Speed up over accelTime while steering; glide down over stopTime
    // once the finger lifts.
    const steering = target.x !== 0 || target.y !== 0;
    const time = steering ? PLAYER.accelTime : PLAYER.stopTime;
    this.vx = easeToward(this.vx, tx, time, dt);
    this.vy = easeToward(this.vy, ty, time, dt);
    if (!steering && Math.hypot(this.vx, this.vy) < 0.5) this.vx = this.vy = 0;

    // X and Y move separately, so a diagonal push into a wall slides along
    // it. Hitting a wall cancels velocity on that axis.
    if (!this.moveAxis(this.vx * dt, 0)) this.vx = 0;
    if (!this.moveAxis(0, this.vy * dt)) this.vy = 0;

    this.bobTime += dt;
    const leanTarget = (this.vx / PLAYER.speed) * Phaser.Math.DegToRad(PLAYER.maxLeanDeg);
    this.lean = easeToward(this.lean, leanTarget, PLAYER.accelTime, dt);
  }

  // Returns false if a wall stopped the move.
  moveAxis(dx, dy) {
    const total = Math.abs(dx + dy);
    const sign = Math.sign(dx + dy);
    let moved = 0;
    while (moved < total) {
      const s = Math.min(1, total - moved) * sign;
      const nx = this.x + (dx ? s : 0);
      const ny = this.y + (dy ? s : 0);
      if (this.hitsWall(nx, ny)) return false;
      this.x = nx;
      this.y = ny;
      moved += Math.abs(s);
    }
    return true;
  }

  hitsWall(x, y) {
    const w = PLAYER.hitboxWidth;
    const h = PLAYER.hitboxHeight;
    return this.map.boxHitsWall(x - w / 2, y - h / 2, w, h);
  }

  // Draw relative to the camera. The camera's scroll is a whole number,
  // and his on-screen offset from it is rounded once, so he and the
  // world never jitter against each other.
  draw(camX, camY, scrollX, scrollY) {
    const bob = Math.sin((this.bobTime / PLAYER.bobPeriod) * Math.PI * 2) * PLAYER.bobHeight;
    this.sprite.setPosition(
      scrollX + Math.round(this.x - camX),
      scrollY + Math.round(this.y + bob - camY)
    );
    this.sprite.setRotation(this.lean);
  }
}
