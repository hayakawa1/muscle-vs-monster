import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/gameConfig';

export interface EnemyConfig {
  id: string;
  name: string;
  hp: number;
  speed: number;
  knockbackResist: number;
  damage: number;
  color: number;
  radius: number;
}

export class Enemy extends Phaser.GameObjects.Container {
  public config: EnemyConfig;
  public currentHp: number;
  public isDead: boolean = false;

  private body_circle: Phaser.GameObjects.Arc;
  private hpBar: Phaser.GameObjects.Graphics;
  private moveSpeed: number;

  constructor(scene: Phaser.Scene, x: number, y: number, config: EnemyConfig) {
    super(scene, x, y);
    this.config = config;
    this.currentHp = config.hp;
    this.moveSpeed = config.speed;

    // 本体（円）
    this.body_circle = scene.add.circle(0, 0, config.radius, config.color);
    this.body_circle.setStrokeStyle(3, 0x000000);
    this.add(this.body_circle);

    // 顔（目）
    const eyeOffsetX = config.radius * 0.3;
    const eyeY = -config.radius * 0.2;
    const leftEye = scene.add.circle(-eyeOffsetX, eyeY, 5, 0xffffff);
    const rightEye = scene.add.circle(eyeOffsetX, eyeY, 5, 0xffffff);
    const leftPupil = scene.add.circle(-eyeOffsetX - 2, eyeY, 2, 0x000000);
    const rightPupil = scene.add.circle(eyeOffsetX - 2, eyeY, 2, 0x000000);
    this.add([leftEye, rightEye, leftPupil, rightPupil]);

    // HPバー
    this.hpBar = scene.add.graphics();
    this.add(this.hpBar);
    this.updateHpBar();

    scene.add.existing(this);
  }

  private updateHpBar(): void {
    this.hpBar.clear();
    const barWidth = this.config.radius * 2;
    const barHeight = 6;
    const barY = -this.config.radius - 15;

    // 背景
    this.hpBar.fillStyle(0x333333);
    this.hpBar.fillRect(-barWidth / 2, barY, barWidth, barHeight);

    // HP
    const hpRatio = this.currentHp / this.config.hp;
    const hpColor = hpRatio > 0.5 ? 0x00ff00 : hpRatio > 0.25 ? 0xffff00 : 0xff0000;
    this.hpBar.fillStyle(hpColor);
    this.hpBar.fillRect(-barWidth / 2, barY, barWidth * hpRatio, barHeight);
  }

  update(delta: number, timeScale: number): void {
    if (this.isDead) return;

    // 左に移動
    this.x -= this.moveSpeed * (delta / 1000) * timeScale;
  }

  takeDamage(damage: number, knockbackForce: number): void {
    if (this.isDead) return;

    this.currentHp -= damage;
    this.updateHpBar();

    // ノックバック（耐性を考慮）
    const actualKnockback = knockbackForce * (1 - this.config.knockbackResist);
    this.x += actualKnockback * 0.5;

    if (this.currentHp <= 0) {
      this.isDead = true;
    }
  }

  getHitbox(): { x: number; y: number; radius: number } {
    return {
      x: this.x,
      y: this.y,
      radius: this.config.radius,
    };
  }

  hasReachedBase(): boolean {
    return this.x <= GAME_CONFIG.BASE_X + 50;
  }
}
