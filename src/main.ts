import Phaser from 'phaser';
import { createGameConfig } from './config/gameConfig';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { ResultScene } from './scenes/ResultScene';

const config = createGameConfig([TitleScene, GameScene, ResultScene]);

new Phaser.Game(config);
