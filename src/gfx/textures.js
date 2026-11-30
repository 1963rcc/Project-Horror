import { COLORS } from '../config.js?v=20261130104118';

// The player as filled 16x16 silhouettes; only the outline is drawn
// (see makeOutlineTexture). Front/back frames alternate legs and arms;
// side frames are a profile with a stride (flipped for walking left).
const HEAD_BODY = [
  '................',
  '......####......',
  '.....######.....',
  '.....######.....',
  '.....######.....',
  '......####......',
  '....########....',
  '...##########...',
  '...##########...',
];
export const PLAYER_FRAMES = {
  'player-idle': [...HEAD_BODY,
    '...##.####.##...',
    '...##.####.##...',
    '...##.####.##...',
    '.....##..##.....',
    '.....##..##.....',
    '.....##..##.....',
    '................'],
  'player-walk0': [...HEAD_BODY,
    '...##.####.##...',
    '...##.####.##...',
    '.....#####.##...',
    '.....##..##.....',
    '.....##..##.....',
    '.....##.........',
    '................'],
  'player-walk1': [...HEAD_BODY,
    '...##.####.##...',
    '...##.####.##...',
    '...##.#####.....',
    '.....##..##.....',
    '.....##..##.....',
    '.........##.....',
    '................'],
  'player-side0': [
    '................',
    '......####......',
    '.....######.....',
    '.....######.....',
    '......######....',
    '......####......',
    '.....######.....',
    '....########....',
    '....########....',
    '...##.#####.#...',
    '...#..#####.##..',
    '......#####.....',
    '.....##..##.....',
    '....##....##....',
    '...##......##...',
    '................'],
  'player-side1': [
    '................',
    '......####......',
    '.....######.....',
    '.....######.....',
    '......######....',
    '......####......',
    '.....######.....',
    '.....######.....',
    '.....######.....',
    '.....######.....',
    '.....######.....',
    '......####......',
    '......####......',
    '......####......',
    '......####......',
    '................'],
};
const PLAYER_SILHOUETTE = PLAYER_FRAMES['player-idle'];

// The Listener: very tall, hunched, arms to its knees, long fingers, and
// where a face should be, one huge ear. Drawn as a solid dark shape with
// a pale edge, so it blots out what's behind it.
const LISTENER = [
  '......###.......',
  '.....#####......',
  '....##.####.....',
  '....#...###.....',
  '....##..###.....',
  '.....######.....',
  '......####......',
  '....########....',
  '...##########...',
  '..###.####.###..',
  '..##..####..##..',
  '.##...####...##.',
  '.##...####...##.',
  '.#....####....#.',
  '.#....####....#.',
  '##....####....##',
  '#.#...####...#.#',
  '#.#...#..#...#.#',
  '......#..#......',
  '......#..#......',
  '......#..#......',
  '.....##..##.....',
  '.....#....#.....',
  '....##....##....',
];

// Solid silhouette: dark fill, pale outline.
function makeSilhouetteTexture(scene, key, rows, fill, line) {
  const h = rows.length;
  const w = rows[0].length;
  const filled = (x, y) => x >= 0 && y >= 0 && x < w && y < h && rows[y][x] === '#';
  const g = scene.make.graphics({ add: false });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!filled(x, y)) continue;
      const edge = !filled(x - 1, y) || !filled(x + 1, y) || !filled(x, y - 1) || !filled(x, y + 1);
      g.fillStyle(edge ? line : fill, 1);
      g.fillRect(x, y, 1, 1);
    }
  }
  g.generateTexture(key, w, h);
  g.destroy();
}

// Margaret Hale, fifty-something: long coat, long hair.
const MARGARET = [
  '................',
  '......####......',
  '.....######.....',
  '....########....',
  '....########....',
  '....#.####.#....',
  '....########....',
  '...##########...',
  '...##########...',
  '...##.####.##...',
  '...##.####.##...',
  '....########....',
  '....########....',
  '....###..###....',
  '.....##..##.....',
  '................',
];

