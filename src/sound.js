'use strict';
const Snd = (() => {
  let c, bus = {}, loops = {}, buf = {}, rev, env = 'winter', cues = [], nextChord = 0, chordN = 0, nextBird = 0, nextCrackle = 0, nextCricket = 0, nextOwl = 0, nextDrop = 0, coach = null;
  const vol = { nature: .7, noise: .35, music: .45 }, rnd = (a, b) => a + Math.random() * (b - a), mid = n => 440 * Math.pow(2, (n - 69) / 12);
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
  const loop = (key, b, chain) => { const g = gain(0, bus.nature); let to = g; for (const [t, f, q] of chain.slice().reverse()) to = filt(t, f, q, to); play(buf[b], to, true, 0, Math.random() * 5); loops[key] = { g, f: to }; };
  function build(ctx) {
    c = ctx; buf = { brown: noiseBuf('brown', 14), pink: noiseBuf('pink', 11), white: noiseBuf('white', 7) }; loops = {}; coach = null; nextChord = nextBird = nextCrackle = nextCricket = nextOwl = nextDrop = 0;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = .004; lim.release.value = .3; bus.master = gain(0, lim); lim.connect(c.destination); bus.master.gain.setTargetAtTime(.9, c.currentTime, .8);
    const n = c.sampleRate * 4.5 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const k = i / n; lp += (Math.random() * 2 - 1 - lp) * mix(.55, .08, k); d[i] = lp * Math.pow(1 - k, 2.6); } } rev = c.createConvolver(); rev.buffer = ir; rev.connect(gain(.55, bus.master));
    for (const k of ['nature', 'noise', 'music', 'cue']) bus[k] = gain(k === 'cue' ? .8 : vol[k], bus.master); bus.wet = gain(.5, rev); bus.wetN = gain(.35, rev); bus.mw = gain(vol.music, bus.wet); bus.nw = gain(vol.nature, bus.wetN);
    play(buf.brown, filt('lowpass', 420, .3, gain(.75, bus.noise)), true);
    loop('wind', 'pink', [['bandpass', 380, .55]]); loop('gust', 'pink', [['bandpass', 760, 3.2]]); loop('air', 'pink', [['highpass', 2400, .3], ['lowpass', 7000, .3]]);
    loop('rain', 'white', [['highpass', 900, .3], ['lowpass', 6200, .3]]); loop('rainLow', 'pink', [['lowpass', 620, .4]]); loop('fire', 'brown', [['lowpass', 260, .5]]); loop('hiss', 'white', [['bandpass', 3400, .5]]);
    loop('sea', 'pink', [['lowpass', 620, .3]]); loop('surf', 'white', [['bandpass', 1500, .5]]); loop('stream', 'white', [['bandpass', 880, .9]]); loop('brook', 'pink', [['bandpass', 420, 1.4]]);
  }
  const ramp = (p, v, k = .6) => p.setTargetAtTime(v, c.currentTime, k);
  function burst(b, f, q, v, dur, to = bus.nature, at = c.currentTime, type = 'bandpass', atk = .002) { const g = gain(0, to); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + atk); g.gain.exponentialRampToValueAtTime(.0001, at + dur); play(buf[b], filt(type, f, q, g), false, at, Math.random() * 5, dur + .05); }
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
    const p = gain(1, bus.nature), pan = c.createStereoPanner(); pan.pan.value = rnd(-.8, .8); pan.connect(bus.nature); p.disconnect(); p.connect(pan); p.connect(bus.nw); const t = c.currentTime + .05, v = rnd(.010, .028), k = Math.random();
    if (k < .4) { const f = rnd(2600, 3800); for (let i = 0, n = 2 + Math.random() * 4 | 0; i < n; i++) tone('sine', f * rnd(.94, 1.06), v, .012, .13, p, t + i * .17, f * rnd(.72, 1.25)); }
    else if (k < .75) { const f = rnd(3200, 4300); tone('sine', f, v, .02, .32, p, t, f * .96); tone('sine', f * .8, v, .02, .42, p, t + .38, f * .78); if (Math.random() < .5) tone('sine', f * .8, v * .8, .02, .4, p, t + .84, f * .78); }
    else { const f = rnd(4200, 5400); for (let i = 0; i < 9; i++) tone('sine', f, v * .7, .006, .05, p, t + i * .065, f * .82); }
  }
  function owl() { const t = c.currentTime + .1; for (const [d, l] of [[0, .32], [.62, .22], [.9, .75]]) { tone('sine', 352, .05, .07, l, bus.nature, t + d, 330, bus.nw); tone('triangle', 352, .008, .07, l, bus.nature, t + d, 330, bus.nw); } }
  const near = p => 1 / (1 + (p.dx * p.dx + p.dz * p.dz) * .012), side = (p, to = bus.nature) => { const n = c.createStereoPanner(); n.pan.value = Math.max(-.85, Math.min(.85, p.dx / 15)); n.connect(to); return n; };
  const TRAIL = {
    step(p, t) { const k = near(p) * .55, o = side(p); p.snow ? burst('white', rnd(1500, 2300), .9, .05 * k, .11, o, t, 'bandpass', .018) : burst('pink', rnd(190, 300), .9, .2 * k, .08, o, t); },
    hoof(p, t) { const k = near(p) * (p.v > 1.7 ? 1.2 : .9), o = side(p); if (p.snow) { burst('pink', rnd(120, 170), .8, .42 * k, .12, o, t, 'bandpass', .006); burst('white', rnd(900, 1500), .8, .035 * k, .1, o, t + .01, 'bandpass', .012); } else { burst('pink', rnd(150, 210), 1.1, .5 * k, .09, o, t, 'bandpass', .001); burst('white', rnd(700, 1050), 3, .12 * k, .045, o, t); } },
    bells(p, t) { const k = near(p), o = side(p); o.connect(bus.nw); for (let i = 0; i < 3; i++) { const f = [2093, 2349, 2637, 3136][Math.random() * 4 | 0] * rnd(.996, 1.004), at = t + i * rnd(.012, .045); tone('sine', f, .011 * k, .001, .34, o, at); tone('sine', f * 2.76, .004 * k, .001, .12, o, at); } },
    snort(p, t) { const k = near(p), o = side(p); for (let i = 0; i < 5; i++) burst('pink', rnd(480, 760), 1.1, .16 * k * (1 - i * .15), .075, o, t + i * .052, 'bandpass', .012); burst('white', 1500, .5, .05 * k, .38, o, t, 'bandpass', .05); },
    hello(p, t) { const k = near(p), o = side(p); tone('triangle', 523, .02 * k, .03, .22, o, t, 587, bus.wetN); tone('triangle', 659, .022 * k, .03, .4, o, t + .2, 622, bus.wetN); },
    coach(p, t) {
      if (!coach) { const o = c.createStereoPanner(), g = gain(0, o), f = filt('bandpass', 800, .7, g); o.connect(bus.nature); play(buf.white, f, true, 0, Math.random() * 5); coach = { o, g, f }; }
      const w = p.kind !== 'sleigh', k = near(p) * Math.min(1, p.v / 1.5); ramp(coach.o.pan, Math.max(-.85, Math.min(.85, p.dx / 15)), .15); ramp(coach.f.frequency, w ? 240 : 1500 + 500 * p.v, .2); coach.g.gain.cancelScheduledValues(t); ramp(coach.g.gain, k * (w ? .34 : .075), .12); coach.g.gain.setTargetAtTime(0, t + .4, .4);
      if (w && Math.random() < .16 * p.v) burst('pink', rnd(260, 620), 5, .16 * near(p), .06, coach.o, t);
    },
  };
  function reed(t, ns) { const out = gain(0, bus.cue), lp = filt('lowpass', 1500, .4, out); out.connect(bus.wet); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(.5, t + .22); out.gain.setTargetAtTime(.36, t + .4, .5); out.gain.setTargetAtTime(0, t + 2.3, .75); const os = [out]; ns.forEach((n, i) => { for (const [w, v, d] of [['sawtooth', .035, -4], ['triangle', .11, 3]]) { const o = c.createOscillator(), g = gain(v, lp), l = c.createOscillator(), lg = gain(5, o.detune); o.type = w; o.frequency.value = mid(n); o.detune.value = d; l.frequency.value = 5.1; l.connect(lg); o.connect(g); o.start(t + i * .035); o.stop(t + 7); l.start(t); l.stop(t + 7); os.push(o, l); } }); return os; }
  function tap(t) { const g = gain(1, bus.cue); g.connect(bus.wet); tone('sine', 660, .13, .004, .35, g, t); tone('sine', 1320, .03, .003, .12, g, t); return g; }
  const api = {
    vol, get on() { return !!c && c.state === 'running'; }, build,
    start() { try { if (!c) build(new (window.AudioContext || window.webkitAudioContext)()); c.resume(); } catch (e) { console.warn('Audio is unavailable', e); } },
    setVol(k, v) { vol[k] = v; if (!c) return; ramp(bus[k].gain, v, .08); if (k === 'music') ramp(bus.mw.gain, v, .08); if (k === 'nature') ramp(bus.nw.gain, v, .08); },
    quiet(q) { if (c) ramp(bus.master.gain, q ? 0 : .9, .5); }, env(e) { env = e; chordN = 0; },
    tick(l, wind, isEnv, light) {
      if (!c) return; const t = c.currentTime, S = (k, v, q) => ramp(loops[k].g.gain, v, q), w = Math.min(1.6, wind);
      S('wind', .10 + .42 * w * w * .7, .9); ramp(loops.wind.f.frequency, 260 + 330 * w, 1.2); S('gust', .035 * w * w, .9); ramp(loops.gust.f.frequency, 520 + 460 * w, 1.4); S('air', .018 + .02 * w + (isEnv === 'autumn' ? .03 * w : 0), .8);
      S('rain', l.rain * .15, .8); S('rainLow', l.rain * .34, .8); S('fire', l.fire * .5, .4); S('hiss', l.fire * .012, .4); S('stream', l.stream * .05, .8); S('brook', l.stream * .2, .8);
      const a = Math.pow(.5 + .5 * Math.sin(t * .62), 2), b = Math.pow(.5 + .5 * Math.sin(t * .43 + 2), 3); S('sea', l.sea * (.12 + .34 * a + .2 * b), .5); S('surf', l.sea * (.006 + .055 * Math.pow(.5 + .5 * Math.sin(t * .62 - .9), 4)), .4);
      if (vol.nature > .01) {
        if (l.fire > .15) for (nextCrackle = Math.max(nextCrackle, t); nextCrackle < t + .3;) { const big = Math.random() < .1; burst('white', rnd(900, 5200), rnd(.8, 4), l.fire * (big ? rnd(.25, .5) : rnd(.03, .2)), big ? .05 : rnd(.006, .025), bus.nature, nextCrackle + .02, 'bandpass', .0006); nextCrackle += -Math.log(1 - Math.random()) * .13; }
        if (l.rain > .2) for (nextDrop = Math.max(nextDrop, t); nextDrop < t + .3;) { tone('sine', rnd(900, 2600), .012 * l.rain * Math.random(), .001, .03, bus.nature, nextDrop + .02); nextDrop += rnd(.02, .12); }
        if (t > nextBird) { nextBird = t + rnd(5, 19) * (isEnv === 'winter' ? 2.4 : 1); if (light > .55 && l.rain < .4 && t > 3) bird(); }
        if (l.night > .6 && l.rain < .4 && isEnv !== 'winter') for (nextCricket = Math.max(nextCricket, t); nextCricket < t + .4;) { for (let i = 0; i < 3; i++) tone('sine', 4350 + (nextCricket % 2 > 1 ? 160 : 0), .0055 * l.night, .004, .035, bus.nature, nextCricket + .02 + i * .045); nextCricket += rnd(.42, .7); }
        if (l.night > .7 && t > nextOwl) { if (nextOwl) owl(); nextOwl = t + rnd(50, 130); }
      }
      if (vol.music > .01) { if (nextChord < t) nextChord = t + .2; if (nextChord < t + 1.6) { chord(nextChord); nextChord += MUS[env].len; } }
    },
    step(snow, wet) { if (!c || vol.nature < .01) return; const t = c.currentTime, v = rnd(.7, 1.1); if (snow) { burst('white', rnd(1500, 2100), .9, .05 * v, .13, bus.nature, t, 'bandpass', .02); burst('pink', rnd(420, 560), .8, .13 * v, .12, bus.nature, t + .02, 'bandpass', .018); burst('white', rnd(2500, 3400), 1.4, .028 * v, .07, bus.nature, t + .085); } else { burst('pink', rnd(190, 260), .9, .24 * v, .09); burst('white', rnd(1900, 3200), .7, .02 * v, .07, bus.nature, t + .015); if (wet > .3) burst('white', rnd(900, 1300), 2, .03 * wet, .11, bus.nature, t + .03); } },
    trail(k, p) { if (c && vol.nature > .01 && c.state === 'running') TRAIL[k]?.(p, c.currentTime + .01); },
    cue(k) {
      if (!c) return; const t = c.currentTime;
      if (k === 'match') { burst('white', 3200, .6, .12, .5, bus.nature, t, 'highpass', .05); burst('pink', 700, .5, .3, .9, bus.nature, t + .25, 'bandpass', .2); } if (k === 'lamp') { burst('white', 2600, 3, .16, .018, bus.nature, t); burst('white', 1700, 3, .12, .02, bus.nature, t + .07); }
      if (k === 'birds') for (let i = 0; i < 10; i++) burst('pink', rnd(500, 900), 1.2, .06, .09, bus.nature, t + i * .1 + rnd(0, .05), 'bandpass', .03); if (k === 'star') [86, 90, 93, 98].forEach((n, i) => tone('sine', mid(n), .02, .01, 1.6, bus.cue, t + i * .09, 0, bus.wet)); if (k === 'aurora') [62, 69, 74, 81].forEach((n, i) => tone('sine', mid(n), .018, 2.4, 9, bus.cue, t + i * .8, 0, bus.wet));
    },
    countdown(sec, toBreak) { if (!c || cues.length) return; const t = c.currentTime; for (let k = 5; k > 0; k--) if (sec > k) cues.push([tap(t + sec - k)]); cues.push(reed(t + sec, toBreak ? [55, 62, 67, 71] : [57, 62, 66, 69])); setTimeout(() => { cues = []; }, sec * 1000 + 500); },
    cancel() { for (const q of cues) for (const n of q) { try { n.stop ? n.stop() : n.gain.cancelScheduledValues(0); n.disconnect(); } catch (e) { } } cues = []; },
    chime(toBreak) { if (c) reed(c.currentTime + .02, toBreak ? [55, 62, 67, 71] : [57, 62, 66, 69]); },
  };
  return api;
})();
