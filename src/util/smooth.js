// Frame-rate-independent smoothing helpers. Same result at 30, 60 or 120 fps.

// Move `current` toward `target` so it gets ~95% of the way in `duration`
// seconds (exponential ease: fast at first, gentle at the end).
export function easeToward(current, target, duration, dt) {
  if (duration <= 0) return target;
  return current + (target - current) * (1 - Math.exp((-3 * dt) / duration));
}

// Classic per-frame lerp factor (tuned at 60 fps) adjusted for real dt.
export function lerpFactor(perFrameAt60, dt) {
  return 1 - Math.pow(1 - perFrameAt60, dt * 60);
}