// Thomas Hale, seven years old for forty years. Small, sitting.
const THOMAS = [
  '................',
  '................',
  '................',
  '................',
  '......####......',
  '.....######.....',
  '.....######.....',
  '......####......',
  '.....######.....',
  '....########....',
  '....#.####.#....',
  '....########....',
  '...##########...',
  '...##########...',
  '................',
  '................',
];

// A sleepwalker: someone standing perfectly still, arms at their sides.
const SLEEPER = [
  '................',
  '......####......',
  '.....######.....',
  '.....######.....',
  '.....######.....',
  '......####......',
  '.....######.....',
  '....########....',
  '....#.####.#....',
  '....#.####.#....',
  '....#.####.#....',
  '......#..#......',
  '......#..#......',
  '......#..#......',
  '.....##..##.....',
  '................',
];

// Turns a silhouette into an outline-only texture: a pixel is kept if it
// is filled and touches an empty pixel (or the edge).
function makeOutlineTexture(scene, key, rows, color) {
  const h = rows.length;
  const w = rows[0].length;
  const filled = (x, y) => x >= 0 && y >= 0 && x < w && y < h && rows[y][x] === '#';
  const g = scene.make.graphics({ add: false });
  g.fillStyle(color, 1);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!filled(x, y)) continue;
      const edge = !filled(x - 1, y) || !filled(x + 1, y) || !filled(x, y - 1) || !filled(x, y + 1);
      if (edge) g.fillRect(x, y, 1, 1);
    }
  }
  g.generateTexture(key, w, h);
  g.destroy();
}

// Vertical strip: transparent at the top, fading to solid black, then
// solid black for the rest. Used for the control panel.
function makePanelTexture(scene, key, width, fadeHeight, solidHeight) {
  const height = fadeHeight + solidHeight;
  const tex = scene.textures.createCanvas(key, width, height);
  const ctx = tex.getContext();
  const grad = ctx.createLinearGradient(0, 0, 0, fadeHeight);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, fadeHeight);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, fadeHeight, width, solidHeight);
  tex.refresh();
}

export function createTextures(scene, view) {
  ['player', 'panel', ...Object.keys(PLAYER_FRAMES)].forEach((k) => scene.textures.exists(k) && scene.textures.remove(k));
  makeOutlineTexture(scene, 'player', PLAYER_SILHOUETTE, COLORS.character);
  Object.entries(PLAYER_FRAMES).forEach(([k, rows]) => {
    makeOutlineTexture(scene, k, rows, COLORS.character);
    scene.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);
  });
  makePanelTexture(scene, 'panel', view.width, view.fadeHeight, view.zoneHeight);
  // Eli (a step dimmer) and Mom (warmer): same walk cycle as the player.
  [['eli', 0x8fa6bd], ['mom', 0xc4b8a4]].forEach(([prefix, color]) => {
    Object.entries(PLAYER_FRAMES).forEach(([k, rows]) => {
      const key = k.replace('player', prefix);
      if (scene.textures.exists(key)) scene.textures.remove(key);
      makeOutlineTexture(scene, key, rows, color);
      scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    });
  });
  [['sleeper', SLEEPER, 0x5e5e5e], ['margaret', MARGARET, 0xb0a890], ['thomas', THOMAS, 0xdedede]].forEach(([k, rows, c]) => {
    if (scene.textures.exists(k)) scene.textures.remove(k);
    makeOutlineTexture(scene, k, rows, c);
    scene.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);
  });
  if (scene.textures.exists('listener')) scene.textures.remove('listener');
  makeSilhouetteTexture(scene, 'listener', LISTENER, 0x080808, 0xb4b4b4);
  scene.textures.get('listener').setFilter(Phaser.Textures.FilterMode.NEAREST);
  if (!scene.textures.exists('pebble')) {
    const g = scene.make.graphics({ add: false });
    g.fillStyle(0xcfcfcf, 1);
    g.fillRect(0, 0, 2, 2);
    g.generateTexture('pebble', 2, 2);
    g.destroy();
  }
  // Pixel art stays crisp; the panel's gradient stays smooth.
  scene.textures.get('player').setFilter(Phaser.Textures.FilterMode.NEAREST);
}

export { makeOutlineTexture };
