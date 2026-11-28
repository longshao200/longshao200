import Phaser from 'phaser';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  PALETTE,
  WORLD_HEIGHT,
  WORLD_WIDTH
} from '../config/gameConfig';
import { Player } from '../entities/Player';

interface CloudSprite {
  sprite: Phaser.GameObjects.Image;
  speed: number;
}

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private gems!: Phaser.Physics.Arcade.Group;
  private clouds: CloudSprite[] = [];
  private scoreText!: Phaser.GameObjects.Text;
  private score = 0;

  constructor() {
    super('GameScene');
  }

  public create(): void {
    this.score = 0;
    this.clouds = [];

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.createSkyAndParallax();
    this.createClouds();
    this.createGroundAndPlatforms();
    this.createForestDecorations();
    this.createGems();

    this.player = new Player(this, 80, 280);
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(
      this.player,
      this.gems,
      this.handleCollectGem,
      undefined,
      this
    );

    this.setupCamera();
    this.createHud();
  }

  public update(_time: number, delta: number): void {
    this.player.update();

    const dt = delta / 1000;
    for (const cloud of this.clouds) {
      cloud.sprite.x -= cloud.speed * dt;
      if (cloud.sprite.x < -80) {
        cloud.sprite.x = GAME_WIDTH + 80;
      }
    }
  }

  private createSkyAndParallax(): void {
    const sky = this.add.graphics().setScrollFactor(0).setDepth(0);
    sky.fillStyle(Phaser.Display.Color.HexStringToColor(PALETTE.skyTop).color, 1);
    sky.fillRect(0, 0, GAME_WIDTH, 130);
    sky.fillStyle(Phaser.Display.Color.HexStringToColor(PALETTE.skyMid).color, 1);
    sky.fillRect(0, 130, GAME_WIDTH, 120);
    sky.fillStyle(Phaser.Display.Color.HexStringToColor(PALETTE.skyHorizon).color, 1);
    sky.fillRect(0, 250, GAME_WIDTH, GAME_HEIGHT - 250);

    // Pixel sun
    sky.fillStyle(Phaser.Display.Color.HexStringToColor(PALETTE.sun).color, 1);
    sky.fillRect(520, 38, 36, 36);
    sky.fillRect(514, 44, 48, 24);
    sky.fillRect(526, 32, 24, 48);

    // Distant forest hills (far parallax)
    const farHills = this.add.graphics().setScrollFactor(0.2).setDepth(1);
    farHills.fillStyle(Phaser.Display.Color.HexStringToColor(PALETTE.hillFar).color, 1);
    for (let x = -40; x < WORLD_WIDTH; x += 160) {
      farHills.fillRect(x, 236, 120, 124);
      farHills.fillRect(x + 20, 218, 80, 20);
      farHills.fillRect(x + 40, 206, 40, 14);
    }

    // Closer treeline silhouette (near parallax)
    const nearHills = this.add.graphics().setScrollFactor(0.45).setDepth(2);
    nearHills.fillStyle(Phaser.Display.Color.HexStringToColor(PALETTE.hillNear).color, 1);
    for (let x = -20; x < WORLD_WIDTH; x += 110) {
      nearHills.fillRect(x, 260, 96, 100);
      nearHills.fillRect(x + 16, 246, 64, 16);
      nearHills.fillRect(x + 32, 236, 32, 12);
    }
  }

  private createClouds(): void {
    const cloudLayout = [
      { x: 90, y: 54, scale: 1, speed: 8 },
      { x: 260, y: 84, scale: 0.75, speed: 6 },
      { x: 430, y: 46, scale: 1.1, speed: 10 },
      { x: 610, y: 74, scale: 0.85, speed: 7 }
    ];

    for (const cfg of cloudLayout) {
      const sprite = this.add
        .image(cfg.x, cfg.y, 'cloud')
        .setScale(cfg.scale)
        .setScrollFactor(0.15)
        .setDepth(1);

      this.clouds.push({ sprite, speed: cfg.speed });
    }
  }

  private createGroundAndPlatforms(): void {
    this.platforms = this.physics.add.staticGroup();

    // Full-width ground platform (top at y = 328)
    for (let x = 0; x < WORLD_WIDTH; x += 32) {
      this.platforms.create(x + 16, 344, 'ground-tile').refreshBody();
    }

    // Elevated grass platforms spaced within comfortable jump reach (<= 60px per step)
    const platformLayouts: Array<{ x: number; y: number; tiles: number }> = [
      { x: 200, y: 272, tiles: 4 },
      { x: 390, y: 218, tiles: 3 },
      { x: 560, y: 270, tiles: 4 },
      { x: 760, y: 214, tiles: 4 },
      { x: 940, y: 160, tiles: 3 },
      { x: 1120, y: 224, tiles: 4 },
      { x: 1320, y: 272, tiles: 4 },
      { x: 1490, y: 216, tiles: 3 },
      { x: 1660, y: 164, tiles: 4 },
      { x: 1860, y: 224, tiles: 4 },
      { x: 2040, y: 272, tiles: 3 }
    ];

    for (const plat of platformLayouts) {
      for (let i = 0; i < plat.tiles; i++) {
        const tileX = plat.x + i * 32 + 16;
        this.platforms.create(tileX, plat.y + 10, 'platform-tile').refreshBody();
      }
    }
  }

  private createForestDecorations(): void {
    const tallTrees = [52, 310, 680, 1020, 1270, 1580, 1940, 2170];
    for (const x of tallTrees) {
      this.add.image(x, 328, 'tree-tall').setOrigin(0.5, 1).setDepth(3);
    }

    const smallTrees = [145, 500, 840, 1180, 1440, 1780, 2010];
    for (const x of smallTrees) {
      this.add.image(x, 328, 'tree-small').setOrigin(0.5, 1).setDepth(4);
    }

    const bushes = [
      { x: 110, y: 328 },
      { x: 260, y: 272 },
      { x: 350, y: 328 },
      { x: 615, y: 270 },
      { x: 740, y: 328 },
      { x: 825, y: 214 },
      { x: 1090, y: 328 },
      { x: 1380, y: 272 },
      { x: 1720, y: 164 },
      { x: 1890, y: 328 },
      { x: 2090, y: 272 }
    ];

    for (const bush of bushes) {
      this.add.image(bush.x, bush.y, 'bush').setOrigin(0.5, 1).setDepth(5);
    }
  }

  private createGems(): void {
    this.gems = this.physics.add.group({
      allowGravity: false,
      immovable: true
    });

    const gemPositions = [
      { x: 232, y: 252 },
      { x: 296, y: 252 },
      { x: 438, y: 198 },
      { x: 624, y: 250 },
      { x: 824, y: 194 },
      { x: 988, y: 140 },
      { x: 1184, y: 204 },
      { x: 1384, y: 252 },
      { x: 1538, y: 196 },
      { x: 1724, y: 144 },
      { x: 1924, y: 204 },
      { x: 2088, y: 252 }
    ];

    for (let i = 0; i < gemPositions.length; i++) {
      const pos = gemPositions[i];
      const gem = this.gems.create(pos.x, pos.y, 'gem') as Phaser.Physics.Arcade.Image;
      gem.setDepth(8);

      this.tweens.add({
        targets: gem,
        y: pos.y - 4,
        duration: 700,
        delay: i * 90,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }

  private handleCollectGem(
    _playerObj:
      | Phaser.Types.Physics.Arcade.GameObjectWithBody
      | Phaser.Physics.Arcade.Body
      | Phaser.Physics.Arcade.StaticBody
      | Phaser.Tilemaps.Tile,
    gemObj:
      | Phaser.Types.Physics.Arcade.GameObjectWithBody
      | Phaser.Physics.Arcade.Body
      | Phaser.Physics.Arcade.StaticBody
      | Phaser.Tilemaps.Tile
  ): void {
    const gem = gemObj as Phaser.Physics.Arcade.Image;
    gem.destroy();

    this.score += 10;
    this.scoreText.setText(`SCORE: ${this.score}`);
  }

  private setupCamera(): void {
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setRoundPixels(true);
  }

  private createHud(): void {
    const hudBox = this.add.graphics().setScrollFactor(0).setDepth(20);
    hudBox.fillStyle(Phaser.Display.Color.HexStringToColor(PALETTE.hudBg).color, 0.85);
    hudBox.fillRect(10, 10, 126, 26);
    hudBox.lineStyle(2, Phaser.Display.Color.HexStringToColor(PALETTE.hudBorder).color, 1);
    hudBox.strokeRect(10, 10, 126, 26);

    this.scoreText = this.add
      .text(20, 16, 'SCORE: 0', {
        fontFamily: 'monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: PALETTE.hudAccent
      })
      .setScrollFactor(0)
      .setDepth(21);

    this.add
      .text(GAME_WIDTH - 12, 16, 'A/D or Arrows: Move  |  Space: Jump', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: PALETTE.hudText,
        backgroundColor: 'rgba(19, 28, 46, 0.72)',
        padding: { x: 6, y: 4 }
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(21);
  }
}
