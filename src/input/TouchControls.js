import { CONTROLS, COLORS } from '../config.js';

// Analog drag control in the bottom part of the screen.
//
// Finger down sets an origin. The vector from the origin to the finger
// gives the walking direction (any angle) and how hard he walks.
// Read `direction` (unit vector, or 0,0) and `strength` (0..1) each frame.
export class TouchControls {
  constructor(scene, view) {
    this.scene = scene;
    this.zoneTop = view.height - view.zoneHeight;
    this.pointerId = null;
    this.origin = { x: 0, y: 0 };
    this.finger = { x: 0, y: 0 };
    this.direction = { x: 0, y: 0 };
    this.strength = 0;

    // Teardrop indicator, fixed to the screen above the panel.
    this.indicator = scene.add.graphics().setScrollFactor(0).setDepth(1001).setAlpha(0);
    this.fadeTween = null;

    scene.input.on('pointerdown', this.onDown, this);
    scene.input.on('pointermove', this.onMove, this);
    scene.input.on('pointerup', this.onUp, this);
    scene.input.on('pointerupoutside', this.onUp, this);
    scene.game.events.on('blur', () => this.release());
  }

  // Screen pixels -> game pixels (the game is scaled up to fit the screen).
  toGame(screenPx) {
    return screenPx * this.scene.scale.displayScale.x;
  }

  onDown(pointer) {
    if (this.pointerId !== null) return;
    if (pointer.y < this.zoneTop) return;
    this.pointerId = pointer.id;
    this.origin.x = this.finger.x = pointer.x;
    this.origin.y = this.finger.y = pointer.y;
    if (this.fadeTween) this.fadeTween.stop();
    this.indicator.setAlpha(1);
    this.refresh();
  }

  onMove(pointer) {
    if (pointer.id !== this.pointerId) return;
    this.finger.x = pointer.x;
    this.finger.y = pointer.y;
    this.refresh();
  }

  onUp(pointer) {
    if (pointer.id === this.pointerId) this.release();
  }

  // Recompute direction/strength and redraw the teardrop.
  refresh() {
    const radius = this.toGame(CONTROLS.indicatorRadius);
    const maxReach = radius * CONTROLS.headTravel;
    const deadZone = this.toGame(CONTROLS.deadZone);

    const dx = this.finger.x - this.origin.x;
    const dy = this.finger.y - this.origin.y;
    const dist = Math.hypot(dx, dy);
    const reach = Math.min(dist, maxReach); // how far the head is pulled

    if (dist < deadZone) {
      this.direction = { x: 0, y: 0 };
      this.strength = 0;
    } else {
      // Unit vector: diagonals are never faster than straight lines.
      this.direction = { x: dx / dist, y: dy / dist };
      const t = (reach - deadZone) / (maxReach - deadZone);
      this.strength = CONTROLS.minSpeedFraction + (1 - CONTROLS.minSpeedFraction) * t;
    }

    const angle = Math.atan2(dy, dx);
    this.drawTeardrop(this.origin.x, this.origin.y, angle, reach / maxReach, radius, maxReach);
  }

  release() {
    this.pointerId = null;
    this.direction = { x: 0, y: 0 };
    this.strength = 0;
    // Snap back to a circle, then fade out.
    this.drawTeardrop(this.origin.x, this.origin.y, 0, 0, this.toGame(CONTROLS.indicatorRadius), 0);
    if (this.fadeTween) this.fadeTween.stop();
    this.fadeTween = this.scene.tweens.add({
      targets: this.indicator,
      alpha: 0,
      duration: CONTROLS.fadeOutMs,
    });
  }

  // Teardrop = outline around two circles: a tail circle at the origin
  // that shrinks as you pull, and a head circle that moves toward the
  // finger. t = 0 is a plain circle; t = 1 is fully stretched.
  drawTeardrop(ox, oy, angle, t, radius, maxReach) {
    const g = this.indicator;
    g.clear();
    g.lineStyle(1, COLORS.faint, CONTROLS.indicatorAlpha);

    const d = maxReach * t;              // head distance from origin
    const headR = radius * (1 - 0.4 * t);
    const tailR = radius * (1 - 0.9 * t);

    if (d < 0.5) {
      g.strokeCircle(ox, oy, radius);
      return;
    }

    // Where the outline leaves one circle for the other (outer tangents).
    const phi = Math.acos(Phaser.Math.Clamp((tailR - headR) / d, -1, 1));
    const hx = ox + Math.cos(angle) * d;
    const hy = oy + Math.sin(angle) * d;
    const points = [];
    const steps = 24;
    // Head: front arc, from -phi to +phi around the drag direction.
    for (let i = 0; i <= steps; i++) {
      const a = angle - phi + (2 * phi * i) / steps;
      points.push({ x: hx + Math.cos(a) * headR, y: hy + Math.sin(a) * headR });
    }
    // Tail: back arc, from +phi to 2*pi - phi.
    for (let i = 0; i <= steps; i++) {
      const a = angle + phi + ((2 * Math.PI - 2 * phi) * i) / steps;
      points.push({ x: ox + Math.cos(a) * tailR, y: oy + Math.sin(a) * tailR });
    }
    g.strokePoints(points, true);
  }
}
