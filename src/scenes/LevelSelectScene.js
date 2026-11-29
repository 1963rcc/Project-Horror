import { getDisplay, useDesignUnits, DESIGN_WIDTH } from '../core/display.js?v=20261129192932';
import { makeButton, makeText, icons, wiggle, addCanvasImage } from '../ui/widgets.js?v=20261129192932';
import { isLevelComplete, load } from '../core/storage.js?v=20261129192932';
import { LEVEL_SCENES, LEVEL_COUNT } from '../levels/index.js?v=20261129192932';
import { haptic } from '../core/haptics.js?v=20261129192932';
import { Sound } from '../audio/Sound.js?v=20261129192932';

const COUNT = LEVEL_COUNT;

// A level is playable if it exists and the one before it is complete.
// Test mode and Dev mode unlock everything that exists.
function isOpen(n) {
  if (!LEVEL_SCENES[n]) return false;
  return n === 1 || isLevelComplete(n - 1) || load('testMode', false) || load('devMode', false);
}

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelect');
  }

  create() {
    const d = getDisplay();
    const cam = useDesignUnits(this.cameras.main);
    const W = DESIGN_WIDTH;
    const H = d.designH;
    const safe = d.safe;
    this.scene.sendToBack('Background');
    Sound.startAmbience('night');

    // Layout: zigzag from bottom to top. 1 bottom middle-right, 2 middle-
    // left, 3 middle-right...
    const top = safe.top + 120;
    const bottom = H - safe.bottom - 90;
    const gap = 96;
    const needed = gap * (COUNT - 1);
    // Anchored to the bottom: level 1 always starts on screen. If the
    // path is taller than the space, the higher levels start above the
    // top and you drag down to bring them into view.
    this.scrollMax = Math.max(0, needed - (bottom - top));
    const pos = (i) => ({
      x: W / 2 + (i % 2 === 0 ? 62 : -62),
      y: bottom - i * gap,
    });

    this.content = this.add.container(0, 0);

    // Faint dotted path through the buttons.
    const path = this.add.graphics();
    path.fillStyle(0xd8d8d8, 0.28);
    for (let i = 0; i < COUNT - 1; i++) {
      const a = pos(i);
      const b = pos(i + 1);
      const c = { x: (a.x + b.x) / 2 + (i % 2 === 0 ? 30 : -30), y: (a.y + b.y) / 2 };
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(a.x, a.y), new Phaser.Math.Vector2(c.x, c.y), new Phaser.Math.Vector2(b.x, b.y)
      );
      curve.getSpacedPoints(14).forEach((p, k, arr) => {
        if (k === 0 || k === arr.length - 1) return;
        if (Phaser.Math.Distance.Between(p.x, p.y, a.x, a.y) < 40) return;
        if (Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y) < 40) return;
        path.fillCircle(p.x, p.y, 2);
      });
    }
    this.content.add(path);

    this.buttons = [];
    for (let i = 0; i < COUNT; i++) {
      const n = i + 1;
      const p = pos(i);
      const open = isOpen(n);
      const btn = makeButton(this, p.x, p.y, {
        width: 68,
        label: n,
        fontSize: 30,
        locked: !open,
        onClick: (b) => {
          if (this.dragged) return;
          if (open) this.startLevel(`Level${n}`);
          else wiggle(this, b);
        },
      });
      if (!open) btn.setAlpha(0.55);
      if (isLevelComplete(n)) {
        const badge = makeButton(this, 26, -26, { width: 26, icon: icons.check });
        badge.disableInteractive();
        btn.add(badge);
      }
      this.content.add(btn);
      this.buttons.push(btn);
    }

    // Vertical scroll if the path doesn't fit; starts at the bottom.
    this.scrollY = 0;
    this.dragged = false;
    if (this.scrollMax > 0) {
      let startY = 0;
      let startScroll = 0;
      this.input.on('pointerdown', (p) => {
        startY = p.y;
        startScroll = this.scrollY;
        this.dragged = false;
      });
      this.input.on('pointermove', (p) => {
        if (!p.isDown) return;
        const dy = (p.y - startY) / d.ui;
        if (Math.abs(dy) > 8) {
          this.dragged = true;
          this.buttons.forEach((b) => b.cancelPress());
        }
        this.scrollY = Phaser.Math.Clamp(startScroll + dy, 0, this.scrollMax);
        this.content.y = this.scrollY;
      });
    }

    // Soft dark band behind the header so scrolled buttons fade under it.
    const bandH = safe.top + 104;
    this.header = addCanvasImage(this, W / 2, bandH / 2, W, bandH, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, bandH);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.62, 'rgba(0,0,0,0.92)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, bandH);
    });
    this.header.setVisible(this.scrollMax > 0);

    // Back to Home (fixed, top-left).
    this.back = makeButton(this, safe.left + 22 + 24, safe.top + 22 + 24, {
      width: 48,
      icon: icons.back,
      onClick: () => this.goHome(),
    });

    this.title = makeText(this, W / 2, safe.top + 46, 'Choose a night', 26, { color: '#bdbdbd' }).setOrigin(0.5);
    const mode = load('devMode', false) ? 'DEV MODE' : load('testMode', false) ? 'TEST MODE' : '';
    if (mode) this.title.setText(`Choose a night  ·  ${mode}`).setFontSize(20);

    this.all = [this.content, this.header, this.back, this.title];
    this.all.forEach((o) => o.setAlpha(0));
    this.tweens.add({ targets: this.all, alpha: 1, duration: 420, ease: 'Sine.easeOut' });
    this.buttons.forEach((b, i) => !isOpen(i + 1) && b.setAlpha(0.55));
    this.cameras.main.fadeIn(0);
  }

  goHome() {
    this.input.enabled = false;
    this.tweens.add({
      targets: this.all,
      alpha: 0,
      duration: 300,
      onComplete: () => this.scene.start('Home'),
    });
  }

  startLevel(key) {
    this.input.enabled = false;
    haptic('light');
    Sound.stopAmbience(0.8);
    // Fade the whole screen (background included) to black.
    const d = getDisplay();
    const black = this.add.rectangle(0, 0, DESIGN_WIDTH, d.designH, 0x000000).setOrigin(0).setAlpha(0).setDepth(9999);
    this.tweens.add({
      targets: black,
      alpha: 1,
      duration: 650,
      ease: 'Sine.easeIn',
      onComplete: () => {
        this.scene.sleep('Background');
        this.scene.start(key);
      },
    });
  }
}
