import { INDICATOR } from '../config.js?v=20261129092249';
import { easeToward } from '../util/smooth.js?v=20261129092249';

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutSine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);
const lerp = (a, b, t) => a + (b - a) * t;

// Circle arc from angle a0 to a1 (a1 > a0) as cubic bezier segments.
// moveTo: start a new path at the arc's first point.
function arcPath(ctx, cx, cy, r, a0, a1, moveTo) {
  const n = Math.max(1, Math.ceil((a1 - a0) / (Math.PI / 2)));
  const step = (a1 - a0) / n;
  const k = (4 / 3) * Math.tan(step / 4) * r;
  if (moveTo) ctx.moveTo(cx + r * Math.cos(a0), cy + r * Math.sin(a0));
  for (let i = 0; i < n; i++) {
    const s0 = a0 + i * step;
    const s1 = s0 + step;
    const x0 = cx + r * Math.cos(s0), y0 = cy + r * Math.sin(s0);
    const x1 = cx + r * Math.cos(s1), y1 = cy + r * Math.sin(s1);
    ctx.bezierCurveTo(x0 - k * Math.sin(s0), y0 + k * Math.cos(s0),
                      x1 + k * Math.sin(s1), y1 - k * Math.cos(s1), x1, y1);
  }
}

// Shortest-way angle ease, so turning past 180 degrees doesn't spin round.
function easeAngle(current, target, duration, dt) {
  const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + diff - easeToward(diff, 0, duration, dt);
}

// Soft, droplet-shaped touch indicator drawn on its own full-screen canvas
// in screen points (anti-aliased, independent of game scale and pixel
// ratio).
//
// Call update(dt, state) every frame, where state is
//   { held, origin: {x, y}, drag: {x, y} }  (screen points)
export class DropletIndicator {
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
    this.reach = 0;          // shown head distance (eased)
    this.angle = -Math.PI / 2;
    this.alpha = 0;
    this.phaseTime = 0;      // ms into fade-in, or into release
    this.releaseReach = 0;
    this.time = 0;           // seconds, drives the breathing
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.round(window.innerWidth * dpr);
    this.canvas.height = Math.round(window.innerHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
  }

