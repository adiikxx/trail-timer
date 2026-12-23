const assert = require('assert'), T = require('./timer.js'), M = 60000;
T.cfg = { focus: 50, brk: 10, rounds: 2 };
assert.equal(T.left(0), 50 * M); assert.equal(T.walked(0), 0);
T.start(1000); assert.equal(T.left(1000 + 10 * M), 40 * M); assert.equal(T.walked(1000 + 25 * M), .5);
T.pause(1000 + 10 * M); assert.equal(T.left(9e9), 40 * M); assert.equal(T.tick(9e9), null);
T.start(2e6); assert.equal(T.left(2e6), 40 * M);
assert.equal(T.tick(2e6 + 40 * M), 'break'); assert.equal(T.left(2e6 + 40 * M), 10 * M); assert.equal(T.walked(0), 1);
assert.equal(T.tick(2e6 + 50 * M + 40000), 'focus'); assert.equal(T.left(2e6 + 50 * M + 40000), 50 * M - 40000);
T.enter('break', 0, 0);
assert.equal(T.tick(1e10), 'focus'); assert.equal(T.round, 1); assert.equal(T.left(1e10), 50 * M);
T.pause(1e10); T.next(1e10); assert.equal(T.phase, 'break'); assert.equal(T.running, false); assert.equal(T.left(5e10), 10 * M);
T.start(1e10); T.next(1e10); assert.equal(T.phase, 'idle'); assert.equal(T.running, false); assert.equal(T.left(0), 50 * M);
T.cfg = { focus: 50, brk: 10, rounds: 3 }; T.reset(); assert.equal(T.total, 180 * M); assert.equal(T.at(5), 0);
T.seek(75 * M, 7000); assert.equal(T.phase, 'focus'); assert.equal(T.round, 1); assert.equal(T.running, false); assert.equal(T.left(9e9), 35 * M); assert.equal(T.walked(0), 1.3);
T.start(7000); T.seek(50 * M, 8000); assert.equal(T.phase, 'break'); assert.equal(T.round, 0); assert.equal(T.running, true); assert.equal(T.left(8000), 10 * M); assert.equal(T.walked(8000), 1);
T.seek(-5, 0); assert.equal(T.phase, 'focus'); assert.equal(T.left(0), 50 * M); T.seek(1e12, 0); assert.equal(T.phase, 'break'); assert.equal(T.round, 2); assert.equal(T.left(0), 1000); assert.equal(T.walked(0), 3); assert.equal(T.tick(1000), 'idle');
for (const run of [0, 1]) for (let i = 0; i < 500; i++) { const ms = (i * 7919 % 10000) / 10000 * (T.total - 1000), now = 1e9 + i * 1e5; T.reset(); if (run) T.start(now); T.seek(ms, now); assert(Math.abs(T.at(now) - ms) < .01); assert.equal(T.running, !!run); assert(T.left(now) > 0 && T.left(now) <= T.dur()); }
console.log('timer ok');
