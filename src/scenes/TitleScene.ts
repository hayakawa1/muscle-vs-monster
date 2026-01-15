import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
  }

  create(): void {
    // 背景
    this.cameras.main.setBackgroundColor('#1a1a2e');

    // タイトル
    const title = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 3, 'MUSCLE vs MONSTER', {
      fontSize: '64px',
      fontFamily: 'Arial Black',
      color: '#FFD700',
      stroke: '#8B4513',
      strokeThickness: 8,
    });
    title.setOrigin(0.5);

    // サブタイトル
    const subtitle = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 3 + 80, 'プロテイン砲で戒律破りを撃退せよ！', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#ffffff',
    });
    subtitle.setOrigin(0.5);

    // スタートボタン
    const button = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 100, 250, 70, 0x4CAF50);
    button.setInteractive({ useHandCursor: true });

    const buttonText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 100, 'START', {
      fontSize: '36px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
    });
    buttonText.setOrigin(0.5);

    // ホバーエフェクト
    button.on('pointerover', () => {
      button.setFillStyle(0x66BB6A);
      button.setScale(1.05);
      buttonText.setScale(1.05);
    });

    button.on('pointerout', () => {
      button.setFillStyle(0x4CAF50);
      button.setScale(1);
      buttonText.setScale(1);
    });

    button.on('pointerdown', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    });

    // 操作説明
    const instruction = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 80, 'ドラッグで照準 → 離して発射', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#aaaaaa',
    });
    instruction.setOrigin(0.5);

    this.cameras.main.fadeIn(300);
  }
}
