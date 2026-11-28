import Phaser from 'phaser';
import { PALETTE } from '../config/gameConfig';

type ColorMap = Record<string, string>;

const PLAYER_COLORS: ColorMap = {
  '.': '',
  O: '#1a1c2c', // dark outline
  H: '#2c6b3f', // ranger hood dark
  h: '#469e54', // ranger hood light
  S: '#f4cca1', // skin
  E: '#1a1c2c', // eyes
  T: '#c94c4c', // tunic / scarf red
  t: '#8f2d36', // tunic shadow
  C: '#5d4037', // belt / boots leather
  B: '#3e2723', // boots dark
  P: '#3b4f78'  // pants
};

const PLAYER_IDLE_0 = [
  '......OOOO......',
  '....OOhhhhOO....',
  '...OhhhhhhhhO...',
  '...OHHHHHHHHO...',
  '...OHSSSSSSHO...',
  '...OOSESSEESO...',
  '....OSSSSSSO....',
  '....OTTTTTTO....',
  '...OtTTTTTTtO...',
  '..OStTTTTTTtSO..',
  '..OOtCCCCCCtOO..',
  '....OPPPPPPO....',
  '....OPPPPPPO....',
  '....OPO..OPO....',
  '....OBO..OBO....',
  '....OBO..OBO....',
  '...OOBO..OBOO...',
  '...OOO....OOO...'
];

const PLAYER_IDLE_1 = [
  '................',
  '......OOOO......',
  '....OOhhhhOO....',
  '...OhhhhhhhhO...',
  '...OHHHHHHHHO...',
  '...OHSSSSSSHO...',
  '...OOSESSEESO...',
  '....OSSSSSSO....',
  '....OTTTTTTO....',
  '...OtTTTTTTtO...',
  '..OStTTTTTTtSO..',
  '..OOtCCCCCCtOO..',
  '....OPPPPPPO....',
  '....OPPPPPPO....',
  '....OPO..OPO....',
  '....OBO..OBO....',
  '...OOBO..OBOO...',
  '...OOO....OOO...'
];

const PLAYER_RUN_0 = [
  '......OOOO......',
  '....OOhhhhOO....',
  '...OhhhhhhhhO...',
  '...OHHHHHHHHO...',
  '...OHSSSSSSHO...',
  '...OOSESSEESO...',
  '....OSSSSSSO....',
  '...OTTTTTTTO....',
  '..OtTTTTTTTtO...',
  '.OStTCCCCCCtSO..',
  '..OO.OPPPPPO....',
  '....OPPPPPPO....',
  '...OPO....OPO...',
  '..OBO......OBO..',
  '..OOBO....OOBO..',
  '...OOO.....OOO..',
  '................',
  '................'
];

const PLAYER_RUN_1 = [
  '................',
  '......OOOO......',
  '....OOhhhhOO....',
  '...OhhhhhhhhO...',
  '...OHHHHHHHHO...',
  '...OHSSSSSSHO...',
  '...OOSESSEESO...',
  '....OSSSSSSO....',
  '....OTTTTTTO....',
  '...OtTTTTTTtO...',
  '...OStCCCCtSO...',
  '....OOPPPPOO....',
  '.....OPPPPO.....',
  '....OPO..OPO....',
  '...OBO....OBO...',
  '...OOO....OOO...',
  '................',
  '................'
];

