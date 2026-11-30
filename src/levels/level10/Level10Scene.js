import { LevelScene, DEPTH } from '../LevelScene.js?v=20261130085257';
import { LEVEL1_MAP } from '../level1/map.js?v=20261130085257';
import { Sound } from '../../audio/Sound.js?v=20261130085257';
import { TILE } from '../../config.js?v=20261130085257';

// Episode 10: "The Song"
//
// Back in the Hale house where it all began. Thomas has the music box,
// but he can't sing the song alone, and you have no voice. The Listener
// has yours. So, for the first time, you make noise on purpose: run,
// knock, throw, and lead it up the long hall to the nursery without
// letting it catch you. There, it sings Thomas's song in your voice, and
// the music box takes it. Thomas fades, smiling. Eli's voice comes back.
// Yours doesn't. Weeks later, a letter arrives in your own handwriting.
const NURSERY = { x: 11 * TILE, y: 1 * TILE, w: 13 * TILE, h: 6 * TILE };

export class Level10Scene extends LevelScene {
  constructor() {
    super('Level10');
    this.levelNumber = 10;
    this.floorStyle = 'boards';
    // It wants your voice: it hears you from much further away here.
    this.noiseScale = 1.6;
    this.caughtText = [
      'It caught you before it reached the nursery.',
      'Make your noise from further away, then run. It\'s slower than you are. Lead it, don\'t meet it.',
    ];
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
      { name: 'Kitchen', x: 24, y: 12, w: 9, h: 7 },
      { name: 'Study', x: 3, y: 11, w: 10, h: 7 },
      { name: 'Bathroom', x: 5, y: 34, w: 5, h: 4 },
      { name: 'Linen closet', x: 20, y: 9, w: 6, h: 2 },
      { name: 'Nursery', x: 11, y: 1, w: 13, h: 6 },
    ];
  }

  px(tx, ty, dx = 0, dy = 0) {
    return { x: (tx + 0.5) * TILE + dx, y: (ty + 0.5) * TILE + dy };
  }

  prop(tx, ty, dx, dy, sprite, opts = {}) {
    return this.addProp({ ...this.px(tx, ty, dx, dy), sprite: sprite && `prop-${sprite}`, ...opts });
  }

  buildLevel() {
    // The nursery is open now; you climb out of the walls into it.
    this.map.openDoor(17, 7);
    this.map.openDoor(18, 7);
    const start = this.px(17, 4);
    this.player.x = start.x;
    this.player.y = start.y;
    this.cam.snapTo(this.player);
    this.setCheckpoint(start.x, start.y);
    this.eli = this.addFollower();
    this.enableKnock();
    this.addStones(3);
    // Carried from the school (Episode 6).
    this.items.add('sheetMusic');
    this.refreshInventory('sheetMusic', 'Thomas\'s song', true);
    this.placeProps();

    // It waits in the foyer, by the door it shut behind you in Episode 1.
    // Chases at about 80% of your running speed: you can always outrun it.
    this.listener = this.addListener(17, 36, [[17, 36], [20, 35], [15, 37]], { wanderSpeed: 16, huntSpeed: 38 });
    // While it's following you, passing these points up the hall saves
    // your place, so a catch doesn't send you all the way back.
    [[16, 24, 4, 2], [16, 14, 4, 2], [16, 8, 4, 2]].forEach(([x, y, w, h]) => {
      this.triggers.push({
        x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE, done: false,
        fn: () => {},
        // re-arms itself: checked every frame below
        lure: true,
      });
    });
    // The Hales, at their dinner table, forever.
    [[25, 26], [31, 26], [25, 29], [31, 29]].forEach(([x, y]) => this.addSleeper(x, y));

    this.onUpdate = () => this.checkLure();

    if (this.devMode) {
      this.setObjective('Dev mode: roam freely.');
      return;
    }
    this.lock(true);
    this.listener.active = false;
    this.chapterCard(10, 'The Song', () => {
      this.say([
        'You crawl out of the wall into the nursery with Thomas\'s hand in yours. He\'s light as paper.',
        'He sits on the floor by the crib and holds the music box in his lap. He looks at you, and taps his own mouth, and shakes his head.',
        'He can laugh now. But he only remembers the first few notes, and you can\'t sing at all. The only voice that can sing it is the one it took from you.',
        'You unfold the sheet music from the school and lay it on the floor in front of him. He traces the notes with one finger, and nods.',
        'Downstairs, in the foyer, it\'s waiting. It wants your voice. So let it come and use it.',
        'For the first time in your life: make noise. Run. Knock on the walls. Throw things. Lead it up here. Just don\'t let it catch you.',
        '(Tap a wall to knock. Press and hold the floor to throw a stone.)',
      ], () => {
        this.setObjective('Lead it to the nursery. Make noise. Don\'t get caught.', { tx: 17, ty: 36 });
        this.listener.active = true;
        this.lock(false);
      });
    });
  }

  placeProps() {
    this.prop(13, 2, 0, 0, 'crib', { name: 'Crib', solid: [16, 9], text: 'The crib is empty. The cotton has been pulled out and piled on the floor like snow.' });
    const t = this.px(15, 3, 0, 4);
    this.thomas = this.add.image(t.x, t.y, 'thomas').setDepth(DEPTH.figures);
    this.world.add(this.thomas);
    this.musicBoxImg = this.add.image(t.x + 9, t.y + 3, 'prop-musicBox').setScale(0.6).setDepth(DEPTH.figures + 1);
    this.world.add(this.musicBoxImg);
    this.addProp({
      ...t, name: 'Thomas', range: 28,
      onInspect: () => this.say(this.flags.lured
        ? 'Thomas is ready.'
        : ['Thomas holds the music box tight. He points down the hall, toward the stairs, toward the foyer.', 'Then he puts his hands over his ears and smiles at you.']),
    });
    this.prop(19, 21, 2, -2, 'clock', { name: 'Grandfather clock', solid: [10, 14], text: 'The pendulum is back. The clock is ticking. Loud. For the first time in forty years, this house is making noise.' });
    this.prop(11, 23, 0, -4, 'portrait', { name: 'Family portrait', text: 'The family portrait. Every face has been scratched out now. All except Thomas\'s.' });
    this.prop(25, 12, 0, -1, 'phone', {
      name: 'Telephone',
      onInspect: () => {
        Sound.play('flicker');
        Sound.play('clatter');
        this.makeNoise(this.player.x, this.player.y, 220);
        this.say('You knock the phone off its hook. It clatters across the floor, loud as a gunshot. Good.');
      },
    });
  }

  // Phase two starts when it follows you into the nursery.
  checkLure() {
    if (this.flags.lured || !this.listener.active) return;
    // Hall checkpoints: only while it's hunting you and not right on you.
    const p = this.player;
    this.triggers.forEach((t) => {
      if (!t.lure) return;
      t.done = true;
      const inside = p.x >= t.x && p.x < t.x + t.w && p.y >= t.y && p.y < t.y + t.h;
      const d = Math.hypot(this.listener.x - p.x, this.listener.y - p.y);
      if (inside && this.listener.state === 'hunt' && d > 70) this.setCheckpoint();
    });
    const l = this.listener;
    if (l.x >= NURSERY.x && l.x < NURSERY.x + NURSERY.w && l.y >= NURSERY.y && l.y < NURSERY.y + NURSERY.h) {
      this.flags.lured = true;
      this.finale();
    }
  }

  finale() {
    this.lock(true);
    this.catching = true; // it doesn't catch you now
    this.listener.active = false;
    this.listener.sprite.setVisible(true);
    this.say([
      'It ducks under the nursery door and straightens up, all the way up, until its head touches the ceiling.',
      'Thomas turns the key on the music box. Click. Click. Click. The little dancer starts to spin.',
      'The tune starts, thin and plinking. Thomas\'s song.',
      'And it opens what it has instead of a mouth, and it sings. In your voice.',
    ], () => {
      Sound.play('musicBox');
      this.time.addEvent({ delay: 400, repeat: 18, callback: () => this.notes() });
      this.wait(4500, () => {
        this.say([
          'Your voice fills the room. Every word of the lullaby, in the voice you gave away, following the notes on the page.',
          'And as it sings, it shrinks. Thinner. Smaller. Pulled toward the music box like smoke toward an open window.',
          'Thomas holds the box up to meet it. The last note. The lid closes. Click.',
        ], () => {
          this.tweens.add({ targets: this.listener.sprite, alpha: 0, scale: 0.2, duration: 1600, ease: 'Cubic.easeIn' });
          Sound.play('slam', { delay: 1.5 });
          this.wait(1800, () => {
            this.shake(400, 0.01);
            this.say([
              'Silence. Not the kind you keep. The kind that\'s just... over.',
              'Thomas looks at you and smiles, and he isn\'t there anymore. The music box sits on the floor where he was.',
              'Beside you, Eli takes a breath. "...Together," he says. His voice. His real voice. He starts to cry.',
              'Far away, across town, a woman with white hair laughs out loud, for the first time in forty years.',
              'You open your mouth to answer Eli.',
              'Nothing comes out.',
            ], () => this.epilogue());
          });
        });
      });
    });
  }

  epilogue() {
    this.blackout = true;
    this.dimmer.setAlpha(1);
    Sound.stopAmbience(2);
    this.wait(1800, () => {
      this.say([
        'Weeks later.',
        'The town is loud again. Car radios. Barking dogs. Your mother singing in the kitchen. Eli won\'t stop talking.',
        'You still can\'t say a word. The doctors say there\'s nothing wrong with you. Mom looks at you properly again; she doesn\'t remember the night she couldn\'t.',
        'This morning, an envelope was pushed under your door.',
        'You know the handwriting. It\'s yours.',
        '"I\'m still in there. Come alone. Keep quiet."',
      ], () => {
        Sound.play('sting');
        this.wait(800, () => this.endLevel());
      });
    });
  }

  notes() {
    const n = this.add.image(this.musicBoxImg.x + (Math.random() * 12 - 6), this.musicBoxImg.y - 6, 'note').setDepth(DEPTH.light + 3);
    this.world.add(n);
    this.tweens.add({ targets: n, y: n.y - 22, alpha: 0, duration: 1600, onComplete: () => n.destroy() });
  }
}
