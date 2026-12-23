'use strict';
const bent = (y, k) => k * Math.pow(Math.max(y, 0), 1.35) / .6;
function weld(g, wind) {
  const [P, N, C] = ['position', 'normal', 'color'].map(k => g.attributes[k].array), m = new Map(), I = [], O = [[], [], []], W = [];
  for (let i = 0; i < P.length; i += 3) {
    const k = P[i] + ',' + P[i + 1] + ',' + P[i + 2] + ',' + N[i] + ',' + N[i + 1] + ',' + C[i]; let v = m.get(k);
    if (v === undefined) { m.set(k, v = W.length / 4); [P, N, C].forEach((a, q) => O[q].push(a[i], a[i + 1], a[i + 2])); const w = wind(P[i], P[i + 1], P[i + 2]); W.push(w[0], w[1] / .12, P[i + 1] / 4, 0); } I.push(v);
  }
  const o = geo(...O, I); o.setAttribute('aW', new THREE.Float32BufferAttribute(W, 4)); return o;
}
function conifer(seed, L = 13, N = 11) {
  const r = rng(seed), P = [], Nn = [], C = [], H = 7.2, ab = new Vector3(), ac = new Vector3();
  const tri = (...v) => { ab.fromArray(v[1][0]).sub(_v.fromArray(v[0][0])); ac.fromArray(v[2][0]).sub(_v); if (ab.cross(ac).y < 0) v.reverse(); for (const [p, n, c] of v) { P.push(...p); _v.set(...n).normalize(); Nn.push(_v.x, _v.y, _v.z); C.push(c, c, c); } };
  for (let i = 0; i < L; i++) {
    const t = i / (L - 1), y = .7 + Math.pow(t, .94) * (H - 1.35), R = mix(2.05, .3, Math.pow(t, .82)), n = Math.max(5, Math.round(N * (1 - .42 * t))), a0 = r() * 6, k = .62 + .5 * t;
    for (let j = 0; j < 8; j++) { const a = j / 8 * 6.2832, b = (j + 1) / 8 * 6.2832, q = R * .5; tri([[0, y + 1.05, 0], [Math.cos(a), .5, Math.sin(a)], .34 * k], [[Math.cos(a) * q, y - .2, Math.sin(a) * q], [Math.cos(a), .15, Math.sin(a)], .26 * k], [[Math.cos(b) * q, y - .2, Math.sin(b) * q], [Math.cos(b), .15, Math.sin(b)], .26 * k]); }
    for (let j = 0; j < n; j++) {
      const a = a0 + (j + r() * .55) / n * 6.2832, c = Math.cos(a), s = Math.sin(a), l = R * (.8 + .38 * r()), dr = l * (.3 + .2 * r()), w = l * .25 + .06, y0 = y + .34 + r() * .16;
      const B = [[c * .1, y0 + .1, s * .1], [c * .3, .9, s * .3], .5 * k], M = [[c * l * .56, y0 - dr * .3 + .07, s * l * .56], [c * .3, 1, s * .3], 1 * k], T = [[c * l, y0 - dr, s * l], [c * .9, .42, s * .9], 1.35 * k];
      const S = [-1, 1].map(o => [[c * l * .5 - s * w * o, y0 - dr * .52 - .05, s * l * .5 + c * w * o], [c * .45 - s * .75 * o, .42, s * .45 + c * .75 * o], .86 * k]);
      for (const q of S) { tri(B, q, M); tri(q, T, M); }
    }
  }
  return weld(build([[geo(P, Nn, C), null], [cyl(.12, .22, 1.6, 7), '#6a4a38', [0, .6, 0]]]), (x, y, z) => [bent(y, .012), .012 * Math.hypot(x, z)]);
}
function leafTree(seed, o = {}) {
  const r = rng(seed), P = [], N = [], C = [], n = o.n || 680, sz = o.size || .31, up = new Vector3(), a = new Vector3(), b = new Vector3(), q = new Vector3(), hy = o.y ?? 4.2;
  const blobs = o.blobs || [[0, 4.9, 0, 1.55], [1.05, 4, .3, 1.2], [-1.0, 4.1, -.2, 1.25], [.2, 3.7, 1, 1.05], [-.2, 3.9, -1.05, 1.1], [.35, 5.9, -.1, 1.0]];
  for (let i = 0; i < n; i++) {
    const B = blobs[i % blobs.length]; up.set(r() - .5, r() - .42, r() - .5).normalize(); q.copy(up).multiplyScalar(B[3] * (.72 + .34 * r())); q.x += B[0]; q.y += B[1]; q.z += B[2];
    a.set(r() - .5, r() - .5, r() - .5).cross(up).normalize().multiplyScalar(sz * (.7 + r() * .6)); b.crossVectors(up, a).multiplyScalar(.75);
    const nn = _v.set(q.x, (q.y - hy) * 1.1 + .7, q.z).normalize().lerp(up, .18).normalize(), c = cl(.7 + (q.y - hy) * .17 + r() * .16, .35, 1.3);
    const v = [[q.x + a.x, q.y + a.y, q.z + a.z], [q.x + b.x, q.y + b.y, q.z + b.z], [q.x - a.x, q.y - a.y, q.z - a.z], [q.x - b.x, q.y - b.y, q.z - b.z]];
    for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...v[k]); N.push(nn.x, nn.y, nn.z); C.push(c, c, c); }
  }
  const parts = [[geo(P, N, C), null]], tc = o.bark || '#6b4b3c';
  if (!o.noTrunk) parts.push([cyl(.09, .2, 3.6, 8), tc, [0, 1.7, 0]], [cyl(.04, .09, 1.8, 6), tc, [.5, 3.3, .1], [0, 0, -.7]], [cyl(.04, .09, 1.7, 6), tc, [-.45, 3.4, 0], [.2, 0, .7]]);
  return weld(build(parts), (x, y, z) => y > 2.7 || o.noTrunk || Math.hypot(x, z) > .9 ? [bent(y, .03), .035] : [bent(y, .03) * sm(.4, 3.4, y), 0]);
}

