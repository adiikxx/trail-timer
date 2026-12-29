'use strict';
const Lofi = (() => {
  const SR = 24000, HI = 44100, TAU = Math.PI * 2, mid = n => 440 * Math.pow(2, (n - 69) / 12), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const raw = { keys: [], gtr: [], kick: [], snare: [], rim: [], hat: [], open: [], shake: [], dust: [] }; let R = dice(Math.random() * 4294967296 >>> 0), oven = null, baked = false;
  const fade = (x, sr, sec) => { const n = sec * sr | 0, e = x.length; for (let i = 0; i < n; i++) x[e - 1 - i] *= i / n; };
  const level = (list, top) => { let m = 1e-9; for (const x of list) for (let i = 0; i < x.length; i++) { const a = x[i] < 0 ? -x[i] : x[i]; if (a > m) m = a; } for (const x of list) for (let i = 0; i < x.length; i++) x[i] *= top / m; return list; };

  function pianoNote(n) {
    const q = dice(n * 77 + 5), f = mid(n), sec = clamp(6.6 - (n - 36) * .062, 3, 6.6), len = sec * SR | 0, L = new Float32Array(len), Q = new Float32Array(len), B = 1.1e-4 * Math.pow(2, (n - 48) / 14), fc = 620 + .74 * f, tau0 = 3.9 * Math.pow(2, -(n - 60) / 21);
    for (let p = 1; p < 26; p++) {
      const fp = p * f * Math.sqrt(1 + B * p * p), a = Math.abs(Math.sin(Math.PI * p * .118)) / Math.sin(Math.PI * .118) * Math.pow(p, -.72) * Math.exp(-(fp - f) / fc); if (fp > 7600 || a < .0011 && p > 2) break;
      const tau = tau0 / (1 + fp / 1500), d = 2.1e-4 + 1.6e-4 * q(); for (const [k, t1, g, l, r] of [[1 - d, tau * .26, .66, .58, .42], [1 + d, tau, .36, .40, .60]]) {
        const w = TAU * fp * k / SR, m = Math.exp(-1 / (t1 * SR)), c = Math.cos(w) * m, s = Math.sin(w) * m; let x = 0, y = a * g; const gl = l * 2, gr = r * 2; for (let i = 0; i < len; i++) { const nx = x * c + y * s; y = y * c - x * s; x = nx; L[i] += x * gl; Q[i] += x * gr; }
      }
    }
    level([L, Q], .5); let a = 0, b = 0, h = 0; const nh = .16 * SR | 0; for (let i = 0; i < nh; i++) { const w = q() * 2 - 1, t = i / SR; a += (w - a) * .13; b += (a - b) * .2; h = b * Math.exp(-t / .02) * .5 + Math.sin(TAU * 84 * t) * Math.exp(-t / .034) * .035; L[i] += h; Q[i] += h * .8 + a * .012 * Math.exp(-t / .012); }
    const at = .0022 * SR; for (let i = 0; i < at * 4; i++) { const k = 1 - Math.exp(-i / at); L[i] *= k; Q[i] *= k; } fade(L, SR, .5); fade(Q, SR, .5); raw.keys.push({ n, d: [L, Q] });
  }

  function guitarNote(n) {
    const q = dice(n * 131 + 9), f = mid(n), sec = clamp(5.2 - (n - 40) * .055, 2.8, 5.2), len = sec * SR | 0, X = new Float32Array(len), damp = .5 * Math.pow(.13, clamp((n - 44) / 36, 0, 1)), T = SR / f + damp, N = Math.floor(T - .15), D = T - N, C = (1 - D) / (1 + D), g = Math.pow(10, -3 / (f * clamp(6 - (n - 40) * .065, 3.2, 6))), Z = new Float32Array(N);
    for (let p = 1; p < N / 2 && p * f < 6400; p++) { const a = Math.sin(Math.PI * p * .163) * Math.pow(p, -.95) * Math.exp(-p * f / (2300 + .9 * f)) * (.8 + .4 * q()), ph = q() * 1.2; for (let i = 0; i < N; i++) Z[i] += a * Math.sin(TAU * p * i / N + ph); }
    let i0 = 0, x1 = 0, y1 = 0; for (let i = 0; i < len; i++) { const v = Z[i0], nx = Z[i0 + 1 === N ? 0 : i0 + 1]; X[i] = v; const s = g * ((1 - damp) * v + damp * nx), y = C * (s - y1) + x1; x1 = s; y1 = y; Z[i0] = y; if (++i0 === N) i0 = 0; }
    const out = new Float32Array(len); let lo = 0; for (let i = 0; i < len; i++) { lo += (X[i] - lo) * .62; out[i] = lo; } for (const [fr, Qf, gn] of [[104, 9, .10], [212, 11, .13], [418, 9, .10], [690, 7, .06]]) { const w = TAU * fr / SR, al = Math.sin(w) / (2 * Qf), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let u1 = 0, u2 = 0, v1 = 0, v2 = 0; for (let i = 0; i < len; i++) { const u = X[i], v = b0 * (u - u2) - a1 * v1 - a2 * v2; u2 = u1; u1 = u; v2 = v1; v1 = v; out[i] += v * gn * 5; } }
    level([out], .5); let a = 0; for (let i = 0; i < .03 * SR; i++) { a += (q() * 2 - 1 - a) * .3; out[i] += a * .05 * Math.exp(-i / SR / .006); } for (let i = 0; i < 60; i++) out[i] *= .5 - .5 * Math.cos(Math.PI * i / 60); fade(out, SR, .6); raw.gtr.push({ n, d: [out] });
  }

  function drums() {
    const mk = (sec, fn) => { const x = new Float32Array(sec * HI | 0); fn(x); fade(x, HI, .01); return x; }, put = (k, x, top) => raw[k].push({ d: level([x], top) });
    for (let v = 0; v < 2; v++) put('kick', mk(.5, x => { const q = dice(v + 3); let p = 0, l = 0; for (let i = 0; i < x.length; i++) { const t = i / HI; p += TAU * (47 + 62 * Math.exp(-t / .021) + v) / HI; l += (q() * 2 - 1 - l) * .1; x[i] = Math.tanh(1.5 * Math.sin(p) * Math.exp(-t / .135) + l * .35 * Math.exp(-t / .006)) * Math.min(1, t / .002); } }), .9);
    for (let v = 0; v < 4; v++) put('snare', mk(.42, x => { const q = dice(v * 9 + 21); let a = 0, b = 0, p = 0; const k = .16 + .03 * v; for (let i = 0; i < x.length; i++) { const t = i / HI, w = q() * 2 - 1; a += (w - a) * .42; b += (a - b) * .085; p += TAU * (172 + 6 * v + 46 * Math.exp(-t / .012)) / HI; x[i] = ((a - b) * (.72 * Math.exp(-t / .052) + k * Math.exp(-t / .13)) + Math.sin(p) * .46 * Math.exp(-t / .055)) * Math.min(1, t / .0015); } }), .7);
    for (let v = 0; v < 3; v++) put('rim', mk(.14, x => { const q = dice(v * 5 + 71); let a = 0; for (let i = 0; i < x.length; i++) { const t = i / HI; a += (q() * 2 - 1 - a) * .3; x[i] = (Math.sin(TAU * (1620 + 40 * v) * t) * Math.exp(-t / .009) + .55 * Math.sin(TAU * 815 * t) * Math.exp(-t / .016) + a * .5 * Math.exp(-t / .012)) * Math.min(1, t / .0008); } }), .6);
    const hiss = (sec, dec, atk, seed, cut) => mk(sec, x => { const q = dice(seed); let l = 0, m = 0; for (let i = 0; i < x.length; i++) { const t = i / HI, w = q() * 2 - 1; l += (w - l) * cut; const h = w - l; m += (h - m) * .7; x[i] = m * Math.min(1, t / atk) * Math.exp(-Math.max(0, t - atk) / dec); } });
    for (let v = 0; v < 5; v++) put('hat', hiss(.16, .019 + .004 * v, .0012, v + 101, .55), .5); for (let v = 0; v < 2; v++) put('open', hiss(.5, .11, .002, v + 131, .5), .5); for (let v = 0; v < 3; v++) put('shake', hiss(.16, .026, .02, v + 151, .42), .5);
  }

  function dust() {
    const n = 14.4 * SR | 0, q = dice(4242), d = [new Float32Array(n), new Float32Array(n)], x = SR * .4 | 0; for (const c of d) { let a = 0, b = 0; const t = new Float32Array(n + x); for (let i = 0; i < n + x; i++) { const w = q() * 2 - 1; a += (w - a) * .35; b += (a - b) * .02; t[i] = (a - b * .7) * .0105; } for (let i = 0; i < n; i++) c[i] = i < x ? t[i] * Math.sin(i / x * 1.5708) + t[n + i] * Math.cos(i / x * 1.5708) : t[i]; }
    const pop = (at, v, f, dec, pan) => { const m = dec * 9 * SR | 0, s = q() < .5 ? -1 : 1; for (let i = 0; i < m; i++) { const t = i / SR, y = s * v * Math.cos(TAU * f * t) * Math.exp(-t / dec) * Math.min(1, i / 2 + .4), k = (at + i) % n; d[0][k] += y * (1 - pan); d[1][k] += y * pan; } };
    for (let i = 0; i < 150; i++) pop(q() * n | 0, .035 * Math.pow(10, -q() * 1.1), 1500 + 3600 * q(), .00022 + .0004 * q(), .2 + .6 * q()); for (let i = 0; i < 9; i++) { const at = q() * n | 0; for (let j = 0, m = 2 + q() * 4 | 0; j < m; j++) pop((at + q() * .05 * SR | 0) % n, .06 * (.4 + .6 * q()), 700 + 1700 * q(), .0004 + .0008 * q(), .3 + .4 * q()); }
    raw.dust.push({ d });
  }
  function* bake() { for (let n = 38; n <= 90; n += 4) { pianoNote(n); yield; } for (let n = 40; n <= 80; n += 4) { guitarNote(n); yield; } drums(); yield; dust(); baked = true; }
  const prep = (ms = 5) => { if (baked) return true; oven = oven || bake(); const end = performance.now() + ms; while (!oven.next().done) if (performance.now() > end) return false; return true; };

  const TONES = { M9: [4, 7, 11, 14], M7: [4, 7, 11, 12], 69: [4, 7, 9, 14], m9: [3, 7, 10, 14], m7: [3, 7, 10, 12], m11: [3, 7, 10, 17], m6: [3, 7, 9, 14], 13: [4, 10, 14, 21], s13: [5, 10, 14, 21], d7: [0, 3, 6, 9], alt: [4, 10, 13, 20] };
  const chords = s => s.split(' ').map(w => { const [, r, q] = /^(\d+)\.(\w+)$/.exec(w); return { r: +r, q, t: TONES[q] }; });
  const FORM = {
    major: { A: ['0.M9 9.m9 2.m9 7.s13', '5.M9 4.m7 2.m9 7.s13', '0.M9 4.m7 5.M9 5.m6', '2.m9 7.13 0.M9 9.m9', '5.M9 7.s13 4.m7 9.m9', '0.M9 1.d7 2.m9 7.13', '0.M9 11.m7 9.m9 5.M9', '5.M9 5.m6 4.m7 9.m9'], B: ['9.m9 5.M9 0.M9 7.s13', '5.M9 4.m7 2.m9 0.M9', '9.m9 4.m7 5.M9 7.s13', '2.m9 4.m7 5.M9 5.m6', '9.m9 2.m9 7.s13 0.69'], end: ['2.m9 7.s13 0.M9 0.69', '5.M9 5.m6 0.M9 0.69'], sc: [0, 2, 4, 5, 7, 9, 11], pe: [0, 2, 4, 7, 9] },
    minor: { A: ['0.m9 8.M9 3.M9 10.s13', '0.m9 5.m9 10.s13 3.M9', '8.M9 7.m7 0.m9 0.m11', '5.m9 10.s13 0.m9 0.m9', '0.m9 3.M9 5.m9 8.M9', '8.M9 10.s13 0.m9 3.M9'], B: ['8.M9 10.s13 0.m9 3.M9', '5.m9 7.m7 8.M9 10.s13', '3.M9 10.s13 5.m9 8.M9', '5.m9 0.m9 8.M9 7.m7'], end: ['5.m9 10.s13 0.m9 0.m9', '8.M9 7.m7 0.m9 0.m9'], sc: [0, 2, 3, 5, 7, 8, 10], pe: [0, 3, 5, 7, 10] },
  };
  const MOOD = {
    winter: { bpm: [67, 72], minor: .25, keys: [2, 7, 9], gt: .9, soft: .6 }, coast: { bpm: [74, 80], minor: .1, keys: [0, 5, 7], gt: 1.15, soft: .2 }, autumn: { bpm: [70, 76], minor: .55, keys: [5, 2, 10], gt: 1, soft: .35 },
    blossom: { bpm: [76, 82], minor: .05, keys: [4, 9, 2], gt: 1, soft: .25 }, fjord: { bpm: [66, 72], minor: .7, keys: [4, 9, 11], gt: 1, soft: .5 }, moor: { bpm: [69, 75], minor: .5, keys: [7, 2, 0], gt: 1.1, soft: .45 },
    larch: { bpm: [72, 78], minor: .2, keys: [10, 3, 5], gt: 1, soft: .3 }, canyon: { bpm: [73, 79], minor: .6, keys: [9, 4, 2], gt: 1.3, soft: .3 }, aurora: { bpm: [64, 69], minor: .4, keys: [1, 6, 11], gt: .85, soft: .75 },
  };
  const RHY = [[[0, 3], [3, 3], [6, 4], [10, 7]], [[2, 2], [4, 2], [6, 6], [14, 6]], [[4, 2], [6, 2], [8, 4], [12, 7]], [[0, 6], [6, 2], [8, 9]], [[3, 3], [6, 2], [8, 2], [10, 8]], [[0, 2], [2, 2], [4, 6], [11, 3], [14, 8]], [[0, 4], [6, 4], [12, 8]], [[2, 4], [7, 3], [10, 2], [12, 8]], [[0, 3], [3, 5], [8, 3], [11, 8]]];
  const ARC = [[0, 1, 2, 1, 0], [0, 2, 1, -1, 0], [0, -1, -2, 0, 1], [0, 1, -1, -2, -1], [0, 3, 2, 1, 0], [0, 1, 3, 2, 4], [0, -2, -1, 1, 0], [0, 2, 4, 3, 1]];
  const KICK = [[0, 10], [0, 7, 10], [0, 3, 10], [0, 10, 11], [0, 9]], COMP = [[[0, 'all', 10], [10, 'up', 6]], [[0, 'all', 7], [7, 'up', 3], [10, 'up', 6]], [[0, 'all', 16]], [[0, 'low', 16], [2, 2, 14], [4, 3, 12], [6, 2, 10], [10, 3, 6], [12, 2, 4]], [[0, 'low', 16], [3, 'up', 6], [8, 'low', 8], [11, 'up', 5]], [[0, 'all', 6], [6, 'up', 10]]];
  const PICK = [[[0, -1], [3, 1], [4, 2], [6, 3], [8, 0], [10, 2], [12, 3], [14, 1]], [[0, -1], [2, 0], [4, 2], [6, 1], [8, 3], [11, 2], [14, 1]], [[0, -1], [4, 1], [6, 2], [8, 3], [12, 2]]];
  const pick = a => a[R() * a.length | 0], rnd = (a, b) => a + R() * (b - a);

  function voicing(root, tones, prev, lo, hi) {
    const pcs = [...new Set(tones.map(t => (root + t) % 12))], c = (lo + hi) / 2; let best = null, cost = 1e9; for (let b = lo; b < lo + 14; b++) { if (!pcs.includes(b % 12)) continue; const v = [b]; for (let n = b + 1; v.length < pcs.length; n++) if (pcs.includes(n % 12) && !v.some(x => x % 12 === n % 12)) v.push(n); const m = v.reduce((s, x) => s + x, 0) / v.length; let k = Math.abs(m - c) * .55 + (v[v.length - 1] > hi ? 6 : 0) + (v[1] - v[0] < 2 ? 5 : 0) + (v[v.length - 1] - v[v.length - 2] < 2 ? 4 : 0); if (prev) for (let i = 0; i < v.length; i++) k += Math.abs(v[i] - prev[Math.min(i, prev.length - 1)]) * .5; if (k < cost) { cost = k; best = v; } }
    return best;
  }
  const rub = (n, list) => list.some(x => { const d = n - x; return d === 1 || d === 13 || d === 25 || d === -1 || d === -13; });
  const voiced = (song, prog) => { let v = null; return prog.map(ch => { const o = { ...ch }; o.v = v = voicing(song.key + ch.r, ch.t, v, 53, 72); o.g = v.filter(n => !v.includes(n + 1)); return o; }); };
  const ladder = (song, ch, lo, hi, all, near = []) => { const pcs = ch.t.map(t => (song.key + ch.r + t) % 12), rt = (song.key + ch.r) % 12, sc = (all ? song.f.sc : song.f.pe).map(x => (x + song.key) % 12), out = []; for (let n = lo; n <= hi; n++) { if (rub(n, ch.v) || rub(n, near)) continue; const p = n % 12, tone = pcs.includes(p) || p === rt && ch.q !== 'M9' && ch.q !== 'M7'; if (tone) out.push({ n, tone }); else if (sc.includes(p) && !pcs.some(x => (x - p + 12) % 12 === 1 || (p - x + 12) % 12 === 1)) out.push({ n, tone: false }); } return out; };
  const nearest = (L, n, tone) => { let b = 0, d = 99; L.forEach((x, i) => { if (tone && !x.tone) return; const k = Math.abs(x.n - n); if (k < d) { d = k; b = i; } }); return b; };

  function tune(song, prog, lo, hi) {
    const rh = pick(RHY), arc = pick(ARC), ar2 = pick(ARC), rh2 = R() < .55 ? rh : pick(RHY), bars = prog.length, out = []; let at = (lo + hi) / 2 + rnd(-3, 3), prior = 0;
    const say = (bar, rhythm, curve, home) => { const ch = prog[bar], L = ladder(song, ch, lo, hi); let i = nearest(L, at, true); rhythm.forEach(([s, d], k) => { const b = bar + (s >> 4), c = prog[b % bars], M = b === bar ? L : ladder(song, c, lo, hi), last = k === rhythm.length - 1; let j = clamp(i + (curve[k] || 0), 0, L.length - 1), n = L[j].n; if (last && home != null) { const T = M.filter(x => x.n % 12 === home % 12), y = (T.length ? T : M).reduce((p, x) => Math.abs(x.n - n) < Math.abs(p.n - n) ? x : p); n = y.n; } const firm = k === 0 || last || s % 8 === 0 || d > 4; j = nearest(M, n, firm); if (k && !last && M[j].n === prior && R() < .7) j = nearest(M, prior + (R() < .5 ? 3 : -3), firm); n = prior = M[j].n; out.push({ s: bar * 16 + s, d, n, v: rnd(.5, .62) + (k === 0 ? .05 : 0) + (last ? .04 : 0) }); if (last) at = clamp(n + rnd(-3, 3), lo + 4, hi - 4); }); };
    const top = song.key + 12 * Math.round(((lo + hi) / 2 - song.key) / 12); for (let b = 0; b < bars; b += 4) { const fin = b + 4 >= bars; say(b, rh, arc, null); if (R() < .35) say(b + 1, [[8, 2], [10, 2], [12, 5]], [0, 1, 0], null); say(b + 2, rh2, R() < .6 ? arc : ar2, fin ? top + (song.minor ? 3 : 4) : null); if (R() < .4) say(b + 3, [[6, 2], [8, 9]], [1, 0], fin ? top : null); }
    const used = []; out.sort((a, b) => a.s - b.s).forEach(e => { const p = used[used.length - 1]; if (p && e.s - p.s < 2) return; if (p) p.d = Math.min(p.d + 2, e.s - p.s + (Math.abs(e.n - p.n) < 3 ? .2 : 1.6)); used.push(e); }); const z = used[used.length - 1]; if (z) z.d += 2;
    return used.map(e => { const b = e.s >> 4, edge = b * 16 + 16 - e.s, nx = prog[(b + 1) % bars]; if (e.d > edge && (rub(e.n, nx.v) || rub(e.n, [nx.v[0] - 12]))) e.d = Math.max(1.6, edge); return e; });
  }

  let last = '', count = 0;
  function compose(mood) {
    const m = MOOD[mood] || MOOD.winter, minor = R() < m.minor, f = minor ? FORM.minor : FORM.major, song = { minor, f, key: pick(m.keys), bpm: Math.round(rnd(...m.bpm)), swing: rnd(.555, .605), bars: [], mood }; let a; do a = pick(f.A); while (a === last); last = a;
    const A = chords(a), B0 = chords(pick(f.B.filter(x => x !== a))), E = voiced(song, chords(pick(f.end))), A2 = voiced(song, R() < .5 ? [...A, ...A] : [...A, ...A.slice(0, 2), ...chords(pick(f.end)).slice(0, 2)]), B = voiced(song, [...B0, ...B0]), soft = R() < m.soft, cA = pick([0, 1, 4, 5]), cB = pick([2, 3, 0]), kA = pick(KICK), kB = pick(KICK), pk = pick(PICK);
    const tA = tune(song, A2, 69, 86), tB = tune(song, B, 62, 79), tP = tune(song, B, 67, 84), S = [], add = (n, prog, o) => S.push({ n, prog, ...o }), G = m.gt;
    add(4, A2, { comp: R() < .5 ? 2 : 3, dr: 0, bass: 0, arp: R() < .5 * G }); add(8, A2, { comp: cA, dr: 1, bass: 1, lead: tA, on: 'k' }); add(8, A2, { comp: cA, dr: 2, bass: 2, lead: tA, on: 'k', vary: 1, arp: R() < .3 * G ? 2 : 0, fill: 1 });
    add(8, B, { comp: 2, dr: 2, bass: 2, lead: tB, on: 'g', k: kB }); if (R() < .7) add(8, A2, { comp: cA, dr: 2, bass: 2, lead: tA, on: 'k', vary: 1, fill: R() < .5 });
    add(R() < .5 ? 4 : 8, B, { comp: cB === 0 ? 2 : cB, dr: 0, bass: 0, arp: 1, lead: R() < .5 ? tP : null, on: 'k', vary: 2 }); if (R() < .55 * G) add(8, B, { comp: cA, dr: 2, bass: 2, lead: tB, on: 'g', k: kB, vary: 1 });
    add(8, A2, { comp: cA, dr: 2, bass: 2, lead: tA, on: 'k', vary: 1, arp: R() < .7 * G ? 2 : 0, fill: 1 }); add(4, E, { comp: 2, dr: R() < .5 ? 3 : 0, bass: 1, out: 1 });
    S.forEach((s, si) => { for (let b = 0; b < s.n; b++) {
      const ch = s.prog[b % s.prog.length], nx = b + 1 < s.n ? s.prog[(b + 1) % s.prog.length] : S[si + 1]?.prog[0] || ch, root = song.key + ch.r, ev = [], v = ch.v, end = s.out && b === s.n - 1, close = b % 4 === 3, E2 = (k, st, n, vel, d, o) => ev.push({ k, s: st, n, v: vel, d, ...o });
      const lay = (st, w, d, vel) => { const ns = w === 'all' ? v : w === 'low' ? v.slice(0, 2) : w === 'up' ? v.slice(1) : [v[Math.min(w, v.length - 1)]], roll = R() < .3 ? .03 : .011; ns.forEach((n, i) => E2('piano', st, n, vel * (1 - .05 * (ns.length - 1 - i)) * rnd(.9, 1.08), d, { o: i * roll })); };
      if (end) { lay(0, 'all', 30, .42); E2('piano', 0, root % 12 + 36, .42, 30); const T = ladder(song, ch, 72, 88).filter(x => x.tone); [2, 5, 9].forEach((st, i) => T[i] && E2('piano', st, T[i].n, .36 - .05 * i, 24)); }
      else if (s.arp === 1 && si !== 0 && !s.lead && R() < .5) lay(0, 'all', 16, .3); else for (const [st, w, d] of COMP[close && R() < .4 ? 2 : s.comp]) if (st === 0 || R() < .9) lay(st, w, d, (st ? .31 : .40) * (s.on === 'g' ? .92 : 1) * (s.dr ? 1 : 1.08));
      if (!s.bass && !end && s.comp !== 3) E2('piano', 0, root % 12 + (root % 12 < 4 ? 48 : 36), .36, 16);
      if (s.lead) for (const e of s.lead) if (e.s >= b * 16 && e.s < b * 16 + 16) {
        let n = e.n, st = e.s - b * 16, vel = e.v; if (s.vary && R() < .1 * s.vary && e.d < 4) continue; if (s.on === 'g') { E2('gtr', st, n, vel * .98, e.d, { vib: e.d > 5, sl: R() < .16 && e.d > 2 }); if (e.d > 5 && R() < .45) { const T = ladder(song, ch, n - 9, n - 3).filter(x => x.tone); if (T.length) E2('gtr', st, T[T.length - 1].n, vel * .55, Math.min(e.d, 16 - st), { o: .014 }); } }
        else { E2('piano', st, n, vel * (s.vary === 2 ? .85 : 1), e.d, { hi: 1 }); if (e.d > 5 && R() < .3) { const T = ladder(song, ch, n - 9, n - 3).filter(x => x.tone); if (T.length) E2('piano', st, T[T.length - 1].n, vel * .55, Math.min(e.d, 16 - st), { o: .012 }); } if (s.vary && R() < .1 && e.d > 3) { const T = ladder(song, ch, n - 3, n - 1, true); if (T.length) E2('piano', st, T[T.length - 1].n, vel * .4, 1, { o: -.07 }); } }
      }
      const g = ch.g; if (s.arp && !end) { const low = root % 12 + (root % 12 < 4 ? 48 : 36); for (const [st, i] of s.arp === 2 ? pk.filter((x, i) => i % 2 === 0) : pk) E2('gtr', st, i < 0 ? Math.max(40, low) : g[i % g.length], (i < 0 ? .44 : .39) * (s.arp === 2 ? .8 : 1) * rnd(.85, 1.1), 16 - st); }
      if (s.fill && (b % 4 === 1 || close) && R() < .62 * G) { const held = s.lead ? s.lead.filter(e => e.s + e.d > b * 16 && e.s < b * 16 + 18).map(e => e.n) : [], L = ladder(song, ch, 60, 76, false, held), i = nearest(L, 67 + rnd(-3, 3), true), up = R() < .5 ? 1 : -1, F = pick([[8, 10, 12], [6, 8, 11], [10, 12], [8, 11, 14]]); F.forEach((st, k) => { const x = L[clamp(i + up * k, 0, L.length - 1)]; if (x) E2('gtr', st, x.n, .5 - .03 * k, Math.min(5, 16.5 - st), { sl: k === 0 && R() < .3 }); }); }
      const br = r => { let n = r % 12 + 24; while (n < 33) n += 12; return n; }, bn = br(root), bx = br(song.key + nx.r); if (s.bass) { const five = ch.q === 'd7' ? bn + 6 : bn + 7 > 46 ? bn - 5 : bn + 7; if (end || s.bass === 1) E2('bass', 0, bn, .6, end ? 26 : 13); else { E2('bass', 0, bn, .64, 7); const pat = R(); if (pat < .5) E2('bass', 10, bn, .5, 4); else if (pat < .8) { E2('bass', 7, bn, .42, 2); E2('bass', 10, five, .5, 4); } else E2('bass', 8, five, .48, 5); if (close ? R() < .7 : R() < .28) E2('bass', 14, bx + (R() < .5 ? -1 : bx > bn ? -2 : 2), .4, 2); } }
      if (s.dr && !end) {
        const kk = s.k || kA, lite = s.dr === 1 || s.dr === 3, stop = b === s.n - 1 && s.dr === 2; for (const st of kk) if (!(lite && st % 4 && st !== 10) && !(stop && st > 9)) E2('kick', st, 0, st ? rnd(.66, .78) : .86); for (const st of [4, 12]) if (!(stop && st === 12 && R() < .3)) E2(soft || s.dr === 1 && R() < .5 ? 'rim' : 'snare', st, 0, rnd(.74, .86));
        if (!lite && R() < .22) E2('snare', pick([7, 9, 15]), 0, rnd(.12, .2)); for (let st = 0; st < 16; st += 2) if (R() < (lite ? .86 : .95)) E2(soft ? 'shake' : 'hat', st, 0, (st % 4 ? .62 : .4) * rnd(.75, 1.15)); if (!lite && !soft) { if (R() < .3) E2('hat', pick([3, 7, 11, 15]), 0, .26); if (close && R() < .5) E2('open', 14, 0, .34); } if (stop) [13, 14, 15].forEach(st => R() < .55 && E2('snare', st, 0, .16 + .05 * (st - 13)));
      }
      song.bars.push(ev);
    } }); song.form = S.map(s => `${s.n}${s.lead ? s.on : '-'}${s.arp ? 'a' : ''}${s.dr}`).join(' '); song.a = a; return song;
  }

  const MIX = { piano: .92, gtr: 1.55, bass: .165, kick: .25, snare: .19, rim: .17, hat: .13, open: .095, shake: .125, dust: 1.5 };
  let c = null, N = null, B = null, song = null, beat = 0, next = 0, mood = 'winter', gone = false; const node = (n, o) => { for (const k in o) n[k].value = o[k]; return n; };
  function build(ctx, out, wet) {
    prep(1e9); c = ctx; song = null; next = 0; const g = v => node(c.createGain(), { gain: v }), bq = (type, f, q, gn = 0) => { const n = node(c.createBiquadFilter(), { frequency: f, Q: q, gain: gn }); n.type = type; return n; }, buf = (x, sr) => { const b = c.createBuffer(x.d.length, x.d[0].length, sr); x.d.forEach((d, i) => b.getChannelData(i).set(d)); return b; };
    B = {}; for (const k in raw) B[k] = raw[k].map(x => ({ n: x.n, b: buf(x, 'keys gtr dust'.includes(k) ? SR : HI) }));
    const sum = g(1), hp = bq('highpass', 36, .5), sat = c.createWaveShaper(), lp = bq('lowpass', 7800, .35), dip = bq('peaking', 330, .8, -1.6), wow = c.createDelay(.1), duck = g(1), keys = g(1), gt = g(1), pan = c.createStereoPanner(), low = bq('lowpass', 640, .4), dr = g(1), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; cv[i] = Math.tanh(1.35 * x) / 1.35; } sat.curve = cv; wow.delayTime.value = .02; for (const [f, d] of [[.47, .00062], [.83, .00026], [6.1, .000022]]) { const o = node(c.createOscillator(), { frequency: f }), a = g(d); o.connect(a); a.connect(wow.delayTime); o.start(); }
    pan.pan.value = .26; keys.connect(duck); gt.connect(pan); pan.connect(duck); duck.connect(dip); dip.connect(sum); low.connect(sum); dr.connect(sum); sum.connect(hp); hp.connect(sat); sat.connect(lp); lp.connect(wow); const fin = g(1.2); wow.connect(fin); fin.connect(out); const send = g(.34); duck.connect(send); send.connect(wet); const sn = g(.05); dr.connect(sn); sn.connect(wet);
    const echo = c.createDelay(1.5), fb = g(.3), el = bq('lowpass', 1500, .3), eg = g(.24), ep = c.createStereoPanner(); ep.pan.value = -.35; gt.connect(eg); eg.connect(echo); echo.connect(el); el.connect(fb); fb.connect(echo); el.connect(ep); ep.connect(duck); const ds = c.createBufferSource(), dg = g(MIX.dust); ds.buffer = B.dust[0].b; ds.loop = true; ds.connect(dg); dg.connect(out); ds.start(); N = { keys, gt, low, dr, duck, echo, bq, g };
  }
  function voice(bank, n, v, t, d, to, gain, cut, rel, o) {
    let s = bank[0]; for (const x of bank) if (Math.abs(x.n - n) < Math.abs(s.n - n)) s = x; const q = c.createBufferSource(), f = N.bq('lowpass', cut, .3), g = N.g(0), rt = Math.pow(2, (n - s.n) / 12); q.buffer = s.b; q.playbackRate.value = rt; q.connect(f); f.connect(g); g.connect(to); g.gain.setValueAtTime(gain, t); g.gain.setTargetAtTime(0, t + d, rel);
    if (o.sl) { q.playbackRate.setValueAtTime(rt * .944, t); q.playbackRate.linearRampToValueAtTime(rt, t + .085); } if (o.vib) for (let i = 0, w = t + .34; w < t + d && i < 40; i++, w += .045) q.playbackRate.linearRampToValueAtTime(rt * (1 + .0021 * Math.min(1, i / 9) * Math.sin(i * 1.53)), w); q.start(t); q.stop(t + d + rel * 7);
  }
  function bass(n, v, t, d) { const f = mid(n), g = N.g(0); g.connect(N.low); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * MIX.bass, t + .014); g.gain.setTargetAtTime(v * MIX.bass * .62, t + .02, .22); g.gain.setTargetAtTime(0, t + d, .055); for (const [type, k, a] of [['sine', 1, .66], ['triangle', 1, .4], ['sine', 2, .34], ['sine', 3, .1]]) { const o = c.createOscillator(), q = N.g(a); o.type = type; o.frequency.value = f * k; o.connect(q); q.connect(g); o.start(t); o.stop(t + d + .45); } }
  function hit(k, v, t) { const q = c.createBufferSource(), g = N.g(v * MIX[k]); q.buffer = pick(B[k]).b; q.playbackRate.value = rnd(.985, 1.015); q.connect(g); g.connect(N.dr); q.start(t); if (k === 'kick') { N.duck.gain.setTargetAtTime(1 - .16 * v, t, .012); N.duck.gain.setTargetAtTime(1, t + .075, .13); } }
  function play(e, t, st) {
    const h = e.k === 'kick' ? rnd(-.002, .003) : e.k === 'hat' || e.k === 'shake' ? rnd(-.004, .006) : e.k === 'snare' || e.k === 'rim' ? rnd(.004, .012) : e.k === 'bass' ? rnd(0, .008) : rnd(.002, .02), at = Math.max(c.currentTime + .005, t + h + (e.o || 0)), d = (e.d || 1) * st;
    if (e.k === 'piano') voice(B.keys, e.n, e.v, at, d, N.keys, Math.pow(e.v, 1.25) * MIX.piano * (e.n < 48 ? .8 : 1), 760 + 4300 * Math.pow(e.v, 1.4) + mid(e.n) * 1.1, e.hi ? .2 : .14, e); else if (e.k === 'gtr') voice(B.gtr, e.n, e.v, at, d, N.gt, Math.pow(e.v, 1.2) * MIX.gtr, 1100 + 4600 * Math.pow(e.v, 1.25) + mid(e.n), .16, e); else if (e.k === 'bass') bass(e.n, e.v, at, d); else hit(e.k, e.v, at);
  }
  return {
    prep, build, get song() { return song; }, get bar() { return beat / 4 | 0; }, seed(s) { R = dice(s); song = null; last = ''; next = 0; }, mood(m) { mood = m; }, raw, compose, MIX,
    tick(t, ahead = 1.8) {
      if (!c) return; if (next < t) next = t + (song ? .12 : .6); while (next < t + ahead) {
        if (!song || beat >= song.bars.length * 4) { const wait = song ? rnd(7, 11) : 0; song = compose(mood); beat = 0; next += wait; N.echo.delayTime.setValueAtTime(clamp(60 / song.bpm * .75, .2, 1.4), Math.max(t, next - .1)); if (next >= t + ahead) return; }
        const q = 60 / song.bpm, st = q / 4, at = beat % 4 * 4; for (const e of song.bars[beat >> 2]) if (e.s >= at && e.s < at + 4) { const i = e.s - at; play(e, next + (i % 2 ? (i - 1) * st + 2 * st * song.swing : i * st), st); } next += q; beat++;
      }
    },
  };
})();
