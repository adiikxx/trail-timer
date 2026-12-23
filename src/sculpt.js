'use strict';
const Sculpt = (() => {
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  const cone = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - ra - (rb - ra) * t; };
  const ball = (x, y, z, c, r) => { const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2], k = Math.hypot(px, py, pz); return k < 1e-6 ? -Math.min(...r) : k * (k - 1) / Math.hypot(px / r[0], py / r[1], pz / r[2]); };
  function* carve(f, lo, hi, s, slack = 1.6) {
    const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / s) + 2), [nx, ny, nz] = n, B = 6, V = new Float32Array(nx * ny * nz), id = (i, j, k) => (i * ny + j) * nz + k, reach = B * s * .87 * slack + s;
    for (let i = 0; i < nx; i += B) for (let j = 0; j < ny; j += B, yield) for (let k = 0; k < nz; k += B) {
      const d = f(lo[0] + (i + B / 2) * s, lo[1] + (j + B / 2) * s, lo[2] + (k + B / 2) * s), full = Math.abs(d) < reach;
      for (let a = i; a < Math.min(nx, i + B); a++) for (let b = j; b < Math.min(ny, j + B); b++) for (let c = k; c < Math.min(nz, k + B); c++) V[id(a, b, c)] = full ? f(lo[0] + a * s, lo[1] + b * s, lo[2] + c * s) : d;
    }
    const at = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], v = new Float32Array(8);
    for (let i = 0; i < nx - 1; i++, yield) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) {
      let neg = 0; for (let q = 0; q < 8; q++) if ((v[q] = V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]) < 0) neg++; if (!neg || neg === 8) continue;
      let x = 0, y = 0, z = 0, m = 0; for (let q = 0; q < 8; q++) for (let e = 0; e < 3; e++) { const p = q | 1 << e; if (p === q || v[q] < 0 === v[p] < 0) continue; const t = v[q] / (v[q] - v[p]); x += (q & 1) + (e === 0 ? t : 0); y += (q >> 1 & 1) + (e === 1 ? t : 0); z += (q >> 2) + (e === 2 ? t : 0); m++; }
      at[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / m) * s, lo[1] + (j + y / m) * s, lo[2] + (k + z / m) * s);
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
    for (let i = 1; i < nx - 1; i++, yield) for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) {
      const a = V[id(i, j, k)] < 0;
      if (a !== V[id(i + 1, j, k)] < 0) quad(at[id(i, j - 1, k - 1)], at[id(i, j, k - 1)], at[id(i, j, k)], at[id(i, j - 1, k)], !a);
      if (a !== V[id(i, j + 1, k)] < 0) quad(at[id(i - 1, j, k - 1)], at[id(i - 1, j, k)], at[id(i, j, k)], at[id(i, j, k - 1)], !a);
      if (a !== V[id(i, j, k + 1)] < 0) quad(at[id(i - 1, j - 1, k)], at[id(i, j - 1, k)], at[id(i, j, k)], at[id(i - 1, j, k)], !a);
    }
    const N = new Float32Array(P.length), e = s * .5; for (let q = 0; q < P.length; q += 3) { if (q % 384 === 0) yield; const x = P[q], y = P[q + 1], z = P[q + 2], a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; N[q] = a / l; N[q + 1] = b / l; N[q + 2] = c / l; }
    return { P: new Float32Array(P), N, I };
  }
  const finish = g => { let q; do q = g.next(); while (!q.done); return q.value; }, mesh = (...a) => finish(carve(...a));
  return { smin, cone, ball, mesh, carve, finish };
})();
