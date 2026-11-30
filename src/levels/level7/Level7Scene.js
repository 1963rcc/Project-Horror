import { LevelScene, DEPTH } from '../LevelScene.js?v=20261130113123';
import { LEVEL7_MAP } from './map.js?v=20261130113123';
import { Sound } from '../../audio/Sound.js?v=20261130113123';
import { TILE } from '../../config.js?v=20261130113123';

// Episode 7: "The Church"
//
// The bell tower is the loudest thing in town, and the Listener has
// muffled it. Margaret's notes say a sound loud enough can drive it
// back. The church changes around you: the doors you came in by become
// wall, gaps in the pillars move, the tower stairs swap sides. A silent
// congregation sits in the pews. Get the knife from the sacristy, climb
// the tower, cut the bell free and ring it. Every stolen voice in town
// snaps back at once... then all of them are gone again. Including yours.
export class Level7Scene extends LevelScene {
  constructor() {
    super('Level7');
    this.levelNumber = 7;
    this.floorStyle = 'stone';
  }

  mapRows() {
    return LEVEL7_MAP;
  }

  levelRooms() {
    return [
      { name: 'Narthex', x: 12, y: 32, w: 9, h: 5 },
      { name: 'Nave', x: 11, y: 12, w: 12, h: 20 },
      { name: 'Altar', x: 11, y: 8, w: 12, h: 4 },
      { name: 'North aisle', x: 7, y: 12, w: 3, h: 20 },
      { name: 'South aisle', x: 24, y: 12, w: 3, h: 20 },
      { name: 'Lady chapel', x: 2, y: 22, w: 4, h: 7 },
      { name: 'Sacristy', x: 28, y: 14, w: 5, h: 6 },
      { name: 'Tower stairs', x: 12, y: 4, w: 10, h: 4 },
      { name: 'Belfry', x: 9, y: 1, w: 14, h: 3 },
    ];
  }

  px(tx, ty, dx = 0, dy = 0) {
    return { x: (tx + 0.5) * TILE + dx, y: (ty + 0.5) * TILE + dy };
  }

  prop(tx, ty, dx, dy, sprite, opts = {}) {
    return this.addProp({ ...this.px(tx, ty, dx, dy), sprite: sprite && `prop-${sprite}`, ...opts });
  }

  buildLevel() {
    this.eli = this.addFollower();
    this.placeProps();
    this.listener = this.addListener(16, 20, [
      [16, 20], [8, 16], [25, 25], [16, 10], [8, 29], [25, 14], [16, 29], [3, 25],
    ], { wanderSpeed: 18, huntSpeed: 40 });
    // The congregation: silent, in the pews.
    [[13, 17], [19, 20], [14, 23], [20, 26], [12, 29]].forEach(([x, y]) => this.addSleeper(x, y));

    if (this.devMode) {
      this.setObjective('Dev mode: roam freely.');
      return;
    }
    this.placeShifts();
    this.lock(true);
    this.listener.active = false;
    this.chapterCard(7, 'The Church', () => {
      this.say([
        'On the back of Margaret\'s note, a line you hadn\'t noticed before: A SOUND LOUD ENOUGH WILL DRIVE IT BACK. THE BELL.',
        'The pencil is darker. The letters lean the wrong way. It doesn\'t quite look like Margaret\'s writing. You go anyway.',
        'St. Agnes\'s. The bell tower is the loudest thing in town. It hasn\'t rung in a week.',
        'Inside, the pews are full. Nobody turns around when the door shuts behind you.',
      ], () => {
        this.setObjective('Climb the bell tower and ring the bell.', { tx: 12, ty: 7 });
        this.listener.active = true;
        this.lock(false);
      });
    });
  }

  placeProps() {
    // Pews down both sides of the nave.
    for (let y = 14; y <= 29; y += 3) {
      this.prop(13, y, 4, 0, 'pew', { solid: [24, 4] });
      this.prop(20, y, -4, 0, 'pew', { solid: [24, 4] });
    }
    this.prop(16, 8, 8, 2, 'altar', {
      name: 'Altar',
      solid: [18, 6],
      text: ['The altar cloth is embroidered with one word, over and over: HUSH.', 'The candles on it are lit. All of them. Nobody has been up here in days.'],
    });
    this.prop(12, 33, 4, 0, 'candles', { name: 'Votive candles', text: 'Rows of candles, each one with a name on a slip of paper. The newest one has yours.' });
    this.prop(26, 12, 0, 0, 'confessional', { name: 'Confessional (hide)', hideSpot: true, solid: [14, 6], hideText: 'You slip into the confessional and pull the curtain. On the other side of the grille, someone is breathing. (Tap anywhere, or push the stick, to come out.)' });
    this.prop(8, 30, 0, 0, 'confessional', { name: 'Confessional (hide)', hideSpot: true, solid: [14, 6], hideText: 'You slip into the confessional. It smells of old wax. (Tap anywhere, or push the stick, to come out.)' });

    // Lady chapel.
    this.prop(3, 22, 4, 2, 'candles', {
      name: 'Chapel candles',
      text: ['A small chapel. On the wall, a plaque: IN MEMORY OF THOMAS HALE, AGED 7.', 'Someone has scratched underneath: HE IS NOT GONE. HE IS LISTENING.'],
    });

    // Sacristy: the knife.
    this.prop(30, 14, 0, 2, 'smallTable', {
      name: 'Vestment table',
      solid: [14, 5],
      onInspect: () => {
        if (this.flags.gotKnife) {
          this.say('Folded vestments. Every one has the mouth of its embroidered saint stitched shut.');
          return;
        }
        this.flags.gotKnife = true;
        this.giveItem('knife', 'knife');
        this.setCheckpoint();
        this.say('A heavy knife for trimming candle wicks. Sharp enough.', () => {
          this.setObjective('Cut the bell free and ring it.', { tx: 15, ty: 2 });
          this.shiftC();
        });
      },
    });
    this.prop(31, 18, 0, 0, 'bookshelf', { name: 'Parish records', solid: [18, 8], text: 'Baptisms, weddings, funerals. The last funeral listed is Thomas Hale, 1985. In the margin: "No body. Coffin buried empty at the mother\'s insistence."' });

    // Belfry.
    this.bell = this.prop(15, 1, 0, 6, 'bellWrapped', { name: 'The bell', onInspect: () => this.useBell() });
  }

