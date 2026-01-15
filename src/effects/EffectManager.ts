import Phaser from 'phaser';

export class EffectManager {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  // ダメージを受けた時の白フラッシュ
  damageFlash(target: Phaser.GameObjects.Graphics | Phaser.GameObjects.Arc): void {
    const originalAlpha = target.alpha;
    target.setAlpha(0.3);
    this.scene.time.delayedCall(50, () => {
      target.setAlpha(originalAlpha);
    });
  }

  // ヒット時のシェイク
  hitShake(target: Phaser.GameObjects.GameObject & { x: number }): void {
    const originalX = target.x;
    this.scene.tweens.add({
      targets: target,
      x: originalX + 8,
      duration: 30,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        target.x = originalX;
      },
    });
  }

  // 攻撃ヒット時のパーティクル
  hitParticle(x: number, y: number, color: number = 0xffffff): void {
    const count = Phaser.Math.Between(6, 12);

    for (let i = 0; i < count; i++) {
      const particle = this.scene.add.circle(x, y, Phaser.Math.Between(4, 10), color);
      particle.setAlpha(1);

      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const speed = Phaser.Math.Between(100, 250);
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;

      this.scene.tweens.add({
        targets: particle,
        x: x + vx * 0.3,
        y: y + vy * 0.3,
        alpha: 0,
        scale: 0,
        duration: Phaser.Math.Between(200, 400),
        ease: 'Power2',
        onComplete: () => {
          particle.destroy();
        },
      });
    }
  }

  // 死亡時のフェードアウト
  deathFade(target: Phaser.GameObjects.GameObject & { alpha: number; y: number }, onComplete?: () => void): void {
    this.scene.tweens.add({
      targets: target,
      alpha: 0,
      y: target.y + 30,
      duration: 400,
      ease: 'Power2',
      onComplete: () => {
        if (onComplete) onComplete();
      },
    });
  }

  // 画面シェイク
  screenShake(intensity: number = 5, duration: number = 100): void {
    this.scene.cameras.main.shake(duration, intensity / 1000);
  }

  // ノックバックエフェクト
  knockbackEffect(x: number, y: number): void {
    const ring = this.scene.add.circle(x, y, 10, 0xffff00, 0.6);
    this.scene.tweens.add({
      targets: ring,
      scale: 3,
      alpha: 0,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        ring.destroy();
      },
    });
  }
}
