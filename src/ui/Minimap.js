import { TILE } from '../config.js?v=20261130125439';
import { getDisplay, DESIGN_WIDTH } from '../core/display.js?v=20261130125439';
import { makeText, makeButton, icons } from './widgets.js?v=20261130125439';

const REVEAL_RADIUS = 5;   // tiles around the player that get mapped
const CELL = 2.6;          // design units per tile on the small map

// Small map in the top-right corner. Fills in as you explore (only what
// you've seen), shows you as a blinking dot and the current goal as a
// pulsing ring (faint until you've been there). Tap it for a big map with
// room names.
export class Minimap {
  constructor(scene, layer, map, rooms) {
    this.scene = scene;
    this.map = map;
    this.rooms = rooms || [];
    this.seen = new Uint8Array(map.width * map.height);
    this.goal = null;
    const d = getDisplay();
    const w = map.width * CELL;
    const h = map.height * CELL;
    this.x = DESIGN_WIDTH - d.safe.right - 14 - w;
    this.y = d.safe.top + 80;  // clear of the pause button
    this.w = w;
    this.h = h;

    this.container = scene.add.container(this.x, this.y);
    const bg = scene.add.rectangle(-5, -5, w + 10, h + 10, 0x000000, 0.55).setOrigin(0);
    bg.setStrokeStyle(2, 0x4a4a4a);
    this.gfx = scene.add.graphics();
    this.dots = scene.add.graphics();
    this.container.add([bg, this.gfx, this.dots]);
    layer.add(this.container);
    bg.setInteractive({ useHandCursor: true }).on('pointerup', () => this.openBig());
    this.layer = layer;
    this.t = 0;
    this.lastTile = -1;
  }

  setGoal(tile) {
    this.goal = tile;
  }

  // Have we seen this tile?
  isSeen(tx, ty) {
    return this.seen[ty * this.map.width + tx] === 1;
  }

  reveal(px, py) {
    const ctx = Math.floor(px / TILE);
    const cty = Math.floor(py / TILE);
    const key = cty * this.map.width + ctx;
    if (key === this.lastTile) return;
    this.lastTile = key;
    let changed = false;
    for (let y = cty - REVEAL_RADIUS; y <= cty + REVEAL_RADIUS; y++) {
      for (let x = ctx - REVEAL_RADIUS; x <= ctx + REVEAL_RADIUS; x++) {
        if (x < 0 || y < 0 || x >= this.map.width || y >= this.map.height) continue;
        if ((x - ctx) ** 2 + (y - cty) ** 2 > REVEAL_RADIUS ** 2) continue;
        // Only map what you can actually see (not through walls).
        if (!this.map.hasLineOfSight(px, py, (x + 0.5) * TILE, (y + 0.5) * TILE, 9)) continue;
        const i = y * this.map.width + x;
        if (!this.seen[i]) {
          this.seen[i] = 1;
          changed = true;
        }
      }
    }
    // Walking into a room maps the whole room, plus its doorways, so
    // rooms always appear complete and connected (not half-drawn).
    const room = this.rooms.find((r) => ctx >= r.x && ctx < r.x + r.w && cty >= r.y && cty < r.y + r.h);
    if (room && !room.mapped) {
      room.mapped = true;
      for (let y = room.y - 1; y <= room.y + room.h; y++) {
        for (let x = room.x - 1; x <= room.x + room.w; x++) {
          if (x < 0 || y < 0 || x >= this.map.width || y >= this.map.height) continue;
          if (this.map.tileAt(x, y) === '#') continue;
          const i = y * this.map.width + x;
          if (!this.seen[i]) {
            this.seen[i] = 1;
            changed = true;
          }
        }
      }
    }
    if (changed) this.redraw();
  }

  redraw() {
    this.drawTiles(this.gfx, CELL);
  }

