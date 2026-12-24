import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import HubScene from './scenes/HubScene.js';
import GameScene from './scenes/GameScene.js';
import { getSafePixelRatio } from './utils/RenderConfig.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#0D1117',
  autoMobilePipeline: true,
  mipmapFilter: '',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720,
    zoom: 1
  },
  render: {
    pixelArt: false,
    antialias: true,
    resolution: getSafePixelRatio()
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scene: [BootScene, PreloadScene, HubScene, GameScene]
};

const game = new Phaser.Game(config);

export default game;