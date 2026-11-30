import { TILE, PLAYER } from '../config.js?v=20261130125439';
import { getDisplay, DESIGN_WIDTH } from '../core/display.js?v=20261130125439';
import { Listener } from '../entities/Listener.js?v=20261130125439';
import { Follower } from '../entities/Follower.js?v=20261130125439';
import { makeText } from '../ui/widgets.js?v=20261130125439';
import { Sound } from '../audio/Sound.js?v=20261130125439';
import { haptic } from '../core/haptics.js?v=20261130125439';

// Optional mechanics for levels (Episode 2 onwards). Each is switched on
// by the level calling the matching add*/enable* method in buildLevel().
//
//   addListener(tx, ty, patrolTiles, opts)  the monster that hunts by sound
//   addFollower()                            Eli, walking behind you
//   addSleeper(tx, ty)                       screams if you rush past
//   addStones(n)                             tap the floor to throw one
//   enableBattery(drainPerSecond)            flashlight runs down
//   enableKnock()                            tap a wall to knock on it
//   hideSpot: true on a prop                 inspect it to hide
//   setCheckpoint(), setTiles(), makeNoise()
//
// Noise: a light push creeps in silence; more is quiet, then heard,
// then loud. (The stick curve in TouchControls spreads these out.)

const NOISE = { silent: 0.42, creep: 0.62, walk: 0.88 };   // speed fractions
const RADIUS = { creep: 14, walk: 58, run: 135 };
const DEPTH_FIG = 210;

export function installMechanics(Scene) {
  Object.assign(Scene.prototype, mechanics);
}

