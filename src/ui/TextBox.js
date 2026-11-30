import { DESIGN_WIDTH } from '../core/display.js?v=20261130125439';
import { makeText } from './widgets.js?v=20261130125439';
import { Sound } from '../audio/Sound.js?v=20261130125439';

// Typewriter text box at the top of the screen (never over the controls).
// show(lines, onDone): types each line; a tap finishes the line or moves on.
const CHARS_PER_SEC = 48;

// Proper curly quotation marks (straight ones render oddly in IM Fell).
export function smartQuotes(str) {
  return String(str)
    .replace(/(^|[\s(\[—–-])"/g, '$1\u201C')
    .replace(/"/g, '\u201D')
    .replace(/(^|[\s(\[—–-])'/g, '$1\u2018')
    .replace(/'/g, '\u2019');
}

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
    this.batches = [];
    this.active = false;
    this.blink = 0;
  }

  get busy() {
    return this.active;
  }

  // Queue some lines. If something is already showing, these play after
  // it; each batch runs its own onDone when its last line is dismissed.
  show(lines, onDone) {
    const batch = { lines: Array.isArray(lines) ? [...lines] : [lines], onDone };
    this.batches = this.batches || [];
    this.batches.push(batch);
    if (this.active) return;
    this.active = true;
    this.scene.tweens.killTweensOf(this.container);
    this.scene.tweens.add({ targets: this.container, alpha: 1, duration: 160 });
    this.next();
  }

  next() {
    // Finished the current batch? Run its callback, move to the next one.
    while (this.batches.length && !this.batches[0].lines.length) {
      const done = this.batches.shift();
      if (done.onDone) done.onDone();
    }
    if (!this.batches.length) {
      this.hide();
      return;
    }
    // A line can be plain text, or { text, sounds: [[name, delaySec, volume]] }
    // to play sounds the moment it appears.
    const line = this.batches[0].lines.shift();
    if (line && typeof line === 'object') {
      (line.sounds || []).forEach(([name, delay = 0, volume = 1]) => Sound.play(name, { delay, volume }));
      this.full = smartQuotes(line.text);
    } else {
      this.full = smartQuotes(line);
    }
    // Too long for the box (3 lines)? Show what fits, ending on a
    // sentence where possible, and the rest on the next page.
    const wrapped = this.text.getWrappedText(this.full);
    if (wrapped.length > 3) {
      const fits = wrapped.slice(0, 3).join(' ');
      let cut = -1;
      for (const m of fits.matchAll(/[.?!:\u201D)](?=\s)/g)) cut = m.index + 1;
      if (cut < fits.length * 0.4) cut = fits.lastIndexOf(' ');
      const rest = this.full.slice(cut).trim();
      this.full = this.full.slice(0, cut).trim();
      if (rest) this.batches[0].lines.unshift(rest);
    }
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
      this.readyAt = this.scene.time.now;
    } else if (this.scene.time.now - (this.readyAt || 0) > 350) {
      // (A tap just as a line finishes typing doesn't skip the next one.)
      this.next();
    }
  }

  hide() {
    // A callback may have queued more text; if so, keep going.
    if (this.batches && this.batches.length) {
      this.next();
      return;
    }
    this.active = false;
    this.scene.tweens.add({ targets: this.container, alpha: 0, duration: 200 });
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
      if (now >= this.full.length) {
        this.typing = false;
        this.readyAt = this.scene.time.now;
      }
    } else {
      this.blink += dt;
      this.more.setVisible(Math.floor(this.blink * 2) % 2 === 0);
    }
  }
}
