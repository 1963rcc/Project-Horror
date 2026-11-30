import { LevelScene, DEPTH } from '../LevelScene.js?v=20261130125439';
import { LEVEL1_MAP } from './map.js?v=20261130125439';
import { Sound } from '../../audio/Sound.js?v=20261130125439';
import { TILE } from '../../config.js?v=20261130125439';

// Episode 1: "The Hale House"
//
// Eli went into the abandoned Hale house on a dare last night and never
// came out. You go in after him. The Hales lived by one rule - keep
// quiet - because something in the house hunts by sound, and learned to
// copy the voices it hears.
//
// Puzzle: the nursery is locked. Mrs. Hale's diary says she hid the key
// in Thomas's music box. The music box is missing its winding key, which
// is in the dining-room sideboard. Winding it plays the song (very much
// not quiet), the hidden drawer opens, and the house reacts.
//
// See CREATIVE_NOTES.md for the full list of choices.
export class Level1Scene extends LevelScene {
  constructor() {
    super('Level1');
    this.levelNumber = 1;
  }

  mapRows() {
    return LEVEL1_MAP;
  }

  levelRooms() {
    return [
      { name: 'Foyer', x: 13, y: 33, w: 10, h: 7 },
      { name: 'Main hall', x: 16, y: 8, w: 4, h: 25 },
      { name: 'Parlor', x: 3, y: 23, w: 10, h: 8 },
      { name: 'Dining room', x: 24, y: 23, w: 9, h: 8 },
      { name: 'Kitchen', x: 24, y: 12, w: 9, h: 7, floor: 'tile' },
      { name: 'Study', x: 3, y: 11, w: 10, h: 7 },
      { name: 'Bathroom', x: 5, y: 34, w: 5, h: 4, floor: 'tile' },
      { name: 'Linen closet', x: 20, y: 9, w: 6, h: 2 },
      { name: 'Nursery', x: 11, y: 1, w: 13, h: 6 },
    ];
  }

  // Little notes drift up from the music box until it has been played.
  musicNotes(burst = false) {
    const mb = this.musicBox;
    const n = this.add.image(mb.x + (Math.random() * 10 - 5), mb.y - 8, 'note').setDepth(DEPTH.props + 1).setAlpha(0);
    this.world.add(n);
    this.tweens.add({
      targets: n,
      y: n.y - 16 - Math.random() * 6,
      x: n.x + (Math.random() * 8 - 4),
      alpha: { from: burst ? 1 : 0.85, to: 0 },
      duration: burst ? 1400 : 2200,
      ease: 'Sine.easeOut',
      onComplete: () => n.destroy(),
    });
  }

