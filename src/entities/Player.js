import { PLAYER } from '../config.js?v=20261130113317';
import { easeToward } from '../util/smooth.js?v=20261130113317';

// The player. Position and velocity are kept as fractional (sub-pixel)
// numbers; they're only rounded when drawn (see draw()).
export class Player {
  constructor(scene, map, x, y) {
    this.map = map;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.stride = 0;   // distance walked, drives the walk cycle
    this.facing = 'down';
    this.sprite = scene.add.image(x, y, 'player-idle');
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
    const x0 = this.x;
    const y0 = this.y;
    if (!this.moveAxis(this.vx * dt, 0) && !this.slideAround(Math.sign(this.vx), 0, dt)) this.vx = 0;
    if (!this.moveAxis(0, this.vy * dt) && !this.slideAround(0, Math.sign(this.vy), dt)) this.vy = 0;

    // Walk cycle follows the distance actually covered.
    const moved = Math.hypot(this.x - x0, this.y - y0);
    this.stride += moved;
    this.walking = moved / Math.max(dt, 0.001) > 2;
    if (this.walking) {
      this.facing = Math.abs(this.vx) > Math.abs(this.vy) * 1.2
        ? (this.vx < 0 ? 'left' : 'right')
        : (this.vy < 0 ? 'up' : 'down');
    }
  }

  // Which frame to show right now.
  frame() {
    if (!this.walking) return 'player-idle';
    const step = Math.floor(this.stride / PLAYER.stepLength) % 2;
    if (this.facing === 'left' || this.facing === 'right') return `player-side${step}`;
    return `player-walk${step}`;
  }

  // Pressing into a corner with an opening just beside you: ease
  // sideways into the opening instead of stopping dead (doorways!).
  slideAround(dx, dy, dt) {
    if (!dx && !dy) return false;
    for (let off = 1; off <= 10; off++) {
      for (const side of [1, -1]) {
        const ox = dy ? off * side : 0;   // moving vertically: try left/right
        const oy = dx ? off * side : 0;   // moving horizontally: try up/down
        if (this.hitsWall(this.x + ox, this.y + oy)) continue;
        if (this.hitsWall(this.x + ox + dx, this.y + oy + dy)) continue;
        // Path to that sidestep must be clear too.
        let clear = true;
        for (let k = 1; k <= off; k++) {
          if (this.hitsWall(this.x + (ox / off) * k, this.y + (oy / off) * k)) { clear = false; break; }
        }
        if (!clear) continue;
        const step = Math.min(off, PLAYER.speed * 0.8 * dt);
        this.x += (ox / off) * step;
        this.y += (oy / off) * step;
        return true;
      }
    }
    return false;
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
    this.sprite.setTexture(this.frame());
    this.sprite.setFlipX(this.walking && this.facing === 'left');
    this.sprite.setPosition(
      scrollX + Math.round(this.x - camX),
      scrollY + Math.round(this.y - camY)
    );
  }
}
