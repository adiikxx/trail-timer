'use strict';
const Timer = {
  cfg: { focus: 50, brk: 10, rounds: 3 },
  phase: 'idle', round: 0, end: 0, rest: 0,
  dur(p = this.phase) { return (p === 'break' ? this.cfg.brk : this.cfg.focus) * 60000; },
  left(now) { return this.phase === 'idle' ? this.dur('focus') : Math.max(0, this.end ? this.end - now : this.rest); },
  get running() { return this.end > 0; },
  enter(phase, round, now) { this.phase = phase; this.round = round; this.end = phase === 'idle' ? 0 : now + this.dur(phase); },
  start(now) { if (this.phase === 'idle') this.enter('focus', 0, now); else if (!this.end) this.end = now + this.rest; },
  pause(now) { if (this.end) { this.rest = this.left(now); this.end = 0; } },
  reset() { this.enter('idle', 0, 0); },
  next(now) {
    const paused = !this.end;
    if (this.phase === 'focus') this.enter('break', this.round, now);
    else if (this.round + 1 < this.cfg.rounds) this.enter('focus', this.round + 1, now);
    else this.enter('idle', 0, now);
    if (paused) this.pause(now);
  },
  tick(now) { if (this.end && now >= this.end) { this.next(now - this.end < 90000 ? this.end : now); return this.phase; } return null; },
  walked(now) {
    if (this.phase === 'idle') return 0;
    return this.round + (this.phase === 'break' ? 1 : 1 - this.left(now) / this.dur('focus'));
  },
};
if (typeof module !== 'undefined') module.exports = Timer;
