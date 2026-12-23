'use strict';
const Horse = (() => {
  const { smin } = Sculpt, TAU = Math.PI * 2;
  function curves(rows, n = 96) {
    const m = rows[0].length - 1, lo = rows[0][0], st = (rows.at(-1)[0] - lo) / n, T = new Float32Array((n + 2) * m), sl = (i, c) => { const p = rows[Math.max(0, i - 1)], q = rows[Math.min(rows.length - 1, i + 1)]; return (q[c] - p[c]) / (q[0] - p[0]); };
    for (let q = 0, i = 0; q < n + 2; q++) { const t = Math.min(lo + q * st, rows.at(-1)[0]); while (i < rows.length - 2 && t > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], w = b[0] - a[0], u = (t - a[0]) / w, u2 = u * u, u3 = u2 * u; for (let c = 1; c <= m; c++) T[q * m + c - 1] = a[c] * (2 * u3 - 3 * u2 + 1) + b[c] * (3 * u2 - 2 * u3) + w * (sl(i, c) * (u3 - 2 * u2 + u) + sl(i + 1, c) * (u3 - u2)); }
    return { T, m, lo, st, n, hi: lo + n * st };
  }
  function loft(rows) {
    const { T, lo, st, n } = curves(rows);
    return (x, a, b) => {
      let q = (a - lo) / st; const o = q < 0 ? -q * st : q > n ? (q - n) * st : 0; q = q < 0 ? 0 : q > n ? n : q; let i = q | 0; const f = q - i; i *= 7; const j = i + 7, g = k => T[i + k] + (T[j + k] - T[i + k]) * f;
      const mid = g(3), up = b > mid, h = up ? g(0) - mid : mid - g(1), w = g(2), c = up ? g(4) : g(5), X = Math.abs(x - g(6)) / w, V = Math.abs(b - mid) / h, k = Math.sqrt(X * X + V * V + c * X * V), d = k * (k - 1) / (Math.sqrt(X * X / (w * w) + V * V / (h * h)) + 1e-6);
      return o ? d > 0 ? Math.hypot(d, o) : o : d;
    };
  }
  const egg = (cx, cy, cz, rx, ry, rz, t, k) => { const c = Math.cos(t), s = Math.sin(t); return { k, y0: cy - Math.max(ry, rz) - k, y1: cy + Math.max(ry, rz) + k, z0: cz - Math.max(ry, rz) - k, z1: cz + Math.max(ry, rz) + k, f(x, y, z) { y -= cy; z -= cz; const a = (y * c + z * s) / ry, b = (z * c - y * s) / rz, e = (x - cx) / rx, q = Math.sqrt(a * a + b * b + e * e); return q < 1e-5 ? -Math.min(rx, ry, rz) : q * (q - 1) / Math.sqrt(a * a / (ry * ry) + b * b / (rz * rz) + e * e / (rx * rx)); } }; };

  const TRUNK = [[-.82, 1.38, 1.2, .08, 1.29, 0, 0, 0], [-.75, 1.45, 1.11, .125, 1.28, .1, 0, 0], [-.66, 1.505, 1.05, .165, 1.27, .3, 0, 0], [-.55, 1.543, 1.01, .195, 1.26, .4, 0, 0], [-.44, 1.558, .975, .216, 1.24, .4, 0, 0], [-.32, 1.545, .935, .24, 1.2, .3, 0, 0], [-.18, 1.517, .884, .265, 1.16, .2, 0, 0], [-.04, 1.498, .848, .279, 1.14, .2, -.1, 0], [.1, 1.5, .83, .274, 1.12, .3, -.1, 0], [.22, 1.525, .824, .252, 1.1, .4, 0, 0], [.33, 1.565, .835, .228, 1.1, .4, 0, 0], [.42, 1.582, .858, .207, 1.1, .4, .1, 0], [.51, 1.562, .9, .19, 1.12, .4, .2, 0], [.6, 1.49, .96, .17, 1.15, .4, .2, 0], [.69, 1.38, 1.04, .135, 1.17, .2, 0, 0], [.76, 1.28, 1.1, .08, 1.18, 0, 0, 0]];
  const NK = { y: 1.28, z: .52, c: .616, s: .788 }, NECK = [[-.1, .33, -.28, .14, 0, .3, 0, 0], [.05, .305, -.285, .158, -.04, .4, 0, 0], [.17, .262, -.264, .148, -.04, .4, 0, 0], [.29, .23, -.233, .125, -.03, .4, 0, 0], [.41, .208, -.196, .105, -.02, .4, -.1, 0], [.53, .184, -.16, .091, -.01, .4, -.1, 0], [.64, .155, -.13, .081, 0, .4, -.1, 0], [.75, .112, -.11, .072, 0, .3, 0, 0], [.85, .06, -.1, .06, 0, .1, 0, 0]];
  const FORE = [[1.18, .64, .46, .03, .15], [1.1, .655, .4, .056, .152], [1.02, .648, .37, .07, .152], [.94, .62, .37, .073, .15], [.86, .597, .398, .068, .147], [.78, .584, .428, .06, .143], [.7, .574, .446, .052, .14], [.62, .565, .457, .047, .138], [.56, .561, .459, .046, .137, -.1], [.515, .567, .452, .052, .136, -.2], [.475, .569, .448, .054, .135, -.2], [.435, .561, .455, .05, .134, -.1], [.395, .547, .462, .039, .133], [.34, .541, .464, .031, .132], [.285, .541, .462, .032, .131], [.25, .546, .453, .038, .13], [.222, .553, .444, .041, .13], [.195, .564, .452, .038, .13], [.165, .58, .478, .033, .13], [.135, .597, .497, .033, .13], [.11, .612, .51, .039, .13], [.09, .624, .516, .048, .13, -.1], [.06, .645, .518, .054, .13, -.15], [.03, .667, .53, .06, .13, -.15], [0, .689, .548, .064, .13, -.15]];
  const HIND = [[1.24, -.5, -.68, .03, .14], [1.15, -.42, -.77, .07, .155], [1.06, -.372, -.797, .095, .163], [.98, -.366, -.787, .1, .167], [.91, -.386, -.763, .092, .166], [.84, -.426, -.743, .079, .161], [.77, -.481, -.739, .066, .155], [.71, -.532, -.752, .054, .148], [.665, -.57, -.778, .046, .143], [.625, -.6, -.81, .045, .14, 0, .6], [.59, -.622, -.82, .05, .137, 0, .62], [.55, -.639, -.808, .055, .135, -.1, .6], [.51, -.654, -.799, .051, .134, -.1, .55], [.47, -.673, -.791, .043, .133], [.42, -.691, -.785, .035, .132], [.35, -.697, -.782, .031, .131], [.3, -.697, -.783, .032, .131], [.262, -.69, -.791, .038, .13], [.232, -.683, -.8, .041, .13], [.205, -.673, -.793, .038, .13], [.17, -.657, -.763, .033, .13], [.135, -.639, -.742, .032, .13], [.11, -.625, -.729, .037, .13], [.09, -.612, -.721, .045, .13, -.1], [.06, -.592, -.718, .051, .13, -.15], [.03, -.571, -.706, .056, .13, -.15], [0, -.55, -.688, .059, .13, -.15]];
  const HD = { y: 2, z: 1.09, c: .643, s: -.766 }, HEAD = [[-.02, -.02, -.09, .04, -.05, 0, 0, 0], [.05, .023, -.14, .07, -.045, 0, 0, 0], [.11, .036, -.2, .082, -.04, -.1, .2, 0], [.17, .039, -.232, .085, -.035, -.3, .4, 0], [.23, .036, -.235, .079, -.035, -.4, .5, 0], [.3, .03, -.214, .067, -.04, -.4, .5, 0], [.38, .025, -.183, .057, -.045, -.3, .4, 0], [.45, .022, -.157, .052, -.05, -.2, .3, 0], [.51, .021, -.143, .053, -.055, -.1, .1, 0], [.555, .014, -.135, .053, -.055, -.1, 0, 0], [.59, -.006, -.117, .044, -.055, 0, 0, 0], [.612, -.036, -.09, .026, -.06, 0, 0, 0]];
  const fr = (q, p, dir) => { const b = p[1], a = p[2]; p[1] = b * q.c + a * q.s + (dir ? 0 : q.y); p[2] = a * q.c - b * q.s + (dir ? 0 : q.z); return p; }, along = (q, y, z) => (z - q.z) * q.c + (y - q.y) * q.s, across = (q, y, z) => (y - q.y) * q.c - (z - q.z) * q.s;

  function skeleton(D) {
    const w = D ? 1.16 : 1, on = (q, b, a) => { const p = fr(q, [0, b, a]); return [p[1], p[2]]; }, n = (p, x, q, b, a) => [p, x, ...on(q, b, a)];
    const J = { body: [null, 0, 1.22, 0], chest: ['body', 0, 1.28, .3], croup: ['body', 0, 1.36, -.36], n1: n('chest', 0, NK, -.02, .06), n2: n('n1', 0, NK, -.01, .27), n3: n('n2', 0, NK, 0, .47), n4: n('n3', 0, NK, 0, .66), head: n('n4', 0, HD, -.06, .03), jaw: n('head', 0, HD, -.1, .17) };
    [[1.45, -.78], [1.41, -.865], [1.28, -.915], [1.12, -.93], [.95, -.925], [.78, -.915]].forEach((q, i) => J['t' + (i + 1)] = [i ? 't' + i : 'croup', 0, ...q]);
    for (const [s, k] of [['L', 1], ['R', -1]]) {
      J['ear' + s] = n('head', k * .052, HD, -.012, .03);
      for (const [nm, p, x, y, z] of [['fs', 'chest', .12, 1.4, .43], ['fh', 'fs', .16, 1.13, .665], ['fr', 'fh', .148, .9, .49], ['fc', 'fr', .136, .475, .508], ['fp', 'fc', .13, .222, .497], ['fo', 'fp', .13, .09, .578], ['hf', 'croup', .13, 1.25, -.6], ['ht', 'hf', .168, .9, -.455], ['hc', 'ht', .136, .56, -.7], ['hp', 'hc', .13, .228, -.737], ['ho', 'hp', .13, .09, -.66]]) J[nm + s] = [p === 'chest' || p === 'croup' ? p : p + s, x * k * w, y, z];
    }
    return J;
  }

  function sculpt(D) {
    const fat = (rows, h, w, x = 1, lo = h, dy = 0) => rows.map(([a, t, b, ww, m, c, l, s]) => [a, m + (t - m) * h, m + (b - m) * lo - dy, ww * w, m, c, l, s * x]);
    const leg = rows => rows.map(([y, f, b, w, x, c = 0, m = .5]) => { const o = (f + b) / 2, k = D ? y < .1 ? 1.22 : y < .7 ? 1.3 : mix(1.3, 1.06, sm(.7, 1, y)) : 1; f = o + (f - o) * k; b = o + (b - o) * k; return [y, f, b, w * (D ? 1.32 : 1), mix(b, f, m), c, c, x * (D ? 1.16 : 1)]; }).sort((a, b) => a[0] - b[0]);
    const FL = leg(FORE), HL = leg(HIND), trunk = loft(D ? fat(TRUNK, 1.03, 1.18, 1, 1.13) : TRUNK), neck = loft(D ? fat(NECK, 1.14, 1.4, 1, 1.12) : NECK), fore = loft(FL), hind = loft(HL), head = loft(D ? fat(HEAD, 1.15, 1.14, 1, 1.08) : HEAD), w = D ? 1.16 : 1;
    const eggs = [
      [.114, 1.3, .54, .08, .25, .115, -.6, .11], [.15, 1.1, .465, .08, .17, .125, -.15, .1], [.13, 1.14, .665, .085, .105, .08, 0, .08], [.06, 1.09, .655, .085, .1, .09, 0, .1],
      [.105, 1.33, -.52, .135, .17, .255, .25, .13], [.142, 1.14, -.61, .115, .27, .18, .3, .12], [.178, .985, -.45, .066, .11, .08, 0, .08], [.185, 1.4, -.37, .05, .05, .06, 0, .13], [.075, 1.25, -.745, .065, .115, .06, 0, .1],
      [0, 1.435, -.8, .036, .04, .075, -.35, .06],
    ].map(e => egg(e[0] * w, e[1], e[2], e[3] * w, e[4] * (D ? 1.05 : 1), e[5] * (D ? 1.08 : 1), e[6], e[7]));
    const cheek = egg(.044 * w, -.135, .185, .044, .11, .112, 0, .03), brow = egg(.066 * w, -.004, .178, .03, .024, .05, .2, .03), muzz = egg(.02, -.055, .53, .036 * w, .052, .055, 0, .05), chin = egg(0, -.126, .53, .032, .022, .036, 0, .03), nost = egg(.038 * w, -.022, .552, .018, .024, .026, 0, .025);
    const skull = (x, b, a) => { let d = head(x, a, b); for (const e of [cheek, brow, muzz, chin, nost]) d = smin(d, e.f(x, b, a), e.k); return d; };
    function F(x, y, z) {
      x = Math.abs(x); let d = 9;
      if (z < 1.1 && y > .55) d = trunk(x, z, y);
      if (z > .3 && y > .75) d = smin(d, neck(x, along(NK, y, z), across(NK, y, z)), .11);
      for (const e of eggs) if (y > e.y0 && y < e.y1 && z > e.z0 && z < e.z1) d = smin(d, e.f(x, y, z), e.k);
      if (y < 1.35) if (z > .1) d = smin(d, fore(x, y, z), .07); else if (z < -.15) d = smin(d, hind(x, y, z), .07);
      if (z > .85 && y > 1.3) d = smin(d, skull(x, across(HD, y, z), along(HD, y, z)), .03);
      return d;
    }
    const grd = (x, y, z, e, o) => { const a = F(x + e, y, z) - F(x - e, y, z), b = F(x, y + e, z) - F(x, y - e, z), c = F(x, y, z + e) - F(x, y, z - e), l = Math.hypot(a, b, c) || 1; o[0] = a / l; o[1] = b / l; o[2] = c / l; return o; };

    const J = skeleton(D), names = Object.keys(J), ID = Object.fromEntries(names.map((n, i) => [n, i])), W = new Float32Array(names.length);
    function weigh(x, y, z) {
      W.fill(0); const s = x < 0 ? 'R' : 'L', X = Math.abs(x), add = (n, w) => W[ID[n]] += w, E = d => Math.exp(-d / .035);
      const lower = (p, w) => {
        const f = p === 'f', a = f ? sm(.435, .515, y) : sm(-.045, .055, y - .56 + z + .7), F0 = J[p + 'p' + s], b = sm(-.026, .026, (y - F0[2]) * .96 - (z - F0[3]) * .28), c = sm(.08, .1, y);
        add((f ? 'fr' : 'ht') + s, w * a); add(p + 'c' + s, w * (1 - a) * b); add(p + 'p' + s, w * (1 - a) * (1 - b) * c); add(p + 'o' + s, w * (1 - a) * (1 - b) * (1 - c));
      };
      if (y < .74) { lower(z > 0 ? 'f' : 'h', 1); return; }
      const na = along(NK, y, z), nb = across(NK, y, z), h = z > .8 && y > 1.4 ? sm(.68, .82, na - 1.1 * nb) : 0;
      if (h) { const a = along(HD, y, z), b = across(HD, y, z), j = sm(-.1, -.125, b) * sm(.36, .47, a); add('jaw', h * j); add('head', h * (1 - j)); if (h > .999) return; }
      const low = sm(.76, .92, y), t = E(trunk(X, z, y)) * low, n = z > .25 ? E(neck(X, na, nb)) * low : 0, lat = mix(1, sm(.01, .09, X), low); let u = 0, v = 0, r = 0;
      if (z > .1) { u = E(eggs[0].f(X, y, z)) * lat; v = E(Math.min(eggs[1].f(X, y, z), eggs[2].f(X, y, z))) * lat; r = E(fore(X, y, z)) * lat; const k = sm(1.02, .84, y); v += r * (1 - k); r *= k; }
      else if (z < -.1) { v = E(Math.min(eggs[5].f(X, y, z), eggs[6].f(X, y, z), eggs[8].f(X, y, z) + .02)) * lat; r = E(hind(X, y, z)) * lat; const k = sm(1, .83, y); v += r * (1 - k); r *= k; }
      const q = (1 - h) / (t + n + u + v + r + 1e-9);
      if (z > 0) { add('fs' + s, u * q); add('fh' + s, v * q); add('fr' + s, r * q); } else { add('hf' + s, v * q); add('ht' + s, r * q); }
      const c = z > .1 ? sm(-.06, .2, na) * n * q : 0, k2 = sm(.17, .37, na), k3 = sm(.37, .57, na), k4 = sm(.56, .76, na), rest = (t + n) * q - c;
      if (c) { add('n1', c * (1 - k2)); add('n2', c * k2 * (1 - k3)); add('n3', c * k2 * k3 * (1 - k4)); add('n4', c * k2 * k3 * k4); }
      const f = sm(.08, .46, z), g = sm(-.12, -.5, z), tl = z < -.7 ? sm(.05, 0, eggs[9].f(X, y, z)) * sm(-.78, -.86, z) : 0; add('chest', rest * f); add('croup', rest * g * (1 - tl)); add('t1', rest * g * tl); add('body', rest * (1 - f - g));
    }
    return { D, F, grd, J, names, ID, W, weigh, FL, HL, hoof: { f: FL[0].slice(1, 3), h: HL[0].slice(1, 3) } };
  }

  function skin(S) {
    const P = [], N = [], C = [], K = [], I = [], SI = [], SW = [], { W, ID } = S;
    const add = (x, y, z, nx, ny, nz, c, k, w) => {
      if (!w) S.weigh(x, y, z); else if (w.length === 3) S.weigh(...w); else { W.fill(0); if (typeof w === 'string') W[ID[w]] = 1; else for (let i = 0; i < w.length; i += 2) W[ID[w[i]]] += w[i + 1]; }
      let l = 0; for (let j = 0; j < 4; j++) { let m = 0; for (let i = 1; i < W.length; i++) if (W[i] > W[m]) m = i; SI.push(m); SW.push(W[m]); l += W[m]; W[m] = 0; } for (let j = SW.length - 4; j < SW.length; j++) SW[j] /= l;
      P.push(x, y, z); N.push(nx, ny, nz); C.push(c[0], c[1], c[2]); K.push(k ? k[0] : 0, k ? k[1] : 0); return P.length / 3 - 1;
    };
    return {
      P, I, add, get n() { return P.length / 3; },
      lattice(b, rows, cols) { for (let i = 1; i < rows; i++) for (let j = 1; j < cols; j++) { const d = b + i * cols + j, c = d - 1, a = d - cols, e = a - 1; I.push(e, a, d, e, d, c); } },
      done(own) { const g = geo(P, own ? N : null, C, I); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 2)); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); return g; },
    };
  }

  function coat(S) {
    const G = skin(S), { F, grd, J } = S, n = [0, 0, 0], p = [0, 0, 0], open = (x, y, z, n) => cl(.22 + F(x + n[0] * .05, y + n[1] * .05, z + n[2] * .05) * 7.5 + F(x + n[0] * .16, y + n[1] * .16, z + n[2] * .16) * 2.6);
    const patch = (lo, hi, a, keep, q) => {
      const g = 1.732 / Math.hypot(...a), m = Sculpt.mesh((x, y, z) => { p[1] = y * a[1]; p[2] = z * a[2]; if (q) fr(q, p); return F(x * a[0], p[1], p[2]) * g; }, lo.map((v, i) => v / a[i]), hi.map((v, i) => v / a[i]), 1), at = new Int32Array(m.P.length / 3).fill(-1), pt = i => { for (let c = 0; c < 3; c++) p[c] = m.P[i * 3 + c] * a[c]; if (q) fr(q, p); };
      const v = i => { if (at[i] < 0) { for (let c = 0; c < 3; c++) n[c] = m.N[i * 3 + c] / a[c]; if (q) fr(q, n, 1); const l = Math.hypot(...n) || 1; for (let c = 0; c < 3; c++) n[c] /= l; pt(i); at[i] = G.add(...p, ...n, [open(...p, n), 0, 0]); } return at[i]; };
      for (let i = 0; i < m.I.length; i += 3) { pt(m.I[i]); if (keep(p[1], p[2])) G.I.push(v(m.I[i]), v(m.I[i + 1]), v(m.I[i + 2])); }
    };
    patch([-.42, .76, -.93], [.42, 1.7, .95], [.042, .042, .055], (y, z) => along(NK, y, z) < .2);
    patch([-.26, -.38, .1], [.26, .36, .85], [.031, .035, .048], (y, z) => along(NK, y, z) > .15 && z < 1.11, NK);
    patch([-.15, -.32, -.1], [.15, .1, .66], [.021, .021, .025], (y, z) => z > 1.05, HD);
    for (const rows of [S.FL, S.HL]) {
      const T = curves(rows), R = 12, ys = []; for (let i = rows.length - 1; i >= 0; i--) if (rows[i][0] < .96) { ys.push(rows[i][0]); if (rows[i][0] > .6) ys.push((rows[i][0] + rows[i - 1][0]) / 2); }
      for (const sd of [1, -1]) {
        const b = G.n; ys.forEach(y => { const q0 = (y - T.lo) / T.st, i = Math.min(T.n, q0 | 0) * 7, g = k => mix(T.T[i + k], T.T[i + 7 + k], q0 - i / 7), mid = g(3); for (let s = 0; s <= R; s++) {
          const t = s % R / R * 6.28319, c = Math.cos(t), v = Math.sin(t), k = Math.sqrt(1 + g(v > 0 ? 4 : 5) * Math.abs(c * v)); let x = g(6) + c / k * g(2), q = y, z = mid + v / k * (v > 0 ? g(0) - mid : mid - g(1));
          for (let m = 0; m < (y > .55 ? 3 : 0); m++) { const d = cl(F(x, q, z), -.04, .04); grd(x, q, z, .01, n); x -= d * n[0]; q -= d * n[1]; z -= d * n[2]; } grd(x, q, z, .006, n); const o = open(x, q, z, n); n[0] *= sd; G.add(x * sd, q, z, ...n, [o, 0, 0]);
        } });
        const m = G.I.length; G.lattice(b, ys.length, R + 1); if (sd > 0) for (let i = m; i < G.I.length; i += 3) [G.I[i], G.I[i + 1]] = [G.I[i + 1], G.I[i]];
        const l = G.n - R - 1, e = G.n; let cx = 0, cz = 0; for (let s = 0; s < R; s++) { cx += G.P[(l + s) * 3] / R; cz += G.P[(l + s) * 3 + 2] / R; } G.add(cx, .008, cz, 0, -1, 0, [.4, 0, 0]); for (let s = 0; s < R; s++) { G.add(G.P[(l + s) * 3], 0, G.P[(l + s) * 3 + 2], 0, -1, 0, [.4, 0, 0]); const a = e + 1 + s, c = e + 1 + (s + 1) % R; sd > 0 ? G.I.push(e, a, c) : G.I.push(e, c, a); }
      }
    }
    const Y = new Vector3(), Z = new Vector3(), X = new Vector3(), T = curves([[0, .026, 2.8], [.15, .031, 2.4], [.4, .034, 1.9], [.65, .028, 1.6], [.85, .016, 1.4], [1, .002, 1.2]], 6).T;
    for (const sd of [1, -1]) {
      const ear = sd > 0 ? 'earL' : 'earR', q = fr(HD, [0, -.022, .195]); let w = .15; while (F(w, q[1], q[2]) > .006) w -= .001;
      for (const inner of [0, 1]) {
        Y.set(.24 * sd, .95, .06).normalize(); Z.set(.5 * sd, -.1, .85).addScaledVector(Y, -Y.dot(Z)).normalize(); X.crossVectors(Y, Z); const b = G.n, o = inner ? -1 : 1, m = G.I.length;
        for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const t = i / 6, a = T[i * 2 + 1] * (j / 3 - 1), c = Math.cos(a), s = Math.sin(a), r = T[i * 2] - inner * .003; _v.set(J[ear][1], J[ear][2], J[ear][3]).addScaledVector(Y, t * .17).addScaledVector(Z, -c * r + .016 * t * t).addScaledVector(X, s * r); G.add(_v.x, _v.y, _v.z, (X.x * s - Z.x * c) * o, (X.y * s - Z.y * c) * o, (X.z * s - Z.z * c) * o, [inner ? .35 + .5 * t : 1, inner, 0], 0, ear); }
        G.lattice(b, 7, 7); if (!inner) for (let i = m; i < G.I.length; i += 3) [G.I[i], G.I[i + 1]] = [G.I[i + 1], G.I[i]];
      }
      const e = new THREE.SphereGeometry(.023, 9, 4, 0, 6.28319, 0, 1.75).rotateZ(-sd * 1.35), a = e.attributes, b = G.n;
      for (let i = 0; i < a.position.count; i++) G.add(a.position.getX(i) + (w - .015) * sd, a.position.getY(i) + q[1], a.position.getZ(i) + q[2], a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i), [1, 2, 0], 0, 'head'); for (const i of e.index.array) G.I.push(b + i);
    }
    return G.done(true);
  }

  function hair(S) {
    const G = skin(S), { F, grd, J, D } = S, r = rng(7), n = [0, 0, 0];
    const lock = (path, wide, free, side, w) => {
      const seed = r(), m = path.length - 1, b = G.n; path.forEach((p, i) => {
        const t = i / m, a = path[Math.max(0, i - 1)], c = path[Math.min(m, i + 1)], tx = c[0] - a[0], ty = c[1] - a[1], tz = c[2] - a[2], sx = ty * p[5] - tz * p[4], sy = tz * p[3] - tx * p[5], sz = tx * p[4] - ty * p[3], l = Math.hypot(sx, sy, sz) || 1, h = wide / 2 * Math.min(1, .65 + t * 1.6) * (1 - .75 * sm(.4, 1, t)) / l;
        for (const e of i < m ? [-1, 1] : [0]) G.add(p[0] + sx * h * e, p[1] + sy * h * e, p[2] + sz * h * e, p[3] + sx / l * e * .6, p[4] + sy / l * e * .6, p[5] + sz / l * e * .6, [(e + 1) / 2, t, seed], [free * t * t, side], typeof w === 'function' ? w(t) : w);
        if (i) { const q = b + i * 2; i < m ? G.I.push(q - 2, q - 1, q + 1, q - 2, q + 1, q) : G.I.push(q - 2, q - 1, q); }
      });
    };
    const comb = (p, d, len, m, off, gz = 0) => {
      const path = [], h = len / m; let [x, y, z] = p, [dx, dy, dz] = d;
      for (let i = 0; i <= m; i++) {
        grd(x, y, z, .015, n); path.push([x, y, z, ...n]); const k = i ? .6 : .3; dx *= 1 - k; dy = mix(dy, -1, k); dz = mix(dz, gz, k); const l = Math.hypot(dx, dy, dz) / h, X = x, Y = y, Z = z; x += dx / l; y += dy / l; z += dz / l;
        for (let j = 0; j < 2; j++) { const e = F(x, y, z) - off; if (e < .05) { grd(x, y, z, .015, n); const f = e < 0 ? e : e * .35; x -= f * n[0]; y -= f * n[1]; z -= f * n[2]; } } dx = (x - X) / h; dy = (y - Y) / h; dz = (z - Z) / h;
      }
      return path;
    };
    const drop = (q, a, x) => { let b = .4, p; for (let i = 0; i < 10; i++) { p = fr(q, [x, b, a]); b -= F(...p) * .9; } return p; };
    const M = D ? 104 : 66; for (let i = 0; i < M; i++) { const a = mix(.08, .87, (i + r()) / M), s = D && i & 1 ? 1 : -1, p = drop(NK, a, s * .006), L = (D ? .44 : .31) * mix(.6, 1, sm(.05, .3, a)) * mix(1, .8, sm(.7, .87, a)) * (.8 + .4 * r()); lock(comb(p, [s * .7, .8, .1], L, 5, .006 + .016 * r(), -.12 + .2 * r()), D ? .058 : .05, 1, s, p); }
    for (let i = 0; i < (D ? 16 : 11); i++) { const x = (r() - .5) * .07, p = drop(HD, mix(-.03, .03, r()), x); lock(comb(p, [x * 4, .5, .8], (D ? .34 : .24) * (.75 + .5 * r()), 5, .006 + .012 * r(), .75), .036, .7, 0, 'head'); }
    const T = curves([1, 2, 3, 4, 5, 6].map(i => [i - 1, J['t' + i][2], J['t' + i][3]]).concat([[6, .5, -.915]]), 60).T, R = curves([[0, .016], [1, .036], [2, .056], [3, .07], [4, .07], [5, .054], [6, .028]], 60).T, at = (A, s, m, k) => { const q = cl(s / 6) * 60, i = q | 0; return mix(A[i * m + k], A[i * m + m + k], q - i); }, fat = D ? 1.25 : 1, by = s => { const i = Math.min(5, s | 0), f = i < 5 ? s - i : 0; return ['t' + (i + 1), 1 - f, 't' + Math.min(6, i + 2), f]; };
    { const b = G.n; for (let i = 0; i <= 7; i++) for (let j = 0; j <= 6; j++) { const s = i * .72, t = j / 6 * 6.28319, k = at(R, s, 1, 0) * .7 * fat; G.add(Math.cos(t) * k, at(T, s, 2, 0), at(T, s, 2, 1) + Math.sin(t) * k, Math.cos(t), 0, Math.sin(t), [.5, s / 7, .5], [0, 0], by(s)); } G.lattice(b, 8, 7); }
    for (let i = 0; i < (D ? 66 : 56); i++) { const s0 = 2 * r() ** 1.2, s1 = mix(4.6, 6, r() ** .7), t = i * 2.39996, c = Math.cos(t), q = Math.sin(t), k = (.55 + .45 * r()) * fat, path = []; for (let j = 0; j < 8; j++) { const u = j / 7, s = mix(s0, s1, u), e = at(R, s, 1, 0) * k * mix(.5, 1, sm(0, .3, u)); path.push([c * e, at(T, s, 2, 0), at(T, s, 2, 1) + q * e, c, .15, q]); } lock(path, .052 * fat, .5, 0, u => by(mix(s0, s1, u))); }
    for (const [rows, z] of [[S.FL, 1], [S.HL, -1]]) for (const sd of [1, -1]) for (let i = 0, m = D ? 17 : 4; i < m; i++) {
      const y = D ? mix(.15, .3, r()) : .205 + .02 * r(), q = rows.findIndex(o => o[0] > y), a = rows[q], t = -1.5708 + (i / (m - 1) - .5) * (D ? 4.6 : 1), p = [Math.cos(t) * .09 + a[7] * sd, y, (a[1] + a[2]) / 2 + Math.sin(t) * .09]; for (let j = 0; j < 4; j++) { const d = F(...p); grd(...p, .008, n); for (let c = 0; c < 3; c++) p[c] -= d * n[c]; }
      lock(comb(p, [n[0] * .8, -.2, n[2] * .8], (D ? .17 : .06) * (.75 + .5 * r()), 3, .005 + .012 * r() * D), D ? .05 : .022, .3, 2, p);
    }
    return G.done(true);
  }

  const LEATHER = '#4a2b1a', DARK = '#1d1713', BRASS = '#d9a441', STEEL = '#b9bec4';
  function tack(S, harness) {
    const G = skin(S), { F, D } = S, n = [0, 0, 0], w = D ? 1.16 : 1;
    const rgb = {}, hue = c => rgb[c] || (rgb[c] = new Color(c).toArray());
    const FR = { trunk: (a, r, c, s) => [r * c, (D ? 1.17 : 1.2) + r * s, a], neck: (a, r, c, s) => fr(NK, [r * c, r * s + .02, a]), head: (a, r, c, s) => fr(HD, [r * c, r * s - .07, a]) };
    const touch = (q, a, t, off) => { const c = Math.cos(t), s = Math.sin(t); let r = q === 'head' ? .3 : .7, p; for (let i = 0; i < 26; i++) { p = FR[q](a, r, c, s); r -= (F(...p) - off) * .85; if (r < .01) r = .01; } return p; };
    const quadGrid = (nu, nv, f, col, flip, bone) => {
      const b = G.n, k = hue(col); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = f(i / nu, j / nv); G.add(...p, 0, 1, 0, p.k ? k.map(v => v * p.k) : k, 0, bone || p.w || p.slice(0, 3)); }
      for (let i = 1; i <= nu; i++) for (let j = 1; j <= nv; j++) { const d = b + i * (nv + 1) + j, c = d - 1, a = d - nv - 1, e = a - 1; flip ? G.I.push(e, d, a, e, c, d) : G.I.push(e, a, d, e, d, c); }
    };
    const strap = (pts, wide, col, bone, thick = .006) => {
      const m = pts.length - 1, side = [], out = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(m, i + 1)]; _v.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(); S.grd(...p, .012, n); _s.set(...n); const q = new Vector3().crossVectors(_v, _s).normalize(); side.push(q); out.push(new Vector3().crossVectors(q, _v).normalize()); });
      const SEC = [[-1, 0], [-.8, 1], [.8, 1], [1, 0], [-1, 0]];
      quadGrid(m, 4, (u, v) => { const i = Math.round(u * m), c = SEC[Math.round(v * 4)], p = pts[i], s = side[i], o = out[i], r = [p[0] + s.x * c[0] * wide / 2 + o.x * c[1] * thick, p[1] + s.y * c[0] * wide / 2 + o.y * c[1] * thick, p[2] + s.z * c[0] * wide / 2 + o.z * c[1] * thick]; r.w = p; r.k = c[1] ? 1 : .6; return r; }, col, false, bone);
    };
    const ring = (q, a, off, wide, col, from = 0, to = TAU, k = 28, bone, tilt = 0) => strap(Array.from({ length: k + 1 }, (_, i) => { const t = mix(from, to, i / k); return touch(q, a + tilt * Math.sin(t), t, off); }), wide, col, bone);
    const ball = (c, r, col, bone) => quadGrid(5, 8, (u, v) => { const a = u * Math.PI, b = v * TAU, q = Math.sin(a) * r, p = [c[0] + q * Math.cos(b), c[1] - Math.cos(a) * r, c[2] + q * Math.sin(b)]; p.w = c; return p; }, col, true, bone);
    const rod = (pts, r, col, bone, sides = 6) => { const m = pts.length - 1; quadGrid(m, sides, (u, v) => { const i = Math.round(u * m), a = pts[Math.max(0, i - 1)], c = pts[Math.min(m, i + 1)]; _v.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(); _s.set(Math.abs(_v.x) > .8 ? 0 : 1, 0, Math.abs(_v.x) > .8 ? 1 : 0).cross(_v).normalize(); const o = new Vector3().crossVectors(_v, _s), g = v * TAU, x = Math.cos(g) * r, y = Math.sin(g) * r, p = pts[i], e = [p[0] + _s.x * x + o.x * y, p[1] + _s.y * x + o.y * y, p[2] + _s.z * x + o.z * y]; e.w = p; return e; }, col, false, bone); };
    const both = f => { f(1); f(-1); }, lead = harness ? DARK : LEATHER;

    ring('head', .41, .004, .024, lead, 0, TAU, 20, 'head');
    ring('head', .07, .005, .02, lead, -.25, Math.PI + .25, 14, 'head');
    both(s => {
      const t = q => s > 0 ? q : Math.PI - q; strap([.02, .1, .19, .28, .36, .43, .475].map((a, i) => touch('head', a, t(mix(.35, -.42, i / 6)), .005)), .017, lead, 'head');
      const b = touch('head', .48, t(-.44), .012); quadGrid(10, 6, (u, v) => { const a = u * TAU, c = v * TAU, r = .026 + .005 * Math.cos(c); return [b[0] + s * .005 * Math.sin(c), b[1] + Math.sin(a) * r, b[2] + Math.cos(a) * r]; }, STEEL, false, 'head');
      if (harness) quadGrid(4, 4, (u, v) => { const p = touch('head', mix(.13, .25, u), t(mix(-.22, .32, v)), .008 + .05 * u); return p; }, DARK, s < 0, 'head');
    });

    if (!harness) {
      quadGrid(14, 24, (u, v) => { const t = mix(-.02, Math.PI + .02, v), h = Math.abs(2 * v - 1), z = mix(-.36, .25 - .05 * h, u); return touch('trunk', z, mix(t, t > 1.57 ? Math.PI + .12 : -.12, h ** 6), .016 + .004 * Math.sin(u * 40) * 0); }, S.pad || '#e9e0cf', true);
      ring('trunk', .11, .02, .085, DARK, -Math.PI + .15, -.15, 20); 
      both(s => quadGrid(9, 9, (u, v) => { const e = Math.sin(Math.PI * u), t = mix(1.05, -.02 - .22 * e, v), z = mix(-.2, .2, u) + .07 * v * (1 - .3 * v); return touch('trunk', z, s > 0 ? t : Math.PI - t, .03 + .012 * Math.sin(Math.PI * v)); }, LEATHER, s > 0));
      quadGrid(16, 14, (u, v) => {
        const z = mix(-.31, .21, u), c = 2 * v - 1, wd = mix(.2, .07, sm(.15, .72, u)) * Math.sqrt(Math.max(.02, 1 - (2 * u - 1) ** 6)), top = 1.56 + .062 * sm(.42, 0, u) + .055 * sm(.68, 1, u), x = c * wd, p = [x, top - Math.abs(c) ** 2.4 * (.075 + .03 * u) - .012 * Math.exp(-((c / .15) ** 2)), z], f = F(...p) - .02; if (f < 0) p[1] -= f; p.w = [x * .6, 1.45, z]; p.k = 1.15 - .25 * Math.abs(c); return p;
      }, LEATHER, false);
      both(s => {
        const st = [.355, .79, .1]; strap([[.17, 1.46, .02], [.262, 1.36, .04], [.318, 1.2, .06], [.342, 1.02, .08], [st[0], st[1] + .1, st[2]]].map(p => { p = [p[0] * s, p[1], p[2]]; const e = F(...p) - .042; if (e < 0) p[0] -= s * e; return p; }), .026, LEATHER, 'body');
        const X = s * st[0], arc = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return [X + Math.cos(a) * .058, st[1] + .015 + Math.sin(a) * .1, st[2]]; }); rod(arc, .008, STEEL, 'body', 5); rod([[X - .064, st[1] + .012, st[2] - .001], [X, st[1], st[2]], [X + .064, st[1] + .012, st[2] + .001]], .016, STEEL, 'body', 6);
      });
    } else {
      const collar = (off, r, col, from, to, a0, k = 30) => { const pts = Array.from({ length: k + 1 }, (_, i) => { const t = mix(from, to, i / k); return touch('neck', a0 + .05 * Math.sin(t), t, off); }), m = k; quadGrid(m, 8, (u, v) => { const i = Math.round(u * m), p = pts[i], g = v * TAU; S.grd(...p, .02, n); const c = Math.cos(g) * r * 1.5, s = Math.sin(g) * r, e = [p[0] + n[0] * s, p[1] + n[1] * s + c * NK.s, p[2] + n[2] * s + c * NK.c]; e.w = p; return e; }, col, false); return pts; };
      collar(.042, .046, DARK, -1.5708, 4.7124, .0, 34); both(s => { const q = s > 0 ? [-1.35, 1.2] : [Math.PI + 1.35, Math.PI - 1.2], pts = Array.from({ length: 13 }, (_, i) => { const t = mix(q[0], q[1], i / 12); return touch('neck', .02 + .05 * Math.sin(t), t, .096); }); const e = pts[12]; pts.push([e[0] * .95, e[1] + .06, e[2] - .01], [e[0] * 1.05, e[1] + .12, e[2] - .03]); rod(pts, .013, BRASS); ball(pts[14], .022, BRASS); });
      quadGrid(4, 14, (u, v) => { const t = mix(.35, Math.PI - .35, v); const p = touch('trunk', mix(.06, .2, u), t, .022 + .02 * Math.sin(Math.PI * u)); return p; }, DARK, true); ring('trunk', .13, .012, .06, DARK, -Math.PI - .4, .4, 30); ring('trunk', .13, .045, .02, BRASS, 1, Math.PI - 1, 8);
      both(s => { const t = q => s > 0 ? q : Math.PI - q; const a = touch('trunk', .13, t(1.18), .05); ball([a[0], a[1] + .015, a[2]], .02, BRASS); strap([.13, 0, -.13, -.26, -.4].map(z => touch('trunk', z, t(1.45), .008)), .028, DARK); strap([-.4, -.42, -.45, -.48].map((z, i) => touch('trunk', z, t(mix(1.4, .05, i / 3)), .01)), .024, DARK); });
      { const pts = []; for (let i = 0; i <= 26; i++) { const g = mix(-1, 1, i / 26), sd = g < 0 ? -1 : 1, h = Math.abs(g), z = mix(-.83, .13, sm(.12, 1, h) * .6 + h * .4), y = mix(1.13, 1.16, h); let x = sd * mix(.0, .62, Math.min(1, h * 3)), q = [x, y, h < .2 ? -1.0 : z]; for (let k = 0; k < 24; k++) { const e = F(...q) - .014; S.grd(...q, .012, n); q = [q[0] - n[0] * e * .8, q[1], q[2] - n[2] * e * .8]; } pts.push(q); } strap(pts, .055, DARK); }
      if (S.bells) for (let i = 0; i <= 14; i++) { const p = touch('trunk', .13, mix(-.35, Math.PI + .35, i / 14), .05); if (Math.abs(p[0]) > .14 || i % 7) ball(p, .021, BRASS); }
      if (S.bells) for (let i = 0; i <= 8; i++) ball(touch('neck', -.05, mix(Math.PI + .7, TAU - .7, i / 8), .075), .026, BRASS);
    }
    const g = G.done(false); return g;
  }
  const TINT = {
    bay: { a: '#7d4322', b: '#1a1210', m: '#17110f', p: 1, s: 1 }, chestnut: { a: '#8f4a22', b: '#7c3c1b', m: '#a55f2c', p: .3, s: 2 }, grey: { a: '#c3c6ca', b: '#62666e', m: '#e3e4e6', p: .75, s: 0, d: 1 },
    black: { a: '#262225', b: '#151316', m: '#121013', p: .6, s: 3 }, palomino: { a: '#c8924c', b: '#b98244', m: '#f1e3c6', p: .2, s: 2 }, dun: { a: '#b28f60', b: '#241a15', m: '#1d1613', p: 1, s: 0 },
  }, shapes = {}, tacks = {}, mats = {};
  const shape = D => shapes[D] || (shapes[D] = (() => { const S = sculpt(D); S.coat = coat(S); S.hair = hair(S); return S; })());
  const gear = (D, kind, bells) => { const k = D + kind + bells; if (tacks[k]) return tacks[k]; const S = shape(D); S.bells = bells; return tacks[k] = tack(S, kind === 'harness'); };
  const HIDE = {
    key: 'hide', vd: 'attribute vec3 color;varying vec3 vK,vR;', vm: 'vK=color;vR=position;', fd: 'varying vec3 vK,vR;uniform vec3 uHb,uHm;uniform vec3 uHk;uniform vec3 uAmb;float hR;',
    fc: `{vec3 c=diffuseColor.rgb;float n=vn(vR*5.),f=vn(vec3(vR.x*30.,vR.y*18.,vR.z*30.)),a=(vR.z-1.09)*.643-(vR.y-2.)*.766,h=smoothstep(.95,1.1,vR.z)*smoothstep(1.35,1.45,vR.y);
c*=.9+.2*n;c=mix(c,c*vec3(1.16,1.1,1.02),smoothstep(1.05,.85,vR.y)*(1.-h)*.6);
if(uHk.z>.5){vec3 q=vR*9.;float d=smoothstep(.42,.7,vn(q))*smoothstep(.7,1.,vR.y)*(1.-h);c=mix(c*.8,c*1.12,d);}
float leg=smoothstep(.78,.5,vR.y+(n-.5)*.14);c=mix(c,uHb,leg*uHk.x);c=mix(c,uHb,h*smoothstep(.38,.54,a+(n-.5)*.08)*.85);
float L=step(0.,vR.x),H=step(vR.z,0.),sk=uHk.y>.5?(uHk.y<1.5?H*L:uHk.y<2.5?max(H,L):0.):0.,white=sk*smoothstep(.4,.34,vR.y+(n-.5)*.1);
if(uHk.y>.5){float b=(vR.y-2.)*.643+(vR.z-1.09)*.766;white=max(white,h*step(-.03,b)*(uHk.y>1.5&&uHk.y<2.5?smoothstep(.03,.02,abs(vR.x)+(n-.5)*.02)*smoothstep(.1,.14,a):smoothstep(.036,.024,length(vec2(vR.x,(a-.16)*.7))+(n-.5)*.02)));}
c=mix(c,vec3(.80,.76,.70),white);float hoof=smoothstep(.092,.084,vR.y);c=mix(c,mix(vec3(.05,.042,.038),vec3(.30,.22,.15),white),hoof);
c*=(.86+.28*f)*mix(.3,1.,vK.r);hR=mix(.62,.45,hoof);if(vK.g>1.5){c=vec3(.012,.008,.006);hR=.12;}else if(vK.g>.5)c=mix(c*.35,vec3(.16,.10,.08),.4);diffuseColor.rgb=mix(c*(1.-.25*uWet),vec3(.82,.91,.97),smoothstep(.75,1.,gN.y+(f-.5)*.7)*uSnow*.45*step(vK.g,.5));}`,
    fn: 'roughnessFactor=hR;', fe: '{vec3 v=normalize(cameraPosition-vW);float r=1.-clamp(dot(gN,v),0.,1.);gl_FragColor.rgb+=(diffuseColor.rgb*.9+.02)*(uAmb*.55+uSunC*.5*max(0.,gN.y+.3))*r*r*r*vK.r;}',
  };
  const LOCK = {
    key: 'lock', vd: 'attribute vec3 color;attribute vec2 aK;varying vec3 vK;', vm: `vK=color;{float q=aK.x,g=color.z*6.28;vec3 o=vec3(.05+.055*sin(uT*1.7+vW.x*.8+g*.4)+.03*sin(uT*4.1+g),.02*sin(uT*3.3+g),.028*sin(uT*2.1+g*.7))*q*min(uWind,1.6);transformed+=(vec4(o,0.)*modelMatrix).xyz;}`, fd: 'varying vec3 vK;uniform vec3 uAmb;',
    fc: 'if(vK.y>.45&&fract(vK.x*3.+vK.z*7.)<(vK.y-.45)*.5)discard;{float s=vn(vec3(vK.x*9.+vK.z*40.,vK.y*1.5,vK.z*9.));diffuseColor.rgb*=(.62+.62*s)*(.82+.4*vK.z)*mix(.75,1.1,vK.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.91,.97),uSnow*.35*smoothstep(.6,.9,s+gN.y*.3));}',
    fe: '{vec3 v=normalize(cameraPosition-vW);float r=1.-abs(dot(gN,v));gl_FragColor.rgb+=(diffuseColor.rgb+.015)*(uAmb*.5+uSunC*.35)*r*r;}',
  };
  const dress = coat => mats[coat] || (mats[coat] = (() => { const c = TINT[coat] || TINT.bay, u = { uHb: uni(new Color(c.b)), uHm: uni(new Color(c.m)), uHk: uni(new Vector3(c.p, c.s, c.d || 0)) }; return { hide: mat('bare', { color: c.a, vertexColors: false }, { ...HIDE, u }), lock: mat('bare', { color: c.m, roughness: .7, vertexColors: false, side: THREE.DoubleSide }, LOCK) }; })());

  const frac = v => v - Math.floor(v), walkS = v => Math.min(.85 + .55 * v, 2.4 * v), trotS = v => .35 + .63 * v, stride = v => mix(walkS(v), trotS(v), sm(1.6, 1.8, v));
  const rot = (o, z, y, a) => { const c = Math.cos(a), s = Math.sin(a); o[0] = y * s + z * c; o[1] = y * c - z * s; return o; };
  const swing = (...r) => { const { T } = curves(r, 40); return (u, g) => { const q = cl(u) * 40, i = Math.min(39, q | 0), f = q - i, a = mix(T[i * 2], T[i * 2 + 2], f), b = mix(T[i * 2 + 1], T[i * 2 + 3], f); return a + (b - a) * g; }; };
  const TIP = { f: swing([0, .8, .85], [.2, 1.3, 1.6], [.45, .85, 1.15], [.7, .12, .2], [.86, -.12, -.14], [1, 0, 0]), h: swing([0, .7, .75], [.2, 1, 1.2], [.45, .6, .75], [.7, .08, .12], [.87, -.09, -.1], [1, 0, 0]) }, KNEE = swing([0, .12, .15], [.2, .72, .95], [.42, 1.02, 1.42], [.62, .62, .9], [.82, .08, .12], [.92, 0, 0], [1, 0, 0]);
  const qx = new Quaternion(), qy = new Quaternion(), qz = new Quaternion(), qh = new Quaternion(), qp = new Quaternion(), AX = new Vector3(1, 0, 0), AY = new Vector3(0, 1, 0), AZ = new Vector3(0, 0, 1), im = { f: new Matrix4(), h: new Matrix4() }, qq = { f: new Quaternion(), h: new Quaternion() }, v1 = new Vector3(), v2 = new Vector3(), r1 = [0, 0], r2 = [0, 0], r3 = [0, 0];

  function make(o = {}) {
    const root = new THREE.Group(), D = o.build === 'draft' ? 1 : 0, S = shape(D), { J, names } = S, B = {};
    for (const n of names) { const [p, x, y, z] = J[n], q = p ? J[p] : [0, 0, 0, 0], b = B[n] = new THREE.Bone(); b.name = n; b.position.set(x - q[1], y - q[2], z - q[3]); (p ? B[p] : root).add(b); }
    root.updateMatrixWorld(true); const sk = new THREE.Skeleton(names.map(n => B[n])), M = dress(o.coat || 'bay'), kind = o.tack === 'harness' ? 'harness' : 'saddle', skins = [[S.coat, M.hide], [S.hair, M.lock], [gear(D, kind, !!o.bells), mats.gear || (mats.gear = mat('bare', { roughness: .5, side: THREE.DoubleSide }))]].map(([g, m]) => { const e = new THREE.SkinnedMesh(g, m); e.bind(sk, new Matrix4()); e.boundingSphere = new THREE.Sphere(new Vector3(0, 1.05, .15), 2.2); e.castShadow = e.receiveShadow = true; root.add(e); return e; });
    const socket = (bone, x, y, z) => { const e = new THREE.Object3D(), j = J[bone]; e.position.set(x - j[1], y - j[2], z - j[3]); B[bone].add(e); return e; }, at3 = (q, x, b, a) => { const p = fr(q, [x, b, a]); return [p[0], p[1], p[2]]; };
    const saddle = socket('body', 0, 1.56, -.03), nose = socket('head', ...at3(HD, 0, -.05, .62)), wide = D ? 1.16 : 1, bit = { L: socket('head', ...at3(HD, .062 * wide, -.115, .48)), R: socket('head', ...at3(HD, -.062 * wide, -.115, .48)) }, pull = { L: socket('chest', .3, 1.2, .55), R: socket('chest', -.3, 1.2, .55) }, terret = kind === 'harness' ? [socket('body', .12, 1.61, .13), socket('body', -.12, 1.61, .13)] : null;
    const legs = [['f', 'L'], ['f', 'R'], ['h', 'L'], ['h', 'R']].map(([k, s], i) => {
      const f = k === 'f', b = (f ? ['fs', 'fh', 'fr', 'fc', 'fp', 'fo'] : ['hf', 'ht', 'hc', 'hp', 'ho']).map(n => B[n + s]), j = b.map(q => J[q.name]), d = (a, c) => [j[c][3] - j[a][3], j[c][2] - j[a][2]], n = j.length - 1, toe = S.hoof[k][0];
      return { i, f, k, b, x: j[n][1], z: toe, dx: j[n][1] - j[0][1], sv: f && d(0, 1), hv: f ? d(1, 2) : d(0, 1), rv: f ? d(2, 3) : d(1, 2), cv: d(n - 2, n - 1), pv: d(n - 1, n), c0: new Vector3(0, j[n][2], j[n][3] - toe), lean: Math.atan2(j[n - 1][3] - j[0][3], j[0][2] - j[n - 1][2]), len: S.hoof[k][0] - S.hoof[k][1],
        T: new Vector3(), A: new Vector3(), Z: new Vector3(), yaw: 0, yA: 0, yZ: 0, sf: 0, ss: 0, fA: 0, sA: 0, fZ: 0, sZ: 0, down: true, seen: false, at: 0, u: 0, p: 0, p0: 0, k0: 0, lift: 0, load: 0, knee: 0, go: 0, over: 0, jx: 0, jz: 0 };
    });
    const pos = new Vector3(), vel = new Vector3(), N = new Vector3(); let yaw = 0, spin = 0, gait = 0, trot = false, act = 0, high = 0, slope = 0, fresh = true, settle = 0, time = 0;

    const home = (l, x, z, a, o) => { const c = Math.cos(a), s = Math.sin(a), X = l.x * mix(1, .8, act) + l.jx * (1 - act), Zz = l.z + (l.f ? (Math.min(0, slope) * .4 - .05) * act : 0) + l.jz * (1 - act); return o.set(x + X * c + Zz * s, 0, z - X * s + Zz * c); };
    const slopes = (l, g) => { const { x, z } = l.Z, c = Math.cos(l.yZ), s = Math.sin(l.yZ), e = .07; l.fZ = cl((g(x + s * e, z + c * e) - g(x - s * e, z - c * e)) / (2 * e), -.6, .6); l.sZ = cl((g(x + c * e, z - s * e) - g(x - c * e, z + s * e)) / (2 * e), -.6, .6); l.seen = true; };
    const put = (l, g) => { if (!l.seen) slopes(l, g); l.T.copy(l.Z); l.T.y = g(l.Z.x, l.Z.z); l.yaw = l.yZ; l.sf = l.fZ; l.ss = l.sZ; l.down = true; };
    const lag = (l, G) => l.f ? .25 + .25 * G + (l.i ? .5 : 0) : l.i === 3 ? .5 : 0, duties = (v, G) => mix(.7 - .05 * v, cl(.52 - .04 * v, .34, .5), G), angle = a => Math.atan2(Math.sin(a), Math.cos(a));
    const raise = (l, ph, G) => { l.down = l.seen = false; l.at = ph; l.A.copy(l.T); l.yA = l.yaw; l.fA = l.sf; l.sA = l.ss; l.p0 = l.p + l.lift - TIP[l.k](0, G); l.k0 = l.knee - (l.f ? KNEE(0, G) : 0); };
    const aim = (l, x, z, a, tm) => { const t = spin * Math.min(tm, .8), c = Math.cos(t / 2), s = Math.sin(t / 2); home(l, x + (vel.x * c + vel.z * s) * tm, z + (vel.z * c - vel.x * s) * tm, a + t, l.Z); l.yZ = l.yA + angle(a + t - l.yA); };

    function plan(dt, s, x, z, a) {
      const v = Math.max(0, s.v || 0), g = s.ground, moving = v > .04; if (trot ? v < 1.6 : v > 1.8) trot = !trot; gait += cl((trot ? 1 : 0) - gait, -dt * 1.5, dt * 1.5);
      const G = gait * gait * (3 - 2 * gait), duty = duties(v, G), len = mix(walkS(v), trotS(v), G), far = Math.max(.3, len * duty * .5) * 1.12 + .03, sn = Math.sin(a), cs = Math.cos(a); let busy = false;
      for (const l of legs) { home(l, x, z, a, N); const ex = l.T.x - N.x, ez = l.T.z - N.z; l.back = -(ex * sn + ez * cs); l.want = moving || Math.hypot(ex, ez) > .06 || Math.abs(angle(l.yaw - a)) > .35; if (!l.down || l.want) busy = true; }
      const f = moving ? v / len : busy ? .75 : 0; h.ph += f * dt * TAU; act += cl((busy ? cl(v / .5, .3, 1) : 0) - act, -dt * 2.5, dt * 2.5);
      for (const l of legs) {
        const ph = l.ph = frac(h.ph / TAU - lag(l, G)); l.go += cl((l.want ? 1 : 0) - l.go, -dt * 6, dt * 6);
        if (l.down && l.want && ph < .96 && (ph > duty || ph > .12 && l.back > far)) raise(l, ph, G);
        if (!l.down) {
          const u = l.u = ph < l.at ? 1 : (ph - l.at) / (1 - l.at); aim(l, x, z, a, f ? ((u < 1 ? 1 - ph : -ph) + (moving ? duty / 2 : 0)) / f : 0); l.Z.y = g(l.Z.x, l.Z.z); if (u > .5 && !l.seen) slopes(l, g);
          if (u >= 1) { put(l, g); if (h.onHoof) h.onHoof(l.i, l.T.x, l.T.z, l.yaw); }
          else { const e = u * u * (3 - 2 * u), H = l.f ? mix(.05 + .02 * v, .13, G) : mix(.035 + .015 * v, .085, G); l.T.lerpVectors(l.A, l.Z, e); l.p = TIP[l.k](u, G) + l.p0 * (1 - sm(0, .5, u)); l.T.y = Math.max(l.T.y, g(l.T.x, l.T.z)) + 5.38 * H * u * Math.pow(1 - u, 1.5) + Math.max(0, -Math.sin(l.p)) * l.len; l.yaw = mix(l.yA, l.yZ, e); l.sf = mix(l.fA, l.fZ, e); l.ss = mix(l.sA, l.sZ, e); l.knee = l.f ? KNEE(u, G) + l.k0 * (1 - sm(0, .5, u)) : 0; l.load = 0; }
        }
        if (l.down) { const q = cl(ph / duty), k = l.go * act; l.p = TIP[l.k](0, G) * Math.pow(cl((q - mix(.74, .64, G)) / mix(.26, .36, G)), 2.2) * k; l.knee = l.f ? KNEE(0, G) * sm(.9, 1, q) * k : 0; l.load = mix(.14, .34, G) * Math.sin(Math.PI * q) * k; }
      }
      h.duty = duty; h.trot = G;
    }

    function bend(l) {
      const par = im[l.k], q0 = qq[l.k], top = l.b[0], n = l.b.length - 1, pitch = -Math.asin(cl(l.f ? B.chest.matrixWorld.elements[9] : B.croup.matrixWorld.elements[9], -1, 1)); let th, a1, a2, a3, as = 0, ap, phi, need = 0;
      for (let it = 0; it < 5; it++) {
        const p = l.p + need; qh.setFromAxisAngle(AY, l.yaw).multiply(qx.setFromAxisAngle(AX, -Math.atan(l.sf))).multiply(qz.setFromAxisAngle(AZ, Math.atan(l.ss))).multiply(qx.setFromAxisAngle(AX, p));
        v1.copy(l.c0).applyQuaternion(qh).add(l.T).applyMatrix4(par).sub(top.position); const R = Math.hypot(v1.x, v1.y); phi = Math.atan2(v1.x, -v1.y) - Math.asin(cl(l.dx / R, -1, 1)); const cy = -Math.sqrt(Math.max(.01, R * R - l.dx * l.dx));
        ap = .78 * p - l.load - Math.atan(l.sf) - pitch; rot(r1, l.pv[0], l.pv[1], ap); const fz = v1.z - r1[0], fy = cy - r1[1]; let over;
        if (l.f) {
          as = cl(-.3 * (Math.atan2(fz, -fy) - l.lean), -.24, .24); rot(r2, l.sv[0], l.sv[1], as); const dz = fz - r2[0], dy = fy - r2[1], L1 = Math.hypot(...l.hv), rr = Math.hypot(...l.rv), cc = Math.hypot(...l.cv); let d = Math.hypot(dz, dy);
          const k = Math.min(l.knee, Math.acos(cl(((d - L1 + .012) ** 2 - rr * rr - cc * cc) / (2 * rr * cc), -1, 1))); rot(r3, l.cv[0], l.cv[1], k); r3[0] += l.rv[0]; r3[1] += l.rv[1]; const L2 = Math.hypot(...r3), mx = (L1 + L2) * .998; over = d - mx; d = Math.min(d, mx);
          th = Math.atan2(dz, -dy) - Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)); a1 = Math.atan2(l.hv[0], -l.hv[1]) - th; const ez = r2[0] + L1 * Math.sin(th), ey = r2[1] - L1 * Math.cos(th); a2 = Math.atan2(r3[0], -r3[1]) - Math.atan2(fz - ez, ey - fy); a3 = a2 + k;
        } else {
          rot(r3, l.cv[0], l.cv[1], 0); r3[0] += l.hv[0]; r3[1] += l.hv[1]; const L1 = Math.hypot(...r3), L2 = Math.hypot(...l.rv), mx = (L1 + L2) * .998; let d = Math.hypot(fz, fy); over = d - mx; d = Math.min(d, mx);
          th = Math.atan2(fz, -fy) + Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)); a1 = Math.atan2(r3[0], -r3[1]) - th; const ez = L1 * Math.sin(th), ey = -L1 * Math.cos(th); a2 = Math.atan2(l.rv[0], -l.rv[1]) - Math.atan2(fz - ez, ey - fy); a3 = a1;
        }
        l.over = over; if (over < .0005 || need > .9) break; need = Math.min(.9, need + over / .2);
      }
      l.lift = need; const b = l.b; qz.setFromAxisAngle(AZ, phi);
      if (l.f) { b[0].quaternion.copy(qz).multiply(qx.setFromAxisAngle(AX, as)); b[1].rotation.x = a1 - as; b[2].rotation.x = a2 - a1; b[3].rotation.x = a3 - a2; b[4].rotation.x = ap - a3; }
      else { b[0].quaternion.copy(qz).multiply(qx.setFromAxisAngle(AX, a1)); b[1].rotation.x = a2 - a1; b[2].rotation.x = a3 - a2; b[3].rotation.x = ap - a3; }
      b[n].quaternion.copy(qp.copy(q0).multiply(qz).multiply(qx.setFromAxisAngle(AX, ap)).invert()).multiply(qh);
    }

    function pose(dt, s) {
      const c2 = (l, w) => Math.cos(w * TAU * (l.ph - h.duty / 2)), [fl, , hl] = legs, v = Math.max(0, s.v || 0), G = h.trot, m = act * cl(v / 1.2, .35, 1.1);
      const zf = mix(.016, -.03, G) * m * c2(fl, 2), zh = mix(.016, -.034, G) * m * c2(hl, 2), rf = c2(fl, 1) * m, rh = c2(hl, 1) * m, yf = -Math.cos(TAU * fl.ph) * m, yh = -Math.cos(TAU * hl.ph) * m, turn = cl(spin * .5, -.3, .3), fwd = root.rotation.y, sn = Math.sin(fwd), cs = Math.cos(fwd), P = root.position;
      const a = s.ground(P.x + sn * .5, P.z + cs * .5), b = s.ground(P.x - sn * .65, P.z - cs * .65), k = settle || 1 - Math.exp(-dt * 9), sl = (a - b) / 1.15; settle = 0; slope += (sl - slope) * k; high += ((a * .65 + b * .5) / 1.15 + sl * v / 9 - high) * k;
      B.body.position.set(.012 * (rf + rh) * (1 - .6 * G), J.body[2] + high - P.y + (zf + zh) / 2 - .014 * m - .12 * Math.abs(slope), 0); B.body.rotation.set(-Math.atan(slope) * .92 - (zf - zh) / 1.15, 0, 0);
      B.chest.rotation.set(0, yf * .03 + turn * .25, rf * mix(.028, .018, G)); B.croup.rotation.set(mix(.016, .01, G) * m * c2(hl, 2), yh * .05 - turn * .25, rh * mix(.045, .03, G));
      const nod = mix(.065, .012, G) * m * c2(fl, 2); B.n1.rotation.set(-.1 + nod, turn * .3, 0); B.n2.rotation.set(-.05 + nod * .4, turn * .3, 0); B.n3.rotation.set(0, turn * .3, 0); B.n4.rotation.set(.08, turn * .2, 0); B.head.rotation.set(.12 - nod * .8, 0, 0);
      B.body.updateWorldMatrix(false, false); for (const [k, n] of [['f', B.chest], ['h', B.croup]]) { n.updateWorldMatrix(false, false); im[k].copy(n.matrixWorld).invert(); qq[k].setFromRotationMatrix(n.matrixWorld); }
      for (const l of legs) bend(l);
    }

    const NR = 14, line = { on: null, g: null, m: null }, ra = new Vector3(), rb = new Vector3(), rc = new Vector3(), rq = new Vector3();
    function reins(a, b) {
      line.on = [a, b]; if (line.m) return; const I = []; for (let s = 0; s < 2; s++) for (let i = 0; i < NR; i++) { const q = (s * (NR + 1) + i) * 2; I.push(q, q + 1, q + 3, q, q + 3, q + 2); }
      const N = (NR + 1) * 4, g = line.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3).fill(.035), 3)); g.setIndex(I); line.m = new THREE.Mesh(g, mats.gear); line.m.frustumCulled = false; line.m.castShadow = true; root.add(line.m);
    }
    function tie() {
      if (!line.on) return; root.updateMatrixWorld(true); const P = line.g.attributes.position; let q = 0; for (let s = 0; s < 2; s++) {
        root.worldToLocal((s ? bit.R : bit.L).getWorldPosition(ra)); line.on[s].updateWorldMatrix(true, false); root.worldToLocal(line.on[s].getWorldPosition(rb)); const sd = s ? -1 : 1; if (terret) root.worldToLocal(terret[s].getWorldPosition(rc)); const L = ra.distanceTo(rb);
        for (let i = 0; i <= NR; i++) {
          const t = i / NR; if (terret) { const k = t < .4 ? t / .4 : (t - .4) / .6, sag = t < .4 ? .05 : .1; rq.lerpVectors(t < .4 ? ra : rc, t < .4 ? rc : rb, k); const e = Math.sin(Math.PI * k); rq.y -= sag * e * (t < .4 ? 0 : 1); if (t < .4) rq.x += sd * .1 * e; }
          else { const e = Math.sin(Math.PI * t); rq.lerpVectors(ra, rb, t); rq.y -= .05 * e; rq.x += sd * .115 * e ** .8; }
          P.setXYZ(q++, rq.x, rq.y - .009, rq.z); P.setXYZ(q++, rq.x, rq.y + .009, rq.z);
        }
      } P.needsUpdate = true;
    }
    const mood = { yaw: 0, pitch: 0, down: 0, flick: 0, next: 1 + (names.length * .37) % 3, ear: 0, sw: 0, seed: (o.coat || '').length * 1.7 + D };
    function spirit(dt, s) {
      const k = 1 - Math.exp(-2.2 * dt); let y = 0, p = 0; if (s.look) { root.worldToLocal(rq.copy(s.look)); y = cl(Math.atan2(rq.x, rq.z - .9), -.95, .95) * .75; if (Math.abs(Math.atan2(rq.x, rq.z)) > 2.4) y *= .3; }
      if (!s.v && !s.look) y = .22 * Math.sin(time * .31 + mood.seed); mood.yaw += (y - mood.yaw) * k; mood.down += ((s.wait ? .16 + .1 * Math.sin(time * .23 + mood.seed) : 0) - mood.down) * k;
      B.n1.rotation.y += mood.yaw * .18; B.n2.rotation.y += mood.yaw * .22; B.n3.rotation.y += mood.yaw * .25; B.n4.rotation.y += mood.yaw * .2; B.head.rotation.y = mood.yaw * .15; B.n1.rotation.x += mood.down * .8; B.n2.rotation.x += mood.down * .5; B.head.rotation.x -= mood.down * .5;
      const w = time + mood.seed * 9, f = a => Math.pow(Math.max(0, Math.sin(a)), 24); B.earL.rotation.set(-.18 * f(w * .9) + .1 * h.trot, .5 * f(w * .55 + 1), 0); B.earR.rotation.set(-.18 * f(w * .8 + 2), -.5 * f(w * .47), 0); B.jaw.rotation.x = .05 * f(w * .3) + (s.wait ? .025 * Math.max(0, Math.sin(w * 5)) * f(w * .21 + 2) : 0);
      const blow = cl(s.wind || 0, 0, 2.2), swish = f(w * .37) * Math.sin(w * 5.5) * .55, sn = Math.sin(root.rotation.y); for (let i = 1; i <= 6; i++) B['t' + i].rotation.set((i === 1 ? -.05 - .28 * h.trot : -.03) + .025 * act * Math.sin(h.ph * 2 - i * .55) - .02 * blow * sn * Math.cos(w * 1.3 - i * .4), .0, (.045 * act * Math.sin(h.ph - i * .5) + swish * .3) * (i > 1 ? 1 : .5) + .012 * blow * Math.cos(root.rotation.y) * (1 + Math.sin(w * 1.1 - i * .5)));
    }
    const h = { root, bones: B, saddle, nose, bit, pull, reins, legs, ph: 0, onHoof: null, stride, duty: .65, trot: 0,
      step(dt, s) {
        dt = cl(dt, 0, 1); const p = root.position, a = root.rotation.y, v = Math.max(0, s.v || 0), dx = p.x - pos.x, dz = p.z - pos.z; root.updateWorldMatrix(true, false);
        if (fresh || Math.hypot(dx, dz) > v * dt * 1.6 + .7) {
          fresh = false; pos.copy(p); yaw = a; spin = slope = 0; high = p.y; trot = v > 1.7; gait = trot ? 1 : 0; act = v > .04 ? 1 : 0; vel.set(Math.sin(a), 0, Math.cos(a)).multiplyScalar(v); const d = duties(v, gait), f = v / stride(v) || 1;
          for (const l of legs) { const ph = frac(h.ph / TAU - lag(l, gait)); l.yA = a; l.seen = false; aim(l, p.x, p.z, a, act ? (d / 2 - ph) / f : 0); put(l, s.ground); l.p = l.knee = l.load = l.lift = 0; l.go = act; if (act && ph > d) { l.p = TIP[l.k](0, gait); raise(l, d, gait); } } plan(1e-6, s, p.x, p.z, a); settle = 1; pose(1e-6, s); spirit(1e-6, s); tie(); return;
        }
        const da = angle(a - yaw), n = Math.ceil(dt / .035) || 1, e = dt / n; if (dt > 1e-5) { const k = 1 - Math.exp(-dt * 12); vel.x += (dx / dt - vel.x) * k; vel.z += (dz / dt - vel.z) * k; spin += (cl(da / dt, -1.5, 1.5) - spin) * (1 - Math.exp(-dt * 6)); }
        for (let i = 1; i <= n; i++) plan(e, s, pos.x + dx * i / n, pos.z + dz * i / n, yaw + da * i / n); pos.copy(p); yaw = a; time += dt; pose(dt, s); spirit(dt, s); tie();
      },
      reset() { fresh = true; }, dispose() { sk.dispose(); if (line.g) line.g.dispose(); root.removeFromParent(); } };
    return h;
  }
  return { make, stride };
})();
