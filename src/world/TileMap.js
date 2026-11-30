import { TILE, COLORS } from '../config.js?v=20261130113123';

// Holds the maze grid: answers "is this solid?" and draws the walls.
//
// Map characters:
//   #  wall
//   .  floor
//   S  start (the player starts on the right edge of this tile)
//   D  a door: solid until opened with openDoor(), drawn as a gap
//   F  a door that never opens (also drawn as a gap)
export class TileMap {
  constructor(rows) {
    this.rows = rows.map((r) => r.split(''));
    this.height = rows.length;
    this.width = rows[0].length;
    this.start = this.findStart();
    this.blockers = []; // solid furniture: {x, y, w, h} in pixels
  }

  findStart() {
    for (let ty = 0; ty < this.height; ty++) {
      const tx = this.rows[ty].indexOf('S');
      if (tx !== -1) return { x: (tx + 1) * TILE, y: (ty + 0.5) * TILE };
    }
    return { x: TILE * 1.5, y: TILE * 1.5 };
  }

  tileAt(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= this.width || ty >= this.height) return '#';
    return this.rows[ty][tx];
  }

  // Walls for DRAWING (doors show as gaps in the outline).
  isWallTile(tx, ty) {
    return this.tileAt(tx, ty) === '#';
  }

  // Solid for COLLISION.
  isSolidTile(tx, ty) {
    const c = this.tileAt(tx, ty);
    return c === '#' || c === 'D' || c === 'F';
  }

  isSolidAt(px, py) {
    return this.isSolidTile(Math.floor(px / TILE), Math.floor(py / TILE));
  }

  // Walls and closed doors block sight; furniture doesn't.
  blocksSight(tx, ty) {
    const c = this.tileAt(tx, ty);
    return c === '#' || c === 'D' || c === 'F';
  }

  blocksSightAt(px, py) {
    return this.blocksSight(Math.floor(px / TILE), Math.floor(py / TILE));
  }

  // March a ray out from (x, y). It stops just inside the first wall it
  // hits (so the near face of that wall is lit, but never the far side).
  castRay(x, y, angle, maxDist, step = 1.5) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    for (let d = step; d <= maxDist; d += step) {
      const px = x + dx * d;
      const py = y + dy * d;
      if (this.blocksSightAt(px, py)) {
        const e = d + 2;
        return { x: x + dx * e, y: y + dy * e };
      }
    }
    return { x: x + dx * maxDist, y: y + dy * maxDist };
  }

  // Can you see from a to b? The last few pixels are ignored so things
  // hung on a wall (pictures, the phone) still count as visible.
  hasLineOfSight(x0, y0, x1, y1, slack = 6) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.ceil((dist - slack) / 2);
    for (let i = 1; i <= steps; i++) {
      const t = (i * 2) / dist;
      if (this.blocksSightAt(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false;
    }
    return true;
  }

  openDoor(tx, ty) {
    if (this.tileAt(tx, ty) === 'D') this.rows[ty][tx] = '.';
  }

  addBlocker(x, y, w, h) {
    this.blockers.push({ x, y, w, h });
  }

  // True if any part of the box overlaps a wall or solid furniture.
  boxHitsWall(left, top, w, h) {
    const right = left + w - 0.001;
    const bottom = top + h - 0.001;
    if (
      this.isSolidAt(left, top) ||
      this.isSolidAt(right, top) ||
      this.isSolidAt(left, bottom) ||
      this.isSolidAt(right, bottom)
    ) return true;
    return this.blockers.some((b) => left < b.x + b.w && right > b.x && top < b.y + b.h && bottom > b.y);
  }

  // Faint floor texture, so rooms have shape inside the flashlight.
  // style: 'boards' (wood), 'tile', 'stone', 'grass'. rooms can override
  // the level's style per room: [{ x, y, w, h, floor }] in tiles.
  drawFloor(scene, style = 'boards', rooms = []) {
    const g = scene.add.graphics();
    let seed = 1;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const styleAt = (tx, ty) => {
      const r = rooms.find((q) => q.floor && tx >= q.x && tx < q.x + q.w && ty >= q.y && ty < q.y + q.h);
      return r ? r.floor : style;
    };
    for (let ty = 0; ty < this.height; ty++) {
      for (let tx = 0; tx < this.width; tx++) {
        if (this.isWallTile(tx, ty)) continue;
        const x = tx * TILE;
        const y = ty * TILE;
        const st = styleAt(tx, ty);
        if (st === 'grass') {
          g.fillStyle(0x0b0c0b, 1);
          g.fillRect(x, y, TILE, TILE);
          g.fillStyle(0x1b1d1b, 1);
          for (let i = 0; i < 6; i++) {
            const gx = x + Math.floor(rnd() * 15);
            const gy = y + Math.floor(rnd() * 14);
            g.fillRect(gx, gy, 1, 2);
            if (rnd() < 0.5) g.fillRect(gx + 1, gy + 1, 1, 1);
          }
        } else if (st === 'stone') {
          // Big irregular flagstones.
          g.fillStyle(0x0f0f0f, 1);
          g.fillRect(x, y, TILE, TILE);
          g.fillStyle(0x1b1b1b, 1);
          const off = (ty % 2) * 6;
          g.fillRect(x, y, TILE, 1);
          g.fillRect(x + off + 2, y + 1, 1, 15);
          if (rnd() < 0.3) g.fillRect(x + 3 + Math.floor(rnd() * 9), y + 5 + Math.floor(rnd() * 8), 2, 1);
        } else if (st === 'tile') {
          // Small checkered tiles (kitchens, bathrooms, school halls).
          for (let j = 0; j < TILE; j += 4) {
            for (let i = 0; i < TILE; i += 4) {
              g.fillStyle(((i + j) / 4 + tx + ty) % 2 ? 0x121212 : 0x0c0c0c, 1);
              g.fillRect(x + i, y + j, 4, 4);
            }
          }
        } else {
          // Long wooden planks running across the room.
          g.fillStyle(0x0d0d0d, 1);
          g.fillRect(x, y, TILE, TILE);
          for (let j = 0; j < TILE; j += 4) {
            const row = ty * 4 + j / 4;
            g.fillStyle(row % 3 === 0 ? 0x111111 : 0x0e0e0e, 1);
            g.fillRect(x, y + j + 1, TILE, 3);
            g.fillStyle(0x1a1a1a, 1);
            g.fillRect(x, y + j, TILE, 1);
            // A plank end only every few tiles, staggered per row.
            if ((tx + row * 3) % 5 === 0) g.fillRect(x + ((row * 7) % 12), y + j, 1, 4);
          }
        }
      }
    }
    return g;
  }

  // Walls are drawn as thin 1px outlines: only the edges of wall tiles
  // that face a floor tile get a line.
  draw(scene) {
    const g = scene.add.graphics();
    g.fillStyle(COLORS.wall, 1);
    for (let ty = 0; ty < this.height; ty++) {
      for (let tx = 0; tx < this.width; tx++) {
        if (!this.isWallTile(tx, ty)) continue;
        const x = tx * TILE;
        const y = ty * TILE;
        const floorAbove = !this.isWallTile(tx, ty - 1);
        const floorBelow = !this.isWallTile(tx, ty + 1);
        const floorLeft = !this.isWallTile(tx - 1, ty);
        const floorRight = !this.isWallTile(tx + 1, ty);
        if (floorAbove) g.fillRect(x, y, TILE, 1);
        if (floorBelow) g.fillRect(x, y + TILE - 1, TILE, 1);
        if (floorLeft) g.fillRect(x, y, 1, TILE);
        if (floorRight) g.fillRect(x + TILE - 1, y, 1, TILE);
        // Inner corners: a floor tile only touches this wall diagonally.
        if (!floorAbove && !floorLeft && !this.isWallTile(tx - 1, ty - 1)) g.fillRect(x, y, 1, 1);
        if (!floorAbove && !floorRight && !this.isWallTile(tx + 1, ty - 1)) g.fillRect(x + TILE - 1, y, 1, 1);
        if (!floorBelow && !floorLeft && !this.isWallTile(tx - 1, ty + 1)) g.fillRect(x, y + TILE - 1, 1, 1);
        if (!floorBelow && !floorRight && !this.isWallTile(tx + 1, ty + 1)) g.fillRect(x + TILE - 1, y + TILE - 1, 1, 1);
      }
    }
    return g;
  }
}
