import { LevelScene, DEPTH } from '../LevelScene.js?v=20261130113317';
import { LEVEL4_MAP } from './map.js?v=20261130113317';
import { Sound } from '../../audio/Sound.js?v=20261130113317';
import { TILE } from '../../config.js?v=20261130113317';

// Episode 4: "The Switchboard"
//
// Dawn never comes. Every phone in town is ringing. The Listener is in
// the wires now. Voices call from the side buildings: in the bakery it's
// your mother (a trap: a dangling receiver, and the Listener waiting);
// in the laundromat it's Mr. Okafor, the night janitor, hiding in a
// dryer, who gives you the exchange key card. Inside: pull line breakers
// A and B (loud), creep past the operators still at their desks, and
// throw the master switch. In the sudden silence, someone taps Morse
// code on a window: Margaret Hale, alive.
export class Level4Scene extends LevelScene {
  constructor() {
    super('Level4');
    this.levelNumber = 4;
    this.floorStyle = 'stone';
  }

  mapRows() {
    return LEVEL4_MAP;
  }

  levelRooms() {
    return [
      { name: 'Main Street', x: 3, y: 32, w: 30, h: 5 },
      { name: 'Bakery', x: 3, y: 24, w: 8, h: 6 },
      { name: 'Laundromat', x: 25, y: 24, w: 8, h: 6 },
      { name: 'Exchange lobby', x: 12, y: 18, w: 12, h: 8 },
      { name: 'Corridor', x: 16, y: 8, w: 4, h: 10 },
      { name: 'Line room A', x: 3, y: 9, w: 10, h: 7 },
      { name: 'Line room B', x: 23, y: 9, w: 10, h: 7 },
      { name: 'Operator floor', x: 10, y: 2, w: 16, h: 6 },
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
    this.listener = this.addListener(18, 12, [
      [17, 12], [7, 12], [28, 12], [17, 4], [18, 21], [18, 34], [8, 34], [28, 34],
    ], { wanderSpeed: 18, huntSpeed: 40 });
    this.addSleeper(13, 4);
    this.addSleeper(22, 4);
    this.addSleeper(14, 20);

    // The switchboard keeps ringing until the master switch is thrown:
    // a constant noise the Listener keeps drifting back to.
    this.time.addEvent({
      delay: 3500,
      loop: true,
      callback: () => {
        if (this.flags.masterCut) return;
        const d = Math.hypot(this.player.x - this.board.x, this.player.y - this.board.y);
        if (d < 200) Sound.play('flicker', {});
        this.makeNoise(this.board.x, this.board.y, 120);
      },
    });

    if (this.devMode) {
      this.openExchange(true);
      this.setObjective('Dev mode: roam freely.');
      return;
    }
    this.placeScares();
    this.lock(true);
    this.listener.active = false;
    this.chapterCard(4, 'The Switchboard', () => {
      this.say([
        'Dawn should have come an hour ago. It hasn\'t.',
        'Main Street. Every window is dark. Behind every door, a phone is ringing.',
        'Eli writes on your palm: E-X-C-H-A-N-G-E. C-U-T. T-H-E. L-I-N-E-S.',
      ], () => {
        this.listener.active = true;
        this.setObjective('Get into the telephone exchange.', { tx: 17, ty: 31 });
        this.lock(false);
      });
    });
  }

  placeProps() {
    // Main Street.
    [[10, 32], [24, 32]].forEach(([tx, ty]) => this.prop(tx, ty, 0, 2, 'phoneBooth', {
      name: 'Phone booth',
      solid: [10, 8],
      onInspect: (p) => {
        Sound.play('flicker');
        this.say(p.used === 1
          ? ['The receiver is off the hook, swinging. From it, very small: your own breathing.', 'You hang it up. It starts ringing again at once.']
          : 'Ringing. You don\'t answer.');
      },
    }));
    this.addProp({
      ...this.px(17, 32, 8, -2), range: 30, name: 'Exchange doors',
      onInspect: () => this.tryExchange(),
    });
    this.doors = this.add.graphics().setDepth(DEPTH.props);
    this.doors.fillStyle(0x7d7d7d, 1);
    this.doors.fillRect(16 * TILE, 31 * TILE + 2, 64, 1);
    this.doors.fillRect(16 * TILE, 31 * TILE + 13, 64, 1);
    this.doors.fillRect(18 * TILE - 1, 31 * TILE + 2, 2, 12);
    this.doors.fillRect(16 * TILE + 26, 31 * TILE + 6, 4, 4);
    this.world.add(this.doors);

    // Bakery (the trap).
    this.prop(6, 24, 0, 0, 'counter', { name: 'Display counter', solid: [16, 6], text: 'Bread, gone gray and hard. Every loaf has a single bite taken out of it.' });
    this.prop(9, 28, 0, 0, 'phone', {
      name: 'Dangling phone',
      onInspect: () => this.say([
        'A wall phone, its receiver hanging by the cord, slowly turning.',
        'From the earpiece, your mother\'s voice, on a loop: "Sweetheart, in here. In here. In here."',
      ]),
    });

    // Laundromat (the real one).
    this.prop(26, 24, 0, 0, 'washer', { name: 'Washing machine', solid: [12, 8], text: 'Every machine has a blanket stuffed inside the drum.' });
    this.prop(29, 24, 0, 0, 'washer', { name: 'Washing machine', solid: [12, 8], text: 'Something is written in the dust on the glass: DON\'T ANSWER.' });
    this.dryer = this.prop(32, 26, -2, 0, 'washer', { name: 'Big dryer', solid: [12, 8], onInspect: () => this.meetJanitor() });

    // Lobby.
    this.prop(14, 18, 0, 0, 'desk', { name: 'Reception desk', solid: [18, 7], text: ['A visitor book. The last name signed, a week ago, in shaky capitals: M. HALE.', 'In the "Purpose of visit" column: TO LISTEN.'] });
    this.prop(21, 25, 0, -2, 'bush', { name: 'Potted fern (hide)', hideSpot: true, hideText: 'You fold yourself behind the huge potted fern. (Tap anywhere, or push the stick, to come out.)' });

    // Line rooms.
    this.breakerA = this.prop(4, 9, 2, -2, 'breakerUp', { name: 'Line breaker A', onInspect: () => this.pullBreaker('A', this.breakerA) });
    this.breakerB = this.prop(31, 9, 0, -2, 'breakerUp', { name: 'Line breaker B', onInspect: () => this.pullBreaker('B', this.breakerB) });
    this.prop(8, 15, 0, 0, 'crate', { name: 'Cable crate', solid: [12, 6], text: 'Cable reels. One has been chewed through. The marks are human-sized.' });
    this.prop(27, 15, 0, 0, 'crate', { name: 'Crate (hide behind)', hideSpot: true, solid: [12, 6], hideText: 'You crouch behind the cable crates. (Tap anywhere, or push the stick, to come out.)' });

    // Operator floor.
    this.board = this.prop(18, 2, 0, -1, 'switchboard', { name: 'Switchboard', solid: [18, 7], onInspect: () => this.useMaster() });
    this.prop(13, 3, 0, 4, 'operatorDesk', { name: 'Operator\'s desk', solid: [14, 4], text: 'Headset still on. The operator hasn\'t moved since you came in. Their lips are moving.' });
    this.prop(22, 3, 0, 4, 'operatorDesk', { name: 'Operator\'s desk', solid: [14, 4], text: 'A shift log: "Calls coming in from the Hale place. No one on the line. Just breathing. Then they started asking for us by name."' });
  }

  tryExchange() {
    if (this.flags.exchangeOpen) return;
    if (!this.hasItem('keycard')) {
      Sound.play('locked');
      this.say(['The exchange\'s front doors are locked. A card slot glows faintly beside them.', 'Somebody who works here would have a card.']);
      this.setObjective('Find someone with an exchange key card.');
      return;
    }
    this.openExchange(false);
  }

  openExchange(silent) {
    this.flags.exchangeOpen = true;
    for (let x = 16; x < 20; x++) this.map.openDoor(x, 31);
    this.doors.destroy();
    this.props = this.props.filter((p) => p.name !== 'Exchange doors');
    if (silent) return;
    this.takeItem('keycard');
    Sound.play('unlock');
    this.setCheckpoint(18 * TILE, 27 * TILE);
    this.say('The card slot clicks green. The doors slide apart with a long sigh.', () => {
      this.setObjective('Pull line breakers A and B.', { tx: 4, ty: 9 });
    });
  }

  meetJanitor() {
    if (this.flags.metJanitor) {
      this.say('Mr. Okafor has pulled the dryer door shut again. Through the glass, he holds a finger to his lips.');
      return;
    }
    this.flags.metJanitor = true;
    this.lock(true);
    this.say([
      'The big dryer\'s door is open a crack. Inside, curled up, is a man in a janitor\'s jacket. His name tag says OKAFOR.',
      'He whispers, barely moving his lips: "Don\'t answer them. Everyone who answered... it has their voice now."',
      '"The exchange. Pull the line breakers, A and B. Then the master switch at the big board. Cut it out of the wires."',
      '"And kid... the operators are still at their desks. Don\'t run past them."',
      'He presses a key card into your hand and pulls the door shut.',
    ], () => {
      this.giveItem('keycard', 'key card');
      this.setObjective('Open the exchange with the key card.', { tx: 17, ty: 31 });
      this.setCheckpoint(28.5 * TILE, 30 * TILE);
      this.lock(false);
    });
  }

  pullBreaker(id, prop) {
    if (this.flags[`breaker${id}`]) {
      this.say(`Line breaker ${id} is down. That line is dead.`);
      return;
    }
    this.flags[`breaker${id}`] = true;
    prop.img.setTexture('prop-breakerDown');
    Sound.play('slam');
    this.shake(250, 0.008);
    this.makeNoise(prop.x, prop.y, 400);
    this.setCheckpoint();
    const both = this.flags.breakerA && this.flags.breakerB;
    this.say(both
      ? ['CLUNK. The last line breaker drops. Half the ringing in town stops at once.', 'The big board upstairs is still ringing. And something heard that.']
      : [`CLUNK. Line ${id} goes dead. Somewhere, a hundred phones fall silent.`, 'That was loud. Move.'], () => {
      this.setObjective(both ? 'Throw the master switch at the big board.' : `Pull line breaker ${id === 'A' ? 'B' : 'A'}.`,
        both ? { tx: 18, ty: 2 } : (id === 'A' ? { tx: 31, ty: 9 } : { tx: 4, ty: 9 }));
    });
  }

  useMaster() {
    if (!(this.flags.breakerA && this.flags.breakerB)) {
      this.say(['The master board. Hundreds of jacks, all lit, all ringing.', 'The master switch won\'t move while the line breakers are live.']);
      return;
    }
    if (this.flags.masterCut) return;
    this.flags.masterCut = true;
    this.lock(true);
    this.listeners.forEach((l) => (l.active = false));
    this.say('You grab the master switch with both hands and haul it down.', () => {
      Sound.play('slam');
      this.shake(500, 0.016);
      this.heavyScare();
      this.lightsOut(1500, () => {
        this.say([
          'Silence. Not one phone in town is ringing.',
          { text: 'Then: tap... tap. A pause. Tap, taaap.', sounds: [['knock', 0.2, 0.35], ['knock', 0.75, 0.35], ['knock', 1.6, 0.35], ['knock', 1.85, 0.35]] },
          'Across the street, through the exchange window, a light. Someone is tapping on the glass, slow and careful. Long, long. Short, long. Short, long, short.',
          'Eli takes your hand and spells it out on your palm as the taps come: M... A... R... G... A... R... E... T.',
        ], () => {
          Sound.play('heartbeat', { volume: 0.8 });
          this.wait(900, () => this.stingEnd());
        });
      });
    });
  }

  placeScares() {
    // The voice from the bakery: your mother. It's a trap.
    this.addTrigger(5, 32, 5, 5, () => {
      Sound.play('whisper', { volume: 0.8, length: 1.6 });
      this.say('From the dark bakery, your mother\'s voice: "Sweetheart? In here. Quickly."');
      // Then, from the other side of the street, a second voice: one of
      // them is real. You have to choose.
      this.wait(5500, () => {
        if (this.flags.metJanitor || this.flags.heardPsst) return;
        this.flags.heardPsst = true;
        Sound.play('whisper', { volume: 0.35, length: 0.9 });
        this.say([
          'And from the other end of the street, from the laundromat, a man\'s whisper, so quiet you almost miss it: "Psst. Kid. Don\'t go to her. Over here."',
          'Two voices. One of them is lying.',
        ]);
      });
    });
    this.addTrigger(3, 24, 8, 6, () => {
      // It was waiting just outside.
      this.listener.x = 6.5 * TILE;
      this.listener.y = 34 * TILE;
      this.listener.hear(this.player.x, this.player.y, 9999);
      Sound.play('breath', { volume: 1 });
      this.flicker(0.8, 2);
      this.say('There\'s no one in here. Just a phone. Behind you, in the street, footsteps turn toward the bakery door.');
    });
    // The voice from the laundromat: real.
    this.addTrigger(24, 32, 8, 5, () => {
      if (!this.flags.metJanitor && !this.flags.heardPsst) {
        this.flags.heardPsst = true;
        this.say('From the laundromat, a man\'s whisper, so quiet you almost miss it: "Psst. Kid. Quietly. Over here."');
      }
    });
    this.onUpdate = () => {
      if (this.flags.sawListener || !this.listener.active) return;
      if (Math.hypot(this.listener.x - this.player.x, this.listener.y - this.player.y) < 70
        && this.map.hasLineOfSight(this.player.x, this.player.y, this.listener.x, this.listener.y)) {
        this.flags.sawListener = true;
        Sound.play('breath', { volume: 0.8 });
        this.say('It walks the street like it owns it, stopping at every ringing door to listen.');
      }
    };
  }
}
