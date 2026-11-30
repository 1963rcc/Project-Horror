import { LevelScene, DEPTH } from '../LevelScene.js?v=20261130085257';
import { LEVEL5_MAP } from './map.js?v=20261130085257';
import { Sound } from '../../audio/Sound.js?v=20261130085257';
import { TILE } from '../../config.js?v=20261130085257';
import { makeText } from '../../ui/widgets.js?v=20261130085257';
import { getDisplay, DESIGN_WIDTH } from '../../core/display.js?v=20261130085257';

// Episode 5: "Margaret's Radio"
//
// Margaret Hale has spent forty years in a soundproofed shack, running a
// pirate radio that broadcasts static to "keep it fed and stupid". Her
// generator is almost dry, so you bring fuel cans in from the junkyard
// while your flashlight battery runs down. She tells you what the
// Listener really is: it grew out of Thomas, a lonely boy told never to
// make a sound. And the letter: it needs a voice that's *chosen*, not
// taken. Cliffhanger: her voice keeps talking on the radio while she sits
// beside you with her mouth closed.
const FUEL_MAX = 160;   // seconds of generator time on a full tank

export class Level5Scene extends LevelScene {
  constructor() {
    super('Level5');
    this.levelNumber = 5;
    this.floorStyle = 'boards';
  }

  mapRows() {
    return LEVEL5_MAP;
  }

