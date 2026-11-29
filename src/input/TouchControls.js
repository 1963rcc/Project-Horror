import { CONTROLS, COLORS } from '../config.js';
import { easeToward } from '../util/smooth.js';

// Analog drag control in the bottom part of the screen.
//
// Finger down sets an origin. The (smoothed) vector from the origin to
// the finger gives the walking direction and how hard he walks.
// After update(), read `target`: {x, y}, length 0..1 (fraction of top speed).
//
// All measurements here are in screen points (CSS pixels), and the
// teardrop is drawn on its own overlay canvas, so its size never depends
// on the game's scale, the camera or the phone's pixel ratio.
export class TouchControls {
  constructor(scene, view) {
    this.scene = scene;
    this.zoneTop = view.height - view.zoneHeight; // game pixels
    this.pointerId = null;
    this.origin = { x: 0, y: 0 };  // screen points
    this.finger = { x: 0, y: 0 };  // screen points
    this.drag = { x: 0, y: 0 };    // smoothed finger - origin
    this.target = { x: 0, y: 0 };

    // Indicator animation state.
    this.shown = { x: 0, y: 0 };   // head offset currently drawn
    this.releaseTime = -1;         // ms since release, or -1 while held/hidden

    this.overlay = new IndicatorOverlay();

    scene.input.on('pointerdown', this.onDown, this);
    scene.input.on('pointermove', this.onMove, this);
    scene.input.on('pointerup', this.onUp, this);
    scene.input.on('pointerupoutside', this.onUp, this);
    scene.game.events.on('blur', () => this.release());
    scene.events.once('shutdown', () => this.overlay.destroy());
  }

  // Game pixels -> screen points.
  toScreen(pointer) {
    const rect = this.scene.game.canvas.getBoundingClientRect();
    const s = this.scene.scale.displayScale;
    return { x: rect.left + pointer.x / s.x, y: rect.top + pointer.y / s.y };
  }

  onDown(pointer) {
    if (this.pointerId !== null) return;
    if (pointer.y < this.zoneTop) return;
    this.pointerId = pointer.id;
    const p = this.toScreen(pointer);
    this.origin = { ...p };
    this.finger = { ...p };
    this.drag = { x: 0, y: 0 };
    this.shown = { x: 0, y: 0 };
    this.releaseTime = -1;
  }

  onMove(pointer) {
    if (pointer.id !== this.pointerId) return;
    this.finger = this.toScreen(pointer);
  }

  onUp(pointer) {
    if (pointer.id === this.pointerId) this.release();
  }

  release() {
    if (this.pointerId === null) return;
    this.pointerId = null;
    this.releaseTime = 0;
  }

  update(dt) {
    const held = this.pointerId !== null;
    const maxReach = CONTROLS.headTravel;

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
      const strength = CONTROLS.minSpeedFraction + (1 - CONTROLS.minSpeedFraction) * Math.min(1, t);
      this.target = { x: (this.drag.x / len) * strength, y: (this.drag.y / len) * strength };
    }

    this.updateIndicator(held, rx, ry, dt);
  }

  updateIndicator(held, rx, ry, dt) {
    if (held) {
      // The teardrop shows the raw finger, so it feels immediate.
      this.shown = { x: rx, y: ry };
      this.overlay.draw(this.origin, this.shown, 1);
      return;
    }
    if (this.releaseTime < 0) return;

    this.releaseTime += dt * 1000;
    const snap = CONTROLS.snapBackMs;
    const fade = CONTROLS.fadeOutMs;
    if (this.releaseTime <= snap) {
      // Ease the head back to the origin (teardrop -> circle).
      const k = 1 - Math.pow(1 - this.releaseTime / snap, 3);
      const from = this.shownAtRelease || (this.shownAtRelease = { ...this.shown });
      this.overlay.draw(this.origin, { x: from.x * (1 - k), y: from.y * (1 - k) }, 1);
    } else if (this.releaseTime <= snap + fade) {
      this.overlay.draw(this.origin, { x: 0, y: 0 }, 1 - (this.releaseTime - snap) / fade);
    } else {
      this.overlay.clear();
      this.releaseTime = -1;
      this.shownAtRelease = null;
    }
  }
}

// A transparent full-screen canvas above the game, drawn in screen points
// at the device's pixel ratio so the outline is always a crisp 1 point.
class IndicatorOverlay {
  constructor() {
    this.canvas = document.createElement('canvas');
    Object.assign(this.canvas.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: '10',
    });
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.color = '#' + COLORS.faint.toString(16).padStart(6, '0');
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    this.resize();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.round(window.innerWidth * dpr);
    this.canvas.height = Math.round(window.innerHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  clear() {
    this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  // origin: touch point. head: head centre offset from origin (length up
  // to headTravel). Head radius is always indicatorRadius; the tail circle
  // at the origin shrinks from that to tailMinRadius as the head moves out.
  draw(origin, head, opacity) {
    const R = CONTROLS.indicatorRadius;
    const d = Math.hypot(head.x, head.y);
    const t = Math.min(1, d / CONTROLS.headTravel);
    const tailR = R - (R - CONTROLS.tailMinRadius) * t;
    const ctx = this.ctx;

    this.clear();
    ctx.globalAlpha = CONTROLS.indicatorAlpha * opacity;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (d < 0.01 || d <= R - tailR) {
      ctx.arc(origin.x, origin.y, R, 0, Math.PI * 2);
    } else {
      // Outline of both circles joined by their outer tangent lines:
      // head arc around the front, straight line, tail arc around the back.
      const angle = Math.atan2(head.y, head.x);
      const phi = Math.acos((tailR - R) / d);
      ctx.arc(origin.x + head.x, origin.y + head.y, R, angle - phi, angle + phi);
      ctx.arc(origin.x, origin.y, tailR, angle + phi, angle + 2 * Math.PI - phi);
      ctx.closePath();
    }
    ctx.stroke();
  }

  destroy() {
    window.removeEventListener('resize', this.onResize);
    this.canvas.remove();
  }
}
