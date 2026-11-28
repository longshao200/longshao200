import Phaser from 'phaser';
import { PHYSICS_CONFIG } from '../config/gameConfig';

interface PlayerKeys {
  leftArrow: Phaser.Input.Keyboard.Key;
  rightArrow: Phaser.Input.Keyboard.Key;
  keyA: Phaser.Input.Keyboard.Key;
  keyD: Phaser.Input.Keyboard.Key;
  space: Phaser.Input.Keyboard.Key;
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  private readonly moveSpeed = PHYSICS_CONFIG.playerSpeed;
  private readonly jumpVelocity = PHYSICS_CONFIG.playerJumpVelocity;
  private keys?: PlayerKeys;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player-idle-0');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setDepth(10);

    const body = this.getArcadeBody();
    body.setSize(18, 34);
    body.setOffset(7, 6);

    if (scene.input.keyboard) {
      this.keys = {
        leftArrow: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        rightArrow: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        keyA: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        keyD: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        space: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
      };
    }

    this.anims.play('player-idle', true);
  }

  private getArcadeBody(): Phaser.Physics.Arcade.Body {
    return this.body as Phaser.Physics.Arcade.Body;
  }

  public update(): void {
    if (!this.keys) {
      return;
    }

    const body = this.getArcadeBody();
    const moveLeft = this.keys.leftArrow.isDown || this.keys.keyA.isDown;
    const moveRight = this.keys.rightArrow.isDown || this.keys.keyD.isDown;
    const isGrounded = body.blocked.down || body.touching.down;

    if (moveLeft && !moveRight) {
      body.setVelocityX(-this.moveSpeed);
      this.setFlipX(true);
    } else if (moveRight && !moveLeft) {
      body.setVelocityX(this.moveSpeed);
      this.setFlipX(false);
    } else {
      body.setVelocityX(0);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.space) && isGrounded) {
      body.setVelocityY(this.jumpVelocity);
    }

    if (!isGrounded) {
      this.anims.play('player-jump', true);
    } else if (body.velocity.x !== 0) {
      this.anims.play('player-run', true);
    } else {
      this.anims.play('player-idle', true);
    }
  }
}
