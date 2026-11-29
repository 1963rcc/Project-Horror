import { makeOutlineTexture } from './textures.js?v=20261129093426';

// Furniture and story objects as small shaded pixel art.
//
// Each sprite is a grid of characters:
//   X  light edge     x  mid tone     d  dark detail
//   w  highlight      .  transparent
// Interactive objects are drawn a step brighter than walls so they read
// as "things" inside the flashlight.
const SHADES = { X: '#b9b9b9', x: '#7d7d7d', d: '#3e3e3e', w: '#e2e2e2' };

export const FIGURE_COLOR = 0x8a8a8a;

export const PROPS = {
  // Open music box: mirror in the lid, a tiny dancer, winding key on the side.
  musicBox: [
    '...XXXXXXXXXX...',
    '...XddddddddX...',
    '...XdwwwwwwdX...',
    '...XddddddddX...',
    '...XXXXXXXXXX...',
    '.......w........',
    '......XwX.......',
    '.......X........',
    '......xXx.......',
    '.XXXXXXXXXXXXX..',
    '.XxxxxxxxxxxxXXX',
    '.XxXXXXXXXXXxX.X',
    '.XxXdwdwdwdXxXXX',
    '.XxXXXXXXXXXxX..',
    '.XxxxxxxxxxxxX..',
    '.XXXXXXXXXXXXX..',
  ],
  smallTable: [
    'XXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXX',
    '.Xd........dX.',
    '.Xd........dX.',
    '.XX........XX.',
  ],
  // Tall clock: face, empty pendulum window, pendulum lying at its feet.
  clock: [
    '..XXXXXX..',
    '.XxxxxxxX.',
    'XXXXXXXXXX',
    'XdXwwwwXdX',
    'XdwXddXwdX',
    'XdwdXddwdX',
    'XdXwwwwXdX',
    'XXXXXXXXXX',
    '.XddddddX.',
    '.XdXXXXdX.',
    '.XdX..XdX.',
    '.XdX..XdX.',
    '.XdX..XdX.',
    '.XdXXXXdX.',
    '.XddddddX.',
    'XXXXXXXXXX',
    'XxxxxxxxxX',
    'XXXXXXXXXX',
    '..........',
    'Xxxxxxxw..',
  ],
  coatRack: [
    '..X......X..',
    '..XX....XX..',
    '...XXXXXX...',
    '....xXXx....',
    '...xxXXxx...',
    '..xxxXXxxx..',
    '..xxxXXxxx..',
    '..xdxXXxdx..',
    '..xxxXXxxx..',
    '...xxXXxx...',
    '.....XX.....',
    '.....XX.....',
    '.....XX.....',
    '...XXXXXX...',
    '..XX....XX..',
  ],
  // Framed embroidery with rows of stitched letters.
  sampler: [
    'XXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxX',
    'XxwwwwwwwwwwwwxX',
    'Xxwd.dd.d.dd.wxX',
    'XxwwwwwwwwwwwwxX',
    'Xxw.dd.ddd.d.wxX',
    'XxwwwwwwwwwwwwxX',
    'XxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXX',
  ],
  // Dining table seen from the front: plates and a candle.
  table: [
    '..........w.............',
    '..........X.............',
    'XXXXXXXXXXXXXXXXXXXXXXXX',
    'XxwwxxxxxwwxxxxxwwxxxwwX',
    'XxxxxxxxxxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXXXXXXXXXX',
    '.Xd..................dX.',
    '.Xd..................dX.',
    '.XX..................XX.',
  ],
  chair: [
    '.XXXXXX.',
    '.XdxxdX.',
    '.XdxxdX.',
    '.XXXXXX.',
    'XXXXXXXX',
    'XxxxxxxX',
    'XXXXXXXX',
    'Xd....dX',
    'XX....XX',
  ],
  // Fireplace with grate and grey ash.
  fireplace: [
    'XXXXXXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXXXXXX',
    '.XxxXddddddddddXxxX.',
    '.XxxXd........dXxxX.',
    '.XxxXd........dXxxX.',
    '.XxxXd.x.wx.x.dXxxX.',
    '.XxxXdxxxxxxxxdXxxX.',
    '.XxxXdXdXdXdXddXxxX.',
    '.XXXXXXXXXXXXXXXXXX.',
  ],
  // Family portrait: four people, the last face scratched out.
  portrait: [
    'XXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxX',
    'Xxd..........dxX',
    'Xxd.ww.ww.w.wdxX',
    'Xxd.ww.ww.w.dwxX',
    'Xxd.XX.XX.X.XdxX',
    'Xxd.XX.XX.XXXdxX',
    'Xxd.XX.XX.XXXdxX',
    'XxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXX',
  ],
  // A dust sheet over an armchair... with the shape of someone under it.
  sofa: [
    '.......XXX......',
    '......XwwwX.....',
    '......XwwwX.....',
    '...XXXXwwwXXXX..',
    '..XwwwwwwwwwwwX.',
    '.XwwwwwwwwwwwwwX',
    '.XwwxwwwwwwxwwwX',
    '.XwwxwwwwwwxwwwX',
    '.XwxwwxwwxwwxwwX',
    'XwxwwxwwwwxwwxwX',
    'XXXXXXXXXXXXXXXX',
  ],
  // Sideboard with two drawers and handles.
  sideboard: [
    'XXXXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXXXX',
    'XxxxxxxxXxxxxxxxxX',
    'XxxxwwxxXxxxwwxxxX',
    'XxxxxxxxXxxxxxxxxX',
    'XXXXXXXXXXXXXXXXXX',
    'XddddddddddddddddX',
    'XXXXXXXXXXXXXXXXXX',
    '.XX............XX.',
  ],
  // Wall telephone with bells and a dial; the cord hangs cut.
  phone: [
    '.XXXXXXXX.',
    'XwXxxxxXwX',
    'XXxxxxxxXX',
    '.XxXXXXxX.',
    '.XxXwwXxX.',
    '.XxXwwXxX.',
    '.XxXXXXxX.',
    '.XxxxxxxX.',
    '.XXXXXXXX.',
    '....x.....',
    '....x.....',
    '.....x....',
    '....x.....',
  ],
  // Sink full of towel-wrapped dishes.
  sink: [
    '.....XXX......',
    '.....X.X......',
    'XXXXXXXXXXXXXX',
    'XxwwxwwxwwxwxX',
    'XxwwxwwxwwxwxX',
    'XXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxX',
    'XxxxxwwxxxxxxX',
    'XxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXX',
  ],
  // Icebox with a note pinned to it.
  icebox: [
    'XXXXXXXXXX',
    'XxxxxxxxxX',
    'XxwwwwxxxX',
    'XxwddwxxwX',
    'XxwwwwxxwX',
    'XxxxxxxxxX',
    'XXXXXXXXXX',
    'XxxxxxxxxX',
    'XxxxxxxxwX',
    'XxxxxxxxwX',
    'XxxxxxxxxX',
    'XxxxxxxxxX',
    'XXXXXXXXXX',
    '.X......X.',
  ],
  // Desk with an open diary on it.
  desk: [
    '.....wwwwwwww.....',
    '.....wddwwddw.....',
    '.....wwwwXwww.....',
    'XXXXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXXXX',
    'XxxxxX......XxxxxX',
    'XxwxxX......XxwxxX',
    'XxxxxX......XxxxxX',
    'XXXXXX......XXXXXX',
  ],
  // Bookshelf full of books.
  bookshelf: [
    'XXXXXXXXXXXXXXXXXX',
    'XxXdXwXxXdXxXwXdxX',
    'XxXdXwXxXdXxXwXdxX',
    'XXXXXXXXXXXXXXXXXX',
    'XdXxXdXwXxXdXxXwxX',
    'XdXxXdXwXxXdXxXwxX',
    'XXXXXXXXXXXXXXXXXX',
    'XxXwXdXxXdXwXxXdxX',
    'XxXwXdXxXdXwXxXdxX',
    'XXXXXXXXXXXXXXXXXX',
  ],
  // Boarded window.
  window: [
    'XXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxX',
    'XdwwwwwwwwwwwwdX',
    'XxxxxxxxxxxxxxxX',
    'XdwwwwwwwwwwwwdX',
    'XxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXX',
  ],
  // Oval mirror over a basin.
  mirror: [
    '...XXXX...',
    '..XwwwwX..',
    '.XwdddxwX.',
    '.XwddxxwX.',
    '.XwdxxxwX.',
    '.XwxxxdwX.',
    '..XwwwwX..',
    '...XXXX...',
    '....XX....',
    'XXXXXXXXXX',
    'XxxwwwwxxX',
    '.XXXXXXXX.',
  ],
  // Claw-foot bathtub full of folded towels.
  bathtub: [
    'XXXXXXXXXXXXXXXXXX',
    'XwwxwwxwwxwwxwwxwX',
    'XwwxwwxwwxwwxwwxwX',
    'XxxxxxxxxxxxxxxxxX',
    '.XxxxxxxxxxxxxxxX.',
    '..XXXXXXXXXXXXXX..',
    '..X.X........X.X..',
  ],
  // Crib with bars, packed with cotton.
  crib: [
    'XXXXXXXXXXXXXXXX',
    'XwwwwwwwwwwwwwwX',
    'XXdXdXdXdXdXdXdX',
    'XwXwXwXwXwXwXwXX',
    'XwXwXwXwXwXwXwXX',
    'XwXwXwXwXwXwXwXX',
    'XXXXXXXXXXXXXXXX',
    'Xx............xX',
    'XX............XX',
  ],
  rockingHorse: [
    '..........XXX...',
    '.........XwXXX..',
    '.........XXXX...',
    '..XXXXXXXXXX....',
    '.XxxxxxxxxxX....',
    'X.XxxxxxxxX.....',
    '..XX.....XX.....',
    '..XX.....XX.....',
    'XXXXXXXXXXXXXXXX',
    '.XX..........XX.',
  ],
  // ---- Episode 2: the cellar ----
  barrel: [
    '..XXXXXXXX..',
    '.XxxxxxxxxX.',
    'XXXXXXXXXXXX',
    'XxxxxxxxxxxX',
    'XdxxxxxxxxdX',
    'XXXXXXXXXXXX',
    'XxxxxxxxxxxX',
    'XdxxxxxxxxdX',
    'XXXXXXXXXXXX',
    '.XxxxxxxxxX.',
    '..XXXXXXXX..',
  ],
  wineRack: [
    'XXXXXXXXXXXXXXXX',
    'XwdXwdXwdXwdXwdX',
    'XddXddXddXddXddX',
    'XXXXXXXXXXXXXXXX',
    'XwdXwdXddXwdXwdX',
    'XddXddXddXddXddX',
    'XXXXXXXXXXXXXXXX',
    'XwdXddXwdXwdXddX',
    'XddXddXddXddXddX',
    'XXXXXXXXXXXXXXXX',
  ],
  coal: [
    '......XXXX......',
    '....XXddddXX....',
    '...XddxdddddX...',
    '..XdddddxddddX..',
    '.XddxddddddxddX.',
    'XdddddddxddddddX',
    'XXXXXXXXXXXXXXXX',
  ],
  chute: [
    'XXXXXXXXXXXX',
    'XxxxxxxxxxxX',
    'XxddddddddxX',
    'Xxd......dxX',
    'Xxd......dxX',
    'XxddddddddxX',
    'XxxxxwwxxxxX',
    'XXXXXXXXXXXX',
  ],
  chuteOpen: [
    'XXXXXXXXXXXX',
    'XxxxxxxxxxxX',
    'Xx........xX',
    'Xx........xX',
    'Xx........xX',
    'Xx........xX',
    'XxxxxxxxxxxX',
    'XXXXXXXXXXXX',
  ],
  boiler: [
    '....XXXXXXXX....',
    '...XxxxxxxxxX...',
    '..XxxxxxxxxxxX..',
    '..XxwxxxxxxxxX..',
    '..XxxxxxxxxxxX..',
    '..XXXXXXXXXXXX..',
    '..XxdddXXdddxX..',
    '..Xxd.wXXw.dxX..',
    '..XxdddXXdddxX..',
    '..XXXXXXXXXXXX..',
    '..XxxxxxxxxxxX..',
    '.XXXXXXXXXXXXXX.',
    '.X............X.',
  ],
  workbenchBar: [
    '..Xw..............',
    '...wwwwwwwwwwww...',
    '..............wX..',
    'XXXXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXXXX',
    'Xd..............dX',
    'XX..............XX',
  ],
  workbench: [
    '..................',
    '.....dd...........',
    '....dddd....d.....',
    'XXXXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXXXX',
    'Xd..............dX',
    'XX..............XX',
  ],
  stairs: [
    'XXXXXXXXXXXXXXXX',
    'XddddddddddddddX',
    'XdwwwwwwwwwwwwdX',
    'XXXXXXXXXXXXXXXX',
    '.XxxxxxxxxxxxxX.',
    '.XXXXXXXXXXXXXX.',
    '..XxxxxxxxxxxX..',
    '..XXXXXXXXXXXX..',
    '...XxxxxxxxxX...',
    '...XXXXXXXXXX...',
  ],
  blanket: [
    '.XXXXXXXXXXXX.',
    'XwwxwwxwwxwwxX',
    'XwxwwxwwxwwxwX',
    'XwwxwwxwwxwwxX',
    'XXXXXXXXXXXXXX',
  ],
  recorder: [
    'XXXXXXXXXXXX',
    'X.XXX..XXX.X',
    'XXwdwXXwdwXX',
    'XXdXdXXdXdXX',
    'XXwdwXXwdwXX',
    'X.XXX..XXX.X',
    'XXXXXXXXXXXX',
    'XxwxxxxxxdxX',
    'XXXXXXXXXXXX',
  ],
  rubble: [
    '....XX......',
    '..XXddX.XX..',
    '.XddxdXXddX.',
    'XdxddddxdddX',
    'XXXXXXXXXXXX',
  ],
  crate: [
    'XXXXXXXXXXXX',
    'XdxxxxxxxxdX',
    'XxdxxxxxxdxX',
    'XxxdxxxxdxxX',
    'XxxxdxxdxxxX',
    'XxxxxddxxxxX',
    'XxxxdxxdxxxX',
    'XXXXXXXXXXXX',
  ],
  // ---- Episode 3: the grounds ----
  well: [
    '.XXXXXXXXXXXXXX.',
    '.X............X.',
    '.X.....ww.....X.',
    '.X.....dd.....X.',
    '.X.....dd.....X.',
    'XXXXXXXXXXXXXXXX',
    'XxdxxdxxdxxdxxdX',
    'XdxxdxxdxxdxxdxX',
    'XxdxxdxxdxxdxxdX',
    'XXXXXXXXXXXXXXXX',
  ],
  gravestone: [
    '..XXXXXX..',
    '.XxxxxxxX.',
    'XxxxxxxxxX',
    'XxwwwwwwxX',
    'XxxxxxxxxX',
    'XxwwwwxxxX',
    'XxxxxxxxxX',
    'XXXXXXXXXX',
  ],
  graveCross: [
    '...XXX...',
    '...XxX...',
    'XXXXxXXXX',
    'XxxxxxxxX',
    'XXXXxXXXX',
    '...XxX...',
    '...XxX...',
    '..XXXXX..',
  ],
  statue: [
    '....XXX.....',
    'X..XxxxX..X.',
    'XX.XxxxX.XX.',
    'XxX.XxX.XxX.',
    '.XxXXxXXxX..',
    '..XxxxxxX...',
    '...XxxxX....',
    '...XxxxX....',
    '..XxxxxxX...',
    '..XxxxxxX...',
    '.XXXXXXXXX..',
    '.XxxxxxxxX..',
    '.XXXXXXXXX..',
  ],
  pots: [
    '..d......d.....',
    '.ddd....ddd....',
    'XXXXX..XXXXX...',
    '.XxX....XxX....',
    '.XxX....XxX....',
    'XXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXX',
    'X.............X',
  ],
  spool: [
    'XXXXXXXXXX',
    'XdwdwdwdwX',
    '.XwdwdwdX.',
    '.XdwdwdwX.',
    '.XwdwdwdX.',
    'XdwdwdwdwX',
    'XXXXXXXXXX',
  ],
  bush: [
    '....XXXX......',
    '..XXxxxxXX....',
    '.XxxdxxxxxXX..',
    'XxxxxxxdxxxxX.',
    'XxdxxxxxxxdxxX',
    'XxxxxxdxxxxxxX',
    '.XxxxxxxxdxxX.',
    '..XXXXXXXXXX..',
  ],
  // ---- Episode 4: Main Street and the exchange ----
  phoneBooth: [
    'XXXXXXXXXX',
    'XwwwwwwwwX',
    'XXXXXXXXXX',
    'Xd.XXXX.dX',
    'Xd.XwwX.dX',
    'Xd.XddX.dX',
    'Xd.XXXX.dX',
    'Xd..x...dX',
    'Xd...x..dX',
    'Xd......dX',
    'Xd......dX',
    'XXXXXXXXXX',
  ],
  switchboard: [
    'XXXXXXXXXXXXXXXXXX',
    'XdwdwdwdwdwdwdwdwX',
    'XwdwdwdwdwdwdwdwdX',
    'XdwdwdwdwdwdwdwdwX',
    'XXXXXXXXXXXXXXXXXX',
    'Xx.x.x.x.x.x.x.xxX',
    'Xx.x.x.x.x.x.x.xxX',
    'XXXXXXXXXXXXXXXXXX',
    'Xd..............dX',
  ],
  breakerUp: [
    'XXXXXXXXXX',
    'XxxxxxxxxX',
    'XxxxwwxxxX',
    'XxxxXXxxxX',
    'XxxxXXxxxX',
    'XxxdddxxxX',
    'XxxxxxxxxX',
    'XxwxxxxdxX',
    'XXXXXXXXXX',
  ],
  breakerDown: [
    'XXXXXXXXXX',
    'XxxxxxxxxX',
    'XxxxxxxxxX',
    'XxxdddxxxX',
    'XxxxXXxxxX',
    'XxxxXXxxxX',
    'XxxxwwxxxX',
    'XxdxxxxwxX',
    'XXXXXXXXXX',
  ],
  washer: [
    'XXXXXXXXXXXX',
    'XxwxxxxxxdxX',
    'XXXXXXXXXXXX',
    'XxxXXXXXXxxX',
    'XxXdddddXXxX',
    'XxXd..wdXXxX',
    'XxXdddddXXxX',
    'XxxXXXXXXxxX',
    'XXXXXXXXXXXX',
  ],
  counter: [
    '..w..w...w..w...',
    '.XXX.XXX.XXX.XX.',
    'XXXXXXXXXXXXXXXX',
    'XwwwwwwwwwwwwwwX',
    'XxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXX',
  ],
  operatorDesk: [
    'XXXXXXXXXXXXXX',
    'XdwdwdwdwdwdwX',
    'XXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXX',
    'Xd..........dX',
  ],
  // ---- Episode 5: Margaret's shack ----
  radio: [
    '.......X........',
    '.......X........',
    'XXXXXXXXXXXXXXXX',
    'XdwdXxxxxxXwXwXX',
    'XwdwXxwwwxXdXdXX',
    'XdwdXxxxxxXwXwXX',
    'XXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxX',
    'XXXXXXXXXXXXXXXX',
  ],
  generator: [
    'XXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxX',
    'XxXXXXXXXXXXxX',
    'XxXdxdxdxdxXxX',
    'XxXxdxdxdxdXxX',
    'XxXXXXXXXXXXxX',
    'XxxxxwwxxxxxxX',
    'XXXXXXXXXXXXXX',
    '.XX........XX.',
  ],
  fuelCan: [
    '..XXXX..',
    '..X..X..',
    'XXXXXXXX',
    'XxxxxxxX',
    'XxwwxxxX',
    'XxxxxxxX',
    'XxxxxxxX',
    'XXXXXXXX',
  ],
  battery: [
    '..XX..',
    'XXXXXX',
    'XwwwwX',
    'XxxxxX',
    'XxxxxX',
    'XxxxxX',
    'XXXXXX',
  ],
  carWreck: [
    '.....XXXXXXXX.......',
    '....XddddddddX......',
    '...XdwdddddwddX.....',
    'XXXXXXXXXXXXXXXXXXX.',
    'XxxxxxxxxxxxxxxxxxXX',
    'XxxdxxxxxxxxxxxdxxxX',
    'XXXXXXXXXXXXXXXXXXXX',
    '.XdddX.......XdddX..',
    '..XXX.........XXX...',
  ],
  tires: [
    '...XXXXXX...',
    '..XxdddxX...',
    '..XXXXXXX...',
    '.XXXXXXXXXX.',
    'XxdddxXxdddX',
    'XXXXXXXXXXXX',
  ],
  mast: [
    '.....X.....',
    '....XwX....',
    '.....X.....',
    '....XXX....',
    '....X.X....',
    '...X.X.X...',
    '...X.X.X...',
    '..X..X..X..',
    '..X..X..X..',
    '.X...X...X.',
    '.XXXXXXXXX.',
  ],
  woodpile: [
    '.XXXXXXXXXXXX.',
    'XwdXwdXwdXwdXX',
    'XddXddXddXddXX',
    'XXXXXXXXXXXXXX',
    'XwdXwdXwdXwdXX',
    'XXXXXXXXXXXXXX',
  ],
  // ---- Episode 6: the school ----
  lockers: [
    'XXXXXXXXXXXXXXXX',
    'XxxxXxxxXxxxXxxX',
    'XxdxXxdxXxdxXxdX',
    'XxxxXxxxXxxxXxxX',
    'XxxxXxxxXxxxXxxX',
    'XxwxXxwxXxwxXxwX',
    'XxxxXxxxXxxxXxxX',
    'XXXXXXXXXXXXXXXX',
  ],
  schoolDesk: [
    'XXXXXXXX',
    'XwwxxxxX',
    'XXXXXXXX',
    '.X....X.',
    '.X....X.',
  ],
  chalkboard: [
    'XXXXXXXXXXXXXXXXXX',
    'XddddddddddddddddX',
    'Xdw.ww.www..w.wwdX',
    'XddddddddddddddddX',
    'Xd.ww.w.www.ww.wdX',
    'XddddddddddddddddX',
    'XXXXXXXXXXXXXXXXXX',
    '..XwwX............',
  ],
  piano: [
    'XXXXXXXXXXXXXXXXXX',
    'XxxxxxxxxxxxxxxxxX',
    'XxxxxxxwwxxxxxxxxX',
    'XXXXXXXXXXXXXXXXXX',
    'XwdwdwwdwdwdwwdwdX',
    'XwwwwwwwwwwwwwwwwX',
    'XXXXXXXXXXXXXXXXXX',
    'Xd..............dX',
  ],
  trophyCase: [
    'XXXXXXXXXXXXXX',
    'Xd.w..X..w..dX',
    'Xd.X..w..X..dX',
    'XXXXXXXXXXXXXX',
    'Xd..w....w..dX',
    'XXXXXXXXXXXXXX',
  ],
  // Eli's phone, screen faintly lit.
  eliPhone: [
    'XXXXXX',
    'XwwwwX',
    'XwdwwX',
    'XwwdwX',
    'XwwwwX',
    'XwwwwX',
    'XXXXXX',
    'XXdXXX',
  ],
};

