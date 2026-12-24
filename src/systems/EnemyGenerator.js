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
    enemy.body.setSize(40, 50);
    this.drawEnemy(enemy);
    enemy.setVelocityX(-enemy.speed);
    return enemy;
  }
  drawEnemy(sprite) {
    const key = `enemy_${sprite.enemyType}`;
    if (!this.scene.textures.exists(key)) {
      const g = this.scene.add.graphics();
      g.fillStyle(0x7B2CBF); g.fillRect(6, 5, 28, 40);
      g.fillStyle(0xFF5C00); g.fillCircle(20, 12, 6);
      g.generateTexture(key, 40, 50); g.destroy();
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
