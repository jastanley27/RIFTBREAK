export class ParticleManager {
  constructor(scene) { this.scene = scene; this.emitters = {}; this.initTextures(); this.initEmitters(); }
  initTextures() {
    if (this.scene.textures.exists('particle_soft')) return;
    const g = this.scene.add.graphics();
    g.fillStyle(0xFFFFFF); g.fillCircle(8, 8, 8); g.generateTexture('particle_soft', 16, 16); g.destroy();
    const g2 = this.scene.add.graphics();
    g2.fillStyle(0xFFFFFF); g2.fillCircle(4, 4, 4); g2.generateTexture('particle_spark', 8, 8); g2.destroy();
  }
  initEmitters() {
    this.emitters.explosion = this.scene.add.particles(0, 0, 'particle_soft', {
      speed: { min: 40, max: 200 }, angle: { min: 0, max: 360 }, scale: { start: 0.7, end: 0 },
      alpha: { start: 0.95, end: 0 }, lifespan: 500, blendMode: 'ADD', emitting: false, maxParticles: 30
    });
    this.emitters.debris = this.scene.add.particles(0, 0, 'particle_soft', {
      speed: { min: 30, max: 120 }, angle: { min: 0, max: 360 }, scale: { start: 0.4, end: 0 },
      alpha: { start: 0.8, end: 0 }, lifespan: 600, gravityY: 80, emitting: false, maxParticles: 20
    });
    this.emitters.energy = this.scene.add.particles(0, 0, 'particle_spark', {
      speed: { min: 60, max: 160 }, angle: { min: 0, max: 360 }, scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 }, lifespan: 400, blendMode: 'ADD', emitting: false, maxParticles: 20
    });
  }
  explode(x, y, color = 0x00D4FF) { this.emitters.explosion.setParticleTint(color); this.emitters.explosion.explode(12, x, y); }
  debris(x, y, color = 0x7B2CBF) { this.emitters.debris.setParticleTint(color); this.emitters.debris.explode(8, x, y); }
  energyBurst(x, y, color = 0x00D4FF) { this.emitters.energy.setParticleTint(color); this.emitters.energy.explode(10, x, y); }
}
