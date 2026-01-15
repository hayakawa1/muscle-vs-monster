import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';

export class ResultScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ResultScene' });
  }

  create(data: { victory: boolean; wave: number }): void {
    const isVictory = data.victory;

    // 背景色
    this.cameras.main.setBackgroundColor(isVictory ? '#1a3a1a' : '#3a1a1a');

    // 結果テキスト
    const resultText = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 3,
      isVictory ? 'VICTORY!' : 'GAME OVER',
      {
        fontSize: '72px',
        fontFamily: 'Arial Black',
        color: isVictory ? '#FFD700' : '#FF4444',
        stroke: '#000000',
        strokeThickness: 6,
      }
    );
    resultText.setOrigin(0.5);

    // ウェーブ情報
    const waveText = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      isVictory ? '全ウェーブクリア！' : `Wave ${data.wave} で敗北`,
      {
        fontSize: '28px',
        fontFamily: 'Arial',
        color: '#ffffff',
      }
    );
    waveText.setOrigin(0.5);

    // リトライボタン
    const retryButton = this.add.rectangle(GAME_WIDTH / 2 - 140, GAME_HEIGHT / 2 + 120, 200, 60, 0x4CAF50);
    retryButton.setInteractive({ useHandCursor: true });

    const retryText = this.add.text(GAME_WIDTH / 2 - 140, GAME_HEIGHT / 2 + 120, 'RETRY', {
      fontSize: '28px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
    });
    retryText.setOrigin(0.5);

    retryButton.on('pointerover', () => retryButton.setFillStyle(0x66BB6A));
    retryButton.on('pointerout', () => retryButton.setFillStyle(0x4CAF50));
    retryButton.on('pointerdown', () => {
      this.cameras.main.fadeOut(300);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    });

    // タイトルボタン
    const titleButton = this.add.rectangle(GAME_WIDTH / 2 + 140, GAME_HEIGHT / 2 + 120, 200, 60, 0x2196F3);
    titleButton.setInteractive({ useHandCursor: true });

    const titleText = this.add.text(GAME_WIDTH / 2 + 140, GAME_HEIGHT / 2 + 120, 'TITLE', {
      fontSize: '28px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
    });
    titleText.setOrigin(0.5);

    titleButton.on('pointerover', () => titleButton.setFillStyle(0x42A5F5));
    titleButton.on('pointerout', () => titleButton.setFillStyle(0x2196F3));
    titleButton.on('pointerdown', () => {
      this.cameras.main.fadeOut(300);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('TitleScene');
      });
    });

    this.cameras.main.fadeIn(300);
  }
}