  update(dt, state) {
    this.time += dt;
    const ms = dt * 1000;

    if (state.held && !this.wasHeld) {
      // Touch down: start a fresh circle and fade it in.
      this.visible = true;
      this.origin = { ...state.origin };
      this.reach = 0;
      this.phaseTime = 0;
    }
    if (!state.held && this.wasHeld) {
      this.phaseTime = 0;
      this.releaseReach = this.reach;
    }
    this.wasHeld = state.held;
    if (!this.visible) return;

    if (state.held) {
      this.phaseTime += ms;
      this.alpha = easeOutCubic(Math.min(1, this.phaseTime / INDICATOR.fadeInMs));

      const len = Math.hypot(state.drag.x, state.drag.y);
      const targetReach = Math.min(len, INDICATOR.headTravel);
      if (len > 0.5) {
        const targetAngle = Math.atan2(state.drag.y, state.drag.x);
        // From (almost) a circle there's nothing to rotate - just point.
        this.angle = this.reach < 2
          ? targetAngle
          : easeAngle(this.angle, targetAngle, INDICATOR.turnTime, dt);
      }
      this.reach = easeToward(this.reach, targetReach, INDICATOR.stretchTime, dt);
    } else {
      // Release: tail eases back into the head, then fade out.
      this.phaseTime += ms;
      const r = Math.min(1, this.phaseTime / INDICATOR.retractMs);
      this.reach = this.releaseReach * (1 - easeOutCubic(r));
      const f = (this.phaseTime - INDICATOR.retractMs) / INDICATOR.fadeOutMs;
      this.alpha = f <= 0 ? 1 : 1 - easeInOutSine(Math.min(1, f));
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

  // Shape for the current stretch, in local coordinates: head centre at
  // (0,0), pointing along +x. Returns the measurements draw() needs.
  shape() {
    const t = Math.min(1, this.reach / INDICATOR.headTravel);
    const r = lerp(INDICATOR.restRadius, INDICATOR.headRadius, t);
    // Distance from head centre back to the tail tip: the head's own
    // radius at rest, the full reach (tip exactly on the touch point) at
    // full stretch, blended smoothly in between.
    const tailBack = r * (1 - t);
    const length = Math.hypot(this.reach, tailBack);
    // Tip half-width: the whole radius at rest (so it's a circle),
    // narrowing to a soft point.
    const w = lerp(INDICATOR.tipWidth / 2, r, Math.pow(1 - t, 1.5));
    return { t, r, length, w };
  }

  // Builds the droplet from cubic curves only (circle arcs are drawn as
  // cubics too). Local frame: head centre at (0,0), pointing along +x,
  // rounded tip centred at (-D, 0) with radius w.
  //
  // The sides run between the head and tip circles along their shared
  // tangent, joined smoothly to both. `waist` nudges the joints round
  // each circle so the side bows very slightly inward.
  tracePath(ctx, { t, r, length, w }) {
    const D = length - w;
    const c = -(r - w) / D; // cos of the tangent angle
    if (!(D > 0) || c <= -1) {
      arcPath(ctx, 0, 0, r, 0, Math.PI * 2, true);
      ctx.closePath();
      return;
    }
    const alpha = Math.acos(c);
    const waist = INDICATOR.waist * t;
    const ah = Math.min(Math.PI - 0.01, alpha + waist); // head joint angle
    const at = Math.max(0.01, alpha - waist);           // tip joint angle

    const hx = r * Math.cos(ah), hy = r * Math.sin(ah);
    const tx = -D + w * Math.cos(at), ty = w * Math.sin(at);
    const handle = Math.hypot(tx - hx, ty - hy) / 3;
    // Unit tangents (direction of travel round the outline).
    const hdx = -Math.sin(ah), hdy = Math.cos(ah);
    const tdx = -Math.sin(at), tdy = Math.cos(at);

    // Head: front arc from -ah round to +ah.
    arcPath(ctx, 0, 0, r, -ah, ah, true);
    // Side down to the tip.
    ctx.bezierCurveTo(hx + hdx * handle, hy + hdy * handle,
                      tx - tdx * handle, ty - tdy * handle, tx, ty);
    // Rounded tip: back arc from +at round to -at.
    arcPath(ctx, -D, 0, w, at, Math.PI * 2 - at, false);
    // Mirrored side back up to the head.
    // (Exactly the first side, reflected across the axis and reversed.)
    ctx.bezierCurveTo(tx - tdx * handle, -(ty - tdy * handle),
                      hx + hdx * handle, -(hy + hdy * handle), hx, -hy);
    ctx.closePath();
  }

  draw() {
    const ctx = this.ctx;
    const I = INDICATOR;
    const s = this.shape();
    const breathe = lerp(I.breatheMin, 1,
      0.5 + 0.5 * Math.sin((this.time / I.breathePeriod) * Math.PI * 2));
    const alpha = this.alpha * breathe;

    this.clear();
    ctx.save();
    // Move to the head centre and point along the drag.
    ctx.translate(
      this.origin.x + Math.cos(this.angle) * this.reach,
      this.origin.y + Math.sin(this.angle) * this.reach
    );
    ctx.rotate(this.angle);

    ctx.beginPath();
    this.tracePath(ctx, s);
    ctx.fillStyle = `rgba(${I.color}, ${I.fillAlpha * alpha})`;
    ctx.fill();
    ctx.lineWidth = I.lineWidth;
    ctx.strokeStyle = `rgba(${I.color}, ${I.strokeAlpha * alpha})`;
    ctx.stroke();

    // Inner echo: same shape, smaller. Scaled around a point that slides
    // from the head centre (concentric circle at rest) toward the tail
    // tip as it stretches, so the two tips (nearly) meet.
    const pivotX = -s.length * I.echoTipShare * easeOutCubic(s.t);
    ctx.translate(pivotX, 0);
    ctx.scale(I.echoScale, I.echoScale);
    ctx.translate(-pivotX, 0);
    ctx.beginPath();
    this.tracePath(ctx, s);
    ctx.lineWidth = I.lineWidth / I.echoScale; // keep it 1 point
    ctx.strokeStyle = `rgba(${I.color}, ${I.echoAlpha * alpha})`;
    ctx.stroke();

    ctx.restore();
  }

  destroy() {
    window.removeEventListener('resize', this.onResize);
    this.canvas.remove();
  }
}
