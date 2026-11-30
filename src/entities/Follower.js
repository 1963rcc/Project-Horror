// A companion (Eli) who walks a few steps behind you along the path you
// took. He can't speak (the Listener has his voice).
export class Follower {
  constructor(scene, x, y, opts = {}) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.gap = opts.gap || 16;   // pixels behind you along your trail
    this.maxSpeed = opts.maxSpeed || 60;
    this.stopped = false;   // stands still (lost your light)
    this.prefix = opts.prefix || 'eli';
    this.trail = [{ x, y }];
    this.stride = 0;
    this.facing = 'down';
    this.walking = false;
    this.active = true;
    this.sprite = scene.add.image(x, y, `${this.prefix}-idle`);
  }

  teleport(x, y) {
    this.x = x;
    this.y = y;
    this.trail = [{ x, y }];
  }

  update(dt, player) {
    if (!this.active) return;
    if (this.stopped) { this.walking = false; return; }
    const last = this.trail[this.trail.length - 1];
    if (Math.hypot(player.x - last.x, player.y - last.y) > 2) this.trail.push({ x: player.x, y: player.y });
    // Walk toward the trail point that is `gap` pixels behind the player.
    let acc = 0;
    let target = this.trail[0];
    for (let i = this.trail.length - 1; i > 0; i--) {
      acc += Math.hypot(this.trail[i].x - this.trail[i - 1].x, this.trail[i].y - this.trail[i - 1].y);
      if (acc >= this.gap) {
        target = this.trail[i - 1];
        this.trail = this.trail.slice(Math.max(0, i - 2));
        break;
      }
    }
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const d = Math.hypot(dx, dy);
    const step = Math.min(d, this.maxSpeed * dt);
    if (d > 0.5) {
      this.x += (dx / d) * step;
      this.y += (dy / d) * step;
    }
    this.walking = step / Math.max(dt, 0.001) > 2;
    this.stride += step;
    if (this.walking) {
      this.facing = Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    }
  }

  frame() {
    const side = this.facing === 'left' || this.facing === 'right';
    if (!this.walking) return `${this.prefix}-idle`;
    const step = Math.floor(this.stride / 6) % 2;
    return side ? `${this.prefix}-side${step}` : `${this.prefix}-walk${step}`;
  }

  draw(camX, camY, scrollX, scrollY) {
    this.sprite.setVisible(this.active);
    if (!this.active) return;
    this.sprite.setTexture(this.frame());
    this.sprite.setFlipX(this.walking && this.facing === 'left');
    this.sprite.setPosition(scrollX + Math.round(this.x - camX), scrollY + Math.round(this.y - camY));
  }
}
