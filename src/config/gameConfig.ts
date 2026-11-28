import Phaser from 'phaser';

export const GAME_WIDTH = 640;
export const GAME_HEIGHT = 360;
export const WORLD_WIDTH = 2240;
export const WORLD_HEIGHT = 360;

export const PHYSICS_CONFIG = {
  gravityY: 980,
  playerSpeed: 165,
  playerJumpVelocity: -390
} as const;

export const PALETTE = {
  skyTop: '#5ca4e8',
  skyMid: '#7bc0f5',
  skyHorizon: '#b4e1fc',
  sun: '#fff1a8',
  cloudLight: '#ffffff',
  cloudShadow: '#d6eaf8',
  hillFar: '#4c8c78',
  hillNear: '#3b735f',
  grassHighlight: '#7fd14b',
  grassBase: '#4da83b',
  grassShadow: '#2e7329',
  dirtLight: '#8c5a37',
  dirtBase: '#6b4226',
  dirtDark: '#4d2b18',
  trunkDark: '#4a2e1b',
  trunkMid: '#6e452a',
  trunkLight: '#8a5938',
  leafDark: '#235c28',
  leafMid: '#378238',
  leafLight: '#5eb548',
  gemGlow: '#ffe066',
  gemMid: '#f5b700',
  gemDark: '#b87d00',
  hudBg: '#131c2e',
  hudBorder: '#3b5278',
  hudText: '#f8fafc',
  hudAccent: '#ffe066'
} as const;

export function createGameConfig(
  scenes: Phaser.Types.Scenes.SceneType[]
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: PALETTE.skyTop,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: PHYSICS_CONFIG.gravityY },
        debug: false
      }
    },
    scene: scenes
  };
}
