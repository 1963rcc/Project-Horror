// Procedural 8-bit night scene for the menus. Everything is drawn pixel by
// pixel onto small canvases, then scaled up with nearest-neighbour.
//
// Layers tile horizontally. Each layer's width is chosen so that every
// layer loops in exactly the same time (LOOP_SECONDS), which makes the
// whole scene repeat seamlessly.

export const BG_WIDTH = 160;          // art pixels across the screen
export const LOOP_SECONDS = 80;

export const PALETTE = {
  skyTop: [4, 4, 6],
  skyHorizon: [40, 40, 44],
  star: '#3c3c3f',
  starBright: '#626266',
  moon: '#d6d6ca',
  moonShade: '#b2b2a6',
  glow1: '#1c1c1f',
  glow2: '#18181b',
  hills: '#18181a',
  hillsFar: '#202023',
  window: '#7a7154',
  mid: '#0c0c0d',
  near: '#030303',
};

// Layer widths (art px). Speed = width / LOOP_SECONDS.
export const LAYERS = [
  { key: 'bg-hills', width: 320 },
  { key: 'bg-mid', width: 640 },
  { key: 'bg-near', width: 1280 },
];

// Deterministic random numbers so the scene is always the same.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Draws pixels onto a canvas that wraps horizontally.
class Pixels {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.canvas = document.createElement('canvas');
    this.canvas.width = w;
    this.canvas.height = h;
    this.ctx = this.canvas.getContext('2d');
    this.color = '#000';
  }
  set(c) {
    this.color = c;
    this.ctx.fillStyle = c;
    return this;
  }
  px(x, y) {
    x = Math.round(x);
    y = Math.round(y);
    if (y < 0 || y >= this.h) return;
    x = ((x % this.w) + this.w) % this.w;
    this.ctx.fillRect(x, y, 1, 1);
  }
  rect(x, y, w, h) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j);
  }
  // Bresenham line with thickness.
  line(x0, y0, x1, y1, t = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.rect(x0 - Math.floor((t - 1) / 2), y0, t, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  // Stamp a bitmap (array of strings, '#' = pixel). flip mirrors it.
  bitmap(x, y, rows, flip = false) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = flip ? row[row.length - 1 - i] : row[i];
        if (c === '#') this.px(x + i, y + j);
      }
    });
  }
}

// ---------------- bitmaps ----------------

const WOLF_HOWL = [
  '.............#..',
  '............##..',
  '...........###..',
  '..........####..',
  '.........####...',
  '........#####...',
  '........#####...',
  '.......######...',
  '......#######...',
  '.....########...',
  '....#########...',
  '...##########...',
  '..###########...',
  '.############...',
  '##..##...###....',
  '#...##...##.....',
];

const WOLF_WALK = [
  '...............##.',
  '..............####',
  '.#...........####.',
  '..#########..##...',
  '..############....',
  '..###########.....',
  '..##.##...##.##...',
  '..#..#....#...#...',
  '..#..#....#...#...',
];

const PERSON = [
  '.##.',
  '####',
  '.##.',
  '.##.',
  '####',
  '####',
  '####',
  '####',
  '.##.',
  '.##.',
  '.##.',
  '.##.',
  '.#.#',
];

const STONE_ROUND = ['.###.', '#####', '#####', '#####', '#####', '#####'];
const STONE_CROSS = ['..#..', '#####', '..#..', '..#..', '.###.', '.###.'];
const STONE_TALL = ['.#.', '###', '###', '###', '###', '###', '###'];

const HOUSE = [
  '..........#.....................',
  '.........###...........##.......',
  '........#####..........##.......',
  '.......#######.........##.......',
  '......#########......######.....',
  '.....###########....########....',
  '....#############..##########...',
  '...###########################..',
  '..#################################',
  '....#############################',
  '....#############################',
  '....#############################',
  '....#############################',
  '....#############################',
  '....#############################',
  '....#############################',
];

export const BAT_FRAMES = [
  ['#.....#', '##.#.##', '.#####.', '...#...'],
  ['.......', '..###..', '#######', '#..#..#'],
];