  buildLevel() {
    this.placeFoyer();
    this.placeHall();
    this.placeParlor();
    this.placeDining();
    this.placeKitchen();
    this.placeStudy();
    this.placeBathroom();
    this.placeCloset();
    this.placeNursery();
    this.time.addEvent({
      delay: 1700,
      loop: true,
      callback: () => !this.flags.musicBoxDone && this.musicNotes(),
    });
    if (this.devMode) {
      // Roam freely: no letter, no intro, no scares, nursery open.
      this.map.openDoor(17, 7);
      this.map.openDoor(18, 7);
      this.nurseryDoor.destroy();
      this.removeProp(this.doorProp);
      this.flags.nurseryOpen = true;
      this.setObjective('Dev mode: roam freely.');
      return;
    }
    this.placeScares();

    // The letter that brought you here. It sets the goal and, read
    // again after the ending, it may not have been written by Eli at all.
    this.letter = {
      lines: [
        'This was pushed under your door this morning. It\'s Eli\'s handwriting.',
        'I\'m inside the Hale house. Don\'t call anyone. Don\'t tell my mom.',
        'Come tonight. Come alone. Use the front door.',
        'I\'m in the nursery, at the end of the long hall. The door is locked. Mrs. Hale\'s diary says where she hid the key.',
        'Whatever you hear in there, don\'t answer it.',
        'And whatever you do, keep quiet.',
        '- Eli',
        'P.S. It\'s been listening to me talk about you. It knows your name now.',
      ],
    };

    // Opening: the letter, then the door shuts behind you.
    this.lock(true);
    this.chapterCard(1, 'The Hale House', () => {
      this.showLetter(() => {
        this.giveItem('letter', 'Eli\'s letter');
        this.setObjective('Find the nursery at the end of the long hall.', { tx: 17, ty: 7 });
        this.lock(true);
        this.say(['The Hale house. Eli went in on a dare.', 'Your dare. His bike is still lying in the weeds by the gate.'], () => {
          Sound.play('door');
          this.wait(1700, () => {
            this.say([
              'Behind you, the front door eases shut. Click.',
              '(Tap things close to you to look at them. Tap the letter to read it again.)',
            ], () => {
              this.lock(false);
              // Teach the noise meter here, where nothing is listening yet.
              this.buildNoiseMeter();
              this.onUpdate = (dt) => {
                this.updateWalker(dt);
                if (this.flags.noiseTaught || this.textBox.busy || this.locked || this.noiseLevel < 58) return;
                this.flags.noiseTaught = true;
                this.say([
                  'Your footsteps boom on the bare boards. In a house this quiet, it feels like shouting.',
                  '(The meter bottom-left shows how loud you are. Push the stick just a little to creep in silence. Further is louder; all the way is LOUD.)',
                ]);
              };
              // An early, small beat so the first minutes aren't empty.
              // If something else is on screen, try again a little later.
              const beat = () => {
                if (this.flags.earlyBeat || this.ending) return;
                if (this.textBox.busy || this.locked) { this.wait(3000, beat); return; }
                this.flags.earlyBeat = true;
                Sound.play('clatter', { volume: 0.5 });
                Sound.play('clatter', { volume: 0.35, delay: 0.5 });
                Sound.play('clatter', { volume: 0.2, delay: 1.1 });
                this.say('Above you, something small rolls slowly across the floorboards. A marble. It stops, right over your head.');
              };
              this.wait(35000, beat);
            });
          });
        });
      });
    });
  }

  // Pixel center of a tile, nudged by (dx, dy) pixels.
  px(tx, ty, dx = 0, dy = 0) {
    return { x: (tx + 0.5) * TILE + dx, y: (ty + 0.5) * TILE + dy };
  }

  prop(tx, ty, dx, dy, sprite, opts = {}) {
    return this.addProp({ ...this.px(tx, ty, dx, dy), sprite: sprite && `prop-${sprite}`, ...opts });
  }

  // ---------------- rooms ----------------

  placeFoyer() {
    // The front door (the gap in the bottom wall).
    const door = this.add.graphics().setDepth(DEPTH.props);
    door.fillStyle(0x6a6a6a, 1);
    door.fillRect(17 * TILE, 40 * TILE, 32, 1);
    door.fillRect(17 * TILE, 40 * TILE + 5, 32, 1);
    door.fillRect(17 * TILE + 15, 40 * TILE + 1, 2, 4);
    this.world.add(door);
    this.addProp({
      x: 18 * TILE, y: 40 * TILE + 2, range: 30, name: 'Front door',
      onInspect: (p) => {
        Sound.play('locked');
        this.say(p.used === 1
          ? ['The handle won\'t turn. You didn\'t lock it.', 'Something on the other side is holding it shut. Or someone.']
          : ['It won\'t open. Not until you find Eli.']);
      },
    });

    this.prop(14, 34, 0, -2, 'coatRack', {
      name: 'Coat rack',
      solid: [10, 10],
      text: ['Four coats on the hooks. One is small enough for a child.', 'All of the pockets are stuffed with cotton wool.'],
    });
    this.prop(21, 33, 0, -3, 'sampler', {
      name: 'Sampler',
      text: [
        'A stitched sampler, framed by the door:',
        'A QUIET HOUSE IS A SAFE HOUSE.',
        'Underneath, in newer, shakier thread: so please. please. keep quiet.',
      ],
    });
  }

