import { LevelScene, DEPTH } from '../LevelScene.js?v=20261130113317';
import { LEVEL9_MAP, HEART, ARROWS } from './map.js?v=20261130113317';
import { Sound } from '../../audio/Sound.js?v=20261130113317';
import { TILE } from '../../config.js?v=20261130113317';

// Episode 9: "Inside the Walls"
//
// Back at the Hale house, louder now: the quilts torn down, the cotton
// pulled out. Margaret's map leads behind the nursery wallpaper into the
// narrow passages inside the walls. Here, noise is finally a weapon: tap
// a wall to knock on it, and the Listener goes there instead of to you.
// Follow Margaret's chalk arrows to the heart, where Thomas Hale - still
// seven, forty years on - is waiting. He laughs. The house screams.
export class Level9Scene extends LevelScene {
  constructor() {
    super('Level9');
    this.levelNumber = 9;
    // The warm plaster swallows sound: your steps carry less in here.
    this.noiseScale = 0.75;
    this.floorStyle = 'boards';
  }

  mapRows() {
    return LEVEL9_MAP;
  }

  levelRooms() {
    return [{ name: 'The heart of the walls', x: 13, y: 13, w: 8, h: 8 }];
  }

  px(tx, ty, dx = 0, dy = 0) {
    return { x: (tx + 0.5) * TILE + dx, y: (ty + 0.5) * TILE + dy };
  }

  prop(tx, ty, dx, dy, sprite, opts = {}) {
    return this.addProp({ ...this.px(tx, ty, dx, dy), sprite: sprite && `prop-${sprite}`, ...opts });
  }

  buildLevel() {
    this.eli = this.addFollower();
    this.enableKnock();
    this.placeProps();
    this.listener = this.addListener(16, 10, [
      [16, 10], [6, 4], [28, 7], [28, 22], [9, 25], [22, 28], [5, 16], [25, 13],
    ], { wanderSpeed: 19, huntSpeed: 38 });   // 80% of your speed: you can always get away

    if (this.devMode) {
      this.setObjective('Dev mode: roam freely.');
      return;
    }
    this.placeScares();
    this.lock(true);
    this.listener.active = false;
    this.chapterCard(9, 'Inside the Walls', () => {
      this.say([
        'The Hale house is loud now. Every quilt has been torn down, every cotton plug pulled out. It wants to hear.',
        'Behind the nursery wallpaper there\'s a hole, just big enough to crawl through. Margaret\'s map leads in.',
        'Inside the walls the passages are so narrow you have to turn sideways. The plaster is warm. It moves, slowly. In. Out.',
        'Before you go further, you want to know: is anything in here with you?',
      ], () => {
        // A safe first knock, before it's hunting.
        this.setObjective('Knock on the wall beside you. (Tap the wall.)');
        this.lock(false);
        this.wait(30000, () => this.startHunt());
      });
    });
  }

  startHunt() {
    if (this.flags.hunting) return;
    this.flags.hunting = true;
    this.setObjective('Follow Margaret\'s chalk arrows to the heart of the walls.', HEART);
    this.listener.active = true;
  }

  placeProps() {
    ARROWS.forEach(([tx, ty], i) => this.prop(tx, ty, 0, 0, 'arrow', {
      name: 'Chalk arrow',
      checkpoint: true,
      text: i === 0
        ? 'A chalk arrow on the floorboards, pointing on. Beside it, a tiny M.'
        : ['A chalk arrow. Under it, Margaret has written: ' + [
          'KEEP GOING.', 'NEARLY.', 'DON\'T ANSWER HIM.', 'HE IS STILL LITTLE.', 'HE DOESN\'T KNOW.', 'BE KIND TO HIM.',
        ][(i - 1) % 6]],
    }));

    // Thomas's things, left in the walls over forty years.
    [[9, 7, 'A tin soldier and three marbles, lined up very neatly.'],
      [26, 25, 'A paper crown, soft with age. THOMAS KING OF THE WALLS, in crayon.'],
      [5, 10, 'A pile of birthday cards, unopened. Eight. Nine. Ten... all the way up to forty-seven.'],
      [23, 4, 'A tiny bed made of a shoebox and a sock. It\'s been slept in.']].forEach(([tx, ty, text]) => this.prop(tx, ty, 0, 0, 'toys', { name: 'Thomas\'s things', text }));

    // Cracks looking out into the house.
    [[11, 4, ['Through a crack in the plaster: the dining room. Four places set. Someone is sitting in every chair, perfectly still.']],
      [29, 16, ['Through a crack: the parlor. The music box table is empty. The sheeted armchair is empty too. The sheet is on the floor.']],
      [7, 22, ['Through a crack: the nursery. The rocking horse is rocking. Hard.']],
      [24, 19, ['Through a crack: the foyer. The front door is wide open. Beyond it, the whole town is standing on the lawn, facing the house.']]]
      .forEach(([tx, ty, text]) => this.prop(tx, ty, 0, 0, 'crack', { name: 'Crack in the plaster', text }));

    // Thomas, at the heart.
    const t = this.px(16, 16, 8, 0);
    this.thomas = this.add.image(t.x, t.y, 'thomas').setDepth(DEPTH.figures);
    this.world.add(this.thomas);
    this.addProp({ ...t, name: 'A little boy', range: 30, onInspect: () => this.finale() });
  }

