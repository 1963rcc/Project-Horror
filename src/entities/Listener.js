import { TILE } from '../config.js?v=20261130125439';
import { Sound } from '../audio/Sound.js?v=20261130125439';

// The Listener. It can't see. It wanders between patrol points, and when
// it hears a noise loud enough to reach it, it walks to where the noise
// was. If it touches you, you're caught.
//
// opts: { patrol: [{x, y}, ...] (pixels), wanderSpeed, huntSpeed }
// Which way something is from you, in screen terms (for captions).
function dirWord(dx, dy) {
  const a = Math.atan2(dy, dx) * 180 / Math.PI;   // 0 = right, 90 = down
  const words = ['right', 'down-right', 'down', 'down-left', 'left', 'up-left', 'up', 'up-right'];
  return words[((Math.round(a / 45) % 8) + 8) % 8];
}

export class Listener {
  constructor(scene, map, x, y, opts = {}) {
    this.scene = scene;
    this.map = map;
    this.spawn = { x, y };
    this.x = x;
    this.y = y;
    this.patrol = opts.patrol || [{ x, y }];
    this.wanderSpeed = opts.wanderSpeed || 20;
    this.huntSpeed = opts.huntSpeed || 40;
    this.patrolIndex = 0;
    this.state = 'wander';
    this.path = [];
    this.linger = 0;
    this.stepTimer = 0;
    this.active = true;
    this.wait = 0;   // seconds frozen (after a big noise or a catch)
    this.deaf = 0;   // seconds it can't hear (after a catch)
    this.sprite = scene.add.image(x, y, 'listener').setOrigin(0.5, 0.85);
  }

  reset() {
    this.x = this.spawn.x;
    this.y = this.spawn.y;
    this.state = 'wander';
    this.path = [];
    this.patrolIndex = 0;
    this.linger = 0;
  }

  // After catching you: go to the patrol point farthest from where you
  // respawn, and stay still and deaf for a moment, so you get a fair start.
  placeFar(px, py) {
    let best = this.spawn;
    let bestD = -1;
    [this.spawn, ...this.patrol].forEach((p) => {
      const d = Math.hypot(p.x - px, p.y - py);
      if (d > bestD) { bestD = d; best = p; }
    });
    this.x = best.x;
    this.y = best.y;
    this.state = 'wander';
    this.path = [];
    this.linger = 0;
    this.deaf = 3;
    this.wait = 1.5;
  }

  // A noise at (x, y) that carries `radius` pixels.
  // grace: seconds it freezes first, turning its head (used for big
  // scripted noises so you have time to react; never for your steps).
  hear(x, y, radius, grace = 0) {
    if (!this.active || this.deaf > 0) return false;
    if (Math.hypot(this.x - x, this.y - y) > radius) return false;
    this.state = 'hunt';
    this.goTo(x, y);
    this.linger = 1.6;
    if (grace) this.wait = Math.max(this.wait, grace);
    return true;
  }

  goTo(x, y) {
    this.path = this.findPath(x, y);
  }

  // Breadth-first search over the tile grid (walls and closed doors block).
  findPath(tx, ty) {
    const m = this.map;
    const sx = Math.floor(this.x / TILE);
    const sy = Math.floor(this.y / TILE);
    let gx = Math.floor(tx / TILE);
    let gy = Math.floor(ty / TILE);
    // A sound made on a wall (a knock): head for the open tile beside it.
    if (m.isSolidTile(gx, gy)) {
      let best = null;
      for (let r = 1; r <= 2 && !best; r++) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (best || m.isSolidTile(gx + dx, gy + dy)) continue;
            best = [gx + dx, gy + dy];
          }
        }
      }
      if (!best) return [];
      [gx, gy] = best;
      tx = (gx + 0.5) * TILE;
      ty = (gy + 0.5) * TILE;
    }
    const W = m.width;
    const prev = new Int32Array(W * m.height).fill(-1);
    const start = sy * W + sx;
    const goal = gy * W + gx;
    prev[start] = start;
    const queue = [start];
    for (let qi = 0; qi < queue.length; qi++) {
      const cur = queue[qi];
      if (cur === goal) break;
      const cx = cur % W;
      const cy = (cur / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (m.isSolidTile(nx, ny)) continue;
        const ni = ny * W + nx;
        if (prev[ni] !== -1) continue;
        prev[ni] = cur;
        queue.push(ni);
      }
    }
    if (prev[goal] === -1) return [];
    const path = [];
    for (let c = goal; c !== start; c = prev[c]) {
      path.push({ x: (c % W + 0.5) * TILE, y: (((c / W) | 0) + 0.5) * TILE });
    }
    path.reverse();
    if (path.length) path[path.length - 1] = { x: tx, y: ty };
    return path;
  }

  update(dt, player) {
    if (!this.active) return;
    if (this.deaf > 0) this.deaf -= dt;
    if (this.wait > 0) {
      this.wait -= dt;
      return;
    }
    if (!this.path.length) {
      if (this.linger > 0) {
        this.linger -= dt;
      } else {
        if (this.state === 'hunt') this.state = 'wander';
        const p = this.patrol[this.patrolIndex];
        this.patrolIndex = (this.patrolIndex + 1) % this.patrol.length;
        this.goTo(p.x, p.y);
        this.linger = 0.8 + Math.random() * 1.5;
      }
    }
    const speed = this.state === 'hunt' ? this.huntSpeed : this.wanderSpeed;
    let move = speed * dt;
    while (move > 0 && this.path.length) {
      const n = this.path[0];
      const d = Math.hypot(n.x - this.x, n.y - this.y);
      if (d <= move) {
        this.x = n.x;
        this.y = n.y;
        this.path.shift();
        move -= d;
      } else {
        this.x += ((n.x - this.x) / d) * move;
        this.y += ((n.y - this.y) / d) * move;
        move = 0;
      }
    }

    // You can hear it coming, but only when it's actually close: heavy
    // steps when it's hunting nearby, softer ones when it wanders past.
    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    this.stepTimer -= dt;
    const range = this.state === 'hunt' ? 170 : 110;
    if (this.stepTimer <= 0 && this.path.length && dist < range) {
      this.stepTimer = this.state === 'hunt' ? 0.45 : 0.8;
      if (this.scene.footRipple) this.scene.footRipple(this.x, this.y, 1 - dist / range);
      Sound.play('distantStep', { volume: Math.max(0.2, 1.2 - dist / 130), dir: dirWord(this.x - player.x, this.y - player.y) });
    }
  }

  draw(camX, camY, scrollX, scrollY) {
    this.sprite.setPosition(scrollX + Math.round(this.x - camX), scrollY + Math.round(this.y - camY));
    this.sprite.setVisible(this.active);
  }

  touches(player) {
    return this.active && Math.hypot(player.x - this.x, player.y - this.y) < 9;
  }
}
