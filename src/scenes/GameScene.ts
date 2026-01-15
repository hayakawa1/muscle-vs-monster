import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, GAME_CONFIG, ENEMY_TYPES, WAVES } from '../config/gameConfig';
import { Enemy, EnemyConfig } from '../objects/Enemy';
import { Projectile } from '../objects/Projectile';
import { EffectManager } from '../effects/EffectManager';

export class GameScene extends Phaser.Scene {
  // ゲーム状態
  private baseHp: number = GAME_CONFIG.BASE_HP;
  private currentWave: number = 0;
  private isGameOver: boolean = false;
  private timeScale: number = 1;

  // オブジェクト
  private enemies: Enemy[] = [];
  private projectile!: Projectile;
  private effectManager!: EffectManager;

  // 砲台・照準
  private cannonX: number = GAME_CONFIG.CANNON_X;
  private cannonY: number = GAME_CONFIG.CANNON_Y;
  private isDragging: boolean = false;
  private dragX: number = 0;
  private dragY: number = 0;

  // グラフィックス
  private slingGraphics!: Phaser.GameObjects.Graphics;
  private cannonGraphics!: Phaser.GameObjects.Graphics;
  private trajectoryGraphics!: Phaser.GameObjects.Graphics;

  // UI
  private hpText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;

  // ウェーブ管理
  private waveEnemiesSpawned: number = 0;
  private waveEnemiesTotal: number = 0;
  private spawnTimer: number = 0;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    this.resetState();
    this.effectManager = new EffectManager(this);

    this.createBackground();
    this.createCannon();
    this.createUI();
    this.createProjectile();
    this.setupInput();
    this.startWave(0);