  placeScares() {
    // Walking past a chalk arrow saves your place too.
    ARROWS.forEach(([tx, ty]) => this.addTrigger(tx - 1, ty - 1, 3, 3, () => {
      if (this.listener.state !== 'hunt'
        || Math.hypot(this.listener.x - this.player.x, this.listener.y - this.player.y) > 110) this.setCheckpoint();
    }));
    // The walls breathe.
    this.time.addEvent({
      delay: 20000,
      loop: true,
      callback: () => {
        if (this.flags.finale) return;
        Sound.play('breath', { volume: 0.35 });
        this.flicker(0.35, 1);
      },
    });
    // Something knocks back, from the wrong side.
    this.onKnock = () => {
      if (this.flags.knockedBack) return;
      this.flags.knockedBack = true;
      this.wait(1600, () => {
        Sound.play('knock', { volume: 0.7 });
        Sound.play('knock', { volume: 0.7, delay: 0.4 });
        this.say([
          'Two knocks answer yours. From inside the wall you\'re standing in.',
          'Then footsteps, somewhere ahead in the dark, turning toward where you knocked. It goes to the sound.',
          '(Knocking draws it to that wall. Knock, then slip away from the sound.)',
        ], () => this.startHunt());
      });
    };
    // Near the heart: humming.
    this.addTrigger(13, 10, 8, 3, () => {
      Sound.play('whisper', { volume: 0.6, length: 2 });
      if (!this.textBox.busy) this.say('From somewhere close, a child humming. Thomas\'s song. Off-key. Patient.');
    });
    this.onUpdate = () => {
      if (this.flags.sawListener || !this.listener.active) return;
      if (Math.hypot(this.listener.x - this.player.x, this.listener.y - this.player.y) < 60
        && this.map.hasLineOfSight(this.player.x, this.player.y, this.listener.x, this.listener.y)) {
        this.flags.sawListener = true;
        Sound.play('breath', { volume: 0.9 });
        this.say('In here it has to fold itself almost in half. It doesn\'t mind. This is its home.');
      }
    };
  }

  finale() {
    if (this.flags.finale) return;
    this.flags.finale = true;
    this.lock(true);
    this.listeners.forEach((l) => (l.active = false));
    this.say([
      'The heart of the walls is a little room made of plaster and forty years of dust.',
      'In the middle of it sits a small boy, cross-legged, seven years old. His pajamas are from 1985. His feet are bare.',
      'Thomas Hale looks up at you. Then at Eli. Then at the music box in your hands.',
      'He holds out his hands for it. You give it to him.',
      'He turns the key, just one click. One note.',
      'And Thomas laughs.',
    ], () => {
      Sound.play('heartbeat', { volume: 0.7 });
      this.wait(900, () => {
        this.say([
          'It\'s the first real laugh anyone has made in this house in forty years.',
          'Every wall in the house screams back.',
        ], () => {
          Sound.play('scream');
          Sound.play('scream', { delay: 0.3 });
          Sound.play('slam', { delay: 0.2 });
          this.heavyScare();
          this.shake(1500, 0.022);
          this.blackout = true;
          this.dimmer.setAlpha(1);
          this.wait(1800, () => this.stingEnd());
        });
      });
    });
  }
}
