export class ProjectileEngine {
  constructor(scene, group) { this.scene = scene; this.group = group; this.pool = []; this.active = []; this.maxPool = 80; }
  fire(config) {
    const { x, y, angle, speed = 650, flags = {}, damage = 20, pierceCount = 0, lifetime = 1800, homing = false, homingStrength = 0 } = config;
    let proj = this.pool.pop();
    if (!proj) { proj = this.scene.physics.add.sprite(x, y, null); proj.body.setSize(28, 10); this.group.add(proj); }
    proj.setActive(true).setVisible(true).setPosition(x, y);
    proj.flags = { ...flags }; proj.damage = damage; proj.pierceRemaining = pierceCount;
    proj.lifetime = lifetime; proj.born = this.scene.time.now; proj.homing = homing;
    proj.homingStrength = homingStrength; proj.hitTargets = new Set();
    const key = flags.pierceShield ? 'proj_pierce' : flags.slow ? 'proj_cryo' : flags.splash ? 'proj_burst' : 'proj_plasma';
    if (!this.scene.textures.exists(key)) {
      const g = this.scene.add.graphics();
      const color = flags.pierceShield ? 0xB8C0CC : flags.slow ? 0x00FFFF : flags.splash ? 0xFF5C00 : 0x00D4FF;
      const glow = flags.pierceShield ? 0xFFFFFF : flags.slow ? 0xAAFFFF : flags.splash ? 0xFFAA44 : 0x66EEFF;
      g.fillStyle(color, 0.3); g.fillRoundedRect(-2, -1, 32, 12, 4);
      g.fillStyle(color); g.fillRoundedRect(0, 1, 26, 8, 3);
      g.fillStyle(glow); g.fillRoundedRect(2, 2, 18, 6, 2);
      g.fillStyle(0xFFFFFF); g.fillCircle(24, 5, 3);
      g.generateTexture(key, 32, 12); g.destroy();
    }
    proj.setTexture(key);
    proj.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    proj.rotation = angle;
    this.active.push(proj);
    return proj;
  }
  update(delta, enemies) {
    const now = this.scene.time.now;
    for (let i = this.active.length - 1; i >= 0; i--) {
      const p = this.active[i];
      if (!p.active || now - p.born > p.lifetime || p.x > 1400 || p.x < -100) {
        this.release(p); this.active.splice(i, 1); continue;
      }
      if (p.homing && enemies) {
        let nearest = null, minD = 400;
        enemies.getChildren().forEach(e => {
          if (!e.active || p.hitTargets.has(e)) return;
          const d = Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y);
          if (d < minD) { minD = d; nearest = e; }
        });
        if (nearest) {
          const desired = Phaser.Math.Angle.Between(p.x, p.y, nearest.x, nearest.y);
          const current = Math.atan2(p.body.velocity.y, p.body.velocity.x);
          let diff = desired - current;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const newAngle = current + Phaser.Math.Clamp(diff, -p.homingStrength, p.homingStrength);
          const speed = Math.hypot(p.body.velocity.x, p.body.velocity.y);
          p.setVelocity(Math.cos(newAngle) * speed, Math.sin(newAngle) * speed);
          p.rotation = newAngle;
        }
      }
    }
  }
  onHit(proj, enemy) {
    if (!proj.active || proj.hitTargets.has(enemy)) return false;
    proj.hitTargets.add(enemy);
    if (proj.pierceRemaining > 0) { proj.pierceRemaining--; return false; }
    return true;
  }
  release(proj) {
    proj.setActive(false).setVisible(false).setVelocity(0, 0);
    if (proj.hitTargets) proj.hitTargets.clear();
    if (this.pool.length < this.maxPool) this.pool.push(proj); else proj.destroy();
  }
}
