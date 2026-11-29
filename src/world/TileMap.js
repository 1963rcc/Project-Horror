import { TILE, COLORS } from '../config.js';

// Holds the maze grid: answers "is this a wall?" and draws the walls.
export class TileMap {
  constructor(rows) {
    this.rows = rows;
    this.height = rows.length;
    this.width = rows[0].length;
    this.start = this.findStart();
  }

  findStart() {
    for (let ty = 0; ty < this.height; ty++) {
      const tx = this.rows[ty].indexOf('S');
      if (tx !== -1) return { x: (tx + 1) * TILE, y: (ty + 0.5) * TILE };
    }
    return { x: TILE * 1.5, y: TILE * 1.5 };
  }

  // Anything outside the map counts as wall.
  isWallTile(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= this.width || ty >= this.height) return true;
    return this.rows[ty][tx] === '#';
  }

  isWallAt(px, py) {
    return this.isWallTile(Math.floor(px / TILE), Math.floor(py / TILE));
  }

  // True if any part of the box overlaps a wall. Box is smaller than a
  // tile, so checking its four corners is enough.
  boxHitsWall(left, top, w, h) {
    const right = left + w - 0.001;
    const bottom = top + h - 0.001;
    return (
      this.isWallAt(left, top) ||
      this.isWallAt(right, top) ||
      this.isWallAt(left, bottom) ||
      this.isWallAt(right, bottom)
    );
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
