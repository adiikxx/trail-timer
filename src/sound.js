'use strict';
const Snd = (() => {
  let c, bus = {}, loops = {}, buf = {}, rev, env = 'winter', cues = [], nextChord = 0, chordN = 0, nextBird = 0, nextCrackle = 0, nextCricket = 0, nextOwl = 0, nextDrop = 0, coach = null, rails = null, clack = 0;
  const vol = { rain: .7, wind: .7, fire: .7, water: .7, steps: .6, life: .65, noise: .35, music: .45, bell: .8 }, keep = { rain: false, fire: false, water: false }, OUT = ['rain', 'wind', 'water', 'life'], AREA = { wind: 'wind', gust: 'wind', air: 'wind', rain: 'rain', rainLow: 'rain', fire: 'fire', hiss: 'fire', sea: 'water', surf: 'water', stream: 'water', brook: 'water' };
  const rnd = (a, b) => a + Math.random() * (b - a), mid = n => 440 * Math.pow(2, (n - 69) / 12);
  const gain = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const filt = (type, f, q, to) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  function noiseBuf(kind, sec) {
    const n = sec * c.sampleRate | 0, x = c.sampleRate * .5 | 0, t = new Float32Array(n + x), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      let br = 0, p = [0, 0, 0]; for (let i = 0; i < n + x; i++) { const w = Math.random() * 2 - 1; if (kind === 'brown') { br = (br + .02 * w) / 1.02; t[i] = br * 3.2; } else if (kind === 'pink') { p[0] = .99765 * p[0] + w * .099; p[1] = .963 * p[1] + w * .2965; p[2] = .57 * p[2] + w * 1.0527; t[i] = (p[0] + p[1] + p[2] + w * .1848) * .16; } else t[i] = w * .5; }
      const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = i < x ? t[i] * Math.sin(i / x * 1.5708) + t[n + i] * Math.cos(i / x * 1.5708) : t[i];
    } return b;
  }
  const play = (b, to, loop, at = 0, off = 0, dur) => { const s = c.createBufferSource(); s.buffer = b; s.loop = loop; s.connect(to); dur ? s.start(at, off, dur) : s.start(at, off); return s; };
  const loop = (key, b, chain) => { const g = gain(0, bus[AREA[key]]); let to = g; for (const [t, f, q] of chain.slice().reverse()) to = filt(t, f, q, to); play(buf[b], to, true, 0, Math.random() * 5); loops[key] = { g, f: to }; };
  function build(ctx) {
    c = ctx; buf = { brown: noiseBuf('brown', 14), pink: noiseBuf('pink', 11), white: noiseBuf('white', 7) }; loops = {}; coach = rails = null; nextChord = nextBird = nextCrackle = nextCricket = nextOwl = nextDrop = 0;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = .004; lim.release.value = .3; bus.master = gain(0, lim); lim.connect(c.destination); bus.master.gain.setTargetAtTime(.9, c.currentTime, .8);
    const n = c.sampleRate * 4.5 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const k = i / n; lp += (Math.random() * 2 - 1 - lp) * mix(.55, .08, k); d[i] = lp * Math.pow(1 - k, 2.6); } } rev = c.createConvolver(); rev.buffer = ir; rev.connect(gain(.55, bus.master));
    bus.air = gain(1, bus.master); bus.out = filt('lowpass', 18000, .3, bus.air); for (const k in vol) bus[k] = gain(vol[k], OUT.includes(k) ? bus.out : bus.master); bus.cue = gain(.8, bus.master); bus.wet = gain(.5, rev); bus.wetN = gain(.35, rev); bus.mw = gain(vol.music, bus.wet); bus.nw = gain(vol.life, bus.wetN); bus.bw = gain(vol.bell, rev);
    play(buf.brown, filt('lowpass', 420, .3, gain(.75, bus.noise)), true);
    loop('wind', 'pink', [['bandpass', 380, .55]]); loop('gust', 'pink', [['bandpass', 760, 3.2]]); loop('air', 'pink', [['highpass', 2400, .3], ['lowpass', 7000, .3]]);
    loop('rain', 'white', [['highpass', 900, .3], ['lowpass', 6200, .3]]); loop('rainLow', 'pink', [['lowpass', 620, .4]]); loop('fire', 'brown', [['lowpass', 260, .5]]); loop('hiss', 'white', [['bandpass', 3400, .5]]);
    loop('sea', 'pink', [['lowpass', 620, .3]]); loop('surf', 'white', [['bandpass', 1500, .5]]); loop('stream', 'white', [['bandpass', 880, .9]]); loop('brook', 'pink', [['bandpass', 420, 1.4]]);
  }
  const ramp = (p, v, k = .6) => p.setTargetAtTime(v, c.currentTime, k);
  function burst(b, f, q, v, dur, to = bus.steps, at = c.currentTime, type = 'bandpass', atk = .002) { const g = gain(0, to); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + atk); g.gain.exponentialRampToValueAtTime(.0001, at + dur); return play(buf[b], filt(type, f, q, g), false, at, Math.random() * 5, dur + .05); }
  function tone(type, f, v, atk, dur, to, at = c.currentTime, f2, wet) { const o = c.createOscillator(), g = gain(0, to); if (wet) g.connect(wet); o.type = type; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + dur); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + atk); g.gain.exponentialRampToValueAtTime(.0001, at + dur); o.connect(g); o.start(at); o.stop(at + dur + .05); return o; }

  const MUS = {
    winter: { ch: [[38, 57, 62, 66, 69], [35, 54, 57, 62, 66], [43, 50, 59, 62, 66], [40, 55, 59, 62, 66], [38, 57, 61, 66, 69], [43, 55, 59, 62, 69]], sc: [74, 76, 78, 81, 83, 86, 88, 90], w: 'sine', len: 15, pl: .055, h: 4 },
    coast: { ch: [[36, 55, 60, 64, 71], [33, 52, 57, 60, 67], [41, 53, 57, 64, 67], [43, 50, 59, 62, 69], [36, 55, 62, 64, 71]], sc: [64, 67, 69, 71, 72, 76, 79, 81], w: 'triangle', len: 14, pl: .06, h: 2 },
    autumn: { ch: [[41, 53, 57, 60, 64], [38, 53, 57, 60, 65], [34, 50, 53, 57, 62], [36, 52, 55, 58, 62], [38, 50, 57, 60, 64]], sc: [65, 67, 69, 72, 74, 77, 79, 81], w: 'triangle', len: 16, pl: .06, h: 2 },
  };
  function chord(t) {
    const m = MUS[env], ns = m.ch[chordN++ % m.ch.length], L = m.len; ns.forEach((n, i) => { for (const d of [-5, 4]) { const o = c.createOscillator(), g = gain(0, bus.music), f = c.createBiquadFilter(); g.connect(bus.mw); f.type = 'lowpass'; f.frequency.setValueAtTime(320, t); f.frequency.linearRampToValueAtTime(i ? 1000 : 420, t + L * .5); f.frequency.linearRampToValueAtTime(300, t + L + 5); o.type = i ? 'triangle' : 'sine'; o.frequency.value = mid(n); o.detune.value = d + rnd(-2, 2); o.connect(f); f.connect(g); const v = i ? .028 : .06; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 5 + i * .5); g.gain.setValueAtTime(v, t + L - 2); g.gain.linearRampToValueAtTime(0, t + L + 5); o.start(t); o.stop(t + L + 5.2); } });
    let at = t + rnd(2, 4), k = Math.random() * m.sc.length | 0; for (let i = 0, n = 3 + Math.random() * 4 | 0; i < n; i++) { k = Math.max(0, Math.min(m.sc.length - 1, k + (Math.random() * 5 | 0) - 2)); const f = mid(m.sc[k]), v = m.pl * rnd(.5, 1); tone(m.w, f, v, .006, 3.2, bus.music, at, 0, bus.mw); tone('sine', f * m.h, v * .22, .003, .9, bus.music, at, 0, bus.mw); at += [.9, 1.35, 1.8, 2.7][Math.random() * 4 | 0]; }
  }
  function bird() {
    const p = gain(1, bus.life), pan = c.createStereoPanner(); pan.pan.value = rnd(-.8, .8); pan.connect(bus.life); p.disconnect(); p.connect(pan); p.connect(bus.nw); const t = c.currentTime + .05, v = rnd(.010, .028), k = Math.random();
    if (k < .4) { const f = rnd(2600, 3800); for (let i = 0, n = 2 + Math.random() * 4 | 0; i < n; i++) tone('sine', f * rnd(.94, 1.06), v, .012, .13, p, t + i * .17, f * rnd(.72, 1.25)); }
    else if (k < .75) { const f = rnd(3200, 4300); tone('sine', f, v, .02, .32, p, t, f * .96); tone('sine', f * .8, v, .02, .42, p, t + .38, f * .78); if (Math.random() < .5) tone('sine', f * .8, v * .8, .02, .4, p, t + .84, f * .78); }
    else { const f = rnd(4200, 5400); for (let i = 0; i < 9; i++) tone('sine', f, v * .7, .006, .05, p, t + i * .065, f * .82); }
  }
  function owl() { const t = c.currentTime + .1; for (const [d, l] of [[0, .32], [.62, .22], [.9, .75]]) { tone('sine', 352, .05, .07, l, bus.life, t + d, 330, bus.nw); tone('triangle', 352, .008, .07, l, bus.life, t + d, 330, bus.nw); } }
  const near = p => 1 / (1 + (p.dx * p.dx + p.dz * p.dz) * .012), side = (p, to = bus.steps) => { const n = c.createStereoPanner(); n.pan.value = Math.max(-.85, Math.min(.85, p.dx / 15)); n.connect(to); return n; };
  const TRAIL = {
    step(p, t) { const k = near(p) * .55, o = side(p); p.snow ? burst('white', rnd(1500, 2300), .9, .05 * k, .11, o, t, 'bandpass', .018) : burst('pink', rnd(190, 300), .9, .2 * k, .08, o, t); },
    hoof(p, t) { const k = near(p) * (p.v > 1.7 ? 1.2 : .9), o = side(p); if (p.snow) { burst('pink', rnd(120, 170), .8, .42 * k, .12, o, t, 'bandpass', .006); burst('white', rnd(900, 1500), .8, .035 * k, .1, o, t + .01, 'bandpass', .012); } else { burst('pink', rnd(150, 210), 1.1, .5 * k, .09, o, t, 'bandpass', .001); burst('white', rnd(700, 1050), 3, .12 * k, .045, o, t); } },
    bells(p, t) { const k = near(p), o = side(p); o.connect(bus.nw); for (let i = 0; i < 3; i++) { const f = [2093, 2349, 2637, 3136][Math.random() * 4 | 0] * rnd(.996, 1.004), at = t + i * rnd(.012, .045); tone('sine', f, .011 * k, .001, .34, o, at); tone('sine', f * 2.76, .004 * k, .001, .12, o, at); } },
    whistle(p, t) { const o = c.createStereoPanner(); o.pan.value = Math.max(-.7, Math.min(.7, p.dx / 110)); o.connect(bus.life); for (const [d, l] of [[.1, .5], [.85, 1.5]]) for (const f of [415, 523, 622]) { tone('triangle', f * .97, .011, .14, l, o, t + d, f, bus.wetN); tone('sine', f, .013, .1, l, o, t + d, f * .985, bus.wetN); } },
    train(p, t) {
      if (!rails) { const o = c.createStereoPanner(), g = gain(0, o), f = filt('lowpass', 230, .5, g); o.connect(bus.life); play(buf.pink, f, true, 0, Math.random() * 5); rails = { o, g, f }; }
      const k = 1 / (1 + (p.dx / 85) ** 2); ramp(rails.o.pan, Math.max(-.7, Math.min(.7, p.dx / 110)), .2); rails.g.gain.cancelScheduledValues(t); ramp(rails.g.gain, .065 * k, .5); rails.g.gain.setTargetAtTime(0, t + .5, .8); if (Math.floor(t * 1.45) !== clack) { clack = Math.floor(t * 1.45); for (const d of [0, .11]) burst('pink', 300, 1.6, .035 * k, .07, rails.o, t + d); }
    },
    snort(p, t) { const k = near(p), o = side(p); for (let i = 0; i < 5; i++) burst('pink', rnd(480, 760), 1.1, .16 * k * (1 - i * .15), .075, o, t + i * .052, 'bandpass', .012); burst('white', 1500, .5, .05 * k, .38, o, t, 'bandpass', .05); },
    hello(p, t) { const k = near(p), o = side(p, bus.life); tone('triangle', 523, .02 * k, .03, .22, o, t, 587, bus.wetN); tone('triangle', 659, .022 * k, .03, .4, o, t + .2, 622, bus.wetN); },
    coach(p, t) {
      if (!coach) { const o = c.createStereoPanner(), g = gain(0, o), f = filt('bandpass', 800, .7, g); o.connect(bus.steps); play(buf.white, f, true, 0, Math.random() * 5); coach = { o, g, f }; }
      const w = p.kind !== 'sleigh', k = near(p) * Math.min(1, p.v / 1.5); ramp(coach.o.pan, Math.max(-.85, Math.min(.85, p.dx / 15)), .15); ramp(coach.f.frequency, w ? 240 : 1500 + 500 * p.v, .2); coach.g.gain.cancelScheduledValues(t); ramp(coach.g.gain, k * (w ? .34 : .075), .12); coach.g.gain.setTargetAtTime(0, t + .4, .4);
      if (w && Math.random() < .16 * p.v) burst('pink', rnd(260, 620), 5, .16 * near(p), .06, coach.o, t);
    },
  };
  function strike(to, wet, f, v, at, parts, soft) {
    const g = gain(1, to), nodes = [g]; if (wet) g.connect(wet);
    for (const [q, a, d] of parts) nodes.push(tone('sine', f * q * rnd(.999, 1.001), v * a, soft, d, g, at)); return nodes;
  }
  const BELL = [[.5, .5, 7.5], [1, 1, 5.2], [1.19, .42, 3.6], [1.5, .26, 2.6], [2, .55, 2.2], [2.52, .16, 1.3], [3.01, .12, .9], [4.1, .07, .45]], COW = [[1, 1, .5], [1.48, .62, .36], [2.09, .5, .26], [2.92, .3, .16], [3.76, .16, .09]];
  const hut = (t, v = .1) => { const n = burst('pink', 1500, 1, v * .22, .05, bus.bell, t); return [...strike(bus.bell, bus.bw, 523, v, t, BELL, .004), n].filter(Boolean); };
  const cow = (t, f, v) => strike(bus.bell, bus.bw, f, v, t, COW, .0015);
  function evening(t) { return [0, 2.3, 4.9].flatMap((d, i) => hut(t + d, .105 - i * .022)); }
  function herd(t, sec) {
    const a = []; for (const [f, v, off] of [[392, .09, 0], [466, .062, .35], [587, .046, .8]]) for (let q = off + rnd(0, .3); q < sec; q += rnd(.42, 1.15)) { const k = v * rnd(.45, 1) * (.35 + .65 * Math.min(1, q / Math.max(.1, sec - 1.5))); a.push(...cow(t + q, f * rnd(.997, 1.003), k)); if (Math.random() < .4) a.push(...cow(t + q + rnd(.1, .17), f, k * .5)); }
    return a;
  }
  const api = {
    vol, keep, get on() { return !!c && c.state === 'running'; }, build,
    start() { try { if (!c) build(new (window.AudioContext || window.webkitAudioContext)()); c.resume(); } catch (e) { console.warn('Audio is unavailable', e); } },
    setVol(k, v) { vol[k] = v; if (!c) return; ramp(bus[k].gain, v, .08); if (k === 'music') ramp(bus.mw.gain, v, .08); if (k === 'life') ramp(bus.nw.gain, v, .08); if (k === 'bell') ramp(bus.bw.gain, v, .08); },
    ring() { if (c) hut(c.currentTime + .02, .08); },
    quiet(q) { if (c) ramp(bus.master.gain, q ? 0 : .9, .5); }, env(e) { env = e; chordN = 0; },
    tick(l, wind, isEnv, light) {
      if (!c) return; const t = c.currentTime, S = (k, v, q) => ramp(loops[k].g.gain, v, q), w = Math.min(1.6, wind), inn = l.inside || 0, rain = Math.max(l.rain, keep.rain ? .72 : 0), fire = Math.max(l.fire, keep.fire ? .85 : 0), water = Math.max(l.stream, keep.water ? .85 : 0);
      ramp(bus.out.frequency, mix(18000, 620, Math.sqrt(inn)), .35); ramp(bus.air.gain, mix(1, .62, inn), .35);
      S('wind', .10 + .42 * w * w * .7, .9); ramp(loops.wind.f.frequency, 260 + 330 * w, 1.2); S('gust', .035 * w * w, .9); ramp(loops.gust.f.frequency, 520 + 460 * w, 1.4); S('air', .018 + .02 * w + (isEnv === 'autumn' ? .03 * w : 0), .8);
      S('rain', rain * .15, .8); S('rainLow', rain * .34, .8); S('fire', fire * .5, .4); S('hiss', fire * .012, .4); S('stream', water * .05, .8); S('brook', water * .2, .8);
      const a = Math.pow(.5 + .5 * Math.sin(t * .62), 2), b = Math.pow(.5 + .5 * Math.sin(t * .43 + 2), 3); S('sea', l.sea * (.12 + .34 * a + .2 * b), .5); S('surf', l.sea * (.006 + .055 * Math.pow(.5 + .5 * Math.sin(t * .62 - .9), 4)), .4);
      {
        if (fire > .15 && vol.fire > .01) for (nextCrackle = Math.max(nextCrackle, t); nextCrackle < t + .3;) { const big = Math.random() < .1; burst('white', rnd(900, 5200), rnd(.8, 4), fire * (big ? rnd(.25, .5) : rnd(.03, .2)), big ? .05 : rnd(.006, .025), bus.fire, nextCrackle + .02, 'bandpass', .0006); nextCrackle += -Math.log(1 - Math.random()) * .13; }
        if (rain > .2 && vol.rain > .01) for (nextDrop = Math.max(nextDrop, t); nextDrop < t + .3;) { tone('sine', rnd(900, 2600), .012 * rain * Math.random(), .001, .03, bus.rain, nextDrop + .02); nextDrop += rnd(.02, .12); }
        if (t > nextBird) { nextBird = t + rnd(5, 19) * (isEnv === 'winter' ? 2.4 : 1); if (light > .55 && l.rain < .4 && t > 3 && vol.life > .01) bird(); }
        if (l.night > .6 && l.rain < .4 && vol.life > .01 && isEnv !== 'winter') for (nextCricket = Math.max(nextCricket, t); nextCricket < t + .4;) { for (let i = 0; i < 3; i++) tone('sine', 4350 + (nextCricket % 2 > 1 ? 160 : 0), .0055 * l.night, .004, .035, bus.life, nextCricket + .02 + i * .045); nextCricket += rnd(.42, .7); }
        if (l.night > .7 && t > nextOwl) { if (nextOwl && vol.life > .01) owl(); nextOwl = t + rnd(50, 130); }
      }
      if (vol.music > .01) { if (nextChord < t) nextChord = t + .2; if (nextChord < t + 1.6) { chord(nextChord); nextChord += MUS[env].len; } }
    },
    step(snow, wet, pool) { if (!c || vol.steps < .01) return; const t = c.currentTime, v = rnd(.7, 1.1); if (snow) { burst('white', rnd(1500, 2100), .9, .05 * v, .13, bus.steps, t, 'bandpass', .02); burst('pink', rnd(420, 560), .8, .13 * v, .12, bus.steps, t + .02, 'bandpass', .018); burst('white', rnd(2500, 3400), 1.4, .028 * v, .07, bus.steps, t + .085); } else { burst('pink', rnd(190, 260), .9, .24 * v, .09); burst('white', rnd(1900, 3200), .7, .02 * v, .07, bus.steps, t + .015); if (wet > .3) burst('white', rnd(900, 1300), 2, .03 * wet, .11, bus.steps, t + .03); if (pool) { burst('white', rnd(700, 1000), 1.1, .13 * v, .16, bus.steps, t, 'bandpass', .012); burst('pink', rnd(380, 520), 1.6, .2 * v, .14, bus.steps, t + .02, 'bandpass', .02); for (let i = 0; i < 4; i++) tone('sine', rnd(700, 1500), .014 * v, .003, .05, bus.steps, t + .07 + i * rnd(.03, .06), rnd(1100, 2100)); } } },
    trail(k, p) { if (c && c.state === 'running') TRAIL[k]?.(p, c.currentTime + .01); },
    cue(k) {
      if (!c) return; const t = c.currentTime;
      if (k === 'match') { burst('white', 3200, .6, .12, .5, bus.fire, t, 'highpass', .05); burst('pink', 700, .5, .3, .9, bus.fire, t + .25, 'bandpass', .2); } if (k === 'lamp') { burst('white', 2600, 3, .16, .018, bus.cue, t); burst('white', 1700, 3, .12, .02, bus.cue, t + .07); }
      if (k === 'lace') for (const d of [0, .22]) { burst('pink', rnd(1500, 2100), 1.1, .16, .15, bus.steps, t + d, 'bandpass', .05); burst('white', rnd(3200, 4200), .8, .02, .1, bus.steps, t + d + .05, 'bandpass', .03); }
      if (k === 'go') [69, 76].forEach((n, i) => tone('sine', mid(n), .03, .02, 1.8, bus.cue, t + i * .16, 0, bus.wet));
      if (k === 'find') [79, 86, 91].forEach((n, i) => { tone('triangle', mid(n), .035, .008, 1.3, bus.bell, t + i * .11, 0, bus.bw); tone('sine', mid(n + 12), .012, .008, .8, bus.bell, t + i * .11, 0, bus.bw); });
      if (k === 'glow') [76, 83, 88].forEach((n, i) => { tone('sine', mid(n), .05 - i * .009, .02, 2.6, bus.bell, t + i * .2, 0, bus.bw); tone('sine', mid(n) * 2.01, .006, .01, 1.1, bus.bell, t + i * .2, 0, bus.bw); });
      if (k === 'open' || k === 'close') { const u = k === 'open', d = u ? .12 : .75; burst('white', 1900, 3, .09, .03, bus.steps, t + (u ? 0 : d + .02)); burst('white', 1200, 3, .08, .04, bus.steps, t + (u ? .06 : d + .07)); for (let i = 0; i < 7; i++) burst('pink', (u ? 330 : 420) + (u ? 22 : -18) * i + rnd(-14, 14), 9, .34 * Math.sin((i + .6) / 7.4 * 3.14), .13, bus.steps, t + d * (u ? 1 : 0) + i * .085, 'bandpass', .03); burst('pink', u ? 150 : 95, .9, u ? .3 : .7, u ? .16 : .22, bus.steps, t + (u ? .8 : d), 'bandpass', .004); }
      if (k === 'pour') { const g = gain(0, bus.steps), f = filt('bandpass', 620, 2.6, g), h = t + 2.3; g.gain.setValueAtTime(0, h); g.gain.linearRampToValueAtTime(.3, h + .25); g.gain.setValueAtTime(.3, h + 2.5); g.gain.linearRampToValueAtTime(0, h + 2.9); f.frequency.setValueAtTime(560, h); f.frequency.linearRampToValueAtTime(1380, h + 2.8); play(buf.white, f, false, h, 0, 3); for (let i = 0; i < 26; i++) tone('sine', rnd(700, 1100) + i * 26, .03 * rnd(.4, 1), .002, .05, bus.steps, h + .1 + i * .1 + rnd(0, .05), 1500 + i * 20); }
      if (k === 'covey') for (let i = 0; i < 20; i++) burst('pink', rnd(700, 1300), 1.4, .04 * (1 - i / 26), .035, bus.life, t + i * .055 + rnd(0, .04), 'bandpass', .012); if (k === 'birds') for (let i = 0; i < 10; i++) burst('pink', rnd(500, 900), 1.2, .06, .09, bus.life, t + i * .1 + rnd(0, .05), 'bandpass', .03); if (k === 'star') [86, 90, 93, 98].forEach((n, i) => tone('sine', mid(n), .02, .01, 1.6, bus.cue, t + i * .09, 0, bus.wet)); if (k === 'aurora') [62, 69, 74, 81].forEach((n, i) => tone('sine', mid(n), .018, 2.4, 9, bus.cue, t + i * .8, 0, bus.wet));
    },
    countdown(sec, toBreak) { if (!c || cues.length) return; const t = c.currentTime + sec; cues.push(toBreak ? evening(t) : herd(t - Math.min(sec, 4), Math.min(sec, 4) + 2.5)); setTimeout(() => { cues = []; }, sec * 1000 + 500); },
    cancel() { for (const q of cues) for (const n of q) { try { n.stop ? n.stop() : n.gain.cancelScheduledValues(0); n.disconnect(); } catch (e) { } } cues = []; },
    chime(toBreak) { if (c) toBreak ? evening(c.currentTime + .02) : herd(c.currentTime, 3); },
  };
  return api;
})();