  drawTiles(g, cell) {
    g.clear();
    const m = this.map;
    for (let y = 0; y < m.height; y++) {
      for (let x = 0; x < m.width; x++) {
        if (!this.isSeen(x, y)) continue;
        const c = m.tileAt(x, y);
        if (c === '#') continue;
        g.fillStyle(c === 'D' ? 0x8a6d6d : c === 'F' ? 0x555555 : 0x3a3a3a, 1);
        g.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }

  update(dt, player) {
    this.reveal(player.x, player.y);
    this.t += dt;
    const g = this.dots;
    g.clear();
    // The goal: a pulsing ring (fainter if you haven't been there yet).
    if (this.goal) {
      const seen = this.isSeen(this.goal.tx, this.goal.ty);
      const r = 5 + 2 * Math.sin(this.t * 4);
      const gx = (this.goal.tx + 0.5) * CELL, gy = (this.goal.ty + 0.5) * CELL;
      g.lineStyle(2, 0xd8c98a, seen ? 1 : 0.6);
      g.strokeCircle(gx, gy, r);
      g.fillStyle(0xd8c98a, seen ? 1 : 0.6);
      g.fillCircle(gx, gy, 1.5);
    }
    if (Math.floor(this.t * 3) % 3 !== 0) {
      g.fillStyle(0xffffff, 1);
      g.fillCircle((player.x / TILE) * CELL, (player.y / TILE) * CELL, 2);
    }
  }

  setVisible(v) {
    this.container.setVisible(v);
  }

  // Full-screen map with room names (only rooms you've been in).
  openBig() {
    const s = this.scene;
    if (s.paused || s.ending || this.big) return;
    const d = getDisplay();
    const W = DESIGN_WIDTH;
    const H = d.designH;
    const wasLocked = s.locked;
    s.lock(true);
    const cell = Math.min((W - 40) / this.map.width, (H * 0.7) / this.map.height);
    const mw = this.map.width * cell;
    const mh = this.map.height * cell;
    const ox = (W - mw) / 2;
    const oy = (H - mh) / 2;
    const layer = s.add.container(0, 0).setDepth(4600);
    this.layer.add(layer);
    layer.add(s.add.rectangle(0, 0, W, H, 0x000000, 1).setOrigin(0).setInteractive());
    const g = s.add.graphics({ x: ox, y: oy });
    this.drawTiles(g, cell);
    const p = s.player;
    g.fillStyle(0xffffff, 1);
    g.fillCircle((p.x / TILE) * cell, (p.y / TILE) * cell, 4);
    if (this.goal) {
      g.lineStyle(2, 0xd8c98a, 1);
      g.strokeCircle((this.goal.tx + 0.5) * cell, (this.goal.ty + 0.5) * cell, 8);
    }
    layer.add(g);
    this.rooms.forEach((r) => {
      const cx = Math.floor(r.x + r.w / 2);
      const cy = Math.floor(r.y + r.h / 2);
      if (!this.isSeen(cx, cy)) return;
      layer.add(makeText(s, ox + (r.x + r.w / 2) * cell, oy + (r.y + r.h / 2) * cell, r.name, 15, {
        color: '#bdbdbd', align: 'center',
      }).setOrigin(0.5));
    });
    layer.add(makeText(s, W / 2, oy - 34, 'Map', 30, { color: '#ededed' }).setOrigin(0.5));
    if (s.objective && s.objective.text) {
      layer.add(makeText(s, W / 2, oy + mh + 28, s.objective.text, 17, {
        color: '#d8c98a', fontStyle: 'italic', align: 'center', wordWrap: { width: W - 60 },
      }).setOrigin(0.5, 0));
    }
    const close = makeButton(s, W - d.safe.right - 22 - 22, d.safe.top + 18 + 22, {
      width: 44,
      icon: icons.close,
      onClick: () => {
        layer.destroy();
        this.big = null;
        s.lock(wasLocked);
      },
    });
    layer.add(close);
    this.big = layer;
  }
}
