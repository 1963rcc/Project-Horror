import { makeText } from './widgets.js?v=20261130081425';
import { getDisplay, DESIGN_WIDTH } from '../core/display.js?v=20261130081425';
import { Sound } from '../audio/Sound.js?v=20261130081425';
import { load } from '../core/storage.js?v=20261130081425';

// Sound captions: a short line for every sound that matters, so the game
// can be played with the sound off (or by players who can't hear it).
// Shown just above the controls, on the right; they fade after a moment.
const CAPTIONS = {
  distantStep: (o) => ((o.volume || 1) >= 0.8 ? 'heavy footsteps, close' : 'footsteps'),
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
      if (delay > 0) scene.time.delayedCall(delay, () => this.add(label));
      else this.add(label);
    };
    scene.events.once('shutdown', () => {
      if (Sound.onPlay) Sound.onPlay = null;
    });
  }

  add(label) {
    if (!this.scene.sys.isActive()) return;
    const now = this.scene.time.now;
    // A louder version replaces the plain one.
    if (label.includes(',')) this.active.delete(label.split(',')[0].replace('heavy ', ''));
    this.active.set(label, now + HOLD);
    this.render();
  }

  render() {
    const labels = [...this.active.keys()].slice(-2);
    this.text.setText(labels.map((l) => `[${l}]`).join('  '));
  }

  update(hidden) {
    if (!this.enabled) return;
    const now = this.scene.time.now;
    let changed = false;
    for (const [k, t] of this.active) {
      if (t < now) { this.active.delete(k); changed = true; }
    }
    if (changed) this.render();
    const target = hidden || !this.active.size ? 0 : 1;
    this.text.setAlpha(this.text.alpha + (target - this.text.alpha) * 0.25);
  }
}
