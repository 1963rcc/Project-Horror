import { getDisplay, useDesignUnits, DESIGN_WIDTH } from '../core/display.js?v=20261130113123';
import { makeButton, makeText, makePanel, icons, FONT } from '../ui/widgets.js?v=20261130113123';
import { Sound } from '../audio/Sound.js?v=20261130113123';
import { load, save } from '../core/storage.js?v=20261130113123';

export class HomeScene extends Phaser.Scene {
  constructor() {
    super('Home');
  }

  create() {
    const d = getDisplay();
    useDesignUnits(this.cameras.main);
    const W = DESIGN_WIDTH;
    const H = d.designH;
    const safe = d.safe;
    this.scene.sendToBack('Background');
    Sound.startAmbience('night');

    this.ui = this.add.container(0, 0);

    // Title: 60% of the width, near the top, with a faint slow flicker.
    const title = makeText(this, W / 2, 0, 'Keep Quiet', 100, { color: '#ededed' }).setOrigin(0.5, 0);
    title.setFontSize(Math.floor(100 * (W * 0.6) / title.width));
    title.y = safe.top + H * 0.2;
    this.ui.add(title);
    this.flicker(title);

    // Start: pill, centred, its centre 2/5 of the way up from the bottom.
    const start = makeButton(this, W / 2, H * 0.6, {
      width: 190,
      height: 62,
      label: 'Start',
      fontSize: 32,
      onClick: () => this.goTo('LevelSelect'),
    });
    this.ui.add(start);

    // Corner buttons, inside the safe area.
    const r = 28;
    const margin = 22;
    const by = H - safe.bottom - margin - r - 4;
    let muteBtn;
    const makeMute = () => {
      if (muteBtn) muteBtn.destroy();
      muteBtn = makeButton(this, safe.left + margin + r, by, {
        width: r * 2,
        icon: icons.speaker(Sound.muted),
        onClick: () => {
          Sound.toggleMuted();
          makeMute();
        },
      });
      this.ui.add(muteBtn);
    };
    makeMute();

    const settings = makeButton(this, W - safe.right - margin - r, by, {
      width: r * 2,
      icon: icons.gear,
      onClick: () => this.openSettings(),
    });
    this.ui.add(settings);

    // Fade in (from Level select / after the splash crossfade).
    this.ui.setAlpha(0);
    this.tweens.add({ targets: this.ui, alpha: 1, duration: 450, ease: 'Sine.easeOut' });
  }

  // Settings, saved between visits:
  //   Test mode: every episode unlocked, played exactly as a player would.
  //   Dev mode:  skips the story and the Listener, to roam maps freely.
  openSettings() {
    makePanel(this, {
      title: 'Settings',
      height: 560,
      build: (layer, cx, cy) => {
        const row = (y, key, title, sub, def = false) => {
          layer.add(makeText(this, cx - 130, y - 14, title, 24).setOrigin(0, 0.5));
          layer.add(makeText(this, cx - 130, y + 12, sub, 15, { color: '#666666' }).setOrigin(0, 0));
          let toggle;
          const makeToggle = () => {
            if (toggle) toggle.destroy();
            const on = load(key, def);
            toggle = makeButton(this, cx + 92, y - 10, {
              width: 76,
              height: 40,
              label: on ? 'On' : 'Off',
              fontSize: 20,
              onClick: () => {
                save(key, !load(key, def));
                makeToggle();
              },
            });
            if (!on) toggle.setAlpha(0.7);
            layer.add(toggle);
          };
          makeToggle();
        };
        row(cy - 172, 'captions', 'Sound captions', 'Important sounds as words.', true);
        row(cy - 86, 'vibration', 'Vibration', 'Haptic taps and jolts.', true);
        row(cy, 'effects', 'Shake & flashes', 'Off: gentler effects.', true);
        row(cy + 86, 'testMode', 'Test mode', 'Every episode, full story.');
        row(cy + 172, 'devMode', 'Dev mode', 'No story or monster.');
      },
    });
  }

  flicker(text) {
    const next = () => {
      const dip = Math.random() < 0.25;
      this.tweens.add({
        targets: text,
        alpha: dip ? 0.72 : 0.9 + Math.random() * 0.1,
        duration: dip ? 90 : 1400 + Math.random() * 1600,
        yoyo: dip,
        ease: 'Sine.easeInOut',
        onComplete: () => this.time.delayedCall(dip ? 60 : 200, next),
      });
    };
    next();
  }

  goTo(key) {
    this.input.enabled = false;
    this.tweens.add({
      targets: this.ui,
      alpha: 0,
      duration: 320,
      ease: 'Sine.easeIn',
      onComplete: () => this.scene.start(key),
    });
  }
}