const mechanics = {
  initMechanics() {
    this.listeners = [];
    this.followers = [];
    this.sleepers = [];
    this.stones = 0;
    this.battery = null;
    this.canKnock = false;
    this.hiddenIn = null;
    this.noiseTimer = 0;
    this.noiseLevel = 0;
    this.checkpoint = { x: this.map.start.x, y: this.map.start.y };
    this.quietZones = [];   // tile rects where your noise barely carries
    this.noiseScale = this.noiseScale || 1;   // a level can make you louder
    this.catchTimer = 0;
    this.heartTimer = 0;
  },

  // Where status readouts (battery, generator) go: under the minimap.
  hudSlotY(i = 0) {
    return this.minimap.y + this.minimap.h + 14 + i * 20;
  },

  // Somewhere soundproofed: your noise inside carries a quarter as far.
  addQuietZone(tx, ty, tw, th) {
    this.quietZones.push({ x: tx * TILE, y: ty * TILE, w: tw * TILE, h: th * TILE });
  },

  // ---------- setup helpers ----------

  addListener(tx, ty, patrol = [], opts = {}) {
    const at = (t) => ({ x: (t[0] + 0.5) * TILE, y: (t[1] + 0.5) * TILE });
    const start = at([tx, ty]);
    const l = new Listener(this, this.map, start.x, start.y, {
      ...opts,
      patrol: (patrol.length ? patrol : [[tx, ty]]).map(at),
    });
    l.sprite.setDepth(DEPTH_FIG);
    this.world.add(l.sprite);
    this.listeners.push(l);
    if (!this.noiseMeter) this.buildNoiseMeter();
    return l;
  },

  // opts: { prefix: 'eli' | 'mom', gap }
  addFollower(opts = {}) {
    // Start a step behind and to the side, not on top of you.
    const f = new Follower(this, this.player.x - 10, this.player.y + 14, { gap: 22, ...opts });
    f.sprite.setDepth(199);
    this.world.add(f.sprite);
    this.followers.push(f);
    return f;
  },

  addSleeper(tx, ty) {
    const x = (tx + 0.5) * TILE;
    const y = (ty + 0.5) * TILE;
    const img = this.add.image(x, y, 'sleeper').setDepth(DEPTH_FIG - 1);
    this.world.add(img);
    this.map.addBlocker(x - 3, y - 2, 6, 6);
    const s = { x, y, img, cooldown: 0 };
    this.sleepers.push(s);
    return s;
  },

  // label: what you're throwing ('stones', 'chalk'...).
  addStones(n, label = this.stoneLabel || 'stones') {
    this.stoneLabel = label;
    this.stones += n;
    this.refreshInventory('stones', this.stones ? `${label} ×${this.stones}` : null, this.stones > 0);
  },

  enableBattery(drainPerSecond = 0.006) {
    this.battery = { level: 1, drain: drainPerSecond };
    const d = getDisplay();
    this.batteryText = makeText(this, DESIGN_WIDTH - d.safe.right - 18, this.hudSlotY(0), '', 15, {
      color: '#9a9a9a',
    }).setOrigin(1, 0);
    this.uiLayer.add(this.batteryText);
  },

  addBattery(amount = 0.5) {
    if (!this.battery) return;
    this.battery.level = Math.min(1, this.battery.level + amount);
    Sound.play('pickup');
  },

  enableKnock() {
    this.canKnock = true;
  },

  setCheckpoint(x = this.player.x, y = this.player.y) {
    this.checkpoint = { x, y };
  },

  // Change map tiles at runtime: list of [tx, ty, char].
  // opts.show: you see the stone move (an outline and dust at each tile,
  // drawn above the dark).
  setTiles(list, opts = {}) {
    list.forEach(([tx, ty, ch]) => {
      this.map.rows[ty][tx] = ch;
    });
    if (opts.show) this.showShift(list);
    this.floorGfx.destroy();
    this.wallGfx.destroy();
    this.floorGfx = this.map.drawFloor(this, this.floorStyle, this.levelRooms()).setDepth(-1);
    this.wallGfx = this.map.draw(this).setDepth(0);
    this.world.add([this.floorGfx, this.wallGfx]);
    this.minimap.redraw();
  },

  showShift(list) {
    const g = this.add.graphics();
    this.world.add(g);
    g.setDepth(505);
    const o = { a: 0.9, t: 0 };
    const dust = list.map(([tx, ty]) => Array.from({ length: 3 }, () => ({
      x: (tx + Math.random()) * TILE, y: (ty + Math.random()) * TILE, vy: -6 - Math.random() * 8,
    }))).flat();
    this.tweens.add({
      targets: o, a: 0, t: 1, duration: 1800, ease: 'Sine.easeIn',
      onUpdate: () => {
        g.clear();
        const c = this.cameras.main;
        const ox = c.scrollX - this.cam.x, oy = c.scrollY - this.cam.y;
        list.forEach(([tx, ty, ch]) => {
          g.lineStyle(1, 0xdcdcdc, o.a);
          g.strokeRect(Math.round(tx * TILE + ox) + 0.5, Math.round(ty * TILE + oy) + 0.5, TILE - 1, TILE - 1);
          if (ch === '#') {
            g.fillStyle(0x9a9a9a, o.a * 0.35);
            g.fillRect(Math.round(tx * TILE + ox), Math.round(ty * TILE + oy), TILE, TILE);
          }
        });
        g.fillStyle(0xbdbdbd, o.a);
        dust.forEach((d) => g.fillRect(Math.round(d.x + ox), Math.round(d.y + oy + d.vy * o.t * 3), 1, 1));
      },
      onComplete: () => g.destroy(),
    });
  },

  // A sound at (x, y) that carries `radius` pixels. Returns true if the
  // Listener heard it.
  // grace: how long it hesitates before coming. By default big noises
  // (slams, chains, screams) give you a moment; your own steps never do.
  makeNoise(x, y, radius, grace = radius >= 300 ? 3.5 : radius >= 200 ? 1.5 : 0) {
    let heard = false;
    this.listeners.forEach((l) => {
      if (l.hear(x, y, radius, grace)) heard = true;
    });
    return heard;
  },

  // ---------- hiding ----------

  hide(prop) {
    this.hiddenIn = prop;
    this.hiddenAt = this.time.now;
    this.hideWasThreatened = false;
    this.hideSafeShown = false;
    this.hideSafeFor = 0;
    this.player.vx = this.player.vy = 0;
    // You're drawn inside the hiding spot (and Eli squeezes in with you).
    this.hideFrom = { x: this.player.x, y: this.player.y };
    this.player.x = prop.x;
    this.player.y = prop.y + 1;
    this.player.sprite.setAlpha(0.3);
    this.say(prop.hideText || 'You squeeze in and hold your breath. (Push the stick to come out.)');
  },

  unhide() {
    this.hiddenIn = null;
    if (this.hideFrom) {
      this.player.x = this.hideFrom.x;
      this.player.y = this.hideFrom.y;
      this.hideFrom = null;
      this.followers.forEach((f) => f.teleport(...this.followerSpot()));
    }
    this.player.sprite.setAlpha(1);
    if (this.onUnhide) this.onUnhide();
  },

  // ---------- caught ----------

  caught() {
    if (this.catching) return;
    this.catching = true;
    this.catches = (this.catches || 0) + 1;
    this.lock(true);
    Sound.play('caught');
    haptic('heavy');
    this.shake(400, 0.014);

    // The catch itself: it leans down over you, filling the light.
    const loom = this.add.image(this.player.sprite.x, this.player.sprite.y - 6, 'listener')
      .setOrigin(0.5, 0.85).setScale(1.5).setDepth(520).setAlpha(0);
    this.world.add(loom);
    this.tweens.add({ targets: loom, alpha: 1, scale: 7, y: loom.y + 60, duration: 650, ease: 'Cubic.easeIn' });

    const lines = this.caughtText || [
      ['Its fingers close over your mouth. Your own voice whispers, right in your ear: "Found you."', 'You were caught. You\'re back where you last felt safe.'],
      ['It leans down until its face is against yours. It listens to your heart for a long, long moment.', 'You were caught. You\'re back where you last felt safe.'],
      ['"Shhh," it says, in Eli\'s voice.', 'You were caught. You\'re back where you last felt safe. It\'s further away now. Creep, and use the dark.'],
    ];
    const pick = Array.isArray(lines[0]) ? lines[(this.catches - 1) % lines.length] : lines;
    const first = pick.slice(0, -1);
    const last = pick[pick.length - 1];

    this.wait(700, () => {
      loom.destroy();
      this.blackout = true;
      this.dimmer.setAlpha(1);
      Sound.play('whisper', { volume: 1, length: 1.2 });
      // What happened, said in the dark, before you're moved anywhere.
      const respawn = () => {
        this.player.x = this.checkpoint.x;
        this.player.y = this.checkpoint.y;
        this.player.vx = this.player.vy = 0;
        this.followers.forEach((f) => { f.stopped = false; f.teleport(...this.followerSpot()); });
        // It goes far away and can't hear for a moment: a fair restart.
        this.listeners.forEach((l) => l.placeFar(this.player.x, this.player.y));
        if (this.battery) this.battery.level = Math.max(this.battery.level, 0.45);
        this.cam.snapTo(this.player);
        this.wait(400, () => {
          this.blackout = false;
          this.flicker(0.9, 2);
          this.say(last, () => {
            this.catching = false;
            this.lock(false);
          });
        });
      };
      this.wait(500, () => (first.length ? this.say(first, respawn) : respawn()));
    });
  },

  // A free spot next to you for followers (never inside a wall or prop).
  followerSpot() {
    const p = this.player;
    for (const [dx, dy] of [[-10, 14], [10, 14], [0, 16], [-14, 0], [14, 0], [0, -16]]) {
      const x = p.x + dx, y = p.y + dy;
      if (!p.hitsWall(x, y) && !this.props.some((q) => q.img && Math.abs(q.x - x) < 8 && Math.abs(q.y - y) < 8)) return [x, y];
    }
    return [p.x, p.y + 1];
  },

  // A ring at its feet when you can hear it walking: you can tell where
  // it is in the dark, with or without sound.
  footRipple(x, y, strength) {
    const g = this.add.graphics();
    this.world.add(g);
    g.setDepth(505);   // after adding, so the layer re-sorts: above the dark
    const o = { r: 3, a: 0.5 + 0.45 * strength };
    this.tweens.add({
      targets: o, r: 15, a: 0, duration: 750,
      onUpdate: () => {
        g.clear();
        g.lineStyle(1, 0xdcdcdc, o.a);
        const c = this.cameras.main;
        const sx = c.scrollX + Math.round(x - this.cam.x), sy = c.scrollY + Math.round(y - this.cam.y);
        g.strokeEllipse(sx, sy + 1, o.r * 2, o.r);
      },
      onComplete: () => g.destroy(),
    });
  },

  // ---------- per frame ----------

  updateMechanics(dt) {
    const p = this.player;
    const speed = Math.hypot(p.vx, p.vy) / PLAYER.speed;

    // Your noise.
    let radius = 0;
    if (!this.hiddenIn && !this.locked) {
      if (speed > NOISE.walk) radius = RADIUS.run;
      else if (speed > NOISE.creep) radius = RADIUS.walk;
      else if (speed > NOISE.silent) radius = RADIUS.creep;
    }
    if (radius && this.quietZones.some((z) => p.x >= z.x && p.x < z.x + z.w && p.y >= z.y && p.y < z.y + z.h)) {
      radius *= 0.25;
    }
    radius *= this.noiseScale;
    this.noiseLevel = radius;
    this.noiseTimer -= dt;
    if (radius) this.lastNoiseAt = this.time.now;
    if (radius && this.noiseTimer <= 0) {
      this.noiseTimer = 0.25;
      this.makeNoise(p.x, p.y, radius, 0);
    }
    if (this.noiseMeter) this.drawNoiseMeter();

    // The Listener.
    this.listeners.forEach((l) => {
      l.update(dt, p);
      // It has to actually get hold of you (a moment of contact), not
      // just brush past.
      if (!this.hiddenIn && !this.locked && !this.catching && l.touches(p)) {
        // It can't see. If you've been still and silent, it doesn't
        // know you're there: it brushes past you.
        const silentFor = (this.time.now - (this.lastNoiseAt || -1e9)) / 1000;
        if (silentFor > 0.5) {
          if (!this.brushedPast) {
            this.brushedPast = true;
            // It moves on, and doesn't hear you for a moment as it goes.
            l.deaf = Math.max(l.deaf, 2);
            l.linger = 0;
            haptic('soft');
            this.flicker(0.6, 1);
            if (!this.textBox.busy) {
              this.say(this.flags.brushTold
                ? 'It brushes past you. Don\'t move.'
                : ['Something cold brushes your arm. It\'s right here. It walks straight past you.', 'It can\'t see you. As long as you stay still and silent, it doesn\'t know you\'re there.']);
              this.flags.brushTold = true;
            }
          }
        } else {
          this.catchTimer += dt;
          if (this.catchTimer > 0.3) this.caught();
        }
      }
    });

    if (!this.listeners.some((l) => l.touches(p))) {
      this.catchTimer = 0;
      if (!this.listeners.some((l) => Math.hypot(l.x - p.x, l.y - p.y) < 20)) this.brushedPast = false;
    }

    // While you hide: once it's really gone, say so, so you know it's safe.
    if (this.hiddenIn) {
      const close = this.listeners.some((l) => l.active
        && (Math.hypot(l.x - p.x, l.y - p.y) < 170 || (l.state === 'hunt' && Math.hypot(l.x - p.x, l.y - p.y) < 220)));
      if (close) { this.hideWasThreatened = true; this.hideSafeFor = 0; }
      else this.hideSafeFor = (this.hideSafeFor || 0) + dt;
      if (!close && this.hideSafeFor > 1.5 && this.hideWasThreatened && !this.hideSafeShown && !this.textBox.busy) {
        this.hideSafeShown = true;
        this.say('Its footsteps fade away down the passage. It\'s safe to come out. (Push the stick to come out.)');
      }
    }

    // A warning before it reaches you: your heartbeat, faster when it's near.
    const near = Math.min(Infinity, ...this.listeners.filter((l) => l.active).map((l) => Math.hypot(l.x - p.x, l.y - p.y)));
    this.heartTimer -= dt;
    if (near < 80 && this.heartTimer <= 0 && !this.catching) {
      this.heartTimer = near < 40 ? 0.55 : 0.95;
      Sound.play('heartbeat', { volume: near < 40 ? 0.9 : 0.5 });
      if (near < 40) haptic('soft');
    }

    this.followers.forEach((f) => f.update(dt, p));
    this.updateThreat(dt);
    this.updateShadows();

    // Sleepwalkers scream if you rush past them.
    this.sleepers.forEach((s) => {
      s.cooldown -= dt;
      if (s.cooldown > 0 || this.hiddenIn) return;
      if (Math.hypot(p.x - s.x, p.y - s.y) < 16 && speed > NOISE.creep) {
        s.cooldown = 4;
        Sound.play('scream');
        haptic('heavy');
        this.flicker(0.7, 1);
        this.makeNoise(s.x, s.y, 260);
        if (!this.flags.sleeperWarned) {
          this.flags.sleeperWarned = true;
          this.say(['It opens its mouth and someone else\'s scream comes out. Someone you know.', 'Creep past them. Slowly.']);
        }
      }
    });

    // Flashlight battery.
    if (this.battery) {
      this.battery.level = Math.max(0, this.battery.level - this.battery.drain * dt);
      const pct = Math.round(this.battery.level * 100);
      this.batteryText.setText(`battery ${pct}%`);
      this.batteryText.setColor(pct < 20 ? '#c06060' : '#9a9a9a');
    }
  },

  // A chevron at the edge of your light pointing toward it, when it's
  // close but you can't see it. Brighter when nearer, and when hunting.
  updateThreat(dt) {
    if (!this.threatGfx) {
      this.threatGfx = this.add.graphics();
      this.uiLayer.add(this.threatGfx);
      this.threatT = 0;
    }
    const g = this.threatGfx;
    g.clear();
    if (this.blackout || this.ending || this.paused) return;
    this.threatT += dt;
    const p = this.player;
    const d = getDisplay();
    const c = this.cameras.main;
    const k = this.view.scale / d.ui;
    const px = (p.sprite.x - c.scrollX) * k;
    const py = (p.sprite.y - c.scrollY) * k;
    this.listeners.forEach((l) => {
      if (!l.active) return;
      const dist = Math.hypot(l.x - p.x, l.y - p.y);
      if (dist < 52 || dist > 150) return;
      const ang = Math.atan2(l.y - p.y, l.x - p.x);
      const R = 52 * k;   // just inside the edge of the light
      const cx = px + Math.cos(ang) * R;
      const cy = py + Math.sin(ang) * R;
      const near = 1 - (dist - 52) / 98;
      const pulse = 0.75 + 0.25 * Math.sin(this.threatT * (l.state === 'hunt' ? 9 : 4));
      const a = Math.min(1, (0.4 + 0.6 * near) * (l.state === 'hunt' ? 1.3 : 1) * pulse);
      const s = 12 + 5 * near;
      if (!this.flags.threatTold && !this.textBox.busy && !this.locked) {
        this.flags.threatTold = true;
        this.say('(The red mark at the edge of your light points to it. The brighter it is, the closer.)');
      }
      const fx = Math.cos(ang), fy = Math.sin(ang);   // forward
      const sx = -fy, sy = fx;                          // side
      g.lineStyle(3, l.state === 'hunt' ? 0xe05050 : 0xc07a6a, a);
      g.beginPath();
      g.moveTo(cx - fx * s * 0.5 + sx * s * 0.8, cy - fy * s * 0.5 + sy * s * 0.8);
      g.lineTo(cx + fx * s * 0.5, cy + fy * s * 0.5);
      g.lineTo(cx - fx * s * 0.5 - sx * s * 0.8, cy - fy * s * 0.5 - sy * s * 0.8);
      g.strokePath();
    });
  },

  // Its shape, faint, beyond your light: when it's in sight (not through
  // walls) and close, you can just make it out in the dark.
  updateShadows() {
    if (!this.shadowImgs) this.shadowImgs = new Map();
    const p = this.player;
    const c = this.cameras.main;
    this.listeners.forEach((l) => {
      if (!l.sprite) return;   // scripted stand-ins have no body
      let img = this.shadowImgs.get(l);
      if (!img) {
        img = this.add.image(0, 0, 'listener').setOrigin(0.5, 0.85).setTintFill(0x8a8a8a).setAlpha(0);
        this.world.add(img);
        img.setDepth(504);
        this.shadowImgs.set(l, img);
      }
      const dist = Math.hypot(l.x - p.x, l.y - p.y);
      const show = l.active && !this.blackout && dist < 140 && dist > 30
        && this.map.hasLineOfSight(p.x, p.y, l.x, l.y);
      const target = show ? 0.1 + 0.25 * (1 - dist / 140) : 0;
      img.setAlpha(img.alpha + (target - img.alpha) * 0.15);
      img.setVisible(img.alpha > 0.01);
      img.setPosition(c.scrollX + Math.round(l.x - this.cam.x), c.scrollY + Math.round(l.y - this.cam.y));
    });
    // Gone (a scripted walker that left): no shadow either.
    this.shadowImgs.forEach((img, l) => { if (!this.listeners.includes(l)) img.setVisible(false); });
  },

  // How big the light is (1 = full). The battery shrinks it.
  lightScale() {
    if (!this.battery) return 1;
    return 0.45 + 0.55 * Math.min(1, this.battery.level * 1.6);
  },

  drawMechanics() {
    const c = this.cameras.main;
    const args = [this.cam.x, this.cam.y, c.scrollX, c.scrollY];
    this.listeners.forEach((l) => l.draw(...args));
    this.followers.forEach((f) => {
      f.draw(...args);
      if (this.hiddenIn) f.sprite.setVisible(false);
    });
  },

  // ---------- taps ----------

  // Returns true if the tap was used (throwing a stone, knocking).
  tapMechanics(wx, wy) {
    const p = this.player;
    if (this.canKnock) {
      const d = Math.hypot(wx - p.x, wy - p.y);
      if (d < 44 && this.map.isSolidAt(wx, wy)) {
        Sound.play('tapWall');
        this.makeNoise(wx, wy, 150);
        this.knockRipple(wx, wy);
        if (this.onKnock) this.onKnock(wx, wy);
        return true;
      }
    }
    return false;
  },

  // Throw a stone toward (wx, wy). Only on a deliberate press-and-hold.
  throwAt(wx, wy) {
    const p = this.player;
    if (this.stones > 0) {
      const ang = Math.atan2(wy - p.y, wx - p.x);
      const dist = Math.min(110, Math.hypot(wx - p.x, wy - p.y));
      const end = this.map.castRay(p.x, p.y, ang, dist);
      // Land just short of any wall.
      const lx = end.x - Math.cos(ang) * 4;
      const ly = end.y - Math.sin(ang) * 4;
      this.stones--;
      this.refreshInventory('stones', this.stones ? `${this.stoneLabel} ×${this.stones}` : null, this.stones > 0);
      const stone = this.add.image(p.x, p.y, 'pebble').setDepth(DEPTH_FIG);
      this.world.add(stone);
      this.tweens.add({
        targets: stone,
        x: lx,
        y: ly,
        duration: 380,
        ease: 'Sine.easeOut',
        onComplete: () => {
          Sound.play('clatter');
          this.makeNoise(lx, ly, 170);
          this.knockRipple(lx, ly);
          this.wait(1500, () => stone.destroy());
        },
      });
      return true;
    }
    return false;
  },

  // A little expanding ring where a sound was made.
  // Drawn above the dark, so you see where a throw lands.
  knockRipple(x, y) {
    const g = this.add.graphics();
    this.world.add(g);
    g.setDepth(505);
    const o = { r: 2, a: 1 };
    this.tweens.add({
      targets: o,
      r: 22,
      a: 0,
      duration: 900,
      onUpdate: () => {
        g.clear();
        const c = this.cameras.main;
        const sx = c.scrollX + Math.round(x - this.cam.x), sy = c.scrollY + Math.round(y - this.cam.y);
        g.lineStyle(1, 0xe0e0e0, o.a);
        g.strokeCircle(sx, sy, o.r);
        g.strokeCircle(sx, sy, o.r * 0.5);
      },
      onComplete: () => g.destroy(),
    });
  },

  // ---------- noise meter ----------

  buildNoiseMeter() {
    const d = getDisplay();
    // Top-left of the control panel, clear of the text box above it.
    const x = d.safe.left + 20;
    const y = d.designH * 0.75 + 16;
    this.noiseMeter = this.add.graphics();
    this.noiseMeter.setPosition(x, y);
    this.noiseLabel = makeText(this, x + 34, y + 5, '', 14, { color: '#8a8a8a' }).setOrigin(0, 0.5);
    this.uiLayer.add([this.noiseMeter, this.noiseLabel]);
    this.shownNoise = -1;
  },

  drawNoiseMeter() {
    const lvl = this.noiseLevel >= RADIUS.run ? 3 : this.noiseLevel >= RADIUS.walk ? 2 : this.noiseLevel > 0 ? 1 : 0;
    if (lvl === this.shownNoise) return;
    this.shownNoise = lvl;
    const g = this.noiseMeter;
    g.clear();
    for (let i = 0; i < 3; i++) {
      const on = i < lvl;
      g.fillStyle(on ? (lvl === 3 ? 0xc06060 : 0xcfcfcf) : 0x3a3a3a, 1);
      g.fillRect(i * 9, 8 - (i + 1) * 3, 6, (i + 1) * 3 + 2);
    }
    this.noiseLabel.setText(['silent', 'quiet', 'heard nearby', 'LOUD'][lvl]);
    this.noiseLabel.setColor(lvl === 3 ? '#c06060' : '#8a8a8a');
  },
};
