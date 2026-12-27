import Phaser from 'phaser';
import { EnemyGenerator } from '../systems/EnemyGenerator.js';
import { WeaponSystem } from '../systems/WeaponSystem.js';
import { ProjectileEngine } from '../systems/ProjectileEngine.js';
import { ParticleManager } from '../systems/ParticleManager.js';
import { UpgradeManager } from '../systems/UpgradeManager.js';
import { Boss } from '../systems/Boss.js';
import { GameLoop } from '../utils/GameLoop.js';
import { Interpolator } from '../utils/Interpolator.js';
import { getDimension } from '../systems/Dimensions.js';
import { SaveSystem } from '../systems/SaveSystem.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
    this.gameLoop = new GameLoop(1000/60, 4, 80);
    this.interpolator = new Interpolator();
    this.save = new SaveSystem();
  }
  init(data) {
    this.profile = data.profile || { energy: 0, highestWave: 0, permanentDamage: 0, permanentSpeed: 0 };
    this.dimensionIndex = 0;
    this.dimension = getDimension(0);
  }
  create() {
    this.cameras.main.setBackgroundColor(this.dimension.bg);
    this.drawBackground();
    this.player = this.physics.add.sprite(180, 360, null);
    this.player.body.setSize(96, 64);
    this.player.body.setImmovable(true);
    this.drawPlayer();
    this.player.setTexture('player');
    this.physics.world.setBounds(0, 0, 1280, 720);
    this.enemies = this.physics.add.group();
    this.projectiles = this.physics.add.group();
    this.enemyGen = new EnemyGenerator(this);
    this.projectileEngine = new ProjectileEngine(this, this.projectiles);
    this.weapons = new WeaponSystem(this);
    this.particles = new ParticleManager(this);
    this.upgrades = new UpgradeManager(this);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,S,A,D,SPACE,ESC');
    this.touchStartY = null;
    this.playerSpeed = 340 * (1 + (this.profile.permanentSpeed || 0));
    this.fireDelay = 450;
    this.damageMult = 1 + (this.profile.permanentDamage || 0);
    this.paused = false; this.boss = null;
    this.input.on('pointerdown', p => { this.touchStartY = p.y; });
    this.input.on('pointermove', p => {
      if (this.paused || this.touchStartY === null || !p.isDown) return;
      const delta = p.y - this.touchStartY;
      this.player.y = Phaser.Math.Clamp(this.player.y + delta * 0.8, 80, 640);
      this.touchStartY = p.y;
    });
    this.input.on('pointerup', () => { this.touchStartY = null; });
    this.input.keyboard.on('keydown-SPACE', () => this.cycleWeapon());
    this.input.keyboard.on('keydown-ESC', () => this.togglePause());
    this.wave = 1; this.enemiesAlive = 0; this.score = 0;
    this.spawnWave();
    this.physics.add.overlap(this.projectiles, this.enemies, this.hitEnemy, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.playerHit, null, this);
    this.dimText = this.add.text(640, 24, this.dimension.name, { font: 'bold 22px Arial', color: '#FFFFFF', stroke: '#000000', strokeThickness: 3 }).setOrigin(0.5);
    this.waveText = this.add.text(24, 24, `WAVE ${this.wave}`, { font: 'bold 26px Arial', color: '#00D4FF', stroke: '#000000', strokeThickness: 3 });
    this.scoreText = this.add.text(24, 58, `ENERGY: ${this.score}`, { font: 'bold 22px Arial', color: '#FF5C00', stroke: '#000000', strokeThickness: 3 });
    this.weaponText = this.add.text(24, 92, 'WEAPON: PLASMA', { font: 'bold 18px Arial', color: '#B8C0CC', stroke: '#000000', strokeThickness: 2 });
    this.versionText = this.add.text(24, 680, 'v0.3 - DODGE', { font: '12px Arial', color: '#666666' });
    this.pauseText = this.add.text(640, 360, 'PAUSED', { font: 'bold 52px Arial', color: '#00D4FF', stroke: '#000000', strokeThickness: 6 }).setOrigin(0.5).setVisible(false);
    const endBtn = this.add.text(1256, 24, 'END RUN', { font: 'bold 16px Arial', color: '#FF5C00', backgroundColor: '#1A2332', padding: { x: 10, y: 6 }, stroke: '#000000', strokeThickness: 1 }).setOrigin(1, 0).setInteractive();
    endBtn.on('pointerdown', () => this.endRun());
    this.time.addEvent({ delay: this.fireDelay, callback: this.autoFire, callbackScope: this, loop: true });
  }
  drawBackground() {
    const bg = this.add.graphics();
    bg.fillStyle(this.dimension.bg); bg.fillRect(0, 0, 1280, 720);
    bg.lineStyle(1, this.dimension.accent || 0x00D4FF, 0.06);
    for (let x = 0; x < 1280; x += 80) bg.lineBetween(x, 0, x, 720);
    for (let y = 0; y < 720; y += 80) bg.lineBetween(0, y, 1280, y);
    bg.fillStyle(0x000000, 0.35); bg.fillRect(0, 0, 220, 720);
    bg.lineStyle(2, 0x00D4FF, 0.3); bg.lineBetween(220, 0, 220, 720);
    bg.generateTexture('bg_layer', 1280, 720); bg.destroy();
    this.add.image(0, 0, 'bg_layer').setOrigin(0);
  }
  drawPlayer() {
    const g = this.add.graphics();
    g.fillStyle(0x1A2332); g.fillRoundedRect(4, 8, 88, 48, 10);
    g.fillStyle(0x2A3A4A); g.fillRoundedRect(10, 12, 76, 40, 8);
    g.fillStyle(0x00D4FF); g.fillRoundedRect(20, 20, 52, 24, 5);
    g.fillStyle(0x66EEFF); g.fillRoundedRect(28, 26, 36, 12, 3);
    g.fillStyle(0xFF5C00); g.fillCircle(22, 32, 5); g.fillCircle(74, 32, 5);
    g.fillStyle(0xFFAA44); g.fillCircle(22, 32, 2); g.fillCircle(74, 32, 2);
    g.fillStyle(0x00D4FF); g.fillTriangle(92, 16, 92, 48, 100, 32);
    g.lineStyle(2, 0x00D4FF, 0.8); g.strokeRoundedRect(4, 8, 88, 48, 10);
    g.generateTexture('player', 104, 64); g.destroy();
  }
  togglePause() { this.paused = !this.paused; this.pauseText.setVisible(this.paused); this.paused ? this.physics.pause() : this.physics.resume(); }
  cycleWeapon() { if (!this.paused) this.weaponText.setText(`WEAPON: ${this.weapons.cycle().toUpperCase()}`); }
  spawnWave() {
    if (this.wave % 5 === 0) { this.spawnBoss(); return; }
    const count = 4 + Math.floor(this.wave * 1.4);
    for (let i = 0; i < count; i++) {
      this.time.delayedCall(i * 400, () => {
        if (this.paused) return;
        const e = this.enemyGen.create(null, this.wave, Phaser.Math.Between(900, 1280), Phaser.Math.Between(100, 620));
        this.enemies.add(e); this.enemiesAlive++;
      });
    }
  }
  spawnBoss() {
    this.boss = new Boss(this, 1000, 360); this.enemiesAlive = 1;
    this.physics.add.overlap(this.projectiles, this.boss.sprite, (proj) => this.hitBoss(proj), null, this);
  }
  autoFire() {
    if (this.paused) return;
    const target = this.getNearestEnemy();
    if (target) this.weapons.fire(this.player.x + 50, this.player.y, target);
  }
  getNearestEnemy() {
    if (this.boss && this.boss.sprite.active) return this.boss.sprite;
    let nearest = null, minD = Infinity;
    this.enemies.getChildren().forEach(e => {
      if (!e.active) return;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, e.x, e.y);
      if (d < minD) { minD = d; nearest = e; }
    });
    return nearest;
  }
  hitEnemy(proj, enemy) {
    if (!proj.active || this.paused) return;
    const shouldDestroy = this.projectileEngine.onHit(proj, enemy);
    const result = this.enemyGen.damage(enemy, (proj.damage || 20) * this.damageMult, proj.flags || {});
    if (result.effectiveCounter && this.particles) this.particles.energyBurst(enemy.x, enemy.y);
    if (result.killed) this.handleEnemyDeath(enemy);
    if (shouldDestroy) this.projectileEngine.release(proj);
  }
  hitBoss(proj) {
    if (!this.boss || !proj.active) return;
    proj.destroy();
    if (this.boss.damage(30 * this.damageMult)) {
      this.boss = null; this.enemiesAlive = 0; this.score += 100;
      this.scoreText.setText(`ENERGY: ${this.score}`);
      this.showUpgrades();
    }
  }
  playerHit(player, enemy) {
    if (!this.paused) {
      this.cameras.main.shake(150, 0.015);
      this.handleEnemyDeath(enemy);
    }
  }
  handleEnemyDeath(enemy) {
    const res = this.enemyGen.onDeath(enemy);
    if (this.particles) this.particles.explode(enemy.x, enemy.y);
    if (res.spawns) res.spawns.forEach(c => { this.enemies.add(c); this.enemiesAlive++; });
    enemy.destroy(); this.enemiesAlive--; this.score += enemy.scoreValue || 10;
    this.scoreText.setText(`ENERGY: ${this.score}`);
    if (this.enemiesAlive <= 0 && !this.boss) this.showUpgrades();
  }
  showUpgrades() {
    this.paused = true; this.physics.pause();
    const choices = this.upgrades.getRandomUpgrades(3);
    const texts = [];
    choices.forEach((up, i) => {
      const t = this.add.text(320 + i * 320, 340, `${up.name}\n${up.desc}`, {
        font: 'bold 18px Arial', color: '#00D4FF', align: 'center', backgroundColor: '#0D1117', padding: { x: 16, y: 12 }, stroke: '#000000', strokeThickness: 2
      }).setOrigin(0.5).setInteractive();
      t.on('pointerdown', () => {
        this.upgrades.apply(up);
        texts.forEach(tt => tt.destroy());
        this.paused = false; this.physics.resume();
        this.wave++; this.waveText.setText(`WAVE ${this.wave}`);
        if (this.wave % 10 === 1 && this.wave > 1) {
          this.dimensionIndex = Math.min(4, this.dimensionIndex + 1);
          this.dimension = getDimension(this.dimensionIndex);
          this.cameras.main.setBackgroundColor(this.dimension.bg);
          if (this.dimText) this.dimText.setText(this.dimension.name);
        }
        this.time.delayedCall(800, () => this.spawnWave());
      });
      texts.push(t);
    });
  }
  async endRun() {
    try {
      const profile = await this.save.load();
      profile.energy = (profile.energy || 0) + Math.floor(this.score);
      profile.runs = (profile.runs || 0) + 1;
      profile.highestWave = Math.max(profile.highestWave || 0, this.wave);
      await this.save.save(profile);
    } catch (e) {}
    this.scene.start('HubScene');
  }
  update(time, delta) {
    if (this.paused) return;
    // Vertical movement (dodge)
    if (this.cursors.up.isDown || this.keys.W.isDown) this.player.setVelocityY(-this.playerSpeed);
    else if (this.cursors.down.isDown || this.keys.S.isDown) this.player.setVelocityY(this.playerSpeed);
    else if (this.touchStartY === null) this.player.setVelocityY(0);
    this.player.setVelocityX(0);
    this.player.x = 180;

    // Keep enemies moving toward the player
    this.enemies.getChildren().forEach(e => {
      if (!e.active) return;
      const dx = this.player.x - e.x;
      const dy = (this.player.y - e.y) * 0.4;
      const len = Math.hypot(dx, dy) || 1;
      const spd = e.speed || 90;
      e.setVelocity((dx / len) * spd, (dy / len) * spd);
    });

    const steps = this.gameLoop.step(delta);
    for (const step of steps) {
      this.enemies.getChildren().forEach(e => { if (e.active) this.enemyGen.updateAbilities(e, step); });
      if (this.boss && this.boss.sprite.active) this.boss.update(step, this.player);
      if (this.projectileEngine) this.projectileEngine.update(step, this.enemies);
      this.enemies.getChildren().forEach(e => {
        if (e.x < -80) { e.destroy(); this.enemiesAlive--; }
      });
    }
  }
}
