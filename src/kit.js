'use strict';
const Kit = (() => {
  const { PI, sin, cos, min, max } = Math, TONES = ['#f6d9c2', '#e7b48e', '#cf9469', '#a86f49', '#7a4b31', '#4b2e21'].map(c => new Color(c)), HAIR = [['Black', '#1b1513'], ['Brown', '#3a261a'], ['Red', '#7a3a1c'], ['Blond', '#c09a5c'], ['Grey', '#a09c96']];
  const S = { sex: 'm', tone: .2, hair: 1, found: {}, worn: {}, fresh: '', walk: 0, at: -1, met: false, dog: Breeds.clean() }, FIRST = 480, NEXT = 2400, WOOL = '#2f62b0', FELT = '#8d6b48';
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * PI * 2, i)), turned = (pts, n = 24) => new THREE.LatheGeometry(pts.map(p => new Vector2(...p)), n);

  function plume() {
    const P = [], C = [], I = [], n = 22, a = new Color('#fbfaf6'), b = new Color('#5f6a75');
    for (let i = 0; i <= n; i++) { const t = i / n, w = .0235 * Math.pow(sin(PI * min(1, .06 + t * .94)), .55) * (1 - .18 * t), y = .02 + t * .17, z = -.034 * t * t; for (const [s, d] of [[-1, .003], [0, -.003], [1, .003]]) { const split = s && (i === (s > 0 ? 9 : 13)) ? .55 : 1; P.push(d + .008 * t * t, y + Math.abs(s) * .014, z + s * w * split * (s > 0 ? 1.15 : .8)); _c.copy(a).lerp(b, sm(.66, .86, t + s * .05)); C.push(_c.r, _c.g, _c.b); } if (i) for (const k of [0, 1]) { const q = i * 3 + k; I.push(q - 3, q - 2, q + 1, q - 3, q + 1, q); } }
    return geo(P, null, C, I);
  }
  function twig() {
    const r = rng(12), P = [], arms = [[[0, 0, 0], [.012, .2, 0]], [[.004, .08, 0], [.066, .215, .014]], [[.006, .11, 0], [-.058, .235, -.012]]], up = new Vector3(0, 1, 0);
    arms.forEach(([a, b], i) => { const p = new Vector3(...a), q = new Vector3(...b), l = p.distanceTo(q); P.push([cyl(.0022, i ? .0034 : .0052, l, 6), '#5b3b30', p.clone().add(q).multiplyScalar(.5).toArray(), new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(up, q.clone().sub(p).normalize())).toArray().slice(0, 3)]); });
    for (let i = 0; i < 17; i++) { const [a, b] = arms[i % 3], t = .4 + .62 * ((i / 3 | 0) + r() * .6) / 5.6, x = mix(a[0], b[0], t) + (r() - .5) * .022, y = mix(a[1], b[1], t) + (r() - .5) * .012, z = mix(a[2], b[2], t) + (r() - .35) * .026, k = 1 + r() * .45, c = ['#f7bfd2', '#fce3eb', '#f09dbd', '#f9cddb'][i & 3], ax = .9 * (r() - .1), az = (r() - .5) * 1.5, tilt = new Euler(ax, 0, az); P.push(...ring(5, h => { const o = new Vector3(cos(h) * .0105 * k, .002, sin(h) * .0105 * k).applyEuler(tilt); return [sph(.0088 * k, 7), c, [x + o.x, y + o.y, z + o.z], [ax, 0, az], [1, .42, 1]]; }), [sph(.0042 * k, 6), '#d9486a', [x, y + .004, z + .002]]); }
    for (const [x, y, z, a] of [[.03, .12, .01, -.9], [-.022, .15, 0, .9], [.045, .2, .012, -.5], [.004, .06, .004, .8]]) P.push([sph(.019, 9), a > 0 ? '#8fb35a' : '#7aa04a', [x, y, z], [.3, 0, a], [.45, 1.1, .16]]); return P;
  }
  function stick() {
    const g = new THREE.CylinderGeometry(.0165, .0115, 1.2, 9, 26), p = g.attributes.position, C = [], a = new Color('#6f4a30'), b = new Color('#dcb988');
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + .2 * noise(y * 9, 4) + .22 * Math.exp(-(((y - .1) / .02) ** 2)) + .2 * Math.exp(-(((y + .32) / .018) ** 2)); p.setX(i, p.getX(i) * k + .012 * sin(y * 5.2) + .006 * noise(y * 6, 1)); p.setZ(i, p.getZ(i) * k + .01 * noise(y * 5, 8)); const cut = y > .46 && y < .56 && Math.abs(y - .51) > .012; _c.copy(cut ? b : a).multiplyScalar(cut ? 1 : .8 + .5 * noise(y * 30, i % 9)); C.push(_c.r, _c.g, _c.b); }
    g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.translate(0, -.4, 0);
    return [[g, null], [sph(.0215, 10), '#7d5538', [0, .205, 0], [0, 0, 0], [1, 1.15, 1]], [new THREE.TorusGeometry(.036, .0035, 5, 14), '#3b2a20', [.004, .1, .034], [.35, 1.57, 0]]];
  }
  const cage = (glass, k = 1) => [[cyl(.034, .038, .014, 10), '#2b2d30', [0, -.045, 0]], [cyl(.012, .038, .026, 10), '#2b2d30', [0, .05, 0]], ...ring(4, a => [cyl(.003, .003, .09, 5), '#2b2d30', [cos(a) * .03, 0, sin(a) * .03]]), [new THREE.TorusGeometry(.024, .003, 6, 16), '#8d959c', [0, .08, 0]], [sph(.0215, 12), glass, [0, 0, 0], [0, 0, 0], [k, 1.5 * k, k]]];
  const hatG = () => [[turned([[.0, .128], [.03, .13], [.055, .124], [.076, .098], [.083, .05], [.087, .004], [.095, .0], [.13, -.004], [.158, -.001], [.171, .007], [.172, .011], [.158, .004], [.13, .001], [.09, .006]], 32), FELT], [turned([[.0885, .006], [.0875, .026], [.0855, .027], [.0855, .006]], 32), '#2c211b']];

  const FINDS = [
    { id: 'scarf', name: 'Blue wool scarf', lie: [.09, [0, .4, 0], 1.05], view: [.75, .3, 0], parts: () => { const r = rng(4), P = []; for (let i = 0; i < 3; i++) P.push([new THREE.TorusGeometry(.085 - i * .016, .03, 10, 30), shade(WOOL, .9 + i * .14), [r() * .01, i * .034 - .045, 0], [PI / 2 + (r() - .5) * .16, (r() - .5) * .16, 0]]); for (const [x, a] of [[.07, .25], [.115, -.1]]) { P.push([rbox(.058, .024, .2, 5), WOOL, [x, -.052, .13], [.04, a, 0]], [rbox(.06, .025, .02, 5), '#efe3cf', [x + sin(a) * .075, -.055, .13 + cos(a) * .075], [.04, a, 0]]); for (let i = 0; i < 6; i++) P.push([cyl(.003, .003, .034, 4), WOOL, [x + sin(a) * .115 + (i - 2.5) * .0095, -.058, .13 + cos(a) * .113], [PI / 2, 0, 0]]); } return P; } },
    { id: 'feather', name: 'Gull feather', lie: [.02, [PI / 2 - .12, 0, .9], 1.35], view: [.1, 1.5, -.4], parts: () => [[plume(), null], [cyl(.0016, .0024, .2, 5), '#e8e0cf', [.004, .085, -.012], [-.18, 0, -.04]]] },
    { id: 'bell', name: 'Copper bell', lie: [.052, [0, .4, 1.25], 1.25], view: [.12, .5, .1], parts: () => [[turned([[.0, .036], [.014, .035], [.025, .026], [.029, .008], [.032, -.014], [.041, -.034], [.0415, -.038], [.037, -.037], [.027, -.012], [.0, .02]]), '#c8713a'], [turned([[.0335, -.018], [.0352, -.021], [.0352, -.025], [.037, -.027]]), '#8d4722'], [sph(.0095, 10), '#6b3a20', [0, -.04, 0]], [new THREE.TorusGeometry(.0105, .003, 6, 14), '#a55a2d', [0, .044, 0]], [rbox(.017, .05, .005, 4), '#5a3b28', [0, .072, 0]]] },
    { id: 'sprig', name: 'Cherry sprig', lie: [.03, [PI / 2 - .2, 0, .5], 1.05], view: [.15, .3, -.1], parts: twig },
    { id: 'mug', name: 'Enamel mug', lie: [.043, [0, -.6, 0], 1.25], view: [.38, -.75, 0], parts: () => [[turned([[.0, -.034], [.034, -.036], [.039, -.031], [.041, .034], [.0385, .034], [.0365, -.028], [.0, -.03]], 28), '#efe9da'], [new THREE.TorusGeometry(.0402, .0028, 7, 30), '#2f63a4', [0, .035, 0], [PI / 2, 0, 0]], [new THREE.TorusGeometry(.021, .0042, 7, 18, PI), '#2f63a4', [.0385, .0, 0], [0, 0, -PI / 2], [1.15, 1, 1]], [turned([[.0, 0], [.012, .001]], 14), '#d9b04a', [0, .002, .0415], [PI / 2, 0, 0]]] },
    { id: 'kerchief', name: 'Neckerchief for the dog', lie: [.02, [0, .5, 0], 1.3], view: [1.02, 0, 0], parts: () => { const P = [], b = '#f0b02c', n = 10; const at = (i, j) => { const u = i / n, v = j / n, w = 1 - v, x = (u - .5) * .22 * w; return [x, .012 * sin(x * 40) * w + .006 * sin(v * 9), -.05 + v * .13]; }, pos = [], idx = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(...at(i, j)); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } P.push([geo(pos, null, null, idx), b], [new THREE.CapsuleGeometry(.009, .23, 5, 10), shade(b, .8), [0, .005, -.052], [0, 0, PI / 2]]); for (const [x, z] of [[-.05, -.028], [0, -.028], [.05, -.028], [-.026, .004], [.026, .004], [0, .034]]) P.push([sph(.0068, 8), '#f4eee0', [x, .014 * sin(x * 40) + .006, z], [0, 0, 0], [1, .45, 1]]); return P; } },
    { id: 'stick', name: 'Hazel walking stick', lie: [.022, [PI / 2, .0, 1.2], 1], view: [.25, .4, -.7], fit: 1.15, parts: stick },
    { id: 'hat', name: 'Felt hat', lie: [.008, [0, .3, 0], 1], view: [.42, .5, .06], parts: hatG },
    { id: 'glow', name: 'Northern lantern', lie: [.062, [0, .3, 0], 1.35], view: [.2, .4, 0], parts: () => cage('#4dffc0', 1.1) },
  ];
  const byId = Object.fromEntries(FINDS.map((f, r) => { f.r = r; return [f.id, f]; })), made = {}, model = id => made[id] ||= build(byId[id].parts().map(p => (p[1] || p[0].attributes.color ? p : [p[0], '#ffffff', ...p.slice(2)])));
  let stuff = null; const thing = id => { const m = new THREE.Mesh(model(id), stuff ||= mat('bare', { side: THREE.DoubleSide, roughness: .7 })); m.castShadow = true; return m; };

  const tone = (t, out = new Color()) => { const k = cl(t) * (TONES.length - 1), i = min(TONES.length - 2, k | 0); return '#' + out.copy(TONES[i]).lerp(TONES[i + 1], k - i).getHexString(); };
  const body = () => ({ sex: S.sex, size: S.sex === 'f' ? .965 : 1, skin: tone(S.tone), hair: HAIR[S.hair][1], hairKind: S.sex === 'f' ? 'long' : 'short' });
  const outfit = (worn = S.worn) => ({ ...body(), ...(worn.scarf ? { scarf: WOOL } : {}), ...(worn.hat ? { hatKind: 'brim', hat: FELT } : {}) });

  const HANG = { feather: ['head', [-.088, 1.698, -.022], [-.62, .12, .16], 1.25], bell: ['chest', [-.176, 1.0, -.335], [0, .3, 0], 1.35, .05], sprig: ['chest', [-.105, 1.4, -.2], [-.3, .4, .22], 1.15], mug: ['chest', [-.118, 1.24, -.372], [0, -.9, 0], 1.25, .05] };
  let hung = []; const sway = { a: 0, b: 0, va: 0, vb: 0 };
  function wear(hiker) {
    for (const h of hung) h.removeFromParent(); hung = []; const B = hiker.body.bones, w = S.worn;
    for (const id in HANG) if (w[id]) { const [bone, p, r, k, len] = HANG[id], o = Rig.at(bone), g = new THREE.Group(), m = thing(id); g.position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); g.rotation.set(...r); m.scale.setScalar(k); if (len) { m.position.y = -len * k; if (id === 'mug') { m.rotation.set(0, 0, PI / 2); m.position.set(0, -.062 * k, 0); } g.rest = r; } g.add(m); g.pop = 1; g.find = id; B[bone].add(g); hung.push(g); }
    for (const p of hiker.held.poles) { p.basic ||= p.geometry; p.geometry = w.stick ? model('stick') : p.basic; } Dog.look(S.dog, w.kerchief);
  }
  function swing(dt, hiker, v) {
    const n = max(1, Math.ceil(dt / .03)), h = min(dt / n, .05), t = U.uT.value, w = U.uWind.value, k = sm(.1, .6, v), a0 = .16 * k * sin(hiker.ph * 2 + .6) + .03 * w * sin(t * 2.1), b0 = .1 * k * sin(hiker.ph) + .02 * w * sin(t * 1.7 + 1);
    for (let i = 0; i < n; i++) { sway.va += ((a0 - sway.a) * 70 - sway.va * 3.5) * h; sway.vb += ((b0 - sway.b) * 60 - sway.vb * 3.5) * h; sway.a += sway.va * h; sway.b += sway.vb * h; } sway.a = cl(sway.a, -.6, .6); sway.b = cl(sway.b, -.5, .5);
    for (const g of hung) { if (g.rest) g.rotation.set(g.rest[0] + sway.a, g.rest[1], g.rest[2] + sway.b); if (g.pop < 1) { g.pop = min(1, g.pop + dt / .7); g.scale.setScalar(max(.01, sm(0, 1, g.pop) + .22 * sin(PI * g.pop))); } }
  }

  let item = null, due = false, ready = false; const eye = new Vector3(), hand = new Vector3();
  const clear = () => { if (item) item.mesh.removeFromParent(); item = null; Traffic.hold = false; };
  const glint = (p, n, k) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = k * (.3 + Math.random() * .7); Scene.puff(p.x + cos(a) * .03, p.y + .05, p.z + sin(a) * .03, cos(a) * v * .5, (.35 + Math.random() * .6) * (.4 + k), sin(a) * v * .5, .7 + Math.random() * .9, .034, .006, [3.4, 2.3, .8], -1.5); } };
  function stage(dt, hk, w, T0, hiker) {
    const go = T0.focus && T0.run && !T0.scrub;
    if (!item) {
      if (!due || !go || T0.left < 70 || hk.act || hk.halt || hk.v < .5 || !Traffic.alone) return null; const r = w.e.i, f = FINDS[r], x = hk.x + 13; if (S.found[f.id]) { due = false; return null; } if (w.river(x) < 11 || w.brook(x) || w.brook(x + 3) || T0.camp - x < 9) return null;
      const m = thing(f.id), z = w.T(x) + .1; m.position.set(x, w.walk(x, z) + f.lie[0] * f.lie[2] + .045, z); m.rotation.set(...f.lie[1]); m.scale.setScalar(.001); Scene.scene.add(m); item = { f, mesh: m, x, t: 0, k: -1, glint: 0, y: m.position.y }; Traffic.hold = true; ready = false; hk.idleT = max(hk.idleT, 40);
    }
    const q = item, m = q.mesh; if (T0.brk || T0.idle || T0.scrub || hk.x > q.x + 2 || q.x - hk.x > 40 || w.e.i !== q.f.r) { clear(); return null; }
    q.t += dt; if (!ready) ready = Body.prepare(hero(w.e, { ...S.worn, [q.f.id]: true }), 2); if (q.k < 0) { m.scale.setScalar(max(.001, q.f.lie[2] * 1.12 * sm(.2, 1.6, q.t))); if ((q.glint -= dt) < 0) { q.glint = .55; glint(m.position, 1, .12); } if (hk.act) return null; if (hk.x < q.x - .72) return { shot: q.x - hk.x < 5.4 }; q.k = 0; hk.end = q.x - .42; }
    q.k += dt; hk.idleT = max(hk.idleT, 30); eye.copy(m.position); const k = q.k;
    if (k > 2.35) { const u = sm(2.35, 3.1, k); hiker.body.bones.gripR.getWorldPosition(hand); m.position.y = mix(q.y, max(hand.y, q.y), u); m.position.x = mix(q.x, hand.x, u); m.position.z += (mix(m.position.z, hand.z, u) - m.position.z) * min(1, dt * 6); m.scale.setScalar(q.f.lie[2] * 1.12 * (1 - sm(3.3, 4.1, k)) + .001); }
    if (k > 4 && !q.done) { q.done = true; take(q.f); glint(hand, 9, .5); } if (k > 7) { clear(); return null; }
    return { pose: k > .35 && k < 2.9 ? 'lace' : 'stand', face: k > 3.2 ? [.7, 1] : [1, .16], shot: k < 6.6 };
  }
  function take(f, quiet) { S.found[f.id] = Date.now(); S.worn[f.id] = true; S.fresh = f.id; S.walk = 0; due = false; refresh(); for (const g of hung) if (g.find === f.id) { g.pop = 0; g.scale.setScalar(.01); } if (!quiet) api.onFind(f); }

  const hero = (e, worn) => ({ detail: 'hero', lamp: true, lantern: true, jacket: e.jacket, hat: e.hat, ...outfit(worn) });
  function refresh() { Scene.dress(); Room.redress(); }

  const pics = {};
  function icon(id) {
    if (pics[id]) return pics[id]; const R3 = Scene.gl, N = 144, f = byId[id], sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .01, 10), g = model(id), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .62 })), hold = new THREE.Group(); g.computeBoundingSphere(); m.position.copy(g.boundingSphere.center).negate(); hold.add(m); hold.rotation.set(...f.view); sc.add(hold);
    const key = new THREE.DirectionalLight('#fff0d8', 3.1), rim = new THREE.DirectionalLight('#9cc4ff', 1.5); key.position.set(-1, 1.6, 2); rim.position.set(1.6, .8, -1.4); sc.add(key, rim, new THREE.HemisphereLight('#dfeaf5', '#6a5648', 1.5)); cam.position.z = g.boundingSphere.radius / Math.tan(12 / 57.3) * 1.04 / (f.fit || 1); if (id === 'glow') m.material.emissive = new Color('#0c1a14');
    const rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), old = R3.getRenderTarget(), a = R3.getClearAlpha(), oc = R3.getClearColor(new Color()); R3.setRenderTarget(rt); R3.setClearColor(0, 0); R3.clear(); R3.render(sc, cam); const px = new Uint8Array(N * N * 4); R3.readRenderTargetPixels(rt, 0, 0, N, N, px); R3.setRenderTarget(old); R3.setClearColor(oc, a);
    const c = document.createElement('canvas'), x = c.getContext('2d'), im = x.createImageData(N, N); c.width = c.height = N; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const s = ((N - 1 - j) * N + i) * 4, d = (j * N + i) * 4, al = px[s + 3]; for (let k = 0; k < 3; k++) im.data[d + k] = al ? 255 * Math.pow(min(1, px[s + k] / al), 1 / 2.2) : 0; im.data[d + 3] = al; } x.putImageData(im, 0, 0); rt.dispose(); m.material.dispose(); return pics[id] = c.toDataURL();
  }

  const num = (v, a, b, d) => Number.isFinite(v) ? cl(v, a, b) : d;
  const api = {
    S, FINDS, HAIR, tone, hero, body, wear, swing, stage, refresh, icon, onFind() { }, get item() { return item; }, get eye() { return item && item.k >= 0 ? eye : null; }, get still() { return !!item && item.k >= 0; }, clear,
    load(v) { if (!v || typeof v !== 'object') return; S.sex = v.sex === 'f' ? 'f' : 'm'; S.tone = num(v.tone, 0, 1, .2); S.hair = num(v.hair, 0, HAIR.length - 1, 1) | 0; for (const f of FINDS) { const t = v.found && v.found[f.id]; if (Number.isFinite(t)) { S.found[f.id] = t; S.worn[f.id] = !!(v.worn && v.worn[f.id]); } } S.fresh = byId[v.fresh] ? v.fresh : ''; S.walk = num(v.walk, 0, 1e6, 0); S.at = num(v.at, -1, 99, -1) | 0; S.met = v.met === true; S.dog = Breeds.clean(v.dog); },
    merge(v) { const old = { found: { ...S.found }, worn: { ...S.worn }, fresh: S.fresh, walk: S.walk, at: S.at, met: S.met, dog: S.dog }; if (v.met === true) { S.worn = {}; api.load(v); } for (const id in old.found) { S.found[id] = Math.min(old.found[id], S.found[id] || Infinity); if (!v.found || !v.found[id] || v.met !== true) S.worn[id] = old.worn[id]; } if (!v.dog) S.dog = old.dog; S.fresh = ''; S.met = S.met || old.met; refresh(); },
    dog(v) { const old = S.dog; S.dog = Breeds.clean({ ...old, ...v }); if (v.wear || v.dye !== undefined) S.worn.kerchief = false; if (v.breed && v.breed !== old.breed) S.dog.coat = 0; Dog.look(S.dog, S.worn.kerchief); },
    get pet() { return S.dog.name; },
    walk(r, sec) { if (S.at !== r) { S.walk = S.at < 0 ? S.walk : min(S.walk, NEXT - 900); S.at = r; } S.walk += sec; if (!S.found[FINDS[r].id] && S.walk > (Object.keys(S.found).length ? NEXT : FIRST)) due = true; },
    toggle(id) { if (!S.found[id]) return; S.worn[id] = !S.worn[id]; refresh(); }, take: id => take(byId[id], true), soon() { due = true; },
  };
  return api;
})();
