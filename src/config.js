// Shared settings. Tweak numbers here rather than inside the game code.

export const TILE = 16; // pixels per map tile (in game pixels)

// The game is drawn at a low resolution and scaled up with crisp pixels.
// Width is fixed; height is picked at startup to match the phone's shape.
export const VIEW_WIDTH = 180;

// Palette: keep it to a handful of shades.
export const COLORS = {
  black: 0x000000,      // floor, background, control panel
  wall: 0x4a4a4a,       // wall outlines
  character: 0xbdbdbd,  // the player
  faint: 0xbdbdbd,      // touch indicator (drawn at low alpha)
};

export const PLAYER = {
  speed: 48,          // top speed, game pixels per second
  hitboxWidth: 8,     // collision box, centred on the sprite
  hitboxHeight: 12,
  accelTime: 0.3,     // seconds to (nearly) reach the target speed
  stopTime: 0.5,      // seconds to glide to a stop after letting go
  bobHeight: 1,       // floating bob, game pixels up and down
  bobPeriod: 2,       // seconds per bob cycle
  maxLeanDeg: 6,      // tilt toward the direction of travel at full speed
};

export const CAMERA = {
  lerp: 0.08,         // fraction of the gap closed per frame at 60 fps
};

export const CONTROLS = {
  zoneFraction: 0.25,     // bottom part of the screen used for touch control
  fadeHeight: 28,         // game pixels: transparent-to-black edge on the panel

  // Sizes below are in SCREEN POINTS (CSS pixels) - the same physical size
  // on every phone, whatever the game scale or pixel ratio.
  deadZone: 6,            // drag less than this and he doesn't move
  indicatorRadius: 48,    // teardrop head (and resting circle) radius
  headTravel: 32,         // max distance of the head from the touch point
  tailMinRadius: 24,      // tail circle shrinks to this at full stretch
  minSpeedFraction: 0.2,  // speed just past the dead zone (1 = full speed)
  inputSmoothing: 0.08,   // seconds for the drag to (nearly) catch up

  indicatorAlpha: 0.25,   // how faint the teardrop is
  snapBackMs: 150,        // teardrop returns to a circle after lifting...
  fadeOutMs: 180,         // ...then fades out
};
