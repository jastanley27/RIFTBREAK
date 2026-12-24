export class GameLoop {
  constructor(fixedStepMs = 1000/60, maxSteps = 5, maxDeltaMs = 100) {
    this.fixedStep = fixedStepMs; this.maxSteps = maxSteps; this.maxDelta = maxDeltaMs; this.accumulator = 0;
  }
  step(delta) {
    const clamped = Math.min(delta, this.maxDelta);
    this.accumulator += clamped;
    const steps = []; let count = 0;
    while (this.accumulator >= this.fixedStep && count < this.maxSteps) {
      steps.push(this.fixedStep); this.accumulator -= this.fixedStep; count++;
    }
    return steps;
  }
  reset() { this.accumulator = 0; }
  getInterpolationAlpha() { return this.accumulator / this.fixedStep; }
}
