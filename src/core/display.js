// Screen sizing shared by every scene.
//
// The canvas is created at the device's real pixel resolution so text,
// the logo and menu buttons stay sharp. Scenes then pick a camera zoom
// for the coordinate system they want:
//   - menus use DESIGN units: 440 wide (an iPhone 16 Pro Max in points)
//   - levels use WORLD pixels: 180 wide, drawn as crisp pixel art
export const DESIGN_WIDTH = 440;
export const WORLD_VIEW_WIDTH = 180;

const display = {};

// The area the player can actually see. On iPhone Safari the toolbars
// cover part of the page, so use the visual viewport when available,
// not the full page height.
export function visibleArea() {
  const vv = window.visualViewport;
  return {
    width: Math.round(vv ? vv.width : window.innerWidth),
    height: Math.round(vv ? vv.height : window.innerHeight),
    top: Math.round(vv ? vv.offsetTop : 0),
    left: Math.round(vv ? vv.offsetLeft : 0),
  };
}

// Pin the game's container exactly over the visible area, so its bottom
// edge is the lowest edge the player can actually see.
export function fitContainer(el) {
  const a = visibleArea();
  Object.assign(el.style, {
    position: 'fixed',
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
  });
  return a;
}

export function measureDisplay() {
  const area = visibleArea();
  const cssH = area.height;
  // Portrait only: on a wide screen, use a centred portrait column.
  const cssW = Math.min(area.width, Math.round(cssH / 1.5));
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  display.cssW = cssW;
  display.cssH = cssH;
  display.canvasW = Math.round(cssW * dpr);
  display.canvasH = Math.round(cssH * dpr);
  display.ui = display.canvasW / DESIGN_WIDTH;      // canvas px per design unit
  display.designH = display.canvasH / display.ui;    // screen height in design units
  display.safe = readSafeArea(DESIGN_WIDTH / cssW);  // in design units
  return display;
}

export function getDisplay() {
  return display;
}

// iPhone notch / home indicator insets via CSS env(), in design units.
function readSafeArea(scale) {
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;' +
    'padding:env(safe-area-inset-top) env(safe-area-inset-right) ' +
    'env(safe-area-inset-bottom) env(safe-area-inset-left);';
  document.body.appendChild(probe);
  const s = getComputedStyle(probe);
  const px = (v) => parseFloat(v) || 0;
  const out = {
    top: px(s.paddingTop) * scale,
    right: px(s.paddingRight) * scale,
    bottom: px(s.paddingBottom) * scale,
    left: px(s.paddingLeft) * scale,
  };
  probe.remove();
  return out;
}

// Make a camera use design units (440 wide) with (0,0) at top-left.
export function useDesignUnits(camera) {
  camera.setOrigin(0, 0);
  camera.setZoom(display.ui);
  return camera;
}

// ---------------------------------------------------------------------
// Re-fit when the visible area changes (Safari toolbars, rotation).
// Menus are rebuilt for the new size straight away. A running level
// keeps its size until you leave it (rebuilding would lose progress).
let pending = false;

export function relayout(game) {
  const old = { w: display.canvasW, h: display.canvasH };
  measureDisplay();
  pending = false;
  if (old.w === display.canvasW && old.h === display.canvasH) return false;
  game.scale.resize(display.canvasW, display.canvasH);
  // Background art depends on the screen height: rebuild it.
  ['bg-sky', 'bg-hills', 'bg-mid', 'bg-near', 'bg-bat0', 'bg-bat1'].forEach((k) => {
    if (game.textures.exists(k)) game.textures.remove(k);
  });
  game.scene.getScenes(true).forEach((sc) => {
    if (!sc.isLevel && sc.scene.key !== 'Splash') sc.scene.restart();
  });
  return true;
}

export function requestRelayout(game) {
  const levelRunning = game.scene.getScenes(true).some((sc) => sc.isLevel);
  if (levelRunning) pending = true;
  else relayout(game);
}

// Called when leaving a level.
export function relayoutIfPending(game) {
  if (pending) relayout(game);
}
