import { LevelScene, DEPTH } from '../LevelScene.js?v=20261130085235';
import { LEVEL8_MAP } from './map.js?v=20261130085235';
import { Sound } from '../../audio/Sound.js?v=20261130085235';
import { TILE } from '../../config.js?v=20261130085235';

// Episode 8: "Home"
//
// Voiceless, you and Eli go home. The house has been learned: it knows
// your hiding places and your mother's voice. The "Mom" setting the table
// isn't her. Your own letters to Eli are pinned to your bedroom walls,
// and Thomas's music box is waiting on your bed. The real Mom is hiding
// upstairs; she can't see or hear you, but she follows your flashlight
// like a moth. Get the music box, lead her out the front door.
export class Level8Scene extends LevelScene {
  constructor() {
    super('Level8');
    this.levelNumber = 8;
    this.floorStyle = 'boards';
  }

  mapRows() {
    return LEVEL8_MAP;
  }

  levelRooms() {
    return [
      { name: 'Front hall', x: 15, y: 28, w: 6, h: 5 },
      { name: 'Living room', x: 4, y: 26, w: 10, h: 7 },
      { name: 'Kitchen', x: 22, y: 26, w: 9, h: 7 },
      { name: 'Downstairs hall', x: 16, y: 20, w: 4, h: 8 },
      { name: 'Dining room', x: 4, y: 18, w: 10, h: 6 },
      { name: 'Laundry', x: 22, y: 18, w: 8, h: 6 },
      { name: 'Stairs', x: 16, y: 14, w: 4, h: 6 },
      { name: 'Landing', x: 10, y: 10, w: 16, h: 4 },
      { name: 'Your room', x: 3, y: 2, w: 10, h: 7 },
      { name: 'Mom\'s room', x: 23, y: 2, w: 10, h: 7 },
      { name: 'Bathroom', x: 15, y: 3, w: 6, h: 5 },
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
    this.listener = this.addListener(26, 29, [
      [26, 29], [8, 29], [18, 22], [8, 20], [26, 20], [18, 11], [7, 5], [28, 5], [18, 5],
    ], { wanderSpeed: 19, huntSpeed: 41 });
    this.listener.active = false;

    if (this.devMode) {
      this.listener.active = false;
      this.setObjective('Dev mode: roam freely.');
      return;
    }
    this.placeScares();
    this.lock(true);
    this.chapterCard(8, 'Home', () => {
      this.say([
        'You walk home through a town where nobody makes a sound. Not you. Not Eli. Not anyone.',
        'Your house. Every light is on. Through the kitchen window: your mother, setting out three plates.',
        'And upstairs, through your bedroom window, something small on your bed. A little house-shaped box.',
        'You open your mouth to call her. Nothing comes out. You go inside.',
      ], () => {
        this.setObjective('Find Mom.', { tx: 26, ty: 27 });
        this.lock(false);
      });
    });
  }

  placeProps() {
    // Front hall.
    this.addProp({
      ...this.px(17, 33, 8, -4), range: 30, name: 'Front door',
      onInspect: () => this.tryFrontDoor(),
    });
    this.prop(19, 28, 2, -2, 'coatRack', { name: 'Coat hooks', solid: [10, 8], text: 'Your coat. Mom\'s coat. And a third coat you\'ve never seen, the exact size of you.' });

    // Living room.
    this.prop(8, 26, 0, 0, 'tv', { name: 'TV', solid: [12, 5], onInspect: () => this.say('The TV is on, no sound. On the screen: your living room, from where the TV is. You, standing in it. Eli behind you. And behind Eli, very tall, something leaning down to listen.') });
    this.prop(8, 30, 0, 0, 'couch', { name: 'Couch', solid: [16, 7], text: 'The cushions still hold the shape of someone sitting. They\'re warm.' });
    this.prop(4, 26, 4, 4, 'portrait', { name: 'Family photo', text: 'A photo of you and Mom at the beach. Your face has been scratched out. Carefully. Nothing else is damaged.' });

    // Kitchen: the thing setting the table.
    this.prop(26, 27, 0, 4, 'table', { name: 'Kitchen table', solid: [24, 5], text: 'Three plates. Three glasses. Your favorite dinner, steaming. Nobody has touched it.' });
    const fm = this.px(28, 28, 0, 0);
    this.fakeMom = this.add.image(fm.x, fm.y, 'mom-idle').setDepth(DEPTH.figures);
    this.world.add(this.fakeMom);
    this.fakeMomProp = this.addProp({ ...fm, name: 'Mom?', range: 30, onInspect: () => this.revealFake() });
    this.prop(30, 26, 0, 0, 'icebox', { name: 'Fridge', solid: [10, 12], text: 'Your drawings on the fridge door. Someone has added a tall figure to every one, standing behind you.' });

    // Dining room.
    this.prop(8, 18, 0, 3, 'table', { name: 'Dining table', solid: [24, 5], text: 'Nobody has eaten in here for days. Every chair has been turned to face the wall.' });
    // Laundry.
    this.prop(25, 18, 0, 2, 'washer', { name: 'Washing machine (hide)', hideSpot: true, solid: [12, 8], hideText: 'You climb into the drum and pull the door to. It smells of your clothes. (Tap anywhere, or push the stick, to come out.)' });
    this.prop(28, 23, 0, -2, 'phone', {
      name: 'Phone',
      onInspect: (p) => this.say(p.used === 1
        ? ['The phone is ringing. You lift it. On the line, your own voice: "Hello? Who is this? Hello?"', 'You hang up. Your hands are shaking.']
        : 'Ringing. Ringing. Ringing.'),
    });

    // Your room.
    this.prop(5, 2, 0, 4, 'bedSingle', {
      name: 'Your bed',
      solid: [12, 8],
      onInspect: () => {
        if (this.hasItem('musicBox')) {
          this.say('Your bed. Neatly made. You didn\'t make it.');
          return;
        }
        this.giveItem('musicBox', 'Thomas\'s music box');
        this.setCheckpoint();
        this.say([
          'On your pillow: Thomas\'s music box. The house-shaped one from the parlor. Its key is back in the side.',
          'Under it, a note in crayon, in a little boy\'s wobbly letters: PLEESE BRING IT BACK. I WANT TO GO TO SLEEP.',
        ], () => this.updateGoal());
      },
    });
    this.prop(10, 2, 0, -1, 'sampler', {
      name: 'Pinned letters',
      text: [
        'Every letter you\'ve ever written to Eli is pinned to your bedroom wall. Dozens of them. Some words are circled: your name, over and over.',
        'Pinned in the middle: the back of Margaret\'s note. THE BELL. Up close, you know the handwriting. It\'s yours. You never wrote it.',
        'It wanted you to ring that bell. It wanted you to call out.',
      ],
    });
    this.prop(12, 7, -2, 0, 'wardrobe', {
      name: 'Your closet',
      solid: [12, 6],
      text: ['Your closet. You always hide in here. Everybody knows that.', 'You stop with your hand on the door. It knows that too. You don\'t open it.'],
    });

    // Bathroom: the real Mom.
    this.prop(18, 3, 0, 2, 'bathtub', { name: 'Bathtub', solid: [18, 6], onInspect: () => this.findMom() });
    this.prop(16, 7, 0, 0, 'mirror', { name: 'Mirror', text: 'In the mirror: the bathroom, the tub, Eli. You are not in it.' });

    // Mom's room.
    this.prop(26, 2, 0, 4, 'bedSingle', { name: 'Mom\'s bed', solid: [12, 8], text: 'Mom\'s bed. The pillow is soaked. She\'s been crying with her hands over her ears.' });
    this.prop(31, 5, 0, 0, 'wardrobe', { name: 'Wardrobe (hide)', hideSpot: true, solid: [12, 6], hideText: 'You step into Mom\'s wardrobe among her dresses. They smell like her. (Tap anywhere, or push the stick, to come out.)' });
  }

  revealFake() {
    if (this.flags.fakeRevealed) return;
    this.flags.fakeRevealed = true;
    this.lock(true);
    this.say([
      'Mom is standing at the counter with her back to you, humming. Thomas\'s song.',
      'You reach out to touch her shoulder.',
      'She turns around. Her face is smooth, like a thumb pressed into clay. Where her mouth should be, there\'s an ear.',
    ], () => {
      Sound.play('caught');
      this.heavyScare();
      this.shake(400, 0.016);
      this.blackout = true;
      this.dimmer.setAlpha(1);
      this.fakeMom.destroy();
      this.removeProp(this.fakeMomProp);
      this.wait(1000, () => {
        this.blackout = false;
        this.flicker(0.9, 2);
        this.listener.active = true;
        this.listener.x = 18 * TILE;
        this.listener.y = 22 * TILE;
        this.say([
          'Gone. The kitchen is empty. Somewhere in the house, footsteps.',
          'Upstairs, faintly, someone is crying with their hand over their mouth. The real Mom.',
        ], () => {
          this.setObjective('Find the real Mom. Upstairs.', { tx: 18, ty: 4 });
          this.lock(false);
        });
      });
    });
  }

  // The escort: lose her and she stops, and whimpers, and it hears her.
  updateMom(dt) {
    const m = this.mom;
    if (!m || this.flags.momOut || this.locked) return;
    const d = Math.hypot(m.x - this.player.x, m.y - this.player.y);
    if (!m.stopped && d > 64) {
      m.stopped = true;
      this.momWhimper = 0;
      Sound.play('whisper', { volume: 0.5, length: 1 });
      this.say(this.flags.momLostTold
        ? 'Behind you, Mom has stopped in the dark. She\'s whimpering. Go back for her.'
        : ['Behind you, in the dark, Mom has stopped. Your light left her.', 'She starts to whimper, louder and louder. It will hear her. Go back, and lead her slowly.']);
      this.flags.momLostTold = true;
    } else if (m.stopped) {
      this.momWhimper -= dt;
      if (this.momWhimper <= 0) {
        this.momWhimper = 2.5;
        Sound.play('whisper', { volume: 0.4, length: 0.8 });
        this.makeNoise(m.x, m.y, 170, 0);
      }
      if (d < 22) {
        m.stopped = false;
        m.teleport(m.x, m.y);
        Sound.play('breath', { volume: 0.4 });
      }
    }
  }

  findMom() {
    if (this.flags.foundMom) {
      this.say('The tub is empty.');
      return;
    }
    this.flags.foundMom = true;
    this.lock(true);
    this.say([
      'Mom is curled up in the dry bathtub, hands pressed over her ears, eyes squeezed shut.',
      'You touch her arm. She opens her eyes and looks straight through you, at the wall.',
      'She can\'t see you. She can\'t hear you. But when your flashlight crosses her face, she follows it. Like a moth.',
      'She shuffles, slowly. If you hurry ahead, your light will leave her behind in the dark.',
    ], () => {
      // She can only shuffle: faster than a creep, slower than a walk.
      this.mom = this.addFollower({ prefix: 'mom', gap: 30, maxSpeed: 30 });
      this.mom.teleport(this.player.x, this.player.y + 8);
      this.setCheckpoint();
      this.updateGoal();
      this.lock(false);
    });
  }

  updateGoal() {
    if (!this.flags.foundMom) {
      if (this.flags.fakeRevealed) this.setObjective('Find the real Mom. Upstairs.', { tx: 18, ty: 4 });
      return;
    }
    if (!this.hasItem('musicBox')) this.setObjective('Get the music box from your room.', { tx: 5, ty: 3 });
    else this.setObjective('Lead Mom out the front door.', { tx: 17, ty: 33 });
  }

  tryFrontDoor() {
    if (!this.flags.foundMom || !this.hasItem('musicBox')) {
      Sound.play('locked');
      this.say(this.flags.foundMom
        ? 'Not without the music box.'
        : 'You\'re not leaving without her.');
      return;
    }
    if (this.flags.finale) return;
    if (this.mom && (this.mom.stopped || Math.hypot(this.mom.x - this.player.x, this.mom.y - this.player.y) > 50)) {
      this.say('Mom isn\'t with you. Go back and bring her to the door.');
      return;
    }
    this.flags.finale = true;
    this.flags.momOut = true;
    this.lock(true);
    this.listeners.forEach((l) => (l.active = false));
    Sound.play('door');
    this.say([
      'The front door swings open by itself. Cold night air.',
      'Mom walks past you, out into the street, following the moonlight now instead of your torch. She doesn\'t look back. She doesn\'t know you were ever there.',
      'Across the street, a neighbor opens their door for her. She\'s safe. She just can\'t see you.',
      'Eli takes your hand. He writes one word on your palm, slowly: T-O-G-E-T-H-E-R.',
      'You both turn and look up the hill, toward the Hale house. Every window is lit.',
    ], () => {
      Sound.play('heartbeat', { volume: 0.9 });
      this.wait(900, () => this.stingEnd());
    });
  }

  placeScares() {
    // Coming in: Mom's voice from the kitchen, calling you to dinner.
    this.addTrigger(15, 28, 6, 5, () => {
      this.wait(1500, () => {
        Sound.play('whisper', { volume: 0.7 });
        if (!this.textBox.busy) this.say('From the kitchen, Mom\'s voice, bright and normal: "Dinner\'s ready, sweetheart! Come and sit down!"');
      });
    });
    // Upstairs: the landing light flickers and Mom's voice calls from the
    // wrong room.
    this.addTrigger(10, 10, 16, 4, () => {
      this.flicker(0.8, 3);
      Sound.play('whisper', { volume: 0.6 });
      if (!this.textBox.busy) this.say('From your bedroom, Mom\'s voice: "In here, sweetheart." From the bathroom, someone trying very hard not to cry.');
    });
    this.onUpdate = (dt) => {
      this.updateMom(dt);
      if (this.flags.sawListener || !this.listener.active) return;
      if (Math.hypot(this.listener.x - this.player.x, this.listener.y - this.player.y) < 70
        && this.map.hasLineOfSight(this.player.x, this.player.y, this.listener.x, this.listener.y)) {
        this.flags.sawListener = true;
        Sound.play('breath', { volume: 0.8 });
        this.say('It has to stoop to fit under your ceilings. It knows every creaky board in this house. Eli told it, without knowing: every phone call, every letter. It was listening.');
      }
    };
  }
}