  placeHall() {
    this.prop(19, 21, 2, -2, 'clock', {
      name: 'Grandfather clock',
      solid: [10, 14],
      text: [
        'A grandfather clock. Its pendulum has been pulled out and laid at its feet.',
        'Someone wanted the ticking to stop.',
      ],
    });

    // Pencil height marks on the wallpaper (no sprite, just faint lines).
    const marks = this.add.graphics().setDepth(DEPTH.props);
    marks.fillStyle(0x5a5a5a, 1);
    [0, 3, 6].forEach((dy) => marks.fillRect(16 * TILE + 1, 12 * TILE + 4 + dy, 3, 1));
    this.world.add(marks);
    this.addProp({
      ...this.px(16, 12, -4, 0),
      name: 'Pencil marks',
      text: [
        'Pencil lines on the wallpaper, at a child\'s height.',
        'THOMAS, age 5. THOMAS, age 6. THOMAS, age 7.',
        'The marks stop at seven.',
      ],
    });

    // The locked nursery door at the top of the hall.
    this.nurseryDoor = this.add.graphics().setDepth(DEPTH.props);
    const g = this.nurseryDoor;
    g.fillStyle(0x6a6a6a, 1);
    g.fillRect(17 * TILE, 7 * TILE + 2, 32, 1);
    g.fillRect(17 * TILE, 7 * TILE + 13, 32, 1);
    g.fillRect(17 * TILE, 7 * TILE + 2, 1, 12);
    g.fillRect(19 * TILE - 1, 7 * TILE + 2, 1, 12);
    g.fillRect(18 * TILE - 1, 7 * TILE + 6, 2, 3); // keyhole
    this.world.add(g);
    this.doorProp = this.addProp({
      x: 18 * TILE, y: 7 * TILE + 10, range: 30, name: 'Nursery door',
      onInspect: () => this.tryNurseryDoor(),
    });
  }

  placeParlor() {
    this.prop(5, 24, 0, 5, 'smallTable', { solid: [14, 5] });
    this.musicBox = this.prop(5, 24, 0, -5, 'musicBox', { name: 'Music box', onInspect: () => this.useMusicBox() });

    this.prop(8, 23, 0, -3, 'fireplace', {
      name: 'Fireplace',
      solid: [20, 8],
      text: [
        'Cold ashes and half-burnt paper.',
        'One scrap survived the fire: "...it only comes when it hears you..."',
      ],
    });
    this.prop(11, 23, 0, -4, 'portrait', {
      name: 'Family portrait',
      text: [
        'A family portrait. A mother, a father, a girl, and a little boy.',
        'The boy\'s face has been scratched out. Carefully. Nothing else is damaged.',
      ],
    });
    this.prop(6, 29, 0, 0, 'sofa', {
      name: 'Sheeted armchair',
      solid: [16, 9],
      onInspect: (p) => this.say(p.used === 1
        ? ['Dust sheets over the furniture.', 'Under this one, the shape of someone sitting very, very still.']
        : ['You don\'t lift the sheet.']),
    });
  }

  placeDining() {
    this.prop(28, 27, 0, 0, 'table', {
      name: 'Dining table',
      solid: [24, 6],
      text: [
        'The table is set for four.',
        'Every fork and knife is wrapped in a napkin, so nothing can clink.',
      ],
    });
    [[26, 27, -2, 0], [30, 27, 2, 0]].forEach(([tx, ty, dx, dy]) => this.prop(tx, ty, dx, dy, 'chair'));
    this.prop(31, 23, 0, 5, 'sideboard', {
      name: 'Sideboard',
      solid: [18, 7],
      onInspect: () => {
        if (!this.flags.gotWindingKey) {
          this.flags.gotWindingKey = true;
          this.say([
            'The sideboard drawer. Silverware, every piece wrapped in felt.',
            'Underneath it all: a tiny brass winding key. The kind for a toy, or a music box.',
          ], () => {
            this.giveItem('windingKey', 'winding key');
            if (this.flags.readDiary) this.setObjective(this.flags.sawMusicBox ? 'Wind Thomas\'s music box.' : 'Find Thomas\'s music box and wind it.', { tx: 5, ty: 24 });
          });
        } else {
          this.say('Felt and silverware. Nothing else.');
        }
      },
    });
  }

