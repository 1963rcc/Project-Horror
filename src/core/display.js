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

export function measureDisplay() {
  const cssH = window.innerHeight;
  // Portrait only: on a wide screen, use a centred portrait column.
  const cssW = Math.min(window.innerWidth, Math.round(cssH / 1.5));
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
