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
    this.add.rectangle(0, 0, 1280, 720, this.dimension.bg).setOrigin(0);
    this.player = this.physics.add.sprite(200, 500, null);
    this.player.body.setSize(48, 64);
    const g = this.add.graphics();
    g.fillStyle(0xB8C0CC); g.fillRect(-20, -30, 40, 60);
    g.fillStyle(0x00D4FF); g.fillRect(-15, -25, 30, 10);
    g.generateTexture('player', 48, 64); g.destroy();
    this.player.setTexture('player').setCollideWorldBounds(true);
    this.physics.world.setBounds(0, 0, 1280, 720);
    this.enemies = this.physics.add.group();
    this.projectiles = this.physics.add.group();
    this.enemyGen = new EnemyGenerator(this);
    this.projectileEngine = new ProjectileEngine(this, this.projectiles);
    this.weapons = new WeaponSystem(this);
    this.particles = new ParticleManager(this);
    this.upgrades = new UpgradeManager(this);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,SPACE,ESC');
    this.touchStartX = null;
    this.playerSpeed = 300 * (1 + (this.profile.permanentSpeed || 0));
    this.fireDelay = 800;
    this.damageMult = 1 + (this.profile.permanentDamage || 0);
    this.paused = false; this.boss = null;
    this.input.on('pointerdown', p => { this.touchStartX = p.x; });
    this.input.on('pointermove', p => {
      if (this.paused || this.touchStartX === null || !p.isDown) return;
      const delta = p.x - this.touchStartX;
      this.player.x = Phaser.Math.Clamp(this.player.x + delta * 0.5, 50, 1230);
      this.touchStartX = p.x;
    });
    this.input.on('pointerup', () => { this.touchStartX = null; });
    this.input.keyboard.on('keydown-SPACE', () => this.cycleWeapon());
    this.input.keyboard.on('keydown-ESC', () => this.togglePause());
    this.wave = 1; this.enemiesAlive = 0; this.score = 0;
    this.spawnWave();
    this.physics.add.overlap(this.projectiles, this.enemies, this.hitEnemy, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.playerHit, null, this);
    this.dimText = this.add.text(640, 20, this.dimension.name, { font: '20px monospace', color: '#FFFFFF' }).setOrigin(0.5);
    this.waveText = this.add.text(20, 20, `WAVE ${this.wave}`, { font: '24px monospace', color: '#00D4FF' });
    this.scoreText = this.add.text(20, 50, `ENERGY: ${this.score}`, { font: '20px monospace', color: '#FF5C00' });
    this.weaponText = this.add.text(20, 80, 'WEAPON: PLASMA', { font: '18px monospace', color: '#B8C0CC' });
    this.pauseText = this.add.text(640, 360, 'PAUSED', { font: '48px monospace', color: '#00D4FF' }).setOrigin(0.5).setVisible(false);
    const endBtn = this.add.text(1180, 30, 'END RUN', { font: '16px monospace', color: '#FF5C00', backgroundColor: '#1A2332', padding: { x: 8, y: 4 } }).setOrigin(1, 0).setInteractive();
    endBtn.on('pointerdown', () => this.endRun());
    this.time.addEvent({ delay: this.fireDelay, callback: this.autoFire, callbackScope: this, loop: true });
  }
  togglePause() { this.paused = !this.paused; this.pauseText.setVisible(this.paused); this.paused ? this.physics.pause() : this.physics.resume(); }
  cycleWeapon() { if (!this.paused) this.weaponText.setText(`WEAPON: ${this.weapons.cycle().toUpperCase()}`); }
  spawnWave() {
    if (this.wave % 5 === 0) { this.spawnBoss(); return; }
    const count = 3 + Math.floor(this.wave * 1.2);
    for (let i = 0; i < count; i++) {
      this.time.delayedCall(i * 500, () => {
        const e = this.enemyGen.create(null, this.wave, Phaser.Math.Between(850, 1250), Phaser.Math.Between(280, 560));
        this.enemies.add(e); this.enemiesAlive++;
      });
    }
  }
  spawnBoss() {
    this.boss = new Boss(this, 1000, 400); this.enemiesAlive = 1;
    this.physics.add.overlap(this.projectiles, this.boss.sprite, (proj) => this.hitBoss(proj), null, this);
  }
  autoFire() {
    if (this.paused) return;
    const target = this.getNearestEnemy();
    if (target) this.weapons.fire(this.player.x + 30, this.player.y, target);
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
  playerHit(player, enemy) { if (!this.paused) { this.cameras.main.shake(120, 0.012); this.handleEnemyDeath(enemy); } }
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
      const t = this.add.text(400 + i * 200, 340, `${up.name}\n${up.desc}`, {
        font: '16px monospace', color: '#00D4FF', align: 'center', backgroundColor: '#0D1117', padding: { x: 8, y: 8 }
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
    if (this.cursors.left.isDown || this.keys.A.isDown) this.player.setVelocityX(-this.playerSpeed);
    else if (this.cursors.right.isDown || this.keys.D.isDown) this.player.setVelocityX(this.playerSpeed);
    else if (this.touchStartX === null) this.player.setVelocityX(0);
    const steps = this.gameLoop.step(delta);
    for (const step of steps) {
      this.enemies.getChildren().forEach(e => { if (e.active) this.enemyGen.updateAbilities(e, step); });
      if (this.boss && this.boss.sprite.active) this.boss.update(step, this.player);
      if (this.projectileEngine) this.projectileEngine.update(step, this.enemies);
      this.enemies.getChildren().forEach(e => { if (e.x < -100) { e.destroy(); this.enemiesAlive--; } });
    }
  }
}
