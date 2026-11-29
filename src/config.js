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
  faint: 0xbdbdbd,      // touch marker (drawn at low alpha)
};

export const PLAYER = {
  speed: 48,        // game pixels per second
  hitboxWidth: 8,   // collision box, centred on the sprite
  hitboxHeight: 12,
};

export const CONTROLS = {
  zoneFraction: 0.33, // bottom part of the screen used for touch control
  deadZone: 6,        // game pixels the finger must drag before he moves
  markerRadius: 10,   // faint circle where the finger first touched
  markerAlpha: 0.18,
  fadeHeight: 28,     // height of the transparent-to-black edge on the panel
};
