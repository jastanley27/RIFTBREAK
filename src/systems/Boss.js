import { SplinePath } from '../utils/SplinePath.js';
export class Boss {
  constructor(scene, x, y) {
    this.scene = scene;
    this.sprite = scene.physics.add.sprite(x, y, null);
    this.sprite.body.setSize(110, 100);
    this.draw();
    this.health = 400;
    this.maxHealth = 400;
    this.attackTimer = 0;
    this.pathT = 0;
    this.path = SplinePath.catmullRom([{x:x,y:y-60},{x:x-120,y:y},{x:x,y:y+80},{x:x+140,y:y+20},{x:x,y:y-60}]);
  }
  draw() {
    const g = this.scene.add.graphics();
    g.fillStyle(0x2A0A50); g.fillRoundedRect(-50, -40, 100, 80, 12);
    g.fillStyle(0x5A28A0); g.fillRoundedRect(-40, -30, 80, 60, 8);
    g.fillStyle(0x7B2CBF); g.fillRoundedRect(-30, -22, 60, 44, 6);
    g.fillStyle(0xFF5C00); g.fillCircle(0, 0, 16);
    g.fillStyle(0xFFAA00); g.fillCircle(0, 0, 8);
    g.fillStyle(0x00D4FF); g.fillCircle(-28, -8, 6); g.fillCircle(28, -8, 6);
    g.fillStyle(0x00D4FF, 0.6); g.fillCircle(-28, -8, 3); g.fillCircle(28, -8, 3);
    g.lineStyle(3, 0x00D4FF, 0.5); g.strokeRoundedRect(-50, -40, 100, 80, 12);
    g.generateTexture('boss_m1', 110, 100); g.destroy();
    this.sprite.setTexture('boss_m1');
  }
  update(delta, player) {
    this.attackTimer += delta;
    this.pathT += delta / 4000;
    if (this.pathT > 1) this.pathT -= 1;
    const state = this.path.getPointAndTangent(this.pathT);
    this.sprite.setPosition(state.x, state.y);
    this.sprite.setRotation(Math.atan2(state.ty, state.tx));
    if (this.attackTimer > 2500) {
      this.attackTimer = 0;
      const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.x, player.y);
      this.sprite.setVelocity(Math.cos(angle)*140, Math.sin(angle)*50);
      this.scene.time.delayedCall(400, () => { if (this.sprite.active) this.sprite.setVelocity(0,0); });
    }
  }
  damage(amount) {
    this.health -= amount;
    this.sprite.setTint(0xFFFFFF);
    this.scene.time.delayedCall(80, () => { if (this.sprite.active) this.sprite.clearTint(); });
    if (this.health <= 0) { this.sprite.destroy(); return true; }
    return false;
  }
}
