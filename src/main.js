// Portrait game resolution; Phaser scales it to fit any phone screen.
const GAME_WIDTH = 360;
const GAME_HEIGHT = 640;
const PLAYER_SIZE = 24;
const PLAYER_SPEED = 220; // pixels per second

class MainScene extends Phaser.Scene {
  constructor() {
    super('MainScene');
  }

  create() {
    this.add
      .text(GAME_WIDTH / 2, 80, 'Haunted House', {
        fontFamily: 'Georgia, serif',
        fontSize: '36px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.player = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      PLAYER_SIZE,
      PLAYER_SIZE,
      0xffffff
    );

    this.moveTween = null;

    this.input.on('pointerdown', (pointer) => {
      const half = PLAYER_SIZE / 2;
      const x = Phaser.Math.Clamp(pointer.worldX, half, GAME_WIDTH - half);
      const y = Phaser.Math.Clamp(pointer.worldY, half, GAME_HEIGHT - half);
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);

      if (this.moveTween) this.moveTween.stop();
      this.moveTween = this.tweens.add({
        targets: this.player,
        x,
        y,
        duration: (distance / PLAYER_SPEED) * 1000,
        ease: 'Linear',
      });
    });
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#000000',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: MainScene,
});
