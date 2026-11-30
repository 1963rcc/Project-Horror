import { getDisplay } from '../core/display.js?v=20261130085235';
import { haptic } from '../core/haptics.js?v=20261130085235';
import { Sound } from '../audio/Sound.js?v=20261130085235';

// Menu UI building blocks. Sizes are in DESIGN units (440 wide); shapes
// are drawn to canvas textures at full device resolution so edges are
// smooth, then shown scaled back down.

export const FONT = '"IM Fell English", Georgia, serif';

const BUTTON = {
  face: '#ffffff',
  border: '#000000',
  ledge: '#6b6b6b',      // the darker "side" under the face
  ledgeHeight: 4,
  borderWidth: 2.6,
  pressScale: 1.08,
};

// Crisp text: rendered at the screen's real resolution.
export function makeText(scene, x, y, str, size, style = {}) {
  return scene.add.text(x, y, str, {
    fontFamily: FONT,
    fontSize: `${size}px`,
    color: '#000000',
    resolution: getDisplay().ui,
    ...style,
  });
}

let texCount = 0;

// Draw into a fresh canvas texture using design-unit coordinates.
// Returns the texture key. The image should be shown at scale 1/ui.
export function canvasTexture(scene, w, h, draw) {
  const k = getDisplay().ui;
  const key = `ui-tex-${texCount++}`;
  const tex = scene.textures.createCanvas(key, Math.ceil(w * k), Math.ceil(h * k));
  const ctx = tex.getContext();
  ctx.setTransform(k, 0, 0, k, 0, 0);
  draw(ctx);
  tex.refresh();
  return key;
}

export function addCanvasImage(scene, x, y, w, h, draw) {
  const key = canvasTexture(scene, w, h, draw);
  const img = scene.add.image(x, y, key).setScale(1 / getDisplay().ui);
  img.once('destroy', () => scene.textures.exists(key) && scene.textures.remove(key));
  return img;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Draw text so its actual ink is centred on (cx, cy). IM Fell English
// has old-style numerals (some sit high, some drop low), so centring by
// the font's line box would look off; measuring the glyphs fixes that.
function drawCentredLabel(ctx, str, size, cx, cy) {
  ctx.font = `${size}px ${FONT}`;
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(str);
  const left = m.actualBoundingBoxLeft;
  const right = m.actualBoundingBoxRight;
  const ascent = m.actualBoundingBoxAscent;
  const descent = m.actualBoundingBoxDescent;
  const x = cx - (right - left) / 2 + left;
  const y = cy + (ascent - descent) / 2;
  ctx.fillText(str, x, y);
}

// Face + ledge, for a pill (radius = h/2) or circle (w = h, radius = h/2).
function drawButtonBody(ctx, w, h, pad) {
  const r = h / 2;
  const L = BUTTON.ledgeHeight;
  ctx.lineWidth = BUTTON.borderWidth;
  ctx.strokeStyle = BUTTON.border;
  // Ledge, offset down.
  roundRectPath(ctx, pad, pad + L, w, h, r);
  ctx.fillStyle = BUTTON.ledge;
  ctx.fill();
  ctx.stroke();
  // Face.
  roundRectPath(ctx, pad, pad, w, h, r);
  ctx.fillStyle = BUTTON.face;
  ctx.fill();
  ctx.stroke();
}

// A raised button. opts: { width, height, label, fontSize, icon(ctx, cx, cy),
// onClick, locked }. Returns a Container; the face is centred on (x, y).
export function makeButton(scene, x, y, opts) {
  const w = opts.width;
  const h = opts.height || w;
  const pad = 3;
  const texW = w + pad * 2;
  const texH = h + pad * 2 + BUTTON.ledgeHeight;

  const container = scene.add.container(x, y);
  const body = addCanvasImage(scene, 0, BUTTON.ledgeHeight / 2, texW, texH, (ctx) => {
    drawButtonBody(ctx, w, h, pad);
    if (opts.icon) opts.icon(ctx, pad + w / 2, pad + h / 2);
    if (opts.label !== undefined) {
      drawCentredLabel(ctx, String(opts.label), opts.fontSize || 26, pad + w / 2, pad + h / 2);
    }
  });
  container.add(body);

  container.setSize(w + 8, h + 8);
  container.setInteractive({ useHandCursor: true });

  let pressed = false;
  let tween = null;
  const scaleTo = (s, duration, ease) => {
    if (tween) tween.stop();
    tween = scene.tweens.add({ targets: container, scale: s, duration, ease });
  };
  container.on('pointerdown', () => {
    Sound.unlock();
    pressed = true;
    scaleTo(BUTTON.pressScale, 120, 'Sine.easeOut');
    haptic(opts.locked ? 'soft' : 'light');
    Sound.play('tap');
  });
  const release = (fire) => {
    if (!pressed) return;
    pressed = false;
    scaleTo(1, 220, 'Back.easeOut');
    if (fire && opts.onClick) opts.onClick(container);
  };
  container.on('pointerup', () => release(true));
  container.on('pointerout', () => release(false));
  container.cancelPress = () => release(false);
  return container;
}

// Small side-to-side "no" wiggle for locked things.
export function wiggle(scene, target) {
  const x0 = target.x;
  scene.tweens.add({
    targets: target,
    x: { from: x0 - 6, to: x0 + 6 },
    duration: 55,
    yoyo: true,
    repeat: 2,
    ease: 'Sine.easeInOut',
    onComplete: () => (target.x = x0),
  });
}

// ---------- icons (drawn in black on the button face) ----------

export const icons = {
  gear(ctx, cx, cy) {
    const teeth = 8;
    const R = 13;
    const r = 9.5;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a0 = (i / (teeth * 2)) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? R : r;
      ctx.lineTo(cx + Math.cos(a0 + 0.05) * rad, cy + Math.sin(a0 + 0.05) * rad);
      ctx.lineTo(cx + Math.cos(a1 - 0.05) * rad, cy + Math.sin(a1 - 0.05) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
    ctx.fill();
  },

  speaker(muted) {
    return (ctx, cx, cy) => {
      ctx.fillStyle = '#000';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      const x = cx - 7;
      ctx.beginPath();
      ctx.moveTo(x - 6, cy - 4);
      ctx.lineTo(x - 1, cy - 4);
      ctx.lineTo(x + 5, cy - 10);
      ctx.lineTo(x + 5, cy + 10);
      ctx.lineTo(x - 1, cy + 4);
      ctx.lineTo(x - 6, cy + 4);
      ctx.closePath();
      ctx.fill();
      if (muted) {
        ctx.beginPath();
        ctx.moveTo(cx + 3, cy - 5);
        ctx.lineTo(cx + 12, cy + 5);
        ctx.moveTo(cx + 12, cy - 5);
        ctx.lineTo(cx + 3, cy + 5);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(cx + 1, cy, 6, -0.9, 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 1, cy, 11, -0.9, 0.9);
        ctx.stroke();
      }
    };
  },

  back(ctx, cx, cy) {
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy);
    ctx.lineTo(cx - 8, cy);
    ctx.moveTo(cx - 2, cy - 6);
    ctx.lineTo(cx - 8, cy);
    ctx.lineTo(cx - 2, cy + 6);
    ctx.stroke();
  },

  pause(ctx, cx, cy) {
    ctx.fillStyle = '#000';
    ctx.fillRect(cx - 6, cy - 7, 4, 14);
    ctx.fillRect(cx + 2, cy - 7, 4, 14);
  },

  close(ctx, cx, cy) {
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 6);
    ctx.lineTo(cx + 6, cy + 6);
    ctx.moveTo(cx + 6, cy - 6);
    ctx.lineTo(cx - 6, cy + 6);
    ctx.stroke();
  },

  check(ctx, cx, cy) {
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy);
    ctx.lineTo(cx - 1.5, cy + 4);
    ctx.lineTo(cx + 6, cy - 5);
    ctx.stroke();
  },
};

