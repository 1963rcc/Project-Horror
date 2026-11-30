import { CONTROLS, TILE } from '../config.js?v=20261130125439';
import { getDisplay, useDesignUnits, DESIGN_WIDTH, WORLD_VIEW_WIDTH, relayoutIfPending } from '../core/display.js?v=20261130125439';
import { TileMap } from '../world/TileMap.js?v=20261130125439';
import { Player } from '../entities/Player.js?v=20261130125439';
import { TouchControls } from '../input/TouchControls.js?v=20261130125439';
import { FloatCamera } from '../world/FloatCamera.js?v=20261130125439';
import { createTextures } from '../gfx/textures.js?v=20261130125439';
import { buildPropTextures } from '../gfx/props.js?v=20261130125439';
import { TextBox, smartQuotes } from '../ui/TextBox.js?v=20261130125439';
import { Minimap } from '../ui/Minimap.js?v=20261130125439';
import { Captions } from '../ui/Captions.js?v=20261130125439';
import { makeButton, makeText, icons } from '../ui/widgets.js?v=20261130125439';
import { Sound } from '../audio/Sound.js?v=20261130125439';
import { haptic } from '../core/haptics.js?v=20261130125439';
import { installMechanics } from './mechanics.js?v=20261130125439';
import { markLevelComplete, load } from '../core/storage.js?v=20261130125439';

// Draw order inside the world.
export const DEPTH = { walls: 0, props: 100, player: 200, figures: 210, light: 500, flicker: 510, panel: 1000 };

// Flashlight: radii in world pixels (stepped 8-bit falloff).
const LIGHT = { clear: 46, mid: 58, dim: 70, edge: 84 };
const INSPECT_RANGE = 34;   // how close you must be to inspect something
const STEP_DISTANCE = 13;   // world px walked per footstep sound

// Shared machinery for every level: the maze, player, camera, touch
// controls, flashlight, text box, pause menu, inspectable props, story
// triggers and the ending. A level subclasses this and implements
// buildLevel() (see Level1Scene).
export class LevelScene extends Phaser.Scene {
  get isLevel() {
    return true;
  }

  create() {
    const d = getDisplay();
    this.levelNumber = this.levelNumber || 1;
    // Dev mode (Settings): levels skip their story so you can roam.
    this.devMode = load('devMode', false);

    // ---- cameras: world in pixel-art units, UI in design units ----
    const zoom = d.canvasW / WORLD_VIEW_WIDTH;
    const height = d.canvasH / zoom;
    const zoneHeight = Math.round(height * CONTROLS.zoneFraction);
    this.view = {
      width: WORLD_VIEW_WIDTH,
      height,
      zoneHeight,
      fadeHeight: CONTROLS.fadeHeight,
      playHeight: height - zoneHeight,
      scale: zoom,
    };
    const main = this.cameras.main.setOrigin(0, 0).setZoom(zoom).setBackgroundColor('#000000');
    this.uiCam = useDesignUnits(this.cameras.add(0, 0, d.canvasW, d.canvasH));
    this.world = this.add.layer();
    this.uiLayer = this.add.layer();
    main.ignore(this.uiLayer);
    this.uiCam.ignore(this.world);

    createTextures(this, this.view);
    buildPropTextures(this);

    // ---- state ----
    this.items = new Set();
    this.flags = {};
    this.props = [];
    this.triggers = [];
    this.locked = false;   // cutscene: no moving, no inspecting
    this.paused = false;
    this.walked = 0;

    // ---- the level itself ----
    this.map = new TileMap(this.mapRows());
    this.floorGfx = this.map.drawFloor(this, this.floorStyle, this.levelRooms()).setDepth(DEPTH.walls - 1);
    this.wallGfx = this.map.draw(this).setDepth(DEPTH.walls);
    this.world.add([this.floorGfx, this.wallGfx]);
    this.player = new Player(this, this.map, this.map.start.x, this.map.start.y);
    this.player.sprite.setDepth(DEPTH.player);
    this.world.add(this.player.sprite);

    this.buildLight();

    // Control panel: black, fixed to the screen, fading in at its top edge.
    this.world.add(
      this.add.image(0, height - zoneHeight - this.view.fadeHeight, 'panel')
        .setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH.panel)
    );

