import Phaser from 'phaser';
export class SplinePath {
  static catmullRom(points) { return new SplinePath(new Phaser.Curves.Spline(points)); }
  static cubicBezier(p0,p1,p2,p3) {
    return new SplinePath(new Phaser.Curves.CubicBezier(
      new Phaser.Math.Vector2(p0.x,p0.y), new Phaser.Math.Vector2(p1.x,p1.y),
      new Phaser.Math.Vector2(p2.x,p2.y), new Phaser.Math.Vector2(p3.x,p3.y)
    ));
  }
  static quadraticBezier(p0, control, p3) {
    return new SplinePath(new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(p0.x,p0.y), new Phaser.Math.Vector2(control.x,control.y),
      new Phaser.Math.Vector2(p3.x,p3.y)
    ));
  }
  constructor(curve) { this.curve = curve; this.length = curve.getLength(); }
  getPoint(t) { const pt = this.curve.getPoint(Phaser.Math.Clamp(t,0,1)); return {x:pt.x,y:pt.y}; }
  getTangent(t) { const tan = this.curve.getTangent(Phaser.Math.Clamp(t,0,1)); return {x:tan.x,y:tan.y}; }
  getPointAndTangent(t) {
    const c = Phaser.Math.Clamp(t,0,1);
    const pt = this.curve.getPoint(c); const tan = this.curve.getTangent(c);
    return {x:pt.x, y:pt.y, tx:tan.x, ty:tan.y};
  }
}