// A dark modal panel with a title and a close button (settings placeholder).
// build(layer, cx, cy): optional, adds custom content centred on (cx, cy).
export function makePanel(scene, { title, body, build, onClose, height = 240 }) {
  const d = getDisplay();
  const W = 440;
  const H = d.designH;
  const layer = scene.add.container(0, 0).setDepth(1000);
  const shade = scene.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0).setInteractive();
  layer.add(shade);
  const pw = 320;
  const ph = height;
  const panel = addCanvasImage(scene, W / 2, H / 2, pw + 6, ph + 10, (ctx) => {
    roundRectPath(ctx, 3, 7, pw, ph, 18);
    ctx.fillStyle = '#6b6b6b';
    ctx.fill();
    roundRectPath(ctx, 3, 3, pw, ph, 18);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#000';
    ctx.stroke();
  });
  layer.add(panel);
  layer.add(makeText(scene, W / 2, H / 2 - ph / 2 + 36, title, 30).setOrigin(0.5));
  if (body) {
    layer.add(
      makeText(scene, W / 2, H / 2 + 6, body, 19, { color: '#555555', align: 'center' }).setOrigin(0.5)
    );
  }
  if (build) build(layer, W / 2, H / 2 + 10);
  const close = makeButton(scene, W / 2 + pw / 2 - 30, H / 2 - ph / 2 + 30, {
    width: 36,
    icon: icons.close,
    onClick: () => {
      scene.tweens.add({
        targets: layer,
        alpha: 0,
        duration: 180,
        onComplete: () => {
          layer.destroy();
          if (onClose) onClose();
        },
      });
    },
  });
  layer.add(close);
  layer.setAlpha(0);
  scene.tweens.add({ targets: layer, alpha: 1, duration: 200, ease: 'Sine.easeOut' });
  return layer;
}