    this.controls = new TouchControls(this, this.view);
    this.cam = new FloatCamera(main, this.view);
    this.cam.snapTo(this.player);

    this.buildUI();
    this.input.on('pointerdown', (p) => this.onTap(p));

    this.initMechanics();
    this.buildLevel();
    if (this.devMode) this.listeners.forEach((l) => (l.active = false));
    if (this.devMode) {
      const tag = makeText(this, DESIGN_WIDTH / 2, d.designH - d.safe.bottom - 14, 'DEV MODE', 14, { color: '#b05050' });
      this.uiLayer.add(tag.setOrigin(0.5, 1));
    }
    this.drawPlayer();

    main.fadeIn(900, 0, 0, 0);
    this.uiCam.fadeIn(900, 0, 0, 0);
    Sound.startAmbience('house');

    this.events.once('shutdown', () => Sound.stopAmbience(0.3));
  }

  // ---------------------------------------------------------------
  // Override in a level.
  mapRows() { return ['###', '#S#', '###']; }
  buildLevel() {}

  // ---------------------------------------------------------------
  // World helpers for levels.

  // Tile coordinates -> world pixel centre.
  at(tx, ty) {
    return { x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE };
  }

  // Add an inspectable (or purely decorative) object.
  // opts: { x, y, sprite, solid: [w,h], onInspect(prop), text: [...],
  //         range, hidden }
  addProp(opts) {
    const prop = { ...opts, used: 0 };
    if (opts.sprite) {
      prop.img = this.add.image(Math.round(opts.x), Math.round(opts.y), opts.sprite).setDepth(DEPTH.props);
      this.world.add(prop.img);
    }
    if (opts.solid) {
      const [w, h] = opts.solid;
      this.map.addBlocker(opts.x - w / 2, opts.y - h / 2, w, h);
    }
    // Anything you can tap: text, an action, or a hiding place.
    if (opts.text || opts.onInspect || opts.hideSpot) this.props.push(prop);
    return prop;
  }

  removeProp(prop) {
    this.props = this.props.filter((p) => p !== prop);
  }

  // Run fn once when the player's centre enters the tile rectangle.
  addTrigger(tx, ty, tw, th, fn) {
    this.triggers.push({ x: tx * TILE, y: ty * TILE, w: tw * TILE, h: th * TILE, fn, done: false });
  }

  giveItem(id, label) {
    this.items.add(id);
    Sound.play('pickup');
    this.refreshInventory(id, label, true);
  }

  takeItem(id) {
    this.items.delete(id);
    this.refreshInventory(id, null, false);
  }

  hasItem(id) {
    return this.items.has(id);
  }

  say(lines, onDone) {
    this.textBox.show(lines, onDone);
  }

  // Lock the player for a scripted moment.
  lock(on) {
    this.locked = on;
    this.controls.setEnabled(!on && !this.paused);
  }

  wait(ms, fn) {
    return this.time.delayedCall(ms, fn);
  }

  // ---------------------------------------------------------------
  // Flashlight: a big dark sheet with a soft-stepped hole, centred on
  // the player, plus a black layer used for flickers and blackouts.
  buildLight() {
    const w = Math.ceil(this.view.width * 2 + 8);
    const h = Math.ceil(this.view.height * 2 + 8);
    const key = 'flashlight';
    if (this.textures.exists(key)) this.textures.remove(key);
    const tex = this.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    const img = ctx.createImageData(w, h);
    const cx = w / 2;
    const cy = h / 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        const checker = (x + y) % 2 === 0;
        let a;
        if (d < LIGHT.clear) a = 0;
        else if (d < LIGHT.mid) a = checker ? 0.15 : 0.28;
        else if (d < LIGHT.dim) a = checker ? 0.45 : 0.58;
        else if (d < LIGHT.edge) a = checker ? 0.72 : 0.82;
        else a = 0.93; // not quite black: nearby walls stay faintly visible
        img.data[(y * w + x) * 4 + 3] = Math.round(a * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    tex.refresh();
    this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.light = this.add.image(0, 0, key).setDepth(DEPTH.light);
    this.world.add(this.light);

    // Line of sight: everything a wall hides from you is fully dark, even
    // inside the flashlight circle. Redrawn every frame.
    this.fog = this.add.renderTexture(0, 0, Math.ceil(this.view.width) + 2, Math.ceil(this.view.height) + 2)
      .setOrigin(0).setScrollFactor(0).setDepth(DEPTH.light + 1);
    this.fog.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.world.add(this.fog);
    this.fogShape = this.make.graphics({ add: false });

    this.dimmer = this.add.rectangle(0, 0, this.view.width + 4, this.view.height + 4, 0x000000)
      .setOrigin(0).setScrollFactor(0).setDepth(DEPTH.flicker).setAlpha(0);
    this.world.add(this.dimmer);
    this.scheduleFlicker();
  }

  // Occasional small flicker, every 8-18 seconds.
  scheduleFlicker() {
    this.flickerTimer = this.time.delayedCall(8000 + Math.random() * 10000, () => {
      if (!this.blackout) this.flicker(0.55 + Math.random() * 0.3);
      this.scheduleFlicker();
    });
  }

  flicker(strength = 0.7, times = 2) {
    Sound.play('flicker');
    // Reduced flashes: a gentle dip instead of a strobe.
    if (!load('effects', true)) {
      strength = Math.min(strength, 0.35);
      times = 1;
    }
    const seq = [];
    for (let i = 0; i < times; i++) {
      seq.push({ alpha: strength, duration: 40 + Math.random() * 40 });
      seq.push({ alpha: 0, duration: 50 + Math.random() * 60 });
    }
    this.tweens.chain({ targets: this.dimmer, tweens: seq });
  }

  lightsOut(ms, onBack) {
    this.blackout = true;
    this.dimmer.setAlpha(1);
    this.wait(ms, () => {
      this.flicker(0.9, 3);
      this.blackout = false;
      if (onBack) onBack();
    });
  }

  shake(ms = 350, strength = 0.012) {
    if (!load('effects', true)) return;
    this.cameras.main.shake(ms, strength);
  }

  // ---------------------------------------------------------------
  // UI: text box, inventory, pause button.
  buildUI() {
    const d = getDisplay();
    const safe = d.safe;
    const W = DESIGN_WIDTH;
    const add = (o) => (this.uiLayer.add(o), o);

    this.pauseBtn = add(makeButton(this, W - safe.right - 22 - 22, safe.top + 18 + 22, {
      width: 44,
      icon: icons.pause,
      onClick: () => this.openPause(),
    }));

    this.objective = add(makeText(this, safe.left + 18, safe.top + 20, '', 16, {
      color: '#8a8a8a', fontStyle: 'italic', wordWrap: { width: W - safe.left - safe.right - 140, useAdvancedWrap: true },
    }));
    this.inventory = add(makeText(this, safe.left + 18, safe.top + 44, '', 15, {
      color: '#9a9a9a', wordWrap: { width: W - safe.left - safe.right - 140 },
    }));
    // Tapping the item list rereads the letter (if the level has one).
    this.inventory.setInteractive({ useHandCursor: true }).on('pointerup', () => {
      if (this.letter && this.hasItem('letter') && !this.locked && !this.paused) this.showLetter();
    });
    this.inventoryLabels = new Map();

    this.minimap = new Minimap(this, this.uiLayer, this.map, this.levelRooms());

    // The text box sits at the bottom of the play area, just above the
    // controls, so it never covers the goal, items or minimap.
    this.textBox = new TextBox(this, this.uiLayer, d.designH * 0.75 - 118 - 12);
    this.captions = new Captions(this, this.uiLayer);

    // Name of the nearest thing you can inspect, shown above it.
    this.nameLabel = add(makeText(this, 0, 0, '', 17, {
      color: '#e6e6e6', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5, 1).setVisible(false));

    // Room name caption, just above the controls.
    this.roomCaption = add(makeText(this, W / 2, d.designH * 0.75 - 40, '', 22, {
      color: '#cfcfcf', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5).setAlpha(0));
    this.currentRoom = null;

    // First-time hint in the control zone.
    this.moveHint = add(makeText(this, W / 2, d.designH * 0.875 - safe.bottom / 2, 'touch here to move', 18, {
      color: '#5f5f5f',
    }).setOrigin(0.5));
  }

  // Rooms for the map and captions: [{ name, x, y, w, h }] in tiles.
  levelRooms() {
    return [];
  }

  // text: the goal line. target: optional {tx, ty} tile, marked on the
  // map (faintly until you've been there).
  setObjective(text, target = null) {
    this.minimap.setGoal(target);
    // Making progress saves where you'll restart if you're caught
    // (unless it's right next to you).
    if (this.listeners && !this.catching && this.listeners.every((l) => !l.active
      || Math.hypot(l.x - this.player.x, l.y - this.player.y) > 110)) {
      this.setCheckpoint();
    }
    if (this.objective.text === text) return;
    this.tweens.add({
      targets: this.objective,
      alpha: 0,
      duration: 250,
      onComplete: () => {
        this.objective.setText(text);
        this.layoutTopLeft();
        this.tweens.add({ targets: this.objective, alpha: 1, duration: 600 });
      },
    });
  }

  // Title card at the start of an episode.
  chapterCard(episode, title, onDone) {
    const d = getDisplay();
    const W = DESIGN_WIDTH;
    const H = d.designH;
    this.lock(true);
    const layer = this.add.container(0, 0).setDepth(4700);
    this.uiLayer.add(layer);
    layer.add(this.add.rectangle(0, 0, W, H, 0x000000, 1).setOrigin(0));
    const a = makeText(this, W / 2, H * 0.42, `Episode ${episode}`, 20, { color: '#8a8a8a' }).setOrigin(0.5).setAlpha(0);
    const b = makeText(this, W / 2, H * 0.42 + 40, title, 38, { color: '#ededed' }).setOrigin(0.5).setAlpha(0);
    layer.add([a, b]);
    this.tweens.add({ targets: a, alpha: 1, delay: 300, duration: 800 });
    this.tweens.add({ targets: b, alpha: 1, delay: 700, duration: 900 });
    this.wait(3300, () => {
      this.tweens.add({
        targets: layer,
        alpha: 0,
        duration: 900,
        onComplete: () => {
          layer.destroy();
          if (onDone) onDone();
        },
      });
    });
  }

  // Full-screen letter, lines fading in one by one. Tap to close.
  // Set this.letter = { lines: [...], signature } in a level.
  showLetter(onClose) {
    const d = getDisplay();
    const W = DESIGN_WIDTH;
    const H = d.designH;
    const wasLocked = this.locked;
    this.lock(true);
    const layer = this.add.container(0, 0).setDepth(4500).setAlpha(0);
    this.uiLayer.add(layer);
    layer.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.94).setOrigin(0).setInteractive());
    const cardW = W - 48;
    const card = this.add.rectangle(24, d.safe.top + 70, cardW, H - d.safe.top - d.safe.bottom - 150, 0x131312)
      .setOrigin(0).setStrokeStyle(1, 0x3c3c38);
    layer.add(card);
    let y = card.y + 28;
    const texts = this.letter.lines.map((line, i) => {
      const t = makeText(this, 46, y, smartQuotes(line), 20, {
        color: '#cfcfc4', wordWrap: { width: cardW - 44, useAdvancedWrap: true }, lineSpacing: 4,
      }).setAlpha(0);
      y += t.height + 12;
      layer.add(t);
      this.tweens.add({ targets: t, alpha: 1, delay: 400 + i * 450, duration: 700 });
      return t;
    });
    const hint = makeText(this, W / 2, card.y + card.height + 30, 'tap to put the letter away', 16, { color: '#6a6a6a' })
      .setOrigin(0.5).setAlpha(0);
    layer.add(hint);
    this.tweens.add({ targets: layer, alpha: 1, duration: 500 });
    this.tweens.add({ targets: hint, alpha: 1, delay: 600 + texts.length * 450, duration: 600 });
    Sound.play('pickup');
    let ready = false;
    this.wait(900, () => (ready = true));
    layer.list[0].on('pointerup', () => {
      if (!ready) return;
      ready = false;
      this.tweens.add({
        targets: layer,
        alpha: 0,
        duration: 350,
        onComplete: () => {
          layer.destroy();
          this.lock(wasLocked);
          if (onClose) onClose();
        },
      });
    });
  }

  // The item list always sits just under the goal line (which can wrap).
  layoutTopLeft() {
    const h = this.objective.text ? this.objective.height : 0;
    this.inventory.y = this.objective.y + Math.max(h, 18) + 4;
  }

  refreshInventory(id, label, add) {
    if (add) this.inventoryLabels.set(id, label);
    else this.inventoryLabels.delete(id);
    const names = [...this.inventoryLabels.values()];
    this.inventory.setText(names.map((n) => `• ${n}`).join('  '));
  }

  openPause() {
    if (this.paused || this.ending) return;
    this.paused = true;
    this.controls.setEnabled(false);
    this.time.paused = true;
    Sound.suspend();

    const d = getDisplay();
    const W = DESIGN_WIDTH;
    const H = d.designH;
    const layer = this.add.container(0, 0).setDepth(5000);
    this.uiLayer.add(layer);
    layer.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.75).setOrigin(0).setInteractive());
    layer.add(makeText(this, W / 2, H * 0.36, 'Paused', 40, { color: '#ededed' }).setOrigin(0.5));
    const close = (fn) => {
      layer.destroy();
      fn();
    };
    layer.add(makeButton(this, W / 2, H * 0.5, {
      width: 210, height: 58, label: 'Resume', fontSize: 28,
      onClick: () => close(() => this.resume()),
    }));
    layer.add(makeButton(this, W / 2, H * 0.5 + 84, {
      width: 210, height: 58, label: 'Quit', fontSize: 28,
      onClick: () => close(() => {
        this.resume();
        this.exitTo('LevelSelect');
      }),
    }));
    this.pauseLayer = layer;
  }

  resume() {
    this.paused = false;
    this.time.paused = false;
    Sound.resume();
    this.controls.setEnabled(!this.locked);
  }

  // ---------------------------------------------------------------
  // Input: taps above the control zone advance text or inspect things.
  onTap(pointer) {
    if (this.paused || this.ending) return;
    if (this.controls.inZone(pointer)) return;
    // Ignore taps on UI buttons (they handle themselves).
    const hits = this.input.hitTestPointer(pointer);
    if (hits.length) return;
    if (this.textBox.busy) {
      this.textBox.advance();
      return;
    }
    if (this.hiddenIn) {
      this.unhide();
      return;
    }
    if (this.locked) return;
    const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const prop = this.propAtTap(wp.x, wp.y);
    if (prop) { this.inspect(prop); return; }
    if (this.tapMechanics(wp.x, wp.y)) return;   // a knock
    // Something there, but out of reach?
    const far = this.props.find((q) => !q.hidden && Math.hypot(q.x - wp.x, q.y - wp.y) < 28);
    if (far) { this.floatText(far.x, far.y - 10, 'too far'); return; }
    // Press and hold the floor to throw (a quick tap never throws).
    if (this.stones > 0) {
      this.holdThrow = { id: pointer.id, t: this.time.now, sx: pointer.x, sy: pointer.y, wx: wp.x, wy: wp.y };
      this.aimRing(wp.x, wp.y);
    }
  }

  // Called every frame: finishes a press-and-hold throw.
  updateHoldThrow() {
    const h = this.holdThrow;
    if (!h) return;
    const ptr = this.input.manager.pointers.find((q) => q.id === h.id);
    const moved = ptr ? Math.hypot(ptr.x - h.sx, ptr.y - h.sy) : 0;
    if (!ptr || !ptr.isDown || moved > 24 || this.locked || this.textBox.busy) {
      // Let go too soon: teach the gesture, once.
      if (ptr && !ptr.isDown && !this.flags.holdTaught && !this.textBox.busy) {
        this.flags.holdTaught = true;
        this.floatText(h.wx, h.wy - 6, 'hold to throw');
      }
      this.holdThrow = null;
      this.clearAim();
      return;
    }
    if (this.time.now - h.t >= 320) {
      this.holdThrow = null;
      this.clearAim();
      this.throwAt(h.wx, h.wy);
    }
  }

  aimRing(x, y) {
    this.clearAim();
    const g = this.add.graphics();
    this.world.add(g);
    g.setDepth(506);
    const c = this.cameras.main;
    const sx = c.scrollX + Math.round(x - this.cam.x), sy = c.scrollY + Math.round(y - this.cam.y);
    const o = { r: 9 };
    this.aim = { g, tween: this.tweens.add({
      targets: o, r: 2, duration: 320,
      onUpdate: () => { g.clear(); g.lineStyle(1, 0xdcdcdc, 0.8); g.strokeCircle(sx, sy, o.r); },
    }) };
  }

  clearAim() {
    if (!this.aim) return;
    this.aim.tween.stop();
    this.aim.g.destroy();
    this.aim = null;
  }

  // A little word that floats up and fades (world position).
  floatText(x, y, text) {
    const d = getDisplay();
    const c = this.cameras.main;
    const k = this.view.scale / d.ui;
    const t = makeText(this, (x - c.scrollX) * k, (y - c.scrollY) * k, text, 15, {
      color: '#cfcfcf', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5);
    this.uiLayer.add(t);
    this.tweens.add({ targets: t, y: t.y - 18, alpha: 0, delay: 500, duration: 700, onComplete: () => t.destroy() });
  }

  // Nearby props, nearest first.
  nearbyProps() {
    return this.props
      // Things set into a wall or door (pictures, doors) count as seen
      // when your view reaches the wall face, hence the generous slack.
      .filter((p) => !p.hidden && this.map.hasLineOfSight(this.player.x, this.player.y, p.x, p.y, 12))
      .map((p) => ({ p, d: Phaser.Math.Distance.Between(this.player.x, this.player.y, p.x, p.y) }))
      .filter((o) => o.d <= (o.p.range || INSPECT_RANGE))
      .sort((a, b) => a.d - b.d)
      .map((o) => o.p);
  }

  // Forgiving tap: the tapped prop if it's nearby, or the nearest nearby
  // prop if the tap landed close to it.
  propAtTap(x, y) {
    const near = this.nearbyProps();
    let best = null;
    let bestD = 32; // generous: a thumb is not a mouse pointer
    near.forEach((p) => {
      const d = Phaser.Math.Distance.Between(x, y, p.x, p.y);
      if (d < bestD) { best = p; bestD = d; }
    });
    return best;
  }

  inspect(prop) {
    prop.used++;
    if (prop.checkpoint && this.listeners.every((l) => !l.active
      || Math.hypot(l.x - this.player.x, l.y - this.player.y) > 110)) {
      this.setCheckpoint();
    }
    if (prop.hideSpot) this.hide(prop);
    else if (prop.onInspect) prop.onInspect(prop);
    else this.say(prop.text);
  }

  // ---------------------------------------------------------------
  update(time, delta) {
    // Automated playtests can run the game faster (everything scales
    // together). Players always get 1.
    const speed = window.__kqTimeScale || 1;
    if (this.time.timeScale !== speed) {
      this.time.timeScale = speed;
      this.tweens.timeScale = speed;
    }
    const dt = (Math.min(delta, 50) / 1000) * speed;
    if (this.paused) return;

    this.controls.update(dt);
    this.updateHoldThrow();
    // Hidden: pushing the stick climbs out (after a moment, so the push
    // that got you there doesn't).
    const t0 = this.controls.target;
    if (this.hiddenIn && !this.locked && !this.textBox.busy && this.time.now - this.hiddenAt > 600
      && Math.hypot(t0.x, t0.y) > 0.4) this.unhide();
    const before = { x: this.player.x, y: this.player.y };
    const target = this.locked || this.hiddenIn ? { x: 0, y: 0 } : this.controls.target;
    this.player.update(target, dt);
    this.updateMechanics(dt);
    this.cam.update(this.player, dt);
    this.drawPlayer();
    this.textBox.update(dt);

    // Footsteps, louder the faster he moves.
    const moved = Phaser.Math.Distance.Between(before.x, before.y, this.player.x, this.player.y);
    this.walked += moved;
    if (this.walked >= STEP_DISTANCE) {
      this.walked = 0;
      const speed = Math.hypot(this.player.vx, this.player.vy) / 48;
      Sound.play('step', { volume: 0.35 + 0.65 * speed });
    }
    if (moved > 0.5 && !this.movedOnce) {
      this.movedOnce = true;
      this.tweens.add({ targets: this.moveHint, alpha: 0, duration: 800 });
    }

    // Story triggers.
    // (Not while hidden: you're drawn inside the hiding spot, not standing there.)
    this.triggers.forEach((t) => {
      if (t.done || this.hiddenIn) return;
      const p = this.player;
      if (p.x >= t.x && p.x < t.x + t.w && p.y >= t.y && p.y < t.y + t.h) {
        t.done = true;
        t.fn();
      }
    });

    // Hover hint over the nearest inspectable thing.
    const near = !this.locked && !this.textBox.busy ? this.nearbyProps()[0] : null;
    if (near) {
      if (!this.hint) {
        this.hint = this.add.image(0, 0, 'hint').setDepth(DEPTH.light + 2);
        this.world.add(this.hint);
      }
      const top = near.img ? near.img.y - near.img.height / 2 : near.y - 8;
      this.hint.setPosition(Math.round(near.x), Math.round(top - 4 + Math.sin(time / 250)));
      this.hint.setVisible(true).setAlpha(0.5 + 0.5 * Math.abs(Math.sin(time / 400)));
    } else if (this.hint) {
      this.hint.setVisible(false);
    }
    this.updateNameLabel(near);
    this.updateRoom();
    this.minimap.update(dt, this.player);
    this.updateHud();

    if (this.onUpdate) this.onUpdate(dt);
  }

  updateNameLabel(near) {
    if (!near || !near.name) {
      this.nameLabel.setVisible(false);
      return;
    }
    const d = getDisplay();
    const c = this.cameras.main;
    const k = this.view.scale / d.ui; // world px -> design units
    const top = near.img ? near.img.y - near.img.height / 2 : near.y - 8;
    this.nameLabel.setText(near.name);
    let lx = (near.x - c.scrollX) * k;
    let ly = (top - 7 - c.scrollY) * k;
    // Never draw the name across the player: if it would, put it under
    // the object instead.
    const px = (this.player.sprite.x - c.scrollX) * k;
    const py = (this.player.sprite.y - c.scrollY) * k;
    if (Math.abs(lx - px) < 60 && ly > py - 12 * k && ly < py + 10 * k) {
      const bottom = near.img ? near.img.y + near.img.height / 2 : near.y + 8;
      ly = (bottom + 4 - c.scrollY) * k;
      this.nameLabel.setOrigin(0.5, 0);
    } else {
      this.nameLabel.setOrigin(0.5, 1);
    }
    this.nameLabel.setPosition(lx, ly);
    this.nameLabel.setVisible(!this.textBox.busy || ly < this.textBox.container.y - 4);
  }

  // Hide the HUD during blackouts and endings, and the minimap while
  // text is showing near it.
  updateHud() {
    const show = !this.blackout && !this.ending;
    if (this.captions) this.captions.update(!!this.ending || this.paused);
    this.minimap.setVisible(show);
    [this.objective, this.inventory, this.batteryText, this.fuelText, this.noiseMeter, this.noiseLabel]
      .forEach((o) => o && o.setVisible(show));
    if (!show) this.moveHint.setVisible(false);
    if (this.textBox.busy || !show) this.roomCaption.setAlpha(0);
    // Fade the minimap when something you can see is behind it.
    if (show) {
      const d = getDisplay();
      const c = this.cameras.main;
      const k = this.view.scale / d.ui;
      const m = this.minimap;
      const under = (x, y) => {
        const sx = (x - c.scrollX) * k, sy = (y - c.scrollY) * k;
        return sx > m.x - 16 && sx < m.x + m.w + 16 && sy > m.y - 16 && sy < m.y + m.h + 16;
      };
      const p = this.player;
      const hidden = under(p.sprite.x, p.sprite.y) || this.props.some((q) => {
        return Math.hypot(q.x - p.x, q.y - p.y) < 90 && under(q.x, q.y);
      }) || this.listeners.some((l) => l.active && Math.hypot(l.x - p.x, l.y - p.y) < 150 && under(l.x, l.y));
      const target = hidden ? 0.18 : 1;
      const a = m.container.alpha;
      m.container.setAlpha(a + (target - a) * 0.2);
    }
  }

  updateRoom() {
    const tx = Math.floor(this.player.x / TILE);
    const ty = Math.floor(this.player.y / TILE);
    const room = this.minimap.rooms.find((r) => tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h);
    if (!room || room === this.currentRoom) return;
    this.currentRoom = room;
    this.roomCaption.setText(room.name);
    this.tweens.killTweensOf(this.roomCaption);
    this.roomCaption.setAlpha(0);
    this.tweens.chain({
      targets: this.roomCaption,
      tweens: [
        { alpha: 1, duration: 500, ease: 'Sine.easeOut' },
        { alpha: 1, duration: 1400 },
        { alpha: 0, duration: 900, ease: 'Sine.easeIn' },
      ],
    });
  }

  drawPlayer() {
    const c = this.cameras.main;
    this.player.draw(this.cam.x, this.cam.y, c.scrollX, c.scrollY);
    this.light.setPosition(this.player.sprite.x, this.player.sprite.y);
    this.light.setScale(this.lightScale());
    this.drawMechanics();
    this.updateFog();
  }

  // Cut the visible area (what rays from the player reach) out of a
  // black sheet covering the screen.
  updateFog() {
    const c = this.cameras.main;
    const ox = this.player.x;
    const oy = this.player.y;
    const rays = 200;
    const reach = 96 * this.lightScale();
    const pts = [];
    for (let i = 0; i < rays; i++) {
      const hit = this.map.castRay(ox, oy, (i / rays) * Math.PI * 2, reach);
      pts.push({ x: Math.round(hit.x - c.scrollX), y: Math.round(hit.y - c.scrollY) });
    }
    const g = this.fogShape;
    g.clear();
    g.fillStyle(0xffffff, 1);
    g.fillPoints(pts, true);
    this.fog.clear();
    this.fog.fill(0x000000, 1);
    this.fog.erase(g);
  }

  // ---------------------------------------------------------------
  // Endings and exits.

  // Fade to black, show "To be continued...", mark the level complete.
  endLevel() {
    this.ending = true;
    this.controls.setEnabled(false);
    markLevelComplete(this.levelNumber);
    Sound.stopAmbience(1.5);
    const d = getDisplay();
    const W = DESIGN_WIDTH;
    const H = d.designH;
    this.dimmer.setAlpha(1);
    this.pauseBtn.setVisible(false);
    this.inventory.setVisible(false);
    const black = this.add.rectangle(0, 0, W, H, 0x000000).setOrigin(0).setAlpha(0).setDepth(4000);
    this.uiLayer.add(black);
    this.tweens.add({ targets: black, alpha: 1, duration: 1200 });
    const tbc = makeText(this, W / 2, H * 0.42, 'To be continued...', 36, { color: '#ededed' })
      .setOrigin(0.5).setAlpha(0).setDepth(4001);
    this.uiLayer.add(tbc);
    this.tweens.add({ targets: tbc, alpha: 1, delay: 2200, duration: 1800, ease: 'Sine.easeOut' });
    this.wait(4200, () => {
      const btn = makeButton(this, W / 2, H * 0.58, {
        width: 230, height: 58, label: 'Level select', fontSize: 26,
        onClick: () => this.exitTo('LevelSelect'),
      }).setDepth(4002).setAlpha(0);
      this.uiLayer.add(btn);
      this.tweens.add({ targets: btn, alpha: 1, duration: 600 });
    });
  }

  // End an episode on its cliffhanger: a sting, a jolt, then the end card.
  stingEnd(delay = 900) {
    Sound.play('sting');
    this.heavyScare();
    this.wait(delay, () => this.endLevel());
  }

  exitTo(key) {
    this.controls.setEnabled(false);
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.uiCam.fadeOut(500, 0, 0, 0);
    this.uiCam.once('camerafadeoutcomplete', () => {
      this.scene.wake('Background');
      this.scene.start(key);
      relayoutIfPending(this.game);
    });
  }

  heavyScare() {
    haptic('heavy');
  }
}

installMechanics(LevelScene);
