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
  speed: 48,        // game pixels per second
  hitboxWidth: 8,   // collision box, centred on the sprite
  hitboxHeight: 12,
};

export const CONTROLS = {
  zoneFraction: 0.25,     // bottom part of the screen used for touch control
  fadeHeight: 28,         // game pixels: transparent-to-black edge on the panel

  // Sizes below are in SCREEN pixels (what your finger feels), converted
  // to game pixels at runtime so they feel the same on any phone.
  deadZone: 6,            // drag less than this and he doesn't move
  indicatorRadius: 48,    // teardrop's resting circle
  headTravel: 2 / 3,      // head can move this fraction of the radius
  minSpeedFraction: 0.2,  // speed just past the dead zone (1 = full speed)

  indicatorAlpha: 0.22,   // how faint the teardrop is
  fadeOutMs: 180,         // fade after the finger lifts
};