function plant(seed, draw) {
  const r = rng(seed), P = [], N = [], C = [], W = [], T = [], I = [], o = { c: [1, 1, 1], t: 1, snow: 1, thin: .3, bend: .07, flut: 0 };
  const pen = q => { Object.assign(o, q); if (q.c) { o.c = _c.set(q.c).toArray(); if (q.t === undefined) o.t = 0; } else if (q.t) o.c = [1, 1, 1]; };
  const v = (x, y, z, nx, ny, nz, k = 1) => { const l = Math.hypot(nx, ny, nz) || 1; P.push(x, y, z); N.push(nx / l, ny / l, nz / l); C.push(o.c[0] * k, o.c[1] * k, o.c[2] * k, o.snow); W.push(bent(y, o.bend), o.flut / .12, y / 4, o.thin); T.push(o.t); return T.length - 1; };
  const leaf = (x, y, z, dx, dy, dz, l, w, nx, ny, nz, a = .8, b = 1.1) => {
    let d = Math.hypot(dx, dy, dz) || 1; dx *= l / d; dy *= l / d; dz *= l / d; let sx = dy * nz - dz * ny, sy = dz * nx - dx * nz, sz = dx * ny - dy * nx; d = w / (Math.hypot(sx, sy, sz) || 1); sx *= d; sy *= d; sz *= d;
    const i = v(x, y, z, nx, ny, nz, a); v(x + dx * .45 + sx, y + dy * .45 + sy, z + dz * .45 + sz, nx, ny, nz, (a + b) / 2); v(x + dx, y + dy, z + dz, nx, ny, nz, b); v(x + dx * .45 - sx, y + dy * .45 - sy, z + dz * .45 - sz, nx, ny, nz, (a + b) / 2); I.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  const blade = (x, y, z, h, lean, to, w, n, a = .5, b = 1.2, yaw = (r() - .5) * 2.4) => {
    const cx = Math.cos(yaw) * w, cz = Math.sin(yaw) * w, s = (r() < .5 ? -1 : 1) * .3, lx = Math.cos(to) * lean, lz = Math.sin(to) * lean, i0 = T.length;
    for (let i = 0; i <= n; i++) { const t = i / n, q = t * t, k = 1 - Math.pow(t, 1.8) * .75, X = x + lx * q, Y = y + h * (t - q * .22 * Math.min(1, lean / h)), Z = z + lz * q, c = mix(a, b, Math.pow(t, .8)); if (i < n) { v(X - cx * k, Y, Z - cz * k, -cz / w * s, 1, cx / w * s, c); v(X + cx * k, Y, Z + cz * k, -cz / w * s, 1, cx / w * s, c); if (i) I.push(i0 + i * 2 - 2, i0 + i * 2 - 1, i0 + i * 2 + 1, i0 + i * 2 - 2, i0 + i * 2 + 1, i0 + i * 2); } else v(X, Y, Z, -cz / w * s, 1, cx / w * s, c); }
    I.push(i0 + n * 2 - 2, i0 + n * 2 - 1, i0 + n * 2); return [x + lx, y + h * (1 - .22 * Math.min(1, lean / h)), z + lz];
  };
  const stem = (p, r0, r1, a = .8, b = 1.1, k = 3) => {
    const i0 = T.length, n = p.length - 1; for (let j = 0; j <= n; j++) { const q = p[Math.max(0, j - 1)], e = p[Math.min(n, j + 1)]; let dx = e[0] - q[0], dy = e[1] - q[1], dz = e[2] - q[2], d = Math.hypot(dx, dy, dz) || 1; dx /= d; dy /= d; dz /= d; let ux = dy, uy = -dx, uz = 0; d = Math.hypot(ux, uy); if (d < .1) { ux = 1; uy = 0; d = 1; } ux /= d; uy /= d; const wx = dy * uz - dz * uy, wy = dz * ux - dx * uz, wz = dx * uy - dy * ux, R = mix(r0, r1, j / n);
      for (let i = 0; i < k; i++) { const t = i / k * 6.2832, c = Math.cos(t), s = Math.sin(t), nx = ux * c + wx * s, ny = uy * c + wy * s, nz = uz * c + wz * s; v(p[j][0] + nx * R, p[j][1] + ny * R, p[j][2] + nz * R, nx, ny, nz, mix(a, b, j / n)); if (j) { const A = i0 + (j - 1) * k + i, B = i0 + (j - 1) * k + (i + 1) % k; I.push(A, B, B + k, A, B + k, A + k); } } }
  };
  const mound = (x, y, z, rx, ry, rz, a = .4, b = .8, n = 8, m = 4, open = .62, rough = .1, spots = 0) => {
    const i0 = T.length; for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const p = j / m * Math.PI * open, t = (i + (j % 2) * .5) / n * 6.2832, s = Math.sin(p), nx = Math.cos(t) * s, ny = Math.cos(p), nz = Math.sin(t) * s, q = j ? 1 + (r() - .5) * 2 * rough : 1; v(x + nx * rx * q, y + ny * ry * q, z + nz * rz * q, nx / rx + (r() - .5) * spots / rx * 3, ny / ry + .25 / ry, nz / rz + (r() - .5) * spots / rz * 3, mix(a, b, cl(ny * .5 + .5)) * (1 + (r() - .5) * 2 * spots)); if (j) { const A = i0 + (j - 1) * n + i, B = i0 + (j - 1) * n + (i + 1) % n; I.push(A, B, B + n, A, B + n, A + n); } }
  };
  const bloom = (x, y, z, nx, ny, nz, R, n = 5, eye = '#e8b83a', k = 1.15) => {
    let d = Math.hypot(nx, ny, nz); nx /= d; ny /= d; nz /= d; let ux = ny, uy = -nx; d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d; const wx = -nz * uy, wy = nz * ux, wz = nx * uy - ny * ux, a0 = r() * 6, c = v(x, y, z, nx, ny, nz, k * .75), at = (t, q, l) => [x + (ux * Math.cos(t) + wx * Math.sin(t)) * q + nx * l, y + (uy * Math.cos(t) + wy * Math.sin(t)) * q + ny * l, z + wz * Math.sin(t) * q + nz * l];
    for (let i = 0; i < n; i++) { const t = a0 + i / n * 6.2832, q = R * (.9 + .2 * r()), e = 2.5 / n, i0 = v(...at(t - e * .5, q * .62, R * .1), nx, ny, nz, k); v(...at(t, q, R * .16), nx, ny, nz, k * 1.1); v(...at(t + e * .5, q * .62, R * .1), nx, ny, nz, k); I.push(c, i0, i0 + 1, c, i0 + 1, i0 + 2); }
    if (eye) { const s = { ...o }; pen({ c: eye }); const e = R * .3, i0 = v(...at(0, e, R * .14), nx, ny, nz); v(...at(1.57, e, R * .14), nx, ny, nz); v(...at(3.14, e, R * .14), nx, ny, nz); v(...at(4.71, e, R * .14), nx, ny, nz); I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); Object.assign(o, s); }
  };
  const ball = (x, y, z, R, k = 1) => { const i = T.length; for (const [a, b, c] of [[0, 1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, -1, 0]]) v(x + a * R, y + b * R, z + c * R, a, b + .2, c, k * (1 + b * .3)); for (let q = 1; q < 5; q++) { const e = q % 4 + 1; I.push(i, i + q, i + e, i + 5, i + e, i + q); } };
  draw({ r, pen, v, I, leaf, blade, stem, mound, bloom, ball });
  let R = 0, H = 0; for (let i = 0; i < P.length; i += 3) { R = Math.max(R, Math.hypot(P[i], P[i + 2])); H = Math.max(H, P[i + 1]); }
  return { n: T.length, P: new Float32Array(P), N: new Float32Array(N), C: new Float32Array(C), W: new Float32Array(W), T: new Uint8Array(T), I: new Uint16Array(I), R, H };
}
const WHITE = new Color(1, 1, 1);
function merge(list) {
  let n = 0, m = 0, v = 0, j = 0; for (const q of list) { n += q[0].n; m += q[0].I.length; }
  const P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8ClampedArray(n * 4), W = new Uint8ClampedArray(n * 4), I = new Uint32Array(m);
  for (const [g, X, Y, Z, ry, s, sy, leaf, flower, gx, gz] of list) {
    const c = Math.cos(ry), d = Math.sin(ry), h = s * sy; for (let i = 0; i < g.I.length; i++) I[j++] = g.I[i] + v;
    for (let i = 0, a = 0, b = 0; i < g.n; i++, v++, a += 3, b += 4) {
      const x = (g.P[a] * c + g.P[a + 2] * d) * s, z = (g.P[a + 2] * c - g.P[a] * d) * s, q = g.T[i] === 1 ? leaf : g.T[i] === 2 ? flower : WHITE, e = v * 4;
      P[v * 3] = X + x; P[v * 3 + 1] = Y + g.P[a + 1] * h + x * gx + z * gz; P[v * 3 + 2] = Z + z;
      N[e] = (g.N[a] * c + g.N[a + 2] * d) * 127; N[e + 1] = g.N[a + 1] * 127; N[e + 2] = (g.N[a + 2] * c - g.N[a] * d) * 127;
      C[e] = Math.sqrt(g.C[b] * q.r * .5) * 255; C[e + 1] = Math.sqrt(g.C[b + 1] * q.g * .5) * 255; C[e + 2] = Math.sqrt(g.C[b + 2] * q.b * .5) * 255; C[e + 3] = g.C[b + 3] * 255;
      W[e] = g.W[b] * s * 255; W[e + 1] = g.W[b + 1] * s * 255; W[e + 2] = g.W[b + 2] * h * 255; W[e + 3] = g.W[b + 3] * 255;
    }
  }
  const o = new THREE.BufferGeometry(), at = (k, a, q, u) => o.setAttribute(k, new THREE.BufferAttribute(a, q, u)); at('position', P, 3); at('normal', N, 4, true); at('aC', C, 4, true); at('aW', W, 4, true); o.setIndex(new THREE.BufferAttribute(I, 1)); return o;
}
const turn = i => [Math.cos(i), Math.sin(i)];
const shrub = (seed, lo, blobs, n, len, o = {}) => plant(seed, ({ r, pen, leaf, mound, bloom }) => {
  const H = Math.max(...blobs.map(b => b[1] + b[3])), A = blobs.reduce((a, b) => a + b[3] * b[3], 0), w = o.w || .34; if (lo) { n *= .3; len *= 1.8; }
  const shell = (m, low, f) => { for (const b of blobs) for (let i = 0; i < m * b[3] * b[3] / A; i++) { const y = low + (1 - low) * r(), c = Math.sqrt(1 - y * y), [x, z] = turn(r() * 6.2832); f(b, x * c, y, z * c); } };
  pen({ t: 1, bend: .08, thin: .15 }); for (const [x, y, z, R] of blobs) mound(x, y, z, R * .76, R * .76, R * .76, .24, .5, lo ? 6 : 9, lo ? 3 : 5, .75, .2, .3);
  if (o.cap) { pen({ c: '#e6eff5', snow: 1, flut: 0, thin: .1 }); for (const [x, y, z, R] of blobs) mound(x, y + R * .5, z, R * .98, R * .5, R * .94, .9, 1, lo ? 7 : 12, lo ? 2 : 4, .5, .1); }
  pen({ t: 1, flut: .045, thin: .4 }); shell(n, -.4, ([X, Y, Z, R], x, y, z) => {
    const q = R * (.82 + .3 * r()), px = X + x * q, py = Math.max(.03, Y + y * q), pz = Z + z * q, k = .5 + .5 * py / H + (r() - .5) * .34 - (y < 0 ? .14 : 0);
    leaf(px, py, pz, x * .8 + (r() - .5) * 1.5, y * .5 + (r() - .45) * 1.1, z * .8 + (r() - .5) * 1.5, len * (.7 + .6 * r()), len * w, x * .7 + px * .4 + (r() - .5) * .4, y * .8 + .45, z * .7 + pz * .4 + (r() - .5) * .4, k * .78, k * 1.2);
  });
  if (o.flower) { pen({ t: 2, thin: .6 }); shell(o.flower * (lo ? .6 : 1), .05, ([X, Y, Z, R], x, y, z) => bloom(X + x * R * 1.12, Y + y * R * 1.12, Z + z * R * 1.12, x + (r() - .5) * .5, y + .5, z + .5, (o.size || .07) * (lo ? 1.5 : 1) * (.8 + .4 * r()), lo ? 4 : 5, lo ? 0 : o.eye)); }
});
const RECIPE = {
  bush: (s, lo) => shrub(s, lo, [[0, .52, 0, .5], [.44, .34, .14, .38], [-.42, .36, .08, .4], [.06, .32, -.42, .36], [-.12, .28, .42, .33]], 340, .2),
  tall: (s, lo) => shrub(s, lo, [[0, 1.35, 0, .42], [.24, .98, .1, .42], [-.26, 1.02, -.06, .4], [.02, .6, .22, .44], [-.1, .52, -.24, .42], [.3, .46, -.1, .34]], 380, .2, { w: .3 }),
  low: (s, lo) => shrub(s, lo, [[0, .24, 0, .34], [.42, .17, .1, .27], [-.4, .18, .06, .29], [.1, .15, .3, .25], [-.16, .16, -.3, .26]], 260, .13, { w: .38 }),
  bloom: (s, lo) => shrub(s, lo, [[0, .56, 0, .46], [.38, .4, .16, .38], [-.38, .42, .1, .38], [.04, .36, -.36, .34], [-.06, .3, .4, .32]], 300, .18, { flower: 64, size: .085 }),
  laden: (s, lo) => shrub(s, lo, [[0, .5, 0, .46], [.44, .3, .12, .36], [-.42, .33, .06, .38], [-.02, .26, .42, .3]], 300, .18, { cap: 1 }),
  fern: (s, lo) => plant(s, ({ r, pen, leaf }) => {
    pen({ bend: .15, flut: .03, thin: .6, snow: .8 }); const n = lo ? 7 : 11, m = lo ? 4 : 9;
    for (let i = 0; i < n; i++) {
      const [c, q] = turn((i + r() * .7) / n * 6.2832), L = .72 + r() * .34, d = L / m; let a = .12 + r() * .3, R = .02, y = .02;
      for (let j = 1; j <= m; j++) { const t = j / m; a += (.35 + 1.3 * t) * 1.45 / m; const S = Math.sin(a), C = Math.cos(a), w = L * .36 * Math.pow(Math.sin(Math.PI * (.14 + .84 * t)), .8) + .01; R += S * d; y = Math.max(.02, y + C * d); for (const e of [-1, 1]) leaf(c * R, y, q * R, -q * e + c * S * .5, C * .5 - .22, c * e + q * S * .5, w, d * .46, -c * C * .8, S + .35, -q * C * .8, .34 + .5 * t, .6 + .55 * t); }
    }
  }),
  juniper: (s, lo) => plant(s, ({ r, pen, leaf, mound }) => {
    pen({ bend: .05, flut: .015, thin: .12 }); mound(0, .06, 0, .46, .26, .4, .2, .4, 9, 3, .5, .25, .3);
    for (let i = 0; i < (lo ? 15 : 44); i++) {
      const [c, q] = turn(i * 2.4 + r()), e = .1 + r() * r() * 1.3, S = Math.sin(e), C = Math.cos(e), R = .16 + .3 * r() * C, L = (lo ? .5 : .34) + .3 * r(), y0 = .1 + .16 * S;
      for (let j = 0; j < (lo ? 2 : 3); j++) for (const k of [-1, 1]) { const t = j / 3; leaf(c * (R + C * L * t), y0 + S * L * t, q * (R + C * L * t), c * C - q * k * .5, S + .1, q * C + c * k * .5, L * (.62 - .3 * t), L * .1, c * .5 - q * k * .3, .9, q * .5 + c * k * .3, .46 + .3 * t, .8 + .35 * t); }
      leaf(c * (R + C * L * .55), y0 + S * L * .55, q * (R + C * L * .55), c * C, S + .12, q * C, L * .5, L * .085, c * .4, .9, q * .4, .7, 1.3);
    }
  }),
  berry: (s, lo, bare) => plant(s, ({ r, pen, leaf, stem, ball }) => {
    for (let i = 0; i < (lo ? 6 : 10); i++) {
      const [c, q] = turn((i + r() * .8) / (lo ? 6 : 10) * 6.2832), L = .45 + .35 * r(), H = .65 + .45 * r(), p = [0, .4, .75, 1].map(t => [c * (.05 + L * t * t), H * (1.35 * t - .42 * t * t * t), q * (.05 + L * t * t)]);
      pen({ c: '#5d3c2e', bend: .09, flut: 0, thin: 0, snow: .8 }); stem(p, .013, .005, .8, 1.2);
      const at = t => { const j = Math.min(2, t * 3 | 0), k = t * 3 - j; return p[j].map((a, e) => mix(a, p[j + 1][e], k)); };
      pen({ t: 1, flut: .05, thin: .5, snow: 1 }); for (let j = 0; !bare && j < (lo ? 5 : 15); j++) { const [x, y, z] = at(.2 + .8 * j / (lo ? 5 : 15)), k = j % 2 ? 1 : -1; leaf(x, y, z, -q * k + c * .5, .35 - r() * .5, c * k + q * .5, lo ? .24 : .15, lo ? .07 : .042, c * .3, 1, q * .3, .65 + .2 * r(), 1.05 + .2 * r()); }
      pen({ t: 2, flut: .01, thin: .15, snow: .9 }); for (let j = 0; j < (lo ? 2 : 6); j++) { const [x, y, z] = at(.55 + .45 * r()); ball(x + (r() - .5) * .1, y - .03 - r() * .03, z + (r() - .5) * .1, lo ? .038 : .02 + .008 * r()); }
    }
  }),
  rosehip: (s, lo) => RECIPE.berry(s, lo, 1),
  dogwood: (s, lo) => plant(s, ({ r, pen, stem, mound }) => {
    pen({ t: 2, bend: .12, thin: .1, snow: .25 });
    for (let i = 0; i < (lo ? 9 : 17); i++) {
      const [c, q] = turn(i * 2.4 + r()), L = .1 + .36 * r(), H = .8 + .55 * r(), R = .03 + .1 * r(), p = [0, .5, 1].map(t => [c * (R + L * t * (.5 + .5 * t)), H * t, q * (R + L * t * (.5 + .5 * t))]); stem(p, lo ? .02 : .013, lo ? .01 : .006, .6, 1.25);
      if (!lo) for (const t of [.55, .75]) { const [e, k] = turn(r() * 6.28), x = mix(p[1][0], p[2][0], t * 2 - 1), z = mix(p[1][2], p[2][2], t * 2 - 1); stem([[x, H * t, z], [x + e * .1, H * (t + .16), z + k * .1], [x + e * .13, H * (t + .32), z + k * .13]], .007, .004, .95, 1.35); }
    }
    pen({ c: '#dce8f0', snow: 1, thin: 0 }); mound(0, -.02, 0, .3, .13, .27, .9, 1, 9, 2, .5, .08);
  }),
  sapling: (s, lo) => plant(s, ({ r, pen, leaf, stem }) => {
    const H = 1.75 + .3 * r(), lx = (r() - .5) * .3, lz = (r() - .5) * .3, at = t => [lx * t * t, H * t, lz * t * t]; pen({ c: r() < .5 ? '#d8d0c2' : '#6b4b3c', bend: .035, thin: 0, snow: .6 }); stem([0, .35, .7, 1].map(at), .026, .006, .75, 1);
    for (let i = 0; i < (lo ? 8 : 15); i++) {
      const t = .26 + .74 * (i + r() * .5) / (lo ? 8 : 15), [c, q] = turn(i * 2.4 + r()), L = .14 + .5 * (1.05 - t), [x, y, z] = at(t), up = .5 + .4 * t; pen({ c: '#6b4b3c', bend: .035, flut: 0, thin: 0 }); if (!lo) stem([[x, y, z], [x + c * L, y + L * up, z + q * L]], .008, .003);
      pen({ t: 1, bend: .04, flut: .06, thin: .7, snow: 1 }); for (let j = 0; j < (lo ? 5 : 13); j++) { const e = .25 + .85 * r(), d = r() * 6.28; leaf(x + c * L * e + (r() - .5) * .16, y + L * up * e + (r() - .5) * .14, z + q * L * e + (r() - .5) * .16, Math.cos(d), -.35 + .5 * r(), Math.sin(d), lo ? .22 : .125, lo ? .07 : .042, c * .5, .8, q * .5, .6 + .35 * t + .2 * r(), .85 + .35 * t + .2 * r()); }
    }
  }),
  heath: (s, lo) => plant(s, ({ r, pen, v, I, mound }) => {
    pen({ bend: .1, thin: .15 }); mound(0, -.02, 0, .42, .18, .36, .3, .46, 9, 3, .5, .15, .2);
    for (let i = 0; i < (lo ? 34 : 130); i++) { const [c, q] = turn(r() * 6.2832), a = Math.sqrt(r()), y = .2 * Math.sqrt(1 - a * a * .96), l = (lo ? .16 : .1) + .06 * r(), w = lo ? .03 : .014, [e, k] = turn(r() * 6.28), x = c * a * .48, z = q * a * .42; pen({ t: 1, flut: .01 }); const j = v(x - e * w, y - .02, z - k * w, c * a, 1, q * a, .6); v(x + e * w, y - .02, z + k * w, c * a, 1, q * a, .6); pen({ t: 2, flut: .02, thin: .4 }); v(x + c * a * l * .7, y + l, z + q * a * l * .7, c * a, 1, q * a, .8 + .45 * r()); I.push(j, j + 1, j + 2); }
  }),
  cushion: (s, lo) => plant(s, ({ r, pen, mound, bloom }) => {
    const B = [[0, 0, .26, .13], [.27, .1, .18, .09], [-.2, .17, .2, .1], [.05, -.24, .17, .08]]; pen({ bend: 0, thin: .05 }); for (const [x, z, R, H] of B) mound(x, 0, z, R, H, R * .9, .5, .95, lo ? 6 : 9, 3, .5, .08);
    pen({ t: 2, thin: .4 }); for (let i = 0; i < (lo ? 9 : 26); i++) { const [x, z, R, H] = B[i % 4], [c, q] = turn(r() * 6.28), a = Math.sqrt(r()) * .85; bloom(x + c * a * R, H * Math.sqrt(1 - a * a) + .012, z + q * a * R * .9, c * a * .5, 1, q * a * .5 + .25, lo ? .04 : .022 + .012 * r(), 4, 0); }
  }),
  fir: (s, lo) => { const g = conifer(s, lo ? 5 : 7, lo ? 6 : 8), P = g.attributes.position.array, k = .26; return plant(s, ({ pen, v, I }) => { pen({ thin: .05 }); const C = g.attributes.color.array, N = g.attributes.normal.array; for (let i = 0; i < P.length; i += 3) { pen({ bend: .02 + .02 * Math.hypot(P[i], P[i + 2]) }); v(P[i] * k, P[i + 1] * k - .06, P[i + 2] * k, N[i], N[i + 1], N[i + 2], C[i]); } I.push(...g.index.array); }); },
  reed: (s, lo) => plant(s, ({ r, pen, blade, stem, leaf }) => {
    pen({ bend: .13, thin: .5, snow: .2 }); for (let i = 0; i < (lo ? 9 : 19); i++) { const [c, q] = turn(r() * 6.28), a = .3 * r(); blade(c * a, 0, q * a, .85 + .75 * r(), .1 + .4 * r(), r() * 6.28, lo ? .03 : .018, 3, .5, 1.15); }
    for (let i = 0; i < (lo ? 2 : 5); i++) { const [c, q] = turn(r() * 6.28), a = .24 * r(), h = 1.15 + .5 * r(), x = c * a, z = q * a, e = c * .12, k = q * .12; pen({ t: 1, thin: .2 }); stem([[x, 0, z], [x + e * .5, h * .6, z + k * .5], [x + e, h, z + k]], .008, .005, .6, .9); pen({ c: '#5a3420', thin: 0, snow: .8 }); stem([[x + e, h - .02, z + k], [x + e, h, z + k], [x + e, h + .17, z + k], [x + e, h + .19, z + k]], .021, .02, .9, 1.25, 5); pen({ c: '#c9ad74' }); stem([[x + e, h + .19, z + k], [x + e, h + .32, z + k]], .005, .002); }
  }),
  spire: (s, lo) => plant(s, ({ r, pen, leaf, stem }) => {
    pen({ bend: .16, thin: .5, flut: .02, snow: .7 }); for (let i = 0; i < (lo ? 5 : 11); i++) { const [c, q] = turn(i * 2.4 + r()); leaf(c * .03, .03, q * .03, c, .5 + .6 * r(), q, .24 + .16 * r(), .035, -c * .3, 1, -q * .3, .5, 1); }
    for (let i = 0; i < (lo ? 3 : 6); i++) {
      const [c, q] = turn(i * 2.4 + r()), a = .05 + .16 * r(), H = .6 + .42 * r(), x = c * a, z = q * a, lean = .1 * r(), n = lo ? 5 : 12; pen({ t: 1, flut: 0 }); stem([[x, 0, z], [x + c * lean, H, z + q * lean]], .009, .004, .55, .9);
      if (!lo) for (let j = 0; j < 4; j++) { const [e, k] = turn(j * 2.1 + r()), t = .12 + .08 * j; leaf(x + c * lean * t, H * t, z + q * lean * t, e, .5, k, .15, .022, -e * .3, 1, -k * .3, .6, 1.05); }
      pen({ t: 2, flut: .015, thin: .7 }); for (let j = 0; j < n; j++) { const t = .46 + .54 * j / n, R = .012 + .055 * (1.12 - (t - .46) * 1.8); for (let k = 0; k < (lo ? 2 : 3); k++) { const [e, f] = turn(j * 1.1 + k * 2.09 + r() * .4); leaf(x + c * lean * t + e * R * .2, H * t, z + q * lean * t + f * R * .2, e, .12, f, R * 1.5, R * .62, e * .5, .75, f * .5 + .3, .82, .95 + .3 * r()); } }
    }
  }),
  umbel: (s, lo, dry) => plant(s, ({ r, pen, v, I, leaf, stem }) => {
    const green = dry ? { c: '#8a6a40' } : { t: 1 }; pen({ ...green, bend: .17, thin: .4, flut: .03, snow: .5 }); if (!dry) for (let i = 0; i < (lo ? 5 : 12); i++) { const [c, q] = turn(i * 2.4), y = .05 + .3 * r(); leaf(c * .05, y, q * .05, c, .3 + .4 * r(), q, .2 + .12 * r(), .045, 0, 1, 0, .55, 1); }
    for (let i = 0; i < (lo ? 3 : 5); i++) {
      const [c, q] = turn(i * 2.4 + r()), L = .06 + .24 * r(), H = .55 + .5 * r(), n = lo ? 5 : 8, x = c * L, z = q * L; pen({ ...green, flut: 0 }); stem([[c * .02, 0, q * .02], [x * .5, H * .6, z * .5], [x, H, z]], .009, .005, .6, 1);
      for (let j = 0; j < n; j++) { const [e, k] = turn(j / (n - 1) * 6.2832), R = j ? .09 + .03 * r() : 0, X = x + e * R, Y = H + .07 - R * .25, Z = z + k * R; pen({ ...green, flut: 0, snow: 0 }); leaf(x, H, z, X - x, Y - H, Z - z, Math.hypot(X - x, Y - H, Z - z), .004, 0, 0, 1, .9, 1.1); pen(dry ? { c: '#a8844f', snow: 1 } : { t: 2, snow: 1, flut: .01, thin: .5 }); const w = (lo ? .06 : .036) * (.85 + .3 * r()), i0 = v(X, Y + .012, Z, e * .2, 1, k * .2, dry ? .9 : 1.1); for (let u = 0; u < 5; u++) { const [f, g] = turn(u * 1.2566 + j); v(X + f * w, Y, Z + g * w, f * .3, 1, g * .3, dry ? .8 : .92 + .2 * r()); I.push(i0, i0 + 1 + u, i0 + 1 + (u + 1) % 5); } }
    }
  }),
  husk: (s, lo) => RECIPE.umbel(s, lo, 1),
  sedge: (s, lo) => plant(s, ({ r, pen, blade }) => { pen({ bend: .3, thin: .5, snow: .25 }); for (let i = 0; i < (lo ? 10 : 26); i++) { const [c, q] = turn(r() * 6.28), a = .1 * r(); blade(c * a, 0, q * a, .3 + .32 * r(), .12 + .3 * r(), Math.atan2(q, c) + r() - .5, lo ? .022 : .013, 3, .42, 1.2); } }),
  dry: (s, lo) => plant(s, ({ r, pen, blade, leaf }) => {
    pen({ c: '#c39a58', bend: .34, thin: .5, snow: .12 }); for (let i = 0; i < (lo ? 7 : 15); i++) { const [c, q] = turn(r() * 6.28), a = .13 * r(); blade(c * a, 0, q * a, .22 + .3 * r(), .08 + .24 * r(), Math.atan2(q, c) + r() - .5, lo ? .02 : .012, 2, .75, 1.2); }
    for (let i = 0; i < (lo ? 3 : 7); i++) { const [c, q] = turn(r() * 6.28), a = .1 * r(), to = r() * 6.28, h = .45 + .3 * r(), [x, y, z] = blade(c * a, 0, q * a, h, .1 + .16 * r(), to, .007, 3, .8, 1.05); pen({ c: '#dcb777', flut: .02 }); for (const e of [0, 1.57]) leaf(x, y - .05, z, Math.cos(to) * .6, .8, Math.sin(to) * .6, .15 + .05 * r(), .017, Math.cos(e), .6, Math.sin(e), .85, 1.25); pen({ c: '#c39a58', flut: 0 }); }
  }),
  daisy: s => plant(s, ({ r, pen, stem, leaf, bloom }) => { pen({ bend: .36, thin: .5, snow: .5 }); for (let i = 0; i < 7; i++) { const [c, q] = turn(i * 2.4 + r()), a = .05 + .2 * r(), h = .2 + .2 * r(), x = c * a, z = q * a, e = c * .05, k = q * .05; pen({ t: 1 }); stem([[x, 0, z], [x + e, h, z + k]], .006, .004, .6, 1); leaf(x, .02, z, c, .5, q, .12, .018, 0, 1, 0, .6, 1); pen({ t: 2 }); bloom(x + e, h, z + k, e + .1 * (r() - .5), .75, .55, .042 + .016 * r(), 7); } }),
  cup: s => plant(s, ({ r, pen, stem, leaf, bloom }) => { pen({ bend: .36, thin: .8, snow: .5 }); for (let i = 0; i < 6; i++) { const [c, q] = turn(i * 2.4 + r()), a = .05 + .2 * r(), h = .24 + .26 * r(), x = c * a, z = q * a, e = c * .06, k = q * .06; pen({ t: 1 }); stem([[x, 0, z], [x + e * .4, h * .6, z + k * .4], [x + e, h, z + k]], .006, .004, .6, 1); leaf(x, .02, z, c, .8, q, .16, .016, 0, 1, 0, .6, 1); pen({ t: 2 }); bloom(x + e, h, z + k, (r() - .5) * .8, 1, .7, .05 + .018 * r(), 4, '#4a3020'); } }),
  bell: s => plant(s, ({ r, pen, stem, leaf }) => { pen({ bend: .3, thin: .7, snow: .5 }); for (let i = 0; i < 6; i++) { const [c, q] = turn(i * 2.4 + r()), a = .04 + .16 * r(), h = .24 + .24 * r(), x = c * a, z = q * a, e = c * .07, k = q * .07; pen({ t: 1 }); stem([[x, 0, z], [x + e * .3, h * .6, z + k * .3], [x + e, h, z + k]], .006, .004, .6, 1); leaf(x, .02, z, c, .7, q, .15, .014, 0, 1, 0, .6, 1); pen({ t: 2 }); for (let j = 0; j < 7; j++) { const t = .5 + .5 * j / 6, [f, g] = turn(j * 2.4 + r()); leaf(x + e * t, h * t, z + k * t, f, -.35 + t * .5, g, .06 * (1.35 - t * .5), .022, f * .4, .8, g * .4 + .3, .85, 1.2); } } }),
  litter: s => plant(s, ({ r, pen, leaf }) => { for (let i = 0; i < 15; i++) { const [c, q] = turn(r() * 6.28), a = Math.sqrt(r()) * .7, [e, k] = turn(r() * 6.28); pen({ c: ['#c2491d', '#e09a2e', '#9c3518', '#d9702a', '#8a5a2c', '#b8321e'][r() * 6 | 0], bend: 0, thin: .1, snow: .5 }); leaf(c * a, .015 + .02 * r(), q * a, e, .25 * (r() - .5), k, .1 + .05 * r(), .034 + .014 * r(), .3 * (r() - .5), 1, .3 * (r() - .5), .8 + .3 * r(), .9 + .3 * r()); } }),
};
const PATCH = {
  lawn: ({ r, pen, blade }) => { pen({ bend: .42, thin: .35, snow: .3 }); for (let i = 0; i < 44; i++) { const [c, q] = turn(r() * 6.28), a = Math.sqrt(r()) * .55; blade(c * a, 0, q * a, .06 + .09 * r(), .02 + .06 * r(), r() * 6.28, .012 + .008 * r(), 1, .62, 1.05 + .15 * r()); } },
  meadow: ({ r, pen, blade }) => { for (let i = 0; i < 30; i++) { const [c, q] = turn(r() * 6.28), a = Math.sqrt(r()) * .58, k = r(); pen({ t: 1, bend: .42, thin: .5, snow: .25 }); if (k < .16) pen({ c: '#ffe2b0' }); else if (k > .84) pen({ c: '#dff5d2' }); blade(c * a, 0, q * a, .18 + .24 * r(), .05 + .17 * r(), r() * 6.28, .015 + .011 * r(), 2, .5, 1.08 + .25 * r()); } },
  tall: ({ r, pen, blade, leaf }) => {
    for (let i = 0; i < 17; i++) { const [c, q] = turn(r() * 6.28), a = Math.sqrt(r()) * .5; pen({ t: 1, bend: .42, thin: .55, snow: .2 }); if (r() < .3) pen({ c: '#ffdba0' }); blade(c * a, 0, q * a, .34 + .3 * r(), .12 + .24 * r(), r() * 6.28, .013 + .008 * r(), 3, .45, 1.2); }
    for (let i = 0; i < 6; i++) { const [c, q] = turn(r() * 6.28), a = Math.sqrt(r()) * .45, to = r() * 6.28; pen({ t: 1, bend: .42, thin: .6 }); const [x, y, z] = blade(c * a, 0, q * a, .52 + .3 * r(), .1 + .18 * r(), to, .006, 2, .6, 1.25); pen({ c: '#fff0c4', thin: .8 }); for (const e of [0, 1.57]) leaf(x, y - .04, z, Math.cos(to) * .5, .9, Math.sin(to) * .5, .13 + .05 * r(), .016, Math.cos(e) * .4, 1, Math.sin(e) * .4, 1.2, 1.7); }
  },
  wheat: ({ r, pen, blade, leaf, stem }) => {
    for (let i = 0; i < 15; i++) {
      const [c, q] = turn(r() * 6.28), a = Math.sqrt(r()) * .46, to = (r() - .5) * 2.2, x0 = c * a, z0 = q * a, h = .7 + .16 * r(), k = .86 + .3 * r(); pen({ c: '#cfd29a', bend: .5, thin: .5, snow: .2 }); const [x, y, z] = blade(x0, 0, z0, h, .05 + .1 * r(), to, .0052, 2, .34, 1.1 * k, r() * 3);
      if (i % 2) { const t = r() * 6.28; leaf(x0, h * (.35 + .3 * r()), z0, Math.cos(t), .5, Math.sin(t), .2 + .1 * r(), .009, 0, 1, 0, .55, 1.05); }
      pen({ c: '#ffe9b4', thin: .85 }); const u = .3 + .6 * r(), dx = Math.cos(to) * u, dz = Math.sin(to) * u, L = .085 + .035 * r(), p = t => [x + dx * L * t, y + L * t * (1 - .35 * u * t), z + dz * L * t]; stem([p(-.08), p(.35), p(.75), p(1.05)], .0085, .0085, .82 * k, 1.2 * k, 3); leaf(...p(0), dx, 1, dz, L * 1.25, .013, Math.cos(to + 1.5), .4, Math.sin(to + 1.5), .95 * k, 1.35 * k);
      for (let j = 0; j < 3; j++) { const e = (r() - .5) * .6, g = (r() - .5) * .6; leaf(...p(.55 + .25 * j), dx + e, 1.1, dz + g, .085, .0021, 0, 1, .3, 1.1, 1.5); }
    }
  },
  wheatLo: ({ r, pen, blade, leaf }) => {
    for (let i = 0; i < 15; i++) { const [c, q] = turn(r() * 6.28), a = Math.sqrt(r()) * .62, to = (r() - .5) * 2.2, k = .86 + .3 * r(); pen({ c: '#cfd29a', bend: .5, thin: .5, snow: .2 }); const [x, y, z] = blade(c * a, 0, q * a, .7 + .16 * r(), .05 + .1 * r(), to, .012, 1, .36, 1.05 * k, r() * 3); pen({ c: '#ffe9b4', thin: .85 }); const u = .3 + .5 * r(); for (const e of [0, 1.57]) leaf(x, y - .02, z, Math.cos(to) * u, 1, Math.sin(to) * u, .15, .02, Math.cos(e) * .5, .7, Math.sin(e) * .5, .85 * k, 1.35 * k); }
  },
  stubble: ({ r, pen, blade }) => { for (let i = 0; i < 26; i++) { const [c, q] = turn(r() * 6.28), a = Math.sqrt(r()) * .55; pen({ c: '#f3e2ae', bend: .1, thin: .3, snow: .3 }); blade(c * a, 0, q * a, .08 + .07 * r(), .01 + .03 * r(), r() * 6.28, .007, 1, .5, 1.15, r() * 3); } },
  far: ({ r, pen, blade }) => { for (let i = 0; i < 24; i++) { const [c, q] = turn(r() * 6.28), a = Math.sqrt(r()) * 1.15; pen({ t: 1, bend: .42, thin: .5, snow: .25 }); blade(c * a, 0, q * a, .22 + .26 * r(), .04 + .16 * r(), r() * 6.28, .034 + .022 * r(), 1, .55, 1.1 + .2 * r()); } },
};
