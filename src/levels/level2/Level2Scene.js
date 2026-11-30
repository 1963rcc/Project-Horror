import { LevelScene, DEPTH } from '../LevelScene.js?v=20261130125439';
import { LEVEL2_MAP } from './map.js?v=20261130125439';
import { Sound } from '../../audio/Sound.js?v=20261130125439';
import { TILE } from '../../config.js?v=20261130125439';

// Episode 2: "The Cellar"
//
// The figure in the corner was the real Eli: the Listener took his voice.
// The floor gives way and you both fall into the cellar, where Margaret
// Hale survived for 31 days. The Listener hunts here, by sound: creep,
// hide, throw stones to draw it away. Get the crowbar from the workshop,
// pry open the coal chute (loud!), hide, then play Margaret's tape.
export class Level2Scene extends LevelScene {
  constructor() {
    super('Level2');
    this.levelNumber = 2;
    this.floorStyle = 'stone';
  }

  mapRows() {
    return LEVEL2_MAP;
  }

  levelRooms() {
    return [
      { name: 'Where you fell', x: 13, y: 3, w: 8, h: 6 },
      { name: 'Stair landing', x: 3, y: 3, w: 6, h: 5 },
      { name: 'Passage', x: 16, y: 9, w: 2, h: 10 },
      { name: 'Wine cellar', x: 3, y: 11, w: 9, h: 7 },
      { name: 'Coal room', x: 22, y: 9, w: 9, h: 8 },
      { name: 'Boiler room', x: 12, y: 19, w: 12, h: 6 },
      { name: 'Margaret\'s corner', x: 3, y: 21, w: 7, h: 6 },
      { name: 'Workshop', x: 26, y: 20, w: 6, h: 6 },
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
    this.listener = this.addListener(18, 22, [
      [14, 21], [21, 23], [17, 12], [7, 14], [26, 13], [28, 23], [6, 23], [17, 6],
    ], { wanderSpeed: 17, huntSpeed: 37 });

    if (this.devMode) {
      this.setObjective('Dev mode: roam freely.');
      return;
    }
    this.placeScares();

    this.lock(true);
    this.listener.active = false;
    this.chapterCard(2, 'The Cellar', () => {
      this.say([
        'The thing in the corner turns its head. Pale eyes, wet from crying.',
        'It\'s Eli. Really Eli.',
        'He opens his mouth. Nothing comes out. Not a word. Not a breath.',
        'Out in the hallway, Eli\'s voice laughs. Eli\'s laugh. Coming closer.',
        'The floor gives way.',
      ], () => {
        Sound.play('slam');
        this.shake(500, 0.02);
        this.heavyScare();
        this.lightsOut(1800, () => {
          this.say([
            'Cold stone. Coal dust. You\'re in the cellar, and so is Eli.',
            'He picks up a nail and scratches into the floor: IT HAS MY VOICE. IT CAN\'T SEE. IT HEARS EVERYTHING.',
            '(Push the stick gently to creep. The meter at the bottom left shows how loud you are. Walking fast is loud.)',
          ], () => {
            this.setObjective('Find a way out of the cellar.', { tx: 5, ty: 3 });
            this.listener.active = true;
            this.lock(false);
          });
        });
      });
    });
  }

  placeProps() {
    // Where you fell.
    this.prop(14, 4, 0, 0, 'rubble', {
      name: 'Loose stones',
      onInspect: (p) => {
        // Refills whenever you've run out: the stones are needed later.
        if (this.stones === 0) {
          this.addStones(3);
          this.say([
            'Chunks of brick from the collapse. You pocket three.',
            '(Press and hold the floor away from you to throw one. The clatter will draw it there instead of to you.)',
          ]);
        } else {
          this.say('Just dust and grit. (Come back when you\'ve thrown the stones you have.)');
        }
      },
    });
    this.addProp({
      ...this.px(17, 3, 0, -5), name: 'Hole in the ceiling',
      text: ['High above, a ragged hole in the ceiling. The nursery floor.', 'Too high to climb. Something up there is very quiet now.'],
    });

    // Stair landing.
    this.prop(5, 3, 0, 3, 'stairs', {
      name: 'Stairs up',
      solid: [16, 8],
      onInspect: () => {
        Sound.play('locked');
        this.say([
          'Stone stairs up to a hatch. It won\'t budge.',
          'It\'s bolted from the other side. Something heavy has been dragged on top of it.',
        ]);
        if (!this.flags.readNotes) this.setObjective('Find another way out. Margaret Hale was trapped down here once.', { tx: 5, ty: 23 });
      },
    });

    // Wine cellar.
    this.prop(5, 11, 0, -1, 'wineRack', { name: 'Wine rack', solid: [16, 8], text: 'Dusty bottles. Every one has been wrapped in a sock.' });
    this.prop(9, 11, 0, -1, 'wineRack', { name: 'Wine rack', solid: [16, 8], text: 'One bottle is missing. Its sock is lying on the floor.' });
    this.prop(4, 17, 0, -2, 'barrel', { name: 'Barrel (hide)', hideSpot: true, solid: [10, 6], hideText: 'You curl up inside the empty barrel and hold your breath. (Push the stick to come out.)' });
    this.prop(11, 17, 0, -2, 'barrel', { name: 'Barrel (hide)', hideSpot: true, solid: [10, 6], hideText: 'You curl up inside the empty barrel and hold your breath. (Push the stick to come out.)' });

    // Coal room.
    this.prop(24, 16, 0, -3, 'coal', { name: 'Coal heap (hide)', hideSpot: true, hideText: 'You burrow into the coal, slow, slow, until only your eyes are out. (Push the stick to come out.)' });
    this.chute = this.prop(29, 9, 0, -3, 'chute', { name: 'Coal chute', onInspect: () => this.useChute() });
    this.prop(25, 9, 0, -1, 'crate', { name: 'Crate', solid: [12, 6], text: 'A crate of coal sacks. All empty. All folded flat, very neatly.' });

    // Boiler room.
    this.prop(15, 19, 0, -2, 'boiler', {
      name: 'Boiler',
      solid: [12, 10],
      text: ['The old boiler. Cold for decades.', 'Long scratches run down its side, as if something was testing how it sounds.'],
    });

    // Workshop.
    this.bench = this.prop(29, 20, 0, -2, 'workbenchBar', {
      name: 'Workbench',
      solid: [18, 6],
      onInspect: () => {
        if (this.flags.gotCrowbar) {
          this.say('Just a vice and some rusted nails.');
          return;
        }
        this.flags.gotCrowbar = true;
        this.bench.img.setTexture('prop-workbench');
        this.giveItem('crowbar', 'crowbar');
        this.setCheckpoint();
        this.say('A crowbar, heavy and cold. Wrapped in a rag so it wouldn\'t clank.', () => {
          if (this.flags.sawChute) this.setObjective('Pry open the coal chute.', { tx: 29, ty: 9 });
        });
      },
    });

    // Margaret's corner.
    this.prop(5, 25, 0, 2, 'blanket', { name: 'Blanket', text: 'A child\'s blanket, flattened into the shape of someone who slept here a long time.' });
    const marks = this.add.graphics().setDepth(DEPTH.props);
    marks.fillStyle(0x7d7d7d, 1);
    for (let i = 0; i < 31; i++) {
      const gx = 3 * TILE + 2 + (i % 16) * 4 + Math.floor((i % 16) / 5);
      const gy = 21 * TILE + 3 + Math.floor(i / 16) * 7;
      marks.fillRect(gx, gy, 1, 5);
      if (i % 5 === 4) marks.fillRect(gx - 4, gy + 2, 5, 1);
    }
    this.world.add(marks);
    this.addProp({
      ...this.px(5, 21, 0, -2), name: 'Scratched notes',
      onInspect: () => {
        this.flags.readNotes = true;
        this.say([
          'Thirty-one tally marks. Under them, a child\'s neat writing, scratched with a nail:',
          '"Day 9. It can\'t see me. It only hears. I count my steps. I don\'t cry out loud anymore."',
          '"Day 20. It sings at night. Thomas\'s song. It\'s getting better at it."',
          '"Day 31. The coal chute. I\'ll need something to lever it with. Tomorrow."',
          'There is no Day 32.',
        ], () => {
          if (!this.flags.chuteOpen) {
            this.setObjective(this.hasItem('crowbar') ? 'Pry open the coal chute.' : 'Find the coal chute.', { tx: 29, ty: 9 });
          }
        });
      },
    });
    this.recorder = this.prop(8, 21, 0, -2, 'recorder', { name: 'Tape recorder', onInspect: () => this.useRecorder() });
  }

  useChute() {
    this.flags.sawChute = true;
    if (this.flags.chuteOpen) {
      this.say('The chute is open. Eli won\'t go until you\'ve heard the tape.');
      return;
    }
    if (!this.hasItem('crowbar')) {
      this.say([
        'A coal chute. Its iron door is rusted shut.',
        'Moonlight leaks through the cracks. You\'d need something to pry it with.',
      ]);
      this.setObjective('Find something to pry the chute open.', { tx: 29, ty: 21 });
      // It takes up a post in the workshop doorway, and won't move until
      // something draws it away: the stones are no longer optional.
      if (!this.flags.guardSet && !this.hasItem('crowbar')) {
        this.flags.guardSet = true;
        const l = this.listener;
        l.x = 25 * TILE;
        l.y = 22.5 * TILE + 8;
        l.path = [];
        l.state = 'wander';
        l.linger = 9999;
        this.wait(2500, () => this.say([
          'Down the passage, something shifts its weight. It has gone to stand in the workshop doorway.',
          'It isn\'t wandering any more. It\'s waiting there, listening. You\'ll have to draw it away.',
          this.stones > 0
            ? '(Throw a stone: press and hold the floor far away from you. It will go to the sound.)'
            : '(You need something to throw. The loose stones where you fell, by the hole in the ceiling. Then press and hold the floor far away from you to throw one.)',
        ]));
      }
      return;
    }
    // Loud. Every inch of the cellar hears it.
    this.flags.chuteOpen = true;
    this.lock(true);
    this.say('You wedge the crowbar in and pull, slow, slow...', () => {
      Sound.play('creak', { volume: 1.4, length: 1.6 });
      Sound.play('slam', { delay: 1.4 });
      this.wait(1400, () => {
        this.chute.img.setTexture('prop-chuteOpen');
        this.shake(400, 0.012);
        this.makeNoise(this.chute.x, this.chute.y, 2000);
        this.listener.linger = 4;
        this.setCheckpoint(24 * TILE, 14 * TILE);
        this.takeItem('crowbar');
        this.say([
          'The door screams open. The whole cellar heard that.',
          'Footsteps. Fast. Coming this way. Hide.',
        ], () => {
          this.lock(false);
          this.setObjective('Hide. Then listen to Margaret\'s tape.', { tx: 8, ty: 21 });
          // Once you come out of hiding, the goal is just the tape.
          this.onUnhide = () => {
            this.onUnhide = null;
            this.setObjective('Listen to Margaret\'s tape. The recorder is in her corner, south-west.', { tx: 8, ty: 21 });
          };
          this.wait(6000, () => {
            if (!this.textBox.busy) this.say('Eli tugs your sleeve and writes in the coal dust: HER TAPE. WE HAVE TO KNOW.');
          });
        });
      });
    });
  }

  useRecorder() {
    if (!this.flags.chuteOpen) {
      this.say([
        'A hand-cranked reel-to-reel tape recorder. A label in pencil: DO NOT PLAY. M.',
        'Eli puts his hand over the crank and shakes his head. Not while it can hear us. Not yet.',
      ]);
      return;
    }
    // The cliffhanger.
    this.lock(true);
    this.listeners.forEach((l) => (l.active = false));
    this.say([
      'You crank the recorder. The reels turn. Hiss.',
      'Margaret, whispering: "Day thirty. I\'m recording it. It practices at night."',
      'A man\'s voice. A woman\'s. A little boy laughing. All of them flat and careful, like someone reading.',
      'Then Eli\'s voice: "Dare you to go in. I dare you."',
      'Beside you, Eli has gone completely still.',
      'Then one more voice. You know it better than any of them.',
    ], () => {
      Sound.play('heartbeat', { volume: 0.9 });
      Sound.play('heartbeat', { volume: 1, delay: 0.9 });
      this.wait(1800, () => {
        this.say([
          'Your voice: "Eli? Eli, it\'s me. We\'re getting out of here."',
          'You\'ve never been down here before. That tape is forty years old.',
        ], () => {
          Sound.play('sting');
          this.heavyScare();
          this.blackout = true;
          this.dimmer.setAlpha(1);
          this.wait(1000, () => this.say([
            'In the dark, Eli finds your hand and pulls you to the chute.',
            'You climb out into the cold night air. Behind you, something below starts to hum your name.',
          ], () => this.endLevel()));
        });
      });
    });
  }

  placeScares() {
    // A bottle falls in the wine cellar - and makes noise right next to you.
    this.addTrigger(3, 11, 9, 7, () => {
      this.wait(1200, () => {
        Sound.play('clatter');
        Sound.play('clatter', { delay: 0.12 });
        this.makeNoise(7 * TILE, 12 * TILE, 220);
        this.flicker(0.6, 1);
        this.say('A bottle slips from the rack and shatters. Somewhere, footsteps turn toward you.');
      });
    });
    // First time it's close.
    this.onUpdate = () => {
      if (this.flags.sawListener || !this.listener.active) return;
      if (Math.hypot(this.listener.x - this.player.x, this.listener.y - this.player.y) < 70
        && this.map.hasLineOfSight(this.player.x, this.player.y, this.listener.x, this.listener.y)) {
        this.flags.sawListener = true;
        // It stops and listens: a moment to see it before it moves.
        this.listener.wait = Math.max(this.listener.wait, 2.5);
        Sound.play('breath', { volume: 0.8 });
        this.say(['Something tall is standing in the dark, head tilted. Listening.', 'Don\'t run. Don\'t make a sound.']);
      }
    };
    // Margaret's corner: something whispers to keep counting.
    this.addTrigger(3, 21, 7, 6, () => Sound.play('whisper', { volume: 0.5, length: 1.6 }));
  }
}