    this.cameras.main.fadeIn(300);
  }

  private resetState(): void {
    this.baseHp = GAME_CONFIG.BASE_HP;
    this.currentWave = 0;
    this.isGameOver = false;
    this.timeScale = 1;
    this.enemies = [];
    this.isDragging = false;
    this.waveEnemiesSpawned = 0;
    this.waveEnemiesTotal = 0;
    this.spawnTimer = 0;
  }

  private createBackground(): void {
    // 空（グラデーション的に）
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x87CEEB);

    // 地面
    this.add.rectangle(GAME_WIDTH / 2, GAME_CONFIG.GROUND_Y + 85, GAME_WIDTH, 170, 0x8B4513);
    this.add.rectangle(GAME_WIDTH / 2, GAME_CONFIG.GROUND_Y + 10, GAME_WIDTH, 20, 0x228B22);

    // 拠点（左側の城）
    this.drawBase();
  }

  private drawBase(): void {
    const baseX = GAME_CONFIG.BASE_X;
    const baseY = GAME_CONFIG.GROUND_Y - 60;

    // 城本体
    const castle = this.add.graphics();
    castle.fillStyle(0x4a4a4a);
    castle.fillRect(baseX - 40, baseY - 60, 80, 120);

    // 屋根
    castle.fillStyle(0x8B0000);
    castle.beginPath();
    castle.moveTo(baseX - 50, baseY - 60);
    castle.lineTo(baseX, baseY - 100);
    castle.lineTo(baseX + 50, baseY - 60);
    castle.closePath();
    castle.fillPath();

    // 窓
    castle.fillStyle(0xFFFF00);
    castle.fillRect(baseX - 15, baseY - 40, 30, 30);
  }

  private createCannon(): void {
    this.cannonGraphics = this.add.graphics();
    this.slingGraphics = this.add.graphics();
    this.trajectoryGraphics = this.add.graphics();

    this.drawCannon();
  }

  private drawCannon(): void {
    const g = this.cannonGraphics;
    g.clear();

    // 砲台の台座
    g.fillStyle(0x654321);
    g.fillRect(this.cannonX - 40, this.cannonY, 80, 40);

    // マッチョキャラ（簡略化）
    g.fillStyle(0xFFDBB4); // 肌色
    g.fillCircle(this.cannonX, this.cannonY - 30, 25); // 頭

    g.fillStyle(0xFF4444);
    g.fillRect(this.cannonX - 25, this.cannonY - 5, 50, 50); // 胴体

    // 腕
    g.fillStyle(0xFFDBB4);
    g.fillRect(this.cannonX + 20, this.cannonY - 5, 40, 15); // 右腕
  }

  private createUI(): void {
    // HP表示
    this.hpText = this.add.text(20, 20, `拠点HP: ${this.baseHp}`, {
      fontSize: '28px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    });

    // ウェーブ表示
    this.waveText = this.add.text(GAME_WIDTH - 20, 20, `Wave: 1/${WAVES.length}`, {
      fontSize: '28px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    });
    this.waveText.setOrigin(1, 0);
  }

  private createProjectile(): void {
    this.projectile = new Projectile(this, this.cannonX + 50, this.cannonY - 20);
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.isGameOver || this.projectile.isActive) return;

      const dist = Phaser.Math.Distance.Between(
        pointer.x, pointer.y,
        this.cannonX + 50, this.cannonY - 20
      );

      if (dist < 80) {
        this.isDragging = true;
        this.timeScale = GAME_CONFIG.SLOW_SCALE;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging) return;

      this.dragX = pointer.x;
      this.dragY = pointer.y;
      this.drawSlingAndTrajectory();
    });

    this.input.on('pointerup', () => {
      if (!this.isDragging) return;

      this.isDragging = false;
      this.timeScale = 1;
      this.slingGraphics.clear();
      this.trajectoryGraphics.clear();

      this.launchProjectile();
    });
  }

  private drawSlingAndTrajectory(): void {
    const originX = this.cannonX + 50;
    const originY = this.cannonY - 20;

    let dx = originX - this.dragX;
    let dy = originY - this.dragY;
    let dist = Math.sqrt(dx * dx + dy * dy);

    // 最大引き距離制限
    if (dist > GAME_CONFIG.SLING.pullMax) {
      const ratio = GAME_CONFIG.SLING.pullMax / dist;
      dx *= ratio;
      dy *= ratio;
      dist = GAME_CONFIG.SLING.pullMax;
    }

    // ゴムバンド描画
    const sg = this.slingGraphics;
    sg.clear();

    const powerRatio = dist / GAME_CONFIG.SLING.pullMax;
    const color = Phaser.Display.Color.Interpolate.ColorWithColor(
      { r: 100, g: 100, b: 100, a: 255 },
      { r: 255, g: 50, b: 50, a: 255 },
      100,
      powerRatio * 100
    );
    const lineColor = Phaser.Display.Color.GetColor(color.r, color.g, color.b);

    sg.lineStyle(4, lineColor);
    sg.beginPath();
    sg.moveTo(originX, originY);
    sg.lineTo(originX - dx, originY - dy);
    sg.strokePath();

    // 弾の仮位置
    sg.fillStyle(0xff69b4, 0.5);
    sg.fillCircle(originX - dx, originY - dy, GAME_CONFIG.PROJECTILE.radius);

    // 弾道予測
    this.drawTrajectory(originX, originY, dx, dy, dist);
  }

  private drawTrajectory(originX: number, originY: number, dx: number, dy: number, dist: number): void {
    const tg = this.trajectoryGraphics;
    tg.clear();

    const power = dist * GAME_CONFIG.SLING.launchPower;
    const angle = Math.atan2(dy, dx);
    let vx = Math.cos(angle) * power * 60;
    let vy = Math.sin(angle) * power * 60;

    let px = originX;
    let py = originY;
    const gravity = 800;

    tg.fillStyle(0xffffff, 0.6);

    for (let i = 0; i < 40; i++) {
      vx *= 0.995;
      vy += gravity * 0.016;
      px += vx * 0.016;
      py += vy * 0.016;

      if (py > GAME_CONFIG.GROUND_Y + 50) break;
      if (px > GAME_WIDTH) break;

      if (i % 2 === 0) {
        tg.fillCircle(px, py, 4);
      }
    }
  }

  private launchProjectile(): void {
    const originX = this.cannonX + 50;
    const originY = this.cannonY - 20;

    let dx = originX - this.dragX;
    let dy = originY - this.dragY;
    let dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 20) return; // 最小引き距離

    if (dist > GAME_CONFIG.SLING.pullMax) {
      const ratio = GAME_CONFIG.SLING.pullMax / dist;
      dx *= ratio;
      dy *= ratio;
      dist = GAME_CONFIG.SLING.pullMax;
    }

    const power = dist * GAME_CONFIG.SLING.launchPower;
    const angle = Math.atan2(dy, dx);
    const vx = Math.cos(angle) * power * 1200;
    const vy = Math.sin(angle) * power * 1200;

    this.projectile.x = originX;
    this.projectile.y = originY;
    this.projectile.launch(vx, vy);
  }

  private startWave(waveIndex: number): void {
    if (waveIndex >= WAVES.length) {
      this.victory();
      return;
    }

    this.currentWave = waveIndex;
    this.waveEnemiesSpawned = 0;
    this.spawnTimer = 0;

    // このウェーブの敵総数を計算
    const wave = WAVES[waveIndex];
    this.waveEnemiesTotal = wave.enemies.reduce((sum, e) => sum + e.count, 0);

    this.waveText.setText(`Wave: ${waveIndex + 1}/${WAVES.length}`);
  }

  private spawnEnemy(typeId: string): void {
    const config = ENEMY_TYPES[typeId as keyof typeof ENEMY_TYPES] as EnemyConfig;
    const y = GAME_CONFIG.GROUND_Y - config.radius;
    const enemy = new Enemy(this, GAME_CONFIG.ENEMY_SPAWN_X, y, config);
    this.enemies.push(enemy);
  }

  update(_time: number, delta: number): void {
    if (this.isGameOver) return;

    // ウェーブの敵スポーン
    this.updateWaveSpawning(delta);

    // 敵の更新
    this.updateEnemies(delta);

    // 弾の更新
    this.updateProjectile(delta);

    // 衝突判定
    this.checkCollisions();

    // 弾が非アクティブになったらリセット
    if (!this.projectile.isActive && !this.isDragging) {
      this.projectile.reset(this.cannonX + 50, this.cannonY - 20);
    }

    // ウェーブクリア判定
    this.checkWaveClear();
  }

  private updateWaveSpawning(delta: number): void {
    if (this.waveEnemiesSpawned >= this.waveEnemiesTotal) return;

    this.spawnTimer += delta * this.timeScale;

    const wave = WAVES[this.currentWave];
    let totalSpawned = 0;

    for (const enemyGroup of wave.enemies) {
      const groupStart = totalSpawned;
      const groupEnd = totalSpawned + enemyGroup.count;

      if (this.waveEnemiesSpawned >= groupStart && this.waveEnemiesSpawned < groupEnd) {
        const indexInGroup = this.waveEnemiesSpawned - groupStart;
        const spawnTime = indexInGroup * enemyGroup.interval;

        if (this.spawnTimer >= spawnTime) {
          this.spawnEnemy(enemyGroup.type);
          this.waveEnemiesSpawned++;
          return;
        }
      }

      totalSpawned = groupEnd;
    }
  }

  private updateEnemies(delta: number): void {
    for (const enemy of this.enemies) {
      if (!enemy.isDead) {
        enemy.update(delta, this.timeScale);

        // 拠点到達
        if (enemy.hasReachedBase()) {
          this.baseHp -= enemy.config.damage;
          this.hpText.setText(`拠点HP: ${this.baseHp}`);
          enemy.isDead = true;
          this.effectManager.screenShake(10, 200);

          if (this.baseHp <= 0) {
            this.gameOver();
          }
        }
      }
    }

    // 死んだ敵を削除
    this.enemies = this.enemies.filter(e => {
      if (e.isDead) {
        this.effectManager.deathFade(e, () => e.destroy());
        return false;
      }
      return true;
    });
  }

  private updateProjectile(delta: number): void {
    if (this.projectile.isActive) {
      this.projectile.update(delta, this.timeScale, 800);
    }
  }

  private checkCollisions(): void {
    if (!this.projectile.isActive) return;

    const projHit = this.projectile.getHitbox();

    for (const enemy of this.enemies) {
      if (enemy.isDead) continue;

      const enemyHit = enemy.getHitbox();
      const dist = Phaser.Math.Distance.Between(projHit.x, projHit.y, enemyHit.x, enemyHit.y);

      if (dist < projHit.radius + enemyHit.radius) {
        // ヒット！
        enemy.takeDamage(this.projectile.damage, this.projectile.knockback);

        this.effectManager.hitParticle(enemyHit.x, enemyHit.y, enemy.config.color);
        this.effectManager.hitShake(enemy);
        this.effectManager.knockbackEffect(enemyHit.x, enemyHit.y);

        this.projectile.deactivate();
        return;
      }
    }
  }

  private checkWaveClear(): void {
    // すべてスポーン済み && 敵がいない
    if (
      this.waveEnemiesSpawned >= this.waveEnemiesTotal &&
      this.enemies.length === 0
    ) {
      this.time.delayedCall(1000, () => {
        this.startWave(this.currentWave + 1);
      });
      // 重複呼び出し防止
      this.waveEnemiesTotal = 999;
    }
  }

  private victory(): void {
    this.isGameOver = true;
    this.cameras.main.fadeOut(500);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('ResultScene', { victory: true, wave: this.currentWave + 1 });
    });
  }

  private gameOver(): void {
    this.isGameOver = true;
    this.cameras.main.fadeOut(500);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('ResultScene', { victory: false, wave: this.currentWave + 1 });
    });
  }
}