// ---------------- painters ----------------

function lerpColor(a, b, t) {
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
}

// Static sky: gradient, stars, the moon and its halo.
export function paintSky(h) {
  const p = new Pixels(BG_WIDTH, h);
  for (let y = 0; y < h; y++) {
    // Banded gradient (8-bit look): 12 steps.
    const t = Math.floor((y / (h * 0.62)) * 12) / 12;
    p.set(lerpColor(PALETTE.skyTop, PALETTE.skyHorizon, Math.min(1, t)));
    p.ctx.fillRect(0, y, BG_WIDTH, 1);
  }
  const r = rng(7);
  for (let i = 0; i < 70; i++) {
    const y = Math.floor(r() * h * 0.55);
    p.set(r() < 0.15 ? PALETTE.starBright : PALETTE.star).px(r() * BG_WIDTH, y);
  }
  // Moon, upper right.
  const mx = 118;
  const my = Math.round(h * 0.37);
  const R = 13;
  for (let y = -R - 8; y <= R + 8; y++) {
    for (let x = -R - 8; x <= R + 8; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d <= R) p.set(PALETTE.moon).px(mx + x, my + y);
      else if (d <= R + 3) p.set(PALETTE.glow1).px(mx + x, my + y);
      else if (d <= R + 7 && (x + y) % 2 === 0) p.set(PALETTE.glow2).px(mx + x, my + y);
    }
  }
  p.set(PALETTE.moonShade);
  [[-4, -3, 3], [5, 2, 2], [-1, 6, 2], [3, -7, 1], [-7, 4, 1]].forEach(([cx, cy, cr]) => {
    for (let y = -cr; y <= cr; y++) for (let x = -cr; x <= cr; x++) {
      if (x * x + y * y <= cr * cr) p.px(mx + cx + x, my + cy + y);
    }
  });
  return p.canvas;
}

// Smooth rolling ridge that wraps around: sum of sines with whole cycles.
function ridge(w, base, amps, seed) {
  const r = rng(seed);
  const waves = amps.map((a, i) => ({ a, k: (i + 1) * (1 + Math.floor(r() * 2)), ph: r() * 6.28 }));
  return (x) => base + waves.reduce((s, wv) => s + wv.a * Math.sin((x / w) * Math.PI * 2 * wv.k + wv.ph), 0);
}

// Distant hills with the old house on top.
export function paintHills(h) {
  const { width } = LAYERS[0];
  const p = new Pixels(width, h);
  const farTop = ridge(width, h * 0.6, [6, 3, 1.5], 3);
  const top = ridge(width, h * 0.66, [8, 4, 2], 11);
  for (let x = 0; x < width; x++) {
    p.set(PALETTE.hillsFar).rect(x, Math.round(farTop(x)), 1, h);
    p.set(PALETTE.hills).rect(x, Math.round(top(x)), 1, h);
  }
  // The house, sitting on a hill crest.
  const hx = 210;
  const hy = Math.round(top(hx + 16)) - HOUSE.length + 3;
  p.set(PALETTE.hills).bitmap(hx, hy, HOUSE);
  // One faintly lit window.
  p.set(PALETTE.window).rect(hx + 19, hy + 11, 2, 2);
  // A few little distant trees along the ridge.
  const r = rng(21);
  for (let i = 0; i < 14; i++) {
    const x = Math.floor(r() * width);
    if (Math.abs(x - hx - 15) < 22) continue;
    const y = Math.round(top(x));
    const th = 4 + Math.floor(r() * 5);
    p.set(PALETTE.hills).line(x, y, x, y - th);
    p.line(x, y - th + 2, x - 2, y - th);
    p.line(x, y - th + 1, x + 2, y - th - 1);
  }
  return { canvas: p.canvas, windowAt: { x: hx + 19, y: hy + 11 } };
}