  placeKitchen() {
    this.prop(25, 12, 0, -1, 'phone', {
      name: 'Telephone',
      text: [
        'A telephone on the wall. The cord has been cut.',
        'Beside it, pencilled on the plaster: DON\'T CALL FOR HELP. IT ANSWERS.',
      ],
    });
    this.prop(29, 12, 0, -2, 'sink', {
      name: 'Sink',
      solid: [14, 7],
      text: 'Every cup and plate in the sink is wrapped in a dish towel. Even the spoons.',
    });
    this.prop(32, 13, 2, 0, 'icebox', {
      name: 'Icebox',
      solid: [10, 12],
      text: [
        'A shopping list is pinned to the icebox.',
        '"cotton wool. felt. nails. more cotton wool."',
        'At the bottom, in a child\'s writing: "and pleese can I sing on my birthday"',
      ],
    });
  }

  placeStudy() {
    this.prop(6, 11, 0, 5, 'desk', {
      name: 'Diary',
      solid: [18, 7],
      text: [
        'A diary lies open on the desk. Mrs. Hale\'s handwriting.',
        '"Day 40. Thomas laughed at supper. Only once. That night the knocking started inside the walls."',
        '"Day 46. It copies us now. Last night it called Margaret down to the cellar. In my voice."',
        '"Day 51. I have locked the nursery and hidden the key in Thomas\'s music box. Only his song will open it."',
        'The rest of the pages have been torn out.',
      ],
      onInspect: (p) => {
        this.flags.readDiary = true;
        this.say(p.text, () => {
          this.wait(2500, () => this.startWalker());
          if (!this.hasItem('nurseryKey') && !this.flags.nurseryOpen) {
            this.setObjective(this.hasItem('windingKey') && this.flags.sawMusicBox ? 'Wind Thomas\'s music box.' : this.hasItem('windingKey') ? 'Find Thomas\'s music box and wind it.' : 'Find Thomas\'s music box.', { tx: 5, ty: 24 });
          }
        });
      },
    });
    this.prop(10, 11, 0, 2, 'bookshelf', {
      name: 'Bookshelf',
      solid: [18, 8],
      text: 'Cotton wool is stuffed between the pages of every book. Even the books have been made quiet.',
    });
    this.prop(4, 17, 4, 5, 'window', {
      name: 'Boarded window',
      text: [
        'The window is boarded up from the inside.',
        'Through a gap you can see the gate, and Eli\'s bike lying in the weeds.',
      ],
    });
  }

  placeBathroom() {
    this.prop(7, 34, 0, -2, 'mirror', {
      name: 'Mirror',
      onInspect: (p) => {
        if (p.used === 1) {
          Sound.play('whisper', { volume: 0.6 });
          this.say(['The mirror is fogged, as if someone just breathed on it.', 'From the inside.']);
        } else {
          this.say('Just fog. Just your reflection. Probably.');
        }
      },
    });
    this.prop(6, 37, 4, 3, 'bathtub', {
      name: 'Bathtub',
      solid: [18, 6],
      text: 'The bathtub is full of folded towels. The drain is plugged with cotton.',
    });
  }

