import { CONTROLS } from '../config.js?v=20261130125439';
import { JoystickIndicator } from './JoystickIndicator.js?v=20261130125439';
import { easeToward } from '../util/smooth.js?v=20261130125439';

// Analog drag control in the bottom part of the screen.
//
// Finger down sets an origin. The (smoothed) vector from the origin to
// the finger gives the walking direction and how hard he walks.
// After update(), read `target`: {x, y}, length 0..1 (fraction of top speed).
//
// All measurements here are in screen points (CSS pixels). The joystick
// is drawn by JoystickIndicator on its own overlay canvas.
export class TouchControls {
  constructor(scene, view) {
    this.scene = scene;
    // Top of the control zone in canvas pixels (view sizes are in world
    // pixels; view.scale converts).
    this.zoneTop = (view.height - view.zoneHeight) * (view.scale || 1);
    this.enabled = true;
    this.pointerId = null;
    this.origin = { x: 0, y: 0 };  // screen points
    this.finger = { x: 0, y: 0 };  // screen points
    this.drag = { x: 0, y: 0 };    // smoothed finger - origin
    this.target = { x: 0, y: 0 };

    this.indicator = new JoystickIndicator();

    scene.input.on('pointerdown', this.onDown, this);
    scene.input.on('pointermove', this.onMove, this);
    scene.input.on('pointerup', this.onUp, this);
    scene.input.on('pointerupoutside', this.onUp, this);
    scene.game.events.on('blur', () => this.release());
    scene.events.once('shutdown', () => this.indicator.destroy());
  }

  // Game pixels -> screen points.
  toScreen(pointer) {
    const rect = this.scene.game.canvas.getBoundingClientRect();
    const s = this.scene.scale.displayScale;
    return { x: rect.left + pointer.x / s.x, y: rect.top + pointer.y / s.y };
  }

  // Turn control off (cutscenes, pause). Lifts the finger if held.
  setEnabled(on) {
    this.enabled = on;
    if (!on) this.release();
  }

  // Is this pointer inside the control zone?
  inZone(pointer) {
    return pointer.y >= this.zoneTop;
  }

  onDown(pointer) {
    if (!this.enabled || this.pointerId !== null) return;
    if (pointer.y < this.zoneTop) return;
    this.pointerId = pointer.id;
    const p = this.toScreen(pointer);
    this.origin = { ...p };
    this.finger = { ...p };
    this.drag = { x: 0, y: 0 };
  }

  onMove(pointer) {
    if (pointer.id !== this.pointerId) return;
    this.finger = this.toScreen(pointer);
  }

  onUp(pointer) {
    if (pointer.id === this.pointerId) this.release();
  }

  release() {
    this.pointerId = null;
  }

  update(dt) {
    const held = this.pointerId !== null;
    const maxReach = CONTROLS.maxDrag;

    // Raw drag, clamped to the head's reach.
    let rx = 0;
    let ry = 0;
    if (held) {
      rx = this.finger.x - this.origin.x;
      ry = this.finger.y - this.origin.y;
      const len = Math.hypot(rx, ry);
      if (len > maxReach) {
        rx = (rx / len) * maxReach;
        ry = (ry / len) * maxReach;
      }
    }

    // Smooth the drag so jitter doesn't twitch him and turns curve.
    this.drag.x = easeToward(this.drag.x, rx, CONTROLS.inputSmoothing, dt);
    this.drag.y = easeToward(this.drag.y, ry, CONTROLS.inputSmoothing, dt);

    const len = Math.hypot(this.drag.x, this.drag.y);
    if (!held || len < CONTROLS.deadZone) {
      this.target = { x: 0, y: 0 };
    } else {
      // Unit direction x strength, so diagonals are never faster.
      const t = (len - CONTROLS.deadZone) / (maxReach - CONTROLS.deadZone);
      // Curved, so the gentle half of the stick is a slow, silent creep.
      const strength = CONTROLS.minSpeedFraction + (1 - CONTROLS.minSpeedFraction) * Math.min(1, t) ** CONTROLS.curve;
      this.target = { x: (this.drag.x / len) * strength, y: (this.drag.y / len) * strength };
    }

    // The indicator follows the raw (unsmoothed) finger; it does its own
    // easing.
    this.indicator.update(dt, { held, origin: this.origin, drag: { x: rx, y: ry } });
  }
}
