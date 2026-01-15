import Phaser from 'phaser';

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const GAME_CONFIG = {
  // ステージ設定
  GROUND_Y: 550,

  // 砲台設定
  CANNON_X: 150,
  CANNON_Y: 500,

  // スリングショット設定
  SLING: {
    pullMax: 120,        // 最大引き距離
    launchPower: 0.015,  // 発射パワー係数
  },

  // 弾設定
  PROJECTILE: {
    radius: 20,
    damage: 40,
    knockback: 150,
  },

  // 敵スポーン位置
  ENEMY_SPAWN_X: 1200,

  // 拠点設定
  BASE_X: 50,
  BASE_HP: 5,

  // タイムスケール
  SLOW_SCALE: 0.25,  // 照準中のスロー倍率

  // UI
  HEADER_HEIGHT: 60,
};

// 敵の定義
export const ENEMY_TYPES = {
  weak: {
    id: 'weak',
    name: '雑魚',
    hp: 30,
    speed: 80,
    knockbackResist: 0,
    damage: 1,
    color: 0xff6666,
    radius: 25,
  },
  shield: {
    id: 'shield',
    name: '盾持ち',
    hp: 100,
    speed: 40,
    knockbackResist: 0.5,
    damage: 2,
    color: 0x6666ff,
    radius: 35,
  },
};

// ウェーブ定義（10ウェーブ）
export const WAVES = [
  { enemies: [{ type: 'weak', count: 2, interval: 1000 }] },
  { enemies: [{ type: 'weak', count: 3, interval: 800 }] },
  { enemies: [{ type: 'weak', count: 2, interval: 1000 }, { type: 'shield', count: 1, interval: 2000 }] },
  { enemies: [{ type: 'weak', count: 4, interval: 700 }] },
  { enemies: [{ type: 'shield', count: 2, interval: 1500 }] },
  { enemies: [{ type: 'weak', count: 3, interval: 600 }, { type: 'shield', count: 1, interval: 1500 }] },
  { enemies: [{ type: 'weak', count: 5, interval: 500 }] },
  { enemies: [{ type: 'shield', count: 2, interval: 1200 }, { type: 'weak', count: 2, interval: 800 }] },
  { enemies: [{ type: 'weak', count: 4, interval: 500 }, { type: 'shield', count: 2, interval: 1000 }] },
  { enemies: [{ type: 'shield', count: 3, interval: 1000 }, { type: 'weak', count: 3, interval: 600 }] },
];

export const createGameConfig = (scenes: Phaser.Types.Scenes.SceneType[]): Phaser.Types.Core.GameConfig => ({
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#87CEEB',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 800 },
      debug: false,
    },
  },
  scene: scenes,
});