  placeCloset() {
    this.prop(25, 10, 2, 2, 'eliPhone', {
      name: 'Eli\'s phone',
      onInspect: (p) => {
        if (p.used === 1) {
          this.say([
            'Eli\'s phone, face down on the floor. The screen is cracked. 1% battery.',
            'An unsent message: "theres someone else in here. it keeps telling me to keep qu"',
          ], () => {
            this.flicker(0.8, 2);
            this.say('The screen goes dark.');
          });
        } else {
          this.say('Eli\'s phone. Dead now.');
        }
      },
    });
  }

  placeNursery() {
    this.prop(13, 2, 0, 0, 'crib', {
      name: 'Crib',
      solid: [16, 9],
      text: [
        'A crib, packed tight with cotton wool.',
        'There\'s a dent in the middle, as if someone was lying in it a moment ago.',
      ],
    });
    this.horse = this.prop(21, 3, 0, 0, 'rockingHorse', {
      name: 'Rocking horse',
      solid: [16, 7],
      text: ['A rocking horse.', 'It\'s still rocking. Just slightly. As if someone just climbed off.'],
    });
    this.addProp({
      ...this.px(17, 1, 0, -6),
      name: 'Quilted walls',
      text: [
        'Quilts are nailed over every wall, layer on layer.',
        'The room swallows the sound of your breathing.',
      ],
    });

    // "Eli", sitting in the corner, facing the wall.
    const pos = this.px(11, 1, 2, 2);
    this.eli = this.add.image(pos.x, pos.y, 'sitting').setDepth(DEPTH.figures);
    this.world.add(this.eli);
    this.addProp({ ...pos, range: 28, name: 'Eli?', onInspect: () => this.finale() });
  }

  // ---------------- puzzle ----------------

  tryNurseryDoor() {
    if (this.flags.nurseryOpen) return;
    if (!this.hasItem('nurseryKey')) {
      Sound.play('locked');
      this.say(this.doorProp.used === 1
        ? [
            'A door at the end of the hall. A child\'s name is painted on it: THOMAS.',
            'It\'s locked. The keyhole is stuffed with cotton, and someone has scratched into the paint:',
            'DON\'T LET HIM OUT.',
          ]
        : ['Locked. THOMAS. DON\'T LET HIM OUT.']);
      if (!this.flags.readDiary) this.setObjective('Find Mrs. Hale\'s diary. It says where the key is.', { tx: 6, ty: 11 });
      return;
    }
    this.flags.nurseryOpen = true;
    this.lock(true);
    Sound.play('unlock');
    this.say('You push the cotton out of the keyhole. The little brass key turns.', () => {
      Sound.play('door', { delay: 0.1 });
      this.takeItem('nurseryKey');
      this.tweens.add({
        targets: this.nurseryDoor,
        alpha: 0,
        duration: 1200,
        onComplete: () => this.nurseryDoor.destroy(),
      });
      this.map.openDoor(17, 7);
      this.map.openDoor(18, 7);
      this.removeProp(this.doorProp);
      this.setObjective('Find Eli.', { tx: 11, ty: 1 });
      this.wait(900, () => this.lock(false));
    });
  }

