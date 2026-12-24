export const PROJECTILE_TYPES = { PLASMA: 'plasma', PIERCE: 'pierce', CRYO: 'cryo', BURST: 'burst', CHAIN: 'chain', DRONE: 'drone' };
export class WeaponSystem {
  constructor(scene) { this.scene = scene; this.current = PROJECTILE_TYPES.PLASMA; this.evolutions = []; }
  getFlags(type) {
    switch (type) {
      case PROJECTILE_TYPES.PIERCE: return { pierceShield: true, armorPierce: true, damage: 18 };
      case PROJECTILE_TYPES.CRYO: return { slow: true, antiRegen: true, damage: 14 };
      case PROJECTILE_TYPES.BURST: return { suppressSplit: true, ignorePhase: true, splash: true, damage: 26 };
      case PROJECTILE_TYPES.CHAIN: return { chain: true, damage: 16 };
      case PROJECTILE_TYPES.DRONE: return { homing: true, damage: 12 };
      default: return { damage: 20 };
    }
  }
  cycle() {
    const types = Object.values(PROJECTILE_TYPES);
    const idx = types.indexOf(this.current);
    this.current = types[(idx + 1) % types.length];
    return this.current;
  }
  addEvolution(name) { if (!this.evolutions.includes(name)) this.evolutions.push(name); }
  fire(fromX, fromY, target) {
    if (!target || !target.active) return null;
    const flags = this.getFlags(this.current);
    const angle = Phaser.Math.Angle.Between(fromX, fromY, target.x, target.y);
    let pierceCount = 0, homing = false;
    if (this.current === PROJECTILE_TYPES.PIERCE) pierceCount = 2 + (this.scene.extraPierce || 0);
    if (this.current === PROJECTILE_TYPES.CRYO || this.current === PROJECTILE_TYPES.DRONE) homing = true;
    return this.scene.projectileEngine.fire({
      x: fromX, y: fromY, angle, speed: 680, flags,
      damage: (flags.damage || 20) * (this.scene.damageMult || 1),
      pierceCount, lifetime: 1600, homing, homingStrength: homing ? 0.05 : 0
    });
  }
}
