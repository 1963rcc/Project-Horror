import { PLAYER } from '../config.js';

// The player: a sprite plus a small collision box. x/y is the centre.
export class Player {
  constructor(scene, map, x, y) {
    this.map = map;
    this.x = x;
    this.y = y;
    this.sprite = scene.add.image(x, y, 'player');
  }

  // dir is a unit vector (any angle) or {0, 0}; strength is 0..1.
  // X and Y move separately, so walking diagonally into a wall slides
  // him along it instead of stopping him.
  update(dir, strength, dtSeconds) {
    const step = PLAYER.speed * strength * dtSeconds;
    if (dir.x) this.moveAxis(dir.x * step, 0);
    if (dir.y) this.moveAxis(0, dir.y * step);
    // Draw on whole pixels so he stays crisp.
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y));
  }

  // Move in small steps so he stops flush against walls.
  moveAxis(dx, dy) {
    const total = Math.abs(dx + dy);
    const sign = Math.sign(dx + dy);
    let moved = 0;
    while (moved < total) {
      const s = Math.min(1, total - moved) * sign;
      const nx = this.x + (dx ? s : 0);
      const ny = this.y + (dy ? s : 0);
      if (this.hitsWall(nx, ny)) break;
      this.x = nx;
      this.y = ny;
      moved += Math.abs(s);
    }
  }

  hitsWall(x, y) {
    const w = PLAYER.hitboxWidth;
    const h = PLAYER.hitboxHeight;
    return this.map.boxHitsWall(x - w / 2, y - h / 2, w, h);
  }
}