// Twisted bare tree, grown with random recursive branches.
function tree(p, r, x, y, height, thick) {
  const grow = (x0, y0, ang, len, t, depth) => {
    const x1 = x0 + Math.cos(ang) * len;
    const y1 = y0 + Math.sin(ang) * len;
    // Kink in the middle for a twisted look.
    const kx = (x0 + x1) / 2 + (r() - 0.5) * len * 0.4;
    const ky = (y0 + y1) / 2 + (r() - 0.5) * len * 0.2;
    p.line(x0, y0, kx, ky, t);
    p.line(kx, ky, x1, y1, Math.max(1, t - 1));
    if (depth <= 0 || len < 3) return;
    const n = 2 + (r() < 0.35 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const spread = (r() - 0.5) * 1.6;
      grow(x1, y1, ang + spread, len * (0.6 + r() * 0.2), Math.max(1, t - 1), depth - 1);
    }
  };
  grow(x, y, -Math.PI / 2 + (r() - 0.5) * 0.3, height * 0.45, thick, 4);
  // Roots.
  p.line(x - thick, y, x - thick - 2, y + 1);
  p.line(x + thick, y, x + thick + 2, y + 1);
}

// Middle layer: ground, bare twisted trees, graveyard, fence, wolves, people.
export function paintMid(h) {
  const { width } = LAYERS[1];
  const p = new Pixels(width, h);
  const ground = ridge(width, h * 0.8, [3, 1.5], 5);
  p.set(PALETTE.mid);
  for (let x = 0; x < width; x++) p.rect(x, Math.round(ground(x)), 1, h);
  const g = (x) => Math.round(ground(x));
  const r = rng(42);

  // Trees.
  [20, 95, 150, 260, 330, 445, 520, 600].forEach((x, i) => {
    tree(p, r, x, g(x), 34 + (i % 3) * 9, 2 + (i % 2));
  });

  // Graveyard with an old fence.
  const gx = 170;
  [[0, STONE_ROUND], [9, STONE_CROSS], [17, STONE_TALL], [24, STONE_ROUND], [33, STONE_CROSS], [41, STONE_ROUND]]
    .forEach(([dx, bmp]) => p.bitmap(gx + dx, g(gx + dx) - bmp.length + 1, bmp));
  for (let x = gx - 8; x < gx + 60; x++) {
    const broken = x > gx + 20 && x < gx + 27;
    if ((x - gx) % 4 === 0 && !(broken && x % 8 === 0)) p.rect(x, g(x) - 6, 1, 6);
    if (!broken) {
      p.px(x, g(x) - 5);
      p.px(x, g(x) - 3);
    }
  }
  // A leaning broken post.
  p.line(gx + 23, g(gx + 23), gx + 26, g(gx + 23) - 4);

  // Howling wolf on a rock.
  const wx = 380;
  p.rect(wx - 2, g(wx) - 3, 18, 4);
  p.bitmap(wx, g(wx) - 3 - WOLF_HOWL.length, WOLF_HOWL);
  // A second wolf, walking.
  const wx2 = 470;
  p.bitmap(wx2, g(wx2) - WOLF_WALK.length + 1, WOLF_WALK, true);

  // Lone people, standing still, facing away.
  [[60, false], [290, true], [560, false]].forEach(([x, flip]) => {
    p.bitmap(x, g(x) - PERSON.length + 1, PERSON, flip);
  });
  return p.canvas;
}

// Nearest layer: big black trees framing the edges, grassy ground.
export function paintNear(h) {
  const { width } = LAYERS[2];
  const p = new Pixels(width, h);
  const ground = ridge(width, h * 0.9, [2, 1], 9);
  p.set(PALETTE.near);
  for (let x = 0; x < width; x++) {
    const y = Math.round(ground(x));
    p.rect(x, y, 1, h);
    if (x % 3 === 0) p.px(x, y - 1); // grass tufts
    if (x % 7 === 0) p.px(x, y - 2);
  }
  const r = rng(99);
  [40, 260, 500, 700, 930, 1150].forEach((x, i) => {
    tree(p, r, x, Math.round(ground(x)), 90 + (i % 2) * 30, 4 + (i % 2));
  });
  return p.canvas;
}
