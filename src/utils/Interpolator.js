import Phaser from 'phaser';
export class Interpolator {
  constructor() { this.snapshots = new WeakMap(); }
  snapshot(obj) {
    if (!obj || !obj.active) return;
    let snap = this.snapshots.get(obj);
    if (!snap) { snap = {prevX:obj.x, prevY:obj.y, x:obj.x, y:obj.y}; this.snapshots.set(obj, snap); }
    else { snap.prevX = snap.x; snap.prevY = snap.y; snap.x = obj.x; snap.y = obj.y; }
  }
  getVisualPosition(obj, alpha) {
    const snap = this.snapshots.get(obj);
    if (!snap) return {x:obj.x, y:obj.y};
    const t = Phaser.Math.Clamp(alpha,0,1);
    return { x: Phaser.Math.Linear(snap.prevX, snap.x, t), y: Phaser.Math.Linear(snap.prevY, snap.y, t) };
  }
  forget(obj) { this.snapshots.delete(obj); }
}
