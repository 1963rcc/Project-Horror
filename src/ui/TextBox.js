import { DESIGN_WIDTH } from '../core/display.js?v=20261129092903';
import { makeText } from './widgets.js?v=20261129092903';
import { Sound } from '../audio/Sound.js?v=20261129092903';

// Typewriter text box at the top of the screen (never over the controls).
// show(lines, onDone): types each line; a tap finishes the line or moves on.
const CHARS_PER_SEC = 38;

export class TextBox {
  constructor(scene, layer, top) {
    this.scene = scene;
    const W = DESIGN_WIDTH;
    const x = 16;
    const w = W - 32;
    const h = 118;
    this.container = scene.add.container(0, top).setAlpha(0);
    const bg = scene.add.rectangle(x, 0, w, h, 0x000000, 0.88).setOrigin(0);
    bg.setStrokeStyle(1, 0x5a5a5a, 1);
    this.text = makeText(scene, x + 18, 14, '', 21, {
      color: '#d9d9d9',
      wordWrap: { width: w - 36, useAdvancedWrap: true },
      lineSpacing: 3,
    });
    this.more = makeText(scene, x + w - 22, h - 26, '▾', 18, { color: '#8a8a8a' });
    this.container.add([bg, this.text, this.more]);
    layer.add(this.container);
    this.queue = [];
    this.active = false;
    this.blink = 0;
  }

  get busy() {
    return this.active;
  }

  show(lines, onDone) {
    this.queue = Array.isArray(lines) ? [...lines] : [lines];
    this.onDone = onDone;
    this.active = true;
    this.scene.tweens.killTweensOf(this.container);
    this.scene.tweens.add({ targets: this.container, alpha: 1, duration: 160 });
    this.next();
  }

  next() {
    if (!this.queue.length) {
      this.hide();
      return;
    }
    this.full = this.queue.shift();
    this.shown = 0;
    this.typing = true;
    this.text.setText('');
    this.more.setVisible(false);
  }

  // A tap anywhere above the controls.
  advance() {
    if (!this.active) return;
    if (this.typing) {
      this.shown = this.full.length;
      this.text.setText(this.full);
      this.typing = false;
    } else {
      this.next();
    }
  }

  hide() {
    this.active = false;
    this.scene.tweens.add({ targets: this.container, alpha: 0, duration: 200 });
    const cb = this.onDone;
    this.onDone = null;
    if (cb) cb();
  }

  update(dt) {
    if (!this.active) return;
    if (this.typing) {
      const before = Math.floor(this.shown);
      this.shown = Math.min(this.full.length, this.shown + CHARS_PER_SEC * dt);
      const now = Math.floor(this.shown);
      if (now !== before) {
        this.text.setText(this.full.slice(0, now));
        const ch = this.full[now - 1];
        if (ch && ch !== ' ' && now % 2 === 0) Sound.play('type');
      }
      if (now >= this.full.length) this.typing = false;
    } else {
      this.blink += dt;
      this.more.setVisible(Math.floor(this.blink * 2) % 2 === 0);
    }
  }
}
