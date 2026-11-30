// Shared settings. Tweak numbers here rather than inside the game code.

export const TILE = 16; // pixels per map tile (in game pixels)

// The game is drawn at a low resolution and scaled up with crisp pixels.
// Width is fixed; height is picked at startup to match the phone's shape.
export const VIEW_WIDTH = 180;

// Palette: keep it to a handful of shades.
export const COLORS = {
  black: 0x000000,      // floor, background, control panel
  wall: 0x6e6e6e,       // wall outlines
  character: 0xbdbdbd,  // the player
  faint: 0xbdbdbd,      // touch indicator (drawn at low alpha)
};

export const PLAYER = {
  speed: 48,          // top speed, game pixels per second
  hitboxWidth: 8,     // collision box, centred on the sprite
  hitboxHeight: 12,
  accelTime: 0.12,    // seconds to (nearly) reach the target speed
  stopTime: 0.14,     // seconds to come to a stop after letting go
  stepLength: 6,      // world px walked per animation frame
};

export const CAMERA = {
  lerp: 0.08,         // fraction of the gap closed per frame at 60 fps
};

export const CONTROLS = {
  zoneFraction: 0.25,     // bottom part of the screen used for touch control
  fadeHeight: 28,         // game pixels: transparent-to-black edge on the panel

  // Sizes below are in SCREEN POINTS (CSS pixels) - the same physical size
  // on every phone, whatever the game scale or pixel ratio.
  deadZone: 3,            // drag less than this and he doesn't move
  maxDrag: 24,            // drag for full speed (= knob travel: ring radius - knob radius)
  minSpeedFraction: 0.3,  // speed just past the dead zone (1 = full speed)
  curve: 1.5,             // >1: more of the stick is slow (silent creep, then quiet)
  inputSmoothing: 0.08,   // seconds for the drag to (nearly) catch up
};

// The joystick: a ring where you touch, and a knob that follows your
// finger. Sizes in screen points.
export const JOYSTICK = {
  baseRadius: 42,       // the knob stays fully inside: travel = 42 - 18 = CONTROLS.maxDrag
  knobRadius: 18,
  color: '255, 255, 255',
  baseFill: 0.05,
  baseStroke: 0.4,
  knobFill: 0.22,
  knobStroke: 0.75,
  lineWidth: 1.5,
  followTime: 0.04,     // seconds for the knob to catch the finger
  fadeInMs: 120,
  fadeOutMs: 220,
};

