import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/gameConfig';

export class Projectile extends Phaser.GameObjects.Container {
  public velocityX: number = 0;
  public velocityY: number = 0;
  public isActive: boolean = false;
  public damage: number;
  public knockback: number;

  private ball: Phaser.GameObjects.Arc;
  private radius: number;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    this.radius = GAME_CONFIG.PROJECTILE.radius;
    this.damage = GAME_CONFIG.PROJECTILE.damage;
    this.knockback = GAME_CONFIG.PROJECTILE.knockback;

    // プロテイン弾（ピンク色の円）
    this.ball = scene.add.circle(0, 0, this.radius, 0xff69b4);
    this.ball.setStrokeStyle(3, 0xff1493);
    this.add(this.ball);

    // プロテインの「P」マーク
    const label = scene.add.text(0, 0, 'P', {
      fontSize: '20px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
    });
    label.setOrigin(0.5);
    this.add(label);

    scene.add.existing(this);
    this.setVisible(false);
  }

  launch(vx: number, vy: number): void {
    this.velocityX = vx;
    this.velocityY = vy;
    this.isActive = true;
    this.setVisible(true);
  }

  update(delta: number, timeScale: number, gravity: number): void {
    if (!this.isActive) return;

    const dt = (delta / 1000) * timeScale;

    // 重力適用
    this.velocityY += gravity * dt;

    // 位置更新
    this.x += this.velocityX * dt;
    this.y += this.velocityY * dt;

    // 回転（見た目）
    this.angle += this.velocityX * dt * 0.5;

    // 画面外判定
    if (this.y > 700 || this.x > 1400 || this.x < -100) {
      this.deactivate();
    }
  }

  deactivate(): void {
    this.isActive = false;
    this.setVisible(false);
  }

  reset(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.velocityX = 0;
    this.velocityY = 0;
    this.angle = 0;
    this.isActive = false;
    this.setVisible(false);
  }

  getHitbox(): { x: number; y: number; radius: number } {
    return {
      x: this.x,
      y: this.y,
      radius: this.radius,
    };
  }
}