const PLAYER_JUMP = [
  '......OOOO......',
  '....OOhhhhOO....',
  '...OhhhhhhhhO...',
  '...OHHHHHHHHO...',
  '...OHSSSSSSHO...',
  '...OOSESSEESO...',
  '....OSSSSSSO....',
  '..OOTTTTTTTOO...',
  '.OStTTTTTTTTtSO.',
  '.OOtTCCCCCCtTOO.',
  '....OPPPPPPO....',
  '...OPOO..OOPO...',
  '..OBOO....OOBO..',
  '..OOO......OOO..',
  '................',
  '................',
  '................',
  '................'
];

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public create(): void {
    this.createPlayerTextures();
    this.createPlatformTextures();
    this.createEnvironmentTextures();
    this.createGemTexture();
    this.createAnimations();

    this.scene.start('GameScene');
  }

  private drawPixelGrid(
    key: string,
    grid: string[],
    colors: ColorMap,
    pixelSize = 2
  ): void {
    const rows = grid.length;
    const cols = grid[0]?.length ?? 0;
    const tex = this.textures.createCanvas(key, cols * pixelSize, rows * pixelSize);
    if (!tex) {
      return;
    }

    const ctx = tex.getContext();
    ctx.clearRect(0, 0, cols * pixelSize, rows * pixelSize);

    for (let y = 0; y < rows; y++) {
      const row = grid[y];
      for (let x = 0; x < cols; x++) {
        const ch = row[x];
        const color = colors[ch];
        if (!color) {
          continue;
        }
        ctx.fillStyle = color;
        ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
      }
    }

    tex.refresh();
  }

  private createPlayerTextures(): void {
    // Pad each 16x18 grid to 16x20 so scaled sprite is 32x40 consistently
    const pad = (grid: string[]): string[] => ['................', ...grid, '................'];

    this.drawPixelGrid('player-idle-0', pad(PLAYER_IDLE_0), PLAYER_COLORS, 2);
    this.drawPixelGrid('player-idle-1', pad(PLAYER_IDLE_1), PLAYER_COLORS, 2);
    this.drawPixelGrid('player-run-0', pad(PLAYER_RUN_0), PLAYER_COLORS, 2);
    this.drawPixelGrid('player-run-1', pad(PLAYER_RUN_1), PLAYER_COLORS, 2);
    this.drawPixelGrid('player-jump', pad(PLAYER_JUMP), PLAYER_COLORS, 2);
  }

  private createPlatformTextures(): void {
    const tex = this.textures.createCanvas('ground-tile', 32, 32);
    if (tex) {
      const ctx = tex.getContext();
      ctx.fillStyle = PALETTE.dirtBase;
      ctx.fillRect(0, 0, 32, 32);

      // Grass top overhang
      ctx.fillStyle = PALETTE.grassShadow;
      ctx.fillRect(0, 0, 32, 10);
      ctx.fillStyle = PALETTE.grassBase;
      ctx.fillRect(0, 0, 32, 8);
      ctx.fillStyle = PALETTE.grassHighlight;
      ctx.fillRect(0, 0, 32, 3);

      // Pixel grass teeth
      ctx.fillStyle = PALETTE.grassShadow;
      ctx.fillRect(4, 10, 4, 2);
      ctx.fillRect(16, 10, 6, 2);
      ctx.fillRect(26, 10, 4, 2);

      // Dirt pebbles
      ctx.fillStyle = PALETTE.dirtLight;
      ctx.fillRect(4, 16, 4, 2);
      ctx.fillRect(18, 20, 6, 4);
      ctx.fillRect(8, 26, 4, 2);

      ctx.fillStyle = PALETTE.dirtDark;
      ctx.fillRect(12, 14, 4, 2);
      ctx.fillRect(26, 24, 4, 4);
      ctx.fillRect(2, 22, 4, 4);

      tex.refresh();
    }

    const platTex = this.textures.createCanvas('platform-tile', 32, 20);
    if (platTex) {
      const ctx = platTex.getContext();
      // Earth underside
      ctx.fillStyle = PALETTE.dirtDark;
      ctx.fillRect(0, 8, 32, 12);
      ctx.fillStyle = PALETTE.dirtBase;
      ctx.fillRect(2, 8, 28, 10);

      // Grass cap
      ctx.fillStyle = PALETTE.grassShadow;
      ctx.fillRect(0, 4, 32, 6);
      ctx.fillStyle = PALETTE.grassBase;
      ctx.fillRect(0, 2, 32, 6);
      ctx.fillStyle = PALETTE.grassHighlight;
      ctx.fillRect(2, 0, 28, 3);

      // Pixel pebbles on platform underside
      ctx.fillStyle = PALETTE.dirtLight;
      ctx.fillRect(6, 12, 4, 2);
      ctx.fillRect(20, 14, 4, 2);

      platTex.refresh();
    }
  }

  private createEnvironmentTextures(): void {
    // Tall pixel-art forest tree (64x112)
    const treeTex = this.textures.createCanvas('tree-tall', 64, 112);
    if (treeTex) {
      const ctx = treeTex.getContext();
      // Trunk
      ctx.fillStyle = PALETTE.trunkDark;
      ctx.fillRect(24, 56, 16, 56);
      ctx.fillStyle = PALETTE.trunkMid;
      ctx.fillRect(26, 56, 12, 56);
      ctx.fillStyle = PALETTE.trunkLight;
      ctx.fillRect(28, 60, 4, 48);

      // Roots
      ctx.fillStyle = PALETTE.trunkDark;
      ctx.fillRect(20, 104, 24, 8);
      ctx.fillStyle = PALETTE.trunkMid;
      ctx.fillRect(22, 106, 20, 6);

      // Canopy layers (pixel circles/blocks)
      const drawCanopyBlock = (x: number, y: number, w: number, h: number, color: string) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
      };

      drawCanopyBlock(8, 28, 48, 36, PALETTE.leafDark);
      drawCanopyBlock(14, 12, 36, 48, PALETTE.leafDark);
      drawCanopyBlock(4, 36, 56, 22, PALETTE.leafDark);

      drawCanopyBlock(10, 26, 44, 32, PALETTE.leafMid);
      drawCanopyBlock(16, 14, 32, 40, PALETTE.leafMid);
      drawCanopyBlock(6, 36, 52, 16, PALETTE.leafMid);

      drawCanopyBlock(18, 16, 22, 14, PALETTE.leafLight);
      drawCanopyBlock(12, 30, 16, 10, PALETTE.leafLight);
      drawCanopyBlock(34, 28, 14, 10, PALETTE.leafLight);

      treeTex.refresh();
    }

    // Small pixel-art tree (48x80)
    const smallTreeTex = this.textures.createCanvas('tree-small', 48, 80);
    if (smallTreeTex) {
      const ctx = smallTreeTex.getContext();
      ctx.fillStyle = PALETTE.trunkDark;
      ctx.fillRect(18, 42, 12, 38);
      ctx.fillStyle = PALETTE.trunkMid;
      ctx.fillRect(20, 42, 8, 38);

      ctx.fillStyle = PALETTE.leafDark;
      ctx.fillRect(6, 18, 36, 30);
      ctx.fillRect(12, 8, 24, 42);
      ctx.fillStyle = PALETTE.leafMid;
      ctx.fillRect(8, 18, 32, 24);
      ctx.fillRect(14, 10, 20, 32);
      ctx.fillStyle = PALETTE.leafLight;
      ctx.fillRect(14, 12, 14, 10);
      ctx.fillRect(10, 22, 10, 8);

      smallTreeTex.refresh();
    }

    // Pixel bush (40x24)
    const bushTex = this.textures.createCanvas('bush', 40, 24);
    if (bushTex) {
      const ctx = bushTex.getContext();
      ctx.fillStyle = PALETTE.leafDark;
      ctx.fillRect(4, 8, 32, 16);
      ctx.fillRect(10, 2, 20, 22);
      ctx.fillRect(0, 12, 40, 12);

      ctx.fillStyle = PALETTE.leafMid;
      ctx.fillRect(6, 8, 28, 12);
      ctx.fillRect(12, 4, 16, 16);
      ctx.fillRect(2, 12, 36, 8);

      ctx.fillStyle = PALETTE.leafLight;
      ctx.fillRect(12, 6, 10, 6);
      ctx.fillRect(24, 10, 6, 4);

      // Tiny berry flowers
      ctx.fillStyle = PALETTE.gemGlow;
      ctx.fillRect(10, 14, 2, 2);
      ctx.fillRect(26, 12, 2, 2);

      bushTex.refresh();
    }

    // Pixel cloud (64x28)
    const cloudTex = this.textures.createCanvas('cloud', 64, 28);
    if (cloudTex) {
      const ctx = cloudTex.getContext();
      ctx.fillStyle = PALETTE.cloudShadow;
      ctx.fillRect(6, 14, 52, 12);
      ctx.fillRect(2, 18, 60, 8);

      ctx.fillStyle = PALETTE.cloudLight;
      ctx.fillRect(8, 10, 48, 12);
      ctx.fillRect(14, 4, 22, 14);
      ctx.fillRect(32, 8, 18, 12);
      ctx.fillRect(4, 16, 56, 6);

      cloudTex.refresh();
    }
  }

  private createGemTexture(): void {
    const gemColors: ColorMap = {
      '.': '',
      O: '#5c3c00',
      G: PALETTE.gemGlow,
      M: PALETTE.gemMid,
      D: PALETTE.gemDark
    };

    const gemGrid = [
      '...OO...',
      '..OGGO..',
      '.OGMMGO.',
      'OGMMMMDO',
      'OGMMMMDO',
      '.OMMMDO.',
      '..ODDO..',
      '...OO...'
    ];

    this.drawPixelGrid('gem', gemGrid, gemColors, 2);
  }

  private createAnimations(): void {
    this.anims.create({
      key: 'player-idle',
      frames: [{ key: 'player-idle-0' }, { key: 'player-idle-1' }],
      frameRate: 3,
      repeat: -1
    });

    this.anims.create({
      key: 'player-run',
      frames: [{ key: 'player-run-0' }, { key: 'player-run-1' }],
      frameRate: 8,
      repeat: -1
    });

    this.anims.create({
      key: 'player-jump',
      frames: [{ key: 'player-jump' }],
      frameRate: 1,
      repeat: 0
    });
  }
}
