'use strict';
const Dog = (() => {
  const { smin, cone, ball } = Sculpt;
  const J = { body: [null, 0, .45, -.22], chest: ['body', 0, .47, .02], neck: ['chest', 0, .55, .26], head: ['neck', 0, .755, .42], t1: ['body', 0, .53, -.36], t2: ['t1', 0, .49, -.47], t3: ['t2', 0, .4, -.57] };
  for (const [s, k] of [['L', 1], ['R', -1]]) Object.assign(J, { ['ear' + s]: ['head', k * .066, .825, .42], ['fs' + s]: ['chest', k * .085, .42, .205], ['fe' + s]: ['fs' + s, k * .088, .245, .18], ['fp' + s]: ['fe' + s, k * .088, .06, .205], ['hs' + s]: ['body', k * .08, .42, -.25], ['hk' + s]: ['hs' + s, k * .095, .285, -.2], ['hh' + s]: ['hk' + s, k * .092, .17, -.355], ['hp' + s]: ['hh' + s, k * .092, .045, -.315] });
  const names = Object.keys(J), ID = Object.fromEntries(names.map((n, i) => [n, i])), at = n => J[n].slice(1), span = (a, b, lo, hi) => (w, W, x, y, z) => { const k = sm(lo, hi, z); W[ID[a]] += w * (1 - k); W[ID[b]] += w * k; };
  function lay(q) {
    const PARTS = [], C = (a, b, ra, rb, k, bone) => PARTS.push({ d: (x, y, z) => cone(x, y, z, a, b, ra, rb), k, bone }), B = (c, r, k, bone) => PARTS.push({ d: (x, y, z) => ball(x, y, z, c, r), k, bone }), TORSO = span('body', 'chest', -.14, .16), { muzzle: M, fore: A, hind: H, tail: T, paw: w } = q;
    C([0, .475, .16], [0, .47, -.22], ...q.torso, .05, TORSO); B([0, .45, .2], q.chest, .06, 'chest'); B([0, .475, -.27], q.hip, .07, 'body'); B([0, .51, .315], q.breast, .07, 'chest');
    C([0, .53, .24], [0, .72, .385], ...q.neck, .09, (w, W, x, y, z) => { const k = sm(.5, .72, y + (z - .3) * .6); W[ID.chest] += w * (1 - k); W[ID.neck] += w * k; });
    B([0, .795, .43], q.skull, .05, 'head'); C([0, .768, .5], [0, .752, M[2]], M[0], M[1], .035, 'head'); B([0, .728, .56], q.chin, .02, 'head'); for (const k of [1, -1]) { B([k * .04, .757, .49], q.cheek, .03, 'head'); B([k * (q.eye[0] - .006), q.eye[1], q.eye[2] - .016], [.024, .018, .02], .02, 'head'); }
    for (const [s, k] of [['L', 1], ['R', -1]]) {
      if (!q.ear) B([k * .092, .782, .408], [.02, .066, .044], .016, 'ear' + s); B([k * .08, .44, .2], q.shoulder, .06, 'fs' + s); C(at('fs' + s), at('fe' + s), A[0], A[1], .03, 'fs' + s); C(at('fe' + s), [k * .088, .07, .205], A[1], A[2], .02, 'fe' + s); B([k * .089, .034, .232], [.043 * w, .034, .058 * w], .025, 'fp' + s);
      B([k * .085, .385, -.265], q.thigh, .06, 'hs' + s); C(at('hs' + s), at('hk' + s), H[0], H[1], .03, 'hs' + s); C(at('hk' + s), at('hh' + s), H[1], H[2], .03, 'hk' + s); C(at('hh' + s), [k * .092, .06, -.32], H[2], H[3], .018, 'hh' + s); B([k * .093, .032, -.294], [.041 * w, .032, .056 * w], .025, 'hp' + s);
    }
    C(at('t1'), at('t2'), T[0], T[1], .05, 't1'); C(at('t2'), at('t3'), T[2], T[3], .04, 't2'); C(at('t3'), [0, ...q.end], T[4], T[5], .04, 't3'); return PARTS;
  }
  const field = PARTS => (x, y, z) => { let d = 9; for (const p of PARTS) { const e = p.d(x, y, z); if (e < d + .1) d = smin(d, e, p.k); } return d; };

  const LAYERS = 12, scratch = new Float32Array(names.length), kept = new Map();
  function weigh(PARTS, x, y, z, i, SI, SW) {
    const W = scratch.fill(0); let s = 0; for (const p of PARTS) { const w = Math.exp(-Math.max(-.01, p.d(x, y, z)) / .014); typeof p.bone === 'string' ? W[ID[p.bone]] += w : p.bone(w, W, x, y, z); }
    for (let j = 0; j < 4; j++) { let q = 0; for (let k = 1; k < W.length; k++) if (W[k] > W[q]) q = k; SI[i * 4 + j] = q; SW[i * 4 + j] = W[q]; s += W[q]; W[q] = 0; } for (let j = 0; j < 4; j++) SW[i * 4 + j] /= s;
  }
  function* shape(b, PARTS, F) {
    const m = yield* Sculpt.carve(F, [-.2, -.02, -.72], [.2, .92, .68], .0155), all = [m]; if (b.ear) { const E = Breeds.EARS[b.ear](Sculpt), e = yield* Sculpt.carve(E.f, E.lo, E.hi, .0066); all.push(e, { P: e.P.map((v, i) => i % 3 ? v : -v), N: e.N.map((v, i) => i % 3 ? v : -v), I: e.I.map((v, i) => e.I[i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i]) }); }
    const n = all.reduce((s, q) => s + q.P.length / 3, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = [], SI = new Uint8Array(n * 4), SW = new Float32Array(n * 4); let o = 0;
    for (let q = 0; q < all.length; q++) { const e = all[q]; P.set(e.P, o * 3); N.set(e.N, o * 3); for (const i of e.I) I.push(i + o); for (let i = 0; i < e.P.length / 3; i++) { if (i % 160 === 0) yield; const x = e.P[i * 3], y = e.P[i * 3 + 1], z = e.P[i * 3 + 2], j = o + i; if (!q) weigh(PARTS, x, y, z, j, SI, SW); else { const k = sm(.005, .045, Math.hypot(Math.abs(x) - .06, y - .838, z - .408)); SI[j * 4] = ID.head; SW[j * 4] = 1 - k; SI[j * 4 + 1] = ID[q === 1 ? 'earL' : 'earR']; SW[j * 4 + 1] = k; } } o += e.P.length / 3; }
    return { P, N, I, SI, SW, n };
  }
  const covered = (x, y, z) => { if (z < .1 || y < .38 || y > .74) return 0; const k = ((y - .565) * .874 + (z - .285) * .486) / .103, band = sm(-.04, .2, k) * sm(1.02, .78, k), bib = z > .3 ? sm(.012, -.012, Math.abs(x) - (y - .395) * .82) * sm(.7, .6, y) : 0; return Math.max(band, bib); };
  let made = false, job = null, want = null, asked = '', now = null;
  function* sculpt(w) {
    const b = Breeds.byId[w.breed], PARTS = lay(b), F = field(PARTS), m = kept.get(b.id) || (yield* shape(b, PARTS, F)), n = m.n, hue = b.paint(b.coats[w.coat][2]), col = new Float32Array(n * 3), len = new Float32Array(n), wear = w.gold ? 'scarf' : w.wear, eye = b.ear ? seat(F, b.eye, -.0045) : b.eye, cloth = wear === 'none' ? null : yield* (wear === 'scarf' ? scarf : wear === 'collar' ? collar : harness)(F, PARTS, w.gold ? '#f0b02c' : Breeds.DYES[w.dye][1], w.gold ? '#f4eee0' : w.dye === 5 ? '#a9835a' : '#e9c9a4'); kept.set(b.id, m); yield;
    const near = cloth && cloth.pts; for (let i = 0; i < n; i++) {
      if (i % 160 === 0) yield; const x = m.P[i * 3], y = m.P[i * 3 + 1], z = m.P[i * 3 + 2], c = hue(x, y, z); let q = 0; if (near) { let d = 1; for (let j = 0; j < near.length; j += 3) { const a = near[j] - x, e = near[j + 1] - y, f = near[j + 2] - z, g = a * a + e * e + f * f; if (g < d) d = g; } q = sm(.036, .017, Math.sqrt(d)); } else if (cloth) q = covered(x, y, z);
      col.set(c.slice(0, 3), i * 3); len[i] = c[3] * (1 - .84 * q) * (b.ear ? sm(.011, .036, Math.hypot(Math.abs(x) - eye[0], y - eye[1], z - eye[2])) : 1);
    }
    const pack = (a, b) => { const k = b - a, g = new THREE.BufferGeometry(), rep = (src, T) => { const o = new T(src.length * k); for (let i = 0; i < k; i++) o.set(src, i * src.length); return o; }, S = new Float32Array(n * k * 2), I = new Uint32Array(m.I.length * k); for (let q = 0; q < k; q++) { for (let i = 0; i < n; i++) { S[(q * n + i) * 2] = (a + q) / LAYERS; S[(q * n + i) * 2 + 1] = len[i]; } for (let i = 0; i < m.I.length; i++) I[q * m.I.length + i] = m.I[i] + q * n; } g.setAttribute('position', new THREE.BufferAttribute(rep(m.P, Float32Array), 3)); g.setAttribute('normal', new THREE.BufferAttribute(rep(m.N, Float32Array), 3)); g.setAttribute('color', new THREE.BufferAttribute(rep(col, Float32Array), 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(rep(m.SI, Uint8Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(rep(m.SW, Float32Array), 4)); g.setAttribute('aS', new THREE.BufferAttribute(S, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; };
    const skin = pack(0, 1); yield; const fur = pack(1, LAYERS + 1); yield; return { b, skin, fur, per: m.I.length, face: visage(b, F, eye), cloth };
  }
  const FUR = { key: 'fur', vd: 'attribute vec2 aS;varying vec3 vP;varying float vS;uniform float uFur;', vm: 'vP=position;vS=aS.x;{vec3 c=vec3(.0,-.55,-.0)*aS.x+vec3(sin(uT*1.6+position.z*9.)*.10*uWind,0.,0.)*aS.x;transformed+=(objectNormal+c)*aS.x*aS.y*.036*uFur;}', fd: 'varying vec3 vP;varying float vS;',
    fc: 'vec3 fp=vP+vec3(0.,.02,.012)*vS;float fa=vn(fp*vec3(210.,150.,120.)),fb=vn(fp*vec3(72.,44.,36.)),ff=fa*.62+fb*.38;if(vS>.01&&ff<.24+.46*vS)discard;diffuseColor.rgb*=(.42+.62*vS)*(.74+.5*fb);', fe: '{vec3 v=normalize(cameraPosition-vW);float r=1.-clamp(dot(gN,v),0.,1.);gl_FragColor.rgb+=(diffuseColor.rgb+.018)*glow(vW,gN*.6-v*.35)*r*r*.9*vS;}', u: { uFur: uni(1) } };

  const seat = (F, [x, y, z], at, d = .004) => { const p = [x, y, z]; for (let i = 0; i < 8; i++) { const f = F(...p) - at, a = F(p[0] + d, p[1], p[2]) - F(p[0] - d, p[1], p[2]), b = F(p[0], p[1] + d, p[2]) - F(p[0], p[1] - d, p[2]), c = F(p[0], p[1], p[2] + d) - F(p[0], p[1], p[2] - d), l = Math.hypot(a, b, c) || 1; p[0] -= a / l * f; p[1] -= b / l * f; p[2] -= c / l * f; } return p; };
  function visage(b, F, eye) {
    const plain = !b.ear, [ex, ey, ez] = eye, iris = b.eye[3], [ny, nz, nk] = b.nose, lip = plain ? [0, ny - .027, nz + .003] : seat(F, [0, ny - .026, nz], -.0012), P = [[sph(.021 * nk, 14), '#0d0b0b', [0, ny, nz], [0, 0, 0], [1.05, .78, .8]], [cap(plain ? .0035 : .0028, plain ? .02 : .014), '#1a1414', lip, [0, 0, 0]], [rbox(.044 * nk, .004, .05, 4), '#1a1112', [0, .722 - (b.chin[1] - .018) * .6, nz - (plain ? .037 : .043)], [.05, 0, 0]]];
    for (const k of [-1, 1]) { P.push([sph(.0125, 14), iris, [k * ex, ey, ez]], [sph(.0032, 8), '#ffffff', [k * (ex - .003) + .004, ey + .0055, ez + .0115]]); if (!plain) P.push([sph(.0138, 14), '#120d0b', [k * ex, ey, ez - .0024]], [sph(.0078, 12), '#0a0707', [k * (ex + .0022), ey + .0004, ez + .0062]]); } return build(P);
  }
  const X1 = new Vector3(1, 0, 0), axis = [[0, .565, .285], [0, .655, .335]], NECK = new Vector3(0, .09, .05).normalize(), FWD = new Vector3().crossVectors(X1, NECK);
  function skinned(PARTS, pos, col, idx) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); if (idx) g.setIndex(idx); g.computeVertexNormals(); const c = pos.length / 3, SI = new Uint8Array(c * 4), SW = new Float32Array(c * 4); for (let i = 0; i < c; i++) weigh(PARTS, pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], i, SI, SW); g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4)); return g;
  }
  const reach = (F, c, o, r, step, n, lift) => { for (let i = 0; i < n;) { const gap = lift - F(c.x + o.x * r, c.y + o.y * r, c.z + o.z * r); if (gap <= 0) break; const k = Math.min(n - i, Math.max(1, Math.floor(gap * .6 / step))); r += step * k; i += k; } return r; };
  function* scarf(F, PARTS, red, rim) {
    const N = 40, ring = [], edge = (t, k) => { const c = new Vector3(0, mix(axis[0][1], axis[1][1], k), mix(axis[0][2], axis[1][2], k)), o = X1.clone().multiplyScalar(Math.cos(t)).addScaledVector(FWD, Math.sin(t)); return c.addScaledVector(o, reach(F, c, o, .05, .005, 40, .02)); };
    const pos = [], col = [], add = (a, b, c, h) => { _c.set(h); for (const q of [a, b, c]) { pos.push(q.x, q.y, q.z); col.push(_c.r, _c.g, _c.b); } }, quad = (a, b, c, d, h) => { add(a, b, c, h); add(a, c, d, h); }, front = FWD.z > 0 ? 1 : -1;
    for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2; ring.push([edge(t, .16), edge(t, .5), edge(t, .8)]); ring[i][1].addScaledVector(X1, Math.cos(t) * .008).addScaledVector(FWD, Math.sin(t) * .008); if (i % 6 === 5) yield; }
    for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) quad(ring[i][j], ring[i + 1][j], ring[i + 1][j + 1], ring[i][j + 1], red);
    const tip = new Vector3(0, .385, .405), M = 16, row = (u, v) => { const t = Math.PI / 2 * front + (u - .5) * 2.5, a = edge(t, .3), p = a.lerp(tip, v * (1 - Math.abs(2 * u - 1) * .55 * v)); if (v > 0) { p.x *= 1 - v * .1; for (let i = 0; i < 12 && F(p.x, p.y, p.z) < .03; i++) { p.z += .006; } } return p; };
    for (let i = 0; i < M; i++) for (let j = 0; j < 8; j++) { if (j % 4 === 0) yield; const a = i / M, b = (i + 1) / M, c = j / 8, d = (j + 1) / 8; quad(row(a, c), row(b, c), row(b, d), row(a, d), j === 7 ? rim : red); }
    return { g: skinned(PARTS, pos, col) };
  }
  function straps(F, PARTS) {
    const pos = [], col = [], idx = [], pts = [], hit = (c, o, lift) => c.clone().addScaledVector(o, reach(F, c, o, .02, .003, 90, lift));
    const strip = function* (n, rows, tone, at) { const R = []; for (const [off, lift] of rows) { const r = []; for (let i = 0; i <= n; i++) { const [c, o] = at(i / n, off); r.push(hit(c, o, lift)); if (i % 16 === 15) yield; } R.push(r); } for (const r of R) for (const p of r) pts.push(p.x, p.y, p.z); for (let j = 0; j < rows.length - 1; j++) { const s = pos.length / 3; _c.set(tone[j]); for (const r of [R[j], R[j + 1]]) for (const p of r) { pos.push(p.x, p.y, p.z); col.push(_c.r, _c.g, _c.b); } for (let i = 0; i < n; i++) idx.push(s + i, s + i + 1, s + n + 2 + i, s + i, s + n + 2 + i, s + n + 1 + i); } };
    const loop = (c, v, n, rows, tone) => strip(48, rows, tone, (t, off) => [c.clone().addScaledVector(n, off), X1.clone().multiplyScalar(Math.cos(t * 6.28319)).addScaledVector(v, Math.sin(t * 6.28319))]);
    const solid = parts => { const g = build(parts), p = g.attributes.position, q = g.attributes.color, s = pos.length / 3; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); col.push(q.getX(i), q.getY(i), q.getZ(i)); } if (g.index) for (const i of g.index.array) idx.push(s + i); else for (let i = 0; i < p.count; i++) idx.push(s + i); };
    return { hit, strip, loop, solid, done: function* () { yield; const g = skinned(PARTS, pos, col, idx); yield; return { g, pts }; } };
  }
  const band = (w, e, lift) => [[-w, lift * .55], [-w + e * .5, lift], [-w + e, lift], [w - e, lift], [w - e * .5, lift], [w, lift * .55]];
  function* collar(F, PARTS, tone) {
    const S = straps(F, PARTS), c = new Vector3(0, .628, .321), dark = shade(tone, .72); yield* S.loop(c, FWD, NECK, band(.0155, .005, .013), [dark, dark, tone, dark, dark]);
    const f = S.hit(c.clone().addScaledVector(NECK, -.014), new Vector3(0, -.36, .93).normalize(), .014); S.solid([[new THREE.TorusGeometry(.0075, .0018, 6, 14), '#c9ccd0', [0, f.y - .004, f.z + .001], [0, 1.57, 0]], [cyl(.0135, .0135, .003, 18), '#d9b04a', [0, f.y - .024, f.z + .002], [Math.PI / 2 - .2, 0, 0]]]); return yield* S.done();
  }
  function* harness(F, PARTS, tone) {
    const S = straps(F, PARTS), web = '#1b1c1f', T = [tone, tone, web, tone, tone], W = [web, web, '#26282c', web, web], up = new Vector3(0, .69, -.724), nr = new Vector3(0, .724, .69), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), lift = .011;
    yield* S.loop(new Vector3(0, .53, .285), up, nr, band(.021, .009, lift), T); yield* S.loop(new Vector3(0, .47, .012), Y, Z, band(.016, .005, lift), W);
    yield* S.strip(12, band(.03, .009, lift + .003), T, (t, off) => [new Vector3(off, .5, mix(.166, .0, t)), Y]); yield* S.strip(16, band(.024, .008, lift), T, (t, off) => [new Vector3(off, .45, mix(.345, .012, t)), Y.clone().negate()]);
    for (const k of [1, -1]) yield* S.strip(12, band(.014, .005, lift), W, (t, off) => [new Vector3(0, mix(.53, .5, t) + off, mix(.274, .012, t)), new Vector3(k, 0, 0)]);
    const a = S.hit(new Vector3(0, .5, .105), Y, lift), b = S.hit(new Vector3(0, .5, .02), Y, lift); S.solid([[new THREE.TorusGeometry(.034, .0062, 7, 16, Math.PI), web, [0, a.y - .004, a.z], [0, Math.PI / 2, 0], [1, .8, 1.5]], [new THREE.TorusGeometry(.0125, .0026, 6, 16), '#c9ccd0', [0, b.y + .01, b.z], [0, 0, 0]], ...[1, -1].map(k => { const p = S.hit(new Vector3(0, .5, .06), new Vector3(k, 0, 0), lift); return [rbox(.012, .034, .03, 5), '#0f1012', [p.x, p.y, p.z], [0, 0, 0]]; })]); return yield* S.done();
  }

  const root = new THREE.Group(), bones = {}, R = { q: {}, p: {} }; let skel, shell, coat, FURM, face3, cloth3, size = 1;
  function rigUp() {
    for (const n of names) { const b = bones[n] = new THREE.Bone(), p = J[n][0], a = at(n), o = p ? at(p) : [0, 0, 0]; b.position.set(a[0] - o[0], a[1] - o[1], a[2] - o[2]); (p ? bones[p] : root).add(b); }
    root.updateMatrixWorld(true); skel = new THREE.Skeleton(names.map(n => bones[n])); FURM = mat('bare', { roughness: 1 }, FUR); const bind = (cast, look) => { const m = new THREE.SkinnedMesh(new THREE.BufferGeometry(), look); m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = true; m.bind(skel, new Matrix4()); root.add(m); return m; };
    coat = bind(true, FURM); shell = bind(false, FURM); face3 = new THREE.Mesh(new THREE.BufferGeometry(), mat('bare', { roughness: .25 })); face3.castShadow = face3.receiveShadow = true; face3.frustumCulled = false; bones.head.add(face3); cloth3 = bind(true, mat('bare', { side: THREE.DoubleSide })); made = true;
  }
  function assemble(g) {
    if (!made) rigUp(); for (const m of [coat, shell, face3, cloth3]) m.geometry.dispose(); coat.geometry = g.skin; shell.geometry = g.fur; shell.per = g.per; face3.geometry = g.face.translate(...at('head').map(v => -v)); cloth3.visible = !!g.cloth; if (g.cloth) cloth3.geometry = g.cloth.g; now = g.b; size = now.size; FURM.roughness = now.rough; root.scale.setScalar(size);
  }

  const POSE = {
    stand: { y: .45, pitch: 0, bend: 0, neck: 0, nyaw: 0, head: 0, roll: 0, fz: 0, fx: 0, hz: 0, hx: 0, flat: 0, tail: .25, curl: .1, sway: 0 },
    sit: { y: .185, pitch: .64, bend: 0, neck: -.36, nyaw: 0, head: -.28, roll: 0, fz: -.075, fx: .004, hz: .17, hx: .045, flat: 1, tail: -.95, curl: -.35, sway: .5 },
    lie: { y: .165, pitch: .1, bend: .22, neck: -.12, nyaw: .1, head: .02, roll: .03, fz: .14, fx: 0, hz: .13, hx: .06, flat: 1, tail: -.55, curl: -.1, sway: 1.1 },
    sleep: { y: .155, pitch: -.02, bend: .3, neck: -1.42, nyaw: .3, head: 1.36, roll: .14, fz: .15, fx: .01, hz: .13, hx: .065, flat: 1, tail: -.6, curl: -.1, sway: 1.35 },
    sniff: { y: .44, pitch: -.08, bend: 0, neck: -1.2, nyaw: 0, head: .5, roll: 0, fz: .02, fx: .01, hz: 0, hx: 0, flat: 0, tail: .55, curl: .3, sway: 0 },
  };
  const P = { ...POSE.sit }, g = { ph: 0, amt: 0, wag: 0, look: null, ly: 0, lp: 0, t: 0, ear: [0, 0], earT: 3, lift: 0 }, qa = new Quaternion(), qb = new Quaternion(), qc = new Quaternion(), v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3(), v4 = new Vector3(), v5 = new Vector3(), eul = (x, y, z) => qa.setFromEuler(_e.set(x, y, z, 'YXZ')), ease = (k, dt) => 1 - Math.exp(-k * dt);
  const world = (n, q) => { const b = bones[n], p = J[n][0]; R.q[n] = (R.q[n] || new Quaternion()); R.p[n] = (R.p[n] || new Vector3()); if (p) { R.p[n].copy(b.position).applyQuaternion(R.q[p]).add(R.p[p]); R.q[n].copy(R.q[p]).multiply(q); } else { R.p[n].copy(b.position); R.q[n].copy(q); } b.quaternion.copy(q); };
  const point = (n, to, a, b) => { const p = J[n][0], q = R.p[n] = R.p[n] || new Vector3(); q.copy(bones[n].position).applyQuaternion(R.q[p]).add(R.p[p]); const dir = v5.copy(to).sub(q).normalize(), rest = v4.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); qb.setFromUnitVectors(rest, dir); world(n, qc.copy(R.q[p]).invert().multiply(qb)); };
  function limb(a, b, c, to, pole) {
    const A = at(a), Bn = at(b), Cn = at(c), l1 = Math.hypot(A[0] - Bn[0], A[1] - Bn[1], A[2] - Bn[2]), l2 = Math.hypot(Bn[0] - Cn[0], Bn[1] - Cn[1], Bn[2] - Cn[2]); const p = J[a][0]; R.p[a] = R.p[a] || new Vector3(); R.p[a].copy(bones[a].position).applyQuaternion(R.q[p]).add(R.p[p]);
    const d = v1.copy(to).sub(R.p[a]), L = cl(d.length(), Math.abs(l1 - l2) + .01, l1 + l2 - .002); d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), e = v2.copy(pole).addScaledVector(d, -pole.dot(d)).normalize().multiplyScalar(h).addScaledVector(d, x).add(R.p[a]); point(a, e, A, Bn); point(b, v3.copy(R.p[a]).addScaledVector(d, L), Bn, Cn);
  }
  const FEET = [['f', 'L', .25], ['f', 'R', .75], ['h', 'L', 0], ['h', 'R', .5]], foot = FEET.map(() => new Vector3()), up = [false, false, false, false], pole = new Vector3(), hock = new Vector3();
  function step(dt, o) {
    g.t += dt; const to = POSE[o.pose], sp = o.pose === 'sleep' || g.last === 'sleep' ? 1.5 : 3.4; g.last = o.pose; for (const k in P) P[k] += (to[k] - P[k]) * ease(sp, dt);
    const v = (o.v || 0) / size, stride = .46 + .29 * Math.min(v, 1.8), trot = sm(1.1, 1.5, v), low = sm(.4, .25, P.y); g.ph = (g.ph + v / stride * dt) % 1; g.amt += (sm(.04, .3, v) - g.amt) * ease(7, dt); const br = Math.sin(g.t * (o.pose === 'sleep' ? 1.5 : 2.3)), bob = g.amt * .009 * Math.cos(g.ph * 12.566) * (1 + trot);
    let y = 0; if (o.ground) y = o.ground;
    world('body', eul(-P.pitch, -P.bend * .5, .018 * g.amt * Math.sin(g.ph * 6.283))); R.p.body.set(0, P.y + bob - g.amt * (.016 + .008 * trot), J.body[3] + (P.pitch > .3 ? .02 : 0)); bones.body.position.copy(R.p.body);
    bones.chest.scale.setScalar(1 + (.008 + .012 * low) * br); world('chest', eul(-.03 * low * br, P.bend + .03 * g.amt * Math.sin(g.ph * 6.283), 0));
    let yw = 0, pt = 0; if (o.look) { v1.copy(o.look); root.worldToLocal(v1).sub(v2.set(0, P.y + .3, .4)); yw = cl(Math.atan2(v1.x, v1.z), -1.25, 1.25); pt = cl(Math.atan2(v1.y, Math.hypot(v1.x, v1.z)), -.6, .75); } g.ly += (yw - g.ly) * ease(3, dt); g.lp += (pt - g.lp) * ease(3, dt);
    world('neck', eul(-P.neck - g.lp * .4 + .03 * g.amt * Math.sin(g.ph * 12.566 + 1) + .02 * low * br, P.nyaw + g.ly * .5, 0)); world('head', eul(-P.head - g.lp * .6, g.ly * .55, P.roll + .02 * Math.sin(g.t * .7)));
    if ((g.earT -= dt) < 0) { g.earT = 3 + Math.random() * 9; g.ear[Math.random() * 2 | 0] = 1; } ['L', 'R'].forEach((s, i) => { g.ear[i] *= 1 - ease(7, dt); const k = i ? -1 : 1; world('ear' + s, eul(-.12 * g.amt * Math.sin(g.ph * 12.566), 0, k * (.1 * g.amt * (1 + Math.cos(g.ph * 12.566)) + .5 * g.ear[i] * Math.sin(g.t * 38)))); });
    const high = sm(.3, .43, P.y); g.wag += ((o.wag || 0) - g.wag) * ease(2, dt); const wag = Math.sin(g.t * 7.5) * .5 * g.wag + Math.sin(g.t * 1.1) * .1 + .12 * g.amt * Math.sin(g.ph * 6.283); [['t1', .55, 1], ['t2', .5, .8], ['t3', .4, .8]].forEach(([n, a, b], i) => world(n, eul((i ? P.curl : P.tail) + high * (i ? now.roll : now.up), (P.sway * a + wag * b) * (i ? 1 : .8), 0)));
    FEET.forEach(([k, s, off], i) => {
      const sd = s === 'L' ? 1 : -1, f = k === 'f', rest = at(k + 'p' + s), fz = f ? .235 : -.29, ph = (g.ph + mix(off, f === (s === 'L') ? 0 : .5, trot)) % 1, st = .62 - .12 * trot, swing = ph > st, u = swing ? (ph - st) / (1 - st) : ph / st, sl = stride * st * g.amt, dz = swing ? mix(-.5, .5, sm(0, 1, u)) * sl : (.5 - u) * sl, lift = swing ? Math.sin(Math.PI * u) * (.055 + .04 * trot) * g.amt : 0, p = foot[i], push = (swing ? 1 - sm(0, .3, u) : sm(.62, 1, u)) * g.amt, hit = !swing && up[i] && o.mark; up[i] = swing && g.amt > .4;
      const bx = P.bend * (f ? .5 : -.1) * (P.pitch < .3 ? .28 : 0); v3.set(rest[0] + sd * (f ? P.fx : P.hx) + bx, 0, rest[2] + (f ? P.fz : P.hz) + dz); const gy = y ? y(v3) : 0; p.set(v3.x, rest[1] + lift + gy + push * (f ? .026 : .014), v3.z); if (hit) { const c = Math.cos(D.yaw), n = Math.sin(D.yaw); Tracks.add(Tracks.PAW, sd, D.x + (v3.x * c + v3.z * n) * size, D.z + (v3.z * c - v3.x * n) * size, D.yaw); }
      if (f) { bones['fs' + s].position.z = rest[2] - J.chest[3] + dz * .44; pole.set(sd * .28 * low, .1 * low, -1).normalize(); limb('fs' + s, 'fe' + s, 'fp' + s, p, pole); }
      else { const a = mix(0, 1, P.flat); hock.set(p.x, p.y + mix(.125, .012, a) + lift * .4, p.z + mix(-.04, -.125, a) - lift * .5); pole.set(sd * .5 * low, .35 * low, 1).normalize(); limb('hs' + s, 'hk' + s, 'hh' + s, hock, pole); point('hh' + s, p, at('hh' + s), at('hp' + s)); }
      const n = k + 'p' + s; qb.setFromEuler(_e.set(lift * 9 * (u < .55 ? 1 : -.4) + push * .34, P.bend * (f ? .5 : 0), 0)); world(n, qc.copy(R.q[J[n][0]]).invert().multiply(qb));
    });
  }

  const D = { x: 0, z: 0, yaw: 1.57, v: 0, mode: 'sit', t: 0, sniff: 40, lead: .8, still: 0, side: .62, call: 0, yr: 0, wind: 0, calm: false, rest: null }, face = new Vector3(), tgt = new Vector3();
  const turn = (to, k, dt) => { let q = bend(D.yaw, to, D.yr); if (Math.abs(q) > 2.7 && q * D.wind > 0 && Math.abs(D.wind) > 1.2) q -= Math.sign(q) * 2 * Math.PI; const by = cl(q * ease(k, dt), -2.7 * dt, 2.7 * dt); D.yr = by / Math.max(dt, .001); D.wind += by; D.yaw = bend(0, D.yaw + by); };
  const settle = (hk, hz) => { const lead = D.x - hk.x; D.ahead = lead > .35; D.rest = { x: D.ahead ? Math.min(D.x + D.v * .3, hk.x + 1.5) : hk.x + .1, z: D.ahead ? cl(D.z - hz, .42, .9) : .84, at: hk.x }; };
  function follow(dt, hk, w, lv, T0, seen) {
    if (job) api.prepare(5);
    if (root.parent !== Scene.scene) Scene.scene.add(root); D.t += dt; D.wind *= Math.exp(-dt / 7); D.yr *= Math.exp(-dt * 6); const act = hk.act, hz = w.T(hk.x) - 4.9 * hk.off, prep = Scene.prep, fire = act && act.kind !== 'hut' && act.st >= 0 && act.st < 9, door = act && act.kind === 'hut', near = Traffic.near, find = !act && Kit.item && Kit.item.x - hk.x < 4.6 && Kit.item.k < 5.3 ? Kit.item : null; let pose = 'stand', want, wag = 0, aim = null, keep = null; if (D.px != null && (act || near || find || hk.v < .1 || hk.x - D.x > 1.5)) { D.px = null; D.sniff = 35 + Math.random() * 60; }
    if (fire && (act.st > 0 || hk.off > .4)) { const near = act.st > 1 && act.t > 9; tgt.set(act.x + HEARTH - (near ? 1.5 : 1.8), 0, w.T(act.x) - 4.9 + (near ? 1.08 : 1.5)); keep = near ? 1.5 : 1.7; }
    else if (find) { const by = D.x > hk.x + .85; tgt.x = by ? find.x + .78 : hk.x + 1.7; tgt.z = w.T(tgt.x) + (by ? -.34 : .74); keep = -1.22; }
    else if (door) tgt.set(hk.x + (D.x > hk.x + .2 ? .5 : -.25), 0, hz + (hk.off > .1 ? .85 : .6));
    else {
      if (hk.v > .3 && !near && (D.sniff -= dt) < 0) { if (D.sniff > -5.5 && hk.x - D.x < 1.5) { D.px = D.px ?? D.x + .5; } else { D.sniff = 35 + Math.random() * 60; D.px = null; D.lead = Math.random() < .6 ? .9 : -.75; } } const calmly = D.calm = hk.v < (D.calm ? .2 : .1), rides = hk.ride && hk.ride.up; D.still = calmly ? D.still + dt : 0; if (!calmly || rides) D.rest = null; else if (!D.rest || Math.abs(D.rest.at - hk.x) > .4) settle(hk, hz);
      const off = D.z - w.T(D.x), back = D.x < hk.x - .6, lead = rides && !calmly ? 2.7 : calmly ? .5 : near ? -1.05 : back && off < .42 ? -.8 : D.lead, sd = rides && !calmly ? .3 : calmly ? .5 : near && back ? .12 : D.side; tgt.set(D.px != null ? D.px : hk.x + lead, 0, 0); tgt.z = w.T(tgt.x) + (D.px != null ? .85 : sd); if (D.rest) { tgt.x = D.rest.x; tgt.z = hz + D.rest.z; }
    }
    const dx = tgt.x - D.x, dz = tgt.z - D.z, gap = Math.hypot(dx, dz), run = hk.off > .02 && !fire ? .5 : hk.v; if (gap > 7) { D.x = tgt.x; D.z = tgt.z; D.v = 0; D.yaw = 1.57; }
    const moving = hk.v > .12 && !fire && !find && !(D.rest && !act), dir = moving ? Math.atan2(Math.max(.75, dx + .9), cl(dz, -.6, .6)) : Math.atan2(dx, dz), front = Math.cos(dir - D.yaw); want = moving ? cl((D.px != null ? 0 : hk.v) + dx * .9, 0, 1.9) : gap < (D.v > .05 ? .1 : .3) ? 0 : cl(gap * 1.15 + .03, 0, 1.9); if (!moving && front < .25 && gap < (fire || find ? .34 : .62)) want = 0; if (D.px != null && dx < .15) want = 0; if (!moving && want > 0) want *= cl(.3 + front, .14, 1);
    D.v += (want - D.v) * ease(want > D.v ? 3 : 4.5, dt); if (D.v < .02 && !want) D.v = 0; if (D.v > .05 && (moving || gap > .16)) turn(dir, 3.2, dt); D.x += Math.sin(D.yaw) * D.v * dt; D.z += Math.cos(D.yaw) * D.v * dt;
    if (D.v < .08) {
      if (fire) { turn(keep, 1.6, dt); pose = act.st < 2 || act.t < 14 ? 'sit' : T0.kind === 'stars' || act.t % 70 < 26 ? 'lie' : 'sleep'; aim = pose === 'sleep' ? null : face.set(act.x + HEARTH, w.h(act.x, D.z) + .5, w.T(act.x) - 4.9); }
      else if (find) { turn(keep, 3, dt); pose = find.k < 0 && D.t % 5 < 1.6 ? 'sniff' : 'sit'; aim = find.k > 2.7 ? face.set(hk.x, w.h(hk.x, hz) + 1.6, hz) : find.mesh.position; wag = 1; }
      else if (D.px != null) pose = 'sniff';
      else if (!door && D.still > .9 && (prep < 0 || prep < 6.9)) { pose = D.still > 120 && !T0.idle ? 'lie' : 'sit'; turn(D.rest && D.ahead ? .75 : T0.idle ? 1.05 : 1.3, 1.6, dt); aim = (D.t * .11 + 1.2) % 2 < 1.15 || prep >= 0 ? face.set(hk.x, w.h(hk.x, hz) + 1.6, hz) : null; wag = prep >= 0 ? 1 : aim ? .45 : 0; }
      else if (prep >= 6.9) wag = 1;
    } else { wag = door ? .6 : .12; if (seen && Math.abs(seen.x - D.x) < 14) aim = seen; else if (near) aim = face.copy(near.p).setY(near.p.y + 1.1); }
    const G = w.walk, y = G(D.x, D.z), s = Math.sin(D.yaw), c = Math.cos(D.yaw), slope = (G(D.x + s * .25, D.z + c * .25) - G(D.x - s * .25, D.z - c * .25)) / .5; root.position.set(D.x, y, D.z); root.rotation.set(0, D.yaw, 0);
    if (D.call > 0) { D.call -= dt; wag = 1; if (pose !== 'sleep') aim = Scene.cam.position; }
    show(5); step(dt, { pose, v: D.v, mark: true, wag, look: aim, ground: p => cl((G(D.x + (p.x * c + p.z * s) * size, D.z + (p.z * c - p.x * s) * size) - y) / size, -.12, .12) }); bones.body.rotation.x -= slope * .7 * (P.y > .4 ? 1 : 0);
  }
  const show = n => { const k = Math.min(LAYERS, n); shell.geometry.setDrawRange(0, shell.per * k); FUR.u.uFur.value = LAYERS / k * .82; };
  const api = {
    on: false, root, D, P, POSE, step, follow, get size() { return size; }, get busy() { return !!job; }, get now() { return now; },
    look(v, gold) { const w = { ...Breeds.clean(v), gold: !!gold }, k = [w.breed, w.coat, gold ? 'gold' : w.wear + (w.wear === 'none' ? '' : w.dye)].join(); if (k === asked) return; asked = k; want = w; job = made || job ? sculpt(w) : null; },
    prepare(ms) { if (made && !job) return true; if (!want) api.look(); job = job || sculpt(want); const t = performance.now(); let q; do { q = job.next(); if (q.done) { const first = !made; job = null; assemble(q.value); if (first) { api.on = true; api.home(Scene.hk); } return true; } } while (performance.now() - t < ms); return false; },
    call() { D.call = 2.8; g.ear[0] = g.ear[1] = .7; },
    home(hk) { const w = Scene.world; if (!w) return; if (Room.busy) return api.settle(Room.scene, Room.spot.DOG, Room.spot.FIRE); D.x = hk.x + (hk.off > 1 ? -.35 : .5); D.z = w.T(D.x) - 4.9 * hk.off + (hk.off > 1 ? .7 : .5); D.yaw = hk.off > 1 ? 0 : 1.05; D.v = 0; D.px = null; D.sniff = 30 + Math.random() * 40; D.still = 9; Object.assign(P, POSE[hk.off > 1 || hk.v > .1 ? 'stand' : 'sit']); Scene.scene.add(root); },
    settle(scene, [x, z], fire) { scene.add(root); root.position.set(x, .045, z); root.rotation.set(0, -1.32, 0); D.fire = face.set(fire[0], .45, fire[1]).clone(); Object.assign(P, POSE.sit); g.amt = 0; },
    rest(dt, since) { if (job) api.prepare(5); show(LAYERS); const called = D.call > 0; if (called) D.call -= dt; const u = since % 64, pose = since < 7 ? 'sit' : since < 26 ? 'lie' : u > 44 && u < 55 ? 'lie' : 'sleep'; step(dt, { pose, v: 0, wag: called ? 1 : pose === 'sit' ? .5 : u > 45 && u < 48 ? .7 : 0, look: pose === 'sleep' ? null : called ? Scene.cam.position : u % 13 < 7 ? D.fire : v4.set(.7, 1.3, -1.1) }); },
    out() { Scene.scene.add(root); },
  };
  return api;
})();