  levelRooms() {
    return [
      { name: 'Margaret\'s shack', x: 14, y: 13, w: 9, h: 7 },
      { name: 'Generator room', x: 23, y: 15, w: 4, h: 4 },
      { name: 'Junkyard', x: 5, y: 22, w: 28, h: 10 },
      { name: 'Radio mast clearing', x: 5, y: 3, w: 28, h: 3 },
      { name: 'West track', x: 5, y: 6, w: 3, h: 16 },
      { name: 'East track', x: 30, y: 6, w: 3, h: 16 },
      { name: 'Woodpile', x: 9, y: 9, w: 4, h: 4 },
      { name: 'Old shed', x: 26, y: 8, w: 4, h: 3 },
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
    this.addQuietZone(14, 13, 13, 7);
    this.placeProps();
    this.listener = this.addListener(18, 27, [
      [8, 27], [28, 28], [18, 24], [6, 12], [31, 12], [12, 4], [26, 4], [18, 30],
    ], { wanderSpeed: 19, huntSpeed: 40 });
    this.enableBattery(0.007);
    this.fuel = FUEL_MAX * 0.6;
    this.cans = 0;
    const d = getDisplay();
    this.fuelText = makeText(this, DESIGN_WIDTH - d.safe.right - 18, this.hudSlotY(1), '', 15, { color: '#9a9a9a' }).setOrigin(1, 0);
    this.uiLayer.add(this.fuelText);

    // The radio's static plays out at the mast, drawing it away from the
    // shack while the generator runs.
    this.time.addEvent({
      delay: 4000,
      loop: true,
      callback: () => {
        if (this.fuel > 0 && this.flags.talked) this.makeNoise(this.mast.x, this.mast.y, 180);
      },
    });
    this.onUpdate = (dt) => this.tick(dt);

    if (this.devMode) {
      this.setObjective('Dev mode: roam freely.');
      return;
    }
    this.lock(true);
    this.listener.active = false;
    this.chapterCard(5, 'Margaret\'s Radio', () => {
      this.say([
        'You followed the Morse tapping to the edge of town, past the junkyard, to a shack wrapped in mattresses.',
        'The woman who let you in is in her fifties, hair gone white. She locks the door behind you without a sound.',
      ], () => {
        this.setObjective('Talk to Margaret.', { tx: 16, ty: 14 });
        this.listener.active = true;
        this.lock(false);
      });
    });
  }

  placeProps() {
    // Shack.
    const m = this.px(15, 14, 4, 2);
    this.margaret = this.add.image(m.x, m.y, 'margaret').setDepth(DEPTH.figures);
    this.world.add(this.margaret);
    this.map.addBlocker(m.x - 4, m.y - 4, 8, 8);
    this.addProp({ ...m, name: 'Margaret', range: 28, onInspect: () => this.talk() });
    this.radioProp = this.prop(20, 13, 0, -2, 'radio', {
      name: 'Radio',
      solid: [16, 6],
      text: ['A pirate radio, wired together from a dozen old sets.', 'It broadcasts static. Only static. On every frequency at once.'],
    });
    this.prop(21, 19, 0, 3, 'blanket', {
      name: 'Cot',
      text: 'A camp bed. Under the pillow: a little house-shaped music box, its lid painted over in black.',
    });
    this.addProp({
      ...this.px(14, 17, -4, 0), name: 'Mattress walls',
      text: ['Every wall is padded with mattresses, egg boxes and old coats, layer on layer.', 'Inside here, you can hardly hear your own footsteps.'],
    });

    // Generator room.
    this.gen = this.prop(25, 16, 0, -2, 'generator', { name: 'Generator', solid: [14, 7], onInspect: () => this.fillGenerator() });

    // Fuel cans out in the dark.
    [[9, 30, 'in the junkyard'], [27, 4, 'by the radio mast'], [11, 11, 'at the woodpile']].forEach(([tx, ty], i) => {
      const can = this.prop(tx, ty, 0, 0, 'fuelCan', {
        name: 'Fuel can',
        checkpoint: true,
        onInspect: () => {
          this.removeProp(can);
          can.img.destroy();
          this.cans++;
          this.refreshInventory('fuel', `fuel ×${this.cans}`, true);
          Sound.play('pickup');
          this.say(this.cans === 1 ? 'A jerry can, half full. It sloshes. Carry it slowly.' : 'Another can. It sloshes when you move.');
          this.setObjective('Pour the fuel into the generator.', { tx: 25, ty: 16 });
        },
      });
    });
    // Batteries.
    [[30, 27], [6, 17], [21, 4]].forEach(([tx, ty]) => {
      const b = this.prop(tx, ty, 0, 0, 'battery', {
        name: 'Battery',
        onInspect: () => {
          this.removeProp(b);
          b.img.destroy();
          this.addBattery(0.55);
          this.say('A fat old battery. You swap it into the flashlight. The beam steadies.');
        },
      });
    });

    // Junkyard cover.
    this.prop(13, 25, 0, 0, 'carWreck', { name: 'Car wreck (hide)', hideSpot: true, solid: [20, 7], hideText: 'You slide into the back seat of the wreck and stay very still. (Tap anywhere, or push the stick, to come out.)' });
    this.prop(24, 29, 0, 0, 'carWreck', { name: 'Car wreck (hide)', hideSpot: true, solid: [20, 7], hideText: 'You slide under the wreck. Oil drips on your neck. (Tap anywhere, or push the stick, to come out.)' });
    this.prop(8, 24, 0, 0, 'tires', { name: 'Tire stack', solid: [12, 6], text: 'Tires, stacked in a ring. Inside the ring: a nest of torn-up telephone directories.' });
    this.prop(29, 23, 0, 0, 'tires', { name: 'Tire stack', solid: [12, 6], text: 'Someone has painted on the tires: IT CAN\'T HEAR THE STATIC FROM ITSELF.' });
    this.mast = this.prop(18, 3, 0, 0, 'mast', { name: 'Radio mast', solid: [8, 8], text: 'Margaret\'s radio mast, made from a TV aerial and a ladder. It hums.' });
    this.prop(10, 9, 4, 0, 'woodpile', { name: 'Woodpile', solid: [14, 6], text: 'Split logs. On every one, a date, scratched with a knife. The first is from 1986.' });
    this.prop(28, 8, 0, 0, 'crate', { name: 'Shed shelf', solid: [12, 6], text: 'Old radio valves wrapped in socks, and a hundred cassette tapes. Every one is labeled THOMAS.' });
  }

  talk() {
    if (!this.flags.talked) {
      this.flags.talked = true;
      this.lock(true);
      this.say([
        'Margaret looks at Eli for a long time. "It has his voice, doesn\'t it." Not a question.',
        'She taps your flashlight. "Those batteries won\'t last. There are spares lying about out there. Keep an eye on it." (Your battery is shown under the map.)',
        '"I\'ve been running that radio for forty years. Static, on every frequency. Keeps it fed and stupid."',
        '"But the generator\'s nearly dry, and if the static stops, it comes here. To the quietest place in town."',
        '"There are fuel cans out in the junkyard and along the tracks. Bring them. Slowly. Then we\'ll talk properly."',
      ], () => {
        this.setObjective('Bring fuel for the generator (0 of 3).', { tx: 9, ty: 30 });
        this.lock(false);
      });
      return;
    }
    if (this.flags.filled < 3 || !this.flags.filled) {
      this.say(`Margaret whispers: "Fuel. ${3 - (this.flags.filled || 0)} more. And mind your batteries out there."`);
      return;
    }
    this.finale();
  }

  fillGenerator() {
    if (!this.cans) {
      this.say(this.fuel > 0
        ? 'The generator chugs, muffled under blankets. The gauge is low.'
        : 'The generator is dead. It needs fuel.');
      return;
    }
    this.flags.filled = (this.flags.filled || 0) + this.cans;
    this.fuel = Math.min(FUEL_MAX, this.fuel + this.cans * 70);
    this.cans = 0;
    this.refreshInventory('fuel', null, false);
    Sound.play('pickup');
    this.setCheckpoint(19 * TILE, 17 * TILE);
    if (this.flags.genDead) {
      this.flags.genDead = false;
      this.say('The generator coughs, catches, roars under its blankets. The static comes back.');
    }
    if (this.flags.filled >= 3) {
      this.setObjective('Talk to Margaret.', { tx: 16, ty: 14 });
      this.say('The tank is full. Margaret nods at you from across the shack.');
    } else {
      this.setObjective(`Bring fuel for the generator (${this.flags.filled} of 3).`);
      this.say('Glug, glug. The generator steadies.');
    }
  }

  tick(dt) {
    if (!this.flags.talked || this.flags.finale) return;
    this.fuel = Math.max(0, this.fuel - dt);
    const pct = Math.round((this.fuel / FUEL_MAX) * 100);
    this.fuelText.setText(`generator ${pct}%`);
    this.fuelText.setColor(pct < 15 ? '#c06060' : '#9a9a9a');
    if (this.fuel <= 0 && !this.flags.genDead) {
      this.flags.genDead = true;
      Sound.play('flicker');
      // No static: it comes for the shack.
      this.listeners.forEach((l) => l.hear(18 * TILE, 18 * TILE, 99999));
      if (!this.textBox.busy) {
        this.say('Far off, the generator coughs and dies. The static stops. In the silence, footsteps turn toward the shack.');
      }
    }
  }

  finale() {
    this.flags.finale = true;
    this.lock(true);
    this.listeners.forEach((l) => (l.active = false));
    this.say([
      'Margaret sits on the floor by the radio, knees up like a little girl.',
      '"It didn\'t take Thomas. It grew out of him. Mother made him so quiet that he made a friend who would listen."',
      '"It learned to talk with our voices. Then it learned to want things."',
      '"Your letter. It made Eli write it. It can take voices, but taking isn\'t enough to get out of this town."',
      '"It needs one that\'s given. Chosen. Yours. That\'s why it knows your name."',
      '"That tape in the cellar? It doesn\'t just copy voices. It rehearses the ones it\'s going to need. It\'s been practicing yours for a very long time."',
    ], () => {
      Sound.play('flicker');
      this.wait(1300, () => {
        this.say([
          'The radio crackles. The static thins.',
          'And Margaret\'s voice comes out of the speaker: "It\'s all right now. You can come out. Come outside. All of you."',
          'Margaret is sitting right beside you. Her mouth is closed. She is staring at the radio.',
          'Very slowly, she puts her hand over your mouth.',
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
}