  useMusicBox() {
    if (this.flags.musicBoxDone) {
      this.say('The little drawer is empty now. The music box is silent.');
      return;
    }
    this.flags.sawMusicBox = true;
    if (!this.hasItem('windingKey')) {
      this.say([
        'A little music box, shaped like a house. THOMAS is painted over the door.',
        'There\'s a hole in the side for a winding key, but the key is missing.',
      ]);
      if (this.flags.readDiary) this.setObjective('Find the music box\'s winding key.', { tx: 31, ty: 23 });
      return;
    }
    // The big scare. The song is the loudest thing anyone has done in
    // this house in years.
    this.flags.musicBoxDone = true;
    this.lock(true);
    this.takeItem('windingKey');
    this.say('You fit the tiny key into the music box and wind it. Click. Click. Click.', () => {
      Sound.play('musicBox');
      const burst = this.time.addEvent({ delay: 350, repeat: 22, callback: () => this.musicNotes(true) });
      this.wait(8600, () => burst.remove());
      this.wait(2600, () => this.flicker(0.4, 1));
      this.wait(5200, () => this.flicker(0.5, 1));
      this.wait(8600, () => {
        Sound.play('unlock', { quiet: true });
        this.say('The song winds down. Something clicks inside the little house, and a tiny drawer slides out.', () => {
          // Three knocks from deep in the walls, getting closer...
          this.wait(700, () => Sound.play('knock', { volume: 0.45 }));
          this.wait(1500, () => Sound.play('knock', { volume: 0.75 }));
          this.wait(2200, () => { Sound.play('knock', { volume: 1.1 }); this.shake(120, 0.004); });
          // ...then a door slams upstairs and the flashlight dies.
          this.wait(3300, () => {
            Sound.play('slam');
            this.shake(450, 0.016);
            this.heavyScare();
            this.lightsOut(1600, () => {
              this.say([
                'Somewhere above you, a door slams. Then silence.',
                'In the drawer: a small brass key, tied to a child\'s hair ribbon. It\'s warm.',
              ], () => {
                this.giveItem('nurseryKey', 'brass key');
                this.setObjective('Open the nursery.', { tx: 17, ty: 7 });
                this.lock(false);
              });
            });
          });
        });
      });
    });
  }

  // ---------------- the walker ----------------
  // After the diary: something walks down the long hall, past the study
  // door. It can't hurt you here. It's a rehearsal for what's coming.
  startWalker() {
    if (this.flags.walker || this.ending) return;
    this.flags.walker = true;
    const img = this.add.image(17.5 * TILE, 8.5 * TILE, 'listener').setOrigin(0.5, 0.85).setDepth(DEPTH.figures);
    this.world.add(img);
    // It walks to where an imaginary listener would: a fake for the threat chevron.
    this.walker = { img, x: img.x, y: img.y, stepT: 0, pause: 0, stoppedOnce: false, l: null };
    this.walker.l = { active: true, state: 'wander', sprite: img, get x() { return img.x; }, get y() { return img.y; },
      touches: () => false, update() {}, draw() {}, hear: () => false, placeFar() {} };
    this.listeners.push(this.walker.l);
    Sound.play('distantStep', { volume: 0.5 });
    this.say([
      'Footsteps. In the hall. Slow, and heavy, and coming this way.',
      'Something is walking down the long hall from the nursery end. Stay still. Stay quiet. Let it pass.',
    ]);
  }

  updateWalker(dt) {
    const w = this.walker;
    if (!w || w.done) return;
    const p = this.player;
    const dist = Math.hypot(w.img.x - p.x, w.img.y - p.y);
    // Noise near it: it stops and listens, once. Then it moves on.
    if (!w.stoppedOnce && this.noiseLevel >= 40 && dist < 110) {
      w.stoppedOnce = true;
      w.pause = 2.5;
      w.l.state = 'hunt';
      Sound.play('breath', { volume: 0.7 });
      this.flicker(0.5, 1);
      if (!this.textBox.busy) this.say('It stops. Its head turns, slowly, toward the sound you made. It listens for a long, long moment.');
    }
    if (w.pause > 0) {
      w.pause -= dt;
      if (w.pause <= 0) w.l.state = 'wander';
      return;
    }
    // Brushes past if you stand in its way.
    if (dist < 10 && !w.brushed) {
      w.brushed = true;
      this.flicker(0.6, 1);
      if (!this.textBox.busy) this.say('Something cold brushes your arm. It walks straight past you, as if you weren\'t there.');
    }
    w.img.y += 14 * dt;
    w.stepT -= dt;
    if (w.stepT <= 0) {
      w.stepT = 0.8;
      if (dist < 130) {
        Sound.play('distantStep', { volume: Math.max(0.2, 1.1 - dist / 130) });
        this.footRipple(w.img.x, w.img.y, Math.max(0.2, 1 - dist / 130));
      }
    }
    // Down to the foyer, and gone.
    if (w.img.y > 31 * TILE) {
      w.done = true;
      this.listeners = this.listeners.filter((l) => l !== w.l);
      this.tweens.add({ targets: w.img, alpha: 0, duration: 900, onComplete: () => w.img.destroy() });
      this.wait(1200, () => {
        if (!this.textBox.busy) this.say('The footsteps reach the foyer and stop. When you look, there\'s nothing there. Just the front door, shut tight.');
      });
    }
  }

