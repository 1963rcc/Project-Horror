import { TILE, COLORS } from '../config.js';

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
