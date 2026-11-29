import { CONTROLS, COLORS } from '../config.js';

// Drag-anywhere control in the bottom part of the screen.
// Touch down sets an anchor; dragging away from it picks one of four
// directions (whichever axis is dragged further). Lift to stop.
export class TouchControls {
  constructor(scene, view) {
    this.scene = scene;
    this.zoneTop = view.height - view.zoneHeight;
    this.pointerId = null;
    this.anchor = { x: 0, y: 0 };
    this.direction = { x: 0, y: 0 };

    // Faint circle showing where the finger started. Fixed to the screen.
    this.marker = scene.add.graphics().setScrollFactor(0).setDepth(1001).setVisible(false);

    scene.input.addPointer(1); // allow a second finger without breaking things
    scene.input.on('pointerdown', this.onDown, this);
    scene.input.on('pointermove', this.onMove, this);
    scene.input.on('pointerup', this.onUp, this);
    scene.input.on('pointerupoutside', this.onUp, this);
    scene.game.events.on('blur', () => this.release());
  }

  onDown(pointer) {
    if (this.pointerId !== null) return;
    if (pointer.y < this.zoneTop) return;
    this.pointerId = pointer.id;
    this.anchor.x = Math.round(pointer.x);
    this.anchor.y = Math.round(pointer.y);
    this.direction = { x: 0, y: 0 };
    this.drawMarker();
  }

  onMove(pointer) {
    if (pointer.id !== this.pointerId) return;
    const dx = pointer.x - this.anchor.x;
    const dy = pointer.y - this.anchor.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < CONTROLS.deadZone) {
      this.direction = { x: 0, y: 0 };
    } else if (Math.abs(dx) > Math.abs(dy)) {
      this.direction = { x: Math.sign(dx), y: 0 };
    } else {
      this.direction = { x: 0, y: Math.sign(dy) };
    }
  }

  onUp(pointer) {
    if (pointer.id === this.pointerId) this.release();
  }

  release() {
    this.pointerId = null;
    this.direction = { x: 0, y: 0 };
    this.marker.setVisible(false);
  }

  drawMarker() {
    this.marker.clear();
    this.marker.lineStyle(1, COLORS.faint, CONTROLS.markerAlpha);
    this.marker.strokeCircle(this.anchor.x, this.anchor.y, CONTROLS.markerRadius);
    this.marker.setVisible(true);
  }
}