  useBell() {
    if (!this.hasItem('knife')) {
      this.say(['The great bell is wrapped in blankets, bound with rope, knotted tight. Muffled.', 'You\'d need something sharp.']);
      this.setObjective('Find something to cut the ropes.', { tx: 30, ty: 15 });
      return;
    }
    if (this.flags.finale) return;
    this.flags.finale = true;
    this.lock(true);
    this.listeners.forEach((l) => (l.active = false));
    this.takeItem('knife');
    this.say(['You saw through the ropes. The blankets slump to the floor.', 'You take the bell rope in both hands and pull with everything you have.'], () => {
      this.bell.img.setTexture('prop-bell');
      // BONG.
      [0, 1.6, 3.2].forEach((t, i) => {
        Sound.play('slam', { delay: t });
        Sound.play('knock', { delay: t, volume: 1.4 });
      });
      this.makeNoise(this.bell.x, this.bell.y, 99999);
      this.shake(3500, 0.02);
      this.heavyScare();
      this.wait(1600, () => this.heavyScare());
      this.wait(3600, () => {
        this.say([
          { text: 'The whole town wakes up screaming.', sounds: [['scream', 0, 1], ['scream', 0.25, 0.8], ['scream', 0.6, 0.9], ['scream', 1.1, 0.6]] },
          'Every stolen voice comes back at once: hundreds of them, from every house, every street, crying and calling and laughing.',
          'Then, in the space of a breath, silence. Total. Every voice gone again.',
        ], () => {
          this.blackout = true;
          this.dimmer.setAlpha(1);
          this.wait(1400, () => {
            this.say([
              'Then, out of the dark, your mother\'s voice, close and frightened: "Sweetheart? I can\'t see you. Say something. Say his name so I can find you."',
              'Before you can stop yourself, you call out: "Eli?"',
              'It\'s the last word you say. Your mouth keeps moving. Nothing comes out.',
              'Below you in the church, someone says "Eli?" in your voice. You didn\'t lose it. You gave it away.',
            ], () => this.stingEnd());
          });
        });
      });
    });
  }

  // The church rearranges itself.
  placeShifts() {
    // A: reaching the altar seals the way you came in.
    this.addTrigger(11, 8, 12, 4, () => {
      const t = [];
      for (let x = 14; x < 19; x++) t.push([x, 32, '#']);
      t.push([10, 28, '#'], [10, 29, '#']);
      this.setTiles(t, { show: true });
      // The way back is gone, so you can't restart there any more.
      this.setCheckpoint(17 * TILE, 10 * TILE);
      Sound.play('door', {});
      this.flicker(0.7, 2);
      this.say('Behind you, a long creak, and a soft thud. When you look back down the nave, the doors you came in by are gone. Just wall.');
    });
    // B: the sacristy. The pillar gap you came through moves.
    this.addTrigger(28, 14, 5, 6, () => {
      this.setTiles([[23, 14, '#'], [23, 15, '#'], [23, 21, '.'], [23, 22, '.']], { show: true });
      Sound.play('creak', { volume: 0.9, length: 1.3 });
      this.say('Stone grinds on stone, somewhere out in the aisle. The church is moving.');
    });
  }

  // C: once you have the knife, the tower stairs swap sides.
  shiftC() {
    const t = [];
    for (let y = 4; y < 8; y++) t.push([12, y, '#'], [13, y, '#'], [20, y, '.'], [21, y, '.']);
    this.setTiles(t, { show: true });
    this.shake(500, 0.006);
    this.setObjective('Cut the bell free and ring it. (The tower stairs have moved.)', { tx: 20, ty: 7 });
    Sound.play('creak', { volume: 1, length: 1.6 });
    this.flicker(0.8, 2);
  }
}
