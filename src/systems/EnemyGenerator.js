export const ENEMY_ARCHETYPES = { INFANTRY: 'infantry', SKIRMISHER: 'skirmisher', ARMORED: 'armored', FLYER: 'flyer' };
export const ABILITY_MODIFIERS = { SHIELDED: 'shielded', REGENERATING: 'regenerating', SPLITTER: 'splitter', PHASE: 'phase', HASTE: 'haste', PLATED: 'plated' };
export class EnemyGenerator {
  constructor(scene) { this.scene = scene; this.textureCache = new Map(); }
  create(archetype = null, wave = 1, x = 1000, y = 400) {
    const type = archetype || Phaser.Math.RND.pick(Object.values(ENEMY_ARCHETYPES));
    const enemy = this.scene.physics.add.sprite(x, y, null);
    enemy.enemyType = type;
    enemy.health = 30 + wave * 8; enemy.maxHealth = enemy.health;
    enemy.damage = 10; enemy.speed = 80 + wave * 5; enemy.scoreValue = 10;
    enemy.modifiers = Math.random() < 0.3 ? [Phaser.Math.RND.pick(Object.values(ABILITY_MODIFIERS))] : [];
    enemy.shield = enemy.modifiers.includes('shielded') ? Math.floor(enemy.maxHealth * 0.5) : 0;
    enemy.body.setSize(48, 56);
    this.drawEnemy(enemy);
    enemy.setVelocityX(-enemy.speed);
    return enemy;
  }
  drawEnemy(sprite) {
    const key = `enemy_${sprite.enemyType}`;
    if (!this.scene.textures.exists(key)) {
      const g = this.scene.add.graphics();
      const type = sprite.enemyType;
      if (type === 'infantry') {
        g.fillStyle(0x4A1A7A); g.fillRoundedRect(8, 8, 32, 48, 6);
        g.fillStyle(0x7B2CBF); g.fillRoundedRect(12, 12, 24, 36, 4);
        g.fillStyle(0xFF5C00); g.fillCircle(24, 22, 7);
        g.fillStyle(0xFFAA00); g.fillCircle(24, 22, 3);
        g.lineStyle(2, 0x00D4FF, 0.6); g.strokeRoundedRect(10, 10, 28, 44, 5);
      } else if (type === 'skirmisher') {
        g.fillStyle(0x5A2080); g.fillTriangle(24, 6, 8, 48, 40, 48);
        g.fillStyle(0x7B2CBF); g.fillTriangle(24, 14, 14, 44, 34, 44);
        g.fillStyle(0xFF5C00); g.fillCircle(24, 28, 5);
        g.lineStyle(1.5, 0x39FF14, 0.5); g.strokeTriangle(24, 6, 8, 48, 40, 48);
      } else if (type === 'armored') {
        g.fillStyle(0x3A1560); g.fillRoundedRect(4, 10, 40, 42, 8);
        g.fillStyle(0x6A28A0); g.fillRoundedRect(8, 14, 32, 34, 6);
        g.fillStyle(0xFF5C00); g.fillRect(14, 20, 20, 8);
        g.fillStyle(0xB8C0CC); g.fillRect(6, 16, 6, 28); g.fillRect(36, 16, 6, 28);
        g.lineStyle(2, 0x00D4FF, 0.4); g.strokeRoundedRect(4, 10, 40, 42, 8);
      } else {
        g.fillStyle(0x4A1A7A); g.fillEllipse(24, 28, 44, 20);
        g.fillStyle(0x7B2CBF); g.fillEllipse(24, 26, 28, 12);
        g.fillStyle(0xFF5C00); g.fillCircle(24, 26, 5);
        g.fillStyle(0x5A2080, 0.8); g.fillTriangle(4, 26, 16, 14, 16, 38);
        g.fillTriangle(44, 26, 32, 14, 32, 38);
        g.lineStyle(1.5, 0x00D4FF, 0.5); g.strokeEllipse(24, 28, 44, 20);
      }
      g.generateTexture(key, 48, 56); g.destroy();
    }
    sprite.setTexture(key);
  }
  damage(enemy, amount, flags = {}) {
    if (!enemy || !enemy.active) return { killed: false };
    let dmg = amount;
    if (enemy.shield > 0 && !flags.pierceShield) {
      const abs = Math.min(enemy.shield, dmg); enemy.shield -= abs; dmg -= abs;
    }
    if (flags.armorPierce && enemy.modifiers.includes('plated')) dmg *= 1.2;
    enemy.health -= dmg;
    enemy.setTint(0xFFFFFF);
    this.scene.time.delayedCall(80, () => { if (enemy.active) enemy.clearTint(); });
    return { killed: enemy.health <= 0, effectiveCounter: !!(flags.pierceShield || flags.slow) };
  }
  updateAbilities(enemy, delta) {
    if (!enemy || !enemy.active) return;
    if (enemy.modifiers.includes('regenerating') && enemy.health < enemy.maxHealth) {
      enemy.health = Math.min(enemy.maxHealth, enemy.health + 0.5);
    }
  }
  onDeath(enemy) {
    const results = { spawns: [], explosion: false };
    if (enemy.modifiers.includes('splitter') && !enemy.splitSuppressed) {
      for (let i = 0; i < 2; i++) {
        const child = this.create(enemy.enemyType, 1, enemy.x + (i ? 20 : -20), enemy.y);
        child.health = Math.floor(enemy.maxHealth * 0.35); child.maxHealth = child.health;
        child.modifiers = []; child.setScale(0.7);
        results.spawns.push(child);
      }
    }
    return results;
  }
}
