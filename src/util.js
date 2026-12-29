'use strict';
const { Color, Vector2, Vector3, Vector4, Matrix4, Quaternion, Euler } = THREE;
const bend = (a, b, w = 0) => { const q = b - a, r = q - 2 * Math.PI * Math.round(q / (2 * Math.PI)); return Math.abs(r) > 2.7 && r * w < 0 && Math.abs(w) > .5 ? r + Math.sign(w) * 2 * Math.PI : r; };
const PACE = .7, STRIDE = 1.08, HEARTH = .8, LOG = 1.25, KNEEL = 1 - .78 / 4.9;
const TIERS = {
  low: { px: 1.2, taps: 28, shadow: 2048, ao: 0, rays: 0, grass: .55, people: 5, still: 30 },
  medium: { px: 1.9, taps: 40, shadow: 2048, ao: 0, rays: 0, grass: 1, people: 7, still: 30 },
  high: { px: 3.8, taps: 72, shadow: 4096, ao: 1, rays: 1, grass: 2, people: 12, still: 60 },
  ultra: { px: 3.8, taps: 72, shadow: 4096, ao: 1, rays: 1, grass: 3.2, people: 12, still: 60 },
}, FILM = {
  none: { ss: 1, vol: 0, mir: 0, gi: 0, pen: 0, pom: 0, pla: 0, rip: 0, blur: 0, lens: 0, fog: 0, emit: 0 },
  low: {},
  medium: { px: 2.3, taps: 56, shadow: 4096, ao: 1, rays: 1, vol: 14, mir: 26, pom: 12, rip: 1, blur: 8, lens: 1, fog: 1, emit: 1 },
  high: { px: 5, ss: 1.5, taps: 96, rays: 1, ao: 1, gi: 1, vol: 26, mir: 40, pen: 1, pom: 26, pla: 1, rip: 1, blur: 14, lens: 1, fog: 1, emit: 1 },
}, Q = { tier: 'medium', ...FILM.none, ...TIERS.medium };
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PERM = new Uint8Array(512); { const r = rng(5); for (let i = 0; i < 256; i++) PERM[i] = i; for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0;[PERM[i], PERM[j]] = [PERM[j], PERM[i]]; } PERM.copyWithin(256, 0, 256); }
const grad = (h, x, y) => { const a = (h & 7) * .7853981; return Math.cos(a) * x + Math.sin(a) * y; };
function noise(x, y) {
  const X = Math.floor(x), Y = Math.floor(y); x -= X; y -= Y; const a = X & 255, b = Y & 255;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), A = PERM[a] + b, B = PERM[a + 1] + b;
  return 1.45 * mix(mix(grad(PERM[A], x, y), grad(PERM[B], x - 1, y), u), mix(grad(PERM[A + 1], x, y - 1), grad(PERM[B + 1], x - 1, y - 1), u), v);
}
const fbm = (x, y) => noise(x, y) * .6 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 3) * .12;
const ridge = (x, y) => { let s = 0, a = .55, w = 1; for (let i = 0; i < 5; i++) { let n = 1 - Math.abs(noise(x, y)); n *= n * w; w = cl(n * 1.6); s += n * a; a *= .5; x = x * 2.03 + 11; y = y * 2.03 + 5; } return s; };

const _m = new Matrix4(), _q = new Quaternion(), _e = new Euler(), _v = new Vector3(), _s = new Vector3(), _c = new Color();
const mtx = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => _m.compose(_v.set(...p), _q.setFromEuler(_e.set(...r)), Array.isArray(s) ? _s.set(...s) : _s.setScalar(s));
function build(parts) {
  const P = [], N = [], C = [];
  for (const [g0, col, p, r, s] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(mtx(p, r, s));
    const a = g.attributes, n = a.position.count; if (col) _c.set(col);
    for (let i = 0; i < n; i++) { P.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); col ? C.push(_c.r, _c.g, _c.b) : C.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)); }
  }
  return geo(P, N, C);
}
function geo(P, N, C, idx) {
  const g = new THREE.BufferGeometry(), f = (k, a) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
  f('position', P); if (C) f('color', C); if (idx) g.setIndex(idx); N ? f('normal', N) : g.computeVertexNormals(); return g;
}
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), sph = (r, n = 14) => new THREE.SphereGeometry(r, n, Math.ceil(n * .7)), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 12), tor = (R, r) => new THREE.TorusGeometry(R, r, 8, 18);
function rbox(w, h, d, k = 5, n = 5) {
  const g = new THREE.BoxGeometry(2, 2, 2, n, n, n), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), l = Math.pow(Math.abs(x) ** k + Math.abs(y) ** k + Math.abs(z) ** k, 1 / k); a.setXYZ(i, x / l * w / 2, y / l * h / 2, z / l * d / 2); }
  const nn = g.attributes.normal; for (let i = 0; i < a.count; i++) { const x = a.getX(i) * 2 / w, y = a.getY(i) * 2 / h, z = a.getZ(i) * 2 / d, e = k - 1; _v.set(Math.sign(x) * Math.abs(x) ** e / w, Math.sign(y) * Math.abs(y) ** e / h, Math.sign(z) * Math.abs(z) ** e / d).normalize(); nn.setXYZ(i, _v.x, _v.y, _v.z); }
  return g;
}
const shade = (hex, k) => '#' + _c.set(hex).multiplyScalar(k).getHexString();
