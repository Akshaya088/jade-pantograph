export class TimerManager {
  constructor(durationSeconds = null) {
    this.reset(durationSeconds);
  }

  reset(durationSeconds = this.durationSeconds) {
    if (durationSeconds !== null && (!Number.isFinite(durationSeconds) || durationSeconds < 0)) {
      throw new RangeError("The timer duration must be a non-negative number or null.");
    }
    this.durationSeconds = durationSeconds;
    this.remainingSeconds = durationSeconds;
    this.running = false;
  }

  start() {
    if (this.remainingSeconds === null || this.remainingSeconds <= 0) return false;
    this.running = true;
    return true;
  }

  pause() {
    if (!this.running) return false;
    this.running = false;
    return true;
  }

  resume() {
    return this.start();
  }

  stop() {
    this.running = false;
  }

  update(delta) {
    if (!Number.isFinite(delta) || delta < 0) {
      throw new RangeError("Timer updates require a non-negative finite delta.");
    }

    const previousSeconds = this.remainingSeconds;
    if (this.running && previousSeconds !== null) {
      this.remainingSeconds = Math.max(0, previousSeconds - delta);
      if (this.remainingSeconds === 0) this.running = false;
    }

    return {
      remainingSeconds: this.remainingSeconds,
      warning30: previousSeconds !== null && previousSeconds > 30 && this.remainingSeconds <= 30,
      warning10: previousSeconds !== null && previousSeconds > 10 && this.remainingSeconds <= 10,
      expired: this.remainingSeconds === 0
    };
  }

  getRemainingSeconds() {
    return this.remainingSeconds;
  }

  isExpired() {
    return this.remainingSeconds === 0;
  }
}