// Musical note (for the music box).
const NOTE = [
  '..XX',
  '..XX',
  '..X.',
  '..X.',
  'XXX.',
  'XXX.',
];

// A person seen from behind (for the hallway glimpse).
export const FIGURE = [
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

// Someone sitting on the floor, hunched, facing away.
export const SITTING = [
  '................',
  '................',
  '................',
  '......####......',
  '.....######.....',
  '.....######.....',
  '.....######.....',
  '......####......',
  '....########....',
  '...##########...',
  '...##########...',
  '...##########...',
  '..############..',
  '..############..',
  '.##############.',
  '................',
];

function shadedTexture(scene, key, rows) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  rows.forEach((row, y) => {
    [...row].forEach((c, x) => {
      if (SHADES[c]) {
        ctx.fillStyle = SHADES[c];
        ctx.fillRect(x, y, 1, 1);
      }
    });
  });
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

export function buildPropTextures(scene) {
  const nearest = (k) => scene.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);
  Object.entries(PROPS).forEach(([k, rows]) => shadedTexture(scene, `prop-${k}`, rows));
  shadedTexture(scene, 'note', NOTE);

  const outline = (key, rows, color) => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    makeOutlineTexture(scene, key, rows, color);
    nearest(key);
  };
  outline('figure', FIGURE, FIGURE_COLOR);
  outline('sitting', SITTING, FIGURE_COLOR);

  // The sitting figure, head turned: two pale eyes in the dark.
  if (scene.textures.exists('sitting-turned')) scene.textures.remove('sitting-turned');
  const g = scene.make.graphics({ add: false });
  g.fillStyle(FIGURE_COLOR, 1);
  const filled = (x, y) => SITTING[y] && SITTING[y][x] === '#';
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (!filled(x, y)) continue;
    if (!filled(x - 1, y) || !filled(x + 1, y) || !filled(x, y - 1) || !filled(x, y + 1)) g.fillRect(x, y, 1, 1);
  }
  g.fillStyle(0xededed, 1);
  g.fillRect(6, 5, 1, 1);
  g.fillRect(9, 5, 1, 1);
  g.generateTexture('sitting-turned', 16, 16);
  g.destroy();
  nearest('sitting-turned');

  // Small dots that hover over something you can inspect.
  if (scene.textures.exists('hint')) scene.textures.remove('hint');
  const h = scene.make.graphics({ add: false });
  h.fillStyle(0xd0d0d0, 1);
  h.fillRect(0, 0, 1, 1);
  h.fillRect(2, 0, 1, 1);
  h.fillRect(4, 0, 1, 1);
  h.generateTexture('hint', 5, 1);
  h.destroy();
  nearest('hint');
}
