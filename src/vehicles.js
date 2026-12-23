'use strict';
const Vehicles = (() => {
  const both = f => { f(1); f(-1); }, TAU = Math.PI * 2, UP = new Vector3(0, 1, 0);
  const FRAME = 0, BODY = 1, FRONT = 2, BOLSTER = 3, WHEEL = 4, SHAFT = 8;
  const KINDS = {
    sleigh: { reach: 3, half: .46, zR: -.95, zF: .8, rR: 0, rF: 0, pin: [.2, 1.27], hinge: [.35, .01, .06], seats: [[.26, .96, .4], [-.26, .96, .4], [.26, .85, -.58], [-.26, .85, -.58]], lamp: [.555, 1.09, 1.0] },
    carriage: { reach: 2.9, half: .545, zR: -.62, zF: .8, rR: .46, rF: .33, pin: [.33, .8], hinge: [.35, .09, .42], seats: [[.232, 1, .4], [-.232, 1, .4], [.232, .92, -.6], [-.232, .92, -.6]], lamp: [.53, 1.0, .72] },
  };
  const M = {
    paint: ['#ffffff', .3, 0, 1, 0], lined: ['#ffffff', .3, 0, 1, 1], trim: ['#ffffff', .42, 0, 2, 0], gold: ['#d8963a', .32, .72, 0, 0], brass: ['#e0a040', .25, .8, 0, 0], iron: ['#2e3135', .5, .5, 0, 0], steel: ['#8d959c', .32, .7, 0, 0],
    wood: ['#7d5636', .75, 0, 0, 2], pale: ['#c39a68', .8, 0, 0, 2], hide: ['#ffffff', .5, 0, 3, 5], tuft: ['#ffffff', .5, 0, 3, 3], strap: ['#4a2c1b', .55, 0, 0, 5], wool: ['#ffffff', 1, 0, 4, 4], fur: ['#eadfcd', 1, 0, 0, 6], snow: ['#eef5fa', .85, 0, 0, 7],
  };

  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp = (a, b, t) => add(a, sub(b, a), t);
  const spline = p => { const c = new THREE.CatmullRomCurve3(p.map(q => new Vector3(...q))); return t => c.getPoint(t, _v).toArray(); };
  const bend = (z, y, a, len, n, k) => { const o = [[z, y, a]], h = len / n; for (let i = 0; i < n; i++) { const d = k((i + .5) * h) * h; a += d / 2; z += Math.cos(a) * h; y += Math.sin(a) * h; a += d / 2; o.push([z, y, a]); } return o; };
  const pick = (a, n, k = .1, p = q => q) => { const c = [0]; let d0; for (let i = 1; i < a.length; i++) { const v = sub(p(a[i]), p(a[i - 1])), d = unit(v); c.push(c[i - 1] + Math.hypot(...v) + (d0 ? k * Math.hypot(...sub(d, d0)) : 0)); d0 = d; } let j = 0; return Array.from({ length: n + 1 }, (_, i) => { const g = c[a.length - 1] * i / n; while (j < a.length - 1 && c[j] < g - 1e-9) j++; return a[j]; }); };
  const SQ = [[1, -.62], [1, .62], [.62, 1], [-.62, 1], [-1, .62], [-1, -.62], [-.62, -1], [.62, -1]], FLAT = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  function Shop() {
    const P = [], N = [], C = [], S = [], T = [], J = [], W = [], I = [], w = { P, N, C, S, T, J, W, I, on: BODY, at: null };
    const tri = (a, b, c) => { const p = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], o = p(a), n = cross(sub(p(b), o), sub(p(c), o)); if (dot(n, n) < 1e-16) return; I.push(a, b, c); for (const i of [a, b, c]) for (let k = 0; k < 3; k++) N[i * 3 + k] += n[k]; };
    const vert = (p, st, u, v, k = 1) => { _c.set(st[0]); if (w.at) p = [..._v.set(p[0], p[1], p[2]).applyMatrix4(w.at).toArray(), p[3], p[4]]; P.push(p[0], p[1], p[2]); N.push(0, 0, 0); C.push(_c.r * k, _c.g * k, _c.b * k); S.push(st[1], st[2], st[3], st[4]); T.push(p[3] || 0, p[4] || 0, 1); const b = typeof w.on === 'function' ? w.on(p, u, v) : [w.on, 0, 0]; J.push(b[0], b[1], 0, 0); W.push(1 - b[2], b[2], 0, 0); };
    const weld = ids => { const s = [0, 0, 0]; for (const i of ids) for (let k = 0; k < 3; k++) s[k] += N[i * 3 + k]; for (const i of ids) for (let k = 0; k < 3; k++) N[i * 3 + k] = s[k]; };
    const same = (a, b) => Math.abs(P[a * 3] - P[b * 3]) + Math.abs(P[a * 3 + 1] - P[b * 3 + 1]) + Math.abs(P[a * 3 + 2] - P[b * 3 + 2]) < 1e-6;
    w.grid = (nu, nv, f, st, { ring, flip, tint } = {}) => {
      const b = P.length / 3, m = nv + 1; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) vert(f(i / nu, j / nv), st, i / nu, j / nv, tint ? tint(i / nu, j / nv) : 1);
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b + i * m + j, d = a + m; flip ? (tri(a, d, d + 1), tri(a, d + 1, a + 1)) : (tri(a, a + 1, d + 1), tri(a, d + 1, d)); }
      if (ring) for (let i = 0; i <= nu; i++) weld([b + i * m, b + i * m + nv]);
      for (const i of [0, nu]) if (same(b + i * m, b + i * m + (nv >> 1))) weld(Array.from({ length: m }, (_, j) => b + i * m + j));
      for (let i = b; i < P.length / 3; i++) { const n = unit([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]); N[i * 3] = n[0]; N[i * 3 + 1] = n[1]; N[i * 3 + 2] = n[2]; } return b;
    };
    w.tube = (pts, r, st, { n = 6, side = [1, 0, 0], sq, flat, open } = {}) => {
      const m = pts.length, R = pts.map((p, i) => { const q = typeof r === 'function' ? r(i / (m - 1), i) : r; return Array.isArray(q) ? q : [q, q]; }), A = [], B = [], L = [0]; let a = side;
      for (let i = 0; i < m; i++) { const t = unit(sub(pts[Math.min(m - 1, i + 1)], pts[Math.max(0, i - 1)])); a = unit(add(a, t, -dot(a, t))); A.push(a); B.push(cross(t, a)); if (i) L.push(L[i - 1] + Math.hypot(...sub(pts[i], pts[i - 1]))); }
      const sec = sq ? SQ : flat && FLAT, e = open ? 0 : 1; if (sec) n = sec.length; return w.grid(m - 1 + 2 * e, n, (u, v) => { const g = Math.round(u * (m - 1 + 2 * e)) - e, i = cl(g, 0, m - 1), k = g === i ? 1 : 0, j = Math.round(v * n) % n, c = sec ? sec[j][0] : Math.cos(j / n * TAU), s = sec ? sec[j][1] : Math.sin(j / n * TAU), p = add(add(pts[i], A[i], R[i][0] * c * k), B[i], R[i][1] * s * k); p.push(L[i], v * 4 * (R[i][0] + R[i][1])); return p; }, st, { ring: 1 });
    };
    w.turn = (a, b, prof, st, n = 8) => { const d = unit(sub(b, a)); return w.tube(prof.map(q => lerp(a, b, q[0])), (t, i) => prof[i][1], st, { n, side: Math.abs(d[1]) > .7 ? [0, 0, 1] : [0, 1, 0] }); };
    w.ball = (c, r, st, n = 8, m = 5) => { const [x, y, z] = Array.isArray(r) ? r : [r, r, r]; return w.grid(m, n, (u, v) => { const a = u * Math.PI, b = v * TAU, k = Math.sin(a); return [c[0] + x * k * Math.cos(b), c[1] - y * Math.cos(a), c[2] - z * k * Math.sin(b), u * 2 * y, v * 4 * x]; }, st, { ring: 1 }); };
    w.pad = (c, [x, y, z], st, { nu = 7, nv = 14, e = .35, dome = 0 } = {}) => { const k = q => Math.sign(q) * Math.abs(q) ** e; return w.grid(nu, nv, (u, v) => { const a = u * Math.PI, b = v * TAU, q = k(Math.sin(a)), X = -k(Math.cos(a)) * x, Z = k(Math.cos(b)) * q * z, t = k(Math.sin(b)) * q; return [c[0] + X, c[1] + t * y + (t > 0 ? dome * (1 - (X / x) ** 2) * (1 - (Z / z) ** 2) : 0), c[2] + Z, X, Z + t * y]; }, st, { ring: 1 }); };
    w.box = (c, [x, y, z], st, { rot, e = .005 } = {}) => {
      const b = P.length / 3, h = [x / 2, y / 2, z / 2], keep = w.at, L = h.indexOf(Math.max(...h)), id = (a, s, p, q) => b + a * 8 + (s > 0 ? 4 : 0) + (p > 0 ? 2 : 0) + (q > 0 ? 1 : 0), m = mtx(c, rot).clone(); w.at = keep ? m.premultiply(keep) : m;
      const ns = []; for (let a = 0; a < 3; a++) for (const s of [-1, 1]) for (const p of [-1, 1]) for (const q of [-1, 1]) { const A = (a + 1) % 3, B = (a + 2) % 3, v = [0, 0, 0]; v[a] = s * h[a]; v[A] = p * (h[A] - e); v[B] = q * (h[B] - e); const g = L === a ? A : L; vert([v[0], v[1], v[2], v[g], v[3 - g - a]], st); const n = [0, 0, 0]; n[a] = s; ns.push(_v.set(...n).transformDirection(w.at).toArray()); }
      const face = (...v) => { const g = v.reduce((a, i) => add(a, ns[i - b]), [0, 0, 0]), p = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; for (let i = 2; i < v.length; i++) { const t = [v[0], v[i - 1], v[i]]; dot(cross(sub(p(t[1]), p(t[0])), sub(p(t[2]), p(t[0]))), g) < 0 ? tri(t[0], t[2], t[1]) : tri(...t); } };
      for (let a = 0; a < 3; a++) { const A = (a + 1) % 3; for (const s of [-1, 1]) { face(id(a, s, -1, -1), id(a, s, 1, -1), id(a, s, 1, 1), id(a, s, -1, 1)); if (e) for (const t of [-1, 1]) face(id(a, s, t, -1), id(a, s, t, 1), id(A, t, 1, s), id(A, t, -1, s)); } }
      if (e) for (const s of [-1, 1]) for (const t of [-1, 1]) for (const q of [-1, 1]) face(id(0, s, t, q), id(1, t, q, s), id(2, q, s, t));
      ns.forEach((n, i) => { for (let k = 0; k < 3; k++) N[(b + i) * 3 + k] = n[k]; }); w.at = keep; return b;
    };
    w.sheet = (nu, nv, f, th, st, back = st, { flip, tint, rim = st } = {}) => {
      const b = w.grid(nu, nv, f, st, { flip, tint }), m = nv + 1, keep = w.at, at = (i, j, k) => { const q = (b + i * m + j) * 3; return [P[q] - N[q] * th * k, P[q + 1] - N[q + 1] * th * k, P[q + 2] - N[q + 2] * th * k, T[q], T[q + 1]]; }, r = (n, u) => Math.round(u * n); w.at = null;
      w.grid(nu, nv, (u, v) => at(r(nu, u), r(nv, v), 1), back, { flip: !flip });
      w.grid(nu, 1, (u, v) => at(r(nu, u), nv, v), rim, { flip }); w.grid(nu, 1, (u, v) => at(r(nu, u), 0, v), rim, { flip: !flip }); w.grid(1, nv, (u, v) => at(nu, r(nv, v), u), rim, { flip }); w.grid(1, nv, (u, v) => at(0, r(nv, v), u), rim, { flip: !flip }); w.at = keep; return b;
    };
    return w;
  }

  function Tub(top, bot, belly, nose) {
    const A = spline(bot), B = spline(top), a1 = A(1), b1 = B(1);
    const wall = (u, v, d = 0) => {
      const h = Math.abs(2 * u - 1), p = q => lerp(A(q), B(q), .5), q = sub(p(Math.min(1, h + .01)), p(Math.max(0, h - .01))), l = Math.hypot(q[0], q[2]), a = A(h), b = B(h), H = Math.hypot(...sub(b, a)), k = belly(h) * Math.sin(Math.PI * v ** 1.12) + d;
      let o = lerp(a, b, v); if (nose && h > .8) o = add(o, sub(nose(v), lerp(a1, b1, v)), sm(.8, 1, h)); return [(o[0] + q[2] / l * k) * (u < .5 ? -1 : 1), o[1], o[2] - q[0] / l * k, (1 - v) * H, v * H];
    };
    return { wall, A, B };
  }
  const cp = [0, 1, 2, 3].map(() => new Vector3()), pos = new Vector3(), tan = new Vector3();
  function shaft(a, p, side, fwd) { cp[0].copy(a); cp[3].copy(p); cp[1].copy(p).addScaledVector(fwd, -1.85).addScaledVector(side, .14).y = mix(a.y, p.y, .3); cp[2].copy(p).addScaledVector(fwd, -.95).addScaledVector(side, .12).y = mix(a.y, p.y, 1.02); }
  function along(t) { const u = 1 - t; pos.set(0, 0, 0).addScaledVector(cp[0], u * u * u).addScaledVector(cp[1], 3 * u * u * t).addScaledVector(cp[2], 3 * u * t * t).addScaledVector(cp[3], t * t * t); tan.set(0, 0, 0).addScaledVector(cp[0], -u * u).addScaledVector(cp[1], u * u - 2 * u * t).addScaledVector(cp[2], 2 * u * t - t * t).addScaledVector(cp[3], t * t).normalize(); return pos; }
  const REST = [.3, 1.2, .55], HANG = .024, KNOT = [.34, .68, 1];
  function shafts(w, K, st, bells) {
    both(s => {
      const h = [s * K.hinge[0], K.pin[0] + K.hinge[1], K.pin[1] + K.hinge[2]], p = [s * (REST[0] + HANG), REST[1], K.reach + REST[2]], b = SHAFT + (s > 0 ? 0 : 3); shaft(new Vector3(...h), new Vector3(...p), new Vector3(s), new Vector3(0, 0, 1));
      const zs = [h[2], ...KNOT.map(t => along(t).z)], L = []; w.on = q => { let i = 0; while (i < 2 && q[2] > zs[i + 1]) i++; return [i ? b + i - 1 : FRONT, b + i, cl((q[2] - zs[i]) / (zs[i + 1] - zs[i]))]; };
      for (let i = 0; i <= 14; i++) L.push(along(i / 14).toArray()); const e = tan.toArray(); for (const [d, o] of [[.1, .004], [.2, .018], [.28, .04]]) L.push([p[0] + e[0] * d + s * o, p[1] + e[1] * d - o * .3, p[2] + e[2] * d]);
      w.tube(L, t => mix(.026, .017, t), st, { n: 7 }); const at = t => along(t).toArray(), band = (t, r, l, m, n = 6) => { const c = at(t), d = tan.toArray(); w.turn(add(c, d, -l / 2), add(c, d, l / 2), [[0, r], [1, r]], m, n); };
      band(.02, .031, .07, M.iron); band(.4, .027, .05, M.gold); band(1, .032, .035, M.strap); band(.93, .025, .03, M.gold); w.ball(L[17], .022, M.brass, 7, 4);
      if (bells) for (let i = 0; i < 5; i++) { const c = at(.8 + i * .035); w.ball(add(c, [s * .018, -.034, 0]), .019, M.brass, 7, 4); band(.8 + i * .035, .025, .012, M.strap, 6); }
      const t0 = [s * .36, K.pin[0] + K.hinge[1] - .06, h[2] + .09], t1 = [s * (REST[0] + .006), REST[1] - .035, p[2] - .02]; w.on = q => [FRONT, b + 2, cl((q[2] - t0[2]) / (t1[2] - t0[2]))]; w.tube([t0, lerp(t0, t1, .5), t1], [.005, .016], M.strap, { flat: 1 });
    });
    w.on = FRONT; const y = K.pin[0] + K.hinge[1], z = K.pin[1] + K.hinge[2]; w.turn([-K.hinge[0] - .05, y, z], [K.hinge[0] + .05, y, z], [[0, .02], [.03, .028], [.3, .026], [.5, .034], [.7, .026], [.97, .028], [1, .02]], st);
    w.turn([-.38, y - .06, z + .09], [.38, y - .06, z + .09], [[0, .014], [.04, .02], [.09, .014], [.5, .024], [.91, .014], [.96, .02], [1, .014]], M.wood); w.turn([0, y, z], [0, y - .06, z + .09], [[0, .014], [.5, .012], [1, .03]], M.iron, 6);
  }
  function lantern(w, gl, [x, y, z], to) {
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) w.box([x + a * .037, y, z + b * .037], [.011, .13, .011], M.brass, { e: 0 });
    for (const q of [-1, 1]) w.box([x, y + q * .066, z], [.096, .014, .096], M.brass, { e: .004 });
    w.turn([x, y + .072, z], [x, y + .175, z], [[0, .062], [.3, .044], [.5, .02], [.56, .03], [.8, .026], [.84, .012], [1, .008]], M.brass, 8); w.turn([x, y - .072, z], [x, y - .19, z], [[0, .034], [.18, .018], [.3, .026], [.45, .014], [1, .005]], M.brass, 7);
    w.tube([[x, y - .11, z], lerp([x, y - .15, z], to, .5), to], .009, M.iron, { n: 5, side: [0, 0, 1] });
    for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const b = gl.P.length / 3; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const u = (i - 1) * .034, v = (j - 1) * .06, k = i === 1 && j === 1 ? 1.25 : i === 1 ? .8 : .5; gl.P.push(x + c * .034 - s * u, y + v, z + s * .034 + c * u); gl.C.push(k, k * k ** .4, k * k); } for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const a = b + i * 3 + j; gl.I.push(a, a + 1, a + 4, a, a + 4, a + 3); } }
  }
  const parcel = (w, c, d, col, rib, ry = 0) => { const st = [col, .55, 0, 0, 0], r = [rib, .35, .1, 0, 0], k = w.at; w.at = mtx(c, [0, ry, 0]).clone(); w.box([0, 0, 0], d, st, { e: .008 }); w.box([0, .001, 0], [d[0] + .006, d[1] + .006, .03], r, { e: .002 }); w.box([0, .001, 0], [.03, d[1] + .007, d[2] + .006], r, { e: .002 }); both(s => w.ball([s * .034, d[1] / 2 + .02, 0], [.034, .02, .017], r, 6, 4)); w.ball([0, d[1] / 2 + .018, 0], .014, r, 5, 3); w.at = k; };

  const drift = (w, pts, r, seed) => w.tube(pts.map(p => add(p, [0, r * .35, 0])), (t, i) => { const k = (.55 + .6 * Math.abs(noise(i * .9, seed))) * Math.min(1, 6 * t + .3, 6 * (1 - t) + .3); return [r * k, r * .62 * k]; }, M.snow, { n: 5, side: Math.abs(pts[0][0] - pts[pts.length - 1][0]) > .1 ? [0, 0, 1] : [1, 0, 0] });

  const LOADS = {
    presents(w, y, z) {
      parcel(w, [-.15, y + .13, z], [.34, .26, .31], '#2c5c46', '#d8a544', .06); parcel(w, [.2, y + .1, z + .02], [.27, .2, .28], '#e6d8bb', '#a42a22', -.12); parcel(w, [.17, y + .272, z], [.21, .145, .2], '#a8302a', '#eadfc6', .35); parcel(w, [-.17, y + .32, z + .01], [.16, .12, .16], '#33547c', '#d8a544', -.4);
      drift(w, [[-.3, y + .26, z + .1], [-.27, y + .26, z], [-.29, y + .26, z - .1]], .035, 3);
    },
    trunk(w, y, z) {
      const c = ['#5b3722', .55, 0, 0, 5]; w.box([0, y + .125, z], [.62, .25, .32], c, { e: .01 }); w.tube([[-.31, y + .25, z], [.31, y + .25, z]], [.09, .16], c, { n: 12, side: [0, 1, 0] });
      for (const x of [-.22, 0, .22]) { w.box([x, y + .125, z], [.045, .254, .334], M.wood, { e: .003 }); w.tube([[x - .022, y + .25, z], [x + .022, y + .25, z]], [.097, .167], M.wood, { n: 12, side: [0, 1, 0] }); } w.box([0, y + .25, z], [.63, .018, .33], M.iron, { e: .003 });
      for (const a of [-1, 1]) for (const b of [-1, 1]) w.box([a * .297, y + .02, z + b * .15], [.04, .045, .034], M.brass, { e: .003 }); for (const b of [-1, 1]) w.box([0, y + .235, z + b * .172], [.07, .08, .012], M.brass, { e: .003 }); both(s => w.tube([[s * .312, y + .17, z - .06], [s * .335, y + .135, z - .04], [s * .335, y + .135, z + .04], [s * .312, y + .17, z + .06]], .009, M.strap, { n: 5, side: [0, 1, 0] }));
      w.pad([.03, y + .362, z], [.2, .04, .1], M.wool, { nu: 5, nv: 10 }); drift(w, [[-.28, y + .33, z], [-.2, y + .335, z + .01], [-.12, y + .33, z]], .05, 5);
    },
    wood(w, y, z) {
      const r = rng(4), ring = ['#d2a66e', .85, 0, 0, 8]; for (let l = 0, h = .056; l < 3; l++, h += .097) for (let i = 0; i < 5 - l; i++) { const R = .05 + r() * .009, c = [(r() - .5) * .05, y + h, z + (i - (4 - l) / 2) * .112], L = .3 + r() * .03, a = [c[0] - L, c[1], c[2]], b = [c[0] + L, c[1] + (r() - .5) * .012, c[2]]; w.tube([a, b], R, [['#6a4a34', '#7a5a42', '#8d857a'][r() * 3 | 0], .9, 0, 0, 2], { n: 8, side: [0, 1, 0], open: 1 }); for (const [p, q] of [[a, 0], [b, 1]]) w.grid(1, 8, (u, v) => [p[0], p[1] + Math.cos(v * TAU) * R * u, p[2] + Math.sin(v * TAU) * R * u, u * R, 0], ring, { ring: 1, flip: q }); }
      for (const x of [-.18, .17]) w.tube([[-1, 0], [-.93, .12], [-.42, .26], [0, .3], [.42, .26], [.93, .12], [1, 0]].map(([a, b]) => [x, y + b, z + a * .285]), .009, ['#b99a68', .95, 0, 0, 2], { n: 5 }); drift(w, [[-.2, y + .3, z - .02], [-.05, y + .305, z + .02], [.12, y + .3, z]], .05, 8);
    },
  };

  function sleigh(w, gl, load) {
    const K = KINDS.sleigh, top = [[0, 1.35, -.99], [.2, 1.345, -.985], [.375, 1.3, -.945], [.478, 1.2, -.825], [.505, 1.1, -.67], [.508, 1.03, -.48], [.504, .925, -.29], [.498, .81, -.13], [.494, .77, .02], [.49, .85, .14], [.488, 1.02, .225], [.488, 1.12, .33], [.486, 1.09, .5], [.48, .97, .7], [.47, .87, .88], [.46, .87, 1.04], [.45, 1, 1.22], [.446, 1.23, 1.46]];
    const bot = [[0, .6, -.865], [.17, .59, -.86], [.31, .555, -.82], [.39, .495, -.72], [.41, .435, -.58], [.413, .385, -.42], [.413, .355, -.24], [.413, .345, -.08], [.413, .345, .07], [.413, .35, .18], [.413, .355, .3], [.413, .365, .46], [.412, .39, .66], [.41, .43, .86], [.408, .468, 1], [.408, .535, 1.12], [.41, .635, 1.205], [.414, .77, 1.25]];
    const D = spline([...bot.slice(13), [0, .93, 1.29], [0, 1.09, 1.355], [0, 1.23, 1.46]].map(p => [0, p[1], p[2]])), tub = Tub(top, bot, h => mix(.074, .012, sm(.6, 1, h)) * mix(.62, 1, sm(0, .2, h)), v => { const p = D(mix(4 / 7, 1, v)); return [mix(.414, .446, v), p[1], p[2]]; }), W = tub.wall, T = .022, hs = (e, n) => pick(Array.from({ length: 201 }, (_, i) => [...e(i / 200), i / 200]), n, .3).map(p => p[3]), H = hs(tub.B, 28), US = [...H.slice(1).reverse().map(h => (1 - h) / 2), ...H.map(h => (1 + h) / 2)], n = US.length - 1, rim = (e, us) => us.map(u => { const p = e(Math.abs(2 * u - 1)); return [u < .5 ? -p[0] : p[0], p[1], p[2]]; });
    w.grid(n, 6, (u, v) => W(US[Math.round(u * n)], v), M.lined); w.grid(n, 3, (u, v) => W(US[Math.round(u * n)], v, -T), M.hide, { flip: 1 }); w.sheet(2, 12, (u, v) => { const p = tub.A(mix(13 / 17, 0, v)); return [(2 * u - 1) * p[0], p[1] + .03, p[2], p[2], (2 * u - 1) * p[0]]; }, .018, M.wood);
    const xs = v => mix(.41, .446, v), sag = x => .055 * (1 - (x / .45) ** 2); w.sheet(8, 14, (u, v) => { const p = D(v), x = (2 * u - 1) * xs(v), q = .03 * (1 - (2 * u - 1) ** 2) * v; return [x, p[1] - sag(x) * v ** 3, p[2] + q, xs(v) - Math.abs(x), (1 - v) * 1.05]; }, T, M.lined, M.hide, { flip: 1 });
    const curl = pick(bend(1.46, 1.23, .92, .5, 90, t => -3.2 - 46 * t ** 1.4), 14, .1, q => [0, q[1], q[0]]), scroll = s => curl.slice(1).map(([z, y], i) => [s * (.446 + .0015 * i), y, z]), edge = [...scroll(-1).reverse(), ...rim(tub.B, US), ...scroll(1)]; w.tube(edge, (t, i) => { i = Math.min(i, edge.length - 1 - i); return mix(.015, .021, sm(16, 4, i)) * (i < 3 ? .8 : 1); }, M.gold); both(s => w.ball(scroll(s)[13], [.024, .028, .028], M.gold, 8, 5));
    { const h = hs(tub.A, 17); w.tube(rim(tub.A, [...h.slice(1).reverse().map(q => (1 - q) / 2), ...h.map(q => (1 + q) / 2)]), .012, M.gold, { flat: 1, open: 1 }); } const lip = Array.from({ length: 9 }, (_, i) => { const x = (i / 4 - 1) * .446; return [x, 1.23 - sag(x), 1.462 + .03 * (1 - (x / .446) ** 2)]; }); w.tube(lip, .018, M.gold, { side: [0, 1, 0], n: 7 }); w.tube([[-.27, 1.2, 1.475], [-.25, 1.243, 1.48], [0, 1.247, 1.492], [.25, 1.243, 1.48], [.27, 1.2, 1.475]], .008, M.brass, { side: [0, 0, 1], n: 5 });
    const flank = (z, y) => { let a = .15, b = 1, v = .5; for (let i = 0; i < 13; i++) { const m = (a + b) / 2, A = tub.A(m), B = tub.B(m); v = (y - A[1]) / (B[1] - A[1]); A[2] + (B[2] - A[2]) * v < z ? a = m : b = m; } return W((1 + a) / 2, v, .0035); };
    const stroke = (line, n, wd) => { const p = pick(line, n, .08, q => [0, q[1], q[0]]), e = p.map(([z, y, a], i) => { const r = wd(i / n); return [flank(z + Math.sin(a) * r, y - Math.cos(a) * r), flank(z - Math.sin(a) * r, y + Math.cos(a) * r)]; }); both(s => w.grid(n, 1, (u, v) => { const q = e[Math.round(u * n)][v]; return [q[0] * s, q[1], q[2]]; }, M.gold, { flip: s < 0 })); };
    const flourish = (z, y, a, L, c) => { const f = Math.sign(c); for (const o of [0, Math.PI]) { stroke(bend(z, y, a + o, L, 60, t => c * (t / L) ** 2.1), 15, t => mix(.0085, .003, t) * (t > .93 ? 1.9 : 1)); stroke(bend(z + Math.cos(a + o) * L * .16, y + Math.sin(a + o) * L * .16, a + o - f * .5, L * .44, 20, t => -f * 5 - c * .28 * t / L), 6, t => .0095 * Math.sin(Math.PI * Math.min(1, t * .93 + .03)) ** .8); } };
    flourish(-.45, .73, .38, .52, 34); flourish(.42, .74, -.32, .5, -34);
    const panel = (z, y0, y1, x0, x1, st, f) => w.sheet(1, 1, (u, v) => [(2 * u - 1) * mix(x0, x1, v), mix(y0, y1, v), z, 1, v * (y1 - y0)], .018, st, M.wood, { flip: f });
    panel(-.35, .39, .74, .41, .487, M.paint, 1); panel(.18, .37, .86, .41, .485, M.paint); panel(.58, .4, .86, .41, .482, M.paint, 1); w.box([0, .852, .38], [.965, .02, .42], M.wood);
    w.pad([0, .79, -.56], [.485, .06, .245], M.tuft, { dome: .012 }); w.pad([0, .907, .4], [.468, .053, .215], M.tuft, { dome: .01 });
    w.grid(22, 7, (u, v) => { const U = mix(.33, .67, u), h = Math.abs(2 * U - 1), a = tub.A(h)[1], b = tub.B(h)[1], e = (1 - (2 * v - 1) ** 6) * (1 - (2 * u - 1) ** 8), p = W(U, mix((.8 - a) / (b - a), 1 - .035 / (b - a), v), .004 - T - .075 * Math.sqrt(e)); p[3] = (u - .5) * 1.7; p[4] = v * .5; return p; }, M.tuft, { flip: 1 });
    const back = x => 1.2 + .085 * Math.cos(x / .47 * 1.57), arch = x => .02 * (1 - (x / .47) ** 2); w.sheet(10, 4, (u, v) => { const x = (2 * u - 1) * .472, y = mix(.88, back(x), v); return [x, y, .222 - .05 * v - arch(x), Math.min(back(x) - y, .484 - Math.abs(x)), 1]; }, .036, M.lined, M.tuft); w.tube(Array.from({ length: 13 }, (_, i) => { const x = (i / 6 - 1) * .478; return [x, back(x), .19 - arch(x)]; }), .017, M.gold, { side: [0, 1, 0] });
    const lap = spline([[0, 1.05, -.45], [0, 1.045, -.33], [0, 1.02, -.2], [0, .985, -.105], [0, .915, -.04], [0, .8, -.012], [0, .67, .008], [0, .53, .03]]), hem = []; w.grid(24, 11, (u, v) => {
      const p = lap(v), q = lap(Math.min(1, v + .01)), r = lap(Math.max(0, v - .01)), l = Math.hypot(q[1] - r[1], q[2] - r[2]), x = (2 * u - 1) * mix(.503, .45, sm(.45, .95, v)), g = d => Math.exp(-(((Math.abs(x) - d) / .062) ** 2)), k = -.034 + .056 * Math.min(1, g(.355) + g(.165)) + .02 * sm(.55, 1, v) * Math.sin(x * 34 + 1) + .006 * noise(x * 9, v * 5) - .1 * sm(.455, .503, Math.abs(x)) * (1 - .6 * v);
      const o = [x, p[1] - (q[2] - r[2]) / l * -k, p[2] + (q[1] - r[1]) / l * -k, x, v * .8]; if (v === 1) hem.push(o); return o; }, M.wool); w.tube(hem, .011, M.wool, { side: [0, 0, 1], n: 4 }); for (let i = 0; i < 44; i++) { const f = i / 43 * 24, j = Math.min(23, f | 0), p = lerp(hem[j], hem[j + 1], f - j); w.grid(1, 1, (u, v) => [p[0] + (v ? .003 * Math.sin(i * 5) : (u - .5) * -.013), p[1] - v * (.04 + .012 * Math.sin(i * 3)), p[2] + .004 + v * .006 * Math.cos(i * 3)], M.wool); }
    w.grid(18, 14, (u, v) => { const t = 2 * v - 1, k = (1 - (2 * u - 1) ** 8) * (1 - t ** 8), V = 1 - Math.abs(t) * (.3 + .05 * noise(u * 9, 2)) * (1 - .25 * (2 * u - 1) ** 4), p = W(.5 + (u - .5) * (.185 + .012 * noise(v * 9, 7)), V, mix(-.105, .004, sm(-.3, .3, t)) + Math.sign(t) * (.034 + .016 * noise(u * 13, v * 11)) * k); p[1] += .046 * (1 - t * t) ** 2; return p; }, M.fur, { flip: 1 });

    w.on = FRAME; const lead = bend(-1.3, .1, -.42, .3, 3, () => 1.4), [z0, y0] = lead[3], roll = pick(bend(.86, y0, 0, 1.86, 120, t => 1.6 + 15 * Math.max(0, t - .82) ** 1.5), 25, .12, q => [0, q[1], q[0]]), run = [...lead, [mix(z0, .86, .5), y0, 0], ...roll], last = run.length - 1, bar = roll.findIndex(p => p[1] > K.pin[0]), under = z => { let h = 1, l = 0; for (let i = 0; i < 24; i++) { const m = (h + l) / 2; tub.A(m)[2] > z ? h = m : l = m; } return tub.A(h)[1]; };
    both(s => {
      const x = s * K.half; w.tube(run.map(([z, y]) => [x, y, z]), (t, i) => { const k = sm(10, last, i); return [mix(.019, .012, k), mix(.03, .015, k)]; }, M.trim, { sq: 1 }); w.tube(run.slice(0, 17).map(([z, y, a]) => [x, y - Math.cos(a) * .034, z + Math.sin(a) * .034]), (t, i) => [.021 * Math.min(1, (17 - i) / 4), .006], M.steel, { flat: 1 }); w.ball([x, run[last][1], run[last][0]], [.02, .026, .026], M.brass, 8, 5);
      for (const z of [-.62, .02, .68]) {
        const y = under(z) - .05, a = [x, y0 + .025, z], b = [s * .43, y - .015, z]; w.turn(a, b, [[0, .024], [.09, .027], [.16, .016], [.45, .021], [.58, .029], [.72, .019], [.88, .015], [.94, .026]], M.trim, 7); w.turn(lerp(a, b, .53), lerp(a, b, .62), [[0, .031], [1, .031]], M.gold, 7);
        w.box([s * .28, y + .024, z], [.05, .03, .06], M.iron); if (s > 0) w.box([0, y, z], [.92, .042, .05], M.trim);
      }
      for (const [a, b] of [[-.36, -.58], [.42, .64], [-.24, -.02], [.28, .06]]) w.tube([[x, y0 + .02, a], [s * .4, under(b) - .06, b]], .007, M.iron, { n: 5 });
      w.tube(Array.from({ length: 12 }, (_, i) => { const p = tub.A(mix(3.2, 14, i / 11) / 17); return [s * .28, p[1] - .012, p[2]]; }), [.022, .02], M.trim, { flat: 1 }); w.tube([[s * .43, .29, .02], [s * .505, .25, .02], [s * .53, .215, .02]], .008, M.iron, { n: 5 }); w.box([s * .53, .21, .02], [.09, .01, .13], M.iron, { e: .003 });
      drift(w, [-1.2, -1.05, -.9, -.75].map(z => [x, .07 + .3 * Math.max(0, -z - 1.05) ** 2, z]), .026, s + 2); drift(w, [-.5, -.35, -.2, -.1].map(z => [x, .066, z]), .022, s + 5); drift(w, [.12, .26, .42, .56].map(z => [x, .066, z]), .024, s + 8); drift(w, roll.slice(11, 16).map(([z, y]) => [x, y + .018, z]), .024, s + 4); w.on = BODY; drift(w, [6, 7, 8].map(i => add(lip[s > 0 ? i : 8 - i], [0, .016, 0])), .03, s + 11); w.on = FRAME;
    });
    w.turn([-K.half, roll[bar][1], roll[bar][0]], [K.half, roll[bar][1], roll[bar][0]], [[0, .016], [.03, .022], [.45, .022], [.48, .03], [.52, .03], [.55, .022], [.97, .022], [1, .016]], M.trim, 7);

    w.on = BODY; both(s => { w.tube([[s * .28, .39, -.64], [s * .28, .42, -.9], [s * .29, .49, -1.18], [s * .3, .585, -1.38]], .011, M.iron, { n: 5 }); w.tube([[s * .34, .6, -.9], [s * .34, .6, -1.42]], .01, M.iron, { n: 5 }); w.tube([[s * .34, .6, -1.41], [s * .345, .74, -1.43]], .009, M.iron, { n: 5 }); w.tube([[s * .345, .74, -1.43], [s * .345, .75, -1.2], [s * .345, .75, -.96]], .008, M.iron, { n: 5 }); });
    w.tube([[-.34, .6, -1.41], [.34, .6, -1.41]], .01, M.iron, { n: 5, side: [0, 1, 0] }); w.tube([[-.345, .74, -1.43], [.345, .74, -1.43]], .009, M.brass, { n: 5, side: [0, 1, 0] }); for (let i = 0; i < 5; i++) w.box([0, .615, -.98 - i * .1], [.72, .016, .07], M.wood); LOADS[load](w, .623, -1.18);
    both(s => { lantern(w, gl, [s * K.lamp[0], K.lamp[1], K.lamp[2]], [s * .478, .89, .96]); w.ball([s * K.lamp[0], K.lamp[1] + .105, K.lamp[2]], [.052, .022, .052], M.snow, 8, 4); });
    shafts(w, K, M.trim, true);
  }

  function carriage(w, gl, load) {
    const K = KINDS.carriage, T = .02, top = [[0, 1.27, -.96], [.22, 1.262, -.95], [.37, 1.225, -.91], [.436, 1.14, -.8], [.452, 1.05, -.63], [.455, .95, -.42], [.455, .8, -.24], [.454, .7, -.09], [.454, .7, .04], [.454, .83, .14], [.454, 1.0, .215], [.452, 1.1, .32], [.45, 1.09, .48], [.447, .97, .64], [.442, .84, .78], [.436, .78, .92], [.43, .83, 1.05], [.425, 1.1, 1.2]];
    const bot = [[0, .72, -.8], [.19, .715, -.79], [.32, .7, -.75], [.38, .675, -.66], [.39, .66, -.54], [.392, .635, -.44], [.394, .55, -.34], [.396, .48, -.24], [.396, .464, -.1], [.396, .464, .04], [.396, .49, .15], [.394, .565, .23], [.392, .6, .34], [.39, .6, .5], [.39, .585, .66], [.39, .58, .82], [.39, .61, .96], [.392, .73, 1.06]];
    const D = spline([...bot.slice(14), [0, .9, 1.12], [0, 1.02, 1.165], [0, 1.1, 1.2]].map(p => [0, p[1], p[2]])), tub = Tub(top, bot, h => mix(.034, .01, sm(.6, 1, h)), v => { const p = D(mix(.5, 1, v)); return [mix(.392, .425, v), p[1], p[2]]; }), W = tub.wall, hs = (e, n) => pick(Array.from({ length: 201 }, (_, i) => [...e(i / 200), i / 200]), n, .3).map(p => p[3]), H = hs(tub.B, 28), US = [...H.slice(1).reverse().map(h => (1 - h) / 2), ...H.map(h => (1 + h) / 2)], n = US.length - 1, rim = (e, us) => us.map(u => { const p = e(Math.abs(2 * u - 1)); return [u < .5 ? -p[0] : p[0], p[1], p[2]]; });
    w.grid(n, 5, (u, v) => W(US[Math.round(u * n)], v), M.lined); w.grid(n, 3, (u, v) => W(US[Math.round(u * n)], v, -T), M.hide, { flip: 1 }); w.sheet(2, 16, (u, v) => { const p = tub.A(mix(14 / 17, 0, v)); return [(2 * u - 1) * p[0], p[1] + .02, p[2], p[2], (2 * u - 1) * p[0]]; }, .018, M.wood);
    const xs = v => mix(.392, .425, v), sag = x => .035 * (1 - (x / .43) ** 2); w.sheet(8, 12, (u, v) => { const p = D(v), x = (2 * u - 1) * xs(v); return [x, p[1] + sag(x) * v ** 3, p[2] + .02 * (1 - (2 * u - 1) ** 2) * v, xs(v) - Math.abs(x), (1 - v) * .8]; }, T, M.lined, M.hide, { flip: 1 });
    w.tube(rim(tub.B, US), .014, M.gold); { const h = hs(tub.A, 20); w.tube(rim(tub.A, [...h.slice(1).reverse().map(q => (1 - q) / 2), ...h.map(q => (1 + q) / 2)]), .012, M.trim, { flat: 1, open: 1 }); }
    w.tube(Array.from({ length: 9 }, (_, i) => { const x = (i / 4 - 1) * .43; return [x, 1.1 + sag(x), 1.202 + .02 * (1 - (x / .43) ** 2)]; }), .015, M.gold, { side: [0, 1, 0] }); both(s => w.ball([s * .428, 1.105, 1.202], .024, M.brass, 8, 5));

    const panel = (z, y0, y1, x0, x1, st, f) => w.sheet(1, 1, (u, v) => [(2 * u - 1) * mix(x0, x1, v), mix(y0, y1, v), z, 1, v * (y1 - y0)], .018, st, M.wood, { flip: f });
    panel(-.36, .56, .81, .4, .44, M.paint, 1); panel(.2, .55, .9, .4, .44, M.paint); panel(.59, .6, .9, .39, .435, M.paint, 1); w.box([0, .884, .39], [.885, .02, .42], M.wood); w.pad([0, .86, -.57], [.44, .06, .225], M.tuft, { dome: .012 }); w.pad([0, .947, .4], [.43, .053, .21], M.tuft, { dome: .01 });
    w.grid(20, 7, (u, v) => { const U = mix(.35, .65, u), h = Math.abs(2 * U - 1), a = tub.A(h)[1], b = tub.B(h)[1], e = (1 - (2 * v - 1) ** 6) * (1 - (2 * u - 1) ** 8), p = W(U, mix((.88 - a) / (b - a), 1 - .03 / (b - a), v), .004 - T - .07 * Math.sqrt(e)); p[3] = (u - .5) * 1.5; p[4] = v * .4; return p; }, M.tuft, { flip: 1 });
    const back = x => 1.23 + .07 * Math.cos(x / .44 * 1.57), arch = x => .02 * (1 - (x / .44) ** 2); w.sheet(10, 4, (u, v) => { const x = (2 * u - 1) * .44, y = mix(.92, back(x), v); return [x, y, .212 - .05 * v - arch(x), Math.min(back(x) - y, .45 - Math.abs(x)), 1]; }, .036, M.lined, M.tuft); w.tube(Array.from({ length: 13 }, (_, i) => { const x = (i / 6 - 1) * .446; return [x, back(x), .18 - arch(x)]; }), .016, M.gold, { side: [0, 1, 0] });
    [[1.255, -1.0, .042, .47], [1.305, -1.05, .036, .455], [1.262, -1.085, .034, .44]].forEach(([y, z, r, x]) => w.pad([0, y, z], [x, r, r * 1.5], M.hide, { nu: 6, nv: 10, e: .5 })); both(s => { w.tube([[s * .45, 1.08, -.72], [s * .47, 1.2, -.88], [s * .475, 1.27, -1.02]], [.016, .008], M.iron, { flat: 1 }); w.ball([s * .455, 1.08, -.72], .02, M.brass, 7, 4); });

    const arc = (x, y0, y1, z, L, low) => Array.from({ length: 9 }, (_, i) => { const t = i / 4 - 1; return [x, mix((y0 + y1) / 2, low ? y0 : y1, 1 - t * t), z + t * L]; });
    both(s => {
      const leaf = (x, y0, y1, z, L, a, b) => { for (const [low, o] of [[1, a], [0, b]]) { const mid = (y0 + y1) / 2; w.on = p => [a, b, low ? .5 * cl(1 - (mid - p[1]) / (mid - y0)) : .5 + .5 * cl((p[1] - mid) / (y1 - mid))]; w.tube(arc(x, y0, y1, z, L, low), [.022, .007], M.iron, { flat: 1 }); w.tube(arc(x, low ? y0 + .013 : y1 - .013, low ? y0 + .013 : y1 - .013, z, L * .55, low).map((p, i) => [p[0], arc(x, y0, y1, z, L, low)[0] ? p[1] + (low ? 1 : -1) * (y1 - y0) * .5 * ((i / 4 - 1) * .55) ** 2 : p[1], p[2]]), [.02, .006], M.iron, { flat: 1 }); } w.on = p => [a, b, .5]; for (const e of [-1, 1]) w.turn([x - .032, (y0 + y1) / 2, z + e * L], [x + .032, (y0 + y1) / 2, z + e * L], [[0, .014], [1, .014]], M.brass, 7); };
      leaf(s * .3, .5, .67, K.zR, .29, FRAME, BODY); leaf(s * .25, .372, .572, K.zF, .25, FRONT, BOLSTER);
      w.on = FRAME; w.box([s * .3, K.rR + .02, K.zR], [.06, .05, .075], M.iron); w.on = FRONT; w.box([s * .25, K.rF + .02, K.zF], [.06, .05, .075], M.iron); w.tube([[s * .2, K.rF, K.zF], [s * .27, K.rF + .03, K.zF + .22], [s * K.hinge[0], K.pin[0] + K.hinge[1], K.pin[1] + K.hinge[2]]], [.017, .021], M.trim, { sq: 1 });
      w.on = BODY; w.tube([[s * .4, .5, -.02], [s * .475, .45, -.02], [s * .49, .31, -.02]], .009, M.iron, { n: 5 }); w.box([s * .49, .3, -.02], [.1, .012, .15], M.iron, { e: .003 }); w.tube([[s * .4, .62, .5], [s * .455, .6, .43], [s * .462, .53, .38]], .008, M.iron, { n: 5 }); w.box([s * .465, .525, .36], [.07, .01, .1], M.iron, { e: .003 });
      const guard = (z, r, a0, a1, on, x, wd) => { w.on = on; w.sheet(2, 14, (u, v) => { const a = mix(a0, a1, v), q = (2 * u - 1) * wd; return [s * (x + q * s), (on === BODY ? K.rR : K.rF) + Math.sin(a) * (r - .012 * (q / wd) ** 2), z + Math.cos(a) * r, wd - Math.abs(q), 1]; }, .007, M.trim, M.trim); };
      guard(K.zR, K.rR + .085, .35, 2.85, BODY, K.half, .062); guard(K.zF, K.rF + .062, .5, 2.75, FRONT, K.half, .055);
      w.on = BODY; for (const a of [.75, 2.3]) w.tube([[s * .44, K.rR + Math.sin(a) * .36 + .12, K.zR + Math.cos(a) * .3], [s * K.half, K.rR + Math.sin(a) * (K.rR + .076), K.zR + Math.cos(a) * (K.rR + .076)]], .007, M.iron, { n: 5, side: [0, 0, 1] }); w.on = FRONT; w.tube([[s * .43, K.rF, K.zF], [s * .47, K.rF + .28, K.zF], [s * K.half, K.rF + K.rF + .055, K.zF]], .007, M.iron, { n: 5, side: [0, 0, 1] });
    });
    w.on = BOLSTER; w.tube(Array.from({ length: 17 }, (_, i) => [Math.cos(i / 16 * TAU) * .2, .57, K.zF + Math.sin(i / 16 * TAU) * .2]), [.014, .01], M.iron, { side: [1, 0, 0] }); w.box([0, .565, K.zF], [.56, .035, .06], M.trim);
    w.on = FRAME; w.turn([-K.half, K.rR, K.zR], [K.half, K.rR, K.zR], [[0, .02], [.06, .026], [.12, .02], [.2, .03], [.5, .034], [.8, .03], [.88, .02], [.94, .026], [1, .02]], M.trim); w.on = FRONT; w.turn([-K.half, K.rF, K.zF], [K.half, K.rF, K.zF], [[0, .02], [.06, .026], [.12, .02], [.2, .03], [.5, .036], [.8, .03], [.88, .02], [.94, .026], [1, .02]], M.trim);
    w.on = p => [FRAME, FRONT, cl((p[2] - K.zR) / (K.zF - K.zR))]; w.tube([[0, K.rR - .02, K.zR], [0, .405, -.3], [0, .395, .1], [0, .37, .5], [0, K.rF + .02, K.zF]], [.02, .026], M.trim, { sq: 1 });

    [0, 1, 2, 3].forEach(i => {
      const f = i > 1, s = i & 1 ? -1 : 1, r = f ? K.rF : K.rR, z = f ? K.zF : K.zR, x = s * K.half, m = f ? 10 : 12, N = 28, at = (a, q, dx = 0) => [x + dx, r + Math.cos(a) * q, z + Math.sin(a) * q]; w.on = WHEEL + i;
      const loop = (R, half, thick, st, sec) => w.grid(N, sec.length, (u, v) => { const q = sec[Math.round(v * sec.length) % sec.length], p = at(u * TAU, R + q[1] * thick, q[0] * half); p.push(u * TAU * R, v * .1); return p; }, st, { ring: 1, flip: 1 });
      loop(r - .036, .02, .022, M.trim, SQ); loop(r - .006, .019, .006, M.steel, FLAT); for (let j = 0; j < m; j++) { const a = (j + .5) / m * TAU; w.turn(at(a, .045), at(a, r - .05), [[0, .015], [.18, .011], [.5, .0125], [.9, .011], [1, .015]], M.trim, 5); }
      w.turn([x - s * .06, r, z], [x + s * .06, r, z], [[0, .036], [.12, .044], [.3, .05], [.5, .054], [.72, .048], [.9, .036], [1, .034]], M.trim, 10); w.turn([x + s * .058, r, z], [x + s * .092, r, z], [[0, .033], [.6, .03], [.85, .02], [1, .004]], M.brass, 8); w.turn([x + s * .022, r, z], [x + s * .034, r, z], [[0, .055], [1, .053]], M.gold, 10);
    });

    w.on = BODY; both(s => { w.tube([[s * .28, .69, -.7], [s * .3, .71, -.95], [s * .32, .735, -1.42]], .011, M.iron, { n: 5 }); w.tube([[s * .3, .52, -.4], [s * .31, .62, -1.0], [s * .32, .72, -1.3]], .009, M.iron, { n: 5 }); w.tube([[s * .345, .74, -1.42], [s * .35, .86, -1.43], [s * .35, .87, -1.2], [s * .35, .86, -1.02]], .008, M.brass, { n: 5 }); });
    w.tube([[-.35, .86, -1.43], [.35, .86, -1.43]], .009, M.brass, { n: 5, side: [0, 1, 0] }); for (let i = 0; i < 5; i++) w.box([0, .742, -1.03 - i * .09], [.72, .016, .064], M.wood); LOADS[load](w, .75, -1.22);
    both(s => lantern(w, gl, [s * K.lamp[0], K.lamp[1], K.lamp[2]], [s * .44, .86, .7])); shafts(w, K, M.trim, false);
  }

  const LIT = {
    key: 'coach', vd: 'attribute vec4 aS;attribute vec3 aT;varying vec4 vS;varying vec3 vT,vO;uniform vec3 uPal[6];', vm: 'vS=aS;vT=aT;vO=position;vColor*=uPal[int(aS.z+.5)];',
    fd: `varying vec4 vS;varying vec3 vT,vO;uniform vec3 uAmb,uPal[6];float kR,kM,kH,kS;
float ln(float d,float w,float px){return (1.-smoothstep(w,w+px,abs(d)))*min(1.,2.2*w/px);}
float band(float x,float a,float b,float px){return smoothstep(a-px,a+px,x)*(1.-smoothstep(b-px,b+px,x));}
vec3 dent(vec3 n,float h){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r=cross(b,n),q=cross(n,a);float d=dot(a,r);return normalize((abs(d)+1e-12)*n-(dFdx(h)*r+dFdy(h)*q)*sign(d));}`,
    fc: `{int k=int(vS.w+.5);vec3 c=diffuseColor.rgb;float px=max(max(fwidth(vT.x),fwidth(vT.y)),1e-5),ao=vT.z,n=vn(vO*3.);kR=vS.x;kM=vS.y;kH=0.;kS=0.;
if(k==1){float d=min(vT.x,vT.y),g=max(ln(d-.038,.0055,px),.75*ln(d-.058,.0018,px));c=mix(c*(.93+.14*n),vec3(.71,.34,.055),g);kR=mix(kR,.38,g);kM=mix(kM,.5,g);}
else if(k==2){float g=mix(vn(vec3(vT.x*2.5,vT.y*42.,vO.y*3.))*.6+vn(vec3(vT.x*8.,vT.y*130.,2.))*.4,.5,smoothstep(.004,.02,px));c*=.62+.72*g;kH=g*.0015;}
else if(k==3){vec2 p=vec2(vT.x+vT.y,vT.x-vT.y)/.125,q=abs(fract(p)-.5)*2.,b=fract(p+.5)-.5;q*=q*q;float h=(1.-q.x)*(1.-q.y),f=1.-smoothstep(.012,.05,px),o=(1.-smoothstep(.09,.13,length(b)))*f;c*=mix(.86,mix(.5,1.08,smoothstep(0.,.4,h)),f)*(.92+.16*n);kH=(.014*sqrt(h+.001)+.006*o)*f;c=mix(c,vec3(.62,.36,.10),o);kM=mix(kM,.6,o);}
else if(k==4){vec2 q=fract(vT.xy/.17);float w=px/.17+.012;vec3 d=uPal[5],l=vec3(.80,.72,.56)*(1.-.75*step(.4,c.g));vec3 a=mix(mix(c,d,band(q.x,.08,.46,w)),l,band(q.x,.70,.75,w)),b=mix(mix(c,d,band(q.y,.08,.46,w)),l,band(q.y,.70,.75,w));float t=mix(.5,step(.5,fract((vT.x+vT.y)*90.)),1.-smoothstep(.001,.004,px));c=mix(a,b,t)*(.9+.2*n);kH=.0016*vn(vO*170.)*(1.-smoothstep(.002,.008,px));kS=.5;}
else if(k==5){float g=vn(vO*60.)*.6+vn(vO*130.)*.4;c*=(.84+.3*g)*(.88+.24*n);kH=g*.0012*(1.-smoothstep(.004,.012,px));}
else if(k==6){float g=mix(vn(vec3(vO.x*75.,vO.y*26.,vO.z*75.)),.5,smoothstep(.01,.03,px));c*=.66+.6*g;kH=.012*g;kS=.9;}
else if(k==8){c*=.74+.3*(.5+.5*sin(vT.x*460.))*(1.-smoothstep(.003,.009,px))+.12*n;}
else if(k==7){c*=.95+.09*vn(vO*24.);gold+=uSunC*step(.988,h31(floor(vO*150.)))*.5*step(.35,fract(uT*.21+h31(floor(vO*150.)+3.)));kS=.2;}
c*=mix(.38,1.,ao);
float s=smoothstep(-.02,.2,gN.y-1.27+.95*max(uBase*.3,uSnow)+(vn(vO*8.)-.5)*.5)*smoothstep(.55,.9,ao)*(1.-kS);c=mix(c*(1.-.22*uWet),vec3(.82,.91,.97),s);kR=mix(kR*(1.-.4*uWet*(1.-kS)),.9,s);kM*=1.-s;kH*=1.-s;diffuseColor.rgb=c;}`,
    fn: 'normal=dent(normal,kH);roughnessFactor=kR;metalnessFactor=kM;',
    fe: `{vec3 v=normalize(cameraPosition-vW),n=inverseTransformDirection(normal,viewMatrix),r=reflect(-v,n);float f=1.-clamp(dot(n,v),0.,1.),g=(1.-kR)*vT.z;vec3 e=mix(uAmb*mix(vec3(.5,.45,.36),vec3(1.),uBase),skyc(r),smoothstep(-.12-kR*.5,.12+kR*.5,r.y));e=mix(e,vec3(dot(e,vec3(.3,.6,.1)))*mix(.25,1.7,smoothstep(-.5,.75,r.y)),.8*kM);gl_FragColor.rgb+=e*g*mix(vec3(.075+.7*pow(f,4.)),diffuseColor.rgb*1.35,kM)+diffuseColor.rgb*(uAmb*kS*f*f*f*.8+uSunC*(.5-.5*n.y)*mix(.12,.42,uBase)*vT.z);}`,
  }, mats = {};

  function bake(w) {
    const s = .045, nx = 32, ny = 36, nz = 72, G = new Uint8Array(nx * ny * nz), { P, N, T, I, J } = w, cell = (x, y, z) => { const i = Math.floor((x + .72) / s), j = Math.floor((y + .05) / s), k = Math.floor((z + 1.6) / s); return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : (i * ny + j) * nz + k; }, put = (x, y, z) => { const c = cell(x, y, z); if (c >= 0) G[c] = 1; };
    for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3; if (J[I[t] * 4 + 1] > BOLSTER || J[I[t] * 4] > BOLSTER) continue; const d = (p, q) => Math.hypot(P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2]), n = Math.ceil(Math.max(d(a, b), d(b, c), d(a, c)) / s * 1.4); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, o = 1 - u - v; put(P[a] * o + P[b] * u + P[c] * v, P[a + 1] * o + P[b + 1] * u + P[c + 1] * v, P[a + 2] * o + P[b + 2] * u + P[c + 2] * v); } }
    for (let x = -.45; x < .46; x += s) for (let z = -1.1; z < 1.1; z += s) put(x, -.02, z);
    const D = []; for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 13, r = Math.sqrt(1 - y * y), a = i * 2.39996; D.push([Math.cos(a) * r, y, Math.sin(a) * r, .7 + .5 * y]); }
    for (let v = 0; v < P.length / 3; v++) { if (J[v * 4 + 1] > BOLSTER || J[v * 4] > BOLSTER) continue; let sum = 0, hit = 0; const q = v * 3; for (const d of D) { const c = d[0] * N[q] + d[1] * N[q + 1] + d[2] * N[q + 2]; if (c < .08) continue; const k = c * d[3]; sum += k; for (let t = 1.5; t < 15; t *= 1.42) { const o = s * 1.1, r = t * s, g = cell(P[q] + N[q] * o + d[0] * r, P[q + 1] + N[q + 1] * o + d[1] * r, P[q + 2] + N[q + 2] * o + d[2] * r); if (g >= 0 && G[g]) { hit += k * (1 - t / 22); break; } } } T[q + 2] = 1 - .95 * hit / (sum || 1); }
  }

  const shapes = {};
  function shape(kind, load) {
    const k = kind + load; if (shapes[k]) return shapes[k]; const w = Shop(), gl = { P: [], C: [], I: [] }; (kind === 'sleigh' ? sleigh : carriage)(w, gl, load); bake(w);
    const g = geo(w.P, w.N, w.C, w.I), G = geo(gl.P, null, gl.C, gl.I), f = (n, a, s, A = Float32Array) => g.setAttribute(n, new THREE.BufferAttribute(new A(a), s)); f('aS', w.S, 4); f('aT', w.T, 3); f('skinIndex', w.J, 4, Uint8Array); f('skinWeight', w.W, 4); return shapes[k] = { g, G };
  }
  const LOOKS = { red: ['#9c1f18', '#33241d', '#7f4e2d', '#e0cfac', '#b5382a'], green: ['#1d4f3a', '#2a1d18', '#8a4c2c', '#b03a2c', '#1c2a22'] };
  function make(kind, o = {}) {
    const K = KINDS[kind], sl = kind === 'sleigh', { g, G } = shape(kind, o.load || (sl ? 'presents' : 'trunk')), root = new THREE.Group(), B = Array.from({ length: SHAFT + 6 }, () => new THREE.Bone()), frame = B[FRAME], body = B[BODY], front = B[FRONT], bolster = B[BOLSTER];
    root.add(frame, body, front, ...B.slice(SHAFT)); body.add(bolster); frame.add(B[WHEEL], B[WHEEL + 1]); front.add(B[WHEEL + 2], B[WHEEL + 3]);
    const node = p => { const n = new THREE.Object3D(); n.position.set(...p); body.add(n); return n; }, seats = K.seats.map(node), lamps = [1, -1].map(s => node([s * K.lamp[0], K.lamp[1], K.lamp[2]]));
    const look = o.look || 'red', skin = mats[look] || (mats[look] = mat('bare', {}, { ...LIT, u: { uPal: uni(['#ffffff', ...LOOKS[look]].map(c => new Color(c))) } })), glass = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: '#4a2a12', vertexColors: true })); body.add(glass); lamps.forEach(l => l.glass = glass); glass.color = glass.material.color;

    const api = { root, kind, seats, lamps, reach: K.reach, connect(h) { horse = h; }, step, reset() { fresh = true; }, dispose() { mesh.skeleton.dispose(); glass.material.dispose(); root.removeFromParent(); } };
    let horse = null, fresh = true, steer = 0, way = 0, v0 = 0, push = 0; const pull = [new Vector3(), new Vector3()], h = [0, 0, 0, 0], px = [0, 0, 0, 0], pz = [0, 0, 0, 0], x = [0, 0, 0], xv = [0, 0, 0], goal = [0, 0, 0], was = [0, 0, 0], a = new Vector3(), b = new Vector3(), c = new Vector3(), m4 = new Matrix4(), q = new Quaternion(), e = new Euler(), seed = K.half * 90, RUN = [-.95, -.5, -.05, .4, .8], rh = [0, 0, 0, 0, 0];
    const place = (n, y, p, r, up, z) => { n.quaternion.setFromEuler(e.set(p, 0, r)); n.position.set(0, up, 0).applyQuaternion(n.quaternion); n.position.y += y; n.position.z += z; };
    function step(dt, s) {
      dt = cl(dt, 1e-4, 1); const P = root.position, yaw = root.rotation.y, C = Math.cos(yaw), S = Math.sin(yaw), base = K.zF - K.zR, slope = Math.cos(x[1]), amt = Math.min(1, Math.abs(s.v));
      for (let i = 0; i < 2; i++) { const p = pull[i]; if (horse) { horse.pull[i ? 'R' : 'L'].getWorldPosition(a).sub(P); p.set(a.x * C - a.z * S, a.y, a.x * S + a.z * C); } else p.set(i ? -REST[0] : REST[0], REST[1], K.reach + REST[2]); }
      steer += (cl(Math.atan2(pull[0].x + pull[1].x, pull[0].z + pull[1].z - 2 * K.pin[1]), -.45, .45) - steer) * (fresh ? 1 : 1 - Math.exp(-14 * dt));
      let y, pitch, roll, yR, yF, rR, rF;
      if (sl) {
        y = pitch = roll = 0; for (const d of [1, -1]) {
          for (let i = 0; i < 5; i++) { const lx = d * K.half, lz = RUN[i] * slope; rh[i] = s.ground(P.x + lx * C + lz * S, P.z - lx * S + lz * C); }
          let top = rh[2], k = (rh[4] - rh[0]) / (RUN[4] - RUN[0]); for (let i = 0; i < 2; i++) for (let j = 3; j < 5; j++) { const g = (rh[j] - rh[i]) / (RUN[j] - RUN[i]), t = rh[i] + g * (RUN[2] - RUN[i]); if (t > top) { top = t; k = g; } }
          top -= k * RUN[2]; y += top / 2; pitch -= Math.atan(k) / 2; roll += d * top; } roll = Math.atan2(roll, 2 * K.half);
      } else {
        for (let i = 0; i < 4; i++) {
          const f = i > 1, t = f ? steer : 0, d = i & 1 ? -K.half : K.half, lx = d * Math.cos(t), lz = (f ? K.zF : K.zR) * slope - d * Math.sin(t), X = P.x + lx * C + lz * S, Z = P.z - lx * S + lz * C, g = s.ground(X, Z), m = (.9 * Math.abs(s.v) + .4) * dt;
          h[i] = fresh || Math.abs(g - h[i]) > 1 ? g : h[i] + cl(g - h[i], -m, m); if (!fresh) B[WHEEL + i].rotation.x += ((X - px[i]) * Math.sin(yaw + t) + (Z - pz[i]) * Math.cos(yaw + t)) / slope / (f ? K.rF : K.rR); px[i] = X; pz[i] = Z;
        }
        yR = (h[0] + h[1]) / 2; yF = (h[2] + h[3]) / 2; rR = Math.atan2(h[0] - h[1], 2 * K.half); rF = Math.atan2(h[2] - h[3], 2 * K.half); y = yR - (yF - yR) * K.zR / base; pitch = -Math.atan2(yF - yR, base); roll = (rR + rF) / 2;
      }
      way += s.v * dt; push += (cl((s.v - v0) / dt, -2, 2) - push) * (1 - Math.exp(-3 * dt)); v0 = s.v; if (fresh) push = 0;
      goal[0] = y + (sl ? .002 : .007) * amt * noise(way * 1.9, seed); goal[1] = pitch - push * (sl ? .006 : .016) + (sl ? .004 : .006) * amt * noise(way * 1.1, seed + 9); goal[2] = roll + (sl ? .008 : .009) * amt * noise(way * .8, seed + 5);
      const w = sl ? 22 : 12.5, D = 2 * w * (sl ? .9 : .28), n = Math.ceil(dt * 120), k = dt / n, jump = fresh || Math.abs(goal[0] - x[0]) > 1;
      for (let i = 0; i < 3; i++) { if (jump) { x[i] = goal[i]; xv[i] = 0; } else { const dg = (goal[i] - was[i]) / n; let t = was[i]; for (let j = 0; j < n; j++) { t += dg; xv[i] += (t - x[i]) * w * w * k - D * (xv[i] * k - dg); x[i] += xv[i] * k; } } was[i] = goal[i]; }
      place(body, x[0] - P.y, x[1], x[2], 0, 0);
      if (sl) { frame.position.copy(body.position); frame.quaternion.copy(body.quaternion); front.position.set(0, ...K.pin).applyQuaternion(body.quaternion).add(body.position); front.quaternion.copy(body.quaternion); }
      else { place(frame, yR - P.y, pitch, rR, K.rR, K.zR * Math.cos(pitch)); place(front, yF - P.y, pitch, rF, K.rF, K.zF * Math.cos(pitch)); }
      front.quaternion.multiply(q.setFromAxisAngle(UP, steer)); bolster.rotation.y = steer;
      a.subVectors(pull[0], pull[1]).normalize(); b.crossVectors(a, UP).normalize();
      for (let i = 0; i < 2; i++) {
        const sd = i ? -1 : 1; if (i) a.negate(); c.set(sd * K.hinge[0], K.hinge[1], K.hinge[2]).applyQuaternion(front.quaternion).add(front.position); shaft(c, pull[i].addScaledVector(a, HANG), a, b);
        for (let j = 0; j < 3; j++) { const o = B[SHAFT + i * 3 + j]; o.position.copy(along(KNOT[j])); _v.crossVectors(UP, tan).normalize(); _s.crossVectors(tan, _v); o.quaternion.setFromRotationMatrix(m4.makeBasis(_v, _s, tan)); }
      }
      fresh = false;
    }
    bolster.position.set(0, K.pin[0], K.pin[1]); [0, 1, 2, 3].forEach(i => B[WHEEL + i].position.x = i & 1 ? -K.half : K.half); step(0, { v: 0, ground: () => 0 }); fresh = true; root.updateMatrixWorld(true);
    const mesh = new THREE.SkinnedMesh(g, skin); mesh.bind(new THREE.Skeleton(B), new Matrix4()); mesh.castShadow = mesh.receiveShadow = true; mesh.boundingSphere = new THREE.Sphere(new Vector3(0, .8, 1), 3); root.add(mesh); return api;
  }
  return { sleigh: o => make('sleigh', o), carriage: o => make('carriage', o) };
})();
