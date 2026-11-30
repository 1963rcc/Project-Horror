import { JOYSTICK } from '../config.js?v=20261130085235';
import { easeToward } from '../util/smooth.js?v=20261130085235';

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// Standard virtual joystick, drawn on its own full-screen canvas in screen
// points (crisp at any game scale or pixel ratio).
//
// Touch down: the base ring appears where you touched. The knob follows
// your finger, up to the edge of the ring. Let go: it fades away.
//
// Call update(dt, state) every frame, where state is
//   { held, origin: {x, y}, drag: {x, y} }  (screen points)
export class JoystickIndicator {
  constructor() {
    this.canvas = document.createElement('canvas');
    Object.assign(this.canvas.style, {
      position: 'fixed', left: '0', top: '0', width: '100%', height: '100%',
      pointerEvents: 'none', zIndex: '10',
    });
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    this.resize();

    this.visible = false;
    this.wasHeld = false;
    this.origin = { x: 0, y: 0 };
    this.knob = { x: 0, y: 0 };   // offset from the origin
    this.alpha = 0;
    this.fade = 0;                // ms into the fade in / out
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.round(window.innerWidth * dpr);
    this.canvas.height = Math.round(window.innerHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  update(dt, state) {
    const ms = dt * 1000;
    if (state.held && !this.wasHeld) {
      this.visible = true;
      this.origin = { ...state.origin };
      this.knob = { x: 0, y: 0 };
      this.fade = 0;
    }
    if (!state.held && this.wasHeld) this.fade = 0;
    this.wasHeld = state.held;
    if (!this.visible) return;

    this.fade += ms;
    if (state.held) {
      this.alpha = easeOutCubic(Math.min(1, this.fade / JOYSTICK.fadeInMs));
      // Follow the finger, clamped to the ring (drag is already clamped).
      this.knob.x = easeToward(this.knob.x, state.drag.x, JOYSTICK.followTime, dt);
      this.knob.y = easeToward(this.knob.y, state.drag.y, JOYSTICK.followTime, dt);
    } else {
      const f = Math.min(1, this.fade / JOYSTICK.fadeOutMs);
      this.alpha = 1 - easeOutCubic(f);
      if (f >= 1) {
        this.visible = false;
        this.clear();
        return;
      }
    }
    this.draw();
  }

  clear() {
    this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  draw() {
    const J = JOYSTICK;
    const ctx = this.ctx;
    const a = this.alpha;
    this.clear();
    // Base ring.
    ctx.beginPath();
    ctx.arc(this.origin.x, this.origin.y, J.baseRadius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${J.color}, ${J.baseFill * a})`;
    ctx.fill();
    ctx.lineWidth = J.lineWidth;
    ctx.strokeStyle = `rgba(${J.color}, ${J.baseStroke * a})`;
    ctx.stroke();
    // Knob.
    ctx.beginPath();
    ctx.arc(this.origin.x + this.knob.x, this.origin.y + this.knob.y, J.knobRadius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${J.color}, ${J.knobFill * a})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${J.color}, ${J.knobStroke * a})`;
    ctx.stroke();
  }

  destroy() {
    window.removeEventListener('resize', this.onResize);
    this.canvas.remove();
  }
}
