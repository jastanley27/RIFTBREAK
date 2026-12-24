import { SplinePath } from '../utils/SplinePath.js';
export class Boss {
  constructor(scene, x, y) {
    this.scene = scene;
    this.sprite = scene.physics.add.sprite(x, y, null);
    this.sprite.body.setSize(90, 90);
    this.draw();
    this.health = 400;
    this.maxHealth = 400;
    this.attackTimer = 0;
    this.pathT = 0;
    this.path = SplinePath.catmullRom([{x:x,y:y-60},{x:x-120,y:y},{x:x,y:y+80},{x:x+140,y:y+20},{x:x,y:y-60}]);
  }
  draw() {
    const g = this.scene.add.graphics();
    g.fillStyle(0x7B2CBF); g.fillRect(-40,-40,80,80);
    g.fillStyle(0xFF5C00); g.fillRect(-20,-20,40,40);
    g.fillStyle(0x00D4FF); g.fillCircle(0,0,12);
    g.generateTexture('boss_m1',90,90); g.destroy();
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
