import { COLORS } from '../config.js?v=20261129090107';

// The player's shape as a filled 16x16 silhouette. Only its outline is
// drawn (see makeOutlineTexture), so edit this to change his shape.
const PLAYER_SILHOUETTE = [
  '................',
  '......####......',
  '.....######.....',
  '.....######.....',
  '.....######.....',
  '......####......',
  '....########....',
  '...##########...',
  '...##########...',
  '...##.####.##...',
  '...##.####.##...',
  '...##.####.##...',
  '.....##..##.....',
  '.....##..##.....',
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
  ['player', 'panel'].forEach((k) => scene.textures.exists(k) && scene.textures.remove(k));
  makeOutlineTexture(scene, 'player', PLAYER_SILHOUETTE, COLORS.character);
  makePanelTexture(scene, 'panel', view.width, view.fadeHeight, view.zoneHeight);
  // Pixel art stays crisp; the panel's gradient stays smooth.
  scene.textures.get('player').setFilter(Phaser.Textures.FilterMode.NEAREST);
}

export { makeOutlineTexture };
