export const ENEMY_ARCHETYPES = { INFANTRY: 'infantry', SKIRMISHER: 'skirmisher', ARMORED: 'armored', FLYER: 'flyer' };
export const ABILITY_MODIFIERS = { SHIELDED: 'shielded', REGENERATING: 'regenerating', SPLITTER: 'splitter', PHASE: 'phase', HASTE: 'haste', PLATED: 'plated' };
export class EnemyGenerator {
  constructor(scene) { this.scene = scene; }
  create(archetype = null, wave = 1, x = 1100, y = 360) {
    const type = archetype || Phaser.Math.RND.pick(Object.values(ENEMY_ARCHETYPES));
    const enemy = this.scene.physics.add.sprite(x, y, null);
    enemy.enemyType = type;
    enemy.health = 28 + wave * 7; enemy.maxHealth = enemy.health;
    enemy.damage = 10; enemy.speed = 70 + wave * 6; enemy.scoreValue = 10;
    enemy.modifiers = Math.random() < 0.25 ? [Phaser.Math.RND.pick(Object.values(ABILITY_MODIFIERS))] : [];
    enemy.shield = enemy.modifiers.includes('shielded') ? Math.floor(enemy.maxHealth * 0.5) : 0;
    enemy.body.setSize(52, 60);
    this.drawEnemy(enemy);
    return enemy;
  }
  drawEnemy(sprite) {
    const key = `enemy_${sprite.enemyType}_v2`;
    if (!this.scene.textures.exists(key)) {
      const g = this.scene.add.graphics();
      const type = sprite.enemyType;
      if (type === 'infantry') {
        g.fillStyle(0x5A28A0); g.fillRoundedRect(10, 6, 36, 52, 8);
        g.fillStyle(0x7B2CBF); g.fillRoundedRect(14, 10, 28, 40, 5);
        g.fillStyle(0xFF5C00); g.fillCircle(28, 24, 8);
        g.fillStyle(0xFFDD44); g.fillCircle(28, 24, 4);
        g.lineStyle(2, 0xFF5C00, 0.7); g.strokeRoundedRect(10, 6, 36, 52, 8);
      } else if (type === 'skirmisher') {
        g.fillStyle(0x6A30B0); g.fillTriangle(28, 4, 6, 56, 50, 56);
        g.fillStyle(0x8A40D0); g.fillTriangle(28, 16, 14, 50, 42, 50);
        g.fillStyle(0xFF5C00); g.fillCircle(28, 32, 6);
        g.lineStyle(2, 0x39FF14, 0.6); g.strokeTriangle(28, 4, 6, 56, 50, 56);
      } else if (type === 'armored') {
        g.fillStyle(0x4A1860); g.fillRoundedRect(4, 8, 48, 48, 10);
        g.fillStyle(0x6A28A0); g.fillRoundedRect(8, 12, 40, 40, 7);
        g.fillStyle(0xFF5C00); g.fillRect(16, 22, 24, 10);
        g.fillStyle(0xB8C0CC); g.fillRect(6, 16, 8, 32); g.fillRect(42, 16, 8, 32);
        g.lineStyle(2, 0x00D4FF, 0.5); g.strokeRoundedRect(4, 8, 48, 48, 10);
      } else {
        g.fillStyle(0x5A28A0); g.fillEllipse(28, 30, 50, 24);
        g.fillStyle(0x7B2CBF); g.fillEllipse(28, 28, 32, 14);
        g.fillStyle(0xFF5C00); g.fillCircle(28, 28, 6);
        g.fillStyle(0x4A1860); g.fillTriangle(2, 28, 16, 12, 16, 44);
        g.fillTriangle(54, 28, 40, 12, 40, 44);
        g.lineStyle(2, 0x00D4FF, 0.6); g.strokeEllipse(28, 30, 50, 24);
      }
      g.generateTexture(key, 56, 64); g.destroy();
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
    this.scene.time.delayedCall(60, () => { if (enemy.active) enemy.clearTint(); });
    return { killed: enemy.health <= 0, effectiveCounter: !!(flags.pierceShield || flags.slow) };
  }
  updateAbilities(enemy, delta) {
    if (!enemy || !enemy.active) return;
    if (enemy.modifiers.includes('regenerating') && enemy.health < enemy.maxHealth) {
      enemy.health = Math.min(enemy.maxHealth, enemy.health + 0.4);
    }
  }
  onDeath(enemy) {
    const results = { spawns: [] };
    if (enemy.modifiers.includes('splitter') && !enemy.splitSuppressed) {
      for (let i = 0; i < 2; i++) {
        const child = this.create(enemy.enemyType, 1, enemy.x + (i ? 24 : -24), enemy.y);
        child.health = Math.floor(enemy.maxHealth * 0.3); child.maxHealth = child.health;
        child.modifiers = []; child.setScale(0.65);
        results.spawns.push(child);
      }
    }
    return results;
  }
}