  // ---------------- scares ----------------

  placeScares() {
    // 1. Subtle: a figure at the edge of the light, far up the hall.
    this.addTrigger(16, 22, 4, 2, () => {
      const fig = this.add.image(18 * TILE, this.player.y - 72, 'figure').setDepth(DEPTH.figures);
      this.world.add(fig);
      Sound.play('whisper', { volume: 0.35, length: 1.1 });
      // It's gone before you can ever reach it: after a moment, or at
      // once if you get within a few steps, whichever comes first.
      let gone = false;
      const vanish = () => {
        if (gone) return;
        gone = true;
        this.flicker(0.9, 1);
        this.wait(60, () => fig.destroy());
      };
      const check = this.time.addEvent({
        delay: 16, loop: true,
        callback: () => {
          if (gone) { check.remove(); return; }
          if (Math.hypot(fig.x - this.player.x, fig.y - this.player.y) < 48) vanish();
        },
      });
      this.wait(650, vanish);
    });

    // 2. Subtle: footsteps upstairs that stop when you notice them.
    this.addTrigger(24, 23, 9, 8, () => {
      this.wait(1400, () => {
        for (let i = 0; i < 6; i++) {
          Sound.play('distantStep', { delay: i * 0.55, volume: 0.9 - i * 0.08 });
        }
        this.wait(3600, () => {
          if (!this.textBox.busy) this.say('Footsteps, somewhere above you. Slow. Then nothing.');
        });
      });
    });

    // 3. Kitchen: a cupboard creaks open on its own as you walk in.
    this.addTrigger(24, 12, 9, 7, () => Sound.play('creak', { volume: 0.9, length: 1.5 }));

    // 4. Nursery: the rocking horse starts rocking as you enter.
    this.addTrigger(11, 1, 13, 6, () => {
      this.tweens.add({
        targets: this.horse.img,
        angle: { from: -6, to: 6 },
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      Sound.play('creak', { volume: 0.4, length: 0.9 });
      this.wait(1000, () => Sound.play('creak', { volume: 0.3, length: 0.9 }));
    });
  }

  // The cliffhanger.
  finale() {
    if (this.flags.finale) return;
    this.flags.finale = true;
    this.lock(true);
    this.say([
      'Eli is sitting on the floor in the corner, facing the wall.',
      '"Eli? Eli, it\'s me. Come on. We\'re getting out of here."',
      'He doesn\'t turn around. Slowly, he lifts one finger to his lips.',
    ], () => {
      Sound.play('whisper', { volume: 0.9, length: 1.8 });
      this.flicker(0.6, 1);
      this.wait(2200, () => {
        for (let i = 0; i < 4; i++) Sound.play('distantStep', { delay: i * 0.4, volume: 0.8 });
        this.say([
          'Then, from the hallway behind you, someone calls out.',
          '"Hey! Is somebody in there? It\'s me, it\'s Eli! I found a way out!"',
        ], () => {
          this.eli.setTexture('sitting-turned');
          Sound.play('heartbeat', { volume: 0.8 });
          Sound.play('heartbeat', { volume: 1, delay: 0.9 });
          this.wait(1700, () => {
            Sound.play('sting');
            this.heavyScare();
            this.shake(500, 0.01);
            this.dimmer.setAlpha(1);
            this.blackout = true;
            this.wait(1200, () => this.endLevel());
          });
        });
      });
    });
  }
}
