import { LevelScene, DEPTH } from '../LevelScene.js?v=20261130125439';
import { LEVEL3_MAP } from './map.js?v=20261130125439';
import { Sound } from '../../audio/Sound.js?v=20261130125439';
import { TILE } from '../../config.js?v=20261130125439';

// Episode 3: "The Grounds"
//
// Out through the coal chute into gardens where the hedges have grown
// into walls. The gate is gone. Eli wants the gatehouse phone. The
// gardener left a spare key in the well bucket (raising it is loud) and
// the phone line needs splicing with wire from the greenhouse. You call
// for help... and the operator answers in your mother's voice. You've
// just let the Listener into the phone lines.
export class Level3Scene extends LevelScene {
  constructor() {
    super('Level3');
    this.levelNumber = 3;
    this.floorStyle = 'grass';
  }

  mapRows() {
    return LEVEL3_MAP;
  }

  levelRooms() {
    return [
      { name: 'Coal yard', x: 3, y: 26, w: 8, h: 6 },
      { name: 'Garden path', x: 17, y: 2, w: 2, h: 28 },
      { name: 'Greenhouse', x: 3, y: 12, w: 9, h: 8, floor: 'tile' },
      { name: 'Well courtyard', x: 22, y: 14, w: 9, h: 8 },
      { name: 'Family plot', x: 3, y: 2, w: 10, h: 7, floor: 'stone' },
      { name: 'Gatehouse', x: 24, y: 2, w: 8, h: 6, floor: 'boards' },
      { name: 'Overgrown path', x: 25, y: 24, w: 7, h: 6 },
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
    this.listener = this.addListener(14, 28, [
      [14, 28], [8, 4], [7, 15], [28, 28], [10, 4], [29, 18],
    ], { wanderSpeed: 18, huntSpeed: 39 });
    // Places along the way that save your progress (when it's not close).
    [[12, 14, 6, 3], [17, 8, 2, 3], [20, 14, 4, 6], [4, 2, 9, 7]].forEach(([x, y, w, h]) => {
      this.addTrigger(x, y, w, h, () => {
        if (Math.hypot(this.listener.x - this.player.x, this.listener.y - this.player.y) > 110) this.setCheckpoint();
      });
    });

    if (this.devMode) {
      this.openGatehouse(true);
      this.setObjective('Dev mode: roam freely.');
      return;
    }
    this.placeScares();
    this.lock(true);
    this.listener.active = false;
    this.chapterCard(3, 'The Grounds', () => {
      this.say([
        'You squeeze up through the coal chute into cold night air. Eli climbs out behind you.',
        'The gardens. The hedges have grown into walls, taller than you, thick as brick.',
        'Where the front gate should be, there\'s only more hedge.',
        'Eli takes your hand and writes on your palm with one finger: G-A-T-E-H-O-U-S-E. P-H-O-N-E.',
      ], () => {
        this.listener.active = true;
        this.setObjective('Reach the gatehouse and call for help.', { tx: 23, ty: 4 });
        this.wait(1500, () => {
          Sound.play('distantStep', { volume: 0.9 });
          Sound.play('distantStep', { volume: 0.8, delay: 0.6 });
          this.say('Behind you, under the house, something climbs the coal chute. Slowly. It followed you out.', () => this.lock(false));
        });
      });
    });
  }

  placeProps() {
    // Coal yard.
    this.prop(4, 26, 4, -2, 'coal', { name: 'Coal heap (hide)', hideSpot: true, hideText: 'You flatten yourself into the coal heap. (Push the stick to come out.)' });
    this.addProp({
      ...this.px(6, 31, 0, 4), name: 'Coal chute',
      text: 'The chute you climbed out of. Something has left long black handprints around its edge.',
    });

    // Greenhouse.
    this.prop(5, 12, 0, 0, 'pots', { name: 'Potting bench', solid: [15, 6], text: 'Dead plants in clay pots. Every pot has been stuffed with moss so it won\'t ring if knocked.' });
    this.prop(9, 12, 0, 0, 'pots', {
      name: 'Gardener\'s note',
      solid: [15, 6],
      onInspect: () => {
        this.flags.readNote = true;
        this.say([
          'A note tucked under a pot, in a careful old hand:',
          '"Spare gatehouse key in the well bucket, where the Mrs. won\'t find it. Mind the chain. It\'s loud. G."',
        ], () => {
          if (!this.hasItem('gateKey') && !this.flags.gateOpen) this.setObjective('Get the key from the well bucket.', { tx: 26, ty: 15 });
        });
      },
    });
    this.prop(4, 18, 4, 0, 'spool', {
      name: 'Wire spool',
      onInspect: (p) => {
        if (this.hasItem('wire') || this.flags.lineFixed) {
          this.say('An empty spool.');
          return;
        }
        this.giveItem('wire', 'wire');
        this.say('A spool of copper wire, the kind for fixing fences. You wind off a long coil.', () => {
          if (this.flags.gateOpen) this.setObjective('Fix the phone line and call for help.', { tx: 30, ty: 2 });
        });
      },
    });
    this.prop(10, 18, 0, 0, 'bush', { name: 'Overgrown fern (hide)', hideSpot: true, hideText: 'You crouch deep in the overgrown ferns. (Push the stick to come out.)' });

    // Well courtyard.
    this.well = this.prop(26, 15, 0, 0, 'well', { name: 'Well', solid: [16, 8], onInspect: () => this.useWell() });
    this.prop(23, 20, 0, 0, 'bush', { name: 'Thick bush (hide)', hideSpot: true, hideText: 'You push into the middle of the bush. Thorns. Don\'t make a sound. (Push the stick to come out.)' });
    this.prop(30, 20, -4, 0, 'bush', { name: 'Thick bush (hide)', hideSpot: true, hideText: 'You push into the middle of the bush. (Push the stick to come out.)' });
    this.angel = this.prop(29, 14, 0, -2, 'statue', {
      name: 'Stone angel',
      text: ['A stone angel, its hands over its ears.'],
      onInspect: (p) => this.say(this.flags.angelTurned
        ? ['The stone angel. Its hands are over its ears.', 'It was facing the house before. Now it\'s facing you.']
        : ['A stone angel, its hands over its ears. It\'s facing the house.']),
    });

    // Family plot.
    this.prop(4, 2, 2, 2, 'gravestone', { name: 'Grave', text: ['ARTHUR HALE. 1941 - 1986.', 'Under the name, scratched in by hand: HE TRIED TO SING IT TO SLEEP.'] });
    this.prop(6, 2, 4, 2, 'gravestone', { name: 'Grave', text: ['EVELYN HALE. 1944 - 1986.', '"Hush now."'] });
    this.prop(9, 2, 2, 2, 'graveCross', { name: 'Small grave', text: ['THOMAS HALE. 1978 - 1985.', 'The grave is tiny. The grass on it is completely dead, in the shape of a boy.'] });
    this.prop(11, 3, 0, 2, 'gravestone', {
      name: 'Grave',
      onInspect: () => {
        this.flags.sawMargaret = true;
        this.say([
          'MARGARET HALE. BORN 1975.',
          'There\'s no death date. Someone has been trimming the grass around this one. Recently.',
        ]);
      },
    });
    this.prop(4, 7, 4, 2, 'gravestone', {
      name: 'New stone',
      text: ['A new stone, pale and clean. No name yet.', 'The earth in front of it hasn\'t been dug. Yet.'],
    });

    // Gatehouse (behind the padlocked door).
    this.gateDoor = this.add.graphics().setDepth(DEPTH.props);
    this.gateDoor.fillStyle(0x7d7d7d, 1);
    this.gateDoor.fillRect(23 * TILE + 2, 4 * TILE, 1, 32);
    this.gateDoor.fillRect(23 * TILE + 13, 4 * TILE, 1, 32);
    this.gateDoor.fillRect(23 * TILE + 6, 5 * TILE - 3, 4, 5);
    this.world.add(this.gateDoor);
    this.doorProp = this.addProp({ x: 23 * TILE - 2, y: 5 * TILE, range: 30, name: 'Gatehouse door', onInspect: () => this.tryGate() });
    this.prop(30, 2, 0, -1, 'phone', { name: 'Gatehouse phone', onInspect: () => this.usePhone() });
    this.prop(26, 2, 0, 1, 'desk', {
      name: 'Gatekeeper\'s desk',
      solid: [18, 7],
      onInspect: () => {
        const lines = ['A logbook. The last entry: "Mrs. H says do not let anyone in. Or out. Whatever they sound like."'];
        if (!this.hasItem('wire') && !this.flags.lineFixed) {
          lines.push('In the drawer, under a torch with no batteries: a coil of grey phone wire.');
          this.say(lines, () => {
            this.giveItem('wire', 'phone wire');
            if (this.flags.triedPhone) this.setObjective('Fix the phone line and call for help.', { tx: 30, ty: 2 });
          });
          return;
        }
        this.say(lines);
      },
    });
  }

  tryGate() {
    if (this.flags.gateOpen) return;
    if (!this.hasItem('gateKey')) {
      Sound.play('locked');
      this.say(['The gatehouse door is padlocked. An old, heavy lock.', 'Through the window: a desk, and a telephone on the wall.']);
      if (!this.flags.readNote) this.setObjective('Find the gatehouse key. Someone must have kept a spare.', { tx: 9, ty: 12 });
      return;
    }
    this.openGatehouse(false);
  }

  openGatehouse(silent) {
    this.flags.gateOpen = true;
    this.map.openDoor(23, 4);
    this.map.openDoor(23, 5);
    this.gateDoor.destroy();
    this.removeProp(this.doorProp);
    if (silent) return;
    this.takeItem('gateKey');
    Sound.play('door');
    this.setCheckpoint(27 * TILE, 5 * TILE);
    this.say('The padlock opens with a dry click. The door swings in.', () => {
      this.setObjective('Call for help on the gatehouse phone.', { tx: 30, ty: 2 });
    });
  }

  useWell() {
    if (this.flags.gotKey) {
      this.say('The bucket hangs empty. The chain is still swinging.');
      return;
    }
    this.flags.gotKey = true;
    this.lock(true);
    this.say('You wind the handle. The chain rattles up out of the dark, link by link. Loud. So loud.', () => {
      for (let i = 0; i < 6; i++) Sound.play('clatter', { delay: i * 0.25 });
      // It comes from far away, so there's time to hide (never from beside you).
      const l = this.listener;
      if (Math.hypot(l.x - this.player.x, l.y - this.player.y) < 160) {
        l.placeFar(this.player.x, this.player.y);
        l.deaf = 0;
        l.wait = 0;
      }
      this.makeNoise(this.well.x, this.well.y, 2000);
      this.shake(300, 0.006);
      this.wait(1700, () => {
        this.giveItem('gateKey', 'gatehouse key');
        this.setCheckpoint(23.5 * TILE, 19 * TILE);
        this.say([
          'In the bucket: an iron key, wrapped in a wet cloth.',
          'Footsteps on the path. Coming fast. Hide.',
        ], () => {
          this.setObjective('Hide. Then open the gatehouse.', { tx: 23, ty: 4 });
          // Time to reach the bush just south of the well.
          this.listener.wait = Math.max(this.listener.wait, 3);
          this.lock(false);
          this.flags.angelTurned = true;
          this.angel.img.setFlipX(true);
        });
      });
    });
  }

  usePhone() {
    if (!this.flags.lineFixed) {
      if (!this.hasItem('wire')) {
        this.say([
          'You lift the receiver. Nothing. Not even a hum.',
          'The line has been cut where it comes through the wall. You\'d need wire to splice it.',
          'The gatekeeper must have kept spares somewhere. His desk?',
        ]);
        this.flags.triedPhone = true;
        this.setObjective('Find wire to fix the phone line. Try the desk.', { tx: 26, ty: 2 });
        return;
      }
      this.flags.lineFixed = true;
      this.takeItem('wire');
      this.say([
        'You lift the receiver. Dead. The line has been cut where it comes through the wall: that\'s what the wire is for.',
        'You twist the wire across the cut ends with shaking fingers. The receiver hums.',
      ], () => this.usePhone());
      return;
    }
    // The call. The cliffhanger.
    this.lock(true);
    this.listeners.forEach((l) => (l.active = false));
    this.say([
      'You dial 9-1-1. It rings once. Twice.',
      'Eli grabs your arm and shakes his head, hard. Too late.',
      'A calm voice answers: "Nine-one-one, what is your emergency?"',
      'It\'s your mother\'s voice.',
      '"Sweetheart? Is that you? Stay on the line. Keep talking. Keep talking to me."',
    ], () => {
      Sound.play('heartbeat', { volume: 1 });
      this.wait(1400, () => {
        Sound.play('slam');
        this.heavyScare();
        this.shake(600, 0.016);
        this.blackout = true;
        this.dimmer.setAlpha(1);
        this.wait(1200, () => {
          this.say([
            'Every light in town goes out at once.',
            'Far away, then nearer, then everywhere, a hundred telephones start to ring.',
            'Eli scratches into the desk: WE LET IT OUT.',
          ], () => this.stingEnd());
        });
      });
    });
  }

  placeScares() {
    // A bush rustles beside the path: something is pacing you.
    this.addTrigger(17, 14, 2, 4, () => {
      Sound.play('breath', { volume: 0.5 });
      this.flicker(0.5, 1);
    });
    // The family plot: something is digging, somewhere nearby. It stops.
    this.addTrigger(3, 2, 10, 7, () => {
      for (let i = 0; i < 5; i++) Sound.play('distantStep', { delay: 0.8 + i * 0.7, volume: 0.6 });
      this.wait(4800, () => {
        if (!this.textBox.busy) this.say('A sound like a spade biting into earth, somewhere in the dark. Then it stops. As if it heard you.');
      });
    });
    this.onUpdate = () => {
      if (this.flags.sawListener || !this.listener.active) return;
      if (Math.hypot(this.listener.x - this.player.x, this.listener.y - this.player.y) < 70
        && this.map.hasLineOfSight(this.player.x, this.player.y, this.listener.x, this.listener.y)) {
        this.flags.sawListener = true;
        // It stops and listens: a moment to see it before it moves.
        this.listener.wait = Math.max(this.listener.wait, 2.5);
        Sound.play('breath', { volume: 0.8 });
        this.say('It\'s out here with you, tall against the hedges. Its head turns at every sound.');
      }
    };
  }
}
