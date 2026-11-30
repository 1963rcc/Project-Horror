import { makeText } from './widgets.js?v=20261130125439';
import { getDisplay, DESIGN_WIDTH } from '../core/display.js?v=20261130125439';
import { Sound } from '../audio/Sound.js?v=20261130125439';
import { load } from '../core/storage.js?v=20261130125439';

// Sound captions: a short line for every sound that matters, so the game
// can be played with the sound off (or by players who can't hear it).
// Shown just above the controls, on the right; they fade after a moment.
const CAPTIONS = {
  distantStep: (o) => ((o.volume || 1) >= 0.8 ? 'heavy footsteps, close' : 'footsteps') + (o.dir ? ` ${ARROWS[o.dir]}` : ''),
  heartbeat: (o) => ((o.volume || 1) >= 0.8 ? 'your heartbeat, pounding' : 'your heartbeat'),
  whisper: () => 'whispering',
  creak: () => 'a creak',
  door: () => 'a door',
  slam: () => 'SLAM',
  clatter: () => 'clatter',
  scream: () => 'a scream',
  musicBox: () => 'a music box plays',
  knock: () => 'knocking',
  tapWall: () => 'you knock on the wall',
  howl: () => 'a howl',
  breath: () => 'slow breathing',
  locked: () => 'locked',
};
const ARROWS = {
  right: '→', 'down-right': '↘', down: '↓', 'down-left': '↙', left: '←', 'up-left': '↖', up: '↑', 'up-right': '↗',
};
const HOLD = 1700;   // ms a caption stays

export class Captions {
  constructor(scene, layer) {
    this.scene = scene;
    this.enabled = load('captions', true);
    const d = getDisplay();
    this.text = makeText(scene, DESIGN_WIDTH - d.safe.right - 20, d.designH * 0.75 + 21, '', 15, {
      color: '#a8a8a8', fontStyle: 'italic', align: 'right',
    }).setOrigin(1, 0.5).setAlpha(0);
    layer.add(this.text);
    this.active = new Map();   // caption -> expiry time (scene ms)
    if (!this.enabled) return;
    Sound.onPlay = (name, opts) => {
      const make = CAPTIONS[name];
      if (!make) return;
      const label = make(opts || {});
      const delay = (opts && opts.delay ? opts.delay : 0) * 1000;
      if (delay > 0) scene.time.delayedCall(delay, () => this.add(name, label));
      else this.add(name, label);
    };
    scene.events.once('shutdown', () => {
      if (Sound.onPlay) Sound.onPlay = null;
    });
  }

  // One caption per sound: a newer one (closer, another direction)
  // replaces the last.
  add(name, label) {
    if (!this.scene.sys.isActive()) return;
    const now = this.scene.time.now;
    this.active.delete(name);
    this.active.set(name, { label, t: now + HOLD });
    this.render();
  }

  render() {
    const labels = [...this.active.values()].slice(-2).map((v) => v.label);
    this.text.setText(labels.map((l) => `[${l}]`).join('  '));
  }

  update(hidden) {
    if (!this.enabled) return;
    const now = this.scene.time.now;
    let changed = false;
    for (const [k, v] of this.active) {
      if (v.t < now) { this.active.delete(k); changed = true; }
    }
    if (changed) this.render();
    const target = hidden || !this.active.size ? 0 : 1;
    this.text.setAlpha(this.text.alpha + (target - this.text.alpha) * 0.25);
  }
}
