import { LevelScene, DEPTH } from '../LevelScene.js?v=20261130113220';
import { LEVEL6_MAP } from './map.js?v=20261130113220';
import { Sound } from '../../audio/Sound.js?v=20261130113220';
import { TILE } from '../../config.js?v=20261130113220';

// Episode 6: "The School"
//
// Margaret is gone; she left a note. Thomas's lullaby is the only thing
// that ever calmed the Listener, and she hid the sheet music in the
// school's music room decades ago. Your own school, at night, full of
// sleepwalkers: everyone whose voice it took, standing perfectly still.
// Rush past one and it screams. Throw chalk to draw the Listener away.
// The music room key is in the principal's office, where the principal
// is still standing over the desk. The sheet music hides a child's
// drawing: Thomas, Margaret, and a third child with no face.
export class Level6Scene extends LevelScene {
  constructor() {
    super('Level6');
    this.levelNumber = 6;
    this.floorStyle = 'boards';
  }

  mapRows() {
    return LEVEL6_MAP;
  }

  levelRooms() {
    return [
      { name: 'Entrance hall', x: 17, y: 24, w: 6, h: 5 },
      { name: 'Main corridor', x: 3, y: 18, w: 34, h: 3 },
      { name: 'Stairwell corridor', x: 18, y: 6, w: 3, h: 12 },
      { name: 'North corridor', x: 3, y: 4, w: 34, h: 2 },
      { name: 'Classroom 4B', x: 3, y: 7, w: 8, h: 9 },
      { name: 'Classroom 4C', x: 28, y: 7, w: 9, h: 9 },
      { name: 'Principal\'s office', x: 23, y: 8, w: 4, h: 5 },
      { name: 'Library', x: 12, y: 8, w: 5, h: 6 },
      { name: 'Gym', x: 3, y: 22, w: 12, h: 7 },
      { name: 'Music room', x: 25, y: 22, w: 12, h: 7 },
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
    // Sleepwalkers: the town's stolen voices, standing still.
    [[10, 19], [25, 19], [33, 19], [19, 14], [8, 4], [29, 4], [6, 10], [32, 11], [24, 10], [9, 25]].forEach(([x, y]) => this.addSleeper(x, y));
    this.listener = this.addListener(19, 9, [
      [19, 9], [6, 19], [33, 19], [19, 4], [5, 4], [34, 4], [8, 25], [19, 26],
    ], { wanderSpeed: 18, huntSpeed: 40 });

    this.letter = {
      lines: [
        'Folded under Margaret\'s radio, in pencil:',
        'If you\'re reading this, it has my voice too. Don\'t look for me.',
        'The only thing that ever made it go quiet was Thomas\'s lullaby. Mother hummed it to him. It hummed it back.',
        'I hid the sheet music when I was a girl, in the music room at the school. Inside the piano bench. I thought if no one could play it, it would forget.',
        'It never forgets anything.',
        'Get the music. Then go back to the house. The music box is the key.',
        '- M.',
      ],
    };

    if (this.devMode) {
      this.openMusicRoom(true);
      this.setObjective('Dev mode: roam freely.');
      return;
    }
    this.placeScares();
    this.lock(true);
    this.listener.active = false;
    this.chapterCard(6, 'The School', () => {
      this.showLetter(() => {
        this.giveItem('letter', 'Margaret\'s note');
        this.say([
          'Your school. You\'ve walked these corridors a thousand times. Never like this.',
          'The halls are full of people. Teachers. Neighbors. Standing completely still, facing nowhere, mouths slightly open.',
          'Eli writes on your palm: D-O-N-T. T-O-U-C-H. T-H-E-M.',
        ], () => {
          this.setObjective('Find the sheet music in the music room.', { tx: 30, ty: 21 });
          this.listener.active = true;
          this.lock(false);
        });
      });
    });
  }

  placeProps() {
    // Entrance hall.
    this.prop(18, 24, 0, -2, 'trophyCase', { name: 'Trophy case', solid: [14, 5], text: 'Trophies, and a photo of the 1985 school choir. One boy in the front row has his hand over his mouth.' });
    this.prop(21, 24, 2, -2, 'lockers', { name: 'Lockers', solid: [16, 6], text: 'Someone has written on every locker door, in marker: SHHH.' });

    // Main corridor.
    this.prop(13, 18, 0, -3, 'lockers', { name: 'Lockers', solid: [16, 5], text: 'A locker hangs open. Inside, a phone, buzzing face-down. You leave it.' });
    this.prop(27, 18, 0, -3, 'lockers', { name: 'Lockers (hide)', hideSpot: true, solid: [16, 5], hideText: 'You squeeze into a locker and pull the door almost shut. (Tap anywhere, or push the stick, to come out.)' });
    this.prop(5, 18, 0, -3, 'lockers', { name: 'Lockers (hide)', hideSpot: true, solid: [16, 5], hideText: 'You squeeze into a locker. Through the slats: darkness. (Tap anywhere, or push the stick, to come out.)' });

    // Classroom 4B: chalk.
    this.prop(6, 7, 0, -2, 'chalkboard', {
      name: 'Chalkboard',
      solid: [18, 5],
      onInspect: (p) => {
        // Refills when you've run out: you'll need it.
        if (this.stones === 0) {
          this.addStones(4, 'chalk');
          this.say([
            'Written on the board, a hundred times, in a child\'s writing: I WILL BE QUIET. I WILL BE QUIET.',
            'You take four sticks of chalk from the tray. (Press and hold the floor away from you to throw one. The clatter draws it there.)',
          ]);
        } else {
          this.say('I WILL BE QUIET. I WILL BE QUIET. I WILL BE QUIET.');
        }
      },
    });
    [[4, 11], [7, 11], [4, 14], [7, 14]].forEach(([x, y]) => this.prop(x, y, 0, 0, 'schoolDesk', { solid: [8, 4] }));

    // Classroom 4C.
    this.prop(32, 7, 0, -2, 'chalkboard', { name: 'Chalkboard', solid: [18, 5], text: ['Today\'s date, and under it: "SPELLING TEST: QUIET. SILENT. HUSH. LISTEN."', 'Every word has been crossed out except the last.'] });
    [[30, 11], [34, 11], [30, 14], [34, 14]].forEach(([x, y]) => this.prop(x, y, 0, 0, 'schoolDesk', { solid: [8, 4] }));
    this.prop(35, 15, 0, 0, 'crate', { name: 'Supply cupboard (hide)', hideSpot: true, solid: [12, 6], hideText: 'You fold yourself into the supply cupboard. It smells of glue. (Tap anywhere, or push the stick, to come out.)' });

    // Library.
    this.prop(14, 8, 0, -2, 'bookshelf', { name: 'Bookshelf', solid: [18, 6], text: 'Every book about the Hale house has been checked out. All by the same borrower: M. HALE.' });

    // Principal's office: the music room key.
    this.prop(25, 8, 0, 2, 'desk', {
      name: 'Principal\'s desk',
      solid: [18, 6],
      onInspect: () => {
        if (this.flags.gotKey) {
          this.say('Paperwork. An attendance sheet with every name ticked ABSENT, in red, tonight\'s date.');
          return;
        }
        this.flags.gotKey = true;
        this.giveItem('musicKey', 'music room key');
        this.setCheckpoint();
        this.say([
          'The principal is standing behind the desk, perfectly still, staring at the wall.',
          'You ease the drawer open past her hip, a millimetre at a time. A key on a wooden tag: MUSIC.',
        ], () => {
          this.setObjective('Unlock the music room.', { tx: 30, ty: 21 });
          this.guardMusicRoom();
        });
      },
    });

    // Gym.
    this.prop(6, 28, 0, 0, 'crate', { name: 'Gym mats (hide)', hideSpot: true, solid: [12, 6], hideText: 'You slide under the stacked gym mats. (Tap anywhere, or push the stick, to come out.)' });
    this.addProp({
      ...this.px(12, 22, 0, -4), name: 'Scoreboard',
      text: 'The old scoreboard flickers. HOME 0. GUESTS 0. TIME: 00:00. It ticks anyway.',
    });

    // Music room (locked).
    this.doorGfx = this.add.graphics().setDepth(DEPTH.props);
    this.doorGfx.fillStyle(0x7d7d7d, 1);
    this.doorGfx.fillRect(30 * TILE, 21 * TILE + 2, 32, 1);
    this.doorGfx.fillRect(30 * TILE, 21 * TILE + 13, 32, 1);
    this.doorGfx.fillRect(31 * TILE - 1, 21 * TILE + 6, 2, 4);
    this.world.add(this.doorGfx);
    this.doorProp = this.addProp({ x: 31 * TILE, y: 21 * TILE + 4, range: 30, name: 'Music room door', onInspect: () => this.tryMusicRoom() });
    this.prop(30, 22, 0, 2, 'piano', { name: 'Piano', solid: [18, 6], onInspect: () => this.usePiano() });
    [[27, 26], [33, 26]].forEach(([x, y]) => this.prop(x, y, 0, 0, 'schoolDesk', { name: 'Music stand', text: 'A music stand. Empty.' }));
  }

  // It goes to stand at the music room door, listening to the piano
  // inside. You won't get past it: you have to draw it away.
  guardMusicRoom() {
    const l = this.listener;
    if (!l || this.flags.guardSet) return;
    this.flags.guardSet = true;
    this.wait(2200, () => {
      l.x = 31 * TILE;
      l.y = 20.5 * TILE;
      l.path = [];
      l.state = 'wander';
      l.linger = 9999;
      Sound.play('distantStep', { volume: 0.7 });
      Sound.play('distantStep', { volume: 0.6, delay: 0.5 });
      this.say([
        'Far down the corridor, footsteps stop outside the music room. Through the door, the piano gives one soft note.',
        'It\'s standing there with its head against the door, listening. You\'ll have to draw it away.',
        this.stones > 0
          ? '(Throw a stick of chalk: press and hold the floor far away from you. It will go to the sound.)'
          : '(You need something to throw. There\'s chalk on the board in Classroom 4B, top left. Then press and hold the floor far away from you.)',
      ]);
    });
  }

  tryMusicRoom() {
    if (this.flags.musicOpen) return;
    if (!this.hasItem('musicKey')) {
      Sound.play('locked');
      this.say(['The music room. Locked. A sign: KEY FROM THE OFFICE ONLY.', 'From inside, very faintly: someone picking out a few notes on the piano. Then nothing.']);
      this.setObjective('Get the music room key from the principal\'s office.', { tx: 25, ty: 9 });
      return;
    }
    this.openMusicRoom(false);
  }

  openMusicRoom(silent) {
    this.flags.musicOpen = true;
    this.map.openDoor(30, 21);
    this.map.openDoor(31, 21);
    this.doorGfx.destroy();
    this.removeProp(this.doorProp);
    if (silent) return;
    this.takeItem('musicKey');
    Sound.play('door');
    this.setCheckpoint(30.5 * TILE, 24 * TILE);
    this.say('The key turns. The room smells of old felt and dust.', () => {
      this.setObjective('Look inside the piano bench.', { tx: 30, ty: 22 });
    });
  }

  usePiano() {
    if (this.flags.finale) return;
    this.flags.finale = true;
    this.lock(true);
    this.listeners.forEach((l) => (l.active = false));
    this.say([
      'You lift the piano bench lid. Old sheet music, brown at the edges. On top: THOMAS\'S SONG, in a mother\'s neat hand.',
      'You take it. Something slides out from between the pages: a child\'s drawing, in crayon.',
      'Three children holding hands. A girl in a dress: MARGARET. A small boy: THOMAS.',
      'And a third child, taller than both of them. No face. Just a big round ear, drawn where the face should be.',
      'Underneath, in a little boy\'s wobbly letters: MY FREND WHO LISENS.',
    ], () => {
      this.giveItem('sheetMusic', 'Thomas\'s song');
      Sound.play('breath', { volume: 1 });
      this.wait(1200, () => {
        this.say([
          'Behind you, the piano plays one note. Then another. The first notes of Thomas\'s song.',
          'Nobody is sitting at it.',
        ], () => {
          Sound.play('sting');
          this.heavyScare();
          this.blackout = true;
          this.dimmer.setAlpha(1);
          this.wait(1000, () => this.endLevel());
        });
      });
    });
  }

  placeScares() {
    // The PA system crackles: a little boy laughing.
    this.addTrigger(3, 18, 34, 3, () => {
      this.wait(2500, () => {
        Sound.play('flicker');
        Sound.play('whisper', { volume: 0.7, length: 1.4 });
        this.flicker(0.5, 2);
        if (!this.textBox.busy) this.say('The speakers in the ceiling crackle. A little boy laughs, once. Every sleepwalker turns its head toward the sound.');
      });
    });
    // The gym: a basketball starts bouncing on its own. Loud.
    this.addTrigger(3, 22, 12, 7, () => {
      for (let i = 0; i < 7; i++) Sound.play('knock', { delay: i * (0.6 - i * 0.05), volume: 0.5 });
      this.makeNoise(8 * TILE, 25 * TILE, 300);
      this.say('Somewhere in the dark gym, a basketball starts bouncing. Faster. Faster. Then it stops.');
    });
    this.onUpdate = () => {
      if (this.flags.sawListener || !this.listener.active) return;
      if (Math.hypot(this.listener.x - this.player.x, this.listener.y - this.player.y) < 70
        && this.map.hasLineOfSight(this.player.x, this.player.y, this.listener.x, this.listener.y)) {
        this.flags.sawListener = true;
        Sound.play('breath', { volume: 0.8 });
        this.say('It walks between the sleepwalkers like a teacher between desks, bending down to listen to each one.');
      }
    };
  }
}
